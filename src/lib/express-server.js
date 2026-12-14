import { cache } from "react";
import { cookies } from "next/headers";
import { normalizeLeavePolicy } from "@/lib/leave-policy-defaults";

export const CACHE_TAGS = {
  COURSES: "courses",
  EBOOKS: "ebooks",
  GALLERY: "gallery",
  FACULTY: "faculty",
  TESTIMONIALS: "testimonials",
  SADAQAH: "sadaqah",
  FINANCE_CATEGORIES: "finance-categories",
  LEAVE_POLICIES: "leave-policies",
};

const TIER_A_REVALIDATE_SECONDS = 300;

/**
 * Resolves the Express backend base URL from environment variables.
 */
export function getExpressBaseUrl() {
  const configured = (
    process.env.EXPRESS_API_URL ||
    process.env.NEXT_PUBLIC_SERVER_API ||
    "http://localhost:8000"
  )
    .trim()
    .replace(/\/+$/, "");
  return configured;
}

/**
 * Extracts the authenticated user from Next.js server cookies (qk_user / qk_role).
 * Wrapped in React.cache() so parallel SSR loaders parse cookies only once per request.
 */
export const getServerSessionUser = cache(async function getServerSessionUserImpl() {
  try {
    const cookieStore = await cookies();
    const rawUser = cookieStore.get("qk_user")?.value;
    const rawRole = cookieStore.get("qk_role")?.value;

    let parsedUser = null;
    if (rawUser) {
      try {
        parsedUser = JSON.parse(decodeURIComponent(rawUser));
      } catch {
        parsedUser = null;
      }
    }

    const role = (
      (rawRole ? decodeURIComponent(rawRole) : "") ||
      parsedUser?.role ||
      ""
    )
      .toLowerCase()
      .trim();

    if (!parsedUser && !role) {
      return null;
    }

    return {
      id: String(parsedUser?.id || parsedUser?._id || ""),
      name: parsedUser?.name || "ব্যবহারকারী",
      email: (parsedUser?.email || "").toLowerCase().trim(),
      role: role || "student",
      image: parsedUser?.image || null,
    };
  } catch {
    return null;
  }
});

/**
 * Builds authenticated headers for Express backend requests.
 */
export async function buildExpressAuthHeaders(extraHeaders = {}) {
  const sessionUser = await getServerSessionUser();
  const headers = {
    "Content-Type": "application/json",
    ...extraHeaders,
  };

  if (sessionUser) {
    if (sessionUser.id) headers["x-user-id"] = sessionUser.id;
    if (sessionUser.role) headers["x-user-role"] = sessionUser.role;
    if (sessionUser.email) headers["x-user-email"] = sessionUser.email;
    if (sessionUser.name) headers["x-user-name"] = encodeURIComponent(sessionUser.name);
  }

  return headers;
}

/**
 * Server-only fetch helper calling Express backend directly.
 * Supports Tier A Next.js Data Cache (`revalidate` + `tags`) for GET reads,
 * defaulting to `cache: "no-store"` for dynamic/transactional requests.
 */
export async function expressFetch(path, options = {}) {
  const baseUrl = getExpressBaseUrl();
  const url = `${baseUrl}${path.startsWith("/") ? path : `/${path}`}`;
  const {
    auth = false,
    headers: customHeaders = {},
    revalidate,
    tags,
    cache: explicitCache,
    ...restOptions
  } = options;

  const headers = auth
    ? await buildExpressAuthHeaders(customHeaders)
    : { "Content-Type": "application/json", ...customHeaders };

  const method = String(restOptions.method || "GET").toUpperCase();
  const useNextCache =
    method === "GET" && (revalidate !== undefined || (Array.isArray(tags) && tags.length > 0));

  const fetchInit = {
    ...restOptions,
    headers,
    ...(useNextCache
      ? {
          next: {
            ...(revalidate !== undefined ? { revalidate } : {}),
            ...(Array.isArray(tags) && tags.length > 0 ? { tags } : {}),
          },
        }
      : { cache: explicitCache || "no-store" }),
  };

  try {
    const res = await fetch(url, fetchInit);

    const data = await res.json().catch(() => null);
    return {
      ok: res.ok,
      status: res.status,
      data,
      error: res.ok ? null : data?.message || `HTTP ${res.status}`,
    };
  } catch (err) {
    console.error(`[expressFetch] Failed ${url}:`, err?.message || err);
    return {
      ok: false,
      status: 503,
      data: null,
      error: "এক্সপ্রেস সার্ভারের সাথে সংযোগ স্থাপন করা যায়নি।",
    };
  }
}

