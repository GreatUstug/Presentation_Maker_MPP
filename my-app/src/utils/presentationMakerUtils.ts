import type { Presentation} from "../types/presentation.ts";
// import type { Slide } from "../types/slides.ts";
import type { ToolAction } from "../components/ToolBar/ToolBar.tsx";

import { addSlide, deleteSlide } from "./slideUtils.ts";
import {
  updateSlideBackgroundToColor,
  clearSlideBackground,
  updateSlideBackgroundToGradient,
  updateSlideBackgroundToImage,
} from "./slideBackground.ts";
import { addImageElement, addTextElement, deleteElement } from "./contentSlideUtils.ts";

const now = Date.now();

export const handlePresentationAction = (
  action: ToolAction,
  presentation: Presentation
): Presentation | null => {
  switch (action) {
    case "add": {
      const { updatedPresentation } = addSlide(presentation);
      return updatedPresentation;
    }

    case "delete": {
      const currentSlide = presentation.slides[presentation.currentIndex];
      if (!currentSlide) return presentation;
      const result = deleteSlide(presentation, currentSlide.id);
      return result?.updatedPresentation ?? presentation;
    }

    case "editBackground": {
      const currSlide = presentation.slides[presentation.currentIndex];
      if (!currSlide) return presentation;

      const type = prompt("Выберите тип фона: color, image, gradient, clear")?.trim().toLowerCase();
      if (!type) return presentation;

      let result;

      switch (type) {
        case "color": {
          const color = prompt("Введите цвет (HEX или RGB):", "#ffffff");
          if (color) result = updateSlideBackgroundToColor(currSlide, color);
          break;
        }
        case "image": {
          const url = prompt("Введите URL изображения:");
          if (url) result = updateSlideBackgroundToImage(currSlide, url);
          break;
        }
        case "gradient": {
          const gradient = prompt("Введите цвета через запятую", "#ff0000,#00ff00");
          if (gradient) {
            const colors = gradient.split(",").map(c => c.trim());
            result = updateSlideBackgroundToGradient(currSlide, colors);
          }
          break;
        }
        case "clear": {
          result = clearSlideBackground(currSlide);
          break;
        }
        default:
          console.error("Неизвестный тип фона");
          return presentation;
      }

      if (!result) return presentation;

      const updatedSlides = [...presentation.slides];
      const slideIndex = presentation.slides.findIndex(s => s.id === currSlide.id);
      if (slideIndex >= 0) {
        updatedSlides[slideIndex] = result.updatedSlide;
        return {
          ...presentation,
          slides: updatedSlides,
          date_updated: now,
        };
      }
      return presentation;
    }

    case "addText": {
      const currentSlide = presentation.slides[presentation.currentIndex];
      if (!currentSlide) return presentation;

      const { updatedSlide } = addTextElement(currentSlide, 100, 300);
      const updatedSlides = [...presentation.slides];
      const slideIndex = presentation.slides.findIndex(s => s.id === currentSlide.id);
      updatedSlides[slideIndex] = updatedSlide;

      return {
        ...presentation,
        slides: updatedSlides,
        date_updated: now,
      };
    }

    case "addImage": {
      const currentSlide = presentation.slides[presentation.currentIndex];
      const imageUrl = prompt("Введите ссылку на изображение");
      if (!currentSlide || !imageUrl) return presentation;

      const { updatedSlide } = addImageElement(currentSlide, imageUrl, "external", 200, 200);
      const updatedSlides = [...presentation.slides];
      const slideIndex = presentation.slides.findIndex(s => s.id === currentSlide.id);
      updatedSlides[slideIndex] = updatedSlide;

      return {
        ...presentation,
        slides: updatedSlides,
        date_updated: now,
      };
    }

    case "deleteElement": {
      const currSlide = presentation.slides[presentation.currentIndex];
      const elementIdsToDelete = presentation.selectedContent.elementIds;

      // Проверяем, есть ли текущий слайд и выбраны ли элементы на нём
      if (!currSlide || elementIdsToDelete.length === 0) {
        console.warn("Нет текущего слайда или не выбраны элементы для удаления.");
        return presentation; // Возвращаем текущую презентацию без изменений
      }
      const elementIdToDelete = elementIdsToDelete[0]; // Берём первый ID из списка

      if (!elementIdToDelete) {
        console.warn("Нет ID элемента для удаления в списке.");
        return presentation;
      }

      // Проверяем, существует ли элемент с этим ID на текущем слайде
      const elementExists = currSlide.elements.some(el => el.id === elementIdToDelete);
      if (!elementExists) {
        console.warn(`Элемент с ID ${elementIdToDelete} не найден на текущем слайде.`);
        return presentation;
      }

      const result = deleteElement(currSlide, elementIdToDelete);
      if (!result) {
        console.error(`Не удалось удалить элемент с ID ${elementIdToDelete}.`);
        return presentation;
      }

      const updatedSlides = [...presentation.slides];
      const slideIndex = presentation.slides.findIndex(s => s.id === currSlide.id);
      updatedSlides[slideIndex] = result.updatedSlide;

      // ВАЖНО: Обновляем selectedContent, удалив удалённый ID из списка
      const updatedElementIds = presentation.selectedContent.elementIds.filter(id => id !== elementIdToDelete);

      return {
        ...presentation,
        slides: updatedSlides,
        selectedContent: {
          ...presentation.selectedContent,
          elementIds: updatedElementIds, // <-- Убираем удалённый ID
        },
        date_updated: now,
      };
    }

    default:
      return presentation;
  }
};