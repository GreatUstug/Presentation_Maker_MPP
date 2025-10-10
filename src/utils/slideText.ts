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

function assert(condition: boolean, message: string): void {
  if (!condition) {
    throw new Error(`TEST FAILED: ${message}`);
  }
  console.log(`${message}`);
}

const createMinimalSlide = (): Slide => ({
  id: "",
  background: null,
  elements: [
    {
      id: "txt-min",
      type: "text",
      content: "",
      fontFamily: "",
      fontSize: 0,
      color: "",
      x: 0,
      y: 0,
      width: 0,
      height: 0,
      date_created: 0,
      date_updated: 0,
    },
  ],
  date_created: 0,
  date_updated: 0,
});

const createMaximalSlide = (): Slide => ({
  id: "max-slide-1",
  background: {
    type: "color",
    value: "#ffffff",
  },
  elements: [
    {
      id: "txt-max",
      type: "text",
      content: "Hello, World! This is a long text for testing.",
      fontFamily: "Georgia, serif",
      fontSize: 24,
      color: "#333333",
      x: 50,
      y: 100,
      width: 400,
      height: 60,
      date_created: 1000,
      date_updated: 1000,
    },
    {
      id: "img-1",
      type: "image",
      url: "https://example.com/photo.jpg",
      source: "external",
      x: 200,
      y: 200,
      width: 150,
      height: 100,
      date_created: 1000,
      date_updated: 1000,
    },
  ],
  date_created: 999,
  date_updated: 999,
});

{
  const slide = createMinimalSlide();
  const updates = {
    content: "Updated content",
    fontFamily: "Arial",
    fontSize: 16,
    color: "#000000",
  };

  const result = updateTextElement(slide, "txt-min", updates);

  // Проверяем, что вернулся результат (не null)
  assert(result !== null, "Функция должна вернуть объект, а не null");

  const { updatedSlide, command } = result!;

  // Проверяем, что элемент обновился
  const updatedElement = updatedSlide.elements.find(
    (e) => e.id === "txt-min",
  ) as TextElement;
  assert(
    updatedElement.content === updates.content,
    "content должен быть обновлён",
  );
  assert(
    updatedElement.fontFamily === updates.fontFamily,
    "fontFamily должен быть обновлён",
  );
  assert(
    updatedElement.fontSize === updates.fontSize,
    "fontSize должен быть обновлён",
  );
  assert(updatedElement.color === updates.color, "color должен быть обновлён");

  // Проверяем, что неизменяемые поля остались
  assert(updatedElement.x === 0, "x не должен меняться");
  assert(updatedElement.y === 0, "y не должен меняться");
  assert(updatedElement.width === 0, "width не должен меняться");
  assert(updatedElement.height === 0, "height не должен меняться");
  assert(updatedElement.date_created === 0, "date_created не должен меняться");

  // Проверяем, что date_updated обновился
  assert(
    updatedSlide.date_updated > slide.date_updated,
    "date_updated слайда должен быть обновлён",
  );
  assert(
    updatedElement.date_updated > slide.elements[0].date_updated,
    "date_updated элемента должен быть обновлён",
  );

  // Проверяем команду
  assert(
    command.type === "UpdateTextElement",
    "тип команды должен быть 'UpdateTextElement'",
  );
  assert(
    command.payload.elementId === "txt-min",
    "payload.elementId должен совпадать",
  );
  assert(
    command.payload.slideId === slide.id,
    "payload.slideId должен совпадать",
  );

  assert(
    command.payload.oldValues.content === "",
    "oldValues.content должен быть пустым",
  );
  assert(
    command.payload.oldValues.fontFamily === "",
    "oldValues.fontFamily должен быть пустым",
  );
  assert(
    command.payload.oldValues.fontSize === 0,
    "oldValues.fontSize должен быть 0",
  );
  assert(
    command.payload.oldValues.color === "",
    "oldValues.color должен быть пустым",
  );

  assert(
    command.payload.newValues.content === updates.content,
    "newValues.content должен совпадать",
  );
  assert(
    command.payload.newValues.fontFamily === updates.fontFamily,
    "newValues.fontFamily должен совпадать",
  );
  assert(
    command.payload.newValues.fontSize === updates.fontSize,
    "newValues.fontSize должен совпадать",
  );
  assert(
    command.payload.newValues.color === updates.color,
    "newValues.color должен совпадать",
  );

  assert(typeof command.timestamp === "number", "timestamp должен быть числом");
}

