import { createContext, useContext, useEffect, useState } from "react";

// Site languages. Hebrew is the default. Arabic and Russian were added later:
// any text that has no Arabic/Russian version yet falls back to English
// (see withLocaleFallback below and the `pick` helper).
export const LOCALES = [
  { code: "he", label: "עברית", dir: "rtl", intl: "he-IL" },
  { code: "en", label: "English", dir: "ltr", intl: "en-GB" },
  // Latin digits: Arabic speakers in Israel read prices/dates in 0-9.
  { code: "ar", label: "العربية", dir: "rtl", intl: "ar-u-nu-latn" },
  { code: "ru", label: "Русский", dir: "ltr", intl: "ru-RU" },
];

const LOCALE_CODES = LOCALES.map((l) => l.code);
const STORAGE_KEY = "spa-rish/locale";

export const isRtlLocale = (locale) => LOCALES.find((l) => l.code === locale)?.dir === "rtl";

// BCP-47 tag for Intl / toLocaleDateString.
export const intlLocale = (locale) => LOCALES.find((l) => l.code === locale)?.intl || "en-GB";

// Pick the entry for `locale` from a { he, en, ar, ru } object, falling back
// to English, then Hebrew.
export const pick = (dict, locale) => {
  if (!dict) return dict;
  return dict[locale] ?? dict.en ?? dict.he;
};

const readStoredLocale = () => {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    return LOCALE_CODES.includes(stored) ? stored : "he";
  } catch {
    return "he";
  }
};

const LocaleContext = createContext(null);

export function LocaleProvider({ children }) {
  const [locale, setLocaleState] = useState(readStoredLocale);

  useEffect(() => {
    document.documentElement.lang = locale;
    document.documentElement.dir = isRtlLocale(locale) ? "rtl" : "ltr";
  }, [locale]);

  const setLocale = (next) => {
    if (!LOCALE_CODES.includes(next)) return;
    setLocaleState(next);
    try {
      localStorage.setItem(STORAGE_KEY, next);
    } catch {
      /* ignore */
    }
  };

  return <LocaleContext.Provider value={{ locale, setLocale }}>{children}</LocaleContext.Provider>;
}

export function useLocale() {
  const context = useContext(LocaleContext);
  if (!context) {
    throw new Error("useLocale must be used within a LocaleProvider");
  }
  return context;
}