const DEFAULT_COURSE_IMAGE =
  "https://images.unsplash.com/photo-1609599006353-e629aaabfeae?q=80&w=600&auto=format&fit=crop";

/**
 * Extracts ONLY the per-hour rate from a database course document.
 */
export function extractHourlyRate(doc) {
  const direct = String(doc?.hourlyRate || doc?.hourlyFee || "").trim();
  if (direct) {
    return /ঘণ্টা|hr|hour|ساعة/i.test(direct) ? direct : `${direct} / hour`;
  }
  const rawFee = String(doc?.fee || "").trim();
  const parenMatch = rawFee.match(/\(([^)]*(?:ঘণ্টা|hr|hour)[^)]*)\)/i);
  if (parenMatch && parenMatch[1]) {
    return parenMatch[1].replace(/\s*\/\s*/, " / ").trim();
  }
  if (/ঘণ্টা|hr|hour|ساعة/i.test(rawFee)) {
    return rawFee.replace(/\s*\/\s*/, " / ").trim();
  }
  return rawFee || "";
}

function sanitizeModeLabel(value) {
  return String(value)
    .trim()
    .replace(/১-অন-১|১-টু-১|১\s+টু\s+১/g, "ওয়ান টু ওয়ান")
    .replace(/ওয়ান-অন-ওয়ান|ওয়ান-অন-ওয়ান|ওয়ান-টু-ওয়ান|ওয়ান-টু-ওয়ান/g, "ওয়ান টু ওয়ান")
    .replace(/1-on-1|1\s+on\s+1|1-to-1|1\s+to\s+1|one-on-one/gi, "One-to-One");
}

export function normalizeCourseModes(rawModes, fallbackLabel) {
  if (Array.isArray(rawModes) && rawModes.length > 0) {
    return rawModes.map(sanitizeModeLabel).filter(Boolean);
  }
  if (typeof rawModes === "string" && rawModes.trim()) {
    return rawModes.split(",").map(sanitizeModeLabel).filter(Boolean);
  }
  if (fallbackLabel && /গ্রুপ|group|৩-৫/i.test(fallbackLabel)) {
    return ["One-to-One Private Class", "Group Batch"];
  }
  return ["One-to-One Private Class"];
}

/**
 * Normalizes a course document returned from Express MongoDB so `_id` is always
 * a clean string and all display/status/translation fields have safe defaults.
 */
