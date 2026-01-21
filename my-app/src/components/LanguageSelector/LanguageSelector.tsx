import React, { useState, useRef, useEffect } from 'react';
import { useTranslation } from '../../hooks/theme/useTranslation.tsx';
import styles from './LanguageSelector.module.css';

interface LanguageSelectorProps {
  variant?: 'full' | 'compact' | 'icon-only';
  position?: 'absolute' | 'relative' | 'fixed';
}

const LanguageSelector: React.FC<LanguageSelectorProps> = ({
                                                             variant = 'full',
                                                             position = 'relative'
                                                           }) => {
  const { t, changeLanguage, currentLanguage, languages } = useTranslation();
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const currentLang = languages.find(lang => lang.code === currentLanguage);

  const handleLanguageChange = (langCode: string) => {
    changeLanguage(langCode as any);
    setIsOpen(false);
  };

  const handleClickOutside = (event: MouseEvent) => {
    if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
      setIsOpen(false);
    }
  };

  useEffect(() => {
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  return (
    <div
      className={`${styles.languageSelector} ${styles[variant]}`}
      style={{ position: position as any }}
      ref={dropdownRef}
    >
      <button
        className={styles.selectorButton}
        onClick={() => setIsOpen(!isOpen)}
        aria-label={t('language.change')}
        title={t('language.change')}
      >
        {variant === 'icon-only' ? (
          <span className={styles.flagIcon}>{currentLang?.flag}</span>
        ) : variant === 'compact' ? (
          <>
            <span className={styles.flagIcon}>{currentLang?.flag}</span>
            <span className={styles.languageName} style={{ fontSize: '12px' }}>
              {currentLang?.code.toUpperCase()}
            </span>
          </>
        ) : (
          <>
            <span className={styles.flagIcon}>{currentLang?.flag}</span>
            <span className={styles.languageName}>{currentLang?.name}</span>
          </>
        )}
        <span className={`${styles.arrow} ${isOpen ? styles.open : ''}`}>▼</span>
      </button>

      {isOpen && (
        <div className={styles.dropdown}>
          {languages.map((lang) => (
            <button
              key={lang.code}
              className={`${styles.dropdownItem} ${
                lang.code === currentLanguage ? styles.active : ''
              }`}
              onClick={() => handleLanguageChange(lang.code)}
            >
              <span className={styles.flagIcon}>{lang.flag}</span>
              <span className={styles.languageName}>{lang.name}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

export default LanguageSelector;