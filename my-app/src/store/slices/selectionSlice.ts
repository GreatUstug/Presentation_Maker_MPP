import { createSlice } from '@reduxjs/toolkit';
import type {PayloadAction} from '@reduxjs/toolkit';

interface SelectionState {
  selectedSlideIds: string[];
  selectedElementIds: string[];
  activeSlideId: string | null;
  selectionMode: 'single' | 'multiple' | 'area';
}

const initialState: SelectionState = {
  selectedSlideIds: [],
  selectedElementIds: [],
  activeSlideId: null,
  selectionMode: 'single',
};

const selectionSlice = createSlice({
  name: 'selection',
  initialState,
  reducers: {
    // Выделение элементов (обновленная версия)
    selectElements: (state, action: PayloadAction<{
      elementIds: string[];
      clearOthers?: boolean;
    }>) => {
      const { elementIds, clearOthers = true } = action.payload;

      if (clearOthers) {
        // Очищаем предыдущее выделение и устанавливаем новое
        state.selectedElementIds = [...elementIds];
      } else {
        // Добавляем элементы к существующему выделению, исключая дубликаты
        const newSelection = new Set([...state.selectedElementIds, ...elementIds]);
        state.selectedElementIds = Array.from(newSelection);
      }
    },

    // Выделение слайдов (обновленная версия)
    selectSlides: (state, action: PayloadAction<{
      slideIds: string[];
      clearOthers?: boolean;
    }>) => {
      const { slideIds, clearOthers = true } = action.payload;

      if (clearOthers) {
        state.selectedSlideIds = [...slideIds];
      } else {
        const newSelection = new Set([...state.selectedSlideIds, ...slideIds]);
        state.selectedSlideIds = Array.from(newSelection);
      }

      // Устанавливаем активный слайд (первый в списке)
      if (slideIds.length > 0) {
        state.activeSlideId = slideIds[0];
      }
    },

    // Переключение выделения элемента
    toggleElementSelection: (state, action: PayloadAction<string>) => {
      const elementId = action.payload;
      const index = state.selectedElementIds.indexOf(elementId);

      if (index !== -1) {
        // Убираем элемент из выделения
        state.selectedElementIds.splice(index, 1);
      } else {
        // Добавляем элемент к выделению
        state.selectedElementIds.push(elementId);
      }
    },

    // Переключение выделения слайда
    toggleSlideSelection: (state, action: PayloadAction<string>) => {
      const slideId = action.payload;
      const index = state.selectedSlideIds.indexOf(slideId);

      if (index !== -1) {
        state.selectedSlideIds.splice(index, 1);

        if (state.activeSlideId === slideId) {
          state.activeSlideId = state.selectedSlideIds.length > 0
            ? state.selectedSlideIds[0]
            : null;
        }
      } else {
        state.selectedSlideIds.push(slideId);
        state.activeSlideId = slideId;
      }
    },

    // Очистка выделения элементов
    clearElementSelection: (state) => {
      state.selectedElementIds = [];
    },

    // Очистка выделения слайдов
    clearSlideSelection: (state) => {
      state.selectedSlideIds = [];
      state.activeSlideId = null;
    },

    // Очистка всех выделений
    clearSelection: (state) => {
      state.selectedSlideIds = [];
      state.selectedElementIds = [];
      state.activeSlideId = null;
    },

    // Удаление элемента из выделения
    removeElementFromSelection: (state, action: PayloadAction<string>) => {
      state.selectedElementIds = state.selectedElementIds.filter(id => id !== action.payload);
    },

    // Удаление слайда из выделения
    removeSlideFromSelection: (state, action: PayloadAction<string>) => {
      state.selectedSlideIds = state.selectedSlideIds.filter(id => id !== action.payload);

      if (state.activeSlideId === action.payload) {
        state.activeSlideId = state.selectedSlideIds.length > 0
          ? state.selectedSlideIds[0]
          : null;
      }
    },

    // Установка активного слайда
    setActiveSlide: (state, action: PayloadAction<string | null>) => {
      state.activeSlideId = action.payload;

      // Если слайд не в выделении, добавляем его
      if (action.payload && !state.selectedSlideIds.includes(action.payload)) {
        state.selectedSlideIds = [action.payload];
      }
    },

    // Сброс выделения
    resetSelection: () => initialState,
  },
});

export const {
  selectElements,
  selectSlides,
  toggleElementSelection,
  toggleSlideSelection,
  clearElementSelection,
  clearSlideSelection,
  clearSelection,
  removeElementFromSelection,
  removeSlideFromSelection,
  setActiveSlide,
  resetSelection,
} = selectionSlice.actions;

export default selectionSlice.reducer;