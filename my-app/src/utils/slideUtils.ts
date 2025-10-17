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
  const updatedSlides: Slide[] = [...presentation.slides, newSlide];

  const updatedPresentation: Presentation = {
    ...presentation,
    slides: updatedSlides,
    currentIndex: updatedSlides.length - 1,
  };

  const command: Command = {
    type: "AddSlide",
    payload: {
      slideId: newSlide.id,
      index: updatedSlides.length - 1,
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
    // Удаляем текущий слайд
    // Если это был последний слайд — перейти на предыдущий
    // Иначе — остаться на том же индексе (там теперь следующий слайд)
    newIndex =
      slideIndex === presentation.slides.length - 1
        ? slideIndex - 1
        : slideIndex;
  } else if (presentation.currentIndex > slideIndex) {
    // Удалили слайд, который был до текущего — сдвинуть currentIndex влево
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

// function assert(condition: boolean, message: string): void {
//   if (!condition) {
//     throw new Error(`TEST FAILED: ${message}`);
//   }
//   console.log(`${message}`);
// }
//
// const createMinimalPresentation = (): Presentation => ({
//   id: "min-presentation",
//   title: "",
//   slides: [],
//   history: { past: [], future: [] },
//   currentIndex: 0,
//   date_created: 0,
//   date_updated: 0,
// });
//
// const createMaximalPresentation = (): Presentation => ({
//   id: "max-presentation",
//   title: "Max Presentation",
//   slides: [
//     {
//       id: "s1",
//       background: { type: "color", value: "#ffffff" },
//       elements: [
//         {
//           id: "txt-1",
//           type: "text",
//           content: "Slide 1",
//           fontFamily: "Arial",
//           fontSize: 24,
//           color: "#000",
//           x: 10,
//           y: 10,
//           width: 200,
//           height: 50,
//           date_created: 1000,
//           date_updated: 1000,
//         },
//       ],
//       date_created: 1000,
//       date_updated: 1000,
//     },
//     {
//       id: "s2",
//       background: {
//         type: "image",
//         url: "https://example.com/bg.jpg",
//         source: "external",
//       },
//       elements: [],
//       date_created: 1001,
//       date_updated: 1001,
//     },
//     {
//       id: "s3",
//       background: {
//         type: "gradient",
//         colors: ["#ff0000", "#00ff00"],
//         direction: "horizontal",
//       },
//       elements: [],
//       date_created: 1002,
//       date_updated: 1002,
//     },
//   ],
//   history: { past: [], future: [] },
//   currentIndex: 1, // текущий — второй слайд
//   date_created: 999,
//   date_updated: 999,
// });
//
// {
//   const p = createMinimalPresentation();
//   const { updatedPresentation, command } = addSlide(p);
//
//   // Проверяем, что слайд добавлен
//   assert(
//     updatedPresentation.slides.length === 1,
//     "должен быть 1 слайд после добавления",
//   );
//   const newSlide = updatedPresentation.slides[0];
//   assert(
//     newSlide.id.length > 0,
//     "id слайда должен быть сгенерирован (не пустой)",
//   );
//   assert(newSlide.background === null, "background должен быть null");
//   assert(newSlide.elements.length === 0, "elements должен быть пустым");
//   assert(
//     typeof newSlide.date_created === "number",
//     "date_created должен быть числом",
//   );
//   assert(
//     newSlide.date_created === newSlide.date_updated,
//     "date_created === date_updated",
//   );
//
//   // Проверяем currentIndex
//   assert(
//     updatedPresentation.currentIndex === 0,
//     "currentIndex должен быть 0 (первый слайд)",
//   );
//
//   // Проверяем, что оригинальная презентация не изменилась
//   assert(p.slides.length === 0, "оригинальная презентация не должна меняться");
//
//   // Проверяем команду
//   assert(command.type === "AddSlide", "тип команды должен быть 'AddSlide'");
//   assert(
//     command.payload.slideId === newSlide.id,
//     "payload.slideId должен совпадать",
//   );
//   assert(command.payload.index === 0, "payload.index должен быть 0");
//   assert(typeof command.timestamp === "number", "timestamp должен быть числом");
// }
//
// {
//   const p = createMaximalPresentation();
//   const originalSlidesLength = p.slides.length;
//   const originalCurrentIndex = p.currentIndex;
//
//   const { updatedPresentation, command } = addSlide(p);
//
//   // Проверяем, что слайд добавлен
//   assert(
//     updatedPresentation.slides.length === originalSlidesLength + 1,
//     "должно быть +1 слайд",
//   );
//   const newSlide =
//     updatedPresentation.slides[updatedPresentation.slides.length - 1];
//   assert(newSlide.id.length > 0, "id слайда должен быть сгенерирован");
//   assert(newSlide.background === null, "background должен быть null");
//   assert(newSlide.elements.length === 0, "elements должен быть пустым");
//
//   // Проверяем currentIndex — должен указывать на последний слайд
//   assert(
//     updatedPresentation.currentIndex === updatedPresentation.slides.length - 1,
//     "currentIndex должен быть на последнем слайде",
//   );
//
//   // Проверяем, что старые слайды не изменились
//   assert(
//     updatedPresentation.slides[0].id === "s1",
//     "первый слайд не должен меняться",
//   );
//   assert(
//     updatedPresentation.slides[1].id === "s2",
//     "второй слайд не должен меняться",
//   );
//   assert(
//     updatedPresentation.slides[2].id === "s3",
//     "третий слайд не должен меняться",
//   );
//
//   // Проверяем, что оригинальная презентация не изменилась
//   assert(
//     p.slides.length === originalSlidesLength,
//     "оригинальная презентация не должна меняться",
//   );
//   assert(
//     p.currentIndex === originalCurrentIndex,
//     "оригинальный currentIndex не должен меняться",
//   );
//
//   // Проверяем команду
//   assert(command.type === "AddSlide", "тип команды должен быть 'AddSlide'");
//   assert(
//     command.payload.slideId === newSlide.id,
//     "payload.slideId должен совпадать",
//   );
//   assert(
//     command.payload.index === updatedPresentation.slides.length - 1,
//     "payload.index должен быть индексом нового слайда",
//   );
//   assert(typeof command.timestamp === "number", "timestamp должен быть числом");
// }
//
// {
//   const p = createMinimalPresentation();
//   const result = deleteSlide(p, "non-existent");
//
//   assert(
//     result === null,
//     "Функция должна вернуть null при попытке удалить из пустого списка",
//   );
// }
//
// {
//   const p = createMaximalPresentation();
//   const originalSlidesLength = p.slides.length;
//   const originalCurrentIndex = p.currentIndex; // 1 (второй слайд)
//
//   // Удаляем второй слайд (s2)
//   const { updatedPresentation, command } = deleteSlide(p, "s2");
//
//   // Проверяем, что слайд удалён
//   assert(
//     updatedPresentation.slides.length === originalSlidesLength - 1,
//     "должно быть -1 слайд",
//   );
//   assert(
//     !updatedPresentation.slides.find((s) => s.id === "s2"),
//     "s2 должен быть удалён",
//   );
//
//   // Проверяем, что остались s1 и s3
//   assert(updatedPresentation.slides[0].id === "s1", "первый слайд — s1");
//   assert(updatedPresentation.slides[1].id === "s3", "второй слайд — s3");
//
//   // Проверяем currentIndex — был на s2 (индекс 1), удалили его → перейти на s3 (индекс 1)
//   assert(
//     updatedPresentation.currentIndex === 1,
//     "currentIndex должен быть 1 (на s3)",
//   );
//
//   // Проверяем, что date_updated слайда не трогался — только презентация
//   assert(
//     updatedPresentation.date_updated > p.date_updated,
//     "date_updated презентации должен обновиться",
//   );
//
//   // Проверяем команду
//   assert(
//     command.type === "DeleteSlide",
//     "тип команды должен быть 'DeleteSlide'",
//   );
//   assert(command.payload.slide.id === "s2", "удалённый слайд должен быть s2");
//   assert(command.payload.index === 1, "индекс удалённого слайда должен быть 1");
//   assert(typeof command.timestamp === "number", "timestamp должен быть числом");
// }
//
// {
//   const p = createMaximalPresentation();
//   const originalCurrentIndex = p.currentIndex; // 1 (второй слайд)
//
//   // Переместим текущий слайд на последний
//   const p2 = {
//     ...p,
//     currentIndex: 2, // теперь текущий — s3
//   };
//
//   const { updatedPresentation, command } = deleteSlide(p2, "s3");
//
//   // Проверяем, что слайд удалён
//   assert(updatedPresentation.slides.length === 2, "должно быть 2 слайда");
//   assert(
//     !updatedPresentation.slides.find((s) => s.id === "s3"),
//     "s3 должен быть удалён",
//   );
//
//   // Проверяем currentIndex — был на последнем (2), удалили его → перейти на предыдущий (1)
//   assert(
//     updatedPresentation.currentIndex === 1,
//     "currentIndex должен быть 1 (на s2)",
//   );
//
//   // Проверяем команду
//   assert(
//     command.type === "DeleteSlide",
//     "тип команды должен быть 'DeleteSlide'",
//   );
//   assert(command.payload.slide.id === "s3", "удалённый слайд должен быть s3");
//   assert(command.payload.index === 2, "индекс удалённого слайда должен быть 2");
// }
//
// {
//   const p = createMaximalPresentation();
//   const originalCurrentIndex = p.currentIndex; // 1 (второй слайд)
//
//   const { updatedPresentation, command } = deleteSlide(p, "s1");
//
//   // Проверяем, что слайд удалён
//   assert(updatedPresentation.slides.length === 2, "должно быть 2 слайда");
//   assert(
//     !updatedPresentation.slides.find((s) => s.id === "s1"),
//     "s1 должен быть удалён",
//   );
//
//   // Проверяем currentIndex — был на s2 (индекс 1), удалили s1 (индекс 0) → currentIndex остаётся 0 (теперь s2 на индексе 0)
//   assert(
//     updatedPresentation.currentIndex === 0,
//     "currentIndex должен быть 0 (теперь s2 — первый)",
//   );
//
//   // Проверяем команду
//   assert(
//     command.type === "DeleteSlide",
//     "тип команды должен быть 'DeleteSlide'",
//   );
//   assert(command.payload.slide.id === "s1", "удалённый слайд должен быть s1");
//   assert(command.payload.index === 0, "индекс удалённого слайда должен быть 0");
// }
//
// {
//   const p = {
//     ...createMinimalPresentation(),
//     slides: [
//       {
//         id: "s1",
//         background: null,
//         elements: [],
//         date_created: 100,
//         date_updated: 100,
//       },
//     ],
//     currentIndex: 0,
//   };
//
//   const { updatedPresentation, command } = deleteSlide(p, "s1");
//
//   // Проверяем, что слайд удалён
//   assert(updatedPresentation.slides.length === 0, "должно быть 0 слайдов");
//
//   // Проверяем currentIndex — должен стать -1
//   assert(
//     updatedPresentation.currentIndex === -1,
//     "currentIndex должен быть -1 при пустой презентации",
//   );
//
//   // Проверяем команду
//   assert(
//     command.type === "DeleteSlide",
//     "тип команды должен быть 'DeleteSlide'",
//   );
//   assert(command.payload.slide.id === "s1", "удалённый слайд должен быть s1");
//   assert(command.payload.index === 0, "индекс удалённого слайда должен быть 0");
// }
//
// {
//   const p = createMaximalPresentation();
//   const result = deleteSlide(p, "non-existent");
//   assert(result === null, "Функция должна вернуть null, если слайд не найден");
// }
//
// {
//   const p = createMinimalPresentation();
//   const result = moveSlide(p, 0, 1);
//   assert(result === null, "Функция должна вернуть null, если слайдов нет");
// }
//
// {
//   const p = createMaximalPresentation();
//   const originalCurrentIndex = p.currentIndex; // 1 (второй слайд)
//
//   // Перемещаем s1 (индекс 0) → на позицию 2 (в конец)
//   const { updatedPresentation, command } = moveSlide(p, 0, 2);
//
//   // Проверяем новый порядок: s2, s3, s1
//   assert(updatedPresentation.slides[0].id === "s2", "первый слайд — s2");
//   assert(updatedPresentation.slides[1].id === "s3", "второй слайд — s3");
//   assert(updatedPresentation.slides[2].id === "s1", "третий слайд — s1");
//
//   // Проверяем currentIndex — был на s2 (индекс 1), s1 был до него → не изменился
//   assert(
//     updatedPresentation.currentIndex === 0,
//     "currentIndex должен остаться 0 (на s2)",
//   );
//
//   // Проверяем команду
//   assert(command.type === "MoveSlide", "тип команды должен быть 'MoveSlide'");
//   assert(command.payload.slideId === "s1", "перемещённый слайд — s1");
//   assert(command.payload.fromIndex === 0, "из индекса 0");
//   assert(command.payload.toIndex === 2, "в индекс 2");
//   assert(command.payload.oldCurrentIndex === 1, "старый currentIndex — 1");
//   assert(command.payload.newCurrentIndex === 0, "новый currentIndex — 1");
//   assert(typeof command.timestamp === "number", "timestamp должен быть числом");
// }
//
// {
//   const p = createMaximalPresentation();
//   const originalCurrentIndex = p.currentIndex; // 1 (на s2)
//
//   const { updatedPresentation, command } = moveSlide(p, 2, 0); // s3 → на позицию 0
//
//   // Новый порядок: [s3, s1, s2]
//   assert(updatedPresentation.slides[0].id === "s3", "первый слайд — s3");
//   assert(updatedPresentation.slides[1].id === "s1", "второй слайд — s1");
//   assert(updatedPresentation.slides[2].id === "s2", "третий слайд — s2");
//
//   // s2 был на индексе 1, сдвинулся вправо на 2 → currentIndex = 2
//   assert(
//     updatedPresentation.currentIndex === 2,
//     "currentIndex должен стать 2 (теперь s2 — последний)",
//   );
//
//   // Команда корректна
//   assert(command.type === "MoveSlide", "тип команды должен быть 'MoveSlide'");
//   assert(command.payload.slideId === "s3", "перемещённый слайд — s3");
//   assert(command.payload.fromIndex === 2, "из индекса 2");
//   assert(command.payload.toIndex === 0, "в индекс 0");
//   assert(command.payload.oldCurrentIndex === 1, "старый currentIndex — 1");
//   assert(
//     command.payload.newCurrentIndex === 2,
//     "новый currentIndex — 2 (s2 теперь последний)",
//   );
// }
//
// {
//   const p = createMaximalPresentation();
//   const originalCurrentIndex = p.currentIndex; // 1 (второй слайд)
//
//   // Перемещаем s2 (индекс 1) → на позицию 0 (в начало)
//   const { updatedPresentation, command } = moveSlide(p, 1, 0);
//
//   // Проверяем новый порядок: s2, s1, s3
//   assert(updatedPresentation.slides[0].id === "s2", "первый слайд — s2");
//   assert(updatedPresentation.slides[1].id === "s1", "второй слайд — s1");
//   assert(updatedPresentation.slides[2].id === "s3", "третий слайд — s3");
//
//   // Проверяем currentIndex — был на s2 (индекс 1), переместили его на 0 → newIndex = 0
//   assert(
//     updatedPresentation.currentIndex === 0,
//     "currentIndex должен стать 0 (теперь s2 — первый)",
//   );
//
//   // Проверяем команду
//   assert(command.type === "MoveSlide", "тип команды должен быть 'MoveSlide'");
//   assert(command.payload.slideId === "s2", "перемещённый слайд — s2");
//   assert(command.payload.fromIndex === 1, "из индекса 1");
//   assert(command.payload.toIndex === 0, "в индекс 0");
//   assert(command.payload.oldCurrentIndex === 1, "старый currentIndex — 1");
//   assert(command.payload.newCurrentIndex === 0, "новый currentIndex — 0");
// }
//
// {
//   const p = createMaximalPresentation();
//
//   // fromIndex вне диапазона
//   assert(moveSlide(p, -1, 1) === null, "fromIndex=-1 → null");
//   assert(moveSlide(p, 99, 1) === null, "fromIndex=99 → null");
//
//   assert(moveSlide(p, 0, -1) === null, "toIndex=-1 → null");
//   assert(moveSlide(p, 0, 99) === null, "toIndex=99 → null");
//
//   assert(moveSlide(p, 1, 1) === null, "fromIndex === toIndex → null");
// }
//
// {
//   const p = createMaximalPresentation();
//   const originalDateUpdated = p.date_updated;
//
//   const { updatedPresentation } = moveSlide(p, 0, 1);
//
//   // Проверяем, что date_updated презентации обновился
//   assert(
//     updatedPresentation.date_updated > originalDateUpdated,
//     "date_updated презентации должен быть обновлён",
//   );
//
//   // // Проверяем, что date_updated слайдов НЕ обновились (только презентация)
//   // const slides = updatedPresentation.slides;
//   // assert(slides[0].date_updated === p.slides[0].date_updated, "date_updated слайда не должен меняться");
//   // assert(slides[1].date_updated === p.slides[1].date_updated, "date_updated слайда не должен меняться");
//   // assert(slides[2].date_updated === p.slides[2].date_updated, "date_updated слайда не должен меняться");
// }
//
// console.log(
//   "Все тесты для addSlide, deleteSlide и moveSlide пройдены успешно!",
// );
