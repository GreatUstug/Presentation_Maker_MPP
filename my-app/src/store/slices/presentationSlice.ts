import { createSlice } from '@reduxjs/toolkit'
import type {PayloadAction} from "@reduxjs/toolkit";
import type { Presentation} from '../../types/presentation'
import type {Slide} from "../../types/slides.ts";
import type { TextElement, ImageElement, Background } from '../../types/slideContent'
import generateId from '../../utils/generateId'
import { ID } from '../../appwrite/config.ts'

const initialState: Presentation = {
  id: ID.unique(),
  title: 'Новая презентация',
  slides: [
    {
      id: generateId(),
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
}

const presentationSlice = createSlice({
  name: 'presentation',
  initialState,
  reducers: {
    // ОБНОВЛЕНО: добавлен сброс состояния
    resetPresentation: () => {
      return initialState;
    },

    // Основные действия презентации
    updateTitle: (state, action: PayloadAction<string>) => {
      state.title = action.payload
      state.date_updated = Date.now()
    },

    setPresentationId: (state, action: PayloadAction<string>) => {
      state.id = action.payload
    },

    setCurrentSlide: (state, action: PayloadAction<number>) => {
      if (action.payload >= 0 && action.payload < state.slides.length) {
        state.currentIndex = action.payload
      }
    },

    // Действия со слайдами
    addSlide: (state) => {
      const newSlide: Slide = {
        id: generateId(),
        background: null,
        elements: [],
        date_created: Date.now(),
        date_updated: Date.now(),
      }

      const insertIndex = state.currentIndex + 1
      state.slides.splice(insertIndex, 0, newSlide)
      state.currentIndex = insertIndex
      state.date_updated = Date.now()
    },

    deleteSlide: (state, action: PayloadAction<string>) => {
      if (state.slides.length <= 1) return

      const slideIndex = state.slides.findIndex(slide => slide.id === action.payload)
      if (slideIndex === -1) return

      state.slides.splice(slideIndex, 1)

      // Корректируем текущий индекс
      if (state.currentIndex >= slideIndex) {
        state.currentIndex = Math.max(0, state.currentIndex - 1)
      }

      state.date_updated = Date.now()
    },

    moveSlide: (state, action: PayloadAction<{fromIndex: number; toIndex: number}>) => {
      const { fromIndex, toIndex } = action.payload
      if (fromIndex === toIndex) return

      const [movedSlide] = state.slides.splice(fromIndex, 1)
      state.slides.splice(toIndex, 0, movedSlide)

      // Обновляем currentIndex если перемещали текущий слайд
      if (state.currentIndex === fromIndex) {
        state.currentIndex = toIndex
      } else if (state.currentIndex > fromIndex && state.currentIndex <= toIndex) {
        state.currentIndex -= 1
      } else if (state.currentIndex < fromIndex && state.currentIndex >= toIndex) {
        state.currentIndex += 1
      }

      state.date_updated = Date.now()
    },

    updateSlidesOrder: (state, action: PayloadAction<Slide[]>) => {
      state.slides = action.payload
      state.date_updated = Date.now()
    },

    // Действия с элементами слайдов
    addTextElement: (state, action: PayloadAction<{x?: number; y?: number}>) => {
      const currentSlide = state.slides[state.currentIndex]
      if (!currentSlide) return

      const newElement: TextElement = {
        id: generateId(),
        type: 'text',
        content: 'Новый текст',
        fontFamily: 'Arial',
        fontSize: 24,
        color: '#000000',
        x: action.payload.x ?? 100,
        y: action.payload.y ?? 100,
        width: 200,
        height: 50,
        date_created: Date.now(),
        date_updated: Date.now(),
      }

      currentSlide.elements.push(newElement)
      currentSlide.date_updated = Date.now()
      state.date_updated = Date.now()
    },

    addImageElement: (state, action: PayloadAction<{url: string; x?: number; y?: number; source?: 'local' | 'external' | 'storage'}>) => {
      const currentSlide = state.slides[state.currentIndex]
      if (!currentSlide) return

      const newElement: ImageElement = {
        id: generateId(),
        type: 'image',
        url: action.payload.url,
        source: action.payload.source ?? 'storage',
        x: action.payload.x ?? 100,
        y: action.payload.y ?? 100,
        width: 300,
        height: 200,
        date_created: Date.now(),
        date_updated: Date.now(),
      }

      currentSlide.elements.push(newElement)
      currentSlide.date_updated = Date.now()
      state.date_updated = Date.now()
    },

    updateElementPosition: (state, action: PayloadAction<{elementId: string; x: number; y: number}>) => {
      const currentSlide = state.slides[state.currentIndex]
      if (!currentSlide) return

      const element = currentSlide.elements.find(el => el.id === action.payload.elementId)
      if (element) {
        element.x = action.payload.x
        element.y = action.payload.y
        element.date_updated = Date.now()
        currentSlide.date_updated = Date.now()
        state.date_updated = Date.now()
      }
    },

    updateElementSize: (state, action: PayloadAction<{elementId: string; x: number; y: number; width: number; height: number}>) => {
      const currentSlide = state.slides[state.currentIndex]
      if (!currentSlide) return

      const element = currentSlide.elements.find(el => el.id === action.payload.elementId)
      if (element) {
        element.x = action.payload.x
        element.y = action.payload.y
        element.width = action.payload.width
        element.height = action.payload.height
        element.date_updated = Date.now()
        currentSlide.date_updated = Date.now()
        state.date_updated = Date.now()
      }
    },

    deleteElement: (state, action: PayloadAction<string>) => {
      const currentSlide = state.slides[state.currentIndex]
      if (!currentSlide) return

      currentSlide.elements = currentSlide.elements.filter(el => el.id !== action.payload)
      currentSlide.date_updated = Date.now()

      // Убираем удаленный элемент из выделения
      state.selectedContent.elementIds = state.selectedContent.elementIds.filter(id => id !== action.payload)
      state.date_updated = Date.now()
    },

    // Действия с фоном
    updateSlideBackground: (state, action: PayloadAction<Background>) => {
      const currentSlide = state.slides[state.currentIndex]
      if (currentSlide) {
        currentSlide.background = action.payload
        currentSlide.date_updated = Date.now()
        state.date_updated = Date.now()
      }
    },

    // Выделение элементов
    setSelectedElements: (state, action: PayloadAction<string[]>) => {
      state.selectedContent.elementIds = action.payload
    },

    setSelectedSlides: (state, action: PayloadAction<string[]>) => {
      state.selectedContent.slideIds = action.payload
    },

    clearSelection: (state) => {
      state.selectedContent.elementIds = []
      state.selectedContent.slideIds = []
      state.selectedContent.activeSlideId = null
    },

    undo: (state) => {
      if (state.history.past.length === 0) return;

      const command = state.history.past[state.history.past.length - 1];
      const futureCommand = { ...command };

      // Применяем обратное действие в зависимости от типа команды
      switch (command.type) {
        case 'UPDATE_TITLE':
          state.title = command.payload.previousTitle;
          break;

        case 'ADD_SLIDE':
          // Удаляем добавленный слайд
          const addSlideIndex = state.slides.findIndex(s => s.id === command.payload.slideId);
          if (addSlideIndex !== -1) {
            state.slides.splice(addSlideIndex, 1);
            // Корректируем currentIndex
            if (state.currentIndex >= addSlideIndex) {
              state.currentIndex = Math.max(0, state.currentIndex - 1);
            }
          }
          break;

        case 'DELETE_SLIDE':
          // Восстанавливаем удаленный слайд
          const deletedSlide = command.payload.slide;
          const deleteIndex = command.payload.index;
          state.slides.splice(deleteIndex, 0, deletedSlide);

          // Восстанавливаем currentIndex
          if (command.payload.previousCurrentIndex !== undefined) {
            state.currentIndex = command.payload.previousCurrentIndex;
          }
          break;

        case 'ADD_TEXT_ELEMENT':
        case 'ADD_IMAGE_ELEMENT':
          // Удаляем добавленный элемент
          const currentSlideForElement = state.slides[state.currentIndex];
          if (currentSlideForElement) {
            currentSlideForElement.elements = currentSlideForElement.elements.filter(
              el => el.id !== command.payload.elementId
            );
          }
          break;

        case 'DELETE_ELEMENT':
          // Восстанавливаем удаленный элемент
          const currentSlideForRestore = state.slides[state.currentIndex];
          if (currentSlideForRestore && command.payload.element) {
            currentSlideForRestore.elements.push(command.payload.element);
          }
          break;

        case 'UPDATE_ELEMENT_POSITION':
          // Восстанавливаем предыдущую позицию
          const slideForPosition = state.slides[state.currentIndex];
          if (slideForPosition) {
            const element = slideForPosition.elements.find(el => el.id === command.payload.elementId);
            if (element) {
              element.x = command.payload.previousX;
              element.y = command.payload.previousY;
            }
          }
          break;

        case 'UPDATE_ELEMENT_SIZE':
          // Восстанавливаем предыдущий размер
          const slideForSize = state.slides[state.currentIndex];
          if (slideForSize) {
            const element = slideForSize.elements.find(el => el.id === command.payload.elementId);
            if (element) {
              element.x = command.payload.previousX;
              element.y = command.payload.previousY;
              element.width = command.payload.previousWidth;
              element.height = command.payload.previousHeight;
            }
          }
          break;

        case 'UPDATE_SLIDE_BACKGROUND':
          // Восстанавливаем предыдущий фон
          const slideForBg = state.slides[state.currentIndex];
          if (slideForBg) {
            slideForBg.background = command.payload.previousBackground;
          }
          break;

        case 'MOVE_SLIDE':
          // Возвращаем слайд на предыдущую позицию
          const { fromIndex, toIndex } = command.payload;
          const [movedSlide] = state.slides.splice(toIndex, 1);
          state.slides.splice(fromIndex, 0, movedSlide);

          // Восстанавливаем текущий индекс
          state.currentIndex = command.payload.previousCurrentIndex;
          break;

        default:
          console.warn('Unknown command type for undo:', command.type);
          return;
      }

      // Перемещаем команду из past в future
      state.history.past.pop();
      state.history.future.push(futureCommand);

      // Восстанавливаем контекст выделения если есть
      if (command.context) {
        if (command.context.currentIndex !== undefined) {
          state.currentIndex = command.context.currentIndex;
        }
        if (command.context.slideIds) {
          state.selectedContent.slideIds = command.context.slideIds;
        }
        if (command.context.elementIds) {
          state.selectedContent.elementIds = command.context.elementIds;
        }
      }

      state.date_updated = Date.now();
    },

    redo: (state) => {
      if (state.history.future.length === 0) return;

      const command = state.history.future[state.history.future.length - 1];
      const pastCommand = { ...command };

      // Применяем действие повторно
      switch (command.type) {
        case 'UPDATE_TITLE':
          state.title = command.payload.newTitle;
          break;

        case 'ADD_SLIDE':
          // Добавляем слайд обратно
          const newSlide: Slide = {
            id: command.payload.slideId,
            background: null,
            elements: [],
            date_created: Date.now(),
            date_updated: Date.now(),
          };
          state.slides.splice(command.payload.index, 0, newSlide);
          state.currentIndex = command.payload.index;
          break;

        case 'DELETE_SLIDE':
          // Снова удаляем слайд
          const slideIndex = state.slides.findIndex(s => s.id === command.payload.slideId);
          if (slideIndex !== -1) {
            state.slides.splice(slideIndex, 1);
            // Корректируем currentIndex
            if (state.currentIndex >= slideIndex) {
              state.currentIndex = Math.max(0, state.currentIndex - 1);
            }
          }
          break;

        case 'ADD_TEXT_ELEMENT':
        case 'ADD_IMAGE_ELEMENT':
          // Добавляем элемент обратно
          const currentSlideRedo = state.slides[state.currentIndex];
          if (currentSlideRedo && command.payload.element) {
            currentSlideRedo.elements.push(command.payload.element);
          }
          break;

        case 'DELETE_ELEMENT':
          // Снова удаляем элемент
          const currentSlideDelete = state.slides[state.currentIndex];
          if (currentSlideDelete) {
            currentSlideDelete.elements = currentSlideDelete.elements.filter(
              el => el.id !== command.payload.elementId
            );
          }
          break;

        case 'UPDATE_ELEMENT_POSITION':
          // Применяем новую позицию
          const slideForPositionRedo = state.slides[state.currentIndex];
          if (slideForPositionRedo) {
            const element = slideForPositionRedo.elements.find(el => el.id === command.payload.elementId);
            if (element) {
              element.x = command.payload.newX;
              element.y = command.payload.newY;
            }
          }
          break;

        case 'UPDATE_ELEMENT_SIZE':
          // Применяем новый размер
          const slideForSizeRedo = state.slides[state.currentIndex];
          if (slideForSizeRedo) {
            const element = slideForSizeRedo.elements.find(el => el.id === command.payload.elementId);
            if (element) {
              element.x = command.payload.newX;
              element.y = command.payload.newY;
              element.width = command.payload.newWidth;
              element.height = command.payload.newHeight;
            }
          }
          break;

        case 'UPDATE_SLIDE_BACKGROUND':
          // Применяем новый фон
          const slideForBgRedo = state.slides[state.currentIndex];
          if (slideForBgRedo) {
            slideForBgRedo.background = command.payload.newBackground;
          }
          break;

        case 'MOVE_SLIDE':
          // Снова перемещаем слайд
          const { fromIndex: redoFromIndex, toIndex: redoToIndex } = command.payload;
          const [redoMovedSlide] = state.slides.splice(redoFromIndex, 1);
          state.slides.splice(redoToIndex, 0, redoMovedSlide);
          state.currentIndex = command.payload.newCurrentIndex;
          break;

        default:
          console.warn('Unknown command type for redo:', command.type);
          return;
      }

      // Перемещаем команду из future в past
      state.history.future.pop();
      state.history.past.push(pastCommand);

      // Восстанавливаем контекст
      if (command.context) {
        if (command.context.currentIndex !== undefined) {
          state.currentIndex = command.context.currentIndex;
        }
        if (command.context.slideIds) {
          state.selectedContent.slideIds = command.context.slideIds;
        }
        if (command.context.elementIds) {
          state.selectedContent.elementIds = command.context.elementIds;
        }
      }

      state.date_updated = Date.now();
    },

    // Модифицируем существующие редьюсеры для записи в историю
    updateTitle: (state, action: PayloadAction<string>) => {
      const previousTitle = state.title;
      state.title = action.payload;
      state.date_updated = Date.now();

      // Добавляем в историю
      state.history.past.push({
        type: 'UPDATE_TITLE',
        payload: {
          previousTitle,
          newTitle: action.payload
        },
        timestamp: Date.now(),
        context: {
          currentIndex: state.currentIndex,
          slideIds: [...state.selectedContent.slideIds],
          elementIds: [...state.selectedContent.elementIds]
        }
      });
      state.history.future = []; // Очищаем future при новом действии
    },

    addSlide: (state) => {
      const newSlide: Slide = {
        id: generateId(),
        background: null,
        elements: [],
        date_created: Date.now(),
        date_updated: Date.now(),
      };

      const insertIndex = state.currentIndex + 1;
      const previousCurrentIndex = state.currentIndex;

      state.slides.splice(insertIndex, 0, newSlide);
      state.currentIndex = insertIndex;
      state.date_updated = Date.now();

      // Добавляем в историю
      state.history.past.push({
        type: 'ADD_SLIDE',
        payload: {
          slideId: newSlide.id,
          index: insertIndex
        },
        timestamp: Date.now(),
        context: {
          currentIndex: previousCurrentIndex,
          slideIds: [...state.selectedContent.slideIds],
          elementIds: [...state.selectedContent.elementIds]
        }
      });
      state.history.future = [];
    },

    deleteSlide: (state, action: PayloadAction<string>) => {
      if (state.slides.length <= 1) return;

      const slideIndex = state.slides.findIndex(slide => slide.id === action.payload);
      if (slideIndex === -1) return;

      const deletedSlide = state.slides[slideIndex];
      const previousCurrentIndex = state.currentIndex;

      state.slides.splice(slideIndex, 1);

      // Корректируем текущий индекс
      if (state.currentIndex >= slideIndex) {
        state.currentIndex = Math.max(0, state.currentIndex - 1);
      }

      state.date_updated = Date.now();

      // Добавляем в историю
      state.history.past.push({
        type: 'DELETE_SLIDE',
        payload: {
          slideId: action.payload,
          slide: deletedSlide,
          index: slideIndex,
          previousCurrentIndex
        },
        timestamp: Date.now(),
        context: {
          currentIndex: previousCurrentIndex,
          slideIds: [...state.selectedContent.slideIds],
          elementIds: [...state.selectedContent.elementIds]
        }
      });
      state.history.future = [];
    },

    // Аналогично модифицируем другие редьюсеры...
    // Для brevity покажу только основные, остальные по аналогии

    addTextElement: (state, action: PayloadAction<{x?: number; y?: number}>) => {
      const currentSlide = state.slides[state.currentIndex];
      if (!currentSlide) return;

      const newElement: TextElement = {
        id: generateId(),
        type: 'text',
        content: 'Новый текст',
        fontFamily: 'Arial',
        fontSize: 24,
        color: '#000000',
        x: action.payload.x ?? 100,
        y: action.payload.y ?? 100,
        width: 200,
        height: 50,
        date_created: Date.now(),
        date_updated: Date.now(),
      };

      currentSlide.elements.push(newElement);
      currentSlide.date_updated = Date.now();
      state.date_updated = Date.now();

      // Добавляем в историю
      state.history.past.push({
        type: 'ADD_TEXT_ELEMENT',
        payload: {
          elementId: newElement.id,
          element: newElement
        },
        timestamp: Date.now(),
        context: {
          currentIndex: state.currentIndex,
          slideIds: [...state.selectedContent.slideIds],
          elementIds: [...state.selectedContent.elementIds]
        }
      });
      state.history.future = [];
    },

    updateElementPosition: (state, action: PayloadAction<{elementId: string; x: number; y: number}>) => {
      const currentSlide = state.slides[state.currentIndex];
      if (!currentSlide) return;

      const element = currentSlide.elements.find(el => el.id === action.payload.elementId);
      if (element) {
        const previousX = element.x;
        const previousY = element.y;

        element.x = action.payload.x;
        element.y = action.payload.y;
        element.date_updated = Date.now();
        currentSlide.date_updated = Date.now();
        state.date_updated = Date.now();

        // Добавляем в историю только если позиция действительно изменилась
        if (previousX !== action.payload.x || previousY !== action.payload.y) {
          state.history.past.push({
            type: 'UPDATE_ELEMENT_POSITION',
            payload: {
              elementId: action.payload.elementId,
              previousX,
              previousY,
              newX: action.payload.x,
              newY: action.payload.y
            },
            timestamp: Date.now(),
            context: {
              currentIndex: state.currentIndex,
              slideIds: [...state.selectedContent.slideIds],
              elementIds: [...state.selectedContent.elementIds]
            }
          });
          state.history.future = [];
        }
      }
    },

  },
})

export const {
  resetPresentation, // ДОБАВЛЕНО
  updateTitle,
  setPresentationId,
  setCurrentSlide,
  addSlide,
  deleteSlide,
  moveSlide,
  updateSlidesOrder,
  addTextElement,
  addImageElement,
  updateElementPosition,
  updateElementSize,
  deleteElement,
  updateSlideBackground,
  setSelectedElements,
  setSelectedSlides,
  clearSelection,
  undo,
  redo,
} = presentationSlice.actions

export default presentationSlice.reducer