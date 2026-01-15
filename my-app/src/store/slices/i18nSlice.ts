// src/store/slices/i18nSlice.ts
import { createSlice } from '@reduxjs/toolkit';
import type {PayloadAction} from "@reduxjs/toolkit";
import type { Language, I18nState } from '../../locales/types';
import { getInitialLanguage, getDirectionForLanguage } from '../../locales/i18n';

const initialState: I18nState = {
  language: getInitialLanguage(),
  direction: getDirectionForLanguage(getInitialLanguage()),
  isRTL: getDirectionForLanguage(getInitialLanguage()) === 'rtl',
};

const i18nSlice = createSlice({
  name: 'i18n',
  initialState,
  reducers: {
    setLanguage: (state, action: PayloadAction<Language>) => {
      state.language = action.payload;
      state.direction = getDirectionForLanguage(action.payload);
      state.isRTL = state.direction === 'rtl';

      // Сохраняем в localStorage
      localStorage.setItem('presentation-language', action.payload);

      // Применяем direction к HTML
      document.documentElement.dir = state.direction;
      document.documentElement.lang = action.payload;
    },

    initializeLanguage: (state) => {
      // Инициализация при загрузке приложения
      document.documentElement.dir = state.direction;
      document.documentElement.lang = state.language;
    },
  },
});

export const { setLanguage, initializeLanguage } = i18nSlice.actions;
export default i18nSlice.reducer;