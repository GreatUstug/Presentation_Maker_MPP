import type { Presentation } from "src/components/types/presentation.ts";
import { Slide } from "src/components/types/slides.ts";
import { Command } from "src/components/types/commandHistory.ts";
import { ImageElement, SlideElement, TextElement } from "src/components/types/slideContent.ts";
import { generateId } from "./generateId.ts";

const createTextElement = (x: number, y: number): TextElement => ({
  id: generateId,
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
    date_updated: Date.now(), // обновляем дату слайда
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
  id: generateId,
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
      element: elementToDelete, // сохраняем для undo
      slideId: slide.id,
    },
    timestamp: Date.now(),
  };

  return { updatedSlide, command };
};

// function assert(condition: boolean, message: string): void {
//   if (!condition) {
//     throw new Error(`TEST FAILED: ${message}`);
//   }
//   console.log(`${message}`);
// }
//
// const createMinimalSlide = (): Slide => ({
//   id: "",
//   background: null,
//   elements: [],
//   date_created: 0,
//   date_updated: 0,
// });
//
// const createMaximalSlide = (): Slide => ({
//   id: "max-slide-1",
//   background: {
//     type: "color",
//     value: "#ffffff",
//   },
//   elements: [
//     {
//       id: "txt-1",
//       type: "text",
//       content: "Existing text",
//       fontFamily: "Arial",
//       fontSize: 18,
//       color: "#333333",
//       x: 50,
//       y: 50,
//       width: 150,
//       height: 40,
//       date_created: 1000,
//       date_updated: 1000,
//     },
//     {
//       id: "img-1",
//       type: "image",
//       url: "https://example.com/photo.jpg",
//       source: "external",
//       x: 250,
//       y: 100,
//       width: 200,
//       height: 150,
//       date_created: 1000,
//       date_updated: 1000,
//     },
//   ],
//   date_created: 999,
//   date_updated: 999,
// });
//
// {
//   const slide = createMinimalSlide();
//   const { updatedSlide, command } = addTextElement(slide, 50, 60);
//
//   // Проверяем, что элемент добавлен
//   assert(
//     updatedSlide.elements.length === 1,
//     "должен быть 1 элемент после добавления",
//   );
//   const addedElement = updatedSlide.elements[0] as TextElement;
//
//   // Проверяем поля текстового элемента
//   assert(addedElement.type === "text", "тип должен быть 'text'");
//   assert(
//     addedElement.content === "Новый текст",
//     "content должен быть 'Новый текст'",
//   );
//   assert(addedElement.fontFamily === "Arial", "fontFamily должен быть 'Arial'");
//   assert(addedElement.fontSize === 24, "fontSize должен быть 24");
//   assert(addedElement.color === "#000000", "color должен быть #000000");
//   assert(addedElement.x === 50, "x должен быть 50");
//   assert(addedElement.y === 60, "y должен быть 60");
//   assert(addedElement.width === 200, "width должен быть 200");
//   assert(addedElement.height === 50, "height должен быть 50");
//   assert(typeof addedElement.id === "string", "id должен быть строкой");
//   assert(
//     addedElement.date_created === addedElement.date_updated,
//     "date_created === date_updated",
//   );
//
//   // Проверяем, что date_updated слайда обновился
//   assert(
//     updatedSlide.date_updated > slide.date_updated,
//     "date_updated слайда должен быть обновлён",
//   );
//
//   // Проверяем команду
//   assert(
//     command.type === "AddTextElement",
//     "тип команды должен быть 'AddTextElement'",
//   );
//   assert(
//     command.payload.elementId === addedElement.id,
//     "payload.elementId должен совпадать",
//   );
//   assert(
//     command.payload.slideId === slide.id,
//     "payload.slideId должен совпадать",
//   );
//   assert(command.payload.x === 50, "payload.x должен быть 50");
//   assert(command.payload.y === 60, "payload.y должен быть 60");
//   assert(typeof command.timestamp === "number", "timestamp должен быть числом");
// }
//
// {
//   const slide = createMaximalSlide();
//   const { updatedSlide, command } = addTextElement(slide, 400, 300);
//
//   // Проверяем, что элемент добавлен
//   assert(
//     updatedSlide.elements.length === 3,
//     "должно быть 3 элемента после добавления",
//   );
//   const addedElement = updatedSlide.elements[2] as TextElement;
//
//   // Проверяем поля
//   assert(addedElement.type === "text", "тип должен быть 'text'");
//   assert(addedElement.x === 400, "x должен быть 400");
//   assert(addedElement.y === 300, "y должен быть 300");
//
//   // Проверяем, что старые элементы не изменились
//   const oldText = updatedSlide.elements[0] as TextElement;
//   const oldImage = updatedSlide.elements[1] as ImageElement;
//   assert(oldText.id === "txt-1", "старый текст не должен меняться");
//   assert(oldImage.id === "img-1", "старое изображение не должно меняться");
//
//   // Проверяем, что date_updated слайда обновился
//   assert(
//     updatedSlide.date_updated > slide.date_updated,
//     "date_updated слайда должен быть обновлён",
//   );
//
//   // Проверяем команду
//   assert(
//     command.type === "AddTextElement",
//     "тип команды должен быть 'AddTextElement'",
//   );
//   assert(
//     command.payload.slideId === slide.id,
//     "payload.slideId должен совпадать",
//   );
//   assert(command.payload.x === 400, "payload.x должен быть 400");
//   assert(command.payload.y === 300, "payload.y должен быть 300");
//   assert(typeof command.timestamp === "number", "timestamp должен быть числом");
// }
//
// {
//   const slide = createMinimalSlide();
//   const { updatedSlide, command } = addImageElement(
//     slide,
//     "https://test.com/img.png",
//     "external",
//     80,
//     90,
//   );
//
//   assert(
//     updatedSlide.elements.length === 1,
//     "должен быть 1 элемент после добавления",
//   );
//   const addedElement = updatedSlide.elements[0] as ImageElement;
//
//   assert(addedElement.type === "image", "тип должен быть 'image'");
//   assert(
//     addedElement.url === "https://test.com/img.png",
//     "url должен совпадать",
//   );
//   assert(addedElement.source === "external", "source должен быть 'external'");
//   assert(addedElement.x === 80, "x должен быть 80");
//   assert(addedElement.y === 90, "y должен быть 90");
//   assert(addedElement.width === 300, "width должен быть 300");
//   assert(addedElement.height === 200, "height должен быть 200");
//   assert(typeof addedElement.id === "string", "id должен быть строкой");
//   assert(
//     addedElement.date_created === addedElement.date_updated,
//     "date_created === date_updated",
//   );
//
//   assert(
//     updatedSlide.date_updated > slide.date_updated,
//     "date_updated слайда должен быть обновлён",
//   );
//
//   assert(
//     command.type === "AddImageElement",
//     "тип команды должен быть 'AddImageElement'",
//   );
//   assert(
//     command.payload.elementId === addedElement.id,
//     "payload.elementId должен совпадать",
//   );
//   assert(
//     command.payload.slideId === slide.id,
//     "payload.slideId должен совпадать",
//   );
//   assert(
//     command.payload.url === "https://test.com/img.png",
//     "payload.url должен совпадать",
//   );
//   assert(
//     command.payload.source === "external",
//     "payload.source должен быть 'external'",
//   );
//   assert(command.payload.x === 80, "payload.x должен быть 80");
//   assert(command.payload.y === 90, "payload.y должен быть 90");
//   assert(typeof command.timestamp === "number", "timestamp должен быть числом");
// }
//
// {
//   const slide = createMaximalSlide();
//   const { updatedSlide, command } = addImageElement(
//     slide,
//     "https://example.com/new.jpg",
//     "local",
//     600,
//     400,
//   );
//
//   assert(
//     updatedSlide.elements.length === 3,
//     "должно быть 3 элемента после добавления",
//   );
//   const addedElement = updatedSlide.elements[2] as ImageElement;
//
//   assert(addedElement.type === "image", "тип должен быть 'image'");
//   assert(
//     addedElement.url === "https://example.com/new.jpg",
//     "url должен совпадать",
//   );
//   assert(addedElement.source === "local", "source должен быть 'local'");
//   assert(addedElement.x === 600, "x должен быть 600");
//   assert(addedElement.y === 400, "y должен быть 400");
//
//   const oldText = updatedSlide.elements[0] as TextElement;
//   const oldImage = updatedSlide.elements[1] as ImageElement;
//   assert(oldText.id === "txt-1", "старый текст не должен меняться");
//   assert(oldImage.id === "img-1", "старое изображение не должно меняться");
//
//   assert(
//     updatedSlide.date_updated > slide.date_updated,
//     "date_updated слайда должен быть обновлён",
//   );
//
//   assert(
//     command.type === "AddImageElement",
//     "тип команды должен быть 'AddImageElement'",
//   );
//   assert(
//     command.payload.slideId === slide.id,
//     "payload.slideId должен совпадать",
//   );
//   assert(
//     command.payload.url === "https://example.com/new.jpg",
//     "payload.url должен совпадать",
//   );
//   assert(
//     command.payload.source === "local",
//     "payload.source должен быть 'local'",
//   );
//   assert(command.payload.x === 600, "payload.x должен быть 600");
//   assert(command.payload.y === 400, "payload.y должен быть 400");
//   assert(typeof command.timestamp === "number", "timestamp должен быть числом");
// }
//
// {
//   const slide = createMinimalSlide();
//   const { updatedSlide: slideWithText, command: cmd1 } = addTextElement(
//     slide,
//     10,
//     10,
//   );
//   const { updatedSlide, command } = deleteElement(
//     slideWithText,
//     slideWithText.elements[0].id,
//   );
//
//   // Проверяем, что элемент удалён
//   assert(
//     updatedSlide.elements.length === 0,
//     "должно быть 0 элементов после удаления",
//   );
//   // assert(updatedSlide.date_updated !== slideWithText.date_updated, "date_updated слайда должен быть обновлён");
//
//   // Проверяем команду
//   assert(
//     command.type === "DeleteElement",
//     "тип команды должен быть 'DeleteElement'",
//   );
//   assert(
//     command.payload.slideId === slide.id,
//     "payload.slideId должен совпадать",
//   );
//   assert(
//     command.payload.element.id === slideWithText.elements[0].id,
//     "payload.element.id должен совпадать",
//   );
//   assert(
//     command.payload.element.type === "text",
//     "удалённый элемент должен быть текстом",
//   );
//   assert(typeof command.timestamp === "number", "timestamp должен быть числом");
// }
//
// {
//   const slide = createMaximalSlide();
//   const { updatedSlide, command } = deleteElement(slide, "txt-1");
//
//   assert(
//     updatedSlide.elements.length === 1,
//     "должно быть 1 элемент после удаления",
//   );
//   assert(
//     updatedSlide.elements[0].id === "img-1",
//     "должен остаться только img-1",
//   );
//
//   assert(
//     updatedSlide.date_updated > slide.date_updated,
//     "date_updated слайда должен быть обновлён",
//   );
//
//   assert(
//     command.type === "DeleteElement",
//     "тип команды должен быть 'DeleteElement'",
//   );
//   assert(
//     command.payload.slideId === slide.id,
//     "payload.slideId должен совпадать",
//   );
//   assert(
//     command.payload.element.id === "txt-1",
//     "удалённый элемент должен быть txt-1",
//   );
//   assert(
//     command.payload.element.type === "text",
//     "удалённый элемент должен быть текстом",
//   );
//   assert(
//     command.payload.element.content === "Existing text",
//     "данные элемента должны быть сохранены",
//   );
//   assert(typeof command.timestamp === "number", "timestamp должен быть числом");
// }
//
// {
//   const slide = createMinimalSlide();
//   const result = deleteElement(slide, "non-existent");
//   assert(
//     result === null,
//     "Функция должна вернуть null, если элемент не найден",
//   );
// }
//
// {
//   const slide = createMaximalSlide();
//   const result = deleteElement(slide, "img-1"); // найдется
//   assert(result !== null, "img-1 найден — должен вернуться объект");
//
//   const result2 = deleteElement(slide, "no-such-id");
//   assert(
//     result2 === null,
//     "Функция должна вернуть null, если элемент не существует",
//   );
// }
//
// {
//   const slide = createMinimalSlide();
//   const result = deleteElement(slide, "any-id");
//   assert(result === null, "Пустой слайд → всегда null при удалении");
// }
//
// {
//   const slide = createMinimalSlide();
//   const { updatedSlide, command } = addTextElement(slide); // без аргументов
//
//   const addedElement = updatedSlide.elements[0] as TextElement;
//   assert(addedElement.x === 100, "x по умолчанию должен быть 100");
//   assert(addedElement.y === 100, "y по умолчанию должен быть 100");
// }
//
// {
//   const slide = createMinimalSlide();
//   const { updatedSlide, command } = addImageElement(
//     slide,
//     "https://test.com/img.png",
//   ); // без source, x, y
//
//   const addedElement = updatedSlide.elements[0] as ImageElement;
//   assert(
//     addedElement.source === "local",
//     "source по умолчанию должен быть 'local'",
//   );
//   assert(addedElement.x === 100, "x по умолчанию должен быть 100");
//   assert(addedElement.y === 100, "y по умолчанию должен быть 100");
// }
//
// console.log(
//   "\n🎉 Все тесты для addTextElement, addImageElement и deleteElement пройдены успешно!",
// );