export function normalizeCourseDoc(doc) {
  if (!doc) return null;
  const id = String(doc._id || doc.id || doc.slug || "");
  const titleEn = String(doc.titleEn || doc.translations?.en?.title || "").trim();
  const titleBn = String(doc.titleBn || doc.translations?.bn?.title || "").trim();
  const titleAr = String(doc.titleAr || doc.translations?.ar?.title || "").trim();
  const canonicalTitle = titleEn || String(doc.title || "").trim() || titleBn || "Online Course";
  const status =
    doc.status || (doc.isPublished === false ? "pending" : "approved");
  const isPublished =
    typeof doc.isPublished === "boolean"
      ? doc.isPublished
      : status === "approved";

  const syllabus = Array.isArray(doc.syllabus)
    ? doc.syllabus
    : typeof doc.syllabus === "string"
    ? doc.syllabus
        .split("\n")
        .map((s) => s.trim())
        .filter(Boolean)
    : [];

  const features =
    Array.isArray(doc.features) && doc.features.length > 0
      ? doc.features
      : [
          "45-minute live interactive One-to-One sessions",
          "Guided by certified international scholars",
          "Dedicated separate batches for sisters & children",
          "Internationally verified digital certificate upon completion",
        ];

  return {
    ...doc,
    _id: id,
    id,
    slug: doc.slug || id,
    title: canonicalTitle,
    titleEn: titleEn || canonicalTitle,
    titleBn: titleBn || "",
    titleAr: titleAr || "",
    translations: doc.translations || {
      en: { title: titleEn || canonicalTitle },
      bn: { title: titleBn },
      ar: { title: titleAr },
    },
    department: doc.department || doc.category || "Quran Education",
    badge: doc.badge || "Live Online • Flexible Batch",
    level: doc.level || "Beginner",
    classDuration: doc.classDuration || "45 Minutes",
    duration: doc.duration || "3 Months (36 Classes)",
    lessons: doc.lessons || "36 Live Classes",
    schedule: doc.schedule || "4 Days / Week (Flexible)",
    classPlatform: doc.classPlatform || "Google Meet / Zoom Live",
    batchSize: doc.batchSize || "Flexible Batch & Personal Mentorship",
    courseModes: normalizeCourseModes(doc.courseModes, doc.batchSize),
    customModeNote: doc.customModeNote || "",
    seats: Number(doc.seats) || 15,
    enrolledCount: Number(doc.enrolledCount) || 0,
    instructor:
      doc.instructor ||
      doc.teacherName ||
      doc.creatorName ||
      "Certified International Scholars",
    instructorBio:
      doc.instructorBio || "Certified international instructor in Quran & Islamic Sciences",
    specialProvision: doc.specialProvision || "",
    hourlyRate: extractHourlyRate(doc),
    fee: extractHourlyRate(doc),
    shortDesc: doc.shortDesc || doc.description || "",
    fullDesc: doc.fullDesc || doc.shortDesc || doc.description || "",
    syllabus,
    features,
    requirements:
      doc.requirements ||
      "Smartphone or computer, stable internet connection, and regular class attendance.",
    image: doc.image || DEFAULT_COURSE_IMAGE,
    status,
    isPublished,
    rejectionReason: doc.rejectionReason || "",
    createdBy: doc.createdBy ? String(doc.createdBy) : null,
    creatorName: doc.creatorName || doc.instructor || "",
    creatorEmail: (doc.creatorEmail || "").toLowerCase().trim(),
    creatorRole: doc.creatorRole || "admin",
    reviewedBy: doc.reviewedBy || null,
    reviewedAt: doc.reviewedAt ? String(doc.reviewedAt) : null,
    createdAt: doc.createdAt ? String(doc.createdAt) : null,
    updatedAt: doc.updatedAt ? String(doc.updatedAt) : null,
  };
}

/**
 * Fetches courses for Admin / Teacher management dashboards from Express.
 * Primary: GET /api/courses/manage (with verified auth headers).
 * Backward-compatible fallback: if a remote Express deployment hasn't been
 * redeployed yet and routes `/manage` into `/:id` (returning 400 "Invalid Course ID" or 404),
 * cleanly reads `GET /api/courses` from Express, normalizes `_id`, and filters by role/status.
 */
