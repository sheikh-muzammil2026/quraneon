/**
 * Shared Client-Side Country & ISO-3166-1 Alpha-2 Resolver.
 * Maps country names, nationalities/demonyms, Bengali/Arabic names, ISO-2 codes,
 * and dial codes to canonical `{ code, name }` for cross-platform SVG flags.
 */

export const COUNTRIES_LIST = [
  { code: "BD", name: "Bangladesh", dial: "+880", aliases: ["bangladeshi", "বাংলাদেশ", "বাংলাদেশী", "বাংলাদেশি", "بنغلاديش", "بنغلاديشي", "بنغالي"] },
  { code: "SA", name: "Saudi Arabia", dial: "+966", aliases: ["saudi", "saudi arabian", "ksa", "সৌদি আরব", "সৌদি", "السعودية", "المملكة العربية السعودية", "سعودي"] },
  { code: "AE", name: "United Arab Emirates", dial: "+971", aliases: ["uae", "u.a.e", "u.a.e.", "emirati", "dubai", "সংযুক্ত আরব আমিরাত", "আরব আমিরাত", "দুবাই", "الإمارات", "الإمارات العربية المتحدة", "إماراتي"] },
  { code: "GB", name: "United Kingdom", dial: "+44", aliases: ["uk", "u.k", "u.k.", "britain", "great britain", "england", "scotland", "wales", "british", "যুক্তরাজ্য", "ব্রিটেন", "ইংল্যান্ড", "ব্রিটিশ", "المملكة المتحدة", "بريطانيا", "بريطاني"] },
  { code: "US", name: "United States", dial: "+1", aliases: ["usa", "u.s.a", "u.s.a.", "u.s.", "united states of america", "america", "american", "যুক্তরাষ্ট্র", "আমেরিকা", "আমেরিকান", "الولايات المتحدة", "أمريكا", "أمريكي"] },
  { code: "CA", name: "Canada", aliases: ["canadian", "কানাডা", "কানাডিয়ান", "كندا", "كندي"] },
  { code: "AU", name: "Australia", dial: "+61", aliases: ["australian", "অস্ট্রেলিয়া", "অস্ট্রেলিয়া", "أستراليا", "أسترالي"] },
  { code: "NZ", name: "New Zealand", dial: "+64", aliases: ["new zealander", "kiwi", "নিউজিল্যান্ড", "نيوزيلندا"] },
  { code: "QA", name: "Qatar", dial: "+974", aliases: ["qatari", "কাতার", "قطر", "قطري"] },
  { code: "KW", name: "Kuwait", dial: "+965", aliases: ["kuwaiti", "কুয়েত", "কুয়েত", "الكويت", "كويتي"] },
  { code: "OM", name: "Oman", dial: "+968", aliases: ["omani", "ওমান", "عمان", "سلطنة عمان", "عماني"] },
  { code: "BH", name: "Bahrain", dial: "+973", aliases: ["bahraini", "বাহরাইন", "البحرين", "بحريني"] },
  { code: "EG", name: "Egypt", dial: "+20", aliases: ["egyptian", "মিশর", "মিসর", "مصر", "مصري"] },
  { code: "MY", name: "Malaysia", dial: "+60", aliases: ["malaysian", "মালয়েশিয়া", "মালয়েশিয়া", "ماليزيا", "ماليزي"] },
  { code: "SG", name: "Singapore", dial: "+65", aliases: ["singaporean", "সিঙ্গাপুর", "سنغافورة"] },
  { code: "ID", name: "Indonesia", dial: "+62", aliases: ["indonesian", "ইন্দোনেশিয়া", "ইন্দোনেশিয়া", "إندونيسيا", "إندونيسي"] },
  { code: "BN", name: "Brunei", dial: "+673", aliases: ["bruneian", "ব্রুনাই", "بروناي"] },
  { code: "PK", name: "Pakistan", dial: "+92", aliases: ["pakistani", "পাকিস্তান", "পাকিস্তানি", "باكستان", "باكستاني"] },
  { code: "IN", name: "India", dial: "+91", aliases: ["indian", "ভারত", "ইন্ডিয়া", "ইন্ডিয়া", "ভারতীয়", "الهند", "هندي"] },
  { code: "LK", name: "Sri Lanka", dial: "+94", aliases: ["sri lankan", "শ্রীলঙ্কা", "سريلانكا"] },
  { code: "NP", name: "Nepal", dial: "+977", aliases: ["nepali", "nepalese", "নেপাল", "نيبال"] },
  { code: "MV", name: "Maldives", dial: "+960", aliases: ["maldivian", "মালদ্বীপ", "المالديف"] },
  { code: "AF", name: "Afghanistan", dial: "+93", aliases: ["afghan", "আফগানিস্তান", "أفغانستان", "أفغاني"] },
  { code: "TR", name: "Turkey", dial: "+90", aliases: ["turkiye", "türkiye", "turkish", "তুরস্ক", "تركيا", "تركي"] },
  { code: "JO", name: "Jordan", dial: "+962", aliases: ["jordanian", "জর্ডান", "الأردن", "أردني"] },
  { code: "PS", name: "Palestine", dial: "+970", aliases: ["palestinian", "ফিলিস্তিন", "فلسطين", "فلسطيني"] },
  { code: "LB", name: "Lebanon", dial: "+961", aliases: ["lebanese", "লেবানন", "لبنان", "لبناني"] },
  { code: "SY", name: "Syria", dial: "+963", aliases: ["syrian", "সিরিয়া", "সিরিয়া", "سوريا", "سوري"] },
  { code: "IQ", name: "Iraq", dial: "+964", aliases: ["iraqi", "ইরাক", "العراق", "عراقي"] },
  { code: "YE", name: "Yemen", dial: "+967", aliases: ["yemeni", "ইয়েমেন", "ইয়েমেন", "اليمن", "يمني"] },
  { code: "IR", name: "Iran", dial: "+98", aliases: ["iranian", "ইরান", "إيران"] },
  { code: "MA", name: "Morocco", dial: "+212", aliases: ["moroccan", "মরক্কো", "المغرب", "مغربي"] },
  { code: "DZ", name: "Algeria", dial: "+213", aliases: ["algerian", "আলজেরিয়া", "الجزائر", "جزائري"] },
  { code: "TN", name: "Tunisia", dial: "+216", aliases: ["tunisian", "তিউনিসিয়া", "تونس", "تونسي"] },
  { code: "LY", name: "Libya", dial: "+218", aliases: ["libyan", "লিবিয়া", "ليبيا", "ليبي"] },
  { code: "SD", name: "Sudan", dial: "+249", aliases: ["sudanese", "সুদান", "السودان", "سوداني"] },
  { code: "SO", name: "Somalia", dial: "+252", aliases: ["somali", "সোমালিয়া", "الصومال", "صومالي"] },
  { code: "ZA", name: "South Africa", dial: "+27", aliases: ["south african", "দক্ষিণ আফ্রিকা", "جنوب أفريقيا"] },
  { code: "NG", name: "Nigeria", dial: "+234", aliases: ["nigerian", "নাইজেরিয়া", "نيجيريا"] },
  { code: "KE", name: "Kenya", dial: "+254", aliases: ["kenyan", "কেনিয়া", "كينيا"] },
  { code: "GH", name: "Ghana", dial: "+233", aliases: ["ghanaian", "ঘানা", "غانا"] },
  { code: "ET", name: "Ethiopia", dial: "+251", aliases: ["ethiopian", "ইথিওপিয়া", "إثيوبيا"] },
  { code: "DE", name: "Germany", dial: "+49", aliases: ["german", "জার্মানি", "ألمانيا", "ألماني"] },
  { code: "FR", name: "France", dial: "+33", aliases: ["french", "ফ্রান্স", "فرنسا", "فرنسي"] },
  { code: "IT", name: "Italy", dial: "+39", aliases: ["italian", "ইতালি", "إيطاليا", "إيطالي"] },
  { code: "ES", name: "Spain", dial: "+34", aliases: ["spanish", "স্পেন", "إسبانيا"] },
  { code: "PT", name: "Portugal", dial: "+351", aliases: ["portuguese", "পর্তুগাল", "البرتغال"] },
  { code: "NL", name: "Netherlands", dial: "+31", aliases: ["holland", "dutch", "নেদারল্যান্ডস", "هولندا"] },
  { code: "BE", name: "Belgium", dial: "+32", aliases: ["belgian", "বেলজিয়াম", "بلجيكا"] },
  { code: "CH", name: "Switzerland", dial: "+41", aliases: ["swiss", "সুইজারল্যান্ড", "سويسرا"] },
  { code: "AT", name: "Austria", dial: "+43", aliases: ["austrian", "অস্ট্রিয়া", "النمسا"] },
  { code: "SE", name: "Sweden", dial: "+46", aliases: ["swedish", "সুইডেন", "السويد"] },
  { code: "NO", name: "Norway", dial: "+47", aliases: ["norwegian", "নরওয়ে", "النرويج"] },
  { code: "DK", name: "Denmark", dial: "+45", aliases: ["danish", "ডেনমার্ক", "الدنمارك"] },
  { code: "FI", name: "Finland", dial: "+358", aliases: ["finnish", "ফিনল্যান্ড", "فنلندا"] },
  { code: "IE", name: "Ireland", dial: "+353", aliases: ["irish", "আয়ারল্যান্ড", "أيرلندا"] },
  { code: "PL", name: "Poland", dial: "+48", aliases: ["polish", "পোল্যান্ড", "بولندا"] },
  { code: "GR", name: "Greece", dial: "+30", aliases: ["greek", "গ্রিস", "اليونان"] },
  { code: "RU", name: "Russia", dial: "+7", aliases: ["russian", "রাশিয়া", "روسيا"] },
  { code: "BA", name: "Bosnia and Herzegovina", dial: "+387", aliases: ["bosnia", "bosnian", "البوسنة"] },
  { code: "AL", name: "Albania", dial: "+355", aliases: ["albanian", "ألبانيا"] },
  { code: "JP", name: "Japan", dial: "+81", aliases: ["japanese", "জাপান", "اليابان"] },
  { code: "KR", name: "South Korea", dial: "+82", aliases: ["korea", "korean", "দক্ষিণ কোরিয়া", "كوريا الجنوبية"] },
  { code: "CN", name: "China", dial: "+86", aliases: ["chinese", "চীন", "الصين"] },
  { code: "TH", name: "Thailand", dial: "+66", aliases: ["thai", "থাইল্যান্ড", "تايلاند"] },
  { code: "PH", name: "Philippines", dial: "+63", aliases: ["filipino", "philippine", "ফিলিপাইন", "الفلبين"] },
  { code: "VN", name: "Vietnam", dial: "+84", aliases: ["vietnamese", "ভিয়েতনাম", "فيتنام"] },
  { code: "MM", name: "Myanmar", dial: "+95", aliases: ["burma", "burmese", "মিয়ানমার", "ميانمار"] },
  { code: "UZ", name: "Uzbekistan", dial: "+998", aliases: ["uzbek", "أوزبكستان"] },
  { code: "KZ", name: "Kazakhstan", aliases: ["kazakh", "كازاخستان"] },
  { code: "AZ", name: "Azerbaijan", dial: "+994", aliases: ["azerbaijani", "أذربيجان"] },
  { code: "BR", name: "Brazil", dial: "+55", aliases: ["brazilian", "ব্রাজিল", "البرازيل"] },
  { code: "MX", name: "Mexico", dial: "+52", aliases: ["mexican", "মেক্সিকো", "المكسيك"] },
  { code: "AR", name: "Argentina", dial: "+54", aliases: ["argentine", "আর্জেন্টিনা", "الأرجنتين"] },
];

