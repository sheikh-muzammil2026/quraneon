/**
 * Shared 3-language (EN / BN / AR) content resolution helpers.
 * Works seamlessly across both new `translations: { en, bn, ar }` MongoDB
 * documents and legacy flat documents (`titleEn` / `titleBn` / `title`).
 *
 * Rules:
 * - Default language ("en") always prefers English fields.
 * - Switching to "bn" or "ar" renders the saved Bengali or Arabic field,
 *   gracefully falling back to English if an optional translation was left blank.
 */

import { siteConfig } from "@/config/siteConfig";

const LANG_SUFFIX = { en: "En", bn: "Bn", ar: "Ar" };

function cleanString(val) {
  return typeof val === "string" ? val.trim() : "";
}

function cleanArray(val) {
  if (Array.isArray(val)) {
    return val.map((item) => String(item || "").trim()).filter(Boolean);
  }
  if (typeof val === "string" && val.trim()) {
    return val
      .split("\n")
      .map((item) => item.trim())
      .filter(Boolean);
  }
  return [];
}

/**
 * Extracts the exact stored value for a specific language when pre-filling
 * edit forms (returns "" if that specific language wasn't explicitly saved,
 * except for "en" which falls back to the canonical top-level field).
 */
export function getEditableField(doc, field, targetLang = "en") {
  if (!doc || !field) return "";
  const suffix = LANG_SUFFIX[targetLang] || "En";
  const fromMap = cleanString(doc?.translations?.[targetLang]?.[field]);
  if (fromMap) return fromMap;

  const fromFlat = cleanString(doc?.[`${field}${suffix}`]);
  if (fromFlat) return fromFlat;

  if (targetLang === "en") {
    const top = cleanString(doc?.[field]);
    if (top) return top;
    // Legacy documents that only had titleBn
    if (field === "title") {
      return cleanString(doc?.titleEn) || cleanString(doc?.titleBn);
    }
  }
  return "";
}

/**
 * Extracts an editable newline-joined string for array fields (e.g. syllabus, features).
 */
export function getEditableListText(doc, field, targetLang = "en", defaultEn = "") {
  if (!doc || !field) return targetLang === "en" ? defaultEn : "";
  const suffix = LANG_SUFFIX[targetLang] || "En";
  const fromMap = cleanArray(doc?.translations?.[targetLang]?.[field]);
  if (fromMap.length > 0) return fromMap.join("\n");

  const fromFlat = cleanArray(doc?.[`${field}${suffix}`]);
  if (fromFlat.length > 0) return fromFlat.join("\n");

  if (targetLang === "en") {
    const top = cleanArray(doc?.[field]);
    if (top.length > 0) return top.join("\n");
    return defaultEn;
  }
  return "";
}

/**
 * Resolves a localized string field for public/dashboard display.
 */
export function getLocalizedText(doc, field, lang = "en", fallback = "") {
  if (!doc || !field) return fallback;
  const activeLang = lang === "bn" || lang === "ar" ? lang : "en";
  const activeSuffix = LANG_SUFFIX[activeLang];

  // 1. Try active language in translations map
  const activeMap = cleanString(doc?.translations?.[activeLang]?.[field]);
  if (activeMap) return activeMap;

  // 2. Try active language flat field (e.g. titleBn, titleAr, titleEn, textBn, textAr)
  const activeFlat = cleanString(doc?.[`${field}${activeSuffix}`]);
  if (activeFlat) return activeFlat;

  // 3. Fallback to English (canonical)
  const enMap = cleanString(doc?.translations?.en?.[field]);
  if (enMap) return enMap;

  const enFlat = cleanString(doc?.[`${field}En`]);
  if (enFlat) return enFlat;

  const topLevel = cleanString(doc?.[field]);
  if (topLevel) return topLevel;

  // 4. Legacy fallback (e.g., old MongoDB courses that only had titleBn)
  const bnFallback =
    cleanString(doc?.translations?.bn?.[field]) || cleanString(doc?.[`${field}Bn`]);
  if (bnFallback) return bnFallback;

  return fallback;
}

