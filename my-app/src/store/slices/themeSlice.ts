import { createSlice } from '@reduxjs/toolkit';
import type { PayloadAction } from '@reduxjs/toolkit';

export type ThemeMode = 'light' | 'dark' | 'system';

interface ThemeState {
  mode: ThemeMode;
  isDark: boolean;
}

const getInitialTheme = (): ThemeMode => {
  const savedTheme = localStorage.getItem('presentation-theme');
  if (savedTheme === 'light' || savedTheme === 'dark' || savedTheme === 'system') {
    return savedTheme;
  }

  // Проверяем системные настройки
  if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
    return 'dark';
  }
  return 'light';
};

const initialState: ThemeState = {
  mode: getInitialTheme(),
  isDark: getInitialTheme() === 'dark' ||
    (getInitialTheme() === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches),
};

const themeSlice = createSlice({
  name: 'theme',
  initialState,
  reducers: {
    setTheme: (state, action: PayloadAction<ThemeMode>) => {
      state.mode = action.payload;

      if (action.payload === 'system') {
        state.isDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
      } else {
        state.isDark = action.payload === 'dark';
      }

      localStorage.setItem('presentation-theme', action.payload);
    },
    toggleTheme: (state) => {
      const newMode: ThemeMode = state.mode === 'light' ? 'dark' : 'light';
      state.mode = newMode;
      state.isDark = newMode === 'dark';
      localStorage.setItem('presentation-theme', newMode);
    },
    updateSystemTheme: (state) => {
      if (state.mode === 'system') {
        state.isDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
      }
    },
  },
});

export const { setTheme, toggleTheme, updateSystemTheme } = themeSlice.actions;
export default themeSlice.reducer;