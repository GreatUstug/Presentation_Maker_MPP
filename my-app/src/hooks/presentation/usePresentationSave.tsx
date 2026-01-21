import { useCallback, useEffect, useRef } from "react";
import { useAppDispatch, useAppSelector } from "../../store/hooks.ts";
import { appwriteService } from "../../services/appwriteService.ts";
import { PresentationService } from "../../services/presentationService.ts";
import type { Presentation } from "../types";
import { updatePresentationDate, updatePresentationId } from "../../store/slices/presentationSlice.ts";
import { clearPresentationState } from "../../store/middleware/persistenceMiddleware.ts";

export function usePresentationSave() {
  const dispatch = useAppDispatch();

  // Селекторы состояния
  const presentationState = useAppSelector((state) => state.presentation);
  const slidesState = useAppSelector((state) => state.slides);
  const elementsState = useAppSelector((state) => state.elements);
  const historyState = useAppSelector((state) => state.history);
  const selectionState = useAppSelector((state) => state.selection);
  const user = useAppSelector((state) => state.auth.user);

  // Рефы для управления таймерами и состояниями
  const saveTimeoutRef = useRef<NodeJS.Timeout>();
  const lastSavedRef = useRef<string>("");
  const isSavingRef = useRef<boolean>(false);

  // Функция для создания объекта презентации из состояния
  const createPresentationFromState = useCallback((): Presentation => {
    const slides = slidesState.slides.map(slide => ({
      ...slide,
      elements: elementsState.elementsBySlide[slide.id] || []
    }));

    const currentIndex = slidesState.slideOrder.indexOf(presentationState.currentSlideId || "");

    return {
      id: presentationState.id,
      title: presentationState.title,
      slides,
      history: historyState,
      currentIndex: currentIndex >= 0 ? currentIndex : 0,
      selectedContent: {
        slideIds: selectionState.selectedSlideIds,
        elementIds: selectionState.selectedElementIds,
        activeSlideId: selectionState.activeSlideId
      },
      user_id: user?.id,
      date_created: presentationState.date_created || Date.now(),
      date_updated: Date.now()
    };
  }, [
    presentationState,
    slidesState,
    elementsState,
    historyState,
    selectionState,
    user
  ]);

  // Сохранение презентации
  const savePresentation = useCallback(async (forceSave: boolean = false) => {
    // Если уже сохраняется, ждем завершения
    if (isSavingRef.current && !forceSave) {
      console.log("Сохранение уже выполняется, пропускаем");
      return;
    }

    try {
      isSavingRef.current = true;

      // Проверяем аутентификацию
      if (!user) {
        console.log("Пользователь не аутентифицирован, пропускаем сохранение");
        return;
      }

      // Создаем объект презентации из состояния
      const presentation = createPresentationFromState();

      // Валидация перед сохранением
      const validation = PresentationService.validatePresentation(presentation);
      if (!validation.isValid) {
        console.error("Ошибка валидации презентации:", validation.errors);
        if (forceSave) {
          alert("Ошибка валидации презентации: " + validation.errors.join(", "));
        }
        return;
      }

      // Проверка, изменилась ли презентация
      const currentState = JSON.stringify(PresentationService.sanitizePresentation(presentation));
      if (!forceSave && currentState === lastSavedRef.current) {
        console.log("Презентация не изменилась, пропускаем сохранение");
        return;
      }

      console.log("Сохранение презентации в БД...");

      // Сохраняем в Appwrite
      const { documentId } = await appwriteService.savePresentation(presentation);

      if (documentId && documentId !== presentationState.id) {
        dispatch(updatePresentationId(documentId));
      }

      // Обновляем дату в состоянии
      dispatch(updatePresentationDate());

      // Сохраняем текущее состояние для сравнения
      lastSavedRef.current = JSON.stringify({
        ...presentation,
        id: documentId || presentationState.id
      });

      // Очищаем сохраненное состояние из localStorage после успешного сохранения
      clearPresentationState(presentationState.id);
      if (documentId && documentId !== presentationState.id) {
        clearPresentationState(documentId);
      }

      console.log("Презентация успешно сохранена в БД");

      if (forceSave) {
        alert("Презентация успешно сохранена!");
      }
    } catch (error) {
      console.error("Ошибка сохранения презентации:", error);

      if (forceSave || lastSavedRef.current === "") {
        const errorMessage = error instanceof Error ? error.message : "Неизвестная ошибка";
        alert("Ошибка сохранения: " + errorMessage);
      }
    } finally {
      isSavingRef.current = false;
    }
  }, [
    dispatch,
    createPresentationFromState,
    presentationState,
    user
  ]);

  // Планирование автосохранения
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
    isSaving: isSavingRef.current
  };
}