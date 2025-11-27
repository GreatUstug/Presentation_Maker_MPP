import React, { useState, useRef, useEffect } from 'react';
import styles from './Header.module.css';

interface User {
  id: string;
  email: string;
  name: string;
}

interface HeaderProps {
  title: string;
  onTitleChange: (newTitle: string) => void;
  user?: User | null;
  onLogout: () => void;
  loading?: boolean;
}

const Header: React.FC<HeaderProps> = ({ title, onTitleChange, user, onLogout, loading = false }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [tempTitle, setTempTitle] = useState(title);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setTempTitle(title);
  }, [title]);

  useEffect(() => {
    if (isEditing && inputRef.current) {
      inputRef.current.focus();
      inputRef.current.select();
    }
  }, [isEditing]);

  const handleTitleClick = () => {
    setIsEditing(true);
    setTempTitle(title);
  };

  const handleTitleSave = () => {
    if (tempTitle.trim()) {
      onTitleChange(tempTitle.trim());
    } else {
      onTitleChange('Новая презентация');
    }
    setIsEditing(false);
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleTitleSave();
    } else if (e.key === 'Escape') {
      setTempTitle(title);
      setIsEditing(false);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setTempTitle(e.target.value);
  };

  const handleInputBlur = () => {
    setTimeout(() => {
      handleTitleSave();
    }, 100);
  };

  const displayTitle = title || 'Новая презентация';

  return (
    <header className={styles.header}>
      <div className={styles.headerContent}>

        {/* Заголовок презентации */}
        <div className={styles.titleSection}>
          {isEditing ? (
            <div className={styles.editContainer}>
              <input
                ref={inputRef}
                type="text"
                value={tempTitle}
                onChange={handleInputChange}
                onKeyDown={handleKeyPress}
                onBlur={handleInputBlur}
                className={styles.titleInput}
                placeholder="Введите название презентации..."
                maxLength={50}
              />
            </div>
          ) : (
            <div
              className={styles.titleDisplay}
              onClick={handleTitleClick}
              title="Кликните чтобы изменить название"
            >
              <h1 className={styles.title}>
                {displayTitle}
              </h1>
              <span className={styles.editHint}>✏️</span>
            </div>
          )}
        </div>

        {/* Кнопка выхода */}
        {user && (
          <div className={styles.userSection}>
            <span className={styles.userName}>
              {user.name}
            </span>
            <button
              onClick={onLogout}
              className={styles.logoutButton}
              title="Выйти из аккаунта"
              disabled={loading}
            >
              {loading ? 'Выход...' : 'Выйти'}
            </button>
          </div>
        )}
      </div>
    </header>
  );
};

export default Header;