import { useDispatch, useSelector } from "react-redux";
import type { AppDispatch, RootState } from "../../store";
import { setLanguage } from "../../store/slices/i18nSlice.ts";
import { resources } from "../../locales/translations.ts";
import type { Language } from "../../locales/types.ts";
import { getFlagForLanguage, getLanguageName } from "../../locales/i18n.ts";

// Вспомогательная функция для интерполяции
const interpolate = (text: string, params?: Record<string, string>): string => {
  if (!params) return text;

  return Object.keys(params).reduce((result, key) => {
    return result.replace(new RegExp(`{{${key}}}`, "g"), params[key]);
  }, text);
};

export const useTranslation = () => {
  const dispatch = useDispatch<AppDispatch>();
  const { language, direction, isRTL } = useSelector((state: RootState) => state.i18n);

  const t = (key: string, params?: Record<string, string>): string => {
    // Пытаемся получить перевод на текущем языке
    let translation = resources[language][key];

    // Если нет на текущем, пробуем русский
    if (!translation) {
      translation = resources.ru[key];
    }

    // Если нет и на русском, возвращаем ключ
    if (!translation) {
      console.warn(`Missing translation for key: "${key}" in language: ${language}`);
      return key;
    }

    return interpolate(translation, params);
  };

  const changeLanguage = (newLanguage: Language) => {
    dispatch(setLanguage(newLanguage));
  };

  // Все 8 языков
  const languages = [
    { code: "ru" as Language, name: getLanguageName("ru"), flag: getFlagForLanguage("ru") },
    { code: "en" as Language, name: getLanguageName("en"), flag: getFlagForLanguage("en") },
    { code: "kk" as Language, name: getLanguageName("kk"), flag: getFlagForLanguage("kk") },
    { code: "de" as Language, name: getLanguageName("de"), flag: getFlagForLanguage("de") },
    { code: "fr" as Language, name: getLanguageName("fr"), flag: getFlagForLanguage("fr") },
    { code: "es" as Language, name: getLanguageName("es"), flag: getFlagForLanguage("es") },
    { code: "be" as Language, name: getLanguageName("be"), flag: getFlagForLanguage("be") },
    { code: "zh" as Language, name: getLanguageName("zh"), flag: getFlagForLanguage("zh") }
  ];

  return {
    t,
    changeLanguage,
    currentLanguage: language,
    direction,
    isRTL,
    languages
  };
};