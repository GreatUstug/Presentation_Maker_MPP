// components/ThemeToggle/ThemeToggle.tsx (создайте новую папку в корне components)
import React from 'react';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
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
  const dispatch = useAppDispatch();
  const { mode, isDark } = useAppSelector((state) => state.theme);

  const handleToggle = () => {
    dispatch(toggleTheme());
  };

  const getTitle = () => {
    if (mode === 'system') {
      return isDark ? 'Системная темная тема' : 'Системная светлая тема';
    }
    return isDark ? 'Переключить на светлую тему' : 'Переключить на темную тему';
  };

  const getAriaLabel = () => {
    if (mode === 'system') {
      return isDark ? 'Переключить с системной темной темы на светлую' : 'Переключить с системной светлой темы на темную';
    }
    return isDark ? 'Переключить на светлую тему' : 'Переключить на темную тему';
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