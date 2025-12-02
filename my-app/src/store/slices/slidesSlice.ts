import { createSlice } from '@reduxjs/toolkit';
import type { PayloadAction } from '@reduxjs/toolkit';
import type { Slide, Background } from '../../types/slides.ts';
import generateId from '../../utils/generateId';

interface SlidesState {
  slides: Slide[];
  slideOrder: string[];
}

const createEmptySlide = (): Slide => ({
  id: generateId(),
  background: null,
  elements: [],
  date_created: Date.now(),
  date_updated: Date.now(),
});

const initialState: SlidesState = {
  slides: [createEmptySlide()],
  slideOrder: [], // Будет заполнено после создания первого слайда
};

const slidesSlice = createSlice({
  name: 'slides',
  initialState,
  reducers: {
    // Инициализация порядка слайдов
    initializeSlideOrder: (state) => {
      if (state.slideOrder.length === 0) {
        state.slideOrder = state.slides.map(slide => slide.id);
      }
    },

    // Добавление слайда
    addSlide: (state, action: PayloadAction<{
      index?: number;
      slide?: Slide;
    }>) => {
      const { index, slide } = action.payload;
      const newSlide = slide || createEmptySlide();

      state.slides.push(newSlide);

      if (index !== undefined) {
        state.slideOrder.splice(index, 0, newSlide.id);
      } else {
        state.slideOrder.push(newSlide.id);
      }
    },

    // Удаление слайда
    deleteSlide: (state, action: PayloadAction<string>) => {
      const slideId = action.payload;

      // Удаляем сам слайд
      state.slides = state.slides.filter(slide => slide.id !== slideId);

      // Удаляем из порядка
      const orderIndex = state.slideOrder.indexOf(slideId);
      if (orderIndex !== -1) {
        state.slideOrder.splice(orderIndex, 1);
      }
    },

    // Обновление фона слайда
    updateSlideBackground: (state, action: PayloadAction<{
      slideId: string;
      background: Background | null;
    }>) => {
      const { slideId, background } = action.payload;
      const slide = state.slides.find(s => s.id === slideId);

      if (slide) {
        slide.background = background;
        slide.date_updated = Date.now();
      }
    },

    // Изменение порядка слайдов
    reorderSlides: (state, action: PayloadAction<string[]>) => {
      state.slideOrder = action.payload;
    },

    // Обновление слайда
    updateSlide: (state, action: PayloadAction<{
      slideId: string;
      updates: Partial<Omit<Slide, 'id'>>;
    }>) => {
      const { slideId, updates } = action.payload;
      const slide = state.slides.find(s => s.id === slideId);

      if (slide) {
        Object.assign(slide, updates);
        slide.date_updated = Date.now();
      }
    },

    // Обновление всех слайдов (для массовых операций)
    updateAllSlides: (state, action: PayloadAction<Slide[]>) => {
      state.slides = action.payload;

      // Обновляем порядок, если нужно
      const newOrder = action.payload.map(slide => slide.id);
      const currentOrderSet = new Set(state.slideOrder);
      const allExist = newOrder.every(id => currentOrderSet.has(id));

      if (!allExist) {
        state.slideOrder = newOrder;
      }
    },

    // Сброс слайдов
    resetSlides: (state) => {
      const newSlide = createEmptySlide();
      state.slides = [newSlide];
      state.slideOrder = [newSlide.id];
    },
  },
});

export const {
  initializeSlideOrder,
  addSlide,
  deleteSlide,
  updateSlideBackground,
  reorderSlides,
  updateSlide,
  updateAllSlides,
  resetSlides,
} = slidesSlice.actions;

export default slidesSlice.reducer;