// hooks/useTheme.ts
import { useCallback } from "react";
import { useAppDispatch, useAppSelector } from "../../store/hooks.ts";
import { setTheme, toggleTheme } from "../../store/slices/themeSlice.ts";

export function useTheme() {
  const dispatch = useAppDispatch();
  const { mode, isDark } = useAppSelector((state) => state.theme);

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