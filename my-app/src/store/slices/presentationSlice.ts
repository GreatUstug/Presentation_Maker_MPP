import { createSlice } from '@reduxjs/toolkit';
import type {PayloadAction} from "@reduxjs/toolkit";
import type { Presentation } from '../../types/presentation';
import type {Slide} from "../../types/slides.ts";
import generateId from '../../utils/generateId';

// Определение начального состояния
const initialState: Presentation = {
  id: '1', // Добавьте недостающие поля
  title: 'Новая презентация',
  slides: [
    {
      id: 'slide-1',
      background: null,
      elements: [],
      date_created: Date.now(),
      date_updated: Date.now(),
    }
  ],
  history: { past: [], future: [] },
  currentIndex: 0,
  selectedContent: { slideIds: [], elementIds: [], activeSlideId: null },
  date_created: Date.now(),
  date_updated: Date.now(),
};

// Создание слайса
const presentationSlice = createSlice({
  name: 'presentation',
  initialState,
  reducers: {
    // --- Добавление слайда ---
    addSlide: (state) => {
      const newSlide: Slide = {
        id: generateId(),
        background: null,
        elements: [],
        date_created: Date.now(),
        date_updated: Date.now(),
      };

      const insertIndex = state.currentIndex < 0 ? 0 : state.currentIndex + 1;
      state.slides.splice(insertIndex, 0, newSlide);
      state.currentIndex = insertIndex;
      state.date_updated = Date.now();
    },

    // --- Удаление слайда ---
    deleteSlide: (state, action: PayloadAction<string>) => {
      const slideId = action.payload;
      const slideIndex = state.slides.findIndex(s => s.id === slideId);

      if (state.slides.length === 1 || slideIndex === -1) return;

      state.slides.splice(slideIndex, 1);

      // Обновляем currentIndex
      if (state.currentIndex === slideIndex) {
        state.currentIndex = Math.max(0, slideIndex - 1);
      } else if (state.currentIndex > slideIndex) {
        state.currentIndex -= 1;
      }

      state.date_updated = Date.now();
    },

    // --- Обновление заголовка ---
    updateTitle: (state, action: PayloadAction<string>) => {
      state.title = action.payload;
      state.date_updated = Date.now();
    },

    // --- Установка текущего слайда ---
    setCurrentSlide: (state, action: PayloadAction<number>) => {
      if (action.payload >= 0 && action.payload < state.slides.length) {
        state.currentIndex = action.payload;
      }
    },

    // --- Добавление текстового элемента ---
    addTextElement: (state, action: PayloadAction<{ x: number; y: number }>) => {
      const currentSlide = state.slides[state.currentIndex];
      if (!currentSlide) return;

      const newElement = {
        id: generateId(),
        type: 'text',
        content: 'Новый текст',
        fontFamily: 'Arial',
        fontSize: 24,
        color: '#000000',
        x: action.payload.x,
        y: action.payload.y,
        width: 200,
        height: 50,
        date_created: Date.now(),
        date_updated: Date.now(),
      };

      currentSlide.elements.push(newElement);
      currentSlide.date_updated = Date.now();
      state.date_updated = Date.now();
    },

    // --- Добавление изображения ---
    addImageElement: (state, action: PayloadAction<{ url: string; x: number; y: number }>) => {
      const currentSlide = state.slides[state.currentIndex];
      if (!currentSlide) return;

      const newElement = {
        id: generateId(),
        type: 'image',
        url: action.payload.url,
        source: 'external' as const,
        x: action.payload.x,
        y: action.payload.y,
        width: 300,
        height: 200,
        date_created: Date.now(),
        date_updated: Date.now(),
      };

      currentSlide.elements.push(newElement);
      currentSlide.date_updated = Date.now();
      state.date_updated = Date.now();
    },

    // --- Удаление элемента ---
    deleteElement: (state, action: PayloadAction<string>) => {
      const elementId = action.payload;
      const currentSlide = state.slides[state.currentIndex];
      if (!currentSlide) return;

      const elementIndex = currentSlide.elements.findIndex(el => el.id === elementId);
      if (elementIndex === -1) return;

      currentSlide.elements.splice(elementIndex, 1);
      currentSlide.date_updated = Date.now();

      // Обновляем selectedContent, удалив удалённый ID из списка
      state.selectedContent.elementIds = state.selectedContent.elementIds.filter(id => id !== elementId);
      state.date_updated = Date.now();
    },

    // --- Обновление позиции элемента ---
    updateElementPosition: (state, action: PayloadAction<{ elementId: string; x: number; y: number }>) => {
      const { elementId, x, y } = action.payload;
      const currentSlide = state.slides[state.currentIndex];
      if (!currentSlide) return;

      const element = currentSlide.elements.find(el => el.id === elementId);
      if (element) {
        element.x = x;
        element.y = y;
        element.date_updated = Date.now();
        currentSlide.date_updated = Date.now();
        state.date_updated = Date.now();
      }
    },

    // --- Обновление размера элемента ---
    updateElementSize: (state, action: PayloadAction<{ elementId: string; width: number; height: number; x?: number; y?: number }>) => {
      const { elementId, width, height, x, y } = action.payload;
      const currentSlide = state.slides[state.currentIndex];
      if (!currentSlide) return;

      const element = currentSlide.elements.find(el => el.id === elementId);
      if (element) {
        if (x !== undefined) element.x = x;
        if (y !== undefined) element.y = y;
        element.width = width;
        element.height = height;
        element.date_updated = Date.now();
        currentSlide.date_updated = Date.now();
        state.date_updated = Date.now();
      }
    },

    // --- Обновление фона слайда ---
    updateSlideBackground: (state, action: PayloadAction<any>) => {
      const background = action.payload;
      const currentSlide = state.slides[state.currentIndex];
      if (!currentSlide) return;

      currentSlide.background = background;
      currentSlide.date_updated = Date.now();
      state.date_updated = Date.now();
    },

    // --- Изменение порядка слайдов ---
    updateSlidesOrder: (state, action: PayloadAction<Slide[]>) => {
      state.slides = action.payload;
      state.date_updated = Date.now();
    },

    // --- Выбор элементов ---
    setSelectedElements: (state, action: PayloadAction<string[]>) => {
      state.selectedContent.elementIds = action.payload;
    },

    // --- Очистка выделения ---
    clearSelection: (state) => {
      state.selectedContent.elementIds = [];
      state.selectedContent.slideIds = [];
    },
  }
});

// Экспортируем действия (action creators)
export const {
  addSlide,
  deleteSlide,
  updateTitle,
  setCurrentSlide,
  addTextElement,
  addImageElement,
  deleteElement,
  updateElementPosition,
  updateElementSize,
  updateSlideBackground,
  updateSlidesOrder,
  setSelectedElements,
  clearSelection,
} = presentationSlice.actions;

export default presentationSlice.reducer;