export async function fetchManagedCoursesServer({
  status = "all",
  search = "",
  user = null,
} = {}) {
  const sessionUser = user || (await getServerSessionUser());
  const role = String(sessionUser?.role || "admin").toLowerCase();
  const isAdminActor = role === "admin" || role === "super_admin";

  const query = new URLSearchParams();
  if (status && status !== "all") query.set("status", status);
  if (search && search.trim()) query.set("search", search.trim());

  const manageResult = await expressFetch(
    `/api/courses/manage${query.toString() ? `?${query.toString()}` : ""}`,
    { auth: true }
  );

  if (manageResult.ok && Array.isArray(manageResult.data?.courses)) {
    const courses = manageResult.data.courses.map(normalizeCourseDoc);
    const publishedCourses = Array.isArray(manageResult.data?.publishedCourses)
      ? manageResult.data.publishedCourses.map(normalizeCourseDoc)
      : courses.filter((c) => c.status === "approved" && c.isPublished);

    const stats = manageResult.data?.stats || {
      total: courses.length,
      published: courses.filter((c) => c.status === "approved" && c.isPublished).length,
      pending: courses.filter((c) => c.status === "pending").length,
      rejected: courses.filter((c) => c.status === "rejected").length,
    };

    return { courses, publishedCourses, stats, error: null };
  }

  // Fallback when remote Express server has not yet deployed `/api/courses/manage`
  const isMissingManageRoute =
    manageResult.status === 400 || manageResult.status === 404;

  if (!isMissingManageRoute) {
    return {
      courses: [],
      publishedCourses: [],
      stats: { total: 0, published: 0, pending: 0, rejected: 0 },
      error: manageResult.error || "কোর্স তালিকা লোড করা যায়নি।",
    };
  }

  const allResult = await expressFetch("/api/courses", { auth: false });
  if (!allResult.ok || !Array.isArray(allResult.data)) {
    return {
      courses: [],
      publishedCourses: [],
      stats: { total: 0, published: 0, pending: 0, rejected: 0 },
      error: allResult.error || "কোর্স তালিকা লোড করা যায়নি।",
    };
  }

  const normalizedAll = allResult.data
    .map(normalizeCourseDoc)
    .sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));

  const publishedCourses = normalizedAll.filter(
    (c) => c.status === "approved" && c.isPublished
  );

  const scopedCourses = isAdminActor
    ? normalizedAll
    : normalizedAll.filter((c) => {
        const matchId =
          sessionUser?.id && c.createdBy && String(c.createdBy) === String(sessionUser.id);
        const matchEmail =
          sessionUser?.email &&
          c.creatorEmail &&
          c.creatorEmail.toLowerCase() === sessionUser.email.toLowerCase();
        return Boolean(matchId || matchEmail);
      });

  const stats = {
    total: scopedCourses.length,
    published: scopedCourses.filter((c) => c.status === "approved" && c.isPublished)
      .length,
    pending: scopedCourses.filter((c) => c.status === "pending").length,
    rejected: scopedCourses.filter((c) => c.status === "rejected").length,
  };

  let filtered = scopedCourses;
  if (status === "published" || status === "approved") {
    filtered = filtered.filter((c) => c.status === "approved" && c.isPublished);
  } else if (status === "pending") {
    filtered = filtered.filter((c) => c.status === "pending");
  } else if (status === "rejected") {
    filtered = filtered.filter((c) => c.status === "rejected");
  }

  if (search && search.trim()) {
    const q = search.trim().toLowerCase();
    filtered = filtered.filter(
      (c) =>
        c.titleBn.toLowerCase().includes(q) ||
        c.titleEn.toLowerCase().includes(q) ||
        c.department.toLowerCase().includes(q) ||
        c.instructor.toLowerCase().includes(q) ||
        c.creatorName.toLowerCase().includes(q)
    );
  }

  return {
    courses: filtered,
    publishedCourses,
    stats,
    error: null,
  };
}

/**
 * Fetches ONLY live approved & published courses from the MongoDB `courses`
 * collection via the Express backend API (zero static/mock fallbacks).
 * Returns `{ courses, error }` so pages can render clean empty or error states.
 */
export async function fetchPublishedCoursesWithMetaServer({ limit, search } = {}) {
  const params = new URLSearchParams();
  if (search) params.set("search", search);
  if (limit) params.set("limit", String(limit));

  const endpoint = limit
    ? `/api/courses/available${params.toString() ? `?${params.toString()}` : ""}`
    : `/api/courses${params.toString() ? `?${params.toString()}` : ""}`;

  const result = await expressFetch(
    endpoint,
    search
      ? { auth: false }
      : {
          auth: false,
          revalidate: TIER_A_REVALIDATE_SECONDS,
          tags: [CACHE_TAGS.COURSES],
        }
  );

  if (!result.ok) {
    return {
      courses: [],
      error:
        result.error ||
        "ডাটাবেস থেকে কোর্স লোড করা সম্ভব হয়নি। অনুগ্রহ করে কিছুক্ষণ পর আবার চেষ্টা করুন।",
    };
  }

  const rawDbCourses = Array.isArray(result.data)
    ? result.data
    : Array.isArray(result.data?.courses)
    ? result.data.courses
    : [];

  // Strictly keep only approved & published database courses with genuine MongoDB `_id`
  const dbCourses = rawDbCourses
    .map(normalizeCourseDoc)
    .filter((c) => c && c._id && c.status === "approved" && c.isPublished);

  const sliced =
    limit && Number.isFinite(Number(limit))
      ? dbCourses.slice(0, Number(limit))
      : dbCourses;

  return { courses: sliced, error: null };
}

