/**
 * Centralized locale-aware toast & API message resolver (EN / BN / AR).
 * Prevents backend or utility Bengali/English messages from leaking when the
 * active UI language is switched between English, Bengali, and Arabic.
 */

const BENGALI_CHAR_RE = /[\u0980-\u09FF]/;
const ARABIC_CHAR_RE = /[\u0600-\u06FF]/;

const SUCCESS_MESSAGE_RE =
  /সফলভাবে|সফল হয়েছে|সফল হয়েছে|গৃহীত হয়েছে|গৃহীত হয়েছে|successfully|submitted|approved|activated/i;

const SERVER_MESSAGE_PATTERNS = [
  {
    key: "toasts.accountPendingApproval",
    test: (s) =>
      /অনুমোদনের অপেক্ষ|পর্যালোচনাধীন|pending.*approv|awaiting.*approv|under review/i.test(s),
  },
  {
    key: "toasts.accountSuspended",
    test: (s) =>
      /স্থগিত|সাসপেন্ড|নিষ্ক্রিয়|নিষ্ক্রিয়|অ্যাকাউন্ট.*বন্ধ|suspended|deactivated|inactive account|blocked/i.test(
        s
      ),
  },
  {
    key: "toasts.invalidCredentials",
    test: (s) =>
      /ভুল ইমেইল|ভুল পাসওয়ার্ড|ভুল পাসওয়ার্ড|(?:ইমেইল|পাসওয়ার্ড|পাসওয়ার্ড)[^\n.]*(?:ভুল|সঠিক নয়|সঠিক নয়|মেলেনি|মিলছে না)|invalid credentials|wrong password|invalid email or password/i.test(
        s
      ),
  },
  {
    key: "toasts.otpInvalidOrExpired",
    test: (s) =>
      /(ওটিপি|ভেরিফিকেশন কোড|কোড).*(ভুল|সঠিক নয়|সঠিক নয়|অবৈধ|মেয়াদ|মেয়াদ)|(otp|verification code).*(invalid|expired|incorrect|wrong)/i.test(
        s
      ),
  },
  {
    key: "toasts.rateLimitWait",
    test: (s) =>
      /সেকেন্ড.*অপেক্ষা|কিছুক্ষণ পর|অতিরিক্ত চেষ্টা|too many|rate limit|wait.*seconds|try again later/i.test(
        s
      ),
  },
  {
    key: "toasts.alreadyEnrolledOrApplied",
    test: (s) =>
      /ইতিমধ্যে.*(ভর্তি|আবেদন|নিবন্ধন করেছেন)|already enrolled|already applied|duplicate application/i.test(
        s
      ),
  },
  {
    key: "toasts.emailAlreadyExists",
    test: (s) =>
      /ইতিমধ্যে.*(ইমেইল|অ্যাকাউন্ট|নিবন্ধিত|রয়েছে|রয়েছে)|already exists|already registered|email.*taken/i.test(
        s
      ),
  },
  {
    key: "toasts.alreadySubmittedAssignment",
    test: (s) =>
      /ইতিমধ্যে.*অ্যাসাইনমেন্ট.*জমা|already submitted.*assignment/i.test(s),
  },
  {
    key: "toasts.fileTooLarge",
    test: (s) =>
      /(ফাইল|ছবি|পিডিএফ|সনদ).*(বড়|বড়|বেশি|মেগাবাইট|অতিক্রম)|file.*too large|exceeds.*size|max.*mb/i.test(
        s
      ),
  },
  {
    key: "toasts.unauthorized",
    test: (s) =>
      /অনুমতি নেই|অনুমোদিত নয়|অনুমোদিত নয়|আগে লগইন|unauthorized|forbidden|access denied|not authorized/i.test(
        s
      ),
  },
  {
    key: "toasts.recordNotFound",
    test: (s) => /পাওয়া যায়নি|পাওয়া যায়নি|খুঁজে পাওয়া|খুঁজে পাওয়া|not found/i.test(s),
  },
];

export function containsBengali(text) {
  return typeof text === "string" && BENGALI_CHAR_RE.test(text);
}

export function containsArabic(text) {
  return typeof text === "string" && ARABIC_CHAR_RE.test(text);
}

export function getActiveLanguage() {
  if (typeof document !== "undefined" && document.documentElement?.lang) {
    const docLang = document.documentElement.lang.trim().toLowerCase();
    if (docLang === "en" || docLang === "bn" || docLang === "ar") {
      return docLang;
    }
  }
  if (typeof window !== "undefined") {
    try {
      const saved =
        window.localStorage.getItem("qn_lang") ||
        window.localStorage.getItem("quraneon_lang");
      if (saved === "en" || saved === "bn" || saved === "ar") {
        return saved;
      }
    } catch {
      // Ignore storage access errors
    }
  }
  return "en";
}

/**
 * Resolves a backend/action message safely into the active language.
 * - Matches known actionable backend errors into pure EN / BN / AR via `t(...)`.
 * - Never allows Bengali backend strings to leak in EN or AR mode.
 * - Never allows raw English backend strings to override localized BN or AR fallbacks.
 */
export function resolveApiMessage(
  serverMessage,
  fallbackMessage,
  t,
  options = {}
) {
  const lang = getActiveLanguage();
  const raw = typeof serverMessage === "string" ? serverMessage.trim() : "";
  const fallback = typeof fallbackMessage === "string" ? fallbackMessage.trim() : "";
  const isSuccess = Boolean(options?.isSuccess);

  if (!raw) {
    return fallback;
  }

  // First check known actionable server error patterns when `t` is available
  // Never run error-pattern matching on explicit or clearly positive success messages
  if (typeof t === "function" && !isSuccess && !SUCCESS_MESSAGE_RE.test(raw)) {
    for (const pattern of SERVER_MESSAGE_PATTERNS) {
      if (pattern.test(raw)) {
        const translated = t(pattern.key);
        if (translated && translated !== pattern.key) {
          return translated;
        }
      }
    }
  }

  if (lang === "en") {
    if (containsBengali(raw) || containsArabic(raw)) {
      return fallback;
    }
    return fallback || raw;
  }

  if (lang === "ar") {
    if (containsArabic(raw) && !containsBengali(raw)) {
      return raw;
    }
    return fallback || raw;
  }

  // lang === "bn"
  if (containsBengali(raw) && !containsArabic(raw)) {
    return raw;
  }
  return fallback || raw;
}
