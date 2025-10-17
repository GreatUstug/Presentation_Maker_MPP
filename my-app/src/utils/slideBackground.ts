import type { Slide } from "../types/slides.ts";
import type { Background } from "../types/slideContent.ts";
import type { Command } from "../types/commandHistory.ts";

export const updateSlideBackgroundToColor = (
  slide: Slide,
  color: string,
): { updatedSlide: Slide; command: Command } => {
  const newBackground: Background = { type: "color", value: color };

  const updatedSlide: Slide = {
    ...slide,
    background: newBackground,
    date_updated: Date.now(),
  };

  const command: Command = {
    type: "UpdateSlideBackground",
    payload: {
      slideId: slide.id,
      oldBackground: slide.background,
      newBackground,
    },
    timestamp: Date.now(),
  };

  return { updatedSlide, command };
};

export const updateSlideBackgroundToImage = (
  slide: Slide,
  url: string,
  source: "local" | "external" = "local",
): { updatedSlide: Slide; command: Command } => {
  const newBackground: Background = { type: "image", url, source };

  const updatedSlide: Slide = {
    ...slide,
    background: newBackground,
    date_updated: Date.now(),
  };

  const command: Command = {
    type: "UpdateSlideBackground",
    payload: {
      slideId: slide.id,
      oldBackground: slide.background,
      newBackground,
    },
    timestamp: Date.now(),
  };

  return { updatedSlide, command };
};

export const updateSlideBackgroundToGradient = (
  slide: Slide,
  colors: string[],
  direction: "horizontal" | "vertical" | "radial" = "vertical",
): { updatedSlide: Slide; command: Command } => {
  const newBackground: Background = { type: "gradient", colors, direction };

  const updatedSlide: Slide = {
    ...slide,
    background: newBackground,
    date_updated: Date.now(),
  };

  const command: Command = {
    type: "UpdateSlideBackground",
    payload: {
      slideId: slide.id,
      oldBackground: slide.background,
      newBackground,
    },
    timestamp: Date.now(),
  };

  return { updatedSlide, command };
};

