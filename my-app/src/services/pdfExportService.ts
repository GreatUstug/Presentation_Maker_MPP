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
  // Размеры слайда в редакторе (должны совпадать с реальными размерами в приложении)
  private readonly EDITOR_SLIDE_WIDTH = 800; // Ширина слайда в редакторе в пикселях
  private readonly EDITOR_SLIDE_HEIGHT = 600; // Высота слайда в редакторе (16:9)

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
      includeMetadata = false,
      fullPage = true,
      useHtml2Canvas = true,
      scale = 2,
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
        compress: false
      });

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
      // 1. Рассчитываем размеры для контейнера
      const pageWidthPx = pageWidth * 3.7795275591; // mm to px
      const pageHeightPx = pageHeight * 3.7795275591;

      // 2. Создаем временный контейнер для слайда
      const tempContainer = document.createElement('div');
      tempContainer.style.position = 'absolute';
      tempContainer.style.left = '-9999px';
      tempContainer.style.top = '-9999px';
      tempContainer.style.width = `${pageWidthPx}px`;
      tempContainer.style.height = `${pageHeightPx}px`;
      tempContainer.style.backgroundColor = backgroundColor;
      tempContainer.style.overflow = 'hidden';

      document.body.appendChild(tempContainer);

      // 3. Рендерим слайд в контейнере
      await this.renderSlideToDOM(tempContainer, slide, pageWidthPx, pageHeightPx);

      // 4. Конвертируем в canvas
      const canvas = await html2canvas(tempContainer, {
        scale: scale,
        backgroundColor: backgroundColor,
        useCORS: true,
        allowTaint: true,
        logging: false,
        imageTimeout: 5000,
        removeContainer: true,
        windowWidth: pageWidthPx * scale,
        windowHeight: pageHeightPx * scale,
      });

      // 5. Очищаем временный контейнер
      document.body.removeChild(tempContainer);

      // 6. Добавляем изображение в PDF на ВСЮ страницу
      const imageQuality = quality === 'high' ? 1.0 : quality === 'medium' ? 0.9 : 0.8;
      const imageData = canvas.toDataURL('image/jpeg', imageQuality);

      // Добавляем изображение, растягивая на всю страницу
      pdf.addImage(
        imageData,
        'JPEG',
        0, // X
        0, // Y
        pageWidth, // Ширина страницы
        pageHeight, // Высота страницы
        undefined,
        'NONE'
      );

    } catch (error) {
      console.error('Ошибка при рендеринге слайда с html2canvas:', error);
      // Fallback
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
    // Создаем контейнер слайда
    const slideDiv = document.createElement('div');
    slideDiv.style.width = `${widthPx}px`;
    slideDiv.style.height = `${heightPx}px`;
    slideDiv.style.position = 'relative';
    slideDiv.style.overflow = 'hidden';
    slideDiv.style.backgroundColor = '#ffffff';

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
      // Коэффициенты масштабирования
      // Конвертируем из координат редактора в координаты PDF
      const scaleX = widthPx / this.EDITOR_SLIDE_WIDTH;
      const scaleY = heightPx / this.EDITOR_SLIDE_HEIGHT;

      console.log(`Масштабирование: scaleX=${scaleX}, scaleY=${scaleY}, редактор=${this.EDITOR_SLIDE_WIDTH}x${this.EDITOR_SLIDE_HEIGHT}, PDF=${widthPx}x${heightPx}`);

      slide.elements.forEach((element, index) => {
        const elementDiv = document.createElement('div');
        elementDiv.style.position = 'absolute';

        // Масштабируем координаты
        const x = element.x * scaleX;
        const y = element.y * scaleY;

        console.log(`Элемент ${index}: x=${element.x}->${x}, y=${element.y}->${y}`);

        elementDiv.style.left = `${x}px`;
        elementDiv.style.top = `${y}px`;

        // Масштабируем размеры элементов
        const width = Math.max(10, element.width * scaleX); // Минимальная ширина 10px
        const height = Math.max(10, element.height * scaleY); // Минимальная высота 10px

        elementDiv.style.width = `${width}px`;
        elementDiv.style.height = `${height}px`;
        elementDiv.style.boxSizing = 'border-box';
        elementDiv.style.overflow = 'visible';

        if (element.type === 'text') {
          elementDiv.className = 'text-element pdf-export-text';

          // Масштабируем размер шрифта
          const baseFontSize = (element as any).fontSize || 24;
          const fontSize = Math.max(8, baseFontSize * scaleX); // Минимальный размер 8px

          elementDiv.style.fontSize = `${fontSize}px`;
          elementDiv.style.lineHeight = '1.2';
          elementDiv.style.fontFamily = (element as any).fontFamily || "'Segoe UI', 'Roboto', sans-serif";
          elementDiv.style.color = (element as any).color || '#000000';
          elementDiv.style.backgroundColor = 'transparent';
          elementDiv.style.padding = '0';
          elementDiv.style.wordWrap = 'break-word';
          elementDiv.style.whiteSpace = 'normal';
          elementDiv.style.display = 'flex';
          elementDiv.style.alignItems = 'center';
          elementDiv.style.justifyContent = 'flex-start';

          // Обрабатываем текст
          const textContent = (element as any).content || '';
          const richTextContent = (element as any).richTextContent;

          if (richTextContent) {
            try {
              const parsed = JSON.parse(richTextContent);
              if (parsed.html) {
                // Для HTML контента создаем innerHTML
                elementDiv.innerHTML = parsed.html;

                // Применяем масштабирование ко всем текстовым элементам внутри
                const textElements = elementDiv.querySelectorAll('span, p, div, h1, h2, h3, h4, h5, h6');
                textElements.forEach((el: HTMLElement) => {
                  const currentSize = parseInt(window.getComputedStyle(el).fontSize);
                  if (!isNaN(currentSize)) {
                    el.style.fontSize = `${Math.max(8, currentSize * scaleX)}px`;
                  }
                });
              } else {
                elementDiv.textContent = textContent;
              }
            } catch {
              elementDiv.textContent = textContent;
            }
          } else {
            elementDiv.textContent = textContent;
          }

          console.log(`Текст: fontSize=${baseFontSize}->${fontSize}, ширина=${width}`);

        } else if (element.type === 'image') {
          const img = document.createElement('img');
          img.src = (element as any).url || '';
          img.style.width = '100%';
          img.style.height = '100%';
          img.style.objectFit = 'contain'; // или 'cover' в зависимости от нужного поведения
          img.style.pointerEvents = 'none';
          img.style.userSelect = 'none';

          // Добавляем обработчик ошибок
          img.onerror = () => {
            img.src = `data:image/svg+xml,${encodeURIComponent(
              `<svg width="100" height="100" xmlns="http://www.w3.org/2000/svg">
                <rect width="100%" height="100%" fill="#f0f0f0"/>
                <text x="50%" y="50%" text-anchor="middle" dy=".3em" fill="#999" font-size="14">Image</text>
              </svg>`
            )}`;
          };

          // Предзагрузка изображения
          img.onload = () => {
            console.log(`Изображение загружено: ${img.src.substring(0, 50)}...`);
          };

          elementDiv.appendChild(img);
          console.log(`Изображение: width=${width}, height=${height}`);
        }

        slideDiv.appendChild(elementDiv);
      });
    }

    container.appendChild(slideDiv);
  }

  // Стандартный метод рендеринга слайда (fallback)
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
    // Пустая реализация
  }
}

export const pdfExportService = new PDFExportService();
export type { PDFExportOptions };