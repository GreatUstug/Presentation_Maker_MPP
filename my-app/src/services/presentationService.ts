// src/services/presentationService.ts
import type { Presentation, Slide, SlideElement, TextElement, ImageElement } from '../types';
import type { Command } from '../types/commandHistory';

// Типы для сервиса
export interface BoundaryCheckResult {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface ElementSearchResult {
  element: SlideElement;
  slideId: string;
  slideIndex: number;
}

export class PresentationService {
  // Создание пустой презентации
  static createEmptyPresentation(): Presentation {
    const slideId = `slide_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

    return {
      id: `presentation_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      title: 'Новая презентация',
      slides: [{
        id: slideId,
        background: null,
        elements: [],
        date_created: Date.now(),
        date_updated: Date.now(),
      }],
      history: {
        past: [],
        future: [],
      },
      currentIndex: 0,
      selectedContent: {
        slideIds: [],
        elementIds: [],
        activeSlideId: null,
      },
      date_created: Date.now(),
      date_updated: Date.now(),
    };
  }

  // Валидация презентации
  static validatePresentation(presentation: Presentation): { isValid: boolean; errors: string[] } {
    const errors: string[] = [];

    if (!presentation.id || typeof presentation.id !== 'string') {
      errors.push('Invalid presentation ID');
    }

    if (!presentation.title || typeof presentation.title !== 'string') {
      errors.push('Invalid presentation title');
    }

    if (!Array.isArray(presentation.slides)) {
      errors.push('Slides must be an array');
    } else {
      presentation.slides.forEach((slide, index) => {
        if (!slide.id) {
          errors.push(`Slide ${index + 1} has no ID`);
        }

        // Валидация элементов слайда
        if (Array.isArray(slide.elements)) {
          slide.elements.forEach((element, elementIndex) => {
            if (!element.id) {
              errors.push(`Element ${elementIndex + 1} in slide ${index + 1} has no ID`);
            }
            if (typeof element.x !== 'number' || typeof element.y !== 'number') {
              errors.push(`Element ${elementIndex + 1} in slide ${index + 1} has invalid coordinates`);
            }
          });
        }
      });
    }

    return {
      isValid: errors.length === 0,
      errors,
    };
  }

  // Санитизация данных презентации
  static sanitizePresentation(presentation: Presentation): Presentation {
    return {
      ...presentation,
      slides: presentation.slides.map(slide => ({
        ...slide,
        elements: slide.elements.map(element => ({
          ...element,
          // Очистка ID
          id: element.id?.toString().replace(/[^a-zA-Z0-9_-]/g, '') ||
            `element_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
          // Базовый XSS protection для текста
          ...(element.type === 'text' && {
            content: (element as TextElement).content?.replace(
              /<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, ''
            ) || '',
          }),
          // Гарантируем числовые значения
          x: Number(element.x) || 0,
          y: Number(element.y) || 0,
          width: Math.max(20, Number(element.width) || 100),
          height: Math.max(20, Number(element.height) || 100),
          date_created: typeof element.date_created === 'number' ? element.date_created : Date.now(),
          date_updated: Date.now(),
        })),
        date_updated: Date.now(),
      })),
      date_updated: Date.now(),
    };
  }

  // Поиск элемента в слайдах
  static findElementInSlide(
    elementId: string,
    slides: Slide[]
  ): ElementSearchResult | null {
    for (let slideIndex = 0; slideIndex < slides.length; slideIndex++) {
      const slide = slides[slideIndex];
      const element = slide.elements.find(el => el.id === elementId);

      if (element) {
        return {
          element,
          slideId: slide.id,
          slideIndex,
        };
      }
    }

    return null;
  }

  // Получение выбранных элементов
  static getSelectedElements(
    slides: Slide[],
    selectedElementIds: string[]
  ): SlideElement[] {
    const selectedElements: SlideElement[] = [];

    slides.forEach(slide => {
      slide.elements.forEach(element => {
        if (selectedElementIds.includes(element.id)) {
          selectedElements.push(element);
        }
      });
    });

    return selectedElements;
  }

  // Проверка границ элемента
  static checkElementBoundaries(
    element: SlideElement,
    newX: number,
    newY: number,
    slideWidth: number,
    slideHeight: number
  ): BoundaryCheckResult {
    let boundedX = Math.max(0, newX);
    let boundedY = Math.max(0, newY);

    // Минимальные размеры в зависимости от типа элемента
    let minWidth = 20;
    let minHeight = 20;

    if (element.type === 'text') {
      const textElement = element as TextElement;
      const text = textElement.content || '';
      minWidth = Math.max(40, Math.min(text.length * 3, 200));
      minHeight = Math.max(30, Math.min((textElement.fontSize || 24) * 1.2, 100));
    }

    let boundedWidth = Math.max(minWidth, element.width);
    let boundedHeight = Math.max(minHeight, element.height);

    // Проверка правой границы
    if (boundedX + boundedWidth > slideWidth) {
      boundedX = slideWidth - boundedWidth;
    }

    // Проверка нижней границы
    if (boundedY + boundedHeight > slideHeight) {
      boundedY = slideHeight - boundedHeight;
    }

    return {
      x: boundedX,
      y: boundedY,
      width: boundedWidth,
      height: boundedHeight,
    };
  }

  // Создание команды для истории
  static createHistoryCommand(
    type: string,
    payload: any,
    context: any
  ): Command {
    return {
      type,
      payload,
      context,
      timestamp: Date.now(),
    };
  }

  // Проверка возможности отмены действия
  static canUndo(pastCommands: Command[]): boolean {
    return pastCommands.length > 0;
  }

  // Проверка возможности повтора действия
  static canRedo(futureCommands: Command[]): boolean {
    return futureCommands.length > 0;
  }

  // Генерация нового ID для слайда
  static generateSlideId(): string {
    return `slide_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  // Генерация нового ID для элемента
  static generateElementId(): string {
    return `element_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }
}