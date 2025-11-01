import type { Presentation } from "../types/presentation.ts";

const now = Date.now();
export const initPresentation: Presentation = {
  id: "presentation",
  title: "Old Title",
  slides: [
    {
      id: "slide-1",
      background: {
        type: "color",
        value: "#e6f7ff",
      },
      elements: [
        {
          id: "text-1",
          type: "text",
          content: "Кликни на этот текст!",
          fontFamily: "Arial",
          fontSize: 20,
          color: "#000000",
          x: 100,
          y: 80,
          width: 300,
          height: 50,
          date_created: now,
          date_updated: now,
        },
      ],
      date_created: now,
      date_updated: now,
    },
    {
      id: "slide-2",
      background: {
        type: "color",
        value: "#e6f7ff",
      },
      elements: [
        {
          id: "text-1",
          type: "text",
          content: "Кликни на этот текст!",
          fontFamily: "Arial",
          fontSize: 20,
          color: "#000000",
          x: 100,
          y: 80,
          width: 300,
          height: 50,
          date_created: now,
          date_updated: now,
        },
      ],
      date_created: now,
      date_updated: now,
    },],
  history: { past: [], future: [] },
  currentIndex: 0,
  selectedContent: {
    slideIds: [],
    elementIds: [], // Нет выбранных элементов
    activeSlideId: null, // Нет активного слайда (или можно по умолчанию первый)
  },
  date_created: Date.now(),
  date_updated: Date.now(),
};