/**
 * Centralized Site Configuration for Quraneon (কুরআনিয়ন)
 * Central source of truth for branding, identity, presence, courses, contact, metadata, documents, and data models.
 * Editing the brand constants below makes the entire platform 100% white-label and cloneable for any client madrasah.
 */

const BRAND_BN = "কুরআনিয়ন";
const BRAND_EN = "Quraneon";
const BRAND_AR = "قرآنيون";
const BRAND_EMAIL = "quraneonedu@gmail.com";
const BRAND_WHATSAPP = "+201556908399";
const BRAND_WHATSAPP_DIGITS = "201556908399";
const BRAND_DOMAIN = "quraneon.com";
const BRAND_URL = `https://${BRAND_DOMAIN}`;
const CERT_PREFIX = "QN";

export const siteConfig = {
  // Institutional Identity & Philosophy
  identity: {
    name: {
      bn: BRAND_BN,
      en: BRAND_EN,
      ar: BRAND_AR,
      shortBn: BRAND_BN,
      shortEn: BRAND_EN,
      shortAr: BRAND_AR,
    },
    instituteSubtitle: {
      en: "International Islamic Institute",
      bn: "আন্তর্জাতিক ইসলামিক ইনস্টিটিউট",
      ar: "معهد إسلامي دولي",
    },
    domain: BRAND_DOMAIN,
    siteUrl: BRAND_URL,
    tagline: {
      bn: "জ্ঞান, ঈমান ও উত্তম চরিত্র গঠনের এক আন্তর্জাতিক শিক্ষাঙ্গন",
      en: "Knowledge. Faith. Character.",
      ar: "صرح تعليمي دولي للعلم والإيمان وحسن الخلق",
    },
    secondaryTagline: {
      bn: "ইসলামিক জ্ঞানের এক আলোকিত প্রাঙ্গণ",
      en: "A Beacon of Islamic Knowledge",
      ar: "منارة للعلوم الإسلامية الأصيلة",
    },
    pledge: {
      bn: "আমাদের অঙ্গীকার: জ্ঞান, ঈমান ও উত্তম চরিত্রের সমন্বয়ে একটি আলোকিত মুসলিম সমাজ গঠনে অবদান রাখা।",
      en: "Our Commitment: Contributing to an enlightened Muslim society through the synthesis of knowledge, faith, and noble character.",
      ar: "التزامنا: المساهمة في بناء مجتمع مسلم مستنير يجمع بين العلم والإيمان والأخلاق النبيلة.",
    },
    description: {
      bn: `${BRAND_BN} (${BRAND_EN}) একটি আন্তর্জাতিক অনলাইনভিত্তিক ইসলামিক শিক্ষাপ্রতিষ্ঠান। পবিত্র কুরআন ও সুন্নাহর আলোকে বিশুদ্ধ ইসলামিক জ্ঞান প্রচার, নৈতিক ও চারিত্রিক উৎকর্ষ সাধন এবং বিশ্বব্যাপী মুসলিম জনগোষ্ঠীর জন্য মানসম্মত দ্বীনি শিক্ষার সুযোগ সৃষ্টি করাই এ প্রতিষ্ঠানের মূল উদ্দেশ্য। শিশু-কিশোর, তরুণ-তরুণী, প্রাপ্তবয়স্ক এবং উচ্চশিক্ষায় অধ্যয়নরত শিক্ষার্থীদের জন্য বয়স, যোগ্যতা ও প্রয়োজন অনুযায়ী বিভিন্ন স্তরের শিক্ষাকার্যক্রম পরিচালনা করা হয়। ইংরেজি, আরবি ও বাংলা—এই তিনটি ভাষায় শিক্ষার সুযোগ প্রদানের মাধ্যমে বিশ্বের বিভিন্ন দেশের শিক্ষার্থীদের কাছে ইসলামিক জ্ঞান সহজলভ্য করে তোলার উদ্যোগ গ্রহণ করা হয়েছে।`,
      en: `${BRAND_EN} is an International Islamic Institute dedicated to authentic online education in the Noble Quran, Hifz, Arabic Language, Fiqh, Aqeedah, and Islamic Studies for learners worldwide in English, Arabic, and Bengali.`,
      ar: `${BRAND_AR} (${BRAND_EN}) مؤسسة تعليمية إسلامية دولية عبر الإنترنت، تهدف إلى تقديم التعليم الإسلامي الأصيل القائم على القرآن الكريم والسنة النبوية للطلاب في جميع أنحاء العالم باللغات الإنجليزية والعربية والبنغالية.`,
    },
    logo: "/logo.jpeg",
    favicon: "/favicon.ico",
    establishedYear: 2026,
    founder: {
      name: "শায়েখ তারেক জামিল (হাফি)",
      nameEn: "Shaykh Tarek Jamil",
      nameAr: "الشيخ طارق جميل (حفظه الله)",
      roleBn: "চেয়ারম্যান",
      roleEn: "Chairman",
      roleAr: "رئيس مجلس الإدارة",
      bioBn: "প্রতিষ্ঠানের দিকনির্দেশনা, নীতি ও সার্বিক তত্ত্বাবধান।",
      bioEn: "Institutional guidance, policy formulation, and overall patron.",
      bioAr: "التوجيه المؤسسي وصياغة السياسات والإشراف العام.",
    },
    leadership: {
      chairman: {
        name: "শায়েখ তারেক জামিল (হাফি)",
        nameEn: "Shaykh Tarek Jamil",
        nameAr: "الشيخ طارق جميل (حفظه الله)",
        roleBn: "চেয়ারম্যান",
        roleEn: "Chairman",
        roleAr: "رئيس مجلس الإدارة",
        bioBn: "প্রতিষ্ঠানের দিকনির্দেশনা, নীতি ও সার্বিক তত্ত্বাবধান।",
        bioEn: "Institutional guidance, policy formulation, and overall patron.",
        bioAr: "التوجيه المؤسسي وصياغة السياسات والإشراف العام.",
      },
      facultyOverview: {
        bn: "দেশ-বিদেশের অভিজ্ঞ ও আন্তর্জাতিক সনদপ্রাপ্ত উস্তাদ এবং নারী শিক্ষার্থীদের জন্য নিবেদিত নারী শিক্ষিকাবৃন্দ।",
        en: "Internationally certified Ustadhs and dedicated female instructors for female learners.",
      },
    },
    languages: ["English", "العربية (Arabic)", "বাংলা (Bengali)"],
  },

  // Strictly 100% Online Institutional Presence (No fake physical address per doc spec)
  presence: {
    modeOfOperation: "100% Online",
    serviceArea: "Worldwide",
    learningEnvironment: "Online Classes & Distance Learning (One-to-One & Live Batches)",
    contactMethod: "Official Email & Website Portal",
    titleBn: "প্রাতিষ্ঠানিক উপস্থিতি (Institutional Presence)",
    titleEn: "Institutional Presence",
    summaryBn:
      `${BRAND_BN} (${BRAND_EN}) একটি সম্পূর্ণ অনলাইনভিত্তিক ও আন্তর্জাতিক প্রতিষ্ঠান। কোনো কাল্পনিক শারীরিক ঠিকানার পরিবর্তে বিশ্বের সকল দেশের শিক্ষার্থীদের জন্য আমাদের ডিজিটাল ক্লাসরুম উন্মুক্ত।`,
    summaryEn:
      `${BRAND_EN} is an online international Islamic institute, dedicated to making authentic Islamic education accessible to learners around the world.`,
  },



  // Contact Information
  contact: {
    email: BRAND_EMAIL,
    whatsapp: BRAND_WHATSAPP,
    whatsappNumberOnly: BRAND_WHATSAPP_DIGITS,
    phone: BRAND_WHATSAPP,
    supportHours: {
      bn: "২৪/৭ অনলাইন ও হোয়াটসঅ্যাপ সাপোর্ট",
      en: "24/7 Online & WhatsApp Support",
      ar: "دعم عبر الإنترنت وواتساب على مدار الساعة 24/7",
    },
    socialLinks: {
      facebook: "https://www.facebook.com/profile.php?id=61597142242586",
      youtube: "https://youtube.com",
      whatsapp: `https://wa.me/${BRAND_WHATSAPP_DIGITS}`,
      tiktok: "https://tiktok.com",
    },
  },

  // Official Bank Account (Shared by /donation and Course Enrollment Payment)
  paymentAccounts: {
    bank: {
      bankName: "The City Bank Limited",
      bankNameBn: "দ্য সিটি ব্যাংক লিমিটেড",
      accountName: "Tarek Jamil",
      accountNumber: "2104064602001",
      branchName: "Bandar Bazar / Sylhet",
      district: "Sylhet",
      accountTypeBn: "সঞ্চয়ী হিসাব",
    },
    mobileBanking: [],
  },

  // 4-Tone Blue Color System
  theme: {
    colors: {
      primary: "#0D47A1", // Deep Navy Blue — Navbar, Footer, h1/h2 headings, primary buttons
      accent: "#2196F3", // Vibrant Blue — CTAs like "এখনই কোর্সে ভর্তি হোন", active links, icons, badges
      secondary: "#90CAF9", // Soft Sky Blue — card borders, input focus rings, active tab indicators, table header borders
      surface: "#E3F2FD", // Ice Blue — page tint, alternating table rows, feature cards, notice banners
    },
  },

  // Centralized Certificates, Printable Documents, Ebooks, Donation & Page Metadata
  urls: {
    baseUrl: BRAND_URL,
    domain: BRAND_DOMAIN,
    verifyReportPath: "/verify-report",
  },

  certificates: {
    idPrefix: CERT_PREFIX,
    defaultCertificateId: `${CERT_PREFIX}-${new Date().getFullYear()}-0401`,
    fallbackCertificateId: `${CERT_PREFIX}-CERT`,
    sampleCertificateId: `${CERT_PREFIX}-2026-0001`,
    placeholderCertificateId: `${CERT_PREFIX}-2026-0401`,
    documentTitleFallback: BRAND_EN,
  },

  documents: {
    voucherHeaderEn: BRAND_EN,
    voucherHeaderBn: BRAND_BN,
    voucherHeaderAr: BRAND_AR,
    voucherSubtitleBn: "১০০% অনলাইনভিত্তিক আন্তর্জাতিক ইসলামিক শিক্ষা প্ল্যাটফর্ম",
    voucherSubtitleEn: "100% Online International Islamic Education Platform",
    voucherSubtitleAr: "منصة تعليمية إسلامية دولية عبر الإنترنت 100%",
    reportSealInstituteBn: BRAND_BN,
    teacherLeavePolicyHeadingBn: `${BRAND_BN} — শিক্ষক ছুটির প্রাতিষ্ঠানিক নীতিমালা`,
    enrollmentPolicyPrefixBn: `আমি ${BRAND_BN}-এর`,
  },

  donation: {
    whatsappPrefillMessageBn: `আসসালামু আলাইকুম। আমি ${BRAND_BN}-এ সাদাকাহ পাঠিয়েছি। আমার ট্রানজেকশন আইডি নিচে দেওয়া হলো:`,
    emailReceiptSubjectBn: "সাদাকাহ অনুদানের তথ্য ও রসিদ আবেদন",
  },

  ebookAuthors: {
    educationPanel: `${BRAND_BN} শিক্ষা প্যানেল`,
    researchDepartment: `${BRAND_BN} গবেষণা বিভাগ`,
    teacherCouncil: `${BRAND_BN} শিক্ষক পরিষদ`,
    defaultAuthor: `${BRAND_BN} শিক্ষা প্যানেল`,
  },

  demoAccounts: {
    emailDomain: BRAND_DOMAIN,
  },

  pageMetadata: {
    career: {
      title: `Careers & Faculty Recruitment | ${BRAND_EN}`,
    },
    contact: {
      title: `Contact Us | ${BRAND_EN}`,
    },
    donation: {
      title: `Sadaqah & Donations | ${BRAND_EN}`,
    },
    ebooks: {
      title: `Digital E-Books Library | ${BRAND_EN}`,
    },
    faq: {
      title: `Frequently Asked Questions (FAQ) | ${BRAND_EN}`,
    },
    policies: {
      title: `Institutional Policies & Guidelines | ${BRAND_EN}`,
      description: `Admission policies, student code of conduct, and faculty guidelines at ${BRAND_EN}.`,
    },
    adminCertificates: {
      title: `Certificate Generator & Registry | ${BRAND_EN}`,
    },
    adminFinance: {
      title: `Accounts & Finance Ledger | ${BRAND_EN}`,
    },
    adminFinanceCategory: {
      title: `Finance Category Management | ${BRAND_EN}`,
    },
    adminFinanceReports: {
      title: `Monthly Financial Report | ${BRAND_EN} Admin`,
    },
    adminStudentFees: {
      title: `Student Monthly Fee Tracker | ${BRAND_EN} Admin`,
    },
    adminMySalary: {
      title: `My Salary History | ${BRAND_EN} Admin`,
    },
    adminPayroll: {
      title: `Teacher Hourly Payroll | ${BRAND_EN} Admin`,
    },
    adminSadaqah: {
      title: `Sadaqah & Bank Accounts | ${BRAND_EN} Admin`,
    },
    adminGallery: {
      title: `Photo & Video Gallery Management | ${BRAND_EN}`,
    },
    adminReviews: {
      title: `Reviews & Testimonials Management | ${BRAND_EN}`,
    },
    adminEbooks: {
      title: `E-Books Library Management | ${BRAND_EN}`,
    },
    adminNotices: {
      title: `Notice Management | ${BRAND_EN}`,
    },
    teacherNotices: {
      title: `Notice Board | ${BRAND_EN} Teacher Portal`,
    },
    studentNotices: {
      title: `Notice Board | ${BRAND_EN} Student Portal`,
    },
    adminStudentStatus: {
      title: `Student Active / Inactive Control | ${BRAND_EN}`,
    },
    messages: {
      title: `Messages & Communication | ${BRAND_EN}`,
    },
    studentFinance: {
      title: `Fee & Payment History | ${BRAND_EN} Student Portal`,
    },
    teacherFinance: {
      title: `Salary & Honorarium Statement | ${BRAND_EN} Teacher Portal`,
    },
    verifyReport: {
      title: `Verify Official Monthly Progress Report | ${BRAND_EN}`,
      description: `Official guardian monthly progress report verification portal for ${BRAND_EN}.`,
    },
  },

  // Strictly 3 Core Courses (with USD pricing)
  courses: [
    {
      id: "quran-foundations",
      slug: "quran-foundations",
      titleBn: "কুরআন পাঠের ভিত্তি",
      titleEn: "Quran Reading Foundations",
      department: "কুরআন শিক্ষা বিভাগ",
      badge: "অনলাইন লাইভ • প্রাথমিক স্তর",
      level: "Beginner",
      classDuration: "৪৫ মিনিট",
      // hourlyFee: "$7",
      // monthlyFee: "$63",
      // fee: "$63 ($7/ঘণ্টা)",
      // currency: "USD",
      duration: "৩ মাস (৩৬টি ক্লাস)",
      lessons: "৩৬টি লাইভ ওয়ান টু ওয়ান ক্লাস",
      schedule: "সপ্তাহে ৪ দিন (সুবিধাজনক সময়)",
      classPlatform: "গুগল মিট / জুম লাইভ (ওয়ান টু ওয়ান)",
      batchSize: "ওয়ান টু ওয়ান ব্যক্তিগত যত্ন ও মাশক",
      instructor: "অভিজ্ঞ আন্তর্জাতিক ক্বারী টিম",
      instructorBio: "তাজবীদ ও মাখরাজে আন্তর্জাতিক সনদপ্রাপ্ত প্রশিক্ষক",
      specialProvision: "শিশুদের ও নতুনদের জন্য সহজ পাঠদান ও পৃথক সময়",
      shortDesc: "আরবি হরফ চেনা, সঠিক উচ্চারণ ও মাখরাজ শেখা এবং কুরআন পাঠের প্রাথমিক অনুশীলন।",
      fullDesc:
        "শিশু ও বয়স্ক শিক্ষার্থীদের জন্য গোড়া থেকে বিশুদ্ধ কুরআন তিলাওয়াত শেখার পূর্ণাঙ্গ আন্তর্জাতিক কোর্স। আরবি ২৯টি হরফের সঠিক মাখরাজ, সিফাত, হরকত, তানভীন, মাদ ও গুন্নাহর ব্যবহারিক নিয়ম হাতে-কলমে অনুশীলন করিয়ে শুদ্ধ তিলাওয়াতের উপযোগী করে তোলা হয়।",
      syllabus: [
        "আরবি ২৯টি হরফের সঠিক মাখরাজ (উচ্চারণস্থান) ও সিফাত পরিচিতি",
        "হরকত (যবর, যের, পেশ) ও তানভীন (দুই যবর, দুই যের, দুই পেশ)-এর সহীহ উচ্চারণ",
        "জযম ও তাশদীদের ব্যবহারিক মাশক ও বানান অনুশীলন",
        "মাদ (টান) ও গুন্নাহর মৌলিক নীতিমালা এবং মাত্রা নির্ধারণ",
        "নূন সাকিন ও তানভীনের ৪টি বিধান (ইযহার, ইদগাম, ইকলাব, ইখফা)",
        "মীম সাকিনের নিয়মাবলি এবং ওয়াকফের (থামা) প্রাথমিক নিয়ম",
        "ছোট ছোট কুরআনিক শব্দ ও আয়াত বানান করে সরাসরি পড়ার দক্ষতা অর্জন",
        "দৈনন্দিন জীবনের প্রয়োজনীয় মাসনুন দোয়া, অজু-নামাজের দোয়া ও ছোট সূরা",
      ],
      features: [
        "৪৫ মিনিটের সরাসরি ইন্টারঅ্যাক্টিভ ওয়ান টু ওয়ান লাইভ ক্লাস",
        "ওয়ান টু ওয়ান মাশক সেশন ও প্রতিদিনের ভুল সংশোধন",
        "ডিজিটাল কালার-কোডেড নূরানী কায়দা ও ওয়ার্কশিট পিডিএফ",
        "পুরুষ ও মহিলা শিক্ষার্থীদের জন্য সম্পূর্ণ স্বতন্ত্র ব্যাচ ও শিক্ষক",
        "অভিভাবকদের জন্য নিয়মিত অগ্রগতি রিপোর্ট ও লগবুক",
        "কোর্স সমাপনী মূল্যায়ন পরীক্ষা ও আন্তর্জাতিক মানের সার্টিফিকেট",
      ],
      requirements: "স্মার্টফোন/কম্পিউটার, ইন্টারনেট সংযোগ এবং নিয়মিত ক্লাসে উপস্থিত থাকার মানসিকতা।",
      image:
        "https://images.unsplash.com/photo-1609599006353-e629aaabfeae?q=80&w=600&auto=format&fit=crop",
    },
    {
      id: "recitation-tajweed",
      slug: "recitation-tajweed",
      titleBn: "কুরআন তিলাওয়াত ও তাজবিদ",
      titleEn: "Quran Recitation & Tajweed",
      department: "কুরআন শিক্ষা বিভাগ",
      badge: "অনলাইন লাইভ • মধ্যম স্তর",
      level: "Intermediate",
      classDuration: "৪৫ মিনিট",
      hourlyFee: "$8",
      monthlyFee: "$72",
      fee: "$72 ($8/ঘণ্টা)",
      currency: "USD",
      duration: "৬ মাস (৭২টি ক্লাস)",
      lessons: "৭২টি লাইভ ও মাশক ক্লাস",
      schedule: "সপ্তাহে ৩ দিন (সুবিধাজনক সময়)",
      classPlatform: "গুগল মিট / জুম লাইভ",
      batchSize: "ওয়ান টু ওয়ান বা সর্বোচ্চ ৩-৫ জন",
      instructor: "আন্তর্জাতিক সনদপ্রাপ্ত ক্বারী ও ক্বারিয়াহ টিম",
      instructorBio: "আন্তর্জাতিক ক্বিরাত প্রতিযোগিতার অভিজ্ঞ শিক্ষকবৃন্দ",
      specialProvision: "নারী শিক্ষার্থীদের জন্য সম্পূর্ণ পৃথক নারী শিক্ষিকা পরিচালিত স্বতন্ত্র ব্যাচ",
      shortDesc: "তাজবিদের নিয়ম মেনে শুদ্ধভাবে কুরআন তিলাওয়াত, নিয়মিত অনুশীলন ও শিক্ষকের মাধ্যমে সংশোধন।",
      fullDesc:
        "যাদের আরবি হরফ চেনা আছে কিন্তু তিলাওয়াতে জড়তা বা টান-গুন্নাহর ভুল রয়েছে, তাদের জন্য এই কোর্স। মাখরাজ ও সিফাতের পুঙ্খানুপুঙ্খ অনুশীলনের মাধ্যমে পূর্ণাঙ্গ আম্মা-পারা বিশুদ্ধ লয় ও তারতীলের সাথে তিলাওয়াত শেখানো হয়। নারী শিক্ষার্থীদের জন্য রয়েছে আন্তর্জাতিক সনদপ্রাপ্ত নারী শিক্ষিকা পরিচালিত স্বতন্ত্র ব্যবস্থা।",
      syllabus: [
        "সিফাতে লাযিমাহ ও সিফাতে আরিযাহর গভীর প্রয়োগ",
        "মাদ্দের প্রকারভেদ (মাদে আসলী ও মাদে ফারঈ) এবং নিখুঁত হরকত পরিমাপ",
        "নূন সাকিন, তানভীন ও মীম সাকিনের উচ্চতর নিয়মাবলি",
        "র (Ra) ও লাম (Lam)-এর পুর (মোটা) ও বারিক (চিকন) পড়ার নিয়ম",
        "ওয়াকফ (থামা) ও ইবতিদা (শুরু করা)-এর নিখুঁত বিধান ও চিহ্ন পরিচিতি",
        "সূরা ফাতিহা থেকে সূরা নাস পর্যন্ত প্রতিটি সূরার শব্দে শব্দে তিলাওয়াত ও মাশক",
        "তারতীল ও সুরের সৌন্দর্যসহ কুরআন তিলাওয়াতের বিশেষ কলাকৌশল",
        "নামাজের ফরজ, ওয়াজিব ও তিলাওয়াতে সিজদার আয়াতসমূহ বিশ্লেষণ",
      ],
      features: [
        "৪৫ মিনিটের ইন্টারঅ্যাক্টিভ লাইভ ওয়ান টু ওয়ান লেসন",
        "নারী শিক্ষার্থীদের জন্য সম্পূর্ণ পর্দা বজায় রেখে নারী শিক্ষিকা দ্বারা পাঠদান",
        "আন্তর্জাতিক মানের ক্বারীগণের প্রত্যক্ষ তত্ত্বাবধান",
        "ক্লাসের পর ব্যক্তিগত উচ্চারণ সংশোধনের অডিও ফিডব্যাক",
        `${BRAND_BN} ভেরিফাইড সনদপত্র`,
      ],
      requirements: "নূরানী কায়দা সমাপ্ত বা সাধারণ হরফ চেনার প্রাথমিক জ্ঞান আবশ্যক।",
      image:
        "https://images.unsplash.com/photo-1584286595398-a59f21d313f5?q=80&w=600&auto=format&fit=crop",
    },
    {
      id: "quran-hifz",
      slug: "quran-hifz",
      titleBn: "হিফজুল কুরআন কর্মসূচি",
      titleEn: "Quran Memorization Program (Hifz)",
      department: "হিফজুল কুরআন বিভাগ",
      badge: "দৈনিক ওয়ান টু ওয়ান লাইভ • অ্যাডভান্সড",
      level: "Personalized",
      classDuration: "৪৫ মিনিট",
      // hourlyFee: "$10",
      // monthlyFee: "$90",
      // fee: "$90 ($10/ঘণ্টা)",
      // currency: "USD",
      duration: "১-২ বছর (নমনীয় অগ্রগতি)",
      lessons: "সপ্তাহে ৫ দিন দৈনিক একক সেশন",
      schedule: "সপ্তাহে ৫ দিন",
      classPlatform: "গুগল মিট / জুম লাইভ (ওয়ান টু ওয়ান)",
      batchSize: "ওয়ান টু ওয়ান একক মেন্টরিং (একক শিক্ষার্থী)",
      instructor: "আন্তর্জাতিক হাফেজ ও ক্বারী পরিষদ",
      instructorBio: "আন্তর্জাতিক পুরস্কারপ্রাপ্ত ও সনদপ্রাপ্ত হাফেজে কুরআন প্রশিক্ষক",
      specialProvision: "অভিভাবকের জন্য নিয়মিত অগ্রগতি রিপোর্ট ও রিয়েল-টাইম লগবুক",
      shortDesc: "অভিজ্ঞ শিক্ষকের ব্যক্তিগত তত্ত্বাবধানে কুরআন মুখস্থ, নিয়মিত পুনরাবৃত্তি ও অগ্রগতি পর্যবেক্ষণ।",
      fullDesc:
        "ব্যক্তিগত যত্ন ও আন্তর্জাতিক হিফজ পদ্ধতিতে পরিচালিত অনলাইন হিফজ প্রোগ্রাম। দৈনিক নতুন সবক মুখস্থ, সাতপাক (সাম্প্রতিক পড়া) ও আমুখতা (পূর্বের পড়া) তদারকির বৈজ্ঞানিক পদ্ধতিতে কুরআন স্মৃতিতে দীর্ঘমেয়াদে সংরক্ষিত রাখা হয়। দেশি ও প্রবাসী শিক্ষার্থীদের জন্য রয়েছে নমনীয় সময়সূচি।",
      syllabus: [
        "দৈনিক নতুন সবক (নতুন পৃষ্ঠা বা আয়াত মুখস্থকরণ ও শিক্ষকের কাছে পেশ)",
        "সাতপাক (বিগত ৭ দিনের মুখস্থ অংশ দৈনিক পুনরাবৃত্তি ও ত্রুটিমুক্তকরণ)",
        "আমুখতা (অতীতের মুখস্থকৃত সকল পারার সুশৃঙ্খল রুটিনভিত্তিক রিভিশন)",
        "মুতাশাবিহাত (কুরআনের সদৃশ বা মিলযুক্ত আয়াতসমূহ) শনাক্তকরণ ও সহজ টেকনিক",
        "তাজবীদ ও তারতীলের সাথে নিখুঁত লাহনে তিলাওয়াত অনুশীলন",
        "প্রতি পারা সমাপ্তির পর নিবিড় পারা পরীক্ষা ও সার্টিফিকেট",
        "পূর্ণাঙ্গ ৩০ পারা হিফজ সমাপ্তির পর আন্তর্জাতিক মানের সমাপনী পরীক্ষা ও সনদপত্র",
      ],
      features: [
        "৪৫ মিনিটের ওয়ান টু ওয়ান একক মেন্টরিং ও শিক্ষার্থী-কেন্দ্রিক পাঠদান",
        "অভিভাবকদের জন্য প্রতিদিনের রিয়েল-টাইম অগ্রগতি রিপোর্ট ও লগবুক",
        "আন্তর্জাতিক সনদপ্রাপ্ত অভিজ্ঞ হাফেজে কুরআন শিক্ষক",
        "নমনীয় সময়সূচি (দেশি ও প্রবাসী শিক্ষার্থীদের সময় অঞ্চলের উপযোগী)",
        "মানসিক চাপমুক্ত উৎসাহব্যঞ্জক ও আনন্দময় ইসলামি পরিবেশ",
        "আন্তর্জাতিক হিফজ সনদপত্র",
      ],
      requirements: "সহীহ-শুদ্ধভাবে নাযেরা তিলাওয়াত সম্পন্ন থাকতে হবে এবং নিয়মিত মুখস্থের সময় দিতে হবে।",
      image:
        "https://images.unsplash.com/photo-1577896851231-70ef18881754?q=80&w=600&auto=format&fit=crop",
    },
  ],

  // Centralized Course Departments / Bivag (Shared by Admin & Teacher Course Forms + Public Filters)
  courseDepartments: [
    { value: "আকীদা ও ফালসাফা", labelBn: "আকীদা ও ফালসাফা", labelEn: "Aqidah & Falsafa", labelAr: "العقيدة والفلسفة" },
    { value: "তাফসীর", labelBn: "তাফসীর", labelEn: "Tafsir", labelAr: "التفسير" },
    { value: "হাদীস", labelBn: "হাদীস", labelEn: "Hadith", labelAr: "الحديث الشريف" },
    { value: "ফিকহ ও উসূলে ফিকহ", labelBn: "ফিকহ ও উসূলে ফিকহ", labelEn: "Fiqh & Usul al-Fiqh", labelAr: "الفقه وأصول الفقه" },
    { value: "নাহু ও ছরফ", labelBn: "নাহু ও ছরফ", labelEn: "Nahu & Sarf", labelAr: "النحو والصرف" },
    { value: "হিফজুল কুরআন", labelBn: "হিফজুল কুরআন", labelEn: "Hifzul Quran", labelAr: "تحفيظ القرآن الكريم" },
    { value: "মাআনিল কুরআন / কুরআন অনুবাদ", labelBn: "মাআনিল কুরআন / কুরআন অনুবাদ", labelEn: "Ma'anil Quran", labelAr: "معاني القرآن الكريم" },
    { value: "সীরাত ও ইসলামি ইতিহাস", labelBn: "সীরাত ও ইসলামি ইতিহাস", labelEn: "Sirat & Islamic History", labelAr: "السيرة والتاريخ الإسلامي" },
    { value: "শিশুদের কুরআনিক শিক্ষা", labelBn: "শিশুদের কুরআনিক শিক্ষা", labelEn: "Children's Quranic Education", labelAr: "تعليم القرآن للأطفال" },
    { value: "কুরআন শিক্ষা বিভাগ", labelBn: "কুরআন শিক্ষা বিভাগ", labelEn: "Quran Education", labelAr: "قسم تعليم القرآن" },
    { value: "তাজবীদুল কুরআন বিভাগ", labelBn: "তাজবীদুল কুরআন বিভাগ", labelEn: "Tajweedul Quran", labelAr: "قسم تجويد القرآن" },
    { value: "আন্তর্জাতিক হিফজুল কুরআন বিভাগ", labelBn: "আন্তর্জাতিক হিফজুল কুরআন বিভাগ", labelEn: "International Hifzul Quran", labelAr: "القسم الدولي لتحفيظ القرآن" },
    { value: "হিফজুল কুরআন বিভাগ", labelBn: "হিফজুল কুরআন বিভাগ", labelEn: "Hifzul Quran Department", labelAr: "قسم تحفيظ القرآن" },
    { value: "আরবি ভাষা ও ব্যাকরণ বিভাগ", labelBn: "আরবি ভাষা ও ব্যাকরণ বিভাগ", labelEn: "Arabic Language & Grammar", labelAr: "قسم اللغة العربية وقواعدها" },
    { value: "ইসলামিক স্টাডিজ ও ফিকহ বিভাগ", labelBn: "ইসলামিক স্টাডিজ ও ফিকহ বিভাগ", labelEn: "Islamic Studies & Fiqh", labelAr: "قسم الدراسات الإسلامية والفقه" },
  ],

  // 6 Academic Departments from doc Section 07 (Pure Bengali)
  departmentsIntro: `${BRAND_BN}-এ ইসলামিক জ্ঞানের বিভিন্ন শাখায় সুশৃঙ্খল শিক্ষাব্যবস্থা গড়ে তোলার লক্ষ্যে নিম্নলিখিত বিভাগসমূহ পরিচালনার পরিকল্পনা রয়েছে।`,
  departments: [
    {
      id: "dept-quran",
      nameBn: "কুরআন শিক্ষা বিভাগ",
      nameEn: "Department of Quran Studies",
      topics: ["কুরআন পাঠ", "তাজবিদ", "হিফজুল কুরআন", "তাফসির", "উলুমুল কুরআন"],
    },
    {
      id: "dept-hadith",
      nameBn: "হাদিস শিক্ষা বিভাগ",
      nameEn: "Department of Hadith Studies",
      topics: ["হাদিস অধ্যয়ন", "নির্বাচিত হাদিস সংকলন", "উসুলুল হাদিস", "হাদিসের ব্যাখ্যা ও বিশ্লেষণ"],
    },
    {
      id: "dept-arabic",
      nameBn: "আরবি ভাষা বিভাগ",
      nameEn: "Department of Arabic Language",
      topics: ["আরবি ব্যাকরণ (নাহু)", "আরবি রূপতত্ত্ব (ছরফ)", "আরবি কথোপকথন", "আরবি পঠন ও লিখন"],
    },
    {
      id: "dept-fiqh",
      nameBn: "ইসলামী আইন ও ফিকহ বিভাগ",
      nameEn: "Department of Islamic Jurisprudence",
      topics: ["ফিকহ", "উসুলুল ফিকহ", "ইসলামী আকিদা", "সমসাময়িক ফিকহ অধ্যয়ন"],
    },
    {
      id: "dept-studies",
      nameBn: "ইসলামিক স্টাডিজ বিভাগ",
      nameEn: "Department of Islamic Studies",
      topics: ["সিরাতুন্নবী ﷺ", "ইসলামের ইতিহাস", "ইসলামী সভ্যতা ও সংস্কৃতি", "ইসলামী নীতিশাস্ত্র ও আখলাক", "দাওয়াহ অধ্যয়ন"],
    },
    {
      id: "dept-research",
      nameBn: "গবেষণা ও প্রকাশনা বিভাগ",
      nameEn: "Department of Research & Publications",
      topics: ["ইসলামিক গবেষণা", "একাডেমিক রচনা ও প্রবন্ধ", "গবেষণা প্রকাশনা", "ডিজিটাল ইসলামিক লাইব্রেরি"],
    },
  ],

  // 7 Educational Programs from doc Section 08 (Pure Bengali)
  programs: [
    {
      id: "prog-kids",
      titleBn: "শিশু ইসলামিক শিক্ষা কর্মসূচি",
      descBn: "শিশুদের জন্য কুরআন শিক্ষা, ছোট সূরা, প্রয়োজনীয় দোয়া, নামাজ, ইসলামী আদব ও মৌলিক আকিদা শিক্ষা।",
    },
    {
      id: "prog-junior",
      titleBn: "কিশোর ইসলামিক শিক্ষা কর্মসূচি",
      descBn: "কিশোর-কিশোরীদের জন্য কুরআন, তাজবিদ, আকিদা, ফিকহ, সিরাত ও মৌলিক ইসলামিক জ্ঞান।",
    },
    {
      id: "prog-youth",
      titleBn: "তরুণ ইসলামিক স্টাডিজ কর্মসূচি",
      descBn: "তরুণ শিক্ষার্থীদের জন্য তুলনামূলক গভীর ইসলামিক শিক্ষা, আরবি ভাষা, হাদিস, ফিকহ ও সমসাময়িক বিষয়াবলি।",
    },
    {
      id: "prog-adult",
      titleBn: "প্রাপ্তবয়স্ক ইসলামিক শিক্ষা কর্মসূচি",
      descBn: "প্রাপ্তবয়স্কদের জন্য প্রয়োজনভিত্তিক ইসলামিক শিক্ষা, কুরআন পাঠ, তাজবিদ, দৈনন্দিন মাসআলা ও জ্ঞানচর্চা।",
    },
    {
      id: "prog-advanced",
      titleBn: "উচ্চতর ইসলামিক শিক্ষা কর্মসূচি",
      descBn: "যোগ্য ও প্রস্তুত শিক্ষার্থীদের জন্য তাফসির, হাদিস, ফিকহ, উসুল ও অন্যান্য উচ্চতর ইসলামিক বিষয়ে অধ্যয়ন।",
    },
    {
      id: "prog-arabic",
      titleBn: "আরবি ভাষা শিক্ষা কর্মসূচি",
      descBn: "আরবি ভাষা শেখার জন্য প্রাথমিক, মধ্যম ও উচ্চতর পর্যায়ের পৃথক শিক্ষাকার্যক্রম।",
    },
    {
      id: "prog-special",
      titleBn: "বিশেষ কোর্স ও কর্মশালা",
      descBn: "নির্দিষ্ট বিষয়ভিত্তিক স্বল্পমেয়াদি কোর্স, সেমিনার, ওয়েবিনার ও প্রশিক্ষণ কর্মসূচি।",
    },
  ],

  // Core Values from doc Section 05
  coreValues: [
    { title: "Authenticity", bn: "বিশুদ্ধতা", desc: "কুরআন ও সুন্নাহর নির্ভরযোগ্য শিক্ষার ভিত্তিতে ইসলামিক জ্ঞান পরিবেশন করা।" },
    { title: "Excellence", bn: "উৎকর্ষ", desc: "শিক্ষার মান, পাঠদান পদ্ধতি ও প্রাতিষ্ঠানিক কার্যক্রমে উৎকর্ষ অর্জনের চেষ্টা করা।" },
    { title: "Integrity", bn: "সততা ও বিশ্বস্ততা", desc: "প্রতিষ্ঠানের প্রতিটি কার্যক্রমে সততা, স্বচ্ছতা ও দায়িত্বশীলতা বজায় রাখা।" },
    { title: "Knowledge", bn: "জ্ঞানচর্চা", desc: "জ্ঞান অর্জন, অনুধাবন, গবেষণা ও প্রচারের প্রতি আগ্রহ সৃষ্টি করা।" },
    { title: "Character", bn: "চারিত্রিক উৎকর্ষ", desc: "শিক্ষার্থীদের মধ্যে উত্তম আখলাক, শিষ্টাচার ও নৈতিক মূল্যবোধ গড়ে তোলা।" },
    { title: "Respect", bn: "পারস্পরিক সম্মান", desc: "শিক্ষক, শিক্ষার্থী ও অভিভাবকদের মধ্যে সম্মান ও সহযোগিতার পরিবেশ তৈরি করা।" },
    { title: "Accessibility", bn: "সহজলভ্যতা", desc: "বিশ্বের বিভিন্ন প্রান্তের মানুষের জন্য ইসলামিক শিক্ষার সুযোগ সহজলভ্য করা।" },
    { title: "Responsibility", bn: "দায়িত্বশীলতা", desc: "শিক্ষা, সমাজ ও মানবতার প্রতি দায়িত্বশীল মনোভাব গড়ে তোলা।" },
  ],

  // Global Teacher Qualification Options from doc
  // Teacher Educational Qualifications from doc (Pure Bengali)
  teacherQualifications: [
    "প্রাথমিক শিক্ষা",
    "মাধ্যমিক / এসএসসি সমমান",
    "উচ্চ মাধ্যমিক / এইচএসসি সমমান",
    "স্নাতক (ব্যাচেলর)",
    "স্নাতকোত্তর (মাস্টার্স)",
    "পিএইচডি / ডক্টরেট",
    "দাওরায়ে হাদীস (কওমি মাদরাসা)",
    "মুফতি / উচ্চতর উলুম",
    "বিশেষায়িত ইসলামিক সার্টিফিকেশন",
    "কুরআন, হাদিস বা ইসলামিক শাস্ত্রে ইজাযত / সনদ",
    "অন্যান্য প্রাসঙ্গিক যোগ্যতা",
  ],

  // Relevant Fields of Study from doc (Pure Bengali)
  fieldsOfStudy: [
    "কুরআন ও কিরাত",
    "হাদিস শাস্ত্র",
    "ইসলামী ফিকহ",
    "ইসলামী আকিদা",
    "আরবি ভাষা ও সাহিত্য",
    "ইসলামিক স্টাডিজ",
    "শরিয়াহ শাস্ত্র",
    "শিক্ষা ও শিক্ষাদান",
    "অন্যান্য প্রাসঙ্গিক ক্ষেত্র",
  ],

  // Teacher Readiness Questionnaire Config from doc
  teacherQuestionnaire: {
    hoursAvailable: [
      "১–২ ঘণ্টা",
      "২–৪ ঘণ্টা",
      "৪–৬ ঘণ্টা",
      "৬ ঘণ্টার বেশি",
      "প্রয়োজন অনুযায়ী / সময় নমনীয়",
    ],
    devices: [
      "ল্যাপটপ",
      "ডেস্কটপ কম্পিউটার",
      "ট্যাবলেট",
      "স্মার্টফোন",
      "হেডফোন / মাইক্রোফোন",
      "ওয়েবক্যাম",
    ],
    internetQuality: [
      "অত্যন্ত ভালো",
      "ভালো",
      "মোটামুটি",
      "দুর্বল / অনিয়মিত",
    ],
    environment: [
      "হ্যাঁ, আলাদা পাঠদানের কক্ষ রয়েছে।",
      "হ্যাঁ, নিরিবিলি পরিবেশ রয়েছে।",
      "কখনো পাওয়া যায়, কখনো যায় না।",
      "না।",
    ],
    techSkills: [
      "Zoom / Google Meet পরিচালনা",
      "ডিজিটাল হোয়াইটবোর্ড ব্যবহার",
      "স্ক্রিন শেয়ারিং",
      "PowerPoint প্রেজেন্টেশন তৈরি",
      "অনলাইন ক্লাস পরিচালনা ও নিয়ন্ত্রণ",
      "শিক্ষার্থীদের অনলাইন মূল্যায়ন",
      "কম্পিউটারের সাধারণ ব্যবহার",
    ],
    specialSkills: [
      "কুরআন তিলাওয়াত ও তাজবিদ শিক্ষা",
      "হিফজ ও মুখস্থকরণে সহায়তা",
      "আরবি ভাষায় কথোপকথন শেখানো",
      "অনুবাদ ও ব্যাখ্যা প্রদান",
      "পাঠ পরিকল্পনা তৈরি",
      "শিক্ষার্থীদের ব্যক্তিগতভাবে পাঠদান ও দিকনির্দেশনা",
      "শিক্ষার্থীদের অগ্রগতি মূল্যায়ন",
    ],
    multiculturalComfort: [
      "হ্যাঁ",
      "না",
      "প্রয়োজনীয় দিকনির্দেশনা পেলে পারব।",
    ],
  },

  // Teacher Recruitment Policy (Doc verbatim specification)
  teacherRecruitmentPolicy: {
    titleEn: "Teacher Recruitment Policy",
    titleBn: "শিক্ষক নিয়োগনীতি",
    badge: "নিয়োগ নীতিমালা",
    leadStatement: `${BRAND_BN} বিশ্বাস করে, একটি মানসম্মত শিক্ষাপ্রতিষ্ঠানের অন্যতম প্রধান ভিত্তি হলো যোগ্য, দক্ষ, আমানতদার ও দায়িত্বশীল শিক্ষক।`,
    leadIn: "শিক্ষক নিয়োগের ক্ষেত্রে নিম্নলিখিত বিষয়গুলো গুরুত্ব পাবে—",
    points: [
      {
        id: 1,
        numBn: "১",
        text: "সংশ্লিষ্ট বিষয়ে প্রয়োজনীয় ইসলামিক ও একাডেমিক যোগ্যতা।",
      },
      {
        id: 2,
        numBn: "২",
        text: "নির্ভরযোগ্য শিক্ষাপ্রতিষ্ঠানে অধ্যয়ন ও শিক্ষাগত অভিজ্ঞতা।",
      },
      {
        id: 3,
        numBn: "৩",
        text: "পাঠদানের দক্ষতা ও বিষয়বস্তুর যথাযথ অনুধাবন।",
      },
      {
        id: 4,
        numBn: "৪",
        text: "উত্তম আখলাক, দায়িত্বশীলতা ও পেশাগত শৃঙ্খলা।",
      },
      {
        id: 5,
        numBn: "৫",
        text: "শিক্ষার্থীদের সঙ্গে সুন্দর ও সম্মানজনক আচরণ।",
      },
      {
        id: 6,
        numBn: "৬",
        text: "অনলাইন শিক্ষাদানে প্রয়োজনীয় প্রযুক্তিগত দক্ষতা, ডিভাইসের পাশাপাশি ভালো নেট রাখতে হবে।",
      },
      {
        id: 7,
        numBn: "৭",
        text: "ইংরেজি, আরবি অথবা বাংলা ভাষায় পাঠদানের সক্ষমতা, সংশ্লিষ্ট পদের প্রয়োজন অনুযায়ী।",
      },
      {
        id: 8,
        numBn: "৮",
        text: "শিশুদের শিক্ষাদানের ক্ষেত্রে বিশেষ প্রশিক্ষণ ও নিরাপত্তাবিষয়ক নীতিমালা অনুসরণ।",
      },
      {
        id: 9,
        numBn: "৯",
        text: "শিক্ষকদের কাজের মান নিয়মিত পর্যালোচনা ও প্রয়োজনীয় প্রশিক্ষণের ব্যবস্থা।",
      },
      {
        id: 10,
        numBn: "১০",
        text: "কর্তৃপক্ষের প্রোগ্রাম ও মিটিং যথাসময়ে উপস্থিত থাকতে হবে।",
      },
    ],
  },

  // 1. Admission Policy (Doc verbatim specification)
  admissionPolicy: {
    headingEn: "Admission Policy",
    headingBn: "ভর্তি নীতিমালা",
    badge: "ভর্তি নির্দেশিকা",
    intro: `${BRAND_BN}-এ শিক্ষার্থীদের জন্য একটি সহজ, স্বচ্ছ ও সুশৃঙ্খল ভর্তি ব্যবস্থা গড়ে তোলা হবে।`,
    points: [
      {
        id: 1,
        numBn: "১",
        text: "নির্ধারিত ভর্তি ফরম পূরণের মাধ্যমে শিক্ষার্থীরা আবেদন করতে পারবে।",
      },
      {
        id: 2,
        numBn: "২",
        text: "শিক্ষার্থীর বয়স, পূর্ববর্তী শিক্ষাগত যোগ্যতা ও কোর্সের ধরন অনুযায়ী ভর্তি বিবেচনা করা হবে।",
      },
      {
        id: 3,
        numBn: "৩",
        text: "প্রয়োজন অনুযায়ী শিক্ষার্থীর প্রাথমিক জ্ঞান যাচাইয়ের ব্যবস্থা থাকবে।",
      },
      {
        id: 4,
        numBn: "৪",
        text: "শিক্ষার্থীরা ইংরেজি, আরবি ও বাংলা ভাষার উপযুক্ত ব্যাচ নির্বাচন করতে পারবে।",
      },
      {
        id: 5,
        numBn: "৫",
        text: "প্রতিটি কোর্সের ভর্তি যোগ্যতা, মেয়াদ, ক্লাসের সময়সূচি ও ফি আগেই প্রকাশ করা হবে।",
      },
      {
        id: 6,
        numBn: "৬",
        text: "ভর্তির আগে শিক্ষার্থী ও অভিভাবকদের প্রয়োজনীয় নিয়মাবলি সম্পর্কে অবহিত করা হবে।",
      },
      {
        id: 7,
        numBn: "৭",
        text: "শিশুদের ভর্তির ক্ষেত্রে অভিভাবকের সম্মতি গ্রহণ করা হবে।",
      },
      {
        id: 8,
        numBn: "৮",
        text: "ভর্তি ও শিক্ষাসংক্রান্ত যাবতীয় তথ্য যথাযথভাবে সংরক্ষণ করা হবে।",
      },
    ],
  },

  // 2. Student Code of Conduct (Doc Section 12 verbatim specification)
  studentCodeOfConduct: {
    headingEn: "Student Code of Conduct",
    headingBn: "শিক্ষার্থীদের আচরণবিধি",
    sectionNumber: "12",
    tag: "শিক্ষার্থীদের আচরণবিধি",
    badge: "আচরণবিধি",
    intro: `${BRAND_BN}-এর প্রতিটি শিক্ষার্থীর জন্য জ্ঞান অর্জনের পাশাপাশি উত্তম আখলাক, শৃঙ্খলা ও দায়িত্বশীলতা বজায় রাখা প্রত্যাশিত।`,
    rules: [
      {
        id: 1,
        numBn: "১",
        text: "শিক্ষক ও সহপাঠীদের প্রতি সম্মানজনক আচরণ করতে হবে।",
      },
      {
        id: 2,
        numBn: "২",
        text: "নিয়মিত ক্লাসে উপস্থিত থাকার চেষ্টা করতে হবে।",
      },
      {
        id: 3,
        numBn: "৩",
        text: "নির্ধারিত সময় অনুযায়ী ক্লাসে অংশগ্রহণ করতে হবে।",
      },
      {
        id: 4,
        numBn: "৪",
        text: "ক্লাসের সময় মনোযোগ ও শৃঙ্খলা বজায় রাখতে হবে।",
      },
      {
        id: 5,
        numBn: "৫",
        text: "নির্ধারিত পাঠ, হোমওয়ার্ক ও অ্যাসাইনমেন্ট যথাসময়ে সম্পন্ন করতে হবে।",
      },
      {
        id: 6,
        numBn: "৬",
        text: "পরীক্ষায় সততা ও নৈতিকতা বজায় রাখতে হবে।",
      },
      {
        id: 7,
        numBn: "৭",
        text: "সহপাঠীদের সঙ্গে সৌহার্দ্যপূর্ণ আচরণ করতে হবে।",
      },
      {
        id: 8,
        numBn: "৮",
        text: "কোনো ধরনের বিদ্রূপ, অপমান, হয়রানি বা অসদাচরণ করা যাবে না।",
      },
      {
        id: 9,
        numBn: "৯",
        text: "প্রতিষ্ঠানের অনলাইন প্ল্যাটফর্ম দায়িত্বশীলতার সঙ্গে ব্যবহার করতে হবে।",
      },
      {
        id: 10,
        numBn: "১০",
        text: "ইসলামিক জ্ঞান অর্জনের পাশাপাশি তা নিজের জীবনে বাস্তবায়নের চেষ্টা করতে হবে।",
      },
    ],
  },

  // Contact Form Subjects
  contactSubjects: [
    "কোর্সে ভর্তি সংক্রান্ত তথ্য ও পরামর্শ",
    "কোর্স ফি ও পেমেন্ট সংক্রান্ত জিজ্ঞাসা",
    "শিক্ষক নিয়োগ ও ক্যারিয়ার তথ্য",
    "মহিলা শিক্ষার্থীদের জন্য বিশেষ ব্যাচ",
    "সাদাকাহ ও অনুদান সংক্রান্ত",
    "অন্যান্য সাধারণ অনুসন্ধান",
  ],

  // Frequently Asked Questions (Aligned with online model)
  faqs: [
    {
      q: `${BRAND_BN}-এর অনলাইন ক্লাসে কীভাবে অংশ নিতে হয়?`,
      qEn: `How do I join ${BRAND_EN}'s live online classes?`,
      qAr: `كيف يمكنني الانضمام إلى الدروس المباشرة في ${BRAND_AR}؟`,
      a: "আমাদের সকল অনলাইন ক্লাস গুগল মিট (Google Meet) ও জুম (Zoom) প্ল্যাটফর্মের মাধ্যমে সরাসরি লাইভ পরিচালিত হয়। কোর্সে ভর্তি অনুমোদনের পর শিক্ষার্থী ড্যাশবোর্ডে স্বয়ংক্রিয়ভাবে ক্লাসের লিংক ও সময়সূচি প্রদর্শিত হবে।",
      aEn: "All our classes are conducted live via Google Meet and Zoom. Once your admission is approved, your class link and schedule automatically appear in your Student Dashboard.",
      aAr: "تُقدَّم جميع فصولنا بشكل مباشر عبر منصتي Google Meet وZoom. وبمجرد اعتماد تسجيلك، يظهر رابط الحصة وجدولك تلقائياً في لوحة تحكم الطالب.",
      category: "ক্লাস পদ্ধতি",
      categoryEn: "Class Format",
      categoryAr: "نظام الدراسة",
    },
    {
      q: "আমি কোনো ক্লাস মিস করলে পরবর্তীতে দেখার সুযোগ আছে?",
      qEn: "What happens if I miss a scheduled live class?",
      qAr: "ماذا يحدث إذا فاتتني حصة مباشرة مجدولة؟",
      a: "হ্যাঁ, প্রতিটি লাইভ ক্লাসের প্রয়োজনীয় লেকচার সামারি ও অগ্রগতি নোট ড্যাশবোর্ডে সংরক্ষিত থাকে এবং শিক্ষক পরবর্তী ক্লাসে পূর্বের পড়া রিভিশন করিয়ে দেন।",
      aEn: "Yes — lesson summaries and daily progress notes are saved in your dashboard, and your instructor reviews missed material with you in the next session.",
      aAr: "نعم، تُحفظ ملخصات الدروس وملاحظات التقدم اليومي في لوحة التحكم، ويقوم المعلم بمراجعة الدرس السابق معك في الحصة التالية.",
      category: "ক্লাস পদ্ধতি",
      categoryEn: "Class Format",
      categoryAr: "نظام الدراسة",
    },
    {
      q: "আন্তর্জাতিক ও দেশি শিক্ষার্থীদের জন্য কোর্স ফি কীভাবে পরিশোধ করতে হবে?",
      qEn: "How can international and local students pay tuition fees?",
      qAr: "كيف يدفع الطلاب الدوليون والمحليون رسوم الدورات؟",
      a: "দেশি শিক্ষার্থীদের জন্য সরাসরি ব্যাংক ট্রান্সফারের পাশাপাশি আন্তর্জাতিক শিক্ষার্থীদের জন্য ভিসা, মাস্টারকার্ড ও আন্তর্জাতিক পেমেন্ট চ্যানেলে ঘরে বসেই কোর্স ফি পরিশোধের সুবিধা রয়েছে।",
      aEn: "Students worldwide can pay conveniently via direct bank transfer, Visa/Mastercard, and supported international online payment channels.",
      aAr: "يمكن للطلاب من جميع أنحاء العالم سداد الرسوم بسهولة عبر التحويل البنكي المباشر وبطاقات Visa وMastercard وقنوات الدفع الدولية المعتمدة.",
      category: "পেমেন্ট ও ভর্তি",
      categoryEn: "Payments & Admission",
      categoryAr: "الرسوم والقبول",
    },
    {
      q: "নারী শিক্ষার্থীদের জন্য কি পৃথক নারী শিক্ষিকা পরিচালিত ব্যবস্থা রয়েছে?",
      qEn: "Are dedicated female instructors available for sisters?",
      qAr: "هل تتوفر معلمات متفرغات للطالبات والأخوات؟",
      a: "হ্যাঁ, আমাদের নারী শিক্ষার্থীদের সম্পূর্ণ পর্দা ও শারঈ পরিবেশ নিশ্চিত করার সুবিধার্থে আন্তর্জাতিক সনদপ্রাপ্ত নারী শিক্ষিকা পরিচালিত সম্পূর্ণ স্বতন্ত্র ওয়ান টু ওয়ান ও গ্রুপ ব্যাচ রয়েছে।",
      aEn: "Yes, we offer completely separate One-to-One and group classes led by internationally certified female instructors ensuring full Islamic privacy and comfort.",
      aAr: "نعم، نوفر فصولاً فردية وجماعية مستقلة تماماً بإشراف معلمات مجازات دولياً لضمان الخصوصية الكاملة والبيئة الشرعية المريحة للأخوات.",
      category: "শিক্ষক ও পাঠদান",
      categoryEn: "Faculty & Teaching",
      categoryAr: "المعلمون والتدريس",
    },
    {
      q: "কোর্স সম্পন্ন করার পর কি সনদপত্র প্রদান করা হয়?",
      qEn: "Will I receive a certificate after completing a course?",
      qAr: "هل أحصل على شهادة معتمدة بعد إتمام الدورة؟",
      a: `হ্যাঁ, কোর্সের নির্ধারিত উপস্থিতি ও সমাপনী মাশক পরীক্ষার ভিত্তিতে ${BRAND_BN} (${BRAND_EN}) কর্তৃক আন্তর্জাতিক মানের ভেরিফাইড ডিজিটাল সার্টিফিকেট ও গ্রেডশিট প্রদান করা হয়।`,
      aEn: `Yes, upon meeting attendance requirements and passing the final evaluation, ${BRAND_EN} awards an online-verifiable digital certificate and grade report.`,
      aAr: `نعم، بعد استيفاء نسبة الحضور واجتياز التقييم النهائي، تمنح مؤسسة ${BRAND_AR} شهادة رقمية دولية قابلة للتحقق عبر الإنترنت مع كشف تقييم.`,
      category: "সার্টিফিকেট",
      categoryEn: "Certification",
      categoryAr: "الشهادات",
    },
    {
      q: "অসন্তুষ্ট হলে রিফান্ড পাওয়ার নিয়ম কী?",
      qEn: "What is your tuition refund policy?",
      qAr: "ما هي سياسة استرداد الرسوم في حال عدم الرضا؟",
      a: "ক্লাস শুরুর প্রথম ৩ দিনের মধ্যে আপনি যদি পাঠদানে সন্তুষ্ট না হন, কোনো প্রশ্ন ছাড়াই আপনার সম্পূর্ণ কোর্স ফি ফেরত দেওয়া হবে।",
      aEn: "If you are not satisfied within the first 3 days of starting classes, you may request a full tuition refund with no questions asked.",
      aAr: "إذا لم تكن راضياً خلال الأيام الثلاثة الأولى من بدء الدراسة، يمكنك طلب استرداد كامل رسوم الدورة دون أي تعقيد.",
      category: "পেমেন্ট ও ভর্তি",
      categoryEn: "Payments & Admission",
      categoryAr: "الرسوم والقبول",
    },
  ],

  // Role-Based Access Control (RBAC) Definitions
  roles: {
    SUPER_ADMIN: "super_admin",
    ADMIN: "admin",
    TEACHER: "teacher",
    STUDENT: "student",
  },

  roleLabels: {
    super_admin: { bn: "সুপার অ্যাডমিন", en: "Super Admin", ar: "المدير العام", badgeClass: "badge-superadmin" },
    admin: { bn: "অ্যাডমিন", en: "Admin", ar: "المسؤول", badgeClass: "badge-admin" },
    teacher: { bn: "শিক্ষক", en: "Teacher", ar: "المعلم", badgeClass: "badge-teacher" },
    student: { bn: "শিক্ষার্থী", en: "Student", ar: "الطالب", badgeClass: "badge-success" },
    accountant: { bn: "হিসাবরক্ষক", en: "Accountant", ar: "المحاسب", badgeClass: "badge-teacher" },
  },

  // Route-level permission mappings for edge guards (proxy.js)
  routePermissions: {
    "/dashboard/super-admin": ["super_admin"],
    "/dashboard/super-admin/overview": ["super_admin"],
    "/dashboard/super-admin/admins": ["super_admin"],
    "/dashboard/super-admin/audit-logs": ["super_admin"],
    "/dashboard/super-admin/settings": ["super_admin"],
    "/dashboard/admin": ["admin", "super_admin"],
    "/dashboard/admin/overview": ["admin", "super_admin"],
    "/dashboard/admin/users": ["admin", "super_admin"],
    "/dashboard/admin/academics": ["admin", "super_admin"],
    "/dashboard/admin/academics/students-management": ["admin", "super_admin"],
    "/dashboard/admin/academics/students-management/directory": ["admin", "super_admin"],
    "/dashboard/admin/academics/students-management/admissions": ["admin", "super_admin"],
    "/dashboard/admin/academics/students-management/batches": ["admin", "super_admin"],
    "/dashboard/admin/academics/students-management/attendance": ["admin", "super_admin"],
    "/dashboard/admin/academics/students-management/reports": ["admin", "super_admin"],
    "/dashboard/admin/academics/students-management/status": ["admin", "super_admin"],
    "/dashboard/admin/academics/teachers-management": ["admin", "super_admin"],
    "/dashboard/admin/academics/teachers-management/directory": ["admin", "super_admin"],
    "/dashboard/admin/academics/teachers-management/applications": ["admin", "super_admin"],
    "/dashboard/admin/academics/teachers-management/attendance": ["admin", "super_admin"],
    "/dashboard/admin/academics/teachers-management/leaves": ["admin", "super_admin"],
    "/dashboard/admin/academics/course-management": ["admin", "super_admin"],
    "/dashboard/admin/academics/course-management/create": ["admin", "super_admin"],
    "/dashboard/admin/academics/certificates": ["admin", "super_admin"],
    "/dashboard/admin/finance": ["admin", "super_admin", "accountant"],
    "/dashboard/admin/finance/reports": ["admin", "super_admin", "accountant"],
    "/dashboard/admin/finance/student-fees": ["admin", "super_admin", "accountant"],
    "/dashboard/admin/finance/my-salary": ["admin", "super_admin"],
    "/dashboard/admin/finance/payroll": ["admin", "super_admin", "accountant"],
    "/dashboard/admin/finance/category-management": ["admin", "super_admin", "accountant"],
    "/dashboard/admin/sadaqah": ["admin", "super_admin"],
    "/dashboard/admin/gallery": ["admin", "super_admin"],
    "/dashboard/admin/reviews": ["admin", "super_admin"],
    "/dashboard/admin/ebooks": ["admin", "super_admin"],
    "/dashboard/admin/notices": ["admin", "super_admin"],
    "/dashboard/admin/teacher-applications": ["admin", "super_admin"],
    "/dashboard/admin/course-enrollments": ["admin", "super_admin"],
    "/dashboard/teacher": ["teacher", "admin", "super_admin"],
    "/dashboard/teacher/overview": ["teacher", "admin", "super_admin"],
    "/dashboard/teacher/check-in": ["teacher", "admin", "super_admin"],
    "/dashboard/teacher/attendance": ["teacher", "admin", "super_admin"],
    "/dashboard/teacher/courses": ["teacher", "admin", "super_admin"],
    "/dashboard/teacher/students": ["teacher", "admin", "super_admin"],
    "/dashboard/teacher/submissions": ["teacher", "admin", "super_admin"],
    "/dashboard/teacher/finance": ["teacher", "admin", "super_admin"],
    "/dashboard/teacher/notices": ["teacher", "admin", "super_admin"],
    "/dashboard/student": ["student", "teacher", "admin", "super_admin"],
    "/dashboard/student/overview": ["student", "teacher", "admin", "super_admin"],
    "/dashboard/student/my-courses": ["student", "teacher", "admin", "super_admin"],
    "/dashboard/student/available-courses": ["student", "teacher", "admin", "super_admin"],
    "/dashboard/student/assignments": ["student", "teacher", "admin", "super_admin"],
    "/dashboard/student/monthly-report": ["student", "teacher", "admin", "super_admin"],
    "/dashboard/student/conduct": ["student", "teacher", "admin", "super_admin"],
    "/dashboard/student/finance": ["student", "teacher", "admin", "super_admin"],
    "/dashboard/student/notices": ["student", "teacher", "admin", "super_admin"],
    "/dashboard/profile": ["student", "teacher", "accountant", "admin", "super_admin"],
    "/dashboard/profile/general": ["student", "teacher", "accountant", "admin", "super_admin"],
    "/dashboard/profile/security": ["student", "teacher", "accountant", "admin", "super_admin"],
    "/dashboard/profile/email": ["student", "teacher", "accountant", "admin", "super_admin"],
    "/dashboard/id-card": ["student", "teacher", "accountant", "admin", "super_admin"],
    "/dashboard/messages": ["student", "teacher", "accountant", "admin", "super_admin"],
  },

  // Centralized Dynamic Dashboard Navigation (Supports Collapsible Submenus)
  dashboardNav: {
    super_admin: [
      {
        id: "super-admin-panel",
        title: "সুপার অ্যাডমিন প্যানেল",
        icon: "ShieldAlert",
        basePath: "/dashboard/super-admin",
        children: [
          { title: "গভর্ন্যান্স ও ওভারভিউ", href: "/dashboard/super-admin/overview", icon: "LayoutDashboard" },
          { title: "অ্যাডমিন ও রোল ম্যানেজমেন্ট", href: "/dashboard/super-admin/admins", icon: "ShieldCheck" },
          { title: "সিস্টেম অডিট লগ", href: "/dashboard/super-admin/audit-logs", icon: "History" },
          { title: "ইনস্টিটিউট সেটিংস", href: "/dashboard/super-admin/settings", icon: "Settings" },
        ],
      },
      {
        id: "admin-core",
        title: "অ্যাডমিন ড্যাশবোর্ড",
        icon: "LayoutDashboard",
        basePath: "/dashboard/admin",
        children: [
          { title: "ওভারভিউ ও সারসংক্ষেপ", href: "/dashboard/admin/overview", icon: "LayoutDashboard" },
          { title: "ব্যবহারকারী তালিকা", href: "/dashboard/admin/users", icon: "Users" },
        ],
      },
      {
        id: "academics-mgmt",
        title: "শিক্ষা বিভাগ (Academics)",
        icon: "Layers",
        basePath: "/dashboard/admin/academics",
        children: [
          {
            id: "teachers-mgmt",
            title: "শিক্ষক ব্যবস্থাপনা",
            icon: "Briefcase",
            basePath: "/dashboard/admin/academics/teachers-management",
            children: [
              { title: "সকল শিক্ষক ডিরেক্টরি", href: "/dashboard/admin/academics/teachers-management/directory", icon: "Users" },
              { title: "চাকরির আবেদন ও সিভি", href: "/dashboard/admin/academics/teachers-management/applications", icon: "FileText" },
              { title: "দৈনিক হাজিরা পর্যবেক্ষণ", href: "/dashboard/admin/academics/teachers-management/attendance", icon: "CalendarCheck2" },
              { title: "ছুটির আবেদন ও নীতিমালা", href: "/dashboard/admin/academics/teachers-management/leaves", icon: "CalendarX2" },
            ],
          },
          {
            id: "students-mgmt",
            title: "শিক্ষার্থী ব্যবস্থাপনা",
            icon: "GraduationCap",
            basePath: "/dashboard/admin/academics/students-management",
            children: [
              { title: "সকল শিক্ষার্থী ডিরেক্টরি", href: "/dashboard/admin/academics/students-management/directory", icon: "Users" },
              { title: "নতুন ভর্তি আবেদনসমূহ", href: "/dashboard/admin/academics/students-management/admissions", icon: "BookOpen" },
              { title: "ব্যাচ ও শ্রেণি বণ্টন", href: "/dashboard/admin/academics/students-management/batches", icon: "Layers" },
              { title: "শিক্ষার্থীদের হাজিরা", href: "/dashboard/admin/academics/students-management/attendance", icon: "CalendarCheck2" },
              { title: "ফলাফল ও মাসিক রিপোর্ট", href: "/dashboard/admin/academics/students-management/reports", icon: "FileText" },
              { title: "শিক্ষার্থী সক্রিয়/নিষ্ক্রিয়", href: "/dashboard/admin/academics/students-management/status", icon: "UserCheck" },
            ],
          },
          {
            id: "courses-mgmt",
            title: "কোর্স ও ব্যাচ ব্যবস্থাপনা",
            icon: "BookOpen",
            basePath: "/dashboard/admin/academics/course-management",
            children: [
              { title: "সকল কোর্স ক্যাটালগ", href: "/dashboard/admin/academics/course-management", icon: "BookOpen" },
              { title: "নতুন কোর্স তৈরি করুন", href: "/dashboard/admin/academics/course-management/create", icon: "PlusCircle" },
            ],
          },
          { title: "সার্টিফিকেট জেনারেটর", href: "/dashboard/admin/academics/certificates", icon: "Award" },
        ],
      },
      {
        id: "finance-mgmt",
        title: "অর্থ ও হিসাব ব্যবস্থাপনা",
        icon: "DollarSign",
        basePath: "/dashboard/admin/finance",
        children: [
          { title: "আয়-ব্যয় ও লেনদেন", href: "/dashboard/admin/finance", icon: "DollarSign" },
          { title: "শিক্ষক ঘণ্টাভিত্তিক বেতন", href: "/dashboard/admin/finance/payroll", icon: "Wallet" },
          { title: "শিক্ষার্থী মাসিক ফি ট্র্যাকার", href: "/dashboard/admin/finance/student-fees", icon: "BarChart3" },
          { title: "মাসিক আয়-ব্যয় রিপোর্ট", href: "/dashboard/admin/finance/reports", icon: "FileSpreadsheet" },
          { title: "আমার বেতন হিস্ট্রি", href: "/dashboard/admin/finance/my-salary", icon: "Wallet" },
          { title: "ক্যাটাগরি ব্যবস্থাপনা", href: "/dashboard/admin/finance/category-management", icon: "Layers" },
        ],
      },
      { title: "গ্যালারি ব্যবস্থাপনা", href: "/dashboard/admin/gallery", icon: "Images" },
      { title: "সাদাকাহ ও ব্যাংক অ্যাকাউন্ট", href: "/dashboard/admin/sadaqah", icon: "Landmark" },
      { title: "রিভিউ ও মতামত", href: "/dashboard/admin/reviews", icon: "Star" },
      { title: "ই-বুক লাইব্রেরি", href: "/dashboard/admin/ebooks", icon: "Library" },
      { title: "নোটিশ ব্যবস্থাপনা", href: "/dashboard/admin/notices", icon: "Bell" },
      { title: "মেসেজ / বার্তা", href: "/dashboard/messages", icon: "MessageSquare" },
      {
        id: "profile-settings",
        title: "আমার প্রোফাইল",
        icon: "UserCircle",
        basePath: "/dashboard/profile",
        children: [
          { title: "সাধারণ তথ্য", href: "/dashboard/profile/general", icon: "User" },
          { title: "ডিজিটাল আইডি কার্ড", href: "/dashboard/id-card", icon: "CreditCard" },
          { title: "পাসওয়ার্ড ও নিরাপত্তা", href: "/dashboard/profile/security", icon: "KeyRound" },
          { title: "ইমেইল পরিবর্তন", href: "/dashboard/profile/email", icon: "Mail" },
        ],
      },
    ],
    admin: [
      {
        id: "admin-core",
        title: "অ্যাডমিন ড্যাশবোর্ড",
        icon: "LayoutDashboard",
        basePath: "/dashboard/admin",
        children: [
          { title: "ওভারভিউ ও সারসংক্ষেপ", href: "/dashboard/admin/overview", icon: "LayoutDashboard" },
          { title: "ব্যবহারকারী তালিকা", href: "/dashboard/admin/users", icon: "Users" },
        ],
      },
      {
        id: "academics-mgmt",
        title: "শিক্ষা বিভাগ (Academics)",
        icon: "Layers",
        basePath: "/dashboard/admin/academics",
        children: [
          {
            id: "teachers-mgmt",
            title: "শিক্ষক ব্যবস্থাপনা",
            icon: "Briefcase",
            basePath: "/dashboard/admin/academics/teachers-management",
            children: [
              { title: "সকল শিক্ষক ডিরেক্টরি", href: "/dashboard/admin/academics/teachers-management/directory", icon: "Users" },
              { title: "চাকরির আবেদন ও সিভি", href: "/dashboard/admin/academics/teachers-management/applications", icon: "FileText" },
              { title: "দৈনিক হাজিরা পর্যবেক্ষণ", href: "/dashboard/admin/academics/teachers-management/attendance", icon: "CalendarCheck2" },
              { title: "ছুটির আবেদন ও নীতিমালা", href: "/dashboard/admin/academics/teachers-management/leaves", icon: "CalendarX2" },
            ],
          },
          {
            id: "students-mgmt",
            title: "শিক্ষার্থী ব্যবস্থাপনা",
            icon: "GraduationCap",
            basePath: "/dashboard/admin/academics/students-management",
            children: [
              { title: "সকল শিক্ষার্থী ডিরেক্টরি", href: "/dashboard/admin/academics/students-management/directory", icon: "Users" },
              { title: "নতুন ভর্তি আবেদনসমূহ", href: "/dashboard/admin/academics/students-management/admissions", icon: "BookOpen" },
              { title: "ব্যাচ ও শ্রেণি বণ্টন", href: "/dashboard/admin/academics/students-management/batches", icon: "Layers" },
              { title: "শিক্ষার্থীদের হাজিরা", href: "/dashboard/admin/academics/students-management/attendance", icon: "CalendarCheck2" },
              { title: "ফলাফল ও মাসিক রিপোর্ট", href: "/dashboard/admin/academics/students-management/reports", icon: "FileText" },
              { title: "শিক্ষার্থী সক্রিয়/নিষ্ক্রিয়", href: "/dashboard/admin/academics/students-management/status", icon: "UserCheck" },
            ],
          },
          {
            id: "courses-mgmt",
            title: "কোর্স ও ব্যাচ ব্যবস্থাপনা",
            icon: "BookOpen",
            basePath: "/dashboard/admin/academics/course-management",
            children: [
              { title: "সকল কোর্স ক্যাটালগ", href: "/dashboard/admin/academics/course-management", icon: "BookOpen" },
              { title: "নতুন কোর্স তৈরি করুন", href: "/dashboard/admin/academics/course-management/create", icon: "PlusCircle" },
            ],
          },
          { title: "সার্টিফিকেট জেনারেটর", href: "/dashboard/admin/academics/certificates", icon: "Award" },
        ],
      },
      {
        id: "finance-mgmt",
        title: "অর্থ ও হিসাব ব্যবস্থাপনা",
        icon: "DollarSign",
        basePath: "/dashboard/admin/finance",
        children: [
          { title: "আয়-ব্যয় ও লেনদেন", href: "/dashboard/admin/finance", icon: "DollarSign" },
          { title: "শিক্ষক ঘণ্টাভিত্তিক বেতন", href: "/dashboard/admin/finance/payroll", icon: "Wallet" },
          { title: "শিক্ষার্থী মাসিক ফি ট্র্যাকার", href: "/dashboard/admin/finance/student-fees", icon: "BarChart3" },
          { title: "মাসিক আয়-ব্যয় রিপোর্ট", href: "/dashboard/admin/finance/reports", icon: "FileSpreadsheet" },
          { title: "আমার বেতন হিস্ট্রি", href: "/dashboard/admin/finance/my-salary", icon: "Wallet" },
          { title: "ক্যাটাগরি ব্যবস্থাপনা", href: "/dashboard/admin/finance/category-management", icon: "Layers" },
        ],
      },
      { title: "গ্যালারি ব্যবস্থাপনা", href: "/dashboard/admin/gallery", icon: "Images" },
      { title: "সাদাকাহ ও ব্যাংক অ্যাকাউন্ট", href: "/dashboard/admin/sadaqah", icon: "Landmark" },
      { title: "রিভিউ ও মতামত", href: "/dashboard/admin/reviews", icon: "Star" },
      { title: "ই-বুক লাইব্রেরি", href: "/dashboard/admin/ebooks", icon: "Library" },
      { title: "নোটিশ ব্যবস্থাপনা", href: "/dashboard/admin/notices", icon: "Bell" },
      { title: "মেসেজ / বার্তা", href: "/dashboard/messages", icon: "MessageSquare" },
      {
        id: "profile-settings",
        title: "আমার প্রোফাইল",
        icon: "UserCircle",
        basePath: "/dashboard/profile",
        children: [
          { title: "সাধারণ তথ্য", href: "/dashboard/profile/general", icon: "User" },
          { title: "ডিজিটাল আইডি কার্ড", href: "/dashboard/id-card", icon: "CreditCard" },
          { title: "পাসওয়ার্ড ও নিরাপত্তা", href: "/dashboard/profile/security", icon: "KeyRound" },
          { title: "ইমেইল পরিবর্তন", href: "/dashboard/profile/email", icon: "Mail" },
        ],
      },
    ],
    teacher: [
      { title: "ড্যাশবোর্ড ওভারভিউ", href: "/dashboard/teacher/overview", icon: "LayoutDashboard" },
      {
        id: "teacher-attendance-group",
        title: "হাজিরা ও ক্লাস লগ",
        icon: "CalendarCheck2",
        basePath: "/dashboard/teacher",
        children: [
          { title: "শিক্ষক দৈনিক চেক-ইন", href: "/dashboard/teacher/check-in", icon: "CalendarCheck2" },
          { title: "শিক্ষার্থী ক্লাস হাজিরা", href: "/dashboard/teacher/attendance", icon: "FileCheck" },
        ],
      },
      {
        id: "teacher-academic-group",
        title: "কোর্স ও শিক্ষার্থী",
        icon: "BookOpen",
        basePath: "/dashboard/teacher",
        children: [
          { title: "আমার কোর্স ও অ্যাসাইনমেন্ট", href: "/dashboard/teacher/courses", icon: "BookOpen" },
          { title: "তালিকাভুক্ত শিক্ষার্থী", href: "/dashboard/teacher/students", icon: "Users" },
          { title: "জমা পড়া অ্যাসাইনমেন্ট", href: "/dashboard/teacher/submissions", icon: "FileSpreadsheet" },
        ],
      },
      { title: "বেতন ও হাদিয়া বিবরণী", href: "/dashboard/teacher/finance", icon: "DollarSign" },
      { title: "নোটিশবোর্ড", href: "/dashboard/teacher/notices", icon: "Bell" },
      { title: "মেসেজ / বার্তা", href: "/dashboard/messages", icon: "MessageSquare" },
      {
        id: "profile-settings",
        title: "আমার প্রোফাইল",
        icon: "UserCircle",
        basePath: "/dashboard/profile",
        children: [
          { title: "সাধারণ তথ্য", href: "/dashboard/profile/general", icon: "User" },
          { title: "ডিজিটাল আইডি কার্ড", href: "/dashboard/id-card", icon: "CreditCard" },
          { title: "পাসওয়ার্ড ও নিরাপত্তা", href: "/dashboard/profile/security", icon: "KeyRound" },
          { title: "ইমেইল পরিবর্তন", href: "/dashboard/profile/email", icon: "Mail" },
        ],
      },
    ],
    student: [
      { title: "আমার ড্যাশবোর্ড", href: "/dashboard/student/overview", icon: "LayoutDashboard" },
      {
        id: "student-learning-group",
        title: "কোর্স ও অ্যাসাইনমেন্ট",
        icon: "BookOpen",
        basePath: "/dashboard/student",
        children: [
          { title: "আমার কোর্সসমূহ", href: "/dashboard/student/my-courses", icon: "BookOpen" },
          { title: "সকল কোর্সে ভর্তি হোন", href: "/dashboard/student/available-courses", icon: "PlusCircle" },
          { title: "অ্যাসাইনমেন্ট ও টাস্ক", href: "/dashboard/student/assignments", icon: "FileCheck" },
        ],
      },
      {
        id: "student-reports-group",
        title: "রিপোর্ট ও আচরণবিধি",
        icon: "FileSpreadsheet",
        basePath: "/dashboard/student",
        children: [
          { title: "মাসিক ভেরিফাইড রিপোর্ট", href: "/dashboard/student/monthly-report", icon: "FileSpreadsheet" },
          { title: "শিক্ষার্থীদের আচরণবিধি", href: "/dashboard/student/conduct", icon: "ShieldCheck" },
        ],
      },
      { title: "ফি ও পেমেন্ট হিস্ট্রি", href: "/dashboard/student/finance", icon: "DollarSign" },
      { title: "নোটিশবোর্ড", href: "/dashboard/student/notices", icon: "Bell" },
      { title: "মেসেজ / বার্তা", href: "/dashboard/messages", icon: "MessageSquare" },
      {
        id: "profile-settings",
        title: "আমার প্রোফাইল",
        icon: "UserCircle",
        basePath: "/dashboard/profile",
        children: [
          { title: "সাধারণ তথ্য", href: "/dashboard/profile/general", icon: "User" },
          { title: "ডিজিটাল আইডি কার্ড", href: "/dashboard/id-card", icon: "CreditCard" },
          { title: "পাসওয়ার্ড ও নিরাপত্তা", href: "/dashboard/profile/security", icon: "KeyRound" },
          { title: "ইমেইল পরিবর্তন", href: "/dashboard/profile/email", icon: "Mail" },
        ],
      },
    ],
  },

  // About Page Full Institutional Profile Specification
  aboutPage: {
    hero: {
      badge: "English • العربية • বাংলা",
      titleBn: "প্রতিষ্ঠানের পরিচিতি",
      titleEn: "Institutional Profile",
      academyName: BRAND_EN,
      subheading: "পবিত্র কুরআন ও সুন্নাহর আলোকে বিশুদ্ধ জ্ঞান, নৈতিক উৎকর্ষ ও বিশ্বব্যাপী মুসলিম জনগোষ্ঠীর জন্য মানসম্মত দ্বীনি শিক্ষাঙ্গন",
      quote: `${BRAND_BN}—জ্ঞান, বিশ্বাস ও উত্তম চরিত্র গঠনের এক আন্তর্জাতিক শিক্ষাঙ্গন।`,
      paragraphs: [
        `${BRAND_BN} (${BRAND_EN}) একটি আন্তর্জাতিক অনলাইনভিত্তিক ইসলামিক শিক্ষাপ্রতিষ্ঠান। পবিত্র কুরআন ও সুন্নাহর আলোকে বিশুদ্ধ ইসলামিক জ্ঞান প্রচার, নৈতিক ও চারিত্রিক উৎকর্ষ সাধন এবং বিশ্বব্যাপী মুসলিম জনগোষ্ঠীর জন্য মানসম্মত দ্বীনি শিক্ষার সুযোগ সৃষ্টি করাই এ প্রতিষ্ঠানের মূল উদ্দেশ্য।`,
        "শিশু-কিশোর, তরুণ-তরুণী, প্রাপ্তবয়স্ক এবং উচ্চশিক্ষায় অধ্যয়নরত শিক্ষার্থীদের জন্য বয়স, যোগ্যতা ও প্রয়োজন অনুযায়ী বিভিন্ন স্তরের শিক্ষাকার্যক্রম পরিচালনা করা হবে।",
        "ইংরেজি, আরবি ও বাংলা—এই তিনটি ভাষায় শিক্ষার সুযোগ প্রদানের মাধ্যমে বিশ্বের বিভিন্ন দেশের শিক্ষার্থীদের কাছে ইসলামিক জ্ঞান সহজলভ্য করে তোলার উদ্যোগ গ্রহণ করা হবে।",
        `কুরআন, হাদিস, তাফসির, ফিকহ, আকিদা, আরবি ভাষা, ইসলামের ইতিহাস, সিরাত এবং অন্যান্য প্রয়োজনীয় ইসলামিক শাস্ত্রে সুশৃঙ্খল ও মানসম্মত শিক্ষার পরিবেশ গড়ে তোলাই ${BRAND_BN}-এর অন্যতম অঙ্গীকার।`,
      ],
      languages: [
        { code: "en", label: "English", note: "আন্তর্জাতিক মাধ্যম" },
        { code: "ar", label: "العربية", note: "কুরআন ও সুন্নাহর মূল ভাষা" },
        { code: "bn", label: "বাংলা", note: "মাতৃভাষায় সহজ অনুধাবন" },
      ],
      targetGroups: [
        { title: "শিশু-কিশোর", desc: "বুনিয়াদি ইসলামি শিক্ষা ও হিফজ" },
        { title: "তরুণ-তরুণী", desc: "চরিত্র গঠন ও জীবনমুখী দ্বীনি জ্ঞান" },
        { title: "প্রাপ্তবয়স্ক", desc: "তিলাওয়াত শুদ্ধিকরণ ও জরুরি মাসআলা" },
        { title: "উচ্চশিক্ষা", desc: "উলূমুল কুরআন ও উচ্চতর ইসলামি শাস্ত্র" },
      ],
    },

    vision: {
      sectionNumber: "02",
      tag: "আমাদের স্বপ্ন",
      titleBn: "আমাদের স্বপ্ন",
      titleEn: "Our Vision",
      subtitle: `বিশ্বব্যাপী একটি আদর্শ, সুসংগঠিত ও আন্তর্জাতিক মানসম্পন্ন ইসলামিক শিক্ষাপ্রতিষ্ঠান হিসেবে ${BRAND_BN}-কে প্রতিষ্ঠিত করা, যেখানে পবিত্র কুরআন ও সুন্নাহর আলোকে মানুষ বিশুদ্ধ ইসলামিক জ্ঞান অর্জন, নৈতিক উৎকর্ষ সাধন এবং জীবনের প্রতিটি ক্ষেত্রে ইসলামের সুমহান শিক্ষা অনুসরণের সুযোগ লাভ করবে।`,
      leadIn: "আমাদের স্বপ্ন হলো—",
      items: [
        { id: 1, text: "বিশ্বের প্রতিটি প্রান্তে ইসলামিক শিক্ষার সুযোগ পৌঁছে দেওয়া।" },
        { id: 2, text: "কুরআন ও সুন্নাহভিত্তিক বিশুদ্ধ জ্ঞানচর্চার পরিবেশ গড়ে তোলা।" },
        { id: 3, text: "জ্ঞানী, আদর্শবান, নৈতিক ও দায়িত্বশীল মুসলিম প্রজন্ম গড়ে তোলা।" },
        { id: 4, text: "প্রযুক্তির সর্বোত্তম ব্যবহারের মাধ্যমে ইসলামিক শিক্ষাকে সহজ, সাবলীল ও সর্বজনীন করে তোলা।" },
        { id: 5, text: "আন্তর্জাতিক পর্যায়ে একটি বিশ্বস্ত ও সুপরিচিত ইসলামিক শিক্ষাপ্রতিষ্ঠান হিসেবে আত্মপ্রকাশ করা।" },
        {
          id: 6,
          text: "স্পেশালি ছোট্ট ছোট্ট ঘরে বসে শিশুদের ইসলামিক ব্যাসিক শিক্ষা ও হিফজুল ক্বোর’আনের সুযোগ করে দেয়া।",
          isSpecial: true,
          highlightTag: "বিশেষ শিশু কর্মসূচি",
        },
        { id: 7, text: "বয়স্ক পুরষ / মহিলাদের জন্য ক্বোর’আন ও প্রয়োজনীয় মাস’আলা-মাসাঈলের জ্ঞান পৌঁছে দেয়া।" },
        {
          id: 8,
          text: "মহিলাদের জন্য মহিলা টিচারের মাধ্যমে সম্পূর্ণ পাঠদানের ব্যবস্থা।",
          isSpecial: true,
          highlightTag: "নারী শিক্ষিকা পরিচালিত স্বতন্ত্র ব্যাচ",
        },
      ],
    },

    mission: {
      sectionNumber: "03",
      tag: "আমাদের লক্ষ্য",
      titleBn: "আমাদের লক্ষ্য",
      titleEn: "Our Mission",
      subtitle: `${BRAND_BN}-এর মূল লক্ষ্য হলো পবিত্র কুরআন ও রাসুলুল্লাহ ﷺ-এর সুন্নাহর আলোকে বিশ্বব্যাপী মানুষের কাছে নির্ভরযোগ্য ইসলামিক জ্ঞান পৌঁছে দেওয়া এবং শিক্ষার্থীদের জ্ঞান, আমল ও চরিত্রের সমন্বয়ে গড়ে তোলা।`,
      leadIn: "আমাদের কার্যক্রমের প্রধান লক্ষ্যসমূহ—",
      items: [
        { id: 1, text: "শিশু, কিশোর ও প্রাপ্তবয়স্কদের জন্য মানসম্মত ইসলামিক শিক্ষার ব্যবস্থা করা।" },
        { id: 2, text: "কুরআন তিলাওয়াত, তাজবিদ, হিফজ ও তাফসির শিক্ষার সুযোগ সৃষ্টি করা।" },
        { id: 3, text: "হাদিস, ফিকহ, আকিদা, সিরাত ও ইসলামের ইতিহাসসহ বিভিন্ন শাস্ত্রে সুশৃঙ্খল শিক্ষাব্যবস্থা গড়ে তোলা।" },
        { id: 4, text: "আরবি ভাষা শিক্ষার মাধ্যমে শিক্ষার্থীদের কুরআন ও সুন্নাহর মূল ভাষা বোঝার যোগ্যতা বৃদ্ধি করা।" },
        { id: 5, text: "ইংরেজি, আরবি ও বাংলা ভাষায় আন্তর্জাতিক শিক্ষাকার্যক্রম পরিচালনা করা।" },
        { id: 6, text: "যোগ্য ও অভিজ্ঞ শিক্ষকদের মাধ্যমে মানসম্মত পাঠদান নিশ্চিত করা।" },
        { id: 7, text: "শিক্ষার্থীদের মধ্যে ইসলামী আদর্শ, নৈতিকতা, শিষ্টাচার ও দায়িত্ববোধ সৃষ্টি করা।" },
        { id: 8, text: "গবেষণা, প্রকাশনা ও জ্ঞানচর্চার মাধ্যমে ইসলামিক শিক্ষার প্রসারে অবদান রাখা।" },
      ],
    },

    objectives: {
      sectionNumber: "04",
      tag: "প্রতিষ্ঠানের উদ্দেশ্যসমূহ",
      titleBn: "প্রতিষ্ঠানের উদ্দেশ্যসমূহ",
      titleEn: "Institutional Objectives",
      subtitle: `${BRAND_BN} প্রতিষ্ঠার পেছনে রয়েছে কিছু সুনির্দিষ্ট শিক্ষা ও সমাজকল্যাণমূলক উদ্দেশ্য।`,
      items: [
        { id: 1, text: "বিশ্বব্যাপী মুসলিমদের জন্য সহজলভ্য ও মানসম্মত ইসলামিক শিক্ষার সুযোগ সৃষ্টি করা।" },
        { id: 2, text: "বিশুদ্ধ কুরআন ও সুন্নাহভিত্তিক জ্ঞানচর্চার প্রসার ঘটানো।" },
        { id: 3, text: "নতুন প্রজন্মকে ইসলামের মৌলিক বিশ্বাস, বিধিবিধান ও আদর্শ সম্পর্কে সচেতন করা।" },
        { id: 4, text: "শিক্ষার্থীদের কুরআন পাঠ, অনুধাবন ও বাস্তব জীবনে অনুসরণের যোগ্যতা তৈরি করা।" },
        { id: 5, text: "আরবি ভাষা ও ইসলামিক শাস্ত্রসমূহের প্রাথমিক থেকে উচ্চতর পর্যায়ের শিক্ষাব্যবস্থা গড়ে তোলা।" },
        { id: 6, text: "শিক্ষার্থীদের মধ্যে সুন্দর চরিত্র, সততা, শৃঙ্খলা, সহনশীলতা ও মানবিক মূল্যবোধ বিকশিত করা।" },
        { id: 7, text: "আধুনিক প্রযুক্তিনির্ভর শিক্ষাব্যবস্থার মাধ্যমে ভৌগোলিক দূরত্বের বাধা দূর করা।" },
        { id: 8, text: "ইসলামিক শিক্ষা ও গবেষণার জন্য একটি সমৃদ্ধ ডিজিটাল জ্ঞানভান্ডার গড়ে তোলা।" },
        { id: 9, text: "যোগ্য ইসলামিক শিক্ষক ও জ্ঞানচর্চায় আগ্রহী শিক্ষার্থী তৈরিতে ভূমিকা রাখা।" },
        { id: 10, text: "বিশ্বব্যাপী মুসলিম শিক্ষার্থী ও শিক্ষকদের মধ্যে জ্ঞানভিত্তিক সহযোগিতা ও যোগাযোগের ক্ষত্র তৈরি করা।" },
      ],
    },

    philosophy: {
      sectionNumber: "06",
      tag: "আমাদের শিক্ষাদর্শ",
      titleBn: "আমাদের শিক্ষাদর্শ",
      titleEn: "Educational Philosophy",
      subtitle: `${BRAND_BN} বিশ্বাস করে, প্রকৃত শিক্ষা কেবল তথ্য ও জ্ঞান অর্জনের মধ্যে সীমাবদ্ধ নয়; বরং অর্জিত জ্ঞানের সঠিক অনুধাবন, বাস্তব জীবনে প্রয়োগ এবং সুন্দর চরিত্র গঠনের মধ্যেই শিক্ষার প্রকৃত সার্থকতা নিহিত।`,
      leadIn: "আমাদের শিক্ষাদর্শের মূল ভিত্তি হলো—",
      pillars: [
        {
          id: 1,
          title: "জ্ঞান ও আমল",
          text: "জ্ঞান অর্জনের পাশাপাশি সেই জ্ঞান অনুযায়ী আমল করার মানসিকতা তৈরি করা।",
          icon: "BookOpen",
        },
        {
          id: 2,
          title: "অনুধাবন ও বিশ্লেষণ",
          text: "শিক্ষার্থীদের কেবল মুখস্থনির্ভর না করে অনুধাবন, চিন্তা ও বিশ্লেষণে উৎসাহিত করা।",
          icon: "Sparkles",
        },
        {
          id: 3,
          title: "বাস্তবমুখী উপস্থাপন",
          text: "কুরআন ও সুন্নাহর শিক্ষা বাস্তব জীবনের সঙ্গে সম্পর্কিত করে উপস্থাপন করা।",
          icon: "Compass",
        },
        {
          id: 4,
          title: "ব্যক্তিগত যত্ন ও গতি",
          text: "বয়স, মেধা, যোগ্যতা ও শেখার গতির প্রতি গুরুত্ব দেওয়া।",
          icon: "UserCheck",
        },
        {
          id: 5,
          title: "আত্মশুদ্ধি ও তাকওয়া",
          text: "শিক্ষার্থীদের মধ্যে আত্মশুদ্ধি, তাকওয়া, উত্তম আখলাক ও দায়িত্ববোধ সৃষ্টি করা।",
          icon: "Heart",
        },
        {
          id: 6,
          title: "শ্রদ্ধা ও আন্তরিকতা",
          text: "শিক্ষক ও শিক্ষার্থীর মধ্যে পারস্পরিক শ্রদ্ধা, আন্তরিকতা ও জ্ঞানভিত্তিক সম্পর্ক গড়ে তোলা।",
          icon: "Users",
        },
      ],
      closingQuote: "আমরা বিশ্বাস করি, শিক্ষার প্রকৃত উদ্দেশ্য হলো মানুষকে জ্ঞানে সমৃদ্ধ করা, ঈমানে সুদৃঢ় করা এবং চরিত্রে সুন্দর করে গড়ে তোলা।",
    },

    methodology: {
      sectionNumber: "09",
      tag: "আমাদের পাঠদান পদ্ধতি",
      titleBn: "আমাদের পাঠদান পদ্ধতি",
      titleEn: "Teaching Methodology",
      subtitle: `${BRAND_BN} আধুনিক প্রযুক্তি ও কার্যকর শিক্ষণপদ্ধতির সমন্বয়ে একটি সহজ, সুশৃঙ্খল ও শিক্ষার্থীবান্ধব অনলাইন শিক্ষাব্যবস্থা গড়ে তুলতে প্রতিশ্রুতিবদ্ধ।`,
      leadIn: "আমাদের পাঠদান পদ্ধতির বৈশিষ্ট্যসমূহ—",
      items: [
        {
          id: 1,
          step: "০১",
          title: "ওয়ান টু ওয়ান লাইভ সেশন",
          desc: "অভিজ্ঞ ও যোগ্য শিক্ষকদের মাধ্যমে সরাসরি অনলাইন (ওয়ান টু ওয়ান) ক্লাস পরিচালনা।",
        },
        {
          id: 2,
          step: "০২",
          title: "রেকর্ডেড লেকচার আর্কাইভ",
          desc: "শিক্ষার্থীদের সুবিধার্থে লাইভ ক্লাসের পাশাপাশি রেকর্ডেড লেকচারের ব্যবস্থা।",
        },
        {
          id: 3,
          step: "০৩",
          title: "সুনির্দিষ্ট সিলেবাস",
          desc: "বিষয়ভিত্তিক সিলেবাস ও নির্ধারিত পাঠপরিকল্পনা অনুসরণ।",
        },
        {
          id: 4,
          step: "০৪",
          title: "প্রশ্নোত্তর ও উন্মুক্ত আলোচনা",
          desc: "শিক্ষার্থীদের বোঝার সুবিধার্থে প্রশ্নোত্তর ও আলোচনা পদ্ধতি অনুসরণ।",
        },
        {
          id: 5,
          step: "০৫",
          title: "ব্যক্তিগত ও দলীয় সেশন",
          desc: "প্রয়োজন অনুযায়ী ব্যক্তিগত ও দলীয় পাঠদানের ব্যবস্থা।",
        },
        {
          id: 6,
          step: "০৬",
          title: "নিয়মিত অনুশীলন ও অ্যাসাইনমেন্ট",
          desc: "নিয়মিত হোমওয়ার্ক, অ্যাসাইনমেন্ট ও অনুশীলন।",
        },
        {
          id: 7,
          step: "০৭",
          title: "নিরবচ্ছিন্ন পরীক্ষা ও মূল্যায়ন",
          desc: "নির্ধারিত সময় অন্তর পরীক্ষা ও মূল্যায়ন।",
        },
        {
          id: 8,
          step: "০৮",
          title: "অগ্রগতি পর্যবেক্ষণ ও ফিডব্যাক",
          desc: "শিক্ষার্থীদের অগ্রগতি পর্যবেক্ষণ ও প্রয়োজনীয় পরামর্শ প্রদান।",
        },
        {
          id: 9,
          step: "০৯",
          title: "বয়সভিত্তিক পাঠদান কৌশল",
          desc: "বয়স ও শিক্ষার স্তর অনুযায়ী পৃথক পাঠদান পদ্ধতি।",
        },
        {
          id: 10,
          step: "১০",
          title: "ত্রৈভাষিক শিক্ষাসামগ্রী",
          desc: "ইংরেজি, আরবি ও বাংলা ভাষায় শিক্ষাসামগ্রী প্রস্তুত করা।",
        },
      ],
    },

    // 14. Future Development Plan (Doc Section 14 verbatim specification)
    futureDevelopmentPlan: {
      sectionNumber: "14",
      tag: "ভবিষ্যৎ উন্নয়ন পরিকল্পনা",
      titleBn: "ভবিষ্যৎ উন্নয়ন পরিকল্পনা",
      titleEn: "Future Development Plan",
      badge: "উন্নয়ন পরিকল্পনা",
      intro: `${BRAND_BN}-এর লক্ষ্য একটি দীর্ঘমেয়াদি, সুসংগঠিত ও আন্তর্জাতিক ইসলামিক শিক্ষাপ্রতিষ্ঠান হিসেবে বিকশিত হওয়া।`,
      leadIn: "এ লক্ষ্য অর্জনে পর্যায়ক্রমে নিম্নলিখিত উদ্যোগ গ্রহণ করা হবে—",
      initiatives: [
        {
          id: 1,
          numBn: "১",
          text: "আন্তর্জাতিক মানসম্পন্ন অনলাইন শিক্ষাব্যবস্থা গড়ে তোলা।",
        },
        {
          id: 2,
          numBn: "২",
          text: "ইংরেজি, আরবি ও বাংলা ভাষায় শিক্ষাকার্যক্রম সম্প্রসারণ।",
        },
        {
          id: 3,
          numBn: "৩",
          text: "নতুন নতুন ইসলামিক কোর্স ও একাডেমিক বিভাগ চালু করা।",
        },
        {
          id: 4,
          numBn: "৪",
          text: "বিশ্বের বিভিন্ন দেশের যোগ্য ও অভিজ্ঞ শিক্ষকদের সম্পৃক্ত করা।",
        },
        {
          id: 5,
          numBn: "৫",
          text: "উন্নত Learning Management System (LMS) তৈরি ও পরিচালনা।",
        },
        {
          id: 6,
          numBn: "৬",
          text: "সমৃদ্ধ Digital Library ও E-Book Collection গড়ে তোলা।",
        },
        {
          id: 7,
          numBn: "৭",
          text: "ইসলামিক গবেষণা ও একাডেমিক প্রকাশনা কার্যক্রম সম্প্রসারণ।",
        },
        {
          id: 8,
          numBn: "৮",
          text: "আন্তর্জাতিক শিক্ষার্থী ও শিক্ষক কমিউনিটি গড়ে তোলা।",
        },
        {
          id: 9,
          numBn: "৯",
          text: "বিশ্বের বিভিন্ন ইসলামিক প্রতিষ্ঠান ও শিক্ষা সংস্থার সঙ্গে একাডেমিক সহযোগিতা প্রতিষ্ঠা।",
        },
        {
          id: 10,
          numBn: "১০",
          text: "শিক্ষকদের দক্ষতা উন্নয়নে নিয়মিত প্রশিক্ষণ কর্মসূচি চালু করা।",
        },
        {
          id: 11,
          numBn: "১১",
          text: "শিক্ষার্থীদের জন্য উন্নত পরীক্ষা, মূল্যায়ন ও অগ্রগতি পর্যবেক্ষণ ব্যবস্থা তৈরি।",
        },
        {
          id: 12,
          numBn: "১২",
          text: "ভবিষ্যতে প্রয়োজনীয় আইনগত অনুমোদন ও স্বীকৃতি অর্জনের মাধ্যমে প্রাতিষ্ঠানিক কার্যক্রমের পরিধি সম্প্রসারণ।",
        },
      ],
      closingPledge: "আমাদের অঙ্গীকার: জ্ঞান, ঈমান ও উত্তম চরিত্রের সমন্বয়ে একটি আলোকিত মুসলিম সমাজ গঠনে অবদান রাখা।",
    },
  },
};

export default siteConfig;