// src/hooks/usePresentationSave.tsx
import { useCallback, useRef, useEffect } from 'react';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import { appwriteService } from '../services/appwriteService';
import { PresentationService } from '../services/presentationService';
import type { Presentation } from '../types';
import { updatePresentationId } from '../store/slices/presentationSlice';

export function usePresentationSave() {
  const dispatch = useAppDispatch();

  // Селекторы состояния
  const presentationState = useAppSelector((state) => state.presentation);
  const slidesState = useAppSelector((state) => state.slides);
  const elementsState = useAppSelector((state) => state.elements);
  const historyState = useAppSelector((state) => state.history);
  const selectionState = useAppSelector((state) => state.selection);

  // Рефы для управления таймерами и состояниями
  const saveTimeoutRef = useRef<NodeJS.Timeout>();
  const lastSavedRef = useRef<string>('');
  const isSavingRef = useRef<boolean>(false);

  // Сохранение презентации
  const savePresentation = useCallback(async (forceSave: boolean = false) => {
    // Если уже сохраняется, ждем завершения
    if (isSavingRef.current && !forceSave) {
      console.log('Сохранение уже выполняется, пропускаем');
      return;
    }

    try {
      isSavingRef.current = true;

      // Проверяем аутентификацию
      const authCheck = await appwriteService.checkAuthentication();
      if (!authCheck.isAuthenticated) {
        console.log('Пользователь не аутентифицирован, пропускаем сохранение');
        return;
      }

      const presentation: Presentation = {
        id: presentationState.id,
        title: presentationState.title,
        slides: slidesState.slides.map(slide => ({
          ...slide,
          elements: elementsState.elementsBySlide[slide.id] || []
        })),
        history: historyState,
        currentIndex: slidesState.slideOrder.indexOf(presentationState.currentSlideId || ''),
        selectedContent: {
          slideIds: selectionState.selectedSlideIds,
          elementIds: selectionState.selectedElementIds,
          activeSlideId: selectionState.activeSlideId
        },
        date_created: presentationState.date_created,
        date_updated: Date.now(),
      };

      // Валидация перед сохранением
      const validation = PresentationService.validatePresentation(presentation);
      if (!validation.isValid) {
        console.error('Ошибка валидации презентации:', validation.errors);
        if (forceSave) {
          alert('Ошибка валидации презентации: ' + validation.errors.join(', '));
        }
        return;
      }

      // Проверка, изменилась ли презентация
      const currentState = JSON.stringify(PresentationService.sanitizePresentation(presentation));
      if (!forceSave && currentState === lastSavedRef.current) {
        console.log('Презентация не изменилась, пропускаем сохранение');
        return;
      }

      console.log('Сохранение презентации...');

      // Сохраняем в Appwrite
      const { documentId } = await appwriteService.savePresentation(presentation);

      if (documentId && documentId !== presentationState.id) {
        dispatch(updatePresentationId(documentId));
      }

      // Сохраняем текущее состояние для сравнения
      lastSavedRef.current = JSON.stringify({
        ...presentation,
        id: documentId || presentationState.id
      });

      console.log('Презентация успешно сохранена');

      if (forceSave) {
        alert('Презентация успешно сохранена!');
      }
    } catch (error) {
      console.error('Ошибка сохранения презентации:', error);

      if (forceSave || lastSavedRef.current === '') {
        const errorMessage = error instanceof Error ? error.message : 'Неизвестная ошибка';
        alert('Ошибка сохранения: ' + errorMessage);
      }
    } finally {
      isSavingRef.current = false;
    }
  }, [
    dispatch,
    presentationState,
    slidesState,
    elementsState,
    historyState,
    selectionState,
  ]);

  // Планирование сохранения (с задержкой)
  const scheduleSave = useCallback((delay: number = 3000) => {
    if (saveTimeoutRef.current) {
      clearTimeout(saveTimeoutRef.current);
    }

    saveTimeoutRef.current = setTimeout(() => {
      savePresentation();
    }, delay);
  }, [savePresentation]);

  // Принудительное сохранение
  const forceSave = useCallback(() => {
    if (saveTimeoutRef.current) {
      clearTimeout(saveTimeoutRef.current);
    }
    savePresentation(true);
  }, [savePresentation]);

  // Очистка таймеров при размонтировании
  useEffect(() => {
    return () => {
      if (saveTimeoutRef.current) {
        clearTimeout(saveTimeoutRef.current);
      }
    };
  }, []);

  return {
    savePresentation,
    scheduleSave,
    forceSave,
    isSaving: isSavingRef.current,
  };
}