"use client";

import { useState, useRef, useEffect } from "react";
import { Sun, Moon, Globe, ChevronDown, Check } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import { useTheme } from "@/context/ThemeContext";

export default function ThemeLangControls({
  compact = false,
  showGlobeIcon = true,
  dropUp = false,
  className = "",
}) {
  const { lang, setLang, supportedLanguages, t } = useLanguage();
  const { isDark, toggleTheme } = useTheme();
  const [open, setOpen] = useState(false);
  const [alignStart, setAlignStart] = useState(false);
  const dropdownRef = useRef(null);

  const currentLang =
    supportedLanguages.find((item) => item.code === lang) ||
    supportedLanguages[0];

  const handleToggleDropdown = () => {
    setOpen((prev) => {
      const next = !prev;
      if (next && dropdownRef.current && typeof window !== "undefined") {
        const rect = dropdownRef.current.getBoundingClientRect();
        const isRtl =
          document.documentElement.getAttribute("dir") === "rtl" ||
          getComputedStyle(dropdownRef.current).direction === "rtl";
        const estimatedWidth = Math.min(176, window.innerWidth - 32);
        const minEdgeSpace = estimatedWidth + 8;
        const wouldClipEnd = isRtl
          ? window.innerWidth - rect.left < minEdgeSpace
          : rect.right < minEdgeSpace;
        setAlignStart(wouldClipEnd);
      }
      return next;
    });
  };

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    const handleEscape = (e) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("pointerdown", handleClickOutside);
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("pointerdown", handleClickOutside);
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);

  return (
    <div className={`inline-flex items-center gap-1 sm:gap-2 shrink-0 ${className}`}>
      {/* Language Switcher Dropdown */}
      <div className="relative" ref={dropdownRef}>
        <button
          type="button"
          onClick={handleToggleDropdown}
          aria-haspopup="listbox"
          aria-expanded={open}
          aria-label={t("common.selectLanguage")}
          title={currentLang?.nativeName}
          className={`inline-flex items-center gap-1 sm:gap-1.5 rounded-full border border-[#90CAF9]/80 dark:border-[#90CAF9]/30 bg-[#E3F2FD]/85 dark:bg-[#132544] text-[#0D47A1] dark:text-slate-100 hover:bg-[#90CAF9]/30 dark:hover:bg-[#1E3A5F] font-extrabold shadow-2xs transition-all duration-150 cursor-pointer whitespace-nowrap ${
            compact ? "px-2 sm:px-2.5 py-1 text-[10px] sm:text-[11px]" : "px-3 py-1.5 text-xs"
          }`}
        >
          {showGlobeIcon && (
            <Globe className="w-3.5 h-3.5 text-[#2196F3] dark:text-[#64B5F6] shrink-0" />
          )}
          <span>{currentLang?.label}</span>
          <ChevronDown
            className={`w-3 h-3 text-[#0D47A1]/70 dark:text-[#90CAF9] shrink-0 transition-transform duration-150 ${
              open ? "rotate-180" : ""
            }`}
          />
        </button>

        {open && (
          <div
            role="listbox"
            aria-label={t("common.selectLanguage")}
            className={`absolute ${
              alignStart ? "start-0" : "end-0"
            } w-[min(11rem,calc(100vw-2rem))] min-w-[130px] max-w-[calc(100vw-1.5rem)] rounded-xl border border-[#90CAF9]/80 dark:border-[#90CAF9]/30 bg-white dark:bg-[#0B1730] shadow-lg py-1 z-50 ${
              dropUp ? "bottom-full mb-1.5" : "top-full mt-1.5"
            }`}
          >
            {supportedLanguages.map((item) => {
              const active = lang === item.code;
              return (
                <button
                  key={item.code}
                  type="button"
                  role="option"
                  aria-selected={active}
                  onClick={() => {
                    setLang(item.code);
                    setOpen(false);
                  }}
                  className={`w-full min-h-[40px] sm:min-h-[34px] px-3 py-2 sm:py-1.5 text-start text-xs flex items-center justify-between gap-2 transition-colors duration-150 cursor-pointer ${
                    active
                      ? "bg-[#0D47A1] dark:bg-[#2196F3] text-white font-extrabold"
                      : "text-[#0D47A1] dark:text-slate-200 hover:bg-[#E3F2FD]/80 dark:hover:bg-[#132544] font-semibold"
                  }`}
                >
                  <span className="truncate">{item.nativeName || item.label}</span>
                  {active && <Check className="w-3.5 h-3.5 shrink-0" />}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Smooth Light / Dark Mode Toggle Button */}
      <button
        type="button"
        onClick={toggleTheme}
        title={isDark ? t("common.lightMode") : t("common.darkMode")}
        aria-label={t("common.switchTheme")}
        className={`inline-flex items-center justify-center rounded-xl border border-[#90CAF9]/80 dark:border-[#90CAF9]/30 bg-[#E3F2FD]/85 dark:bg-[#132544] text-[#0D47A1] dark:text-amber-300 hover:bg-[#90CAF9]/40 dark:hover:bg-[#1E3A5F] transition-all duration-150 cursor-pointer shrink-0 ${compact ? "w-7 h-7 sm:w-8 sm:h-8" : "w-9 h-9"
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