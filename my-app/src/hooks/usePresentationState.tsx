import { useCallback } from 'react';
import { useAppSelector } from '../store/hooks';
import type { Presentation} from '../types/presentation';
import type {Slide} from "../types/slides.ts";

export function usePresentationState() {
  // Селекторы состояния
  const presentationState = useAppSelector((state) => state.presentation);
  const slidesState = useAppSelector((state) => state.slides);
  const elementsState = useAppSelector((state) => state.elements);
  const historyState = useAppSelector((state) => state.history);
  const selectionState = useAppSelector((state) => state.selection);

  // Получение текущего слайда
  const getCurrentSlide = useCallback((): Slide | null => {
    if (!presentationState.currentSlideId) {
      const firstSlideId = slidesState.slideOrder[0];
      if (firstSlideId) {
        return slidesState.slides.find(s => s.id === firstSlideId) || null;
      }
      return null;
    }
    return slidesState.slides.find(s => s.id === presentationState.currentSlideId) || null;
  }, [presentationState.currentSlideId, slidesState.slides, slidesState.slideOrder]);

  // Получение элементов текущего слайда
  const getCurrentSlideElements = useCallback(() => {
    const currentSlide = getCurrentSlide();
    if (!currentSlide) return [];

    return elementsState.elementsBySlide[currentSlide.id] || [];
  }, [getCurrentSlide, elementsState.elementsBySlide]);

  // Получение полного состояния презентации
  const getFullPresentationState = useCallback((): Presentation => {
    const currentSlide = getCurrentSlide();
    const currentIndex = slidesState.slideOrder.indexOf(presentationState.currentSlideId || '');

    const slidesWithElements: Slide[] = slidesState.slides.map(slide => ({
      ...slide,
      elements: elementsState.elementsBySlide[slide.id] || []
    }));

    return {
      id: presentationState.id,
      title: presentationState.title,
      slides: slidesWithElements,
      history: historyState,
      currentIndex: currentIndex,
      selectedContent: {
        slideIds: selectionState.selectedSlideIds,
        elementIds: selectionState.selectedElementIds,
        activeSlideId: selectionState.activeSlideId
      },
      date_created: presentationState.date_created,
      date_updated: presentationState.date_updated,
    };
  }, [
    presentationState,
    slidesState.slides,
    elementsState.elementsBySlide,
    historyState,
    selectionState,
    getCurrentSlide,
  ]);

  // Получение информации о выбранных элементах
  const getSelectedElementsInfo = useCallback(() => {
    const currentSlide = getCurrentSlide();
    if (!currentSlide) return [];

    return selectionState.selectedElementIds
      .map(elementId => {
        const element = elementsState.elementsBySlide[currentSlide.id]?.find(el => el.id === elementId);
        return element ? { ...element, slideId: currentSlide.id } : null;
      })
      .filter(Boolean);
  }, [getCurrentSlide, selectionState.selectedElementIds, elementsState.elementsBySlide]);

  // Проверка, есть ли выбранные элементы
  const hasSelectedElements = useCallback(() => {
    return selectionState.selectedElementIds.length > 0;
  }, [selectionState.selectedElementIds]);

  // Проверка, есть ли выбранные слайды
  const hasSelectedSlides = useCallback(() => {
    return selectionState.selectedSlideIds.length > 0;
  }, [selectionState.selectedSlideIds]);

  // Получение индекса текущего слайда
  const getCurrentSlideIndex = useCallback(() => {
    if (!presentationState.currentSlideId) return 0;
    return slidesState.slideOrder.indexOf(presentationState.currentSlideId);
  }, [presentationState.currentSlideId, slidesState.slideOrder]);

  // Получение общего количества слайдов
  const getTotalSlidesCount = useCallback(() => {
    return slidesState.slides.length;
  }, [slidesState.slides.length]);

  // Получение истории изменений
  const getHistoryStats = useCallback(() => {
    return {
      pastCount: historyState.past.length,
      futureCount: historyState.future.length,
      canUndo: historyState.past.length > 0,
      canRedo: historyState.future.length > 0,
    };
  }, [historyState]);

  return {
    getCurrentSlide,
    getCurrentSlideElements,
    getFullPresentationState,
    getSelectedElementsInfo,
    hasSelectedElements,
    hasSelectedSlides,
    getCurrentSlideIndex,
    getTotalSlidesCount,
    getHistoryStats,

    // Доступ к сырому состоянию (если нужно)
    presentationState,
    slidesState,
    elementsState,
    historyState,
    selectionState,
  };
}