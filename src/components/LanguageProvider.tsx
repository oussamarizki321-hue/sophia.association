"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import { DEFAULT_LOCALE, Locale, isRtl, translations } from "@/lib/i18n";

interface LanguageContextValue {
  locale: Locale;
  setLocale: (lang: Locale) => void;
  rtl: boolean;
  t: (typeof translations)[Locale];
}

const LanguageContext = createContext<LanguageContextValue>({
  locale: DEFAULT_LOCALE,
  setLocale: () => {},
  rtl: false,
  t: translations[DEFAULT_LOCALE],
});

export function LanguageProvider({
  initialLocale = DEFAULT_LOCALE,
  children,
}: {
  initialLocale?: Locale;
  children: React.ReactNode;
}) {
  const [locale, setLocaleState] = useState<Locale>(initialLocale);

  useEffect(() => {
    const saved =
      typeof window !== "undefined"
        ? (localStorage.getItem("sofia_lang") as Locale | null)
        : null;
    if (saved && (saved === "en" || saved === "fr" || saved === "ar")) {
      setLocaleState(saved);
    }
  }, []);

  useEffect(() => {
    document.documentElement.lang = locale;
    document.documentElement.dir = isRtl(locale) ? "rtl" : "ltr";
  }, [locale]);

  const setLocale = (lang: Locale) => {
    setLocaleState(lang);
    if (typeof window !== "undefined") {
      localStorage.setItem("sofia_lang", lang);
      document.cookie = `sofia_lang=${lang}; path=/; max-age=31536000; SameSite=Lax`;
    }
  };

  return (
    <LanguageContext.Provider
      value={{
        locale,
        setLocale,
        rtl: isRtl(locale),
        t: translations[locale],
      }}
    >
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  return useContext(LanguageContext);
}
