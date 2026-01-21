// components/Auth/ThemeToggleAuth.tsx (обновленный)
import React from "react";
import { useAppDispatch, useAppSelector } from "../../store/hooks";
import { toggleTheme } from "../../store/slices/themeSlice";
import { useTranslation } from "../../hooks/theme/useTranslation.tsx"; // Добавьте
import styles from "./AuthScreen.module.css";

const ThemeToggleAuth: React.FC = () => {
  const dispatch = useAppDispatch();
  const { mode, isDark } = useAppSelector((state) => state.theme);
  const { t } = useTranslation(); // Добавьте этот хук

  const handleToggle = () => {
    dispatch(toggleTheme());
  };

  const getTitle = () => {
    if (mode === "system") {
      return isDark ? t("theme.systemDark") : t("theme.systemLight");
    }
    return isDark ? t("theme.toggleLight") : t("theme.toggleDark");
  };

  const getAriaLabel = () => {
    if (mode === "system") {
      return isDark ? t("theme.toggleLight") : t("theme.toggleDark");
    }
    return isDark ? t("theme.toggleLight") : t("theme.toggleDark");
  };

  return (
    <button
      className={styles.themeToggleAuth}
      onClick={handleToggle}
      aria-label={getAriaLabel()}
      title={getTitle()}
    >
      <div className={styles.toggleTrack}>
        <div className={`${styles.toggleThumb} ${isDark ? styles.dark : styles.light}`}>
          {isDark ? "🌙" : "☀️"}
        </div>
      </div>
      {mode === "system" && (
        <span className={styles.systemBadge}>Sys</span>
      )}
    </button>
  );
};

export default ThemeToggleAuth;