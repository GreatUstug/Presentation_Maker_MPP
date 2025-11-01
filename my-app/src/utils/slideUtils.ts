import type { Presentation } from "../types/presentation.ts";
import type { Slide } from "../types/slides.ts";
import type { Command } from "../types/commandHistory.ts";
import generateId from "./generateId.ts";

const createEmptySlide = (): Slide => ({
  id: generateId(),
  background: null,
  elements: [],
  date_created: Date.now(),
  date_updated: Date.now(),
});

const addSlide = (
  presentation: Presentation,
): {
  updatedPresentation: Presentation;
  command: Command;
} => {
  const newSlide: Slide = createEmptySlide();

  const { slides, currentIndex } = presentation;
  const insertIndex = currentIndex < 0 ? 0 : currentIndex + 1;

  const updatedSlides: Slide[] = [...slides];
  updatedSlides.splice(insertIndex, 0, newSlide); // <-- Вставляем newSlide на позицию insertIndex

  const updatedPresentation: Presentation = {
    ...presentation,
    slides: updatedSlides,
    currentIndex: insertIndex,
    date_updated: Date.now(),
  };

  const command: Command = {
    type: "AddSlide",
    payload: {
      slideId: newSlide.id,
      index: insertIndex,
    },
    timestamp: Date.now(),
  };

  return { updatedPresentation, command };
};

const deleteSlide = (
  presentation: Presentation,
  slideId: string,
): { updatedPresentation: Presentation; command: Command } | null => {
  const slideIndex = presentation.slides.findIndex((s) => s.id === slideId);
  if (presentation.slides.length == 1) return null;

  const slideToDelete = presentation.slides[slideIndex];
  const updatedSlides = presentation.slides.filter((s) => s.id !== slideId);

  let newIndex: number = presentation.currentIndex;

  if (presentation.currentIndex === slideIndex) {
    newIndex =
      slideIndex === presentation.slides.length - 1
        ? slideIndex - 1
        : slideIndex;
  } else if (presentation.currentIndex > slideIndex) {
    newIndex = presentation.currentIndex - 1;
  }

  const updatedPresentation: Presentation = {
    ...presentation,
    slides: updatedSlides,
    currentIndex: updatedSlides.length === 0 ? -1 : Math.max(0, newIndex),
    date_updated: Date.now(),
  };

  const command: Command = {
    type: "DeleteSlide",
    payload: {
      slide: slideToDelete,
      index: slideIndex,
    },
    timestamp: Date.now(),
  };

  return { updatedPresentation, command };
};

const moveSlide = (
  presentation: Presentation,
  fromIndex: number,
  toIndex: number,
): { updatedPresentation: Presentation; command: Command } | null => {
  const { slides, currentIndex } = presentation;

  if (fromIndex < 0 || fromIndex >= slides.length) return null;
  if (toIndex < 0 || toIndex >= slides.length) return null;
  if (fromIndex === toIndex) return null;

  const updatedSlides = [...slides];

  const [movedSlide] = updatedSlides.splice(fromIndex, 1);
  updatedSlides.splice(toIndex, 0, movedSlide);

  let newCurrentIndex = currentIndex;

  if (currentIndex === fromIndex) {
    newCurrentIndex = toIndex;
  } else if (currentIndex > fromIndex && currentIndex <= toIndex) {
    newCurrentIndex -= 1;
  } else if (currentIndex < fromIndex && currentIndex >= toIndex) {
    newCurrentIndex += 1;
  }

  const updatedPresentation: Presentation = {
    ...presentation,
    slides: updatedSlides,
    currentIndex: newCurrentIndex,
    date_updated: Date.now(),
  };

  const command: Command = {
    type: "MoveSlide",
    payload: {
      slideId: movedSlide.id,
      fromIndex,
      toIndex,
      oldCurrentIndex: currentIndex,
      newCurrentIndex,
    },
    timestamp: Date.now(),
  };

  return { updatedPresentation, command };
};

export { addSlide, deleteSlide, moveSlide };
