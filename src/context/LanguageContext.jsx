"use client";

import { createContext, useContext, useCallback, useEffect, useMemo, useSyncExternalStore } from "react";
import { usePathname } from "next/navigation";
import {
  DEFAULT_LANG,
  SUPPORTED_LANGUAGES,
  translations,
  isValidLang,
  getNestedValue,
} from "@/locales";

export const LANG_STORAGE_KEY = "qn_lang";
const LANG_EVENT = "qn:lang-change";

const BN_DIGITS = ["০", "১", "২", "৩", "৪", "৫", "৬", "৭", "৮", "৯"];

const LanguageContext = createContext(null);

function readStoredLang() {
  if (typeof window === "undefined") return DEFAULT_LANG;
  try {
    const saved = window.localStorage.getItem(LANG_STORAGE_KEY);
    return isValidLang(saved) ? saved : DEFAULT_LANG;
  } catch {
    return DEFAULT_LANG;
  }
}

function subscribeLang(callback) {
  if (typeof window === "undefined") return () => {};
  const handler = () => callback();
  window.addEventListener(LANG_EVENT, handler);
  window.addEventListener("storage", handler);
  return () => {
    window.removeEventListener(LANG_EVENT, handler);
    window.removeEventListener("storage", handler);
  };
}

function interpolate(template, vars) {
  if (typeof template !== "string") return "";
  if (!vars || typeof vars !== "object") return template;
  return template.replace(/\{(\w+)\}/g, (match, token) => {
    if (Object.prototype.hasOwnProperty.call(vars, token) && vars[token] !== undefined && vars[token] !== null) {
      return String(vars[token]);
    }
    return match;
  });
}

function applyHtmlLangAttributes(langCode) {
  if (typeof document === "undefined") return;
  const html = document.documentElement;
  const dir = langCode === "ar" ? "rtl" : "ltr";
  html.lang = langCode;
  html.dir = dir;
  html.setAttribute("data-lang", langCode);
}

function resolveDocumentTitle(pathname, translate) {
  const brandName = translate("brand.name") || translate("brand.short") || "Quraneon";
  const subtitle = translate("brand.instituteSubtitle");
  const tagline = translate("brand.tagline");
  const cleanPath = String(pathname || "/").split("?")[0].replace(/\/$/, "") || "/";

  if (cleanPath.startsWith("/dashboard")) {
    return `${translate("common.appTitle") || "Dashboard"} | ${brandName}`;
  }
  if (cleanPath.startsWith("/courses")) {
    return `${translate("nav.courses") || "Courses"} | ${brandName}`;
  }
  if (cleanPath === "/about") {
    return `${translate("nav.about") || "About"} | ${brandName}`;
  }
  if (cleanPath === "/ebooks") {
    return `${translate("nav.ebooks") || "E-Books"} | ${brandName}`;
  }
  if (cleanPath === "/career") {
    return `${translate("nav.career") || "Career"} | ${brandName}`;
  }
  if (cleanPath === "/donation") {
    return `${translate("nav.donation") || "Donation"} | ${brandName}`;
  }
  if (cleanPath === "/contact") {
    return `${translate("nav.contact") || "Contact"} | ${brandName}`;
  }
  if (cleanPath === "/faq") {
    return `${translate("nav.faq") || "FAQ"} | ${brandName}`;
  }
  if (cleanPath === "/policies") {
    return `${translate("nav.policies") || "Policies"} | ${brandName}`;
  }
  if (cleanPath === "/privacy") {
    return `${translate("legal.privacyTitle") || "Privacy"} | ${brandName}`;
  }
  if (cleanPath === "/terms") {
    return `${translate("legal.termsTitle") || "Terms"} | ${brandName}`;
  }
  if (cleanPath === "/login") {
    return `${translate("nav.login") || "Login"} | ${brandName}`;
  }
  if (cleanPath.startsWith("/verify")) {
    return `${translate("verifyPortal.portalTitle") || "Verification"} | ${brandName}`;
  }

  const brandHeader = subtitle ? `${brandName} — ${subtitle}` : brandName;
  return tagline ? `${brandHeader} | ${tagline}` : brandHeader;
}

export function LanguageProvider({ children }) {
  const pathname = usePathname();
  const lang = useSyncExternalStore(subscribeLang, readStoredLang, () => DEFAULT_LANG);

  const langMeta = useMemo(
    () =>
      SUPPORTED_LANGUAGES.find((item) => item.code === lang) ||
      SUPPORTED_LANGUAGES.find((item) => item.code === DEFAULT_LANG) ||
      SUPPORTED_LANGUAGES[0],
    [lang]
  );

  const dir = langMeta.dir;
  const isRtl = dir === "rtl";
  const locale = langMeta.locale;

  useEffect(() => {
    applyHtmlLangAttributes(lang);
  }, [lang]);

  const setLang = useCallback((nextLang) => {
    const normalized = String(nextLang || "").toLowerCase().trim();
    if (!isValidLang(normalized)) return;
    try {
      window.localStorage.setItem(LANG_STORAGE_KEY, normalized);
    } catch {
      // Ignore storage errors
    }
    applyHtmlLangAttributes(normalized);
    if (typeof window !== "undefined") {
      window.dispatchEvent(new Event(LANG_EVENT));
    }
  }, []);

  /**
   * Translates a dot-path key (e.g. "nav.courses" or "dashboard.welcomeGreeting").
   * Second argument can be an interpolation object `{ name: "Ali" }` or a fallback string.
   * Third argument can be an explicit fallback string when interpolation vars are passed.
   */
  const t = useCallback(
    (key, varsOrFallback, explicitFallback) => {
      const vars =
        varsOrFallback && typeof varsOrFallback === "object" ? varsOrFallback : null;
      const fallback =
        typeof varsOrFallback === "string"
          ? varsOrFallback
          : typeof explicitFallback === "string"
          ? explicitFallback
          : "";

      const primary = getNestedValue(translations[lang], key);
      if (typeof primary === "string") return interpolate(primary, vars);

      const enFallback = getNestedValue(translations.en, key);
      if (typeof enFallback === "string") return interpolate(enFallback, vars);

      const bnFallback = getNestedValue(translations.bn, key);
      if (typeof bnFallback === "string") return interpolate(bnFallback, vars);

      if (fallback) return interpolate(fallback, vars);
      return "";
    },
    [lang]
  );

  useEffect(() => {
    if (typeof document === "undefined") return;
    document.title = resolveDocumentTitle(pathname, t);
  }, [lang, pathname, t]);

  const formatNumber = useCallback(
    (value, options = {}) => {
      if (value === undefined || value === null || value === "") return "";
      const { padTwo = false } = options;
      const raw =
        padTwo && Number.isFinite(Number(value)) && Number(value) >= 0 && Number(value) < 10
          ? `0${Number(value)}`
          : String(value);

      if (lang === "bn") {
        return raw.replace(/\d/g, (d) => BN_DIGITS[Number(d)]);
      }
      return raw;
    },
    [lang]
  );

  const formatDate = useCallback(
    (dateInput, options = { day: "numeric", month: "long", year: "numeric" }) => {
      if (!dateInput) return "—";
      try {
        const d = new Date(dateInput);
        if (Number.isNaN(d.getTime())) return String(dateInput);
        return d.toLocaleDateString(locale, options);
      } catch {
        return String(dateInput);
      }
    },
    [locale]
  );

  const formatCurrency = useCallback(
    (amount, currency = "BDT") => {
      const num = Number(amount || 0);
      const code = String(currency || "BDT").toUpperCase();
      if (code === "USD") {
        return `$${num.toLocaleString("en-US")}`;
      }
      if (code === "BDT") {
        const formatted = num.toLocaleString(lang === "bn" ? "bn-BD" : "en-US");
        return `৳${formatted}`;
      }
      return `${code} ${num.toLocaleString(lang === "bn" ? "bn-BD" : "en-US")}`;
    },
    [lang]
  );

  const value = useMemo(
    () => ({
      lang,
      setLang,
      t,
      dir,
      isRtl,
      locale,
      formatNumber,
      formatDate,
      formatCurrency,
      supportedLanguages: SUPPORTED_LANGUAGES,
    }),
    [lang, setLang, t, dir, isRtl, locale, formatNumber, formatDate, formatCurrency]
  );

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLanguage() {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    throw new Error("useLanguage must be used within a LanguageProvider");
  }
  return ctx;
}
