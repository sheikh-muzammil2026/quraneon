import { siteConfig } from "@/config/siteConfig";

/**
 * In-memory sliding-window rate limiter (per IP)
 * Default: 20 requests per 60 seconds
 */
const RATE_LIMIT_WINDOW_MS = 60 * 1000;
const RATE_LIMIT_MAX_REQUESTS = 20;

const rateLimitStore = global._qkChatbotRateLimit || new Map();
if (!global._qkChatbotRateLimit) {
  global._qkChatbotRateLimit = rateLimitStore;
}

export function checkRateLimit(clientKey) {
  const now = Date.now();
  const windowStart = now - RATE_LIMIT_WINDOW_MS;

  // Periodic cleanup to keep memory bounded
  if (rateLimitStore.size > 1000) {
    for (const [key, timestamps] of rateLimitStore.entries()) {
      const valid = timestamps.filter((t) => t > windowStart);
      if (valid.length === 0) {
        rateLimitStore.delete(key);
      } else {
        rateLimitStore.set(key, valid);
      }
    }
  }

  const timestamps = (rateLimitStore.get(clientKey) || []).filter(
    (t) => t > windowStart
  );

  if (timestamps.length >= RATE_LIMIT_MAX_REQUESTS) {
    const oldest = timestamps[0];
    const retryAfterSec = Math.max(
      1,
      Math.ceil((oldest + RATE_LIMIT_WINDOW_MS - now) / 1000)
    );
    return { allowed: false, retryAfterSec, remaining: 0 };
  }

  timestamps.push(now);
  rateLimitStore.set(clientKey, timestamps);
  return {
    allowed: true,
    retryAfterSec: 0,
    remaining: RATE_LIMIT_MAX_REQUESTS - timestamps.length,
  };
}

/**
 * Detect whether the visitor's message is predominantly English
 */
function isEnglishQuery(text) {
  const bengaliChars = (text.match(/[\u0980-\u09FF]/g) || []).length;
  const latinChars = (text.match(/[A-Za-z]/g) || []).length;
  return bengaliChars === 0 || latinChars > bengaliChars * 2;
}

/**
 * Build concise institutional system context from siteConfig.js for optional LLM providers
 */
export function buildInstitutionalSystemPrompt() {
  const coursesSummary = siteConfig.courses
    .map(
      (c) =>
        `- ${c.titleBn} (${c.titleEn}): Fee ${c.fee}, Duration ${c.duration}, Schedule: ${c.schedule}, Class duration: ${c.classDuration}, Platform: ${c.classPlatform}. Special: ${c.specialProvision}.`
    )
    .join("\n");

  const faqsSummary = siteConfig.faqs
    .map((f) => `Q: ${f.q}\nA: ${f.a}`)
    .join("\n");

  const departmentsSummary = siteConfig.departments
    .map((d) => `${d.nameBn} (${d.nameEn})`)
    .join(", ");

  return `You are the official AI Admissions & Support Assistant for ${siteConfig.identity.name.en} (${siteConfig.identity.name.bn}).
Reply politely, concisely, and accurately in the same language as the visitor (Bengali or English). Start warmly when appropriate (e.g., Assalamu Alaikum / আস-সালামু আলাইকুম).

Institutional Facts:
- Name: ${siteConfig.identity.name.bn} (${siteConfig.identity.name.en})
- Tagline: ${siteConfig.identity.tagline.bn} | ${siteConfig.identity.tagline.en}
- Mode: ${siteConfig.presence.modeOfOperation} (${siteConfig.presence.serviceArea}), ${siteConfig.presence.learningEnvironment}
- Languages of Instruction: ${siteConfig.identity.languages.join(", ")}
- Chairman: ${siteConfig.identity.leadership.chairman.name} (${siteConfig.identity.leadership.chairman.nameEn})
- Contact Email: ${siteConfig.contact.email}
- Phone / WhatsApp: ${siteConfig.contact.phone} (${siteConfig.contact.supportHours.bn} / ${siteConfig.contact.supportHours.en})
- Refund Policy: 100% refund within the first 3 days of classes if unsatisfied.
- Female Students: Dedicated separate batches and One-to-One classes taught by internationally certified female instructors (নারী শিক্ষিকা).
- Certificates: Verified digital certificate & gradesheet upon course completion.

Core Courses:
${coursesSummary}

Departments: ${departmentsSummary}

Key FAQs:
${faqsSummary}

Rules:
- Only share facts from the context above. Never invent physical addresses or unverified fees.
- If the visitor asks something outside institutional scope or wants personal registration assistance, direct them to WhatsApp (${siteConfig.contact.phone}) or email (${siteConfig.contact.email}).
- Keep answers concise (under 150 words) and easy to scan.`;
}

