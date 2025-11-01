// src/hooks/useBackgroundEditor.ts

import { useState } from 'react';
import type { Presentation } from '../types/presentation'; // Убедитесь, что путь правильный
import type { Slide } from '../types/slides'; // Убедитесь, что путь правильный
import {
  updateSlideBackgroundToColor,
  clearSlideBackground,
  updateSlideBackgroundToGradient,
  updateSlideBackgroundToImage,
} from "../utils/slideBackground.ts"; // Убедитесь, что путь правильный

// Тип для данных фона, которые будут передаваться из модального окна
export interface BackgroundData {
  type: 'color' | 'image' | 'gradient' | 'clear';
  value?: string; // Для цвета
  url?: string;   // Для изображения
  colors?: string[]; // Для градиента
  direction?: 'horizontal' | 'vertical' | 'radial'; // Для градиента
}

interface UseBackgroundEditorReturn {
  isModalOpen: boolean;
  openModal: () => void;
  closeModal: () => void;
  applyBackground: (newBackgroundData: BackgroundData, currentPresentation: Presentation, currentSlideIndex: number) => Presentation;
}

const useBackgroundEditor = (): UseBackgroundEditorReturn => {
  const [isModalOpen, setIsModalOpen] = useState(false);

  const openModal = () => {
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
  };

  const applyBackground = (newBackgroundData: BackgroundData, currentPresentation: Presentation, currentSlideIndex: number): Presentation => {
    const currentSlide = currentPresentation.slides[currentSlideIndex];

    if (!currentSlide) {
      console.error("applyBackground: Current slide not found.");
      return currentPresentation;
    }

    let updatedSlide: Slide | undefined;
    let result;

    switch (newBackgroundData.type) {
      case 'color':
        if (newBackgroundData.value) {
          result = updateSlideBackgroundToColor(currentSlide, newBackgroundData.value);
          updatedSlide = result.updatedSlide;
        }
        break;
      case 'image':
        if (newBackgroundData.url) {
          result = updateSlideBackgroundToImage(currentSlide, newBackgroundData.url);
          updatedSlide = result.updatedSlide;
        }
        break;
      case 'gradient':
        if (newBackgroundData.colors) {
          // Передаем direction, если он есть, иначе используется значение по умолчанию в utils
          result = updateSlideBackgroundToGradient(currentSlide, newBackgroundData.colors, newBackgroundData.direction);
          updatedSlide = result.updatedSlide;
        }
        break;
      case 'clear':
        result = clearSlideBackground(currentSlide);
        updatedSlide = result.updatedSlide;
        break;
      default:
        console.error("applyBackground: Unknown background type:", newBackgroundData.type);
    }

    if (!updatedSlide) {
      console.error("applyBackground: Failed to update slide background.");
      return currentPresentation;
    }

    // Создаем новую презентацию с обновленным слайдом
    const updatedSlides = [...currentPresentation.slides];
    updatedSlides[currentSlideIndex] = updatedSlide;

    return {
      ...currentPresentation,
      slides: updatedSlides,
      date_updated: Date.now(),
    };
  };

  return {
    isModalOpen,
    openModal,
    closeModal,
    applyBackground,
  };
};

export default useBackgroundEditor;