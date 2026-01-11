// store/slices/elementsSlice.ts
import { createSlice } from '@reduxjs/toolkit';
import type { PayloadAction } from '@reduxjs/toolkit';
import type { SlideElement, TextElement, ImageElement } from '../../types/slideContent.ts';
import generateId from '../../utils/generateId';
import {
  createRichTextContent,
  serializeRichText,
} from '../../utils/htmlContentUtils';
import type {TextStyles} from "../../utils/htmlContentUtils";

interface ElementsState {
  elementsBySlide: Record<string, SlideElement[]>;
}

const initialState: ElementsState = {
  elementsBySlide: {},
};

const elementsSlice = createSlice({
  name: 'elements',
  initialState,
  reducers: {
    initializeSlideElements: (state, action: PayloadAction<string>) => {
      const slideId = action.payload;
      if (!state.elementsBySlide[slideId]) {
        state.elementsBySlide[slideId] = [];
      }
    },

    // Добавление простого текстового элемента
    addTextElement: (state, action: PayloadAction<{
      slideId: string;
      x?: number;
      y?: number;
      content?: string;
      backgroundColor?: string;
      isRichText?: boolean; // Флаг для rich text
    }>) => {
      const {
        slideId,
        x = 100,
        y = 100,
        content = 'Новый текст',
        backgroundColor = 'transparent',
        isRichText = false
      } = action.payload;

      if (!state.elementsBySlide[slideId]) {
        state.elementsBySlide[slideId] = [];
      }

      const newElement: TextElement = {
        id: generateId(),
        type: 'text',
        content,
        fontFamily: 'Arial',
        fontSize: 24,
        color: '#000000',
        backgroundColor,
        x,
        y,
        width: 200,
        height: 50,
        date_created: Date.now(),
        date_updated: Date.now(),
      };

      // Если это rich text, создаем начальное форматирование
      if (isRichText) {
        const styles: TextStyles = {
          fontFamily: 'Arial',
          fontSize: 24,
          color: '#000000',
          backgroundColor,
        };

        const richContent = createRichTextContent(content, styles);
        newElement.richTextContent = serializeRichText(richContent);
      }

      state.elementsBySlide[slideId].push(newElement);
    },

    // Добавление элемента изображения
    addImageElement: (state, action: PayloadAction<{
      slideId: string;
      url: string;
      source?: 'local' | 'external' | 'storage';
      x?: number;
      y?: number;
      fileId?: string;
    }>) => {
      const { slideId, url, source = 'storage', x = 100, y = 100, fileId } = action.payload;

      if (!state.elementsBySlide[slideId]) {
        state.elementsBySlide[slideId] = [];
      }

      const newElement: ImageElement = {
        id: generateId(),
        type: 'image',
        url,
        source,
        fileId,
        x,
        y,
        width: 300,
        height: 200,
        date_created: Date.now(),
        date_updated: Date.now(),
      };

      state.elementsBySlide[slideId].push(newElement);
    },

    // Обновление позиции элемента
    updateElementPosition: (state, action: PayloadAction<{
      slideId: string;
      elementId: string;
      x: number;
      y: number;
    }>) => {
      const { slideId, elementId, x, y } = action.payload;
      const elements = state.elementsBySlide[slideId];

      if (elements) {
        const element = elements.find(el => el.id === elementId);
        if (element) {
          element.x = x;
          element.y = y;
          element.date_updated = Date.now();
        }
      }
    },

    // Обновление размера элемента
    updateElementSize: (state, action: PayloadAction<{
      slideId: string;
      elementId: string;
      x: number;
      y: number;
      width: number;
      height: number;
    }>) => {
      const { slideId, elementId, x, y, width, height } = action.payload;
      const elements = state.elementsBySlide[slideId];

      if (elements) {
        const element = elements.find(el => el.id === elementId);
        if (element) {
          element.x = x;
          element.y = y;
          element.width = width;
          element.height = height;
          element.date_updated = Date.now();
        }
      }
    },

    // Удаление элемента
    deleteElement: (state, action: PayloadAction<{
      slideId: string;
      elementId: string;
    }>) => {
      const { slideId, elementId } = action.payload;
      const elements = state.elementsBySlide[slideId];

      if (elements) {
        state.elementsBySlide[slideId] = elements.filter(el => el.id !== elementId);
      }
    },

    // Обновление текстового элемента (полная поддержка всех полей)
    updateTextElement: (state, action: PayloadAction<{
      slideId: string;
      elementId: string;
      updates: Partial<TextElement>;
    }>) => {
      const { slideId, elementId, updates } = action.payload;
      const elements = state.elementsBySlide[slideId];

      if (elements) {
        const element = elements.find(el => el.id === elementId);
        if (element && element.type === 'text') {
          // Сохраняем все поля TextElement
          Object.assign(element, updates);
          element.date_updated = Date.now();
        }
      }
    },

    // Удаление всех элементов слайда
    clearSlideElements: (state, action: PayloadAction<string>) => {
      const slideId = action.payload;
      state.elementsBySlide[slideId] = [];
    },

    // Массовое обновление элементов
    updateSlideElements: (state, action: PayloadAction<{
      slideId: string;
      elements: SlideElement[];
    }>) => {
      const { slideId, elements } = action.payload;
      state.elementsBySlide[slideId] = elements;
    },

    // Сброс всех элементов
    resetElements: () => initialState,
  },
});

export const {
  initializeSlideElements,
  addTextElement,
  addImageElement,
  updateElementPosition,
  updateElementSize,
  deleteElement,
  updateTextElement,
  clearSlideElements,
  updateSlideElements,
  resetElements,
} = elementsSlice.actions;

export default elementsSlice.reducer;