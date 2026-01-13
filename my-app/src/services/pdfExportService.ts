// services/pdfExportService.ts
import { jsPDF } from 'jspdf';
import type { Presentation } from '../types/presentation';
import type { Slide, TextElement, ImageElement } from '../types/slides';
import type { Background } from '../types/slideContent';

export interface PDFExportOptions {
  fileName?: string;
  orientation?: 'portrait' | 'landscape';
  format?: 'a4' | 'a3' | 'letter' | 'legal';
  margin?: number;
  quality?: 'low' | 'medium' | 'high';
  includeSlideNumbers?: boolean;
  includeMetadata?: boolean;
  fullPage?: boolean;
  textScale?: number;
}

class PDFExportService {
  private imageCache = new Map<string, string>();

  // Основная функция экспорта презентации
  async exportPresentationToPDF(
    presentation: Presentation,
    options: PDFExportOptions = {}
  ): Promise<Blob> {
    const {
      fileName = `${presentation.title || 'presentation'}.pdf`,
      orientation = 'landscape',
      format = 'a4',
      margin = 0,
      quality = 'high',
      includeSlideNumbers = false,
      includeMetadata = true,
      fullPage = true,
      textScale = 1.8, // УВЕЛИЧЕННЫЙ коэффициент масштаба текста
    } = options;

    try {
      console.log('Начинаем экспорт презентации в PDF...', {
        slides: presentation.slides.length,
        options
      });

      // Создаем PDF документ
      const pdf = new jsPDF({
        orientation,
        unit: 'mm',
        format,
        compress: true
      });

      // Добавляем метаданные
      if (includeMetadata) {
        this.addMetadata(pdf, presentation);
      }

      // Предзагружаем изображения
      await this.preloadImages(presentation);

      // Генерируем каждый слайд
      for (let i = 0; i < presentation.slides.length; i++) {
        if (i > 0) {
          pdf.addPage();
        }

        const slide = presentation.slides[i];
        await this.renderSlideToPDF(pdf, slide, i, {
          margin,
          pageWidth: pdf.internal.pageSize.getWidth(),
          pageHeight: pdf.internal.pageSize.getHeight(),
          includeSlideNumbers,
          quality,
          fullPage,
          orientation,
          textScale,
        });

        console.log(`Слайд ${i + 1}/${presentation.slides.length} обработан`);
      }

      console.log('PDF успешно сгенерирован');

      // Возвращаем Blob
      const pdfBlob = pdf.output('blob');

      // Автосохранение
      pdf.save(fileName);

      return pdfBlob;

    } catch (error) {
      console.error('Ошибка экспорта PDF:', error);
      throw new Error(`Не удалось экспортировать презентацию: ${error instanceof Error ? error.message : 'Неизвестная ошибка'}`);
    }
  }

  // Предзагрузка изображений
  private async preloadImages(presentation: Presentation): Promise<void> {
    const imageUrls: Set<string> = new Set();

    // Собираем все уникальные URL изображений
    presentation.slides.forEach(slide => {
      // Изображения в элементах
      slide.elements?.forEach(element => {
        if (element.type === 'image') {
          const imageElement = element as ImageElement;
          if (imageElement.url && !this.imageCache.has(imageElement.url)) {
            imageUrls.add(imageElement.url);
          }
        }
      });

      // Фоновые изображения
      if (slide.background?.type === 'image') {
        const bg = slide.background;
        if (bg.url && !this.imageCache.has(bg.url)) {
          imageUrls.add(bg.url);
        }
      }
    });

    console.log(`Найдено ${imageUrls.size} изображений для загрузки`);

    // Загружаем изображения
    const loadPromises = Array.from(imageUrls).map(url => this.cacheImage(url));
    await Promise.all(loadPromises);
  }

  // Кэширование изображения
  private async cacheImage(url: string): Promise<void> {
    try {
      const base64 = await this.imageToBase64(url);
      this.imageCache.set(url, base64);
    } catch (error) {
      console.warn(`Не удалось загрузить изображение: ${url}`, error);
    }
  }

