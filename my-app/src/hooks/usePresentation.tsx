// src/hooks/usePresentation.tsx
// usePresentation.tsx - обновленный импорт
import { useEffect } from 'react';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import { usePresentationActions } from './usePresentationActions';
import { usePresentationState } from './usePresentationState';
import { usePresentationHistory } from './usePresentationHistory';
import { usePresentationSave } from './usePresentationSave';
import { usePresentationSelection } from './usePresentationSelection';
import { usePresentationKeyboard } from './usePresentationKeyboard';

import {
  setCurrentSlideId,
  setActiveSlide,
  resetPresentation,
} from '../store/slices/presentationSlice';

import { initializeSlideElements, resetElements } from '../store/slices/elementsSlice';
import { initializeSlideOrder, resetSlides } from '../store/slices/slidesSlice'; // <-- initializeSlideOrder из slidesSlice
import { resetHistory } from '../store/slices/historySlice';
import { resetSelection } from '../store/slices/selectionSlice';

export function usePresentation() {
  const dispatch = useAppDispatch();

  // Селекторы состояния
  const slidesState = useAppSelector((state) => state.slides);
  const presentationState = useAppSelector((state) => state.presentation);
  const elementsState = useAppSelector((state) => state.elements);
  const historyState = useAppSelector((state) => state.history);
  const selectionState = useAppSelector((state) => state.selection);

  // Инициализация компонентов
  const actions = usePresentationActions();
  const state = usePresentationState();
  const history = usePresentationHistory();
  const save = usePresentationSave();
  const selection = usePresentationSelection();

  // Обработка клавиатурных событий
  const keyboard = usePresentationKeyboard({
    onUndo: history.handleUndo,
    onRedo: history.handleRedo,
    onDelete: actions.handleDeleteElement,
    onSave: () => save.forceSave(),
    onAddSlide: actions.handleAddSlide,
    onAddText: actions.handleAddTextElement,
    onAddImage: actions.handleAddImage,
    onDeselectAll: selection.clearAllSelections,
    onEscape: selection.clearAllSelections,
  });

  // Инициализация при первом рендере
  useEffect(() => {
    if (slidesState.slideOrder.length === 0 && slidesState.slides.length > 0) {
      dispatch(initializeSlideOrder());
    }

    if (!presentationState.currentSlideId && slidesState.slideOrder.length > 0) {
      const firstSlideId = slidesState.slideOrder[0];
      dispatch(setCurrentSlideId(firstSlideId));
      dispatch(setActiveSlide(firstSlideId));
    }

    // Инициализация элементов для каждого слайда
    slidesState.slides.forEach(slide => {
      if (!elementsState.elementsBySlide[slide.id]) {
        dispatch(initializeSlideElements(slide.id));
      }
    });
  }, [dispatch, slidesState.slides, slidesState.slideOrder, presentationState.currentSlideId, elementsState.elementsBySlide]);

  // Функция сброса состояния презентации
  const resetPresentationState = () => {
    dispatch(resetPresentation());
    dispatch(resetSlides());
    dispatch(resetElements());
    dispatch(resetHistory());
    dispatch(resetSelection());
  };

  // Комбинированный интерфейс
  return {
    // Из usePresentationActions
    ...actions,

    // Из usePresentationState
    ...state,

    // Из usePresentationHistory
    ...history,

    // Из usePresentationSave
    ...save,

    // Из usePresentationSelection
    ...selection,

    // Из usePresentationKeyboard
    ...keyboard,

    // Дополнительные комбинированные функции
    handleToolbarAction: actions.handleAction,
    scheduleAutoSave: save.scheduleSave,

    // Явно экспортируем нужные методы для App.tsx
    handleApplyBackground: actions.handleApplyBackground,
    handleAddImage: actions.handleAddImage,
    handleUndo: history.handleUndo,
    handleRedo: history.handleRedo,
    savePresentation: save.savePresentation,
    scheduleSave: save.scheduleSave,
    resetPresentationState,
    clearAllSelections: selection.clearAllSelections,

    // Геттеры для совместимости со старым кодом
    presentation: state.getFullPresentationState(),
    getCurrentSlide: state.getCurrentSlide,

    // Статистика
    stats: {
      totalSlides: state.getTotalSlidesCount(),
      selectedElements: selection.getSelectedElementCount(),
      selectedSlides: selection.getSelectedSlideCount(),
      history: state.getHistoryStats(),
    },
  };
}