const BY_CODE = new Map();
const BY_ALIAS = new Map();
const BY_DIAL = new Map();

for (const item of COUNTRIES_LIST) {
  BY_CODE.set(item.code, item);
  BY_ALIAS.set(item.name.toLowerCase(), item);
  BY_ALIAS.set(item.code.toLowerCase(), item);
  for (const alias of item.aliases || []) {
    BY_ALIAS.set(alias.toLowerCase(), item);
  }
  if (item.dial) {
    BY_DIAL.set(item.dial, item);
  }
}

const SORTED_DIALS = Array.from(BY_DIAL.keys()).sort((a, b) => b.length - a.length);

function lookupCountryString(raw) {
  if (!raw || typeof raw !== "string") return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;

  if (/^[A-Za-z]{2}$/.test(trimmed)) {
    const byCode = BY_CODE.get(trimmed.toUpperCase());
    if (byCode) return byCode;
  }

  if (trimmed.startsWith("+")) {
    const cleanDial = trimmed.replace(/\s+/g, "");
    if (BY_DIAL.has(cleanDial)) return BY_DIAL.get(cleanDial);
    for (const prefix of SORTED_DIALS) {
      if (cleanDial.startsWith(prefix)) return BY_DIAL.get(prefix);
    }
  }

  const lower = trimmed.toLowerCase().replace(/\s+/g, " ");
  if (BY_ALIAS.has(lower)) return BY_ALIAS.get(lower);

  const stripped = lower.replace(/\([^)]*\)/g, "").trim();
  if (stripped && BY_ALIAS.has(stripped)) return BY_ALIAS.get(stripped);

  const parenMatch = trimmed.match(/\(([^)]+)\)/);
  if (parenMatch) {
    const inner = parenMatch[1].trim().toLowerCase();
    if (BY_ALIAS.has(inner)) return BY_ALIAS.get(inner);
  }

  return null;
}

/**
 * Resolves `{ country, countryCode }` from any user/application country props.
 */
export function resolveCountry({
  country = "",
  countryCode = "",
  countryOfResidence = "",
  nationality = "",
  dialCode = "",
  phone = "",
} = {}) {
  const rawCode = String(countryCode || "").trim();
  const strictIso = /^[A-Za-z]{2}$/.test(rawCode) ? rawCode : "";
  const dialFromCode = rawCode.startsWith("+") ? rawCode : "";

  const candidates = [
    strictIso,
    country,
    countryOfResidence,
    nationality,
    dialCode,
    dialFromCode,
    phone,
  ];

  for (const candidate of candidates) {
    const found = lookupCountryString(String(candidate || ""));
    if (found) {
      return {
        country: found.name,
        countryCode: found.code,
      };
    }
  }

  const rawCountry = String(country || countryOfResidence || "").trim();
  return {
    country: rawCountry,
    countryCode: strictIso ? strictIso.toUpperCase() : "",
  };
}

export function getFlagCdnUrl(countryCode) {
  const code = String(countryCode || "").trim().toLowerCase();
  if (!/^[a-z]{2}$/.test(code)) return "";
  return `https://flagcdn.com/${code}.svg`;
}
