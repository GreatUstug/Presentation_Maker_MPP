import type { Slide } from "../types/slides.ts";
import type { Command } from "../types/commandHistory.ts";
import type { ResizeDirection } from "../types/resize.ts";
import type { SlideElement } from "../types/slideContent.ts";

export const moveElement = (
  slide: Slide,
  elementId: string,
  newX: number,
  newY: number,
): { updatedSlide: Slide; command: Command } | null => {
  const elementIndex = slide.elements.findIndex((e) => e.id === elementId);
  if (elementIndex === -1) return null;

  const oldElement = slide.elements[elementIndex];

  const updatedElement: SlideElement = {
    ...oldElement,
    x: newX,
    y: newY,
    date_updated: Date.now(),
  };

  const updatedElements = [...slide.elements];
  updatedElements[elementIndex] = updatedElement;

  const updatedSlide: Slide = {
    ...slide,
    elements: updatedElements,
    date_updated: Date.now(),
  };

  const command: Command = {
    type: "MoveElement",
    payload: {
      elementId,
      slideId: slide.id,
      oldX: oldElement.x,
      oldY: oldElement.y,
      newX,
      newY,
    },
    timestamp: Date.now(),
  };

  return { updatedSlide, command };
};

export const resizeElement = (
  slide: Slide,
  elementId: string,
  newWidth: number,
  newHeight: number,
  direction: ResizeDirection,
): { updatedSlide: Slide; command: Command } | null => {
  const elementIndex = slide.elements.findIndex((e) => e.id === elementId);
  if (elementIndex === -1) return null;

  const oldElement = slide.elements[elementIndex];

  let newX = oldElement.x;
  let newY = oldElement.y;

  // Сдвигаем элемент, если тянем за левую или верхнюю сторону
  if (direction.includes("left")) {
    const deltaWidth = oldElement.width - newWidth;
    newX = oldElement.x + deltaWidth;
  }

  if (direction.includes("top")) {
    const deltaHeight = oldElement.height - newHeight;
    newY = oldElement.y + deltaHeight;
  }

  const updatedElement: SlideElement = {
    ...oldElement,
    x: newX,
    y: newY,
    width: newWidth,
    height: newHeight,
    date_updated: Date.now(),
  };

  const updatedElements = [...slide.elements];
  updatedElements[elementIndex] = updatedElement;

  const updatedSlide: Slide = {
    ...slide,
    elements: updatedElements,
    date_updated: Date.now(),
  };

  const command: Command = {
    type: "ResizeElement",
    payload: {
      elementId,
      slideId: slide.id,
      oldX: oldElement.x,
      oldY: oldElement.y,
      oldWidth: oldElement.width,
      oldHeight: oldElement.height,
      newX,
      newY,
      newWidth,
      newHeight,
      direction,
    },
    timestamp: Date.now(),
  };

  return { updatedSlide, command };
};