/**
 * Convenience wrapper returning strictly live published MongoDB courses array.
 */
export async function fetchPublishedCoursesServer(options = {}) {
  const { courses } = await fetchPublishedCoursesWithMetaServer(options);
  return courses;
}

/**
 * Fetches a single live course by MongoDB ObjectId or slug from Express (no static fallback).
 */
export async function fetchCourseBySlugOrIdServer(idOrSlug) {
  const param = decodeURIComponent(String(idOrSlug || "")).trim();
  if (!param) return null;

  const result = await expressFetch(`/api/courses/${encodeURIComponent(param)}`, {
    auth: false,
    revalidate: TIER_A_REVALIDATE_SECONDS,
    tags: [CACHE_TAGS.COURSES],
  });
  if (result.ok && result.data && (result.data._id || result.data.id || result.data.slug)) {
    return normalizeCourseDoc(result.data);
  }

  // If remote Express only supports ObjectId on /:id, scan GET /api/courses by slug or _id
  if (result.status === 400 || result.status === 404) {
    const listResult = await expressFetch("/api/courses", { auth: false });
    const listData = Array.isArray(listResult.data)
      ? listResult.data
      : Array.isArray(listResult.data?.courses)
      ? listResult.data.courses
      : [];

    if (listResult.ok && listData.length > 0) {
      const lowerParam = param.toLowerCase();
      const matched = listData.find(
        (c) =>
          String(c._id || "").toLowerCase() === lowerParam ||
          String(c.slug || "").toLowerCase() === lowerParam
      );
      if (matched) return normalizeCourseDoc(matched);
    }
  }

  return null;
}

function buildQueryString(params = {}) {
  const qs = new URLSearchParams();
  for (const [key, value] of Object.entries(params || {})) {
    if (value !== undefined && value !== null && String(value).trim() !== "") {
      qs.set(key, String(value));
    }
  }
  const str = qs.toString();
  return str ? `?${str}` : "";
}

/**
 * Public SSR loaders (Express API, Tier A cached with tag revalidation)
 */
export async function fetchGalleryServer(params = {}) {
  const hasFilters = Object.keys(params || {}).length > 0;
  const res = await expressFetch(
    `/api/gallery${buildQueryString(params)}`,
    hasFilters
      ? { auth: false }
      : {
          auth: false,
          revalidate: TIER_A_REVALIDATE_SECONDS,
          tags: [CACHE_TAGS.GALLERY],
        }
  );
  if (!res.ok) return [];
  if (Array.isArray(res.data)) return res.data;
  if (Array.isArray(res.data?.items)) return res.data.items;
  if (Array.isArray(res.data?.gallery)) return res.data.gallery;
  return [];
}

export async function fetchPublicFacultyServer() {
  const res = await expressFetch("/api/users/faculty", {
    auth: false,
    revalidate: TIER_A_REVALIDATE_SECONDS,
    tags: [CACHE_TAGS.FACULTY],
  });
  if (!res.ok) return [];
  if (Array.isArray(res.data?.faculty)) return res.data.faculty;
  if (Array.isArray(res.data)) return res.data;
  return [];
}

export async function fetchEbooksServer() {
  const res = await expressFetch("/api/ebooks", {
    auth: false,
    revalidate: TIER_A_REVALIDATE_SECONDS,
    tags: [CACHE_TAGS.EBOOKS],
  });
  if (!res.ok) return [];
  if (Array.isArray(res.data)) return res.data;
  if (Array.isArray(res.data?.ebooks)) return res.data.ebooks;
  return [];
}

export async function fetchTestimonialsServer({ visibleOnly = false } = {}) {
  const endpoint = visibleOnly ? "/api/testimonials?visibleOnly=true" : "/api/testimonials";
  const res = await expressFetch(
    endpoint,
    visibleOnly
      ? {
          auth: false,
          revalidate: TIER_A_REVALIDATE_SECONDS,
          tags: [CACHE_TAGS.TESTIMONIALS],
        }
      : { auth: true }
  );
  if (!res.ok) return [];
  if (Array.isArray(res.data?.testimonials)) return res.data.testimonials;
  if (Array.isArray(res.data)) return res.data;
  return [];
}

