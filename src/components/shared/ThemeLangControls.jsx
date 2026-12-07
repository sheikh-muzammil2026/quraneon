"use client";

import { Sun, Moon, Globe } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import { useTheme } from "@/context/ThemeContext";

export default function ThemeLangControls({
  compact = false,
  showGlobeIcon = false,
  className = "",
}) {
  const { lang, setLang, supportedLanguages, t } = useLanguage();
  const { isDark, toggleTheme } = useTheme();

  return (
    <div className={`inline-flex items-center gap-1.5 sm:gap-2 ${className}`}>
      {/* 3-Language Switcher Pill (EN | বাংলা | العربية) */}
      <div
        role="group"
        aria-label={t("common.selectLanguage")}
        className={`inline-flex items-center rounded-full border border-[#90CAF9]/80 dark:border-[#90CAF9]/30 bg-[#E3F2FD]/85 dark:bg-[#132544] p-0.5 shadow-2xs ${
          compact ? "text-[10px]" : "text-[11px]"
        }`}
      >
        {showGlobeIcon && (
          <Globe className="w-3.5 h-3.5 text-[#2196F3] dark:text-[#64B5F6] mx-1.5 hidden sm:block shrink-0" />
        )}
        {supportedLanguages.map((item) => {
          const active = lang === item.code;
          return (
            <button
              key={item.code}
              type="button"
              onClick={() => setLang(item.code)}
              aria-pressed={active}
              title={item.nativeName}
              className={`rounded-full font-extrabold transition-all duration-150 cursor-pointer whitespace-nowrap ${
                compact ? "px-2 py-1" : "px-2.5 py-1"
              } ${
                active
                  ? "bg-[#0D47A1] dark:bg-[#2196F3] text-white shadow-xs"
                  : "text-[#0D47A1]/80 dark:text-slate-300 hover:text-[#0D47A1] dark:hover:text-white hover:bg-white/60 dark:hover:bg-white/10"
              }`}
            >
              {item.label}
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
          compact ? "w-8 h-8" : "w-9 h-9"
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
