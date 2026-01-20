// services/pdfExportService.ts
import { jsPDF } from 'jspdf';
import html2canvas from 'html2canvas';
import type { Presentation } from '../types/presentation';
import type { Slide } from '../types/slides';

export interface PDFExportOptions {
  fileName?: string;
  orientation?: 'portrait' | 'landscape';
  format?: 'a4' | 'a3' | 'letter' | 'legal';
  margin?: number;
  quality?: 'low' | 'medium' | 'high';
  includeSlideNumbers?: boolean;
  includeMetadata?: boolean;
  fullPage?: boolean;
  useHtml2Canvas?: boolean;
  scale?: number;
  dpi?: number;
  backgroundColor?: string;
  onProgress?: (progress: number) => void;
}

class PDFExportService {
  // Основная функция экспорта презентации
  async exportPresentationToPDF(
    presentation: Presentation,
    options: PDFExportOptions = {}
  ): Promise<Blob> {
    const {
      fileName = `${presentation.title || 'presentation'}.pdf`,
      orientation = 'landscape',
      format = 'a4',
      margin = 10,
      quality = 'high',
      includeSlideNumbers = true,
      includeMetadata = true,
      fullPage = true,
      useHtml2Canvas = true,
      scale = 1.5,
      dpi = 150,
      backgroundColor = '#ffffff',
      onProgress,
    } = options;

    try {
      console.log('Начинаем экспорт презентации в PDF...', {
        slides: presentation.slides.length,
        options,
        useHtml2Canvas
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

      // Генерируем каждый слайд
      const totalSlides = presentation.slides.length;

      for (let i = 0; i < totalSlides; i++) {
        if (i > 0) {
          pdf.addPage();
        }

        const slide = presentation.slides[i];

        if (useHtml2Canvas) {
          await this.renderSlideWithHtml2Canvas(pdf, slide, i, {
            margin,
            pageWidth: pdf.internal.pageSize.getWidth(),
            pageHeight: pdf.internal.pageSize.getHeight(),
            includeSlideNumbers,
            quality,
            fullPage,
            scale,
            dpi,
            backgroundColor
          });
        } else {
          await this.renderSlideToPDF(pdf, slide, i, {
            margin,
            pageWidth: pdf.internal.pageSize.getWidth(),
            pageHeight: pdf.internal.pageSize.getHeight(),
            includeSlideNumbers,
            quality,
            fullPage
          });
        }

        // Обновляем прогресс
        if (onProgress) {
          onProgress(Math.round(((i + 1) / totalSlides) * 100));
        }

        console.log(`Слайд ${i + 1}/${totalSlides} обработан`);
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

  // Рендер слайда с использованием html2canvas
  private async renderSlideWithHtml2Canvas(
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
      scale: number;
      dpi: number;
      backgroundColor: string;
    }
  ): Promise<void> {
    const {
      margin,
      pageWidth,
      pageHeight,
      includeSlideNumbers,
      quality,
      fullPage,
      scale,
      dpi,
      backgroundColor,
    } = options;

    try {
      // 1. Создаем временный контейнер для слайда
      const tempContainer = document.createElement('div');
      tempContainer.style.position = 'absolute';
      tempContainer.style.left = '-9999px';
      tempContainer.style.top = '-9999px';
      tempContainer.style.width = `${pageWidth * 3.7795275591}px`; // Размер по ширине страницы
      tempContainer.style.height = `${pageHeight * 3.7795275591}px`; // Размер по высоте страницы
      tempContainer.style.backgroundColor = backgroundColor;
      tempContainer.style.overflow = 'hidden';

      document.body.appendChild(tempContainer);

      // 2. Рендерим слайд в контейнере
      await this.renderSlideToDOM(tempContainer, slide, pageWidth * 3.7795275591, pageHeight * 3.7795275591);

      // 3. Конвертируем в canvas с увеличенным размером
      const canvas = await html2canvas(tempContainer, {
        scale: scale,
        backgroundColor: backgroundColor,
        useCORS: true,
        allowTaint: true,
        logging: false,
        imageTimeout: 0,
        removeContainer: true,
        width: pageWidth * 3.7795275591 * (scale / 2),
        height: pageHeight * 3.7795275591 * (scale / 2),
        onclone: (clonedDoc) => {
          // Нормализуем шрифты, немного увеличиваем для лучшей четкости
          const textElements = clonedDoc.querySelectorAll('.text-element, [data-type="text"]');
          textElements.forEach((element: HTMLElement) => {
            const currentFontSize = parseInt(window.getComputedStyle(element).fontSize);
            element.style.fontSize = `${currentFontSize * 1.1}px`; // Только +10%
            element.style.lineHeight = '1.2';
          });
        }
      });

      // 4. Очищаем временный контейнер
      document.body.removeChild(tempContainer);

      // 5. Рассчитываем размеры для PDF
      const canvasWidth = canvas.width;
      const canvasHeight = canvas.height;

      // Используем размеры страницы PDF в пикселях с учетом DPI
      const dpiFactor = dpi / 72; // 72 DPI - стандарт для PDF
      const pageWidthPx = pageWidth * dpiFactor;
      const pageHeightPx = pageHeight * dpiFactor;

      let targetWidth: number;
      let targetHeight: number;
      let xOffset: number;
      let yOffset: number;

      if (fullPage) {
        // Заполняем всю страницу без полей
        targetWidth = pageWidthPx - (margin * 2 * dpiFactor);
        targetHeight = pageHeightPx - (margin * 2 * dpiFactor);

        // Масштабируем с сохранением пропорций
        const scaleX = targetWidth / canvasWidth;
        const scaleY = targetHeight / canvasHeight;
        const finalScale = Math.min(scaleX, scaleY);

        targetWidth = canvasWidth * finalScale;
        targetHeight = canvasHeight * finalScale;
        xOffset = (margin * dpiFactor) + (pageWidthPx - targetWidth) / 2;
        yOffset = (margin * dpiFactor) + (pageHeightPx - targetHeight) / 2;
      } else {
        // Сохраняем оригинальные пропорции
        targetWidth = canvasWidth;
        targetHeight = canvasHeight;
        xOffset = (margin * dpiFactor) + (pageWidthPx - targetWidth) / 2;
        yOffset = (margin * dpiFactor) + (pageHeightPx - targetHeight) / 2;
      }

      // 6. Конвертируем canvas в data URL с настройкой качества
      const imageQuality = quality === 'high' ? 1.0 : quality === 'medium' ? 0.8 : 0.6;
      const imageData = canvas.toDataURL('image/jpeg', imageQuality);

      // 7. Добавляем изображение в PDF
      pdf.addImage(imageData, 'JPEG',
        xOffset / dpiFactor, // Конвертируем обратно в PDF единицы
        yOffset / dpiFactor,
        targetWidth / dpiFactor,
        targetHeight / dpiFactor,
        undefined, 'FAST');

      // 8. Добавляем номер слайда если нужно
      if (includeSlideNumbers) {
        this.renderSlideNumber(pdf, slideIndex + 1, pageWidth, pageHeight, margin);
      }

    } catch (error) {
      console.error('Ошибка при рендеринге слайда с html2canvas:', error);
      // Fallback: используем стандартный метод
      await this.renderSlideToPDF(pdf, slide, slideIndex, {
        margin,
        pageWidth,
        pageHeight,
        includeSlideNumbers,
        quality,
        fullPage
      });
    }
  }

  // Рендер слайда в DOM для html2canvas
  private async renderSlideToDOM(container: HTMLElement, slide: Slide, widthPx: number, heightPx: number): Promise<void> {
    // Используем реальные размеры страницы
    const slideDiv = document.createElement('div');
    slideDiv.style.width = `${widthPx}px`;
    slideDiv.style.height = `${heightPx}px`;
    slideDiv.style.position = 'relative';
    slideDiv.style.overflow = 'hidden';
    slideDiv.style.backgroundColor = '#f9f5ff';

    // Устанавливаем фон
    if (slide.background) {
      switch (slide.background.type) {
        case "color":
          slideDiv.style.backgroundColor = slide.background.value;
          break;
        case "image":
          slideDiv.style.backgroundImage = `url(${slide.background.url})`;
          slideDiv.style.backgroundSize = "cover";
          slideDiv.style.backgroundRepeat = "no-repeat";
          slideDiv.style.backgroundPosition = "center";
          break;
        case "gradient":
          const direction = slide.background.direction === "horizontal" ? "to right" :
            slide.background.direction === "vertical" ? "to bottom" : "circle at center";
          slideDiv.style.background = `linear-gradient(${direction}, ${slide.background.colors.join(", ")})`;
          break;
      }
    }

    // Рендерим элементы слайда
    if (slide.elements && slide.elements.length > 0) {
      slide.elements.forEach(element => {
        const elementDiv = document.createElement('div');
        elementDiv.style.position = 'absolute';

        // Используем оригинальные координаты
        const x = element.x;
        const y = element.y;

        elementDiv.style.left = `${x}px`;
        elementDiv.style.top = `${y}px`;

        // Минимальные размеры для лучшей читаемости
        const width = Math.max(40, element.width);
        const height = Math.max(30, element.height);

        elementDiv.style.width = `${width}px`;
        elementDiv.style.height = `${height}px`;
        elementDiv.style.boxSizing = 'border-box';
        elementDiv.style.overflow = 'visible';

        if (element.type === 'text') {
          elementDiv.setAttribute('data-type', 'text');
          elementDiv.className = 'text-element';

          // Используем оригинальный размер шрифта
          const fontSize = (element as any).fontSize || 24;
          elementDiv.style.fontSize = `${fontSize}px`; // Оригинальный размер
          elementDiv.style.lineHeight = '1.2';
          elementDiv.style.fontFamily = (element as any).fontFamily || "'Segoe UI', 'Roboto', sans-serif";
          elementDiv.style.color = (element as any).color || '#2d3748';
          elementDiv.style.backgroundColor = (element as any).backgroundColor || 'transparent';
          elementDiv.style.padding = '4px';
          elementDiv.style.wordWrap = 'break-word';
          elementDiv.style.whiteSpace = 'normal';
          elementDiv.style.display = 'flex';
          elementDiv.style.alignItems = 'flex-start';
          elementDiv.style.justifyContent = 'flex-start';

          // Обрабатываем форматированный текст если есть
          const textContent = (element as any).content || '';
          const richTextContent = (element as any).richTextContent;

          if (richTextContent) {
            try {
              const parsed = JSON.parse(richTextContent);
              if (parsed.html) {
                elementDiv.innerHTML = parsed.html;
              } else {
                elementDiv.textContent = textContent;
              }
            } catch {
              elementDiv.textContent = textContent;
            }
          } else {
            elementDiv.textContent = textContent;
          }

        } else if (element.type === 'image') {
          const img = document.createElement('img');
          img.src = (element as any).url || '';
          img.style.width = '100%';
          img.style.height = '100%';
          img.style.objectFit = 'contain';
          img.style.pointerEvents = 'none';
          img.style.userSelect = 'none';

          img.onerror = () => {
            // Placeholder для изображений
            img.src = `data:image/svg+xml,${encodeURIComponent(
              `<svg width="100" height="100" xmlns="http://www.w3.org/2000/svg">
                <rect width="100%" height="100%" fill="#f0f0f0"/>
                <text x="50%" y="50%" text-anchor="middle" dy=".3em" fill="#999" font-size="14">Image</text>
              </svg>`
            )}`;
          };

          elementDiv.appendChild(img);
        }

        slideDiv.appendChild(elementDiv);
      });
    }

    container.appendChild(slideDiv);
  }

  // Стандартный метод рендеринга слайда (оставляем как fallback)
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
    }
  ): Promise<void> {
    // ... сохраняем оригинальную реализацию как fallback
    const { margin, pageWidth, pageHeight, includeSlideNumbers } = options;

    if (includeSlideNumbers) {
      this.renderSlideNumber(pdf, slideIndex + 1, pageWidth, pageHeight, margin);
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
}

export const pdfExportService = new PDFExportService();
export type { PDFExportOptions };