export async function fetchSadaqahAccountsServer({ activeOnly = false } = {}) {
  const endpoint = activeOnly ? "/api/sadaqah?activeOnly=true" : "/api/sadaqah";
  const res = await expressFetch(
    endpoint,
    activeOnly
      ? {
          auth: false,
          revalidate: TIER_A_REVALIDATE_SECONDS,
          tags: [CACHE_TAGS.SADAQAH],
        }
      : { auth: true }
  );
  if (!res.ok) return [];
  if (Array.isArray(res.data?.accounts)) return res.data.accounts;
  if (Array.isArray(res.data)) return res.data;
  return [];
}

export async function fetchTeacherPayrollServer(month) {
  const targetMonth =
    month || `${new Date().getFullYear()}-${String(new Date().getMonth() + 1).padStart(2, "0")}`;
  const res = await expressFetch(
    `/api/finance/teacher-payroll?month=${encodeURIComponent(targetMonth)}`,
    { auth: true }
  );
  if (!res.ok || !res.data?.success) {
    return {
      month: targetMonth,
      summary: {
        totalTeachers: 0,
        totalHours: 0,
        totalPayable: 0,
        totalPaid: 0,
        totalDue: 0,
        confirmedCount: 0,
      },
      payroll: [],
    };
  }
  return {
    month: res.data.month || targetMonth,
    summary: res.data.summary || {
      totalTeachers: 0,
      totalHours: 0,
      totalPayable: 0,
      totalPaid: 0,
      totalDue: 0,
      confirmedCount: 0,
    },
    payroll: Array.isArray(res.data.payroll) ? res.data.payroll : [],
  };
}

export async function fetchNoticesServer() {
  const res = await expressFetch("/api/notices", { auth: true });
  if (!res.ok) return [];
  if (Array.isArray(res.data?.notices)) return res.data.notices;
  if (Array.isArray(res.data)) return res.data;
  return [];
}

export async function fetchMonthlyReportByIdServer(id) {
  if (!id) return null;
  const res = await expressFetch(`/api/monthly-reports/${encodeURIComponent(id)}`, {
    auth: false,
  });
  if (!res.ok || !res.data?.success) return null;
  return res.data.report || null;
}

/**
 * Authenticated Dashboard SSR loaders (Express API, auth: true)
 */
export async function fetchDashboardStatsServer() {
  const res = await expressFetch("/api/users/stats", { auth: true });
  return res.ok && res.data?.stats ? res.data.stats : null;
}

export async function fetchUsersServer(params = {}) {
  const res = await expressFetch(`/api/users/users${buildQueryString(params)}`, { auth: true });
  if (!res.ok) return [];
  if (Array.isArray(res.data)) return res.data;
  if (Array.isArray(res.data?.users)) return res.data.users;
  return [];
}

export async function fetchAuditLogsServer(params = {}) {
  const res = await expressFetch(`/api/users/audit-logs${buildQueryString(params)}`, { auth: true });
  if (!res.ok) return [];
  if (Array.isArray(res.data?.logs)) return res.data.logs;
  if (Array.isArray(res.data)) return res.data;
  return [];
}

export async function fetchCourseEnrollmentsServer(params = {}) {
  const res = await expressFetch(`/api/course-enrollments${buildQueryString(params)}`, {
    auth: true,
  });
  if (!res.ok) return [];
  if (Array.isArray(res.data?.enrollments)) return res.data.enrollments;
  if (Array.isArray(res.data)) return res.data;
  return [];
}

export async function fetchTeacherStudentsServer() {
  const res = await expressFetch("/api/teacher/students", { auth: true });
  if (!res.ok) return [];
  if (Array.isArray(res.data?.students)) return res.data.students;
  if (Array.isArray(res.data)) return res.data;
  return [];
}

export async function fetchTeacherApplicationsServer(params = {}) {
  const res = await expressFetch(`/api/teacher-applications${buildQueryString(params)}`, {
    auth: true,
  });
  if (!res.ok) return [];
  if (Array.isArray(res.data?.applications)) return res.data.applications;
  if (Array.isArray(res.data)) return res.data;
  return [];
}

