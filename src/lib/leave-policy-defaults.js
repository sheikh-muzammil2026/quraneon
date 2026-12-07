import { siteConfig } from "@/config/siteConfig";

export const LEAVE_RULE_CATEGORIES = [
  { value: "notice", label: "অগ্রিম নোটিশ" },
  { value: "emergency", label: "জরুরি ছুটি" },
  { value: "quota", label: "ছুটির কোটা / সীমা" },
  { value: "late", label: "বিলম্ব ও অর্ধদিবস" },
  { value: "substitute", label: "বদলি শিক্ষক" },
  { value: "approval", label: "অনুমোদন ও ট্র্যাকিং" },
  { value: "general", label: "সাধারণ নীতিমালা" },
];

export const LEAVE_RULE_TONES = [
  { value: "blue", label: "নীল (প্রাতিষ্ঠানিক)" },
  { value: "rose", label: "লাল (জরুরি / সতর্কতা)" },
  { value: "emerald", label: "সবুজ (অনুমোদন)" },
  { value: "amber", label: "কমলা (নির্দেশনা)" },
];

export const DEFAULT_LEAVE_POLICY = {
  key: "leave_policy",
  headingBn: siteConfig.documents.teacherLeavePolicyHeadingBn,
  introBn:
    "আমাদের ইনস্টিটিউটের বিশ্বব্যাপী শিক্ষার্থীদের নিয়মিত পাঠদান ও পাঠ্যক্রমের ধারাবাহিকতা বজায় রাখতে সম্মানিত শিক্ষকবৃন্দকে নিম্নলিখিত নীতিমালা অনুসরণের অনুরোধ করা হচ্ছে:",
  limits: {
    advanceNoticeDays: 7,
    maxMonthlyCasualLeave: 2,
    maxYearlyCasualLeave: 12,
    maxYearlyMedicalLeave: 10,
    allowEmergencyLeave: true,
    lateArrivalRuleBn:
      "নির্ধারিত ক্লাস শুরুর ১৫ মিনিট পর উপস্থিত হলে বিলম্ব (Late) হিসেবে গণ্য হবে; মাসে ৩টি বিলম্ব হলে ০.৫ দিন ছুটি হিসেবে সমন্বয় করা হবে।",
    halfDayRuleBn:
      "অর্ধদিবস ছুটির ক্ষেত্রে ক্লাস শুরুর ন্যূনতম ২ ঘণ্টা পূর্বে প্রশাসন ও সংশ্লিষ্ট শিক্ষার্থীকে অবহিত করতে হবে।",
  },
  rules: [
    {
      id: "rule-notice",
      order: 1,
      title: "৭ দিনের অগ্রিম নোটিশ নীতি",
      description:
        "যেকোনো পূর্বপরিকল্পিত বা সাধারণ ছুটির আবেদন ছুটি শুরুর ন্যূনতম ৭ দিন পূর্বে জমা দিতে হবে। এতে শিক্ষার্থীদের নোটিশ ও ক্লাস রুটিন সমন্বয় সহজ হয়।",
      category: "notice",
      tone: "blue",
      isActive: true,
    },
    {
      id: "rule-emergency",
      order: 2,
      title: "জরুরি ছুটির ব্যতিক্রম",
      description:
        "আকস্মিক গুরুতর অসুস্থতা, পরিবারের জরুরি সংকট বা দুর্ঘটনার ক্ষেত্রে জরুরি ছুটি প্রযোজ্য। এক্ষেত্রে উপযুক্ত কারণ উল্লেখ করতে হবে।",
      category: "emergency",
      tone: "rose",
      isActive: true,
    },
    {
      id: "rule-substitute",
      order: 3,
      title: "বিকল্প/বদলি শিক্ষক ব্যবস্থা",
      description:
        "ছুটিকালীন সময়ে শিক্ষার্থীদের ক্লাস যাতে বন্ধ না থাকে, সেজন্য সম্ভব হলে সহকর্মী শিক্ষকের সাথে আলোচনা সাপেক্ষে বদলি শিক্ষকের নাম প্রস্তাব করুন।",
      category: "substitute",
      tone: "blue",
      isActive: true,
    },
    {
      id: "rule-approval",
      order: 4,
      title: "প্রশাসনিক অনুমোদন ও ট্র্যাকিং",
      description:
        "ছুটির আবেদন সাবমিট করার পর প্রশাসন তা পর্যালোচনা করে সিদ্ধান্ত জানাবে। অনুমোদিত হলে ড্যাশবোর্ডে স্ট্যাটাস 'অনুমোদিত' প্রদর্শিত হবে।",
      category: "approval",
      tone: "emerald",
      isActive: true,
    },
  ],
};