export const clearSlideBackground = (
  slide: Slide,
): { updatedSlide: Slide; command: Command } => {
  const updatedSlide: Slide = {
    ...slide,
    background: null,
    date_updated: Date.now(),
  };

  const command: Command = {
    type: "UpdateSlideBackground",
    payload: {
      slideId: slide.id,
      oldBackground: slide.background,
      newBackground: null,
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
//     type: "gradient",
//     colors: ["#ff0000", "#00ff00", "#0000ff"],
//     direction: "radial",
//   },
//   elements: [
//     {
//       id: "text-1",
//       type: "text",
//       content: "Hello",
//       fontFamily: "Arial",
//       fontSize: 16,
//       color: "#000",
//       x: 10,
//       y: 10,
//       width: 100,
//       height: 50,
//       date_created: 100,
//       date_updated: 100,
//     },
//     {
//       id: "img-1",
//       type: "image",
//       url: "https://example.com/img.jpg",
//       source: "external",
//       x: 50,
//       y: 50,
//       width: 200,
//       height: 150,
//       date_created: 100,
//       date_updated: 100,
//     },
//   ],
//   date_created: 999,
//   date_updated: 999,
// });
//
// {
//   const slide = createMinimalSlide();
//   const { updatedSlide, command } = updateSlideBackgroundToColor(
//     slide,
//     "#FF0000",
//   );
//
//   // Проверяем, что background стал цветом
//   assert(
//     updatedSlide.background?.type === "color" &&
//       updatedSlide.background?.value === "#FF0000",
//     "background должен стать цветом (#FF0000)",
//   );
//
//   // Проверяем, что date_updated обновился
//   assert(
//     updatedSlide.date_updated > slide.date_updated,
//     "date_updated должен быть обновлён",
//   );
//
//   // Проверяем, что остальное не изменилось
//   assert(updatedSlide.id === slide.id, "id не должен меняться");
//   assert(
//     updatedSlide.elements === slide.elements,
//     "elements не должны меняться",
//   );
//   assert(
//     updatedSlide.date_created === slide.date_created,
//     "date_created не должен меняться",
//   );
//
//   // Проверяем команду
//   assert(
//     command.type === "UpdateSlideBackground",
//     "тип команды должен быть 'UpdateSlideBackground'",
//   );
//   assert(
//     command.payload.slideId === slide.id,
//     "payload.slideId должен совпадать",
//   );
//   assert(
//     command.payload.oldBackground === null,
//     "oldBackground должен быть null",
//   );
//   assert(
//     command.payload.newBackground?.type === "color" &&
//       command.payload.newBackground?.value === "#FF0000",
//     "newBackground должен быть #FF0000",
//   );
//   assert(typeof command.timestamp === "number", "timestamp должен быть числом");
// }
//
// {
//   const slide = createMaximalSlide();
//   const { updatedSlide, command } = updateSlideBackgroundToColor(
//     slide,
//     "#00FF00",
//   );
//
//   // Проверяем, что background заменился на цвет
//   assert(
//     updatedSlide.background?.type === "color" &&
//       updatedSlide.background?.value === "#00FF00",
//     "background должен стать цветом (#00FF00)",
//   );
//
//   // Проверяем, что date_updated обновился
//   assert(
//     updatedSlide.date_updated > slide.date_updated,
//     "date_updated должен быть обновлён",
//   );
//
//   // Проверяем, что остальное не изменилось
//   assert(updatedSlide.id === slide.id, "id не должен меняться");
//   assert(
//     updatedSlide.elements.length === 2,
//     "elements должен сохранить 2 элемента",
//   );
//   assert(
//     updatedSlide.date_created === slide.date_created,
//     "date_created не должен меняться",
//   );
//
//   // Проверяем команду
//   assert(
//     command.type === "UpdateSlideBackground",
//     "тип команды должен быть 'UpdateSlideBackground'",
//   );
//   assert(
//     command.payload.slideId === slide.id,
//     "payload.slideId должен совпадать",
//   );
//   assert(
//     command.payload.oldBackground?.type === "gradient" &&
//       command.payload.oldBackground?.colors.length === 3,
//     "oldBackground должен быть старым градиентом",
//   );
//   assert(
//     command.payload.newBackground?.type === "color" &&
//       command.payload.newBackground?.value === "#00FF00",
//     "newBackground должен быть #00FF00",
//   );
// }
//
// {
//   const slide = createMinimalSlide();
//   const { updatedSlide, command } = updateSlideBackgroundToImage(
//     slide,
//     "https://test.com/img.png",
//   );
//
//   assert(
//     updatedSlide.background?.type === "image" &&
//       updatedSlide.background?.url === "https://test.com/img.png" &&
//       updatedSlide.background?.source === "local",
//     "background должен стать локальным изображением",
//   );
//
//   assert(
//     updatedSlide.date_updated > slide.date_updated,
//     "date_updated должен быть обновлён",
//   );
//
//   assert(
//     command.type === "UpdateSlideBackground",
//     "тип команды должен быть 'UpdateSlideBackground'",
//   );
//   assert(
//     command.payload.oldBackground === null,
//     "oldBackground должен быть null",
//   );
//   assert(
//     command.payload.newBackground?.type === "image" &&
//       command.payload.newBackground?.url === "https://test.com/img.png" &&
//       command.payload.newBackground?.source === "local",
//     "newBackground должен быть локальным изображением",
//   );
// }
//
// {
//   const slide = createMaximalSlide();
//   const { updatedSlide, command } = updateSlideBackgroundToImage(
//     slide,
//     "https://example.com/photo.jpg",
//     "external",
//   );
//
//   assert(
//     updatedSlide.background?.type === "image" &&
//       updatedSlide.background?.url === "https://example.com/photo.jpg" &&
//       updatedSlide.background?.source === "external",
//     "background должен стать внешним изображением",
//   );
//
//   assert(
//     updatedSlide.date_updated > slide.date_updated,
//     "date_updated должен быть обновлён",
//   );
//
//   assert(
//     command.type === "UpdateSlideBackground",
//     "тип команды должен быть 'UpdateSlideBackground'",
//   );
//   assert(
//     command.payload.slideId === slide.id,
//     "payload.slideId должен совпадать",
//   );
//   assert(
//     command.payload.oldBackground?.type === "gradient",
//     "oldBackground должен быть старым градиентом",
//   );
//   assert(
//     command.payload.newBackground?.type === "image" &&
//       command.payload.newBackground?.url === "https://example.com/photo.jpg" &&
//       command.payload.newBackground?.source === "external",
//     "newBackground должен быть внешним изображением",
//   );
// }
//
// {
//   const slide = createMinimalSlide();
//   const { updatedSlide, command } = updateSlideBackgroundToGradient(slide, [
//     "#ff0000",
//     "#00ff00",
//   ]);
//
//   assert(
//     updatedSlide.background?.type === "gradient" &&
//       updatedSlide.background?.colors.length === 2 &&
//       updatedSlide.background?.colors[0] === "#ff0000" &&
//       updatedSlide.background?.colors[1] === "#00ff00" &&
//       updatedSlide.background?.direction === "vertical",
//     "background должен стать вертикальным градиентом с 2 цветами",
//   );
//
//   assert(
//     updatedSlide.date_updated > slide.date_updated,
//     "date_updated должен быть обновлён",
//   );
//
//   assert(
//     command.type === "UpdateSlideBackground",
//     "тип команды должен быть 'UpdateSlideBackground'",
//   );
//   assert(
//     command.payload.oldBackground === null,
//     "oldBackground должен быть null",
//   );
//   assert(
//     command.payload.newBackground?.type === "gradient" &&
//       command.payload.newBackground?.colors.length === 2 &&
//       command.payload.newBackground?.direction === "vertical",
//     "newBackground должен быть вертикальным градиентом",
//   );
// }
//
// {
//   const slide = createMaximalSlide();
//   const { updatedSlide, command } = updateSlideBackgroundToGradient(
//     slide,
//     ["#000", "#fff"],
//     "radial",
//   );
//
//   assert(
//     updatedSlide.background?.type === "gradient" &&
//       updatedSlide.background?.colors.length === 2 &&
//       updatedSlide.background?.colors[0] === "#000" &&
//       updatedSlide.background?.colors[1] === "#fff" &&
//       updatedSlide.background?.direction === "radial",
//     "background должен стать радиальным градиентом с 2 цветами",
//   );
//
//   assert(
//     updatedSlide.date_updated > slide.date_updated,
//     "date_updated должен быть обновлён",
//   );
//
//   assert(
//     command.type === "UpdateSlideBackground",
//     "тип команды должен быть 'UpdateSlideBackground'",
//   );
//   assert(
//     command.payload.slideId === slide.id,
//     "payload.slideId должен совпадать",
//   );
//   assert(
//     command.payload.oldBackground?.type === "gradient" &&
//       command.payload.oldBackground?.direction === "radial",
//     "oldBackground должен быть старым градиентом",
//   );
//   assert(
//     command.payload.newBackground?.type === "gradient" &&
//       command.payload.newBackground?.colors.length === 2 &&
//       command.payload.newBackground?.direction === "radial",
//     "newBackground должен быть радиальным градиентом",
//   );
// }
//
// {
//   const slide = createMaximalSlide();
//   const { updatedSlide, command } = clearSlideBackground(slide);
//
//   assert(
//     updatedSlide.background === null,
//     "background должен быть очищен (null)",
//   );
//
//   assert(
//     updatedSlide.date_updated > slide.date_updated,
//     "date_updated должен быть обновлён",
//   );
//
//   assert(
//     command.type === "UpdateSlideBackground",
//     "тип команды должен быть 'UpdateSlideBackground'",
//   );
//   assert(
//     command.payload.slideId === slide.id,
//     "payload.slideId должен совпадать",
//   );
//   assert(
//     command.payload.oldBackground?.type === "gradient",
//     "oldBackground должен быть старым градиентом",
//   );
//   assert(
//     command.payload.newBackground === null,
//     "newBackground должен быть null",
//   );
// }
//
// {
//   const slide = createMinimalSlide(); // уже null
//   const { updatedSlide, command } = clearSlideBackground(slide);
//
//   assert(
//     updatedSlide.background === null,
//     "background должен оставаться null (уже очищен)",
//   );
//
//   assert(
//     updatedSlide.date_updated > slide.date_updated,
//     "date_updated должен быть обновлён даже при null",
//   );
//
//   assert(
//     command.type === "UpdateSlideBackground",
//     "тип команды должен быть 'UpdateSlideBackground'",
//   );
//   assert(
//     command.payload.oldBackground === null,
//     "oldBackground должен быть null",
//   );
//   assert(
//     command.payload.newBackground === null,
//     "newBackground должен быть null",
//   );
// }
//
// console.log("Все тесты для slideBackground пройдены успешно!");
