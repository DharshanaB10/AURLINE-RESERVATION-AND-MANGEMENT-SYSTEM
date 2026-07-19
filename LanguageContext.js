import { createContext, useContext, useMemo, useState } from "react";

import en from "../i18n/en";
import ta from "../i18n/ta";
import hi from "../i18n/hi";

const LANGUAGE_KEY = "skybook_language";
const CHOSEN_KEY = "skybook_language_chosen";

export const LANGUAGES = [
  { code: "en", label: "English", nativeLabel: "English" },
  { code: "ta", label: "Tamil", nativeLabel: "தமிழ்" },
  { code: "hi", label: "Hindi", nativeLabel: "हिंदी" },
];

const DICTIONARIES = { en, ta, hi };

const LanguageContext = createContext(null);

function getStoredLanguage() {
  const stored = localStorage.getItem(LANGUAGE_KEY);
  return stored && DICTIONARIES[stored] ? stored : "en";
}

// Resolves a dot-path like "nav.home" against a dictionary object.
function resolvePath(dict, path) {
  return path.split(".").reduce((acc, key) => (acc && acc[key] !== undefined ? acc[key] : undefined), dict);
}

export function LanguageProvider({ children }) {
  const [language, setLanguageState] = useState(getStoredLanguage);
  const [hasChosenLanguage, setHasChosenLanguage] = useState(
    () => localStorage.getItem(CHOSEN_KEY) === "true"
  );

  const setLanguage = (code) => {
    const safeCode = DICTIONARIES[code] ? code : "en";
    localStorage.setItem(LANGUAGE_KEY, safeCode);
    localStorage.setItem(CHOSEN_KEY, "true");
    setLanguageState(safeCode);
    setHasChosenLanguage(true);
  };

  const t = useMemo(() => {
    return (key, vars) => {
      const dict = DICTIONARIES[language] || DICTIONARIES.en;
      let value = resolvePath(dict, key);
      if (value === undefined) {
        // Fall back to English, then to the raw key so missing
        // translations never break the UI.
        value = resolvePath(DICTIONARIES.en, key) ?? key;
      }
      if (typeof value === "string" && vars) {
        return Object.keys(vars).reduce(
          (str, varKey) => str.replaceAll(`{${varKey}}`, vars[varKey]),
          value
        );
      }
      return value;
    };
  }, [language]);

  return (
    <LanguageContext.Provider
      value={{ language, setLanguage, t, languages: LANGUAGES, hasChosenLanguage }}
    >
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  return useContext(LanguageContext);
}