export function toBnDigits(value) {
  const digits = ["০", "১", "২", "৩", "৪", "৫", "৬", "৭", "৮", "৯"];
  return String(value ?? "").replace(/\d/g, (d) => digits[Number(d)]);
}

export function normalizeLeavePolicy(raw) {
  if (!raw || typeof raw !== "object") {
    return {
      ...DEFAULT_LEAVE_POLICY,
      limits: { ...DEFAULT_LEAVE_POLICY.limits },
      rules: DEFAULT_LEAVE_POLICY.rules.map((r) => ({ ...r })),
    };
  }

  const rawLimits = raw.limits || {};
  const rules = Array.isArray(raw.rules)
    ? raw.rules
        .slice()
        .sort((a, b) => (Number(a?.order) || 0) - (Number(b?.order) || 0))
        .map((r, idx) => ({
          id: String(r?.id || `rule-${idx + 1}`),
          order: idx + 1,
          title: String(r?.title || "").trim(),
          description: String(r?.description || "").trim(),
          category: r?.category || "general",
          tone: r?.tone || "blue",
          isActive: r?.isActive !== false,
        }))
    : DEFAULT_LEAVE_POLICY.rules.map((r) => ({ ...r }));

  return {
    _id: raw._id || "leave_policy",
    key: "leave_policy",
    headingBn: String(raw.headingBn || DEFAULT_LEAVE_POLICY.headingBn),
    introBn: String(raw.introBn ?? DEFAULT_LEAVE_POLICY.introBn),
    limits: {
      advanceNoticeDays:
        Number.isFinite(Number(rawLimits.advanceNoticeDays))
          ? Number(rawLimits.advanceNoticeDays)
          : DEFAULT_LEAVE_POLICY.limits.advanceNoticeDays,
      maxMonthlyCasualLeave:
        Number.isFinite(Number(rawLimits.maxMonthlyCasualLeave))
          ? Number(rawLimits.maxMonthlyCasualLeave)
          : DEFAULT_LEAVE_POLICY.limits.maxMonthlyCasualLeave,
      maxYearlyCasualLeave:
        Number.isFinite(Number(rawLimits.maxYearlyCasualLeave))
          ? Number(rawLimits.maxYearlyCasualLeave)
          : DEFAULT_LEAVE_POLICY.limits.maxYearlyCasualLeave,
      maxYearlyMedicalLeave:
        Number.isFinite(Number(rawLimits.maxYearlyMedicalLeave))
          ? Number(rawLimits.maxYearlyMedicalLeave)
          : DEFAULT_LEAVE_POLICY.limits.maxYearlyMedicalLeave,
      allowEmergencyLeave:
        typeof rawLimits.allowEmergencyLeave === "boolean"
          ? rawLimits.allowEmergencyLeave
          : DEFAULT_LEAVE_POLICY.limits.allowEmergencyLeave,
      lateArrivalRuleBn: String(
        rawLimits.lateArrivalRuleBn ?? DEFAULT_LEAVE_POLICY.limits.lateArrivalRuleBn
      ),
      halfDayRuleBn: String(
        rawLimits.halfDayRuleBn ?? DEFAULT_LEAVE_POLICY.limits.halfDayRuleBn
      ),
    },
    rules,
    updatedBy: raw.updatedBy || null,
    updatedAt: raw.updatedAt || null,
  };
}
