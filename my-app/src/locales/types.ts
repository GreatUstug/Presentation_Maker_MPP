export type Language = 'ru' | 'en' | 'kk' | 'de' | 'fr' | 'es' | 'be' | 'zh';

export interface Translations {
  [key: string]: string;
}

export interface LocaleResources {
  ru: Translations;
  en: Translations;
  kk: Translations;
  de: Translations;
  fr: Translations;
  es: Translations;
  be: Translations;
  zh: Translations;
}

export interface I18nState {
  language: Language;
  direction: 'ltr' | 'rtl';
  isRTL: boolean;
}