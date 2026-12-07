import en from "./en";
import bn from "./bn";
import ar from "./ar";

export const DEFAULT_LANG = "bn";

export const SUPPORTED_LANGUAGES = [
  { code: "en", label: "EN", nativeName: "English", dir: "ltr", locale: "en-US" },
  { code: "bn", label: "বাংলা", nativeName: "বাংলা", dir: "ltr", locale: "bn-BD" },
  { code: "ar", label: "العربية", nativeName: "العربية", dir: "rtl", locale: "ar-SA" },
];

export const translations = {
  en,
  bn,
  ar,
};

export function isValidLang(code) {
  return code === "en" || code === "bn" || code === "ar";
}

export function getNestedValue(obj, path) {
  if (!obj || !path) return undefined;
  const parts = String(path).split(".");
  let current = obj;
  for (const part of parts) {
    if (current && typeof current === "object" && Object.prototype.hasOwnProperty.call(current, part)) {
      current = current[part];
    } else {
      return undefined;
    }
  }
  return current;
}
