import type { Presentation } from "../types/presentation.ts";
import type { Slide } from "../types/slides.ts";
import type { Command } from "../types/commandHistory.ts";
import type { ImageElement, SlideElement, TextElement } from "../types/slideContent.ts";
import generateId from "./generateId.ts";

const createTextElement = (x: number, y: number): TextElement => ({
  id: generateId(),
  type: "text",
  content: "Новый текст",
  fontFamily: "Arial",
  fontSize: 24,
  color: "#000000",
  x,
  y,
  width: 200,
  height: 50,
  date_created: Date.now(),
  date_updated: Date.now(),
});

export const addTextElement = (
  slide: Slide,
  x: number = 100,
  y: number = 100,
): { updatedSlide: Slide; command: Command } => {
  const newText = createTextElement(x, y);
  const updatedElements = [...slide.elements, newText];

  const updatedSlide: Slide = {
    ...slide,
    elements: updatedElements,
    date_updated: Date.now(),
  };

  const command: Command = {
    type: "AddTextElement",
    payload: {
      elementId: newText.id,
      slideId: slide.id,
      x,
      y,
    },
    timestamp: Date.now(),
  };

  return { updatedSlide, command };
};

const createImageElement = (
  url: string,
  source: "local" | "external",
  x: number,
  y: number,
): ImageElement => ({
  id: generateId(), // исправлено: generateId() вместо generateId
  type: "image",
  url,
  source,
  x,
  y,
  width: 300,
  height: 200,
  date_created: Date.now(),
  date_updated: Date.now(),
});

export const addImageElement = (
  slide: Slide,
  url: string,
  source: "local" | "external" = "local",
  x: number = 100,
  y: number = 100,
): { updatedSlide: Slide; command: Command } => {
  const newImage = createImageElement(url, source, x, y);
  const updatedElements = [...slide.elements, newImage];

  const updatedSlide: Slide = {
    ...slide,
    elements: updatedElements,
    date_updated: Date.now(),
  };

  const command: Command = {
    type: "AddImageElement",
    payload: {
      elementId: newImage.id,
      slideId: slide.id,
      url,
      source,
      x,
      y,
    },
    timestamp: Date.now(),
  };

  return { updatedSlide, command };
};

export const deleteElement = (
  slide: Slide,
  elementId: string,
): { updatedSlide: Slide; command: Command } | null => {
  const elementToDelete = slide.elements.find((e) => e.id === elementId);
  if (!elementToDelete) return null;

  const updatedElements = slide.elements.filter((e) => e.id !== elementId);

  const updatedSlide: Slide = {
    ...slide,
    elements: updatedElements,
    date_updated: Date.now(),
  };

  const command: Command = {
    type: "DeleteElement",
    payload: {
      element: elementToDelete,
      slideId: slide.id,
    },
    timestamp: Date.now(),
  };

  return { updatedSlide, command };
};