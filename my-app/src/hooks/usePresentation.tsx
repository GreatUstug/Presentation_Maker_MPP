import { useState, useCallback } from 'react';
import type { Presentation } from "../types/presentation";
import type {Slides} from "../types/slides.ts";
import type { ToolAction } from '../components/ToolBar/ToolBar.tsx';
import { updatePresentationTitle } from "../utils/presentationUtils";
import { handlePresentationAction } from "../utils/presentationMakerUtils";

export function usePresentation(initialPresentation: Presentation) {
  const [presentation, setPresentation] = useState<Presentation>(initialPresentation);

  const handleTitleChange = useCallback((newTitle: string) => {
    setPresentation(prev => updatePresentationTitle(prev, newTitle));
  }, []);

  const handleAction = useCallback((action: ToolAction) => {
    setPresentation(prev => {
      const newPresentation = handlePresentationAction(action, prev);
      return newPresentation && newPresentation !== prev ? newPresentation : prev;
    });
  }, []);

  const handleSlideOrderChange = useCallback((newSlides: Slides) => {
    setPresentation(prev => {
      const currentSlideId = prev.slides[prev.currentIndex].id;
      const newCurrentIndex = newSlides.findIndex(slide => slide.id === currentSlideId);

      return {
        ...prev,
        slides: newSlides,
        currentIndex: newCurrentIndex !== -1 ? newCurrentIndex : prev.currentIndex
      };
    });
  }, []);

  return {
    presentation,
    setPresentation,
    handleTitleChange,
    handleAction,
    handleSlideOrderChange
  };
}