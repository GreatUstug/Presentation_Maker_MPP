// components/ThemeToggle/ThemeToggle.tsx
import React from 'react';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import { useTranslation } from '../../hooks/theme/useTranslation.tsx'; // Добавить
import { toggleTheme } from '../../store/slices/themeSlice';
import styles from './ThemeToggle.module.css';

interface ThemeToggleProps {
  variant?: 'default' | 'compact' | 'icon-only';
  position?: 'absolute' | 'relative' | 'fixed';
}

const ThemeToggle: React.FC<ThemeToggleProps> = ({
                                                   variant = 'default',
                                                   position = 'relative'
                                                 }) => {
  const { t } = useTranslation(); // Добавить
  const dispatch = useAppDispatch();
  const { mode, isDark } = useAppSelector((state) => state.theme);

  const handleToggle = () => {
    dispatch(toggleTheme());
  };

  const getTitle = () => {
    if (mode === 'system') {
      return isDark ? t('theme.systemDark') : t('theme.systemLight');
    }
    return isDark ? t('theme.toggleLight') : t('theme.toggleDark');
  };

  const getAriaLabel = () => {
    if (mode === 'system') {
      return isDark ? t('theme.toggleLight') : t('theme.toggleDark');
    }
    return isDark ? t('theme.toggleLight') : t('theme.toggleDark');
  };

  return (
    <button
      className={`${styles.themeToggle} ${styles[variant]} ${styles[position]}`}
      onClick={handleToggle}
      aria-label={getAriaLabel()}
      title={getTitle()}
    >
      <div className={styles.toggleTrack}>
        <div className={`${styles.toggleThumb} ${isDark ? styles.dark : styles.light}`}>
          {variant !== 'icon-only' && (isDark ? '🌙' : '☀️')}
        </div>
      </div>
      {variant !== 'compact' && variant !== 'icon-only' && mode === 'system' && (
        <span className={styles.systemBadge}>Sys</span>
      )}
      {variant === 'icon-only' && (
        <span className={styles.iconOnlyLabel}>
          {isDark ? '🌙' : '☀️'}
        </span>
      )}
    </button>
  );
};

export default ThemeToggle;