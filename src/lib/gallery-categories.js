/**
 * Canonical gallery category definitions and locale-aware label resolver.
 * Keeps canonical English values for MongoDB persistence while cleanly
 * translating both canonical English and legacy Bengali/Arabic DB values
 * into pure EN, BN, or AR labels via `t(...)`.
 * Custom categories fall back verbatim to the stored DB string.
 */

export const GALLERY_CATEGORY_OPTIONS = [
  { value: "Classroom & Teaching", key: "gallery.categories.classroom" },
  { value: "Recitation & Qirat", key: "gallery.categories.recitation" },
  { value: "Hifzul Quran", key: "gallery.categories.hifz" },
  { value: "Events & Seminars", key: "gallery.categories.events" },
  { value: "Student Achievements", key: "gallery.categories.success" },
  { value: "General", key: "gallery.categories.general" },
];

const GALLERY_CATEGORY_ALIAS_MAP = {
  // Classroom & Teaching
  "classroom & teaching": "gallery.categories.classroom",
  classroom: "gallery.categories.classroom",
  "ক্লাসরুম ও পাঠদান": "gallery.categories.classroom",
  "الفصول والتدريس": "gallery.categories.classroom",

  // Recitation & Qirat
  "recitation & qirat": "gallery.categories.recitation",
  "recitation & qiraat": "gallery.categories.recitation",
  recitation: "gallery.categories.recitation",
  "তিলাওয়াত ও ক্বিরাত": "gallery.categories.recitation",
  "তিলাওয়াত ও ক্বিরাত": "gallery.categories.recitation",
  "তিলাওয়াত ও কিরাত": "gallery.categories.recitation",
  "তিলাওয়াত ও কিরাত": "gallery.categories.recitation",
  "التلاوة والقراءات": "gallery.categories.recitation",

  // Hifzul Quran
  "hifzul quran": "gallery.categories.hifz",
  hifz: "gallery.categories.hifz",
  "হিফজুল কুরআন": "gallery.categories.hifz",
  "حفظ القرآن الكريم": "gallery.categories.hifz",
  "حفظ القرآن": "gallery.categories.hifz",

  // Events & Seminars
  "events & seminars": "gallery.categories.events",
  events: "gallery.categories.events",
  "অনুষ্ঠান ও সেমিনার": "gallery.categories.events",
  "الفعاليات والندوات": "gallery.categories.events",

  // Student Achievements
  "student achievements": "gallery.categories.success",
  "student success": "gallery.categories.success",
  achievements: "gallery.categories.success",
  "শিক্ষার্থী সাফল্য": "gallery.categories.success",
  "إنجازات الطلاب": "gallery.categories.success",

  // General
  general: "gallery.categories.general",
  "সাধারণ": "gallery.categories.general",
  "عام": "gallery.categories.general",
};

const DEFAULT_TITLE_ALIAS_MAP = {
  "প্রতিষ্ঠানের ছবি": "adminGallery.defaultPhotoTitle",
  "academy photo": "adminGallery.defaultPhotoTitle",
  "صورة الأكاديمية": "adminGallery.defaultPhotoTitle",
  "youtube ভিডিও": "adminGallery.badgeYtVideo",
  "youtube video": "adminGallery.badgeYtVideo",
  "فيديو youtube": "adminGallery.badgeYtVideo",
  "facebook ভিডিও": "adminGallery.badgeFbVideo",
  "facebook video": "adminGallery.badgeFbVideo",
  "فيديو facebook": "adminGallery.badgeFbVideo",
};

/**
 * Returns the canonical translation key for a known gallery category, or null
 * for custom admin-entered categories.
 */
export function getGalleryCategoryKey(rawCategory) {
  const cleaned = String(rawCategory || "").trim();
  if (!cleaned) return null;
  return GALLERY_CATEGORY_ALIAS_MAP[cleaned.toLowerCase()] || null;
}

/**
 * Checks whether a gallery item's stored category matches the active filter value,
 * supporting both exact DB matches (including custom categories) and canonical
 * alias equivalence (legacy Bengali vs. canonical English).
 */
export function matchesGalleryCategory(itemCategory, selectedCategory) {
  if (!selectedCategory || selectedCategory === "all") return true;
  if (itemCategory === selectedCategory) return true;
  const itemKey = getGalleryCategoryKey(itemCategory);
  const selectedKey = getGalleryCategoryKey(selectedCategory);
  return Boolean(itemKey && selectedKey && itemKey === selectedKey);
}

/**
 * Resolves a stored gallery category into the active language.
 * Falls back verbatim to custom admin-entered categories.
 */
export function getGalleryCategoryLabel(rawCategory, t) {
  const cleaned = String(rawCategory || "").trim();
  if (!cleaned) {
    return typeof t === "function" ? t("gallery.categories.general") : "General";
  }
  const key = getGalleryCategoryKey(cleaned);
  if (key && typeof t === "function") {
    return t(key);
  }
  return cleaned;
}

/**
 * Localizes legacy auto-generated default titles (e.g. untitled photos/videos)
 * while leaving user-entered titles completely untouched.
 */
export function getGalleryTitleLabel(rawTitle, item, t) {
  const cleaned = String(rawTitle || "").trim();
  if (!cleaned) {
    if (typeof t !== "function") return "";
    if (item?.type === "video") {
      return item?.provider === "facebook"
        ? t("adminGallery.badgeFbVideo")
        : t("adminGallery.badgeYtVideo");
    }
    return t("adminGallery.defaultPhotoTitle");
  }
  const aliasKey = DEFAULT_TITLE_ALIAS_MAP[cleaned.toLowerCase()];
  if (aliasKey && typeof t === "function") {
    return t(aliasKey);
  }
  return cleaned;
}
