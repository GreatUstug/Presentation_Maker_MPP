import { createSlice } from '@reduxjs/toolkit'
import type {PayloadAction} from "@reduxjs/toolkit";
import type { Presentation} from '../../types/presentation'
import type {Slide} from "../../types/slides.ts";
import type { TextElement, ImageElement, Background } from '../../types/slideContent'
import generateId from '../../utils/generateId'
import { ID } from '../../appwrite/config'

const initialState: Presentation = {
  id: ID.unique(), // Используем Appwrite ID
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
} = presentationSlice.actions

export default presentationSlice.reducer