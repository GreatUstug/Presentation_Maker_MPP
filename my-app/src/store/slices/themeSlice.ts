// store/slices/themeSlice.ts
import type { PayloadAction } from "@reduxjs/toolkit";
import { createSlice } from "@reduxjs/toolkit";

export type ThemeMode = "light" | "dark" | "system";

interface ThemeState {
  mode: ThemeMode;
  isDark: boolean;
}

// Функция применения темы к DOM
const applyThemeToDOM = (isDark: boolean) => {
  if (isDark) {
    document.documentElement.setAttribute('data-theme', 'dark');
  } else {
    document.documentElement.setAttribute('data-theme', 'light');
  }
};

// Получение начальной темы с применением к DOM
const getInitialTheme = (): ThemeMode => {
  const savedTheme = localStorage.getItem("presentation-theme");
  if (savedTheme === "light" || savedTheme === "dark" || savedTheme === "system") {
    return savedTheme;
  }

  // Проверяем системные настройки
  if (window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches) {
    return "dark";
  }
  return "light";
};

const initialMode = getInitialTheme();
const initialIsDark = initialMode === "dark" ||
  (initialMode === "system" && window.matchMedia("(prefers-color-scheme: dark)").matches);

// Применяем тему при инициализации
if (typeof window !== 'undefined') {
  applyThemeToDOM(initialIsDark);
}

const initialState: ThemeState = {
  mode: initialMode,
  isDark: initialIsDark
};

const themeSlice = createSlice({
  name: "theme",
  initialState,
  reducers: {
    setTheme: (state, action: PayloadAction<ThemeMode>) => {
      state.mode = action.payload;

      if (action.payload === "system") {
        state.isDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
      } else {
        state.isDark = action.payload === "dark";
      }

      // Применяем тему к DOM
      applyThemeToDOM(state.isDark);

      localStorage.setItem("presentation-theme", action.payload);
    },
    toggleTheme: (state) => {
      const newMode: ThemeMode = state.mode === "light" ? "dark" : "light";
      state.mode = newMode;
      state.isDark = newMode === "dark";

      // Применяем тему к DOM
      applyThemeToDOM(state.isDark);

      localStorage.setItem("presentation-theme", newMode);
    },
    updateSystemTheme: (state) => {
      if (state.mode === "system") {
        state.isDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
        // Применяем тему к DOM
        applyThemeToDOM(state.isDark);
      }
    }
  }
});

export const { setTheme, toggleTheme, updateSystemTheme } = themeSlice.actions;
export default themeSlice.reducer;