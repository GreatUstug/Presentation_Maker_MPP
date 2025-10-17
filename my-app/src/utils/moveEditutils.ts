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
//   elements: [
//     {
//       id: "txt-min",
//       type: "text",
//       content: "",
//       fontFamily: "",
//       fontSize: 0,
//       color: "",
//       x: 0,
//       y: 0,
//       width: 0,
//       height: 0,
//       date_created: 0,
//       date_updated: 0,
//     },
//   ],
//   date_created: 0,
//   date_updated: 0,
// });
//
// const createMaximalSlide = (): Slide => ({
//   id: "max-slide-1",
//   background: { type: "color", value: "#ffffff" },
//   elements: [
//     {
//       id: "txt-max",
//       type: "text",
//       content: "Max Text",
//       fontFamily: "Arial",
//       fontSize: 24,
//       color: "#333333",
//       x: 100,
//       y: 50,
//       width: 200,
//       height: 60,
//       date_created: 1000,
//       date_updated: 1000,
//     },
//     {
//       id: "img-max",
//       type: "image",
//       url: "https://example.com/photo.jpg",
//       source: "external",
//       x: 350,
//       y: 80,
//       width: 150,
//       height: 120,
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
//   const result = moveElement(slide, "txt-min", 10, 20);
//
//   assert(result !== null, "Функция должна вернуть объект, а не null");
//
//   const { updatedSlide, command } = result;
//
//   const updatedElement = updatedSlide.elements[0];
//
//   // Проверяем перемещение
//   assert(updatedElement.x === 10, "x должен быть обновлён до 10");
//   assert(updatedElement.y === 20, "y должен быть обновлён до 20");
//
//   // Проверяем, что другие поля не изменились
//   assert(updatedElement.width === 0, "width не должен меняться");
//   assert(updatedElement.height === 0, "height не должен меняться");
//   assert(updatedElement.date_created === 0, "date_created не должен меняться");
//
//   // Проверяем, что date_updated обновился
//   assert(
//     updatedSlide.date_updated > slide.date_updated,
//     "date_updated слайда должен быть обновлён",
//   );
//   assert(
//     updatedElement.date_updated > slide.elements[0].date_updated,
//     "date_updated элемента должен быть обновлён",
//   );
//
//   // Проверяем команду
//   assert(
//     command.type === "MoveElement",
//     "тип команды должен быть 'MoveElement'",
//   );
//   assert(
//     command.payload.elementId === "txt-min",
//     "payload.elementId должен совпадать",
//   );
//   assert(
//     command.payload.slideId === slide.id,
//     "payload.slideId должен совпадать",
//   );
//   assert(command.payload.oldX === 0, "oldX должен быть 0");
//   assert(command.payload.oldY === 0, "oldY должен быть 0");
//   assert(command.payload.newX === 10, "newX должен быть 10");
//   assert(command.payload.newY === 20, "newY должен быть 20");
//   assert(typeof command.timestamp === "number", "timestamp должен быть числом");
// }
//
// {
//   const slide = createMaximalSlide();
//   const result = moveElement(slide, "txt-max", 300, 150);
//
//   assert(result !== null, "Функция должна вернуть объект, а не null");
//
//   const { updatedSlide, command } = result;
//
//   const updatedElement = updatedSlide.elements.find(
//     (e) => e.id === "txt-max",
//   ) as TextElement;
//
//   // Проверяем перемещение
//   assert(updatedElement.x === 300, "x должен быть обновлён до 300");
//   assert(updatedElement.y === 150, "y должен быть обновлён до 150");
//
//   // Проверяем, что другие поля не изменились
//   assert(updatedElement.width === 200, "width не должен меняться");
//   assert(updatedElement.height === 60, "height не должен меняться");
//   assert(
//     updatedElement.date_created === 1000,
//     "date_created не должен меняться",
//   );
//
//   // Проверяем, что date_updated обновился
//   assert(
//     updatedSlide.date_updated > slide.date_updated,
//     "date_updated слайда должен быть обновлён",
//   );
//   assert(
//     updatedElement.date_updated > slide.elements[0].date_updated,
//     "date_updated элемента должен быть обновлён",
//   );
//
//   // Проверяем команду
//   assert(
//     command.type === "MoveElement",
//     "тип команды должен быть 'MoveElement'",
//   );
//   assert(
//     command.payload.elementId === "txt-max",
//     "payload.elementId должен совпадать",
//   );
//   assert(
//     command.payload.slideId === slide.id,
//     "payload.slideId должен совпадать",
//   );
//   assert(command.payload.oldX === 100, "oldX должен быть 100");
//   assert(command.payload.oldY === 50, "oldY должен быть 50");
//   assert(command.payload.newX === 300, "newX должен быть 300");
//   assert(command.payload.newY === 150, "newY должен быть 150");
//   assert(typeof command.timestamp === "number", "timestamp должен быть числом");
//
//   // Проверяем, что изображение не тронуто
//   const img = updatedSlide.elements.find((e) => e.id === "img-max");
//   assert(img?.x === 350 && img?.y === 80, "изображение не должно меняться");
// }
//
// {
//   const slide = createMinimalSlide();
//   const result = moveElement(slide, "non-existent", 10, 20);
//   assert(
//     result === null,
//     "Функция должна вернуть null, если элемент не найден",
//   );
// }
//
// {
//   const slide = createMaximalSlide();
//   const result = moveElement(slide, "img-max", 500, 600); // это найдется
//   assert(result !== null, "img-max найден — должен вернуться объект");
//
//   const result2 = moveElement(slide, "no-such-id", 500, 600);
//   assert(
//     result2 === null,
//     "Функция должна вернуть null, если элемент не существует",
//   );
// }
//
// {
//   const slide = createMinimalSlide();
//   const result = resizeElement(slide, "txt-min", 100, 80, "bottom-right");
//
//   assert(result !== null, "Функция должна вернуть объект, а не null");
//
//   const { updatedSlide, command } = result;
//   const updatedElement = updatedSlide.elements[0];
//
//   // Проверяем изменения размера
//   assert(updatedElement.width === 100, "width должен быть 100");
//   assert(updatedElement.height === 80, "height должен быть 80");
//
//   // Проверяем, что координаты НЕ меняются (bottom-right — не сдвигает)
//   assert(
//     updatedElement.x === 0,
//     "x должен остаться 0 (bottom-right не сдвигает)",
//   );
//   assert(
//     updatedElement.y === 0,
//     "y должен остаться 0 (bottom-right не сдвигает)",
//   );
//
//   // Проверяем, что date_updated обновился
//   assert(
//     updatedSlide.date_updated > slide.date_updated,
//     "date_updated слайда должен быть обновлён",
//   );
//   assert(
//     updatedElement.date_updated > slide.elements[0].date_updated,
//     "date_updated элемента должен быть обновлён",
//   );
//
//   // Проверяем команду
//   assert(
//     command.type === "ResizeElement",
//     "тип команды должен быть 'ResizeElement'",
//   );
//   assert(
//     command.payload.elementId === "txt-min",
//     "payload.elementId должен совпадать",
//   );
//   assert(
//     command.payload.slideId === slide.id,
//     "payload.slideId должен совпадать",
//   );
//   assert(command.payload.oldWidth === 0, "oldWidth должен быть 0");
//   assert(command.payload.oldHeight === 0, "oldHeight должен быть 0");
//   assert(command.payload.newWidth === 100, "newWidth должен быть 100");
//   assert(command.payload.newHeight === 80, "newHeight должен быть 80");
//   assert(
//     command.payload.direction === "bottom-right",
//     "direction должен быть 'bottom-right'",
//   );
//   assert(command.payload.oldX === 0, "oldX должен быть 0");
//   assert(command.payload.oldY === 0, "oldY должен быть 0");
//   assert(command.payload.newX === 0, "newX должен быть 0 (не сдвигается)");
//   assert(command.payload.newY === 0, "newY должен быть 0 (не сдвигается)");
//   assert(typeof command.timestamp === "number", "timestamp должен быть числом");
// }
//
// {
//   const slide = createMaximalSlide();
//   const result = resizeElement(slide, "txt-max", 300, 100, "bottom-right");
//
//   assert(result !== null, "Функция должна вернуть объект, а не null");
//
//   const { updatedSlide, command } = result;
//   const updatedElement = updatedSlide.elements.find(
//     (e) => e.id === "txt-max",
//   ) as TextElement;
//
//   // Проверяем изменения размера
//   assert(updatedElement.width === 300, "width должен быть 300");
//   assert(updatedElement.height === 100, "height должен быть 100");
//
//   // Проверяем, что координаты НЕ меняются (bottom-right — не сдвигает)
//   assert(
//     updatedElement.x === 100,
//     "x должен остаться 100 (bottom-right не сдвигает)",
//   );
//   assert(
//     updatedElement.y === 50,
//     "y должен остаться 50 (bottom-right не сдвигает)",
//   );
//
//   // Проверяем, что date_updated обновился
//   assert(
//     updatedSlide.date_updated > slide.date_updated,
//     "date_updated слайда должен быть обновлён",
//   );
//   assert(
//     updatedElement.date_updated > slide.elements[0].date_updated,
//     "date_updated элемента должен быть обновлён",
//   );
//
//   // Проверяем команду
//   assert(
//     command.type === "ResizeElement",
//     "тип команды должен быть 'ResizeElement'",
//   );
//   assert(
//     command.payload.elementId === "txt-max",
//     "payload.elementId должен совпадать",
//   );
//   assert(
//     command.payload.slideId === slide.id,
//     "payload.slideId должен совпадать",
//   );
//   assert(command.payload.oldWidth === 200, "oldWidth должен быть 200");
//   assert(command.payload.oldHeight === 60, "oldHeight должен быть 60");
//   assert(command.payload.newWidth === 300, "newWidth должен быть 300");
//   assert(command.payload.newHeight === 100, "newHeight должен быть 100");
//   assert(
//     command.payload.direction === "bottom-right",
//     "direction должен быть 'bottom-right'",
//   );
//   assert(command.payload.oldX === 100, "oldX должен быть 100");
//   assert(command.payload.oldY === 50, "oldY должен быть 50");
//   assert(command.payload.newX === 100, "newX должен быть 100 (не сдвигается)");
//   assert(command.payload.newY === 50, "newY должен быть 50 (не сдвигается)");
//   assert(typeof command.timestamp === "number", "timestamp должен быть числом");
// }
//
// {
//   const slide = createMaximalSlide();
//   const result = resizeElement(slide, "txt-max", 100, 30, "top-left");
//
//   assert(result !== null, "Функция должна вернуть объект, а не null");
//
//   const { updatedSlide, command } = result;
//   const updatedElement = updatedSlide.elements.find(
//     (e) => e.id === "txt-max",
//   ) as TextElement;
//
//   // Проверяем новые размеры
//   assert(updatedElement.width === 100, "width должен быть 100");
//   assert(updatedElement.height === 30, "height должен быть 30");
//
//   assert(
//     updatedElement.x === 200,
//     "x должен сдвинуться на deltaWidth (100 → 200)",
//   );
//   assert(
//     updatedElement.y === 80,
//     "y должен сдвинуться на deltaHeight (50 → 80)",
//   );
//
//   assert(command.payload.oldX === 100, "oldX должен быть 100");
//   assert(command.payload.oldY === 50, "oldY должен быть 50");
//   assert(command.payload.newX === 200, "newX должен быть 200 (сдвинут)");
//   assert(command.payload.newY === 80, "newY должен быть 80 (сдвинут)");
// }
//
// {
//   const slide = createMaximalSlide();
//   const result = resizeElement(slide, "txt-max", 100, 30, "top-right");
//
//   assert(result !== null, "Функция должна вернуть объект, а не null");
//
//   const { updatedSlide, command } = result;
//   const updatedElement = updatedSlide.elements.find(
//     (e) => e.id === "txt-max",
//   ) as TextElement;
//
//   assert(updatedElement.width === 100, "width должен быть 100");
//   assert(updatedElement.height === 30, "height должен быть 30");
//
//   assert(
//     updatedElement.x === 100,
//     "x должен остаться 100 (только top — сдвигает y)",
//   );
//   assert(
//     updatedElement.y === 80,
//     "y должен сдвинуться на deltaHeight (50 → 80)",
//   );
// }
//
// {
//   const slide = createMinimalSlide();
//   const result = resizeElement(slide, "non-existent", 100, 80, "bottom-right");
//   assert(
//     result === null,
//     "Функция должна вернуть null, если элемент не найден",
//   );
// }
//
// {
//   const slide = createMaximalSlide();
//   const result = resizeElement(slide, "img-max", 200, 150, "bottom-right");
//   assert(result !== null, "img-max найден — должен вернуться объект");
//
//   const result2 = resizeElement(slide, "no-such-id", 200, 150, "bottom-right");
//   assert(
//     result2 === null,
//     "Функция должна вернуть null, если элемент не существует",
//   );
// }
//
// {
//   const slide = createMaximalSlide();
//   const result = resizeElement(slide, "txt-max", 150, 60, "left"); // уменьшаем ширину, тянем за лево
//
//   assert(result !== null, "Функция должна вернуть объект, а не null");
//
//   const { updatedSlide, command } = result;
//   const updatedElement = updatedSlide.elements.find(
//     (e) => e.id === "txt-max",
//   ) as TextElement;
//
//   assert(updatedElement.width === 150, "width должен быть 150");
//
//   assert(
//     updatedElement.x === 150,
//     "x должен сдвинуться на deltaWidth (100 → 150)",
//   );
//   assert(updatedElement.y === 50, "y должен остаться 50 (нет top)");
//
//   assert(command.payload.newX === 150, "newX должен быть 150 (сдвинут вправо)");
//   assert(command.payload.newY === 50, "newY должен остаться 50");
// }
//
// console.log("Все тесты для moveElement и resizeElement пройдены успешно!");
