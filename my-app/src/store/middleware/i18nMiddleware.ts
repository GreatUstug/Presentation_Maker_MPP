// src/store/middleware/i18nMiddleware.ts
import type { Middleware } from '@reduxjs/toolkit';
import { setLanguage } from '../slices/i18nSlice';

export const i18nMiddleware: Middleware = (store) => (next) => (action) => {
  const result = next(action);

  if (action.type === 'i18n/setLanguage') {
    // Обновляем direction на HTML элементе
    const state = store.getState();
    document.documentElement.dir = state.i18n.direction;
    document.documentElement.lang = state.i18n.language;

    // Можно также добавить перезагрузку переводов
    console.log(`Language changed to: ${state.i18n.language}`);
  }

  return result;
};