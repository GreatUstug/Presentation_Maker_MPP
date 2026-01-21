// hooks/usePresentation.tsx
import { useEffect } from "react";
import { useAppDispatch, useAppSelector } from "../../store/hooks.ts";
import { usePresentationActions } from "./usePresentationActions.tsx";
import { usePresentationState } from "./usePresentationState.tsx";
import { usePresentationHistory } from "./usePresentationHistory.tsx";
import { usePresentationSave } from "./usePresentationSave.tsx";
import { usePresentationSelection } from "./usePresentationSelection.tsx";
import { usePresentationKeyboard } from "./usePresentationKeyboard.tsx";
import { restorePresentationState } from "../../store/middleware/persistenceMiddleware.ts";

import {
  resetPresentationState as resetPresentationStateAction,
  setActiveSlide,
  setCurrentSlideId
} from "../../store/slices/presentationSlice.ts";

import { initializeSlideElements, resetElements } from "../../store/slices/elementsSlice.ts";
import { initializeSlideOrder, resetSlides } from "../../store/slices/slidesSlice.ts";
import { resetHistory } from "../../store/slices/historySlice.ts";
import { resetSelection } from "../../store/slices/selectionSlice.ts";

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
    onEscape: selection.clearAllSelections
  });

  // Восстановление состояния из localStorage при загрузке
  useEffect(() => {
    if (presentationState.id) {
      const savedState = restorePresentationState(presentationState.id);
      if (savedState && savedState.timestamp) {
        console.log("Восстановление состояния из localStorage");

        // Проверяем актуальность сохраненного состояния (не старше 1 часа)
        const oneHour = 60 * 60 * 1000;
        if (Date.now() - savedState.timestamp < oneHour) {
          // Здесь можно добавить логику восстановления из localStorage
          // если нужно сохранять состояние между сессиями
        }
      }
    }
  }, [presentationState.id]);

  // Инициализация при первом рендере
  useEffect(() => {
    // Инициализируем порядок слайдов, если он пустой
    if (slidesState.slideOrder.length === 0 && slidesState.slides.length > 0) {
      dispatch(initializeSlideOrder());
    }

    // Устанавливаем текущий слайд, если его нет
    if (!presentationState.currentSlideId && slidesState.slides.length > 0) {
      const firstSlide = slidesState.slides[0];
      if (firstSlide) {
        dispatch(setCurrentSlideId(firstSlide.id));
        dispatch(setActiveSlide(firstSlide.id));
      }
    }

    // Инициализация элементов для каждого слайда
    slidesState.slides.forEach(slide => {
      if (!elementsState.elementsBySlide[slide.id]) {
        dispatch(initializeSlideElements(slide.id));
      }
    });
  }, [dispatch, slidesState, presentationState.currentSlideId, elementsState.elementsBySlide]);

  // Функция сброса состояния презентации
  const resetPresentationState = () => {
    dispatch(resetPresentationStateAction());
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
    handleAddTextElement: actions.handleAddTextElement,
    handleAddRichTextElement: actions.handleAddRichTextElement,
    handleUndo: history.handleUndo,
    handleRedo: history.handleRedo,
    savePresentation: save.savePresentation,
    scheduleSave: save.scheduleSave,
    resetPresentationState,
    clearAllSelections: selection.clearAllSelections,

    // Геттер для совместимости со старым кодом
    getCurrentSlide: state.getCurrentSlide,

    // Статистика
    stats: {
      totalSlides: state.getTotalSlidesCount(),
      selectedElements: selection.getSelectedElementCount(),
      selectedSlides: selection.getSelectedSlideCount(),
      history: state.getHistoryStats()
    },

    // Свойства для App.tsx
    presentation: {
      id: presentationState.id,
      title: presentationState.title,
      slides: slidesState.slides.map(slide => ({
        ...slide,
        elements: elementsState.elementsBySlide[slide.id] || []
      })),
      history: historyState,
      currentIndex: slidesState.slideOrder.indexOf(presentationState.currentSlideId || ""),
      date_created: presentationState.date_created,
      date_updated: presentationState.date_updated
    }
  };
}