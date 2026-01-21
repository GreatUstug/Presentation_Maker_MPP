// src/locales/types.ts
export type Language = "ru" | "en" | "kk" | "de" | "fr" | "es" | "be" | "zh";

export interface Translations {
  [key: string]: string;
}

// Можно оставить для обратной совместимости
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
  direction: "ltr" | "rtl";
  isRTL: boolean;
}

// Экспорт для удобного использования отдельных языков
export { ru } from "./translations/ru";
export { en } from "./translations/en";
export { kk } from "./translations/kk";
export { de } from "./translations/de";
export { fr } from "./translations/fr";
export { es } from "./translations/es";
export { be } from "./translations/be";
export { zh } from "./translations/zh";