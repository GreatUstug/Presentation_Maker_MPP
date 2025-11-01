import { Slide } from "src/types/slides.ts";
import { TextElement } from "src/types/slideContent.ts";
import { Command } from "src/types/commandHistory.ts";

// Обновляем ТОЛЬКО текстовые свойства — content, fontFamily, fontSize, color
export const updateTextElement = (
  slide: Slide,
  elementId: string,
  updates: Partial<
    Pick<TextElement, "content" | "fontFamily" | "fontSize" | "color">
  >,
): { updatedSlide: Slide; command: Command } | null => {
  const elementIndex = slide.elements.findIndex(
    (e) => e.id === elementId && e.type === "text",
  );
  if (elementIndex === -1) return null;

  const oldElement = slide.elements[elementIndex] as TextElement;

  const updatedElement: TextElement = {
    ...oldElement,
    ...updates,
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
    type: "UpdateTextElement",
    payload: {
      elementId,
      slideId: slide.id,
      oldValues: {
        content: oldElement.content,
        fontFamily: oldElement.fontFamily,
        fontSize: oldElement.fontSize,
        color: oldElement.color,
      },
      newValues: {
        content: updatedElement.content,
        fontFamily: updatedElement.fontFamily,
        fontSize: updatedElement.fontSize,
        color: updatedElement.color,
      },
    },
    timestamp: Date.now(),
  };

  return { updatedSlide, command };
};