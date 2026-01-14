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

    // Добавление текстового элемента с поддержкой всех стилей
    addTextElement: (state, action: PayloadAction<{
      slideId: string;
      x?: number;
      y?: number;
      content?: string;
      fontFamily?: string;
      fontSize?: number;
      color?: string;
      backgroundColor?: string;
      textAlign?: 'left' | 'center' | 'right' | 'justify';
      bold?: boolean;
      italic?: boolean;
      underline?: boolean;
      isRichText?: boolean;
      element?: TextElement;
    }>) => {
      const {
        slideId,
        x = 100,
        y = 100,
        content = 'Новый текст',
        fontFamily = 'Arial',
        fontSize = 24,
        color = '#000000',
        backgroundColor = 'transparent',
        textAlign = 'left',
        bold = false,
        italic = false,
        underline = false,
        isRichText = true,
        element
      } = action.payload;

      if (!state.elementsBySlide[slideId]) {
        state.elementsBySlide[slideId] = [];
      }

      let newElement: TextElement;

      if (element) {
        newElement = element;
      } else {
        newElement = {
          id: generateId(),
          type: 'text',
          content,
          fontFamily,
          fontSize,
          color,
          backgroundColor,
          x,
          y,
          width: 200,
          height: 50,
          date_created: Date.now(),
          date_updated: Date.now(),
        };

        if (isRichText) {
          const styles: TextStyles = {
            fontFamily,
            fontSize,
            color,
            backgroundColor,
            textAlign,
            bold,
            italic,
            underline,
          };

          const richContent = createRichTextContent(content, styles);
          newElement.richTextContent = serializeRichText(richContent);
        }
      }

      state.elementsBySlide[slideId].push(newElement);
    },

    // Добавление графического элемента
    addImageElement: (state, action: PayloadAction<{
      slideId: string;
      url: string;
      source?: 'local' | 'external' | 'storage';
      x?: number;
      y?: number;
      width?: number;
      height?: number;
      element?: ImageElement;
    }>) => {
      const {
        slideId,
        url,
        source = 'local',
        x = 100,
        y = 100,
        width = 300,
        height = 200,
        element
      } = action.payload;

      if (!state.elementsBySlide[slideId]) {
        state.elementsBySlide[slideId] = [];
      }

      let newElement: ImageElement;

      if (element) {
        // Если передан готовый элемент, используем его
        newElement = element;
      } else {
        // Создаем новый элемент
        newElement = {
          id: generateId(),
          type: 'image',
          url,
          source,
          x,
          y,
          width,
          height,
          date_created: Date.now(),
          date_updated: Date.now(),
        };
      }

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

    // Обновление текстового элемента
    updateTextElement: (state, action: PayloadAction<{
      slideId: string;
      elementId: string;
      updates: Partial<TextElement> & {
        richTextStyles?: Partial<TextStyles>;
      };
    }>) => {
      const { slideId, elementId, updates } = action.payload;
      const elements = state.elementsBySlide[slideId];

      if (elements) {
        const element = elements.find(el => el.id === elementId);
        if (element && element.type === 'text') {
          const textElement = element as TextElement;

          Object.assign(textElement, updates);

          if (updates.richTextStyles && textElement.richTextContent) {
            try {
              const richContent = JSON.parse(textElement.richTextContent);
              richContent.styles = { ...richContent.styles, ...updates.richTextStyles };
              textElement.richTextContent = JSON.stringify(richContent);
            } catch (error) {
              console.error('Error updating rich text styles:', error);
            }
          }

          if ((updates.color || updates.fontFamily || updates.fontSize) && textElement.richTextContent) {
            try {
              const richContent = JSON.parse(textElement.richTextContent);
              if (!richContent.styles) richContent.styles = {};
              if (updates.color) richContent.styles.color = updates.color;
              if (updates.fontFamily) richContent.styles.fontFamily = updates.fontFamily;
              if (updates.fontSize) richContent.styles.fontSize = updates.fontSize;
              textElement.richTextContent = JSON.stringify(richContent);
            } catch (error) {
              console.error('Error updating rich text colors/fonts:', error);
            }
          }

          textElement.date_updated = Date.now();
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