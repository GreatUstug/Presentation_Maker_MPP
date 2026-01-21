// hooks/useTheme.tsx
import { useCallback, useEffect } from "react";
import { useAppDispatch, useAppSelector } from "../../store/hooks";
import { setTheme, toggleTheme, updateSystemTheme } from "../../store/slices/themeSlice";

export function useTheme() {
  const dispatch = useAppDispatch();
  const { mode, isDark } = useAppSelector((state) => state.theme);

  // Эффект для слежения за системной темой в режиме "system"
  useEffect(() => {
    if (mode !== "system") return;

    const mediaQuery = window.matchMedia("(prefers-color-scheme: dark)");

    const handleChange = (e: MediaQueryListEvent) => {
      dispatch(updateSystemTheme());
    };

    mediaQuery.addEventListener("change", handleChange);

    return () => {
      mediaQuery.removeEventListener("change", handleChange);
    };
  }, [mode, dispatch]);

  const handleSetTheme = useCallback((themeMode: "light" | "dark" | "system") => {
    dispatch(setTheme(themeMode));
  }, [dispatch]);

  const handleToggleTheme = useCallback(() => {
    dispatch(toggleTheme());
  }, [dispatch]);

  return {
    mode,
    isDark,
    setTheme: handleSetTheme,
    toggleTheme: handleToggleTheme
  };
}