export async function fetchTeacherLeavesServer(params = {}) {
  const res = await expressFetch(`/api/teacher-leaves${buildQueryString(params)}`, { auth: true });
  if (!res.ok) return [];
  if (Array.isArray(res.data?.leaves)) return res.data.leaves;
  if (Array.isArray(res.data)) return res.data;
  return [];
}

export async function fetchLeavePolicyServer() {
  const res = await expressFetch("/api/leave-policies", {
    auth: true,
    revalidate: TIER_A_REVALIDATE_SECONDS,
    tags: [CACHE_TAGS.LEAVE_POLICIES],
  });
  if (res.ok && res.data?.policy) {
    return normalizeLeavePolicy(res.data.policy);
  }
  return normalizeLeavePolicy(null);
}

export async function fetchTeacherDailyAttendanceServer(params = {}) {
  const res = await expressFetch(`/api/teacher-attendance${buildQueryString(params)}`, {
    auth: true,
  });
  if (!res.ok) return { records: [], stats: null };
  return {
    records: Array.isArray(res.data?.records) ? res.data.records : [],
    stats: res.data?.stats || null,
  };
}

export async function fetchStudentAttendanceServer(params = {}) {
  const res = await expressFetch(`/api/attendance${buildQueryString(params)}`, { auth: true });
  if (!res.ok) return [];
  if (Array.isArray(res.data)) return res.data;
  if (Array.isArray(res.data?.records)) return res.data.records;
  return [];
}

export async function fetchMonthlyReportsServer(params = {}) {
  const res = await expressFetch(`/api/monthly-reports${buildQueryString(params)}`, { auth: true });
  if (!res.ok) return [];
  if (Array.isArray(res.data?.reports)) return res.data.reports;
  if (Array.isArray(res.data)) return res.data;
  return [];
}

export async function fetchTeacherStudentAssignmentsServer(params = {}) {
  const res = await expressFetch(
    `/api/teacher-student-assignments${buildQueryString(params)}`,
    { auth: true }
  );
  if (!res.ok) return [];
  if (Array.isArray(res.data?.assignments)) return res.data.assignments;
  return [];
}

export async function fetchFinanceCategoriesServer() {
  const res = await expressFetch("/api/finance/categories", {
    auth: true,
    revalidate: TIER_A_REVALIDATE_SECONDS,
    tags: [CACHE_TAGS.FINANCE_CATEGORIES],
  });
  if (!res.ok) return [];
  if (Array.isArray(res.data?.categories)) return res.data.categories;
  if (Array.isArray(res.data)) return res.data;
  return [];
}

export async function fetchFinanceTransactionsServer(params = {}) {
  const res = await expressFetch(`/api/finance/transactions${buildQueryString(params)}`, {
    auth: true,
  });
  if (!res.ok) {
    return {
      transactions: [],
      metrics: { totalIncome: 0, totalExpense: 0, netBalance: 0 },
    };
  }
  return {
    transactions: Array.isArray(res.data?.transactions) ? res.data.transactions : [],
    metrics: res.data?.metrics || res.data?.summary || {
      totalIncome: 0,
      totalExpense: 0,
      netBalance: 0,
    },
  };
}

export async function fetchFinanceMonthlyReportServer(month = "") {
  const query = month ? `?month=${encodeURIComponent(month)}` : "";
  const res = await expressFetch(`/api/finance/monthly-report${query}`, { auth: true });
  const fallbackMonth =
    month || `${new Date().getFullYear()}-${String(new Date().getMonth() + 1).padStart(2, "0")}`;
  if (!res.ok || !res.data?.success) {
    return {
      month: fallbackMonth,
      summary: {
        totalIncome: 0,
        totalExpense: 0,
        netBalance: 0,
        incomeCount: 0,
        expenseCount: 0,
        totalCount: 0,
      },
      incomeByCategory: [],
      expenseByCategory: [],
      transactions: [],
    };
  }
  return {
    month: res.data.month || fallbackMonth,
    summary: res.data.summary || {
      totalIncome: 0,
      totalExpense: 0,
      netBalance: 0,
      incomeCount: 0,
      expenseCount: 0,
      totalCount: 0,
    },
    incomeByCategory: Array.isArray(res.data.incomeByCategory) ? res.data.incomeByCategory : [],
    expenseByCategory: Array.isArray(res.data.expenseByCategory) ? res.data.expenseByCategory : [],
    transactions: Array.isArray(res.data.transactions) ? res.data.transactions : [],
  };
}

