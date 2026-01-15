// components/Header/Header.tsx
import React from 'react';
import { useTranslation } from '../../hooks/useTranslation';
import styles from './Header.module.css';
import ThemeToggle from '../ThemeToggle/ThemeToggle';
import LanguageSelector from '../LanguageSelector/LanguageSelector';

type HeaderProps = {
  title: string;
  onTitleChange: (newTitle: string) => void;
  user: any;
  onLogout: () => void;
  loading: boolean;
  isSaving?: boolean;
};

function Header({ title, onTitleChange, user, onLogout, loading, isSaving }: HeaderProps) {
  const { t } = useTranslation();

  const handleTitleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    onTitleChange(e.target.value);
  };

  return (
    <header className={styles.header}>
      <div className={styles.headerContent}>
        <div className={styles.titleSection}>
          <div className={styles.editContainer}>
            <input
              type="text"
              value={title}
              onChange={handleTitleChange}
              className={styles.titleInput}
              placeholder={t('header.titlePlaceholder')}
            />
            {isSaving && (
              <span className={styles.savingIndicator}>
                <span className={styles.savingDot}></span>
                {t('app.saving')}
              </span>
            )}
          </div>
        </div>

        <div className={styles.userSection}>
          <div className={styles.languageSelectorContainer}>
            <LanguageSelector variant="compact" />
          </div>

          <div className={styles.themeToggleContainer}>
            <ThemeToggle />
          </div>

          {loading ? (
            <div>{t('app.loading')}</div>
          ) : user ? (
            <div className={styles.userInfo}>
              <span className={styles.userName}>
                {t('header.hello', { name: user.name })}
              </span>
              <button
                onClick={onLogout}
                className={styles.logoutButton}
                disabled={isSaving}
              >
                {isSaving ? t('header.logoutProcessing') : t('header.logout')}
              </button>
            </div>
          ) : (
            <div className={styles.userInfo}>
              <span className={styles.userName}>{t('header.guest')}</span>
              <button className={styles.loginButton}>
                {t('header.login')}
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}

export default Header;