"use client";

import { useLanguage } from "@/context/LanguageContext";

const BASE_INPUT_CLASS =
  "w-full rounded-2xl border border-[#90CAF9]/80 dark:border-[#244785] bg-[#F4F9FF]/60 dark:bg-[#13264A] focus:bg-white dark:focus:bg-[#0B1730] px-3.5 py-2.5 text-xs sm:text-sm text-slate-800 dark:text-white placeholder-slate-400 focus:outline-none focus:border-[#2196F3] focus:ring-2 focus:ring-[#2196F3]/20 transition";

/**
 * Reusable 3-Language Input Group:
 * - English (EN) field rendered first (required when `required` is true)
 * - Bengali (বাংলা) optional field directly beneath
 * - Arabic (العربية, dir="rtl") optional field directly beneath
 *
 * Supports both controlled (`valueEn`/`onChangeEn`, etc.) and uncontrolled
 * FormData (`nameEn`/`defaultValueEn`, etc.) forms.
 */
export default function TrilingualField({
  label,
  hint = "",
  required = false,
  as = "input",
  rows = 3,
  // Uncontrolled (FormData) props
  nameEn,
  nameBn,
  nameAr,
  defaultValueEn,
  defaultValueBn,
  defaultValueAr,
  // Controlled props
  valueEn,
  valueBn,
  valueAr,
  onChangeEn,
  onChangeBn,
  onChangeAr,
  // Placeholders
  placeholderEn = "",
  placeholderBn = "",
  placeholderAr = "",
  className = "",
  inputClassName = "",
}) {
  const { t } = useLanguage();
  const isControlled = typeof onChangeEn === "function";
  const FieldTag = as === "textarea" ? "textarea" : "input";
  const fieldClass = `${BASE_INPUT_CLASS} ${inputClassName}`.trim();

  const enProps = isControlled
    ? { value: valueEn ?? "", onChange: (e) => onChangeEn(e.target.value) }
    : { name: nameEn, defaultValue: defaultValueEn ?? "" };

  const bnProps = isControlled
    ? { value: valueBn ?? "", onChange: (e) => onChangeBn?.(e.target.value) }
    : { name: nameBn, defaultValue: defaultValueBn ?? "" };

  const arProps = isControlled
    ? { value: valueAr ?? "", onChange: (e) => onChangeAr?.(e.target.value) }
    : { name: nameAr, defaultValue: defaultValueAr ?? "" };

  return (
    <div
      className={`rounded-2xl border border-[#90CAF9]/55 dark:border-[#1E3A6D] bg-white/80 dark:bg-[#0B1730]/55 p-3.5 sm:p-4 space-y-2.5 ${className}`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <label className="text-xs font-extrabold text-[#0D47A1] dark:text-[#90CAF9]">
          {label} {required && <span className="text-rose-600">*</span>}
        </label>
        <span className="text-[10px] font-bold text-slate-500 dark:text-slate-400">
          {required
            ? t("trilingual.enRequiredHint")
            : t("trilingual.allOptionalHint")}
        </span>
      </div>

      {/* Primary Mandatory / Default English Input */}
      <div className="space-y-1">
        <div className="flex items-center gap-1.5">
          <span className="inline-flex items-center rounded-md bg-[#0D47A1] dark:bg-[#2196F3] px-2 py-0.5 text-[10px] font-extrabold text-white tracking-wide">
            EN
          </span>
          <span className="text-[11px] font-bold text-slate-700 dark:text-slate-200">
            {t("trilingual.englishLabel")}
          </span>
          {required && (
            <span className="text-[10px] font-bold text-rose-600 dark:text-rose-400">
              ({t("trilingual.requiredBadge")})
            </span>
          )}
        </div>
        <FieldTag
          {...(as === "input" ? { type: "text" } : { rows })}
          dir="ltr"
          required={required}
          placeholder={placeholderEn}
          className={fieldClass}
          {...enProps}
        />
      </div>

      {/* Optional Bengali & Arabic Translations Directly Beneath */}
      <div
        className={`grid grid-cols-1 ${
          as === "textarea" ? "md:grid-cols-2" : "sm:grid-cols-2"
        } gap-2.5 pt-0.5`}
      >
        <div className="space-y-1">
          <div className="flex items-center gap-1.5">
            <span className="inline-flex items-center rounded-md bg-[#E3F2FD] dark:bg-[#162C54] border border-[#90CAF9]/70 dark:border-[#244785] px-2 py-0.5 text-[10px] font-extrabold text-[#0D47A1] dark:text-[#90CAF9]">
              বাংলা
            </span>
            <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
              ({t("trilingual.optionalBadge")})
            </span>
          </div>
          <FieldTag
            {...(as === "input" ? { type: "text" } : { rows })}
            dir="ltr"
            placeholder={placeholderBn || placeholderEn}
            className={fieldClass}
            {...bnProps}
          />
        </div>

        <div className="space-y-1">
          <div className="flex items-center gap-1.5">
            <span className="inline-flex items-center rounded-md bg-[#E3F2FD] dark:bg-[#162C54] border border-[#90CAF9]/70 dark:border-[#244785] px-2 py-0.5 text-[10px] font-extrabold text-[#0D47A1] dark:text-[#90CAF9]">
              العربية
            </span>
            <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
              ({t("trilingual.optionalBadge")})
            </span>
          </div>
          <FieldTag
            {...(as === "input" ? { type: "text" } : { rows })}
            dir="rtl"
            placeholder={placeholderAr || placeholderEn}
            className={fieldClass}
            {...arProps}
          />
        </div>
      </div>

      {hint && (
        <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
          {hint}
        </p>
      )}
    </div>
  );
}
