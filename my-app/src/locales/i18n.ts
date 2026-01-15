// src/locales/i18n.ts
import type { Language, I18nState, Translations } from './types';
import { resources } from './translations';

export type UseTranslationReturn = {
  t: (key: string, params?: Record<string, string>) => string;
  changeLanguage: (lang: Language) => void;
  currentLanguage: Language;
  direction: 'ltr' | 'rtl';
  isRTL: boolean;
  languages: Array<{ code: Language; name: string; flag: string }>;
};

const interpolate = (text: string, params?: Record<string, string>): string => {
  if (!params) return text;
  return Object.keys(params).reduce((result, key) => {
    return result.replace(new RegExp(`{{${key}}}`, 'g'), params[key]);
  }, text);
};

export const getInitialLanguage = (): Language => {
  const savedLang = localStorage.getItem('presentation-language') as Language;
  if (savedLang && ['ru', 'en', 'kk', 'de', 'fr', 'es', 'be', 'zh'].includes(savedLang)) {
    return savedLang;
  }

  const browserLang = navigator.language.split('-')[0];
  const supportedLangs: Record<string, Language> = {
    'ru': 'ru', 'en': 'en', 'kk': 'kk', 'de': 'de',
    'fr': 'fr', 'es': 'es', 'be': 'be', 'zh': 'zh'
  };

  if (browserLang in supportedLangs) {
    return supportedLangs[browserLang];
  }

  return 'ru';
};

export const getDirectionForLanguage = (language: Language): 'ltr' | 'rtl' => {
  return 'ltr'; // Все ваши языки LTR
};

export const getFlagForLanguage = (language: Language): string => {
  const flags: Record<Language, string> = {
    ru: '🇷🇺',
    en: '🇺🇸',
    kk: '🇰🇿',
    de: '🇩🇪',
    fr: '🇫🇷',
    es: '🇪🇸',
    be: '🇧🇾',
    zh: '🇨🇳'
  };
  return flags[language] || '🏳️';
};

export const getLanguageName = (language: Language): string => {
  const names: Record<Language, string> = {
    ru: 'Русский',
    en: 'English',
    kk: 'Қазақша',
    de: 'Deutsch',
    fr: 'Français',
    es: 'Español',
    be: 'Беларуская',
    zh: '中文'
  };
  return names[language] || language.toUpperCase();
};