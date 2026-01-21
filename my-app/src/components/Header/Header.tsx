// Header.tsx (упрощенная версия)
import React, { useState, useRef, useEffect } from 'react';
import { useTranslation } from '../../hooks/theme/useTranslation.tsx';
import styles from './Header.module.css';
import ThemeToggle from '../ThemeToggle/ThemeToggle';
import LanguageSelector from '../LanguageSelector/LanguageSelector';

type HeaderProps = {
  title: string;
  onTitleChange?: (newTitle: string) => void;
  user: any;
  onLogout: () => void;
  loading: boolean;
  isSaving?: boolean;
  isPresentationSelector?: boolean;
};

function Header({
                  title,
                  onTitleChange,
                  user,
                  onLogout,
                  loading,
                  isSaving,
                  isPresentationSelector = false
                }: HeaderProps) {
  const { t } = useTranslation();
  const [isEditingTitle, setIsEditingTitle] = useState(false);
  const titleInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isEditingTitle && titleInputRef.current) {
      titleInputRef.current.focus();
      titleInputRef.current.select();
    }
  }, [isEditingTitle]);

  const handleTitleClick = () => {
    if (!isPresentationSelector && onTitleChange) {
      setIsEditingTitle(true);
    }
  };

  const handleTitleBlur = () => {
    if (isEditingTitle) {
      setIsEditingTitle(false);
    }
  };

  const handleTitleKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      setIsEditingTitle(false);
      titleInputRef.current?.blur();
    } else if (e.key === 'Escape') {
      setIsEditingTitle(false);
    }
  };

  const handleTitleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (onTitleChange) {
      onTitleChange(e.target.value);
    }
  };

  return (
    <header className={styles.header}>
      <div className={styles.headerContent}>
        {/* Левая часть - заголовок/селектор */}
        <div className={styles.titleSection}>
          {isPresentationSelector ? (
            // На странице списка - просто заголовок
            <h1 style={{ margin: 0, color: 'var(--text-primary)' }}>
              {title}
            </h1>
          ) : (
            // В редакторе - поле для редактирования заголовка
            <input
              ref={titleInputRef}
              type="text"
              value={title}
              onChange={handleTitleChange}
              onClick={handleTitleClick}
              onBlur={handleTitleBlur}
              onKeyDown={handleTitleKeyPress}
              className={styles.titleInput}
              placeholder={t('header.titlePlaceholder')}
              readOnly={!isEditingTitle}
            />
          )}
        </div>

        {/* Правая часть - пользователь, кнопки */}
        <div className={styles.userSection}>
          {/* Индикатор сохранения */}
          {isSaving && (
            <div className={styles.savingIndicator}>
              <span className={styles.savingDot}></span>
              {t('app.saving')}
            </div>
          )}

          {/* Информация о пользователе */}
          <div className={styles.userInfo}>
            <span className={styles.userName}>
              {user?.name || t('header.guest')}
            </span>

            {/* Кнопка "К списку презентаций" если мы в редакторе */}
            {!isPresentationSelector && (
              <button
                onClick={() => window.location.href = '/presentations'}
                className={styles.loginButton}
                style={{ marginRight: '10px' }}
              >
                📁 {t('presentations.myPresentations')}
              </button>
            )}

            <button
              onClick={onLogout}
              disabled={loading}
              className={styles.logoutButton}
            >
              {loading ? t('header.logoutProcessing') : t('header.logout')}
            </button>
          </div>

          {/* Тема и язык */}
          <div className={styles.themeToggleContainer}>
            <ThemeToggle />
          </div>
          <div className={styles.languageSelectorContainer}>
            <LanguageSelector />
          </div>
        </div>
      </div>
    </header>
  );
}

export default Header;