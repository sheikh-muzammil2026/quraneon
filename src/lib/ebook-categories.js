/**
 * Canonical e-book category definitions and locale-aware label resolver.
 * Keeps canonical English values for MongoDB persistence while cleanly
 * translating both canonical English and legacy Bengali/Arabic DB values
 * into pure EN, BN, or AR labels via `t(...)`.
 * Custom categories not in the predefined map fall back verbatim to the DB string.
 */

export const EBOOK_CATEGORY_OPTIONS = [
  { value: "Tajweed & Makhraj", key: "ebooks.categories.tajweed" },
  { value: "Quran & Tafsir", key: "ebooks.categories.tafsir" },
  { value: "Hadith & Sunnah", key: "ebooks.categories.hadith" },
  { value: "Fiqh & Islamic Jurisprudence", key: "ebooks.categories.fiqh" },
  { value: "Aqeedah & Ethics", key: "ebooks.categories.aqeedah" },
  { value: "Arabic Grammar", key: "ebooks.categories.arabic" },
  { value: "Seerah & Islamic History", key: "ebooks.categories.seerah" },
  { value: "Dua & Dhikr", key: "ebooks.categories.dua" },
  { value: "Kids Quranic Studies", key: "ebooks.categories.kids" },
  { value: "Quran Studies", key: "ebooks.categories.quran" },
  { value: "General", key: "ebooks.categories.general" },
];

const CATEGORY_ALIAS_MAP = {
  // Tajweed & Makhraj
  "tajweed & makhraj": "ebooks.categories.tajweed",
  "tajweed & makharij": "ebooks.categories.tajweed",
  tajweed: "ebooks.categories.tajweed",
  "তাজবীদ ও মাখরাজ": "ebooks.categories.tajweed",
  "তাজবিদ ও মাখরাজ": "ebooks.categories.tajweed",
  "التجويد والمخارج": "ebooks.categories.tajweed",

  // Quran & Tafsir
  "quran & tafsir": "ebooks.categories.tafsir",
  "tafsir & quran translation": "ebooks.categories.tafsir",
  tafsir: "ebooks.categories.tafsir",
  "তাফসীর ও কুরআন অনুবাদ": "ebooks.categories.tafsir",
  "তাফসির ও কুরআন অনুবাদ": "ebooks.categories.tafsir",
  "التفسير وترجمة القرآن": "ebooks.categories.tafsir",
  "القرآن والتفسير": "ebooks.categories.tafsir",

  // Hadith & Sunnah
  "hadith & sunnah": "ebooks.categories.hadith",
  hadith: "ebooks.categories.hadith",
  "হাদীস ও সুন্নাহ": "ebooks.categories.hadith",
  "হাদিস ও সুন্নাহ": "ebooks.categories.hadith",
  "الحديث والسنة": "ebooks.categories.hadith",
  "الحديث": "ebooks.categories.hadith",

  // Fiqh & Islamic Jurisprudence
  "fiqh & islamic jurisprudence": "ebooks.categories.fiqh",
  "islamic jurisprudence": "ebooks.categories.fiqh",
  fiqh: "ebooks.categories.fiqh",
  "ফিকহ ও মাসআলা": "ebooks.categories.fiqh",
  "ফিকহ": "ebooks.categories.fiqh",
  "الفقه والمسائل الشرعية": "ebooks.categories.fiqh",
  "الفقه": "ebooks.categories.fiqh",

  // Aqeedah & Ethics
  "aqeedah & ethics": "ebooks.categories.aqeedah",
  aqeedah: "ebooks.categories.aqeedah",
  aqidah: "ebooks.categories.aqeedah",
  "আকীদা ও আখলাক": "ebooks.categories.aqeedah",
  "আকিদা ও আখলাক": "ebooks.categories.aqeedah",
  "العقيدة والأخلاق": "ebooks.categories.aqeedah",

  // Arabic Grammar
  "arabic grammar": "ebooks.categories.arabic",
  "arabic grammar (nahw & sarf)": "ebooks.categories.arabic",
  "arabic language": "ebooks.categories.arabic",
  arabic: "ebooks.categories.arabic",
  "নাহু ও ছরফ (আরবি ভাষা)": "ebooks.categories.arabic",
  "আরবি ব্যাকরণ (নাহু ও ছরফ)": "ebooks.categories.arabic",
  "আরবি ভাষা": "ebooks.categories.arabic",
  "النحو والصرف (اللغة العربية)": "ebooks.categories.arabic",
  "قواعد اللغة العربية (النحو والصرف)": "ebooks.categories.arabic",
  "قواعد اللغة العربية": "ebooks.categories.arabic",

  // Seerah & Islamic History
  "seerah & islamic history": "ebooks.categories.seerah",
  seerah: "ebooks.categories.seerah",
  sirah: "ebooks.categories.seerah",
  sirat: "ebooks.categories.seerah",
  "সীরাত ও ইতিহাস": "ebooks.categories.seerah",
  "সিরাত ও ইতিহাস": "ebooks.categories.seerah",
  "السيرة والتاريخ الإسلامي": "ebooks.categories.seerah",
  "السيرة النبوية": "ebooks.categories.seerah",

  // Dua & Dhikr
  "dua & dhikr": "ebooks.categories.dua",
  "masnoon duas & dhikr": "ebooks.categories.dua",
  dua: "ebooks.categories.dua",
  "দোয়া ও যিকির": "ebooks.categories.dua",
  "দোয়া ও যিকির": "ebooks.categories.dua",
  "মাসনূন দুআ ও যিকির": "ebooks.categories.dua",
  "الأدعية والأذكار": "ebooks.categories.dua",
  "الأدعية والأذكار المأثورة": "ebooks.categories.dua",

  // Kids Quranic Studies
  "kids quranic studies": "ebooks.categories.kids",
  "children's quranic education": "ebooks.categories.kids",
  kids: "ebooks.categories.kids",
  "শিশুদের কুরআনিক শিক্ষা": "ebooks.categories.kids",
  "التعليم القرآني للأطفال": "ebooks.categories.kids",

  // Quran Studies
  "quran studies": "ebooks.categories.quran",
  "quran education": "ebooks.categories.quran",
  "quran education department": "ebooks.categories.quran",
  quran: "ebooks.categories.quran",
  "কুরআন শিক্ষা": "ebooks.categories.quran",
  "কুরআন শিক্ষা বিভাগ": "ebooks.categories.quran",
  "تعليم القرآن الكريم": "ebooks.categories.quran",
  "قسم تعليم القرآن الكريم": "ebooks.categories.quran",

  // General
  general: "ebooks.categories.general",
  "সাধারণ": "ebooks.categories.general",
  "সাধারণ ইসলামিক শিক্ষা": "ebooks.categories.general",
  "عام": "ebooks.categories.general",

  // Fallback Library Categories
  "quranic practice": "ebooks.categories.practice",
  "কুরআনিক অনুশীলন": "ebooks.categories.practice",
  "تطبيقات قرآنية": "ebooks.categories.practice",

  "recitation & etiquette": "ebooks.categories.recitation",
  "তিলাওয়াত ও আদব": "ebooks.categories.recitation",
  "التلاوة والآداب": "ebooks.categories.recitation",
};

