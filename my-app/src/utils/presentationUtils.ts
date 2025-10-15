import type { Presentation } from "../types/presentation.ts";

export const updatePresentationTitle = (
  presentation: Presentation,
  newTitle: string,
): Presentation => {
  return {
    ...presentation,
    title: newTitle,
    date_updated: Date.now(),
  };
};

// function assert(condition: boolean, message: string): void {
//   if (!condition) {
//     throw new Error(`TEST FAILED: ${message}`);
//   }
//   console.log(`${message}`);
// }
//
// {
//   const original: Presentation = {
//     id: "x",
//     title: "Old Title",
//     slides: [],
//     history: { past: [], future: [] },
//     currentIndex: 0,
//     date_created: 100,
//     date_updated: 200,
//   };
//
//   const updated = updatePresentationTitle(original, "New Title");
//
//   assert(
//     updated.title === "New Title",
//     "title должен быть обновлён на 'New Title'",
//   );
//   assert(
//     updated.date_updated > original.date_updated,
//     "date_updated должен быть больше старого",
//   );
//   assert(
//     original.title === "Old Title",
//     "оригинальный объект не должен быть изменён (иммутабельность)",
//   );
// }
//
// {
//   const fakeMaxData: Presentation = {
//     id: "max-id",
//     title: "Max Title",
//     slides: [
//       {
//         id: "s1",
//         background: null,
//         elements: [],
//         date_created: 1,
//         date_updated: 1,
//       },
//       {
//         id: "s2",
//         background: null,
//         elements: [],
//         date_created: 1,
//         date_updated: 1,
//       },
//     ],
//     history: {
//       past: [
//         { type: "ADD_SLIDE", payload: {}, timestamp: 1 },
//         { type: "MOVE_ELEMENT", payload: {}, timestamp: 2 },
//       ],
//       future: [],
//     },
//     currentIndex: 999,
//     date_created: 999,
//     date_updated: 999,
//   };
//   const updated = updatePresentationTitle(fakeMaxData, "Updated Title");
//
//   assert(updated.title === "Updated Title", "title должен быть обновлён");
//   assert(
//     updated.date_updated > fakeMaxData.date_updated,
//     "date_updated должен обновиться",
//   );
//   assert(
//     fakeMaxData.title === "Max Title",
//     "оригинальный объект не должен быть изменён",
//   );
// }
//
// console.log("Все тесты пройдены успешно!");