/**
 * Resolves a localized string array field (e.g., syllabus, features) for display.
 */
export function getLocalizedList(doc, field, lang = "en", fallback = []) {
  if (!doc || !field) return fallback;
  const activeLang = lang === "bn" || lang === "ar" ? lang : "en";
  const activeSuffix = LANG_SUFFIX[activeLang];

  const activeMap = cleanArray(doc?.translations?.[activeLang]?.[field]);
  if (activeMap.length > 0) return activeMap;

  const activeFlat = cleanArray(doc?.[`${field}${activeSuffix}`]);
  if (activeFlat.length > 0) return activeFlat;

  const enMap = cleanArray(doc?.translations?.en?.[field]);
  if (enMap.length > 0) return enMap;

  const enFlat = cleanArray(doc?.[`${field}En`]);
  if (enFlat.length > 0) return enFlat;

  const topLevel = cleanArray(doc?.[field]);
  if (topLevel.length > 0) return topLevel;

  return fallback;
}

/**
 * Resolves a course department name (canonical English or legacy Bengali) into EN / BN / AR.
 */
export function getCourseDepartmentLabel(rawDept, lang = "en") {
  const cleaned = cleanString(rawDept);
  if (!cleaned) return "";
  const lower = cleaned.toLowerCase();
  const match = (siteConfig.courseDepartments || []).find(
    (d) =>
      d.value.toLowerCase() === lower ||
      (d.labelEn && d.labelEn.toLowerCase() === lower) ||
      (d.labelBn && d.labelBn.toLowerCase() === lower) ||
      (d.labelAr && d.labelAr.toLowerCase() === lower)
  );
  if (!match) return cleaned;
  if (lang === "bn") return match.labelBn || match.labelEn;
  if (lang === "ar") return match.labelAr || match.labelEn;
  return match.labelEn || match.labelBn;
}

const COURSE_MODE_ALIAS_MAP = {
  "one-to-one private class": "courseForm.modePrivate",
  "one-to-one private": "courseForm.modePrivate",
  "ওয়ান টু ওয়ান প্রাইভেট ক্লাস": "courseForm.modePrivate",
  "ওয়ান টু ওয়ান প্রাইভেট ক্লাস": "courseForm.modePrivate",
  "group batch": "courseForm.modeGroup",
  "গ্রুপ ব্যাচ": "courseForm.modeGroup",
  "dedicated sisters' batch": "courseForm.modeWomen",
  "women's special batch": "courseForm.modeWomen",
  "মহিলাদের জন্য বিশেষ ব্যাচ": "courseForm.modeWomen",
  "kids & teens batch": "courseForm.modeKids",
  "শিশু-কিশোর ব্যাচ": "courseForm.modeKids",
};

/**
 * Resolves a canonical English or legacy Bengali course mode into EN / BN / AR.
 */
export function getCourseModeLabel(rawMode, t) {
  const cleaned = cleanString(rawMode);
  if (!cleaned) return "";
  const key = COURSE_MODE_ALIAS_MAP[cleaned.toLowerCase()];
  if (key && typeof t === "function") return t(key);
  return cleaned;
}

const COURSE_LEVEL_ALIAS_MAP = {
  beginner: "courseForm.levelBeginner",
  intermediate: "courseForm.levelIntermediate",
  advanced: "courseForm.levelAdvanced",
  personalized: "courseForm.levelPersonalized",
};

/**
 * Resolves a course level key into EN / BN / AR.
 */
export function getCourseLevelLabel(rawLevel, t) {
  const cleaned = cleanString(rawLevel);
  if (!cleaned) return "";
  const key = COURSE_LEVEL_ALIAS_MAP[cleaned.toLowerCase()];
  if (key && typeof t === "function") return t(key);
  return cleaned;
}