/**
 * Returns the canonical translation key for a known e-book category, or null
 * for custom admin-entered categories.
 */
export function getEbookCategoryKey(rawCategory) {
  const cleaned = String(rawCategory || "").trim();
  if (!cleaned) return null;
  return CATEGORY_ALIAS_MAP[cleaned.toLowerCase()] || null;
}

/**
 * Checks whether a book's stored category matches the active filter value,
 * supporting exact database matches (including custom categories) as well as
 * canonical alias equivalence (e.g., legacy Bengali vs. canonical English).
 */
export function matchesEbookCategory(bookCategory, selectedCategory) {
  if (!selectedCategory || selectedCategory === "__all__" || selectedCategory === "all") {
    return true;
  }
  if (bookCategory === selectedCategory) return true;
  const bookKey = getEbookCategoryKey(bookCategory);
  const selectedKey = getEbookCategoryKey(selectedCategory);
  return Boolean(bookKey && selectedKey && bookKey === selectedKey);
}

/**
 * Resolves a stored database e-book category string into the active language.
 * Returns the original raw string untouched if it is a custom category.
 */
export function getEbookCategoryLabel(rawCategory, t) {
  const cleaned = String(rawCategory || "").trim();
  if (!cleaned) return "";
  const translationKey = getEbookCategoryKey(cleaned);
  if (translationKey && typeof t === "function") {
    return t(translationKey);
  }
  return cleaned;
}
