// middleware/themeMiddleware.ts
import type { Middleware } from "@reduxjs/toolkit";
import { updateSystemTheme } from "../slices/themeSlice";

export const themeMiddleware: Middleware = (store) => (next) => (action) => {
  const result = next(action);

  // После установки темы "system", подписываемся на изменения системной темы
  if (action.type === "theme/setTheme" && action.payload === "system") {
    const mediaQuery = window.matchMedia("(prefers-color-scheme: dark)");

    const handleChange = (e: MediaQueryListEvent) => {
      store.dispatch(updateSystemTheme());
    };

    mediaQuery.addEventListener("change", handleChange);
  }

  return result;
};