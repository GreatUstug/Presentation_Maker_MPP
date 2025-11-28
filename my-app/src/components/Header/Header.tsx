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
            <>
              <span className={styles.userName}>{user.name}</span>
              <button
                onClick={onLogout}
                className={styles.logoutButton}
              >
                Выйти
              </button>
            </>
          ) : (
            <div>Не авторизован</div>
          )}
        </div>
      </div>
    </header>
  );
}

export default Header;