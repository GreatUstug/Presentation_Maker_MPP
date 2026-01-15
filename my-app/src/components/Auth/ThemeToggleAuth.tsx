// components/Auth/ThemeToggleAuth.tsx
import React from 'react';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import { toggleTheme } from '../../store/slices/themeSlice';
import styles from './AuthScreen.module.css';

const ThemeToggleAuth: React.FC = () => {
  const dispatch = useAppDispatch();
  const { mode, isDark } = useAppSelector((state) => state.theme);

  const handleToggle = () => {
    dispatch(toggleTheme());
  };

  return (
    <button
      className={styles.themeToggleAuth}
      onClick={handleToggle}
      aria-label={isDark ? 'Переключить на светлую тему' : 'Переключить на темную тему'}
      title={isDark ? 'Темная тема' : 'Светлая тема'}
    >
      <div className={styles.toggleTrack}>
        <div className={`${styles.toggleThumb} ${isDark ? styles.dark : styles.light}`}>
          {isDark ? '🌙' : '☀️'}
        </div>
      </div>
      {mode === 'system' && (
        <span className={styles.systemBadge}>Sys</span>
      )}
    </button>
  );
};

export default ThemeToggleAuth;