{
  const slide = createMaximalSlide();
  const updates = {
    content: "New Max Content!",
    fontFamily: "Courier New",
    fontSize: 32,
    color: "#ff0000",
  };

  const result = updateTextElement(slide, "txt-max", updates);

  assert(result !== null, "Функция должна вернуть объект, а не null");

  const { updatedSlide, command } = result!;

  const updatedElement = updatedSlide.elements.find(
    (e) => e.id === "txt-max",
  ) as TextElement;

  // Проверяем обновление
  assert(
    updatedElement.content === updates.content,
    "content должен быть обновлён",
  );
  assert(
    updatedElement.fontFamily === updates.fontFamily,
    "fontFamily должен быть обновлён",
  );
  assert(
    updatedElement.fontSize === updates.fontSize,
    "fontSize должен быть обновлён",
  );
  assert(updatedElement.color === updates.color, "color должен быть обновлён");

  // Проверяем, что неизменяемые поля остались
  assert(updatedElement.x === 50, "x не должен меняться");
  assert(updatedElement.y === 100, "y не должен меняться");
  assert(updatedElement.width === 400, "width не должен меняться");
  assert(updatedElement.height === 60, "height не должен меняться");
  assert(
    updatedElement.date_created === 1000,
    "date_created не должен меняться",
  );

  // Проверяем, что date_updated обновился
  assert(
    updatedSlide.date_updated > slide.date_updated,
    "date_updated слайда должен быть обновлён",
  );
  assert(
    updatedElement.date_updated > slide.elements[0].date_updated,
    "date_updated элемента должен быть обновлён",
  );

  // Проверяем команду
  assert(
    command.type === "UpdateTextElement",
    "тип команды должен быть 'UpdateTextElement'",
  );
  assert(
    command.payload.elementId === "txt-max",
    "payload.elementId должен совпадать",
  );
  assert(
    command.payload.slideId === slide.id,
    "payload.slideId должен совпадать",
  );

  assert(
    command.payload.oldValues.content ===
      "Hello, World! This is a long text for testing.",
    "oldValues.content должен быть старым",
  );
  assert(
    command.payload.oldValues.fontFamily === "Georgia, serif",
    "oldValues.fontFamily должен быть старым",
  );
  assert(
    command.payload.oldValues.fontSize === 24,
    "oldValues.fontSize должен быть старым",
  );
  assert(
    command.payload.oldValues.color === "#333333",
    "oldValues.color должен быть старым",
  );

  assert(
    command.payload.newValues.content === updates.content,
    "newValues.content должен совпадать",
  );
  assert(
    command.payload.newValues.fontFamily === updates.fontFamily,
    "newValues.fontFamily должен совпадать",
  );
  assert(
    command.payload.newValues.fontSize === updates.fontSize,
    "newValues.fontSize должен совпадать",
  );
  assert(
    command.payload.newValues.color === updates.color,
    "newValues.color должен совпадать",
  );

  assert(typeof command.timestamp === "number", "timestamp должен быть числом");

  // Проверяем, что изображение не затронуто
  const imageElement = updatedSlide.elements.find((e) => e.id === "img-1");
  assert(
    imageElement?.type === "image",
    "изображение должно остаться неизменным",
  );
}

{
  const slide = createMinimalSlide();
  const updates = { content: "should not update" };

  const result = updateTextElement(slide, "non-existent-id", updates);

  assert(
    result === null,
    "Функция должна вернуть null, если элемент не найден",
  );
}

{
  const slide = createMaximalSlide();
  const updates = { content: "should not update" };

  const result = updateTextElement(slide, "img-1", updates); // пытаемся обновить изображение как текст

  assert(
    result === null,
    "Функция должна вернуть null, если элемент не является текстом",
  );
}

{
  const slide = createMinimalSlide();
  const updates = { content: "Only content changed" }; // только content

  const result = updateTextElement(slide, "txt-min", updates);

  assert(result !== null, "Функция должна вернуть объект");

  const { updatedSlide } = result!;
  const updatedElement = updatedSlide.elements[0] as TextElement;

  assert(
    updatedElement.content === "Only content changed",
    "content должен быть обновлён",
  );
  assert(
    updatedElement.fontFamily === "",
    "fontFamily должен остаться пустым (не трогался)",
  );
  assert(
    updatedElement.fontSize === 0,
    "fontSize должен остаться 0 (не трогался)",
  );
  assert(
    updatedElement.color === "",
    "color должен остаться пустым (не трогался)",
  );
}

console.log("Все тесты для updateTextElement пройдены успешно!");
