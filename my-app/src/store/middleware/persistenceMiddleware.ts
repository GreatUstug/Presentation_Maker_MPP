import type { Middleware } from "@reduxjs/toolkit";
import type { RootState } from "../index";

export const persistenceMiddleware: Middleware =
  (store) => (next) => (action) => {
    // Сохраняем состояние в localStorage перед выполнением действия
    const result = next(action);

    // Получаем новое состояние
    const state = store.getState() as RootState;

    // Сохраняем только важные части состояния
    const persistenceState = {
      presentation: state.presentation,
      slides: state.slides,
      elements: state.elements,
      history: state.history,
      selection: state.selection,
      timestamp: Date.now()
    };

    // Сохраняем в localStorage с ключом по ID презентации
    if (state.presentation.id) {
      localStorage.setItem(`presentation_state_${state.presentation.id}`,
        JSON.stringify(persistenceState));
    }

    return result;
  };

// Функция для восстановления состояния
export const restorePresentationState = (presentationId: string) => {
  const savedState = localStorage.getItem(`presentation_state_${presentationId}`);
  if (savedState) {
    try {
      return JSON.parse(savedState);
    } catch (error) {
      console.error("Ошибка восстановления состояния:", error);
      return null;
    }
  }
  return null;
};

// Функция для очистки сохраненного состояния
export const clearPresentationState = (presentationId: string) => {
  localStorage.removeItem(`presentation_state_${presentationId}`);
};