  // Конвертация изображения в Base64
  private imageToBase64(url: string): Promise<string> {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.crossOrigin = 'anonymous';

      img.onload = () => {
        try {
          const canvas = document.createElement('canvas');
          canvas.width = img.width;
          canvas.height = img.height;

          const ctx = canvas.getContext('2d');
          if (!ctx) {
            reject(new Error('Не удалось создать контекст canvas'));
            return;
          }

          // Рисуем изображение
          ctx.drawImage(img, 0, 0);

          // Конвертируем в Base64 с оптимальным качеством
          const base64 = canvas.toDataURL('image/jpeg', 0.9);
          resolve(base64);
        } catch (canvasError) {
          reject(canvasError);
        }
      };

      img.onerror = () => reject(new Error(`Не удалось загрузить изображение: ${url}`));
      img.src = url;
    });
  }

  // Рендер одного слайда - ИСПРАВЛЕННЫЙ
  private async renderSlideToPDF(
    pdf: jsPDF,
    slide: Slide,
    slideIndex: number,
    options: {
      margin: number;
      pageWidth: number;
      pageHeight: number;
      includeSlideNumbers: boolean;
      quality: 'low' | 'medium' | 'high';
      fullPage: boolean;
      orientation: 'portrait' | 'landscape';
      textScale: number;
    }
  ): Promise<void> {
    const { margin, pageWidth, pageHeight, includeSlideNumbers, quality, fullPage, orientation, textScale } = options;

    // Размеры A4 в мм: 297x210 (альбомная) или 210x297 (портретная)
    const slideWidth = 800; // Исходная ширина слайда в px
    const slideHeight = 600; // Исходная высота слайда в px

    // Рассчитываем эффективные размеры страницы
    const effectivePageWidth = pageWidth - (margin * 2);
    const effectivePageHeight = pageHeight - (margin * 2);

    // Определяем масштаб для заполнения страницы
    let scaleX: number;
    let scaleY: number;
    let scale: number;
    let offsetX: number;
    let offsetY: number;

    if (fullPage) {
      // Заполняем всю страницу
      scaleX = effectivePageWidth / slideWidth;
      scaleY = effectivePageHeight / slideHeight;

      // Используем максимальный масштаб для заполнения
      scale = Math.max(scaleX, scaleY);

      // Центрируем
      offsetX = margin + (effectivePageWidth - slideWidth * scale) / 2;
      offsetY = margin + (effectivePageHeight - slideHeight * scale) / 2;
    } else {
      // Сохраняем пропорции с отступами
      scaleX = effectivePageWidth / slideWidth;
      scaleY = effectivePageHeight / slideHeight;
      scale = Math.min(scaleX, scaleY);
      offsetX = margin + (effectivePageWidth - slideWidth * scale) / 2;
      offsetY = margin + (effectivePageHeight - slideHeight * scale) / 2;
    }

    // УВЕЛИЧЕННЫЙ коэффициент для текста
    const finalTextScale = textScale * 1.5; // Дополнительное увеличение

    // 1. Рисуем фон слайда
    await this.renderSlideBackground(
      pdf,
      slide,
      offsetX,
      offsetY,
      slideWidth * scale,
      slideHeight * scale
    );

    // 2. Рисуем элементы слайда
    if (slide.elements && slide.elements.length > 0) {
      for (const element of slide.elements) {
        const elementX = offsetX + (element.x * scale);
        const elementY = offsetY + (element.y * scale);
        const elementWidth = element.width * scale;
        const elementHeight = element.height * scale;

        if (element.type === 'text') {
          this.renderTextElement(
            pdf,
            element as TextElement,
            elementX,
            elementY,
            elementWidth,
            elementHeight,
            scale,
            finalTextScale // Передаем увеличенный масштаб
          );
        } else if (element.type === 'image') {
          await this.renderImageElement(
            pdf,
            element as ImageElement,
            elementX,
            elementY,
            elementWidth,
            elementHeight,
            quality
          );
        }
      }
    }

    // 3. Добавляем номер слайда
    if (includeSlideNumbers) {
      this.renderSlideNumber(pdf, slideIndex + 1, pageWidth, pageHeight, margin);
    }
  }

  // Рендер фона слайда
  private async renderSlideBackground(
    pdf: jsPDF,
    slide: Slide,
    x: number,
    y: number,
    width: number,
    height: number
  ): Promise<void> {
    if (!slide.background) {
      // Фон по умолчанию - белый
      pdf.setFillColor(255, 255, 255);
      pdf.rect(x, y, width, height, 'F');
      return;
    }

    switch (slide.background.type) {
      case 'color':
        // Цветной фон
        pdf.setFillColor(...this.hexToRgb(slide.background.value));
        pdf.rect(x, y, width, height, 'F');
        break;

      case 'image':
        // Фоновое изображение
        try {
          const base64 = this.imageCache.get(slide.background.url);
          if (base64) {
            pdf.addImage(base64, 'JPEG', x, y, width, height, undefined, 'FAST');
          } else {
            pdf.setFillColor(255, 255, 255);
            pdf.rect(x, y, width, height, 'F');
          }
        } catch (error) {
          pdf.setFillColor(255, 255, 255);
          pdf.rect(x, y, width, height, 'F');
        }
        break;

      case 'gradient':
        // Градиент - используем первый цвет
        const firstColor = slide.background.colors[0] || '#ffffff';
        pdf.setFillColor(...this.hexToRgb(firstColor));
        pdf.rect(x, y, width, height, 'F');
        break;

      default:
        pdf.setFillColor(255, 255, 255);
        pdf.rect(x, y, width, height, 'F');
    }
  }

  // Рендер текстового элемента - УВЕЛИЧЕННЫЙ текст
  private renderTextElement(
    pdf: jsPDF,
    element: TextElement,
    x: number,
    y: number,
    width: number,
    height: number,
    scale: number,
    textScale: number
  ): void {
    // Извлекаем стили из richTextContent или используем стандартные
    let effectiveFontFamily = 'helvetica';
    let effectiveFontSize = 24;
    let effectiveColor = '#000000';
    let effectiveBackgroundColor: string | null = null;
    let effectiveTextAlign: 'left' | 'center' | 'right' | 'justify' = 'left';
    let hasBold = false;
    let hasItalic = false;

    // Парсим richTextContent если есть
    if (element.richTextContent) {
      try {
        const richContent = JSON.parse(element.richTextContent);
        if (richContent.styles) {
          const styles = richContent.styles;
          effectiveFontFamily = this.getSafeFontFamily(styles.fontFamily || element.fontFamily);
          effectiveFontSize = styles.fontSize || element.fontSize || 24;
          effectiveColor = styles.color || element.color || '#000000';

          if (styles.backgroundColor && styles.backgroundColor !== 'transparent') {
            effectiveBackgroundColor = styles.backgroundColor;
          }

          effectiveTextAlign = styles.textAlign || 'left';
          hasBold = !!styles.bold;
          hasItalic = !!styles.italic;
        }
      } catch (error) {
        console.warn('Ошибка парсинга richTextContent:', error);
      }
    } else {
      // Используем стандартные свойства
      effectiveFontFamily = this.getSafeFontFamily(element.fontFamily);
      effectiveFontSize = element.fontSize || 24;
      effectiveColor = element.color || '#000000';

      if (element.backgroundColor && element.backgroundColor !== 'transparent') {
        effectiveBackgroundColor = element.backgroundColor;
      }
    }

    // УВЕЛИЧЕННЫЙ РАЗМЕР ШРИФТА
    // Базовая конвертация px в mm: 1px = 0.264583mm
    // Умножаем на scale страницы и textScale для увеличения
    const baseFontSizeInMm = effectiveFontSize * 0.264583;
    const scaledFontSize = baseFontSizeInMm * scale * textScale;

    // Устанавливаем шрифт
    const fontStyle = hasBold && hasItalic ? 'bolditalic' :
      hasBold ? 'bold' :
        hasItalic ? 'italic' : 'normal';

    pdf.setFont(effectiveFontFamily, fontStyle);
    pdf.setFontSize(scaledFontSize);

    // Устанавливаем цвет текста
    pdf.setTextColor(...this.hexToRgb(effectiveColor));

    // Рисуем фон если есть (но не transparent)
    if (effectiveBackgroundColor && this.isValidHexColor(effectiveBackgroundColor)) {
      pdf.setFillColor(...this.hexToRgb(effectiveBackgroundColor));
      pdf.rect(x, y, width, height, 'F');
    }

    // Текст для отображения
    const text = element.content || '';
    if (!text) return;

    try {
      // Увеличиваем отступы для большого текста
      const padding = scaledFontSize * 0.3;
      const textWidth = Math.max(1, width - (padding * 2));
      const textHeight = Math.max(1, height - (padding * 2));

      // Уменьшенный межстрочный интервал для большего текста
      const lineHeightFactor = 1.1;

      // Разбиваем текст на строки
      const lines = pdf.splitTextToSize(text, textWidth);

      // Максимальное количество строк
      const lineHeight = scaledFontSize * lineHeightFactor;
      const maxLines = Math.max(1, Math.floor(textHeight / lineHeight));
      const linesToRender = lines.slice(0, maxLines);

      // Рассчитываем начальную Y-позицию с учетом отступов
      const startY = y + padding + scaledFontSize;

      // Рисуем текст
      pdf.text(linesToRender, x + padding, startY, {
        maxWidth: textWidth,
        lineHeightFactor: lineHeightFactor,
        align: effectiveTextAlign
      });

      // Многоточие если текст не поместился
      if (lines.length > maxLines) {
        const ellipsisY = y + textHeight - (padding * 0.5);
        const ellipsisX = effectiveTextAlign === 'right' ? x + width - padding :
          effectiveTextAlign === 'center' ? x + width / 2 :
            x + width - padding;

        pdf.setFontSize(scaledFontSize * 0.8);
        pdf.text('...', ellipsisX, ellipsisY, {
          align: effectiveTextAlign === 'right' ? 'right' :
            effectiveTextAlign === 'center' ? 'center' : 'left'
        });
      }
    } catch (error) {
      console.warn('Ошибка рендеринга текста:', error, element);
      // Fallback: простой текст
      pdf.text(text.substring(0, 50), x + 2, y + scaledFontSize + 2, {
        maxWidth: width - 4
      });
    }
  }

  // Рендер изображения
  private async renderImageElement(
    pdf: jsPDF,
    element: ImageElement,
    x: number,
    y: number,
    width: number,
    height: number,
    quality: 'low' | 'medium' | 'high'
  ): Promise<void> {
    if (!element.url) {
      return;
    }

    try {
      const base64 = this.imageCache.get(element.url);

      if (base64) {
        pdf.addImage(base64, 'JPEG', x, y, width, height, undefined, 'FAST');
      } else {
        const img = await this.loadImage(element.url);
        pdf.addImage(img, 'JPEG', x, y, width, height, undefined, 'FAST');
      }
    } catch (error) {
      console.warn('Ошибка рендеринга изображения:', error);
    }
  }

  // Добавление номера слайда
  private renderSlideNumber(
    pdf: jsPDF,
    slideNumber: number,
    pageWidth: number,
    pageHeight: number,
    margin: number
  ): void {
    pdf.setFontSize(8);
    pdf.setTextColor(100, 100, 100);
    pdf.text(
      `Слайд ${slideNumber}`,
      pageWidth - margin - 15,
      margin + 8
    );
  }

  // Безопасное семейство шрифтов
  private getSafeFontFamily(fontFamily?: string): string {
    if (!fontFamily) return 'helvetica';

    const font = fontFamily.toLowerCase();

    // Расширенный список шрифтов
    const fontMapping: { [key: string]: string } = {
      'arial': 'helvetica',
      'helvetica': 'helvetica',
      'times': 'times',
      'times new roman': 'times',
      'courier': 'courier',
      'courier new': 'courier',
      'verdana': 'helvetica',
      'tahoma': 'helvetica',
      'georgia': 'times',
      'palatino': 'times',
      'garamond': 'times',
      'comic sans ms': 'helvetica',
      'impact': 'helvetica',
      'lucida sans unicode': 'helvetica',
      'lucida console': 'courier',
      'trebuchet ms': 'helvetica',
      'futura': 'helvetica',
      'roboto': 'helvetica',
      'open sans': 'helvetica',
      'lato': 'helvetica',
      'montserrat': 'helvetica',
      'poppins': 'helvetica',
      'raleway': 'helvetica',
      'ubuntu': 'helvetica',
      'playfair display': 'times',
      'oswald': 'helvetica',
      'source sans pro': 'helvetica',
      'pt sans': 'helvetica',
      'pt serif': 'times',
      'merriweather': 'times',
      'book antiqua': 'times',
      'century gothic': 'helvetica',
      'franklin gothic medium': 'helvetica',
      'gill sans': 'helvetica',
      'optima': 'helvetica',
      'cambria': 'times',
      'calibri': 'helvetica',
      'candara': 'helvetica',
      'consolas': 'courier',
      'constantia': 'times',
      'corbel': 'helvetica',
      'euphemia': 'times',
      'geneva': 'helvetica',
      'goudy old style': 'times',
      'hoefler text': 'times',
      'lucida grande': 'helvetica',
      'palatino linotype': 'times',
      'segoe ui': 'helvetica',
    };

    // Проверяем точное соответствие
    if (fontMapping[font]) {
      return fontMapping[font];
    }

    // Проверяем частичное соответствие
    for (const [key, value] of Object.entries(fontMapping)) {
      if (font.includes(key)) {
        return value;
      }
    }

    // Стандартные шрифты PDF
    const pdfFonts = ['helvetica', 'times', 'courier'];
    for (const pdfFont of pdfFonts) {
      if (font.includes(pdfFont)) {
        return pdfFont;
      }
    }

    return 'helvetica';
  }

  // Добавление метаданных
  private addMetadata(pdf: jsPDF, presentation: Presentation): void {
    pdf.setProperties({
      title: presentation.title || 'Презентация',
      subject: 'Экспортированная презентация',
      author: 'Presentation Maker',
      keywords: 'презентация, слайды, экспорт',
      creator: 'Presentation Maker App',
      creationDate: new Date()
    });
  }

  // Конвертация HEX в RGB
  private hexToRgb(hex: string): [number, number, number] {
    // Обработка transparent или пустого значения
    if (!hex || hex === 'transparent') {
      return [255, 255, 255]; // Белый как fallback
    }

    // Удаляем # если есть
    let cleanHex = hex.replace('#', '');

    // Короткий HEX в полный
    if (cleanHex.length === 3) {
      cleanHex = cleanHex.split('').map(c => c + c).join('');
    }

    // Проверяем валидность
    if (!/^[0-9A-Fa-f]{6}$/.test(cleanHex)) {
      return [0, 0, 0]; // Черный по умолчанию
    }

    const num = parseInt(cleanHex, 16);
    return [
      (num >> 16) & 255,
      (num >> 8) & 255,
      num & 255
    ];
  }

  // Проверка валидности HEX цвета
  private isValidHexColor(color: string): boolean {
    if (!color) return false;

    const hex = color.replace('#', '');

    // Проверяем длину
    if (hex.length !== 3 && hex.length !== 6) return false;

    // Проверяем hex символы
    return /^[0-9A-Fa-f]+$/.test(hex);
  }

  // Загрузка изображения
  private loadImage(url: string): Promise<HTMLImageElement> {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.crossOrigin = 'anonymous';

      img.onload = () => resolve(img);
      img.onerror = () => reject(new Error(`Не удалось загрузить изображение: ${url}`));

      img.src = url;
    });
  }
}

export const pdfExportService = new PDFExportService();
export type { PDFExportOptions };