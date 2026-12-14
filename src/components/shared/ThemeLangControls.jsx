"use client";

import { Sun, Moon, Globe } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import { useTheme } from "@/context/ThemeContext";

const SHORT_LABELS = {
  en: "EN",
  bn: "বাং",
  ar: "عربي",
};

export default function ThemeLangControls({
  compact = false,
  showGlobeIcon = true,
  className = "",
}) {
  const { lang, setLang, supportedLanguages, t } = useLanguage();
  const { isDark, toggleTheme } = useTheme();

  return (
    <div className={`inline-flex items-center gap-1.5 sm:gap-2 shrink-0 ${className}`}>
      {/* Immediate 3-Language Switcher Buttons (EN / বাং / عربي) */}
      <div
        role="group"
        aria-label={t("common.selectLanguage")}
        className={`inline-flex items-center rounded-full border border-[#90CAF9]/80 dark:border-[#90CAF9]/30 bg-[#E3F2FD]/85 dark:bg-[#132544] p-0.5 shadow-2xs shrink-0 ${
          compact ? "gap-0.5" : "gap-0.5 sm:gap-1"
        }`}
      >
        {showGlobeIcon && (
          <Globe
            aria-hidden="true"
            className="hidden sm:block w-3.5 h-3.5 text-[#2196F3] dark:text-[#64B5F6] ms-1.5 me-0.5 shrink-0"
          />
        )}
        {supportedLanguages.map((item) => {
          const active = lang === item.code;
          const shortLabel = SHORT_LABELS[item.code] || item.label;
          return (
            <button
              key={item.code}
              type="button"
              onClick={() => setLang(item.code)}
              aria-pressed={active}
              aria-label={item.nativeName || item.label}
              title={item.nativeName || item.label}
              className={`rounded-full font-extrabold transition-all duration-150 cursor-pointer whitespace-nowrap leading-none ${
                compact
                  ? "px-2 py-1 text-[10px] sm:text-[11px]"
                  : "px-2.5 py-1.5 text-[11px] sm:text-xs"
              } ${
                active
                  ? "bg-[#0D47A1] dark:bg-[#2196F3] text-white shadow-xs"
                  : "text-[#0D47A1] dark:text-slate-200 hover:bg-[#90CAF9]/35 dark:hover:bg-[#1E3A5F]"
              }`}
            >
              {shortLabel}
            </button>
          );
        })}
      </div>

      {/* Smooth Light / Dark Mode Toggle Button */}
      <button
        type="button"
        onClick={toggleTheme}
        title={isDark ? t("common.lightMode") : t("common.darkMode")}
        aria-label={t("common.switchTheme")}
        className={`inline-flex items-center justify-center rounded-xl border border-[#90CAF9]/80 dark:border-[#90CAF9]/30 bg-[#E3F2FD]/85 dark:bg-[#132544] text-[#0D47A1] dark:text-amber-300 hover:bg-[#90CAF9]/40 dark:hover:bg-[#1E3A5F] transition-all duration-150 cursor-pointer shrink-0 ${
          compact ? "w-7 h-7 sm:w-8 sm:h-8" : "w-9 h-9"
        }`}
      >
        {isDark ? (
          <Sun className="w-4 h-4 transition-transform duration-200 rotate-0" />
        ) : (
          <Moon className="w-4 h-4 transition-transform duration-200 rotate-0" />
        )}
      </button>
    </div>
  );
}