export async function fetchMyFinanceHistoryServer() {
  const res = await expressFetch("/api/finance/my-history", { auth: true });
  if (!res.ok || !res.data?.success) {
    return {
      role: "student",
      user: null,
      summary: { totalIncome: 0, totalExpense: 0, totalAmount: 0, count: 0 },
      transactions: [],
    };
  }
  return {
    role: res.data.role || "student",
    user: res.data.user || null,
    payrollSummary: res.data.payrollSummary || null,
    summary: res.data.summary || { totalIncome: 0, totalExpense: 0, totalAmount: 0, count: 0 },
    transactions: Array.isArray(res.data.transactions) ? res.data.transactions : [],
  };
}

export async function fetchStudentFeeStatusServer(month) {
  const targetMonth =
    month || `${new Date().getFullYear()}-${String(new Date().getMonth() + 1).padStart(2, "0")}`;
  const res = await expressFetch(
    `/api/finance/student-fee-status?month=${encodeURIComponent(targetMonth)}`,
    { auth: true }
  );
  if (!res.ok || !res.data?.success) {
    return {
      month: targetMonth,
      summary: {
        totalStudents: 0,
        paidCount: 0,
        unpaidCount: 0,
        totalCollected: 0,
        totalDue: 0,
        collectionRate: 0,
      },
      students: [],
      monthlyTrend: [],
    };
  }
  return {
    month: res.data.month || targetMonth,
    summary: res.data.summary || {
      totalStudents: 0,
      paidCount: 0,
      unpaidCount: 0,
      totalCollected: 0,
      totalDue: 0,
      collectionRate: 0,
    },
    students: Array.isArray(res.data.students) ? res.data.students : [],
    monthlyTrend: Array.isArray(res.data.monthlyTrend) ? res.data.monthlyTrend : [],
  };
}

export async function fetchProfileServer(email) {
  const sessionUser = await getServerSessionUser();
  const targetEmail = email || sessionUser?.email;
  if (!targetEmail) return null;
  const res = await expressFetch(
    `/api/auth/profile?email=${encodeURIComponent(targetEmail)}`,
    { auth: true }
  );
  return res.ok && res.data?.user ? res.data.user : null;
}

export async function fetchMessagesInitialServer() {
  const sessionUser = await getServerSessionUser();
  if (!sessionUser) {
    return { sessionUser: null, conversations: [], contacts: [], permissions: [], allUsers: [] };
  }

  const calls = [
    expressFetch("/api/messages/conversations", { auth: true }),
    expressFetch("/api/messages/contacts", { auth: true }),
  ];

  if (sessionUser.role === "super_admin") {
    calls.push(expressFetch("/api/messages/admin/permissions", { auth: true }));
  }

  const [convRes, contactRes, permRes] = await Promise.all(calls);
  return {
    sessionUser,
    conversations: Array.isArray(convRes?.data?.conversations) ? convRes.data.conversations : [],
    contacts: Array.isArray(contactRes?.data?.contacts) ? contactRes.data.contacts : [],
    permissions: Array.isArray(permRes?.data?.permissions) ? permRes.data.permissions : [],
    allUsers: Array.isArray(permRes?.data?.users) ? permRes.data.users : [],
  };
}

export async function fetchCertificatesServer() {
  const res = await expressFetch("/api/certificates", { auth: true });
  if (!res.ok || !res.data?.success) {
    return {
      certificates: [],
      nextSerialPreview: "",
    };
  }
  return {
    certificates: Array.isArray(res.data.certificates) ? res.data.certificates : [],
    nextSerialPreview: res.data.nextSerialPreview || "",
  };
}

export async function verifySerialServer(serial) {
  const clean = decodeURIComponent(String(serial || "")).trim();
  if (!clean) return null;
  const res = await expressFetch(`/api/verify/${encodeURIComponent(clean)}`, {
    auth: false,
  });
  if (!res.ok || !res.data?.success) return null;
  return res.data;
}
