// components/Header/Header.tsx
import React from 'react';
import styles from './Header.module.css';

type HeaderProps = {
  title: string;
  onTitleChange: (newTitle: string) => void;
  user: any;
  onLogout: () => void;
  loading: boolean;
  isSaving?: boolean;
};

function Header({ title, onTitleChange, user, onLogout, loading, isSaving }: HeaderProps) {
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
              placeholder="Название презентации"
            />
            {isSaving && (
              <span className={styles.savingIndicator}>
                <span className={styles.savingDot}></span>
                Сохранение...
              </span>
            )}
          </div>
        </div>

        <div className={styles.userSection}>
          {loading ? (
            <div>Загрузка...</div>
          ) : user ? (
            <div className={styles.userInfo}>
              <span className={styles.userName}>Привет, {user.name}!</span>
              <button
                onClick={onLogout}
                className={styles.logoutButton}
                disabled={isSaving}
              >
                {isSaving ? 'Выход...' : 'Выйти'}
              </button>
            </div>
          ) : (
            // Добавим fallback на случай, если user не определен
            <div className={styles.userInfo}>
              <span className={styles.userName}>Гость</span>
              <button className={styles.loginButton}>
                Войти
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}

export default Header;