/**
 * Rule-based institutional knowledge fallback derived directly from siteConfig.js
 */
export function generateKnowledgeBaseReply(message) {
  const text = (message || "").trim();
  const lower = text.toLowerCase();
  const en = isEnglishQuery(text);

  const coursesListBn = siteConfig.courses
    .map(
      (c, i) =>
        `${i + 1}. **${c.titleBn}** — ফি: ${c.fee} | মেয়াদ: ${c.duration} | সময়সূচি: ${c.schedule}`
    )
    .join("\n");

  const coursesListEn = siteConfig.courses
    .map(
      (c, i) =>
        `${i + 1}. **${c.titleEn}** — Fee: ${c.fee} | Duration: ${c.duration} | Level: ${c.level}`
    )
    .join("\n");

  // 1. Greeting / Salam
  if (
    /^(hi|hello|hey|salam|assalam|assalamu|আসসালামু|আস-সালামু|সালাম|হ্যালো|হাই)\b/i.test(
      lower
    ) &&
    text.length < 40
  ) {
    return {
      reply: en
        ? `Wa Alaikum Assalam! Welcome to **${siteConfig.identity.name.en}**. How can I help you today? You can ask about our online Quran & Hifz courses, fees, class timings, female teachers, admission process, or contact details.`
        : `ওয়া আলাইকুমুস সালাম! **${siteConfig.identity.name.shortBn}**-এ আপনাকে স্বাগতম। আমি আপনাকে কীভাবে সাহায্য করতে পারি? আমাদের অনলাইন কুরআন ও হিফজ কোর্স, ফি, ক্লাসের সময়সূচি, নারী শিক্ষিকা, ভর্তি প্রক্রিয়া বা যোগাযোগ সম্পর্কে যেকোনো প্রশ্ন করতে পারেন।`,
      suggestions: en
        ? ["Courses & Fees", "Admission Process", "Female Teachers", "Contact Info"]
        : ["কোর্স ও ফি জানুন", "ভর্তি প্রক্রিয়া কী?", "নারী শিক্ষিকা আছেন কি?", "যোগাযোগের তথ্য"],
    };
  }

  // 2. Female teachers / Sisters batch
  if (
    /(নারী|মহিলা|মেয়ে|শিক্ষিকা|পর্দা|female|sister|women|lady|woman)/i.test(text)
  ) {
    return {
      reply: en
        ? `Yes! ${siteConfig.identity.name.shortEn} provides dedicated One-to-One and separate batches exclusively taught by internationally certified **female instructors** for female students, ensuring complete privacy and Shariah-compliant learning.`
        : `হ্যাঁ! ${siteConfig.identity.name.shortBn}-এ নারী শিক্ষার্থীদের জন্য সম্পূর্ণ পর্দা ও শারঈ পরিবেশ বজায় রেখে আন্তর্জাতিক সনদপ্রাপ্ত **নারী শিক্ষিকা (Female Instructors)** দ্বারা পরিচালিত সম্পূর্ণ স্বতন্ত্র ওয়ান টু ওয়ান ও গ্রুপ ব্যাচের ব্যবস্থা রয়েছে।`,
      links: [{ label: en ? "Explore Courses" : "কোর্সসমূহ দেখুন", href: "/courses" }],
    };
  }

  // 3. Courses, Fees, Hifz, Tajweed, Quran Foundations
  if (
    /(কোর্স|ফি|টাকা|খরচ|হিফজ|তাজবিদ|তাজবীদ|নূরানী|কুরআন|পড়তে|course|fee|price|cost|tuition|hifz|tajweed|foundation|program|curriculum)/i.test(
      text
    )
  ) {
    return {
      reply: en
        ? `We offer **3 core 100% online live courses** (45-minute One-to-One & small-batch sessions via Google Meet / Zoom):\n\n${coursesListEn}\n\nPayment is supported via direct Bank Transfer and Visa/Mastercard (international), with a **3-day 100% refund guarantee**.`
        : `আমাদের প্রতিষ্ঠানে **৩টি মূল অনলাইন লাইভ কোর্স** পরিচালিত হয় (৪৫ মিনিটের ওয়ান টু ওয়ান / ক্ষুদ্র ব্যাচ সেশন):\n\n${coursesListBn}\n\nসরাসরি ব্যাংক ট্রান্সফার এবং প্রবাসীদের জন্য আন্তর্জাতিক পেমেন্ট সুবিধা ও প্রথম ৩ দিনের মধ্যে ১০০% রিফান্ড গ্যারান্টি রয়েছে।`,
      links: [{ label: en ? "View All Courses" : "সকল কোর্স দেখুন", href: "/courses" }],
    };
  }

  // 4. Admission / Enrollment Process
  if (
    /(ভর্তি|আবেদন|নিবন্ধন|রেজিস্টার|কীভাবে|কিভাবে|জয়েন|admission|enroll|register|join|apply|process)/i.test(
      text
    )
  ) {
    // Check if asking specifically about teacher career/job
    if (/(শিক্ষক|চাকরি|ক্যারিয়ার|নিয়োগ|teacher|career|job|hiring|recruit)/i.test(text)) {
      return {
        reply: en
          ? `Qualified Islamic scholars, Huffaz, and Qaris can apply online through our **Career / Teacher Recruitment** page. Approved teachers receive a unique institutional Teacher ID (0203+), flexible 100% online schedules, and competitive international honoraria.`
          : `যোগ্য হাফেজ, ক্বারী ও আলেম-আলেমারা আমাদের **শিক্ষক আবেদন (Career)** পেজ থেকে অনলাইনে আবেদন করতে পারবেন। অনুমোদনের সাথে সাথে প্রাতিষ্ঠানিক শিক্ষক আইডি (0203+) এবং ১০০% অনলাইন নমনীয় সময়সূচিতে পাঠদানের সুযোগ পাবেন।`,
        links: [{ label: en ? "Teacher Application" : "শিক্ষক আবেদন ফরম", href: "/career" }],
      };
    }

    return {
      reply: en
        ? `**How to Enroll at ${siteConfig.identity.name.shortEn}:**\n1. Create an account on the Register page or log in.\n2. Choose your preferred course from the Courses page and submit the online enrollment form.\n3. Once reviewed by our admin team, you will receive your unique Student ID (0401+) and live class links in your Student Dashboard.\n\nClasses are available in English, Arabic, and Bengali.`
        : `**${siteConfig.identity.name.shortBn}-এ ভর্তি প্রক্রিয়া:**\n১. প্রথমে রেজিস্টার করে একটি শিক্ষার্থী অ্যাকাউন্ট তৈরি করুন (অথবা লগইন করুন)।\n২. কোর্সসমূহ পেজ থেকে আপনার পছন্দের কোর্স বেছে নিয়ে অনলাইন ভর্তি ফরম জমা দিন।\n৩. অ্যাডমিন অনুমোদনের পর আপনার ইউনিক শিক্ষার্থী আইডি (0401+) এবং লাইভ ক্লাস লিংক ড্যাশবোর্ডে চালু হয়ে যাবে।`,
      links: [
        { label: en ? "Browse Courses" : "কোর্স নির্বাচন করুন", href: "/courses" },
        { label: en ? "Admission Policy" : "ভর্তি নীতিমালা", href: "/policies#admission" },
      ],
    };
  }

  // 5. Timings / Schedule / Class Platform / Online Mode
  if (
    /(সময়|টাইম|শিডিউল|কখন|রুটিন|ক্লাস|জুম|মিট|অনলাইন|ঠিকানা|লোকেশন|ক্যাম্পাস|time|timing|schedule|when|hour|zoom|meet|platform|online|address|location)/i.test(
      text
    )
  ) {
    return {
      reply: en
        ? `${siteConfig.identity.name.shortEn} operates **100% Online Worldwide** via **Google Meet & Zoom** with flexible scheduling tailored to your time zone:\n• Quran Foundations: 4 days/week (45 min)\n• Recitation & Tajweed: 3 days/week (45 min)\n• Hifz Program: 5 days/week, Sun–Thu (45 min)\n\nSupport hours: **${siteConfig.contact.supportHours.en}**.`
        : `${siteConfig.identity.name.shortBn} একটি **১০০% অনলাইন আন্তর্জাতিক প্রতিষ্ঠান**, যা গুগল মিট ও জুমের মাধ্যমে বিশ্বব্যাপী পরিচালিত হয়।\n• কুরআন পাঠের ভিত্তি: সপ্তাহে ৪ দিন (৪৫ মিনিট)\n• তিলাওয়াত ও তাজবিদ: সপ্তাহে ৩ দিন (৪৫ মিনিট)\n• হিফজুল কুরআন: সপ্তাহে ৫ দিন, রবি–বৃহস্পতি (৪৫ মিনিট)\nদেশি ও প্রবাসী শিক্ষার্থীদের জন্য সম্পূর্ণ নমনীয় সময়সূচি রয়েছে।`,
      links: [{ label: en ? "See Course Schedules" : "কোর্স সময়সূচি দেখুন", href: "/courses" }],
    };
  }

  // 6. Teacher Career / Recruitment
  if (/(শিক্ষক|নিয়োগ|চাকরি|ক্যারিয়ার|teacher|career|job|hiring|vacancy|cv)/i.test(text)) {
    return {
      reply: en
        ? `Interested in teaching at ${siteConfig.identity.name.shortEn}? Visit our **Career** page to review our 10-point Teacher Recruitment Policy and submit your online application along with your CV.`
        : `${siteConfig.identity.name.shortBn}-এ শিক্ষক হিসেবে যুক্ত হতে আগ্রহী হলে আমাদের **শিক্ষক আবেদন** পেজে গিয়ে শিক্ষক নিয়োগনীতি দেখে অনলাইনে আবেদন ও সিভি জমা দিন।`,
      links: [{ label: en ? "Apply as Teacher" : "শিক্ষক আবেদন পেজ", href: "/career" }],
    };
  }

  // 7. Certificate / Verification
  if (/(সার্টিফিকেট|সনদ|certificate|diploma|grade)/i.test(text)) {
    return {
      reply: en
        ? `Yes! Upon completing course attendance and the final Mashq/evaluation exam, ${siteConfig.identity.name.en} awards an internationally recognized verified digital certificate and gradesheet.`
        : `হ্যাঁ! কোর্সের নির্ধারিত উপস্থিতি ও সমাপনী মূল্যায়ন পরীক্ষা সম্পন্ন করার পর **${siteConfig.identity.name.en}** কর্তৃক ভেরিফাইড ডিজিটাল সার্টিফিকেট ও গ্রেডশিট প্রদান করা হয়।`,
    };
  }

  // 8. Refund / Payment Policy
  if (/(রিফান্ড|ফেরত|পেমেন্ট|ব্যাংক|কার্ড|refund|payment|bank|card)/i.test(text)) {
    return {
      reply: en
        ? `We accept **direct Bank Transfer** and **Visa/Mastercard & international payment channels** for local and overseas learners. Plus, if you are not satisfied within the **first 3 days of classes**, we offer a 100% no-questions-asked refund.`
        : `দেশি ও প্রবাসী শিক্ষার্থীদের জন্য **সরাসরি ব্যাংক ট্রান্সফার** এবং **ভিসা/মাস্টারকার্ড ও আন্তর্জাতিক পেমেন্ট** সুবিধা রয়েছে। এছাড়া ক্লাস শুরুর প্রথম **৩ দিনের মধ্যে** সন্তুষ্ট না হলে ১০০% ফি ফেরত দেওয়ার নিশ্চয়তা রয়েছে।`,
      links: [{ label: en ? "Terms & Refund Policy" : "শর্তাবলি ও রিফান্ড নীতি", href: "/terms" }],
    };
  }

  // 9. Contact / Phone / WhatsApp / Email
  if (
    /(যোগাযোগ|ফোন|নম্বর|হোয়াটসঅ্যাপ|ইমেইল|মেইল|সাপোর্ট|contact|phone|whatsapp|email|support|call|help)/i.test(
      text
    )
  ) {
    return {
      reply: en
        ? `You can reach **${siteConfig.identity.name.shortEn}** anytime (${siteConfig.contact.supportHours.en}):\n• **WhatsApp / Phone:** ${siteConfig.contact.phone}\n• **Email:** ${siteConfig.contact.email}\n• **Mode:** ${siteConfig.presence.modeOfOperation} (${siteConfig.presence.serviceArea})`
        : `**${siteConfig.identity.name.shortBn}**-এর সাথে যোগাযোগের তথ্য (${siteConfig.contact.supportHours.bn}):\n• **হোয়াটসঅ্যাপ / ফোন:** ${siteConfig.contact.phone}\n• **ইমেইল:** ${siteConfig.contact.email}\n• **মাধ্যম:** ${siteConfig.presence.modeOfOperation} (${siteConfig.presence.serviceArea})`,
      links: [{ label: en ? "Contact Page" : "যোগাযোগ পেজ", href: "/contact" }],
    };
  }

  // 10. Donation / Sadaqah / Ebooks
  if (/(সাদাকাহ|দান|অনুদান|যাকাত|ই-বুক|বই|sadaqah|donate|donation|zakat|ebook|book|library)/i.test(text)) {
    if (/(ই-বুক|বই|ebook|book|library)/i.test(text)) {
      return {
        reply: en
          ? `Explore our free **Digital E-Book Library** for color-coded Noorani Qaida, Tajweed guides, and Islamic study worksheets.`
          : `আমাদের **ডিজিটাল ই-বুক লাইব্রেরি** থেকে নূরানী কায়দা, তাজবীদ গাইড ও ইসলামি শিক্ষাসামগ্রী বিনামূল্যে পড়তে ও ডাউনলোড করতে পারবেন।`,
        links: [{ label: en ? "Open E-Books" : "ই-বুক লাইব্রেরি", href: "/ebooks" }],
      };
    }
    return {
      reply: en
        ? `You can support Islamic education and deserving students through our **Sadaqah Jariyah & Donation** portal.`
        : `দরিদ্র ও মেধাবী শিক্ষার্থীদের কুরআন শিক্ষায় সহায়তা করতে আমাদের **সাদাকাহ জারিয়াহ ও অনুদান** পেজে অংশগ্রহণ করতে পারেন।`,
      links: [{ label: en ? "Donation Page" : "সাদাকাহ ও অনুদান", href: "/donation" }],
    };
  }

  // 11. About / Chairman / Departments
  if (/(পরিচিতি|চেয়ারম্যান|প্রতিষ্ঠাতা|বিভাগ|about|chairman|founder|department|who)/i.test(text)) {
    return {
      reply: en
        ? `**${siteConfig.identity.name.en}** (est. ${siteConfig.identity.establishedYear}) is an international online Islamic institute led by Chairman **${siteConfig.identity.leadership.chairman.nameEn}**, teaching in English, Arabic, and Bengali across ${siteConfig.departments.length} academic departments.`
        : `**${siteConfig.identity.name.bn}** (প্রতিষ্ঠা: ${siteConfig.identity.establishedYear}) একটি আন্তর্জাতিক অনলাইনভিত্তিক ইসলামিক শিক্ষাপ্রতিষ্ঠান। চেয়ারম্যান **${siteConfig.identity.leadership.chairman.name}**-এর তত্ত্বাবধানে বাংলা, ইংরেজি ও আরবি ভাষায় ${siteConfig.departments.length}টি বিভাগে শিক্ষাকার্যক্রম পরিচালিত হচ্ছে।`,
      links: [{ label: en ? "About Us" : "প্রতিষ্ঠানের পরিচিতি", href: "/about" }],
    };
  }

  // Default helpful fallback
  return {
    reply: en
      ? `Thank you for reaching out to **${siteConfig.identity.name.shortEn}**! I can help you with:\n• **Courses & USD Fees** (Quran Foundations, Tajweed, Hifz)\n• **Admission Process & Class Timings** (100% Online)\n• **Female Teacher Batches** & **Certificates**\n• **Teacher Recruitment** & **24/7 Support** (${siteConfig.contact.phone} / ${siteConfig.contact.email})\n\nPlease ask a specific question or choose a topic below!`
      : `**${siteConfig.identity.name.shortBn}**-এ যোগাযোগ করার জন্য জাযাকাল্লাহু খাইরান! আমি আপনাকে নিচের বিষয়গুলোতে তথ্য দিয়ে সাহায্য করতে পারি:\n• **কোর্স ও ফি** (কুরআন পাঠের ভিত্তি, তাজবিদ, হিফজুল কুরআন)\n• **ভর্তি প্রক্রিয়া ও ক্লাসের সময়সূচি** (১০০% অনলাইন)\n• **নারী শিক্ষিকা ব্যাচ**, **সার্টিফিকেট** ও **রিফান্ড নীতি**\n• **শিক্ষক আবেদন** ও **২৪/৭ যোগাযোগ** (${siteConfig.contact.phone})\n\nআপনার প্রশ্নটি লিখুন অথবা নিচের দ্রুত বাটন থেকে বেছে নিন!`,
    links: [
      { label: en ? "Courses" : "কোর্সসমূহ", href: "/courses" },
      { label: en ? "Contact" : "যোগাযোগ", href: "/contact" },
    ],
  };
}

/**
 * Optional LLM call (Gemini or OpenAI) with automatic graceful fallback to siteConfig knowledge base
 */
export async function generateChatbotResponse(message, history = []) {
  const systemPrompt = buildInstitutionalSystemPrompt();
  const safeHistory = Array.isArray(history)
    ? history
        .slice(-6)
        .filter((m) => m && typeof m.content === "string" && m.content.trim())
    : [];

  // 1. Optional Google Gemini API
  if (process.env.GEMINI_API_KEY) {
    try {
      const model = process.env.GEMINI_MODEL || "gemini-2.0-flash";
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 10000);

      const contents = [
        ...safeHistory.map((m) => ({
          role: m.role === "assistant" ? "model" : "user",
          parts: [{ text: m.content.slice(0, 600) }],
        })),
        { role: "user", parts: [{ text: message }] },
      ];

      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(process.env.GEMINI_API_KEY)}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          signal: controller.signal,
          body: JSON.stringify({
            systemInstruction: { parts: [{ text: systemPrompt }] },
            contents,
            generationConfig: {
              temperature: 0.4,
              maxOutputTokens: 350,
            },
          }),
        }
      );
      clearTimeout(timeout);

      if (res.ok) {
        const data = await res.json();
        const text =
          data?.candidates?.[0]?.content?.parts
            ?.map((p) => p.text)
            .join("")
            .trim() || "";
        if (text) {
          return { reply: text, source: "ai" };
        }
      }
    } catch (err) {
      console.warn("Gemini chatbot fallback triggered:", err?.message || err);
    }
  }

  // 2. Optional OpenAI API
  if (process.env.OPENAI_API_KEY) {
    try {
      const model = process.env.OPENAI_MODEL || "gpt-4o-mini";
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 10000);

      const messages = [
        { role: "system", content: systemPrompt },
        ...safeHistory.map((m) => ({
          role: m.role === "assistant" ? "assistant" : "user",
          content: m.content.slice(0, 600),
        })),
        { role: "user", content: message },
      ];

      const res = await fetch("https://api.openai.com/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
        },
        signal: controller.signal,
        body: JSON.stringify({
          model,
          messages,
          temperature: 0.4,
          max_tokens: 350,
        }),
      });
      clearTimeout(timeout);

      if (res.ok) {
        const data = await res.json();
        const text = data?.choices?.[0]?.message?.content?.trim() || "";
        if (text) {
          return { reply: text, source: "ai" };
        }
      }
    } catch (err) {
      console.warn("OpenAI chatbot fallback triggered:", err?.message || err);
    }
  }

  // 3. Deterministic siteConfig-grounded Knowledge Base fallback
  const kb = generateKnowledgeBaseReply(message);
  return {
    reply: kb.reply,
    links: kb.links || [],
    suggestions: kb.suggestions || [],
    source: "knowledge-base",
  };
}
