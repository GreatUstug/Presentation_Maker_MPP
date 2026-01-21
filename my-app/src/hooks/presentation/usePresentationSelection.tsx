// src/hooks/usePresentationSelection.tsx
import { useCallback } from "react";
import { useAppDispatch, useAppSelector } from "../../store/hooks.ts";
import {
  clearElementSelection,
  clearSelection,
  clearSlideSelection,
  selectElements,
  selectSlides,
  setActiveSlide,
  toggleElementSelection,
  toggleSlideSelection
} from "../../store/slices/selectionSlice.ts";

export function usePresentationSelection() {
  const dispatch = useAppDispatch();

  // Селекторы состояния
  const selectionState = useAppSelector((state) => state.selection);
  const slidesState = useAppSelector((state) => state.slides);

  // Выбор элемента
  const handleElementSelect = useCallback((elementId: string, isMultiSelect: boolean = false) => {
    if (!elementId) {
      dispatch(clearElementSelection());
      return;
    }

    if (isMultiSelect) {
      dispatch(toggleElementSelection(elementId));
    } else {
      dispatch(selectElements({
        elementIds: [elementId],
        clearOthers: true
      }));
    }
  }, [dispatch]);

  // Выбор слайда
  const handleSelectSlide = useCallback((slideId: string, isMultiSelect: boolean = false) => {
    if (!slideId) return;

    if (isMultiSelect) {
      dispatch(toggleSlideSelection(slideId));
    } else {
      dispatch(selectSlides({
        slideIds: [slideId],
        clearOthers: true
      }));
      dispatch(setActiveSlide(slideId));
      dispatch(clearElementSelection());
    }
  }, [dispatch]);

  // Выбор слайда по индексу
  const handleSelectSlideByIndex = useCallback((index: number, isMultiSelect: boolean = false) => {
    const slideId = slidesState.slideOrder[index];
    if (!slideId) return;
    handleSelectSlide(slideId, isMultiSelect);
  }, [slidesState.slideOrder, handleSelectSlide]);

  // Очистка всех выделений
  const clearAllSelections = useCallback(() => {
    dispatch(clearSelection());
  }, [dispatch]);

  // Очистка выделения элементов
  const clearElementSelections = useCallback(() => {
    dispatch(clearElementSelection());
  }, [dispatch]);

  // Очистка выделения слайдов
  const clearSlideSelections = useCallback(() => {
    dispatch(clearSlideSelection());
  }, [dispatch]);

  // Проверка, выбран ли элемент
  const isElementSelected = useCallback((elementId: string) => {
    return selectionState.selectedElementIds.includes(elementId);
  }, [selectionState.selectedElementIds]);

  // Проверка, выбран ли слайд
  const isSlideSelected = useCallback((slideId: string) => {
    return selectionState.selectedSlideIds.includes(slideId);
  }, [selectionState.selectedSlideIds]);

  // Получение количества выбранных элементов
  const getSelectedElementCount = useCallback(() => {
    return selectionState.selectedElementIds.length;
  }, [selectionState.selectedElementIds]);

  // Получение количества выбранных слайдов
  const getSelectedSlideCount = useCallback(() => {
    return selectionState.selectedSlideIds.length;
  }, [selectionState.selectedSlideIds]);

  // Получение активного слайда
  const getActiveSlide = useCallback(() => {
    return selectionState.activeSlideId;
  }, [selectionState.activeSlideId]);

  // Установка активного слайда
  const setActiveSlideId = useCallback((slideId: string | null) => {
    dispatch(setActiveSlide(slideId));
  }, [dispatch]);

  return {
    // Функции выбора
    handleElementSelect,
    handleSelectSlide,
    handleSelectSlideByIndex,

    // Функции очистки
    clearAllSelections,
    clearElementSelections,
    clearSlideSelections,

    // Проверки
    isElementSelected,
    isSlideSelected,

    // Геттеры
    getSelectedElementCount,
    getSelectedSlideCount,
    getActiveSlide,

    // Сеттеры
    setActiveSlideId,

    // Состояние
    selectedElementIds: selectionState.selectedElementIds,
    selectedSlideIds: selectionState.selectedSlideIds,
    activeSlideId: selectionState.activeSlideId
  };
}