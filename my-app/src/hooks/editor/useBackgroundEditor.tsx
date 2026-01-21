// src/hooks/useBackgroundEditor.ts

import { useCallback, useState } from "react";
import type { Presentation } from "../../types/presentation.ts";
import type { Slide } from "../../types/slides.ts";
import {
  clearSlideBackground,
  updateSlideBackgroundToColor,
  updateSlideBackgroundToGradient,
  updateSlideBackgroundToImage
} from "../../utils/slideBackground.ts";
import { appwriteService } from "../../services/appwriteService.ts";

export interface BackgroundData {
  type: "color" | "image" | "gradient" | "clear";
  value?: string;
  url?: string;
  colors?: string[];
  direction?: "horizontal" | "vertical" | "radial";
  file?: File; // Для загрузки изображений
}

interface UseBackgroundEditorReturn {
  isModalOpen: boolean;
  openModal: () => void;
  closeModal: () => void;
  applyBackground: (newBackgroundData: BackgroundData, currentPresentation: Presentation, currentSlideIndex: number) => Promise<Presentation>;
}

const useBackgroundEditor = (): UseBackgroundEditorReturn => {
  const [isModalOpen, setIsModalOpen] = useState(false);

  const openModal = () => {
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
  };

  const applyBackground = useCallback(async (
    newBackgroundData: BackgroundData,
    currentPresentation: Presentation,
    currentSlideIndex: number
  ): Promise<Presentation> => {
    const currentSlide = currentPresentation.slides[currentSlideIndex];

    if (!currentSlide) {
      console.error("applyBackground: Current slide not found.");
      return currentPresentation;
    }

    let updatedSlide: Slide | undefined;

    try {
      switch (newBackgroundData.type) {
        case "color":
          if (newBackgroundData.value) {
            const result = updateSlideBackgroundToColor(currentSlide, newBackgroundData.value);
            updatedSlide = result.updatedSlide;
          }
          break;
        case "image":
          if (newBackgroundData.file) {
            // Загружаем изображение в Storage
            const url = await appwriteService.uploadImage(newBackgroundData.file);
            const result = updateSlideBackgroundToImage(currentSlide, url, "storage");
            updatedSlide = result.updatedSlide;
          } else if (newBackgroundData.url) {
            const result = updateSlideBackgroundToImage(currentSlide, newBackgroundData.url, "external");
            updatedSlide = result.updatedSlide;
          }
          break;
        case "gradient":
          if (newBackgroundData.colors) {
            const result = updateSlideBackgroundToGradient(currentSlide, newBackgroundData.colors, newBackgroundData.direction);
            updatedSlide = result.updatedSlide;
          }
          break;
        case "clear":
          const result = clearSlideBackground(currentSlide);
          updatedSlide = result.updatedSlide;
          break;
        default:
          console.error("applyBackground: Unknown background type:", newBackgroundData.type);
      }

      if (!updatedSlide) {
        console.error("applyBackground: Failed to update slide background.");
        return currentPresentation;
      }

      const updatedSlides = [...currentPresentation.slides];
      updatedSlides[currentSlideIndex] = updatedSlide;

      return {
        ...currentPresentation,
        slides: updatedSlides,
        date_updated: Date.now()
      };
    } catch (error) {
      console.error("applyBackground: Error applying background:", error);
      throw error;
    }
  }, []);

  return {
    isModalOpen,
    openModal,
    closeModal,
    applyBackground
  };
};

export default useBackgroundEditor;