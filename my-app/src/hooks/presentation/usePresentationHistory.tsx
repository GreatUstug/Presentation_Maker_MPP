// src/hooks/usePresentationHistory.tsx
import { useCallback } from "react";
import { useAppDispatch, useAppSelector } from "../../store/hooks.ts";
import { PresentationService } from "../../services/presentationService.ts";
import type { Command } from "../../types/commandHistory.ts";

// Импорт действий
import { addToHistory, redo as redoAction, setRecording, undo as undoAction } from "../../store/slices/historySlice.ts";

import { setCurrentSlideId, updateTitle as updatePresentationTitle } from "../../store/slices/presentationSlice.ts";

import {
  deleteSlide as deleteSlideAction,
  reorderSlides,
  updateAllSlides,
  updateSlideBackground as updateSlideBackgroundAction
} from "../../store/slices/slidesSlice.ts";

import {
  deleteElement as deleteElementAction,
  updateElementPosition as updateElementPositionAction,
  updateElementSize as updateElementSizeAction,
  updateSlideElements
} from "../../store/slices/elementsSlice.ts";

import { selectElements, selectSlides, setActiveSlide } from "../../store/slices/selectionSlice.ts";

export function usePresentationHistory() {
  const dispatch = useAppDispatch();

  // Селекторы состояния
  const slidesState = useAppSelector((state) => state.slides);
  const elementsState = useAppSelector((state) => state.elements);
  const historyState = useAppSelector((state) => state.history);
  const selectionState = useAppSelector((state) => state.selection);

  // Добавление команды в историю
  const addCommandToHistory = useCallback((command: Command) => {
    if (!command) return;

    const enhancedCommand = {
      ...command,
      context: {
        selectedSlideIds: selectionState.selectedSlideIds,
        selectedElementIds: selectionState.selectedElementIds,
        activeSlideId: selectionState.activeSlideId
      }
    };

    dispatch(addToHistory(enhancedCommand));
  }, [dispatch, selectionState]);

  // Отмена действия (Undo)
  const handleUndo = useCallback(() => {
    if (historyState.past.length === 0) return;

    dispatch(setRecording(false));

    try {
      const lastCommand = historyState.past[historyState.past.length - 1];

      // Применяем откат в зависимости от типа команды
      switch (lastCommand.type) {
        case "UPDATE_TITLE":
          dispatch(updatePresentationTitle(lastCommand.payload.oldTitle));
          break;

        case "ADD_SLIDE":
          dispatch(deleteSlideAction(lastCommand.payload.slideId));
          break;

        case "DELETE_SLIDE": {
          const { slide, index } = lastCommand.payload;
          const currentSlides = [...slidesState.slides];
          currentSlides.splice(index, 0, slide);
          dispatch(updateAllSlides(currentSlides));

          const newOrder = [...slidesState.slideOrder];
          newOrder.splice(index, 0, slide.id);
          dispatch(reorderSlides(newOrder));
          break;
        }

        case "ADD_TEXT_ELEMENT":
        case "ADD_IMAGE_ELEMENT":
          if (lastCommand.context?.activeSlideId) {
            dispatch(deleteElementAction({
              slideId: lastCommand.context.activeSlideId,
              elementId: lastCommand.payload.elementId
            }));
          }
          break;

        case "DELETE_ELEMENT": {
          if (lastCommand.context?.activeSlideId && lastCommand.payload.element) {
            const currentElements = [...(elementsState.elementsBySlide[lastCommand.context.activeSlideId] || [])];
            currentElements.push(lastCommand.payload.element);
            dispatch(updateSlideElements({
              slideId: lastCommand.context.activeSlideId,
              elements: currentElements
            }));
          }
          break;
        }

        case "UPDATE_ELEMENT_POSITION": {
          const { slideId, elementId, previousX, previousY } = lastCommand.payload;
          dispatch(updateElementPositionAction({
            slideId,
            elementId,
            x: previousX,
            y: previousY
          }));
          break;
        }

        case "UPDATE_ELEMENT_SIZE": {
          const { slideId, elementId, previousX, previousY, previousWidth, previousHeight } = lastCommand.payload;
          dispatch(updateElementSizeAction({
            slideId,
            elementId,
            x: previousX,
            y: previousY,
            width: previousWidth,
            height: previousHeight
          }));
          break;
        }

        case "UPDATE_SLIDE_BACKGROUND": {
          const { slideId, oldBackground } = lastCommand.payload;
          dispatch(updateSlideBackgroundAction({
            slideId,
            background: oldBackground
          }));
          break;
        }

        case "REORDER_SLIDES": {
          dispatch(reorderSlides(lastCommand.payload.previousOrder));
          break;
        }

        default:
          console.warn("Unknown command type for undo:", lastCommand.type);
      }

      // Восстанавливаем контекст выделения
      if (lastCommand.context) {
        dispatch(selectSlides({
          slideIds: lastCommand.context.selectedSlideIds || [],
          clearOthers: true
        }));

        dispatch(selectElements({
          elementIds: lastCommand.context.selectedElementIds || [],
          clearOthers: true
        }));

        if (lastCommand.context.activeSlideId) {
          dispatch(setActiveSlide(lastCommand.context.activeSlideId));
          dispatch(setCurrentSlideId(lastCommand.context.activeSlideId));
        }
      }

      // Выполняем undo action
      dispatch(undoAction({
        getCurrentState: () => ({}),
        applyPreviousState: () => {
        }
      }));

    } finally {
      dispatch(setRecording(true));
    }
  }, [dispatch, historyState.past, slidesState.slides, slidesState.slideOrder, elementsState.elementsBySlide]);

  // Повтор действия (Redo)
  const handleRedo = useCallback(() => {
    if (historyState.future.length === 0) return;

    dispatch(setRecording(false));

    try {
      const nextCommand = historyState.future[historyState.future.length - 1];

      // Применяем команду повторно
      switch (nextCommand.type) {
        case "UPDATE_TITLE":
          dispatch(updatePresentationTitle(nextCommand.payload.newTitle));
          break;

        case "ADD_SLIDE": {
          const { slideId, index } = nextCommand.payload;
          const newSlide = {
            id: slideId,
            background: null,
            elements: [],
            date_created: Date.now(),
            date_updated: Date.now()
          };

          const currentSlides = [...slidesState.slides];
          currentSlides.splice(index, 0, newSlide);
          dispatch(updateAllSlides(currentSlides));

          const newOrder = [...slidesState.slideOrder];
          newOrder.splice(index, 0, slideId);
          dispatch(reorderSlides(newOrder));
          break;
        }

        case "DELETE_SLIDE": {
          const slideIndex = slidesState.slides.findIndex(s => s.id === nextCommand.payload.slideId);
          if (slideIndex !== -1) {
            dispatch(deleteSlideAction(nextCommand.payload.slideId));
          }
          break;
        }

        case "ADD_TEXT_ELEMENT":
        case "ADD_IMAGE_ELEMENT":
          if (nextCommand.context?.activeSlideId && nextCommand.payload.element) {
            const currentElements = [...(elementsState.elementsBySlide[nextCommand.context.activeSlideId] || [])];
            currentElements.push(nextCommand.payload.element);
            dispatch(updateSlideElements({
              slideId: nextCommand.context.activeSlideId,
              elements: currentElements
            }));
          }
          break;

        case "DELETE_ELEMENT":
          if (nextCommand.context?.activeSlideId) {
            dispatch(deleteElementAction({
              slideId: nextCommand.context.activeSlideId,
              elementId: nextCommand.payload.elementId
            }));
          }
          break;

        case "UPDATE_ELEMENT_POSITION": {
          const { slideId, elementId, newX, newY } = nextCommand.payload;
          dispatch(updateElementPositionAction({
            slideId,
            elementId,
            x: newX,
            y: newY
          }));
          break;
        }

        case "UPDATE_ELEMENT_SIZE": {
          const { slideId, elementId, newX, newY, newWidth, newHeight } = nextCommand.payload;
          dispatch(updateElementSizeAction({
            slideId,
            elementId,
            x: newX,
            y: newY,
            width: newWidth,
            height: newHeight
          }));
          break;
        }

        case "UPDATE_SLIDE_BACKGROUND": {
          const { slideId, newBackground } = nextCommand.payload;
          dispatch(updateSlideBackgroundAction({
            slideId,
            background: newBackground
          }));
          break;
        }

        case "REORDER_SLIDES": {
          dispatch(reorderSlides(nextCommand.payload.newOrder));
          break;
        }

        default:
          console.warn("Unknown command type for redo:", nextCommand.type);
      }

      // Восстанавливаем контекст выделения
      if (nextCommand.context) {
        dispatch(selectSlides({
          slideIds: nextCommand.context.selectedSlideIds || [],
          clearOthers: true
        }));

        dispatch(selectElements({
          elementIds: nextCommand.context.selectedElementIds || [],
          clearOthers: true
        }));

        if (nextCommand.context.activeSlideId) {
          dispatch(setActiveSlide(nextCommand.context.activeSlideId));
          dispatch(setCurrentSlideId(nextCommand.context.activeSlideId));
        }
      }

      // Выполняем redo action
      dispatch(redoAction({
        getPreviousState: () => ({}),
        applyNextState: () => {
        }
      }));

    } finally {
      dispatch(setRecording(true));
    }
  }, [dispatch, historyState.future, slidesState.slides, slidesState.slideOrder, elementsState.elementsBySlide]);

  // Очистка истории
  const clearHistory = useCallback(() => {
    // Эта функция экспортируется из historySlice
  }, []);

  // Проверка возможности Undo
  const canUndo = useCallback(() => {
    return PresentationService.canUndo(historyState.past);
  }, [historyState.past]);

  // Проверка возможности Redo
  const canRedo = useCallback(() => {
    return PresentationService.canRedo(historyState.future);
  }, [historyState.future]);

  return {
    handleUndo,
    handleRedo,
    addCommandToHistory,
    clearHistory,
    canUndo,
    canRedo,

    // Статистика истории
    historyStats: {
      pastCount: historyState.past.length,
      futureCount: historyState.future.length
    }
  };
}