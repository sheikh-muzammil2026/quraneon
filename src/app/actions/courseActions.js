"use server";

import { revalidatePath, revalidateTag } from "next/cache";
import {
  expressFetch,
  getServerSessionUser,
  extractHourlyRate,
  normalizeCourseModes,
  CACHE_TAGS,
} from "@/lib/express-server";

function isValidMongoId(val) {
  return typeof val === "string" && /^[a-fA-F0-9]{24}$/.test(val.trim());
}

function generateSlug(titleEn, titleBn) {
  const source = String(titleEn || titleBn || "course")
    .trim()
    .toLowerCase();
  const ascii = source
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
  return `${ascii || "course"}-${Date.now().toString(36)}`;
}

function revalidateAllCourseRoutes(slug) {
  revalidateTag(CACHE_TAGS.COURSES, "max");
  revalidatePath("/");
  revalidatePath("/courses");
  if (slug) {
    revalidatePath(`/courses/${slug}`);
  }
  revalidatePath("/dashboard/admin/academics/course-management");
  revalidatePath("/dashboard/admin");
  revalidatePath("/dashboard/teacher");
}

function buildNormalizedCoursePayload(payload) {
  const titleEn = String(
    payload?.titleEn || payload?.translations?.en?.title || payload?.title || ""
  ).trim();
  const titleBn = String(
    payload?.titleBn || payload?.translations?.bn?.title || ""
  ).trim();
  const titleAr = String(
    payload?.titleAr || payload?.translations?.ar?.title || ""
  ).trim();
  const primaryTitle = titleEn || titleBn;

  const parseArray = (arr, textFallback) =>
    Array.isArray(arr)
      ? arr.map((item) => String(item).trim()).filter(Boolean)
      : typeof textFallback === "string"
        ? textFallback
            .split("\n")
            .map((item) => item.trim())
            .filter(Boolean)
        : [];

  const syllabus = parseArray(
    payload?.syllabus || payload?.translations?.en?.syllabus,
    payload?.syllabusText
  );
  const features = parseArray(
    payload?.features || payload?.translations?.en?.features,
    payload?.featuresText
  );

  const courseModes = normalizeCourseModes(payload?.courseModes, payload?.batchSize);
  const hourlyRate = extractHourlyRate({
    hourlyRate: payload?.hourlyRate || payload?.fee,
  });

  const badge =
    String(payload?.badge || payload?.translations?.en?.badge || "").trim() ||
    `Live Online • ${courseModes[0]}`;
  const duration = String(
    payload?.duration || payload?.translations?.en?.duration || "3 Months (36 Classes)"
  ).trim();
  const classDuration = String(
    payload?.classDuration || payload?.translations?.en?.classDuration || "45 Minutes"
  ).trim();
  const lessons = String(payload?.lessons || duration).trim();
  const schedule = String(
    payload?.schedule || payload?.translations?.en?.schedule || "4 Days / Week (Flexible)"
  ).trim();
  const classPlatform = String(
    payload?.classPlatform ||
      payload?.translations?.en?.classPlatform ||
      "Google Meet / Zoom Live"
  ).trim();
  const instructor = String(
    payload?.instructor ||
      payload?.translations?.en?.instructor ||
      "Certified International Scholars"
  ).trim();
  const instructorBio = String(
    payload?.instructorBio || "Certified international instructor in Quran & Islamic Sciences"
  ).trim();
  const customModeNote = String(
    payload?.customModeNote || payload?.translations?.en?.customModeNote || ""
  ).trim();
  const specialProvision = String(
    payload?.specialProvision || payload?.translations?.en?.specialProvision || ""
  ).trim();
  const shortDesc = String(
    payload?.shortDesc || payload?.translations?.en?.shortDesc || ""
  ).trim();
  const fullDesc = String(
    payload?.fullDesc || payload?.translations?.en?.fullDesc || shortDesc
  ).trim();
  const requirements = String(
    payload?.requirements ||
      "Smartphone or computer, stable internet connection, and regular class attendance."
  ).trim();

  const resolvedSyllabus =
    syllabus.length > 0 ? syllabus : ["Structured core curriculum included"];
  const resolvedFeatures =
    features.length > 0
      ? features
      : [
          "45-minute live interactive sessions",
          "Digital color-coded sheets & PDF study guides",
          "Dedicated separate batches for sisters & children",
          "Final evaluation & internationally verified certificate",
        ];

  const sanitizeLangBlock = (block) => ({
    title: String(block?.title || "").trim(),
    badge: String(block?.badge || "").trim(),
    customModeNote: String(block?.customModeNote || "").trim(),
    duration: String(block?.duration || "").trim(),
    classDuration: String(block?.classDuration || "").trim(),
    schedule: String(block?.schedule || "").trim(),
    classPlatform: String(block?.classPlatform || "").trim(),
    instructor: String(block?.instructor || "").trim(),
    specialProvision: String(block?.specialProvision || "").trim(),
    shortDesc: String(block?.shortDesc || "").trim(),
    fullDesc: String(block?.fullDesc || "").trim(),
    syllabus: parseArray(block?.syllabus),
    features: parseArray(block?.features),
  });

  const translations = {
    en: {
      ...sanitizeLangBlock(payload?.translations?.en),
      title: primaryTitle,
      badge,
      customModeNote,
      duration,
      classDuration,
      schedule,
      classPlatform,
      instructor,
      specialProvision,
      shortDesc,
      fullDesc,
      syllabus: resolvedSyllabus,
      features: resolvedFeatures,
    },
    bn: {
      ...sanitizeLangBlock(payload?.translations?.bn),
      title: titleBn || sanitizeLangBlock(payload?.translations?.bn).title,
    },
    ar: {
      ...sanitizeLangBlock(payload?.translations?.ar),
      title: titleAr || sanitizeLangBlock(payload?.translations?.ar).title,
    },
  };

  const clean = {
    title: primaryTitle,
    titleEn: primaryTitle,
    titleBn: titleBn || "",
    titleAr: titleAr || "",
    department: String(payload?.department || "Quran Education").trim(),
    level: String(payload?.level || "Beginner").trim(),
    badge,
    hourlyRate,
    fee: hourlyRate,
    duration,
    classDuration,
    lessons,
    schedule,
    classPlatform,
    batchSize: String(payload?.batchSize || courseModes.join(" • ")).trim(),
    courseModes,
    customModeNote,
    seats: Number(payload?.seats) || 15,
    instructor,
    instructorBio,
    specialProvision,
    shortDesc,
    fullDesc,
    syllabus: resolvedSyllabus,
    features: resolvedFeatures,
    requirements,
    translations,
    image: String(payload?.image || "").trim(),
  };

  return clean;
}

/**
 * Server Action: Create a course in the main `courses` collection via Express backend.
 * Role-based publishing is strictly enforced:
 * - teacher -> status: "pending", isPublished: false
 * - admin / super_admin -> status: "approved", isPublished: true
 */
export async function createCourseAction(payload) {
  const user = await getServerSessionUser();
  if (!user || !["teacher", "admin", "super_admin"].includes(user.role)) {
    return {
      success: false,
      message: "অননুমোদিত অনুরোধ। কোর্স তৈরি করতে অনুগ্রহ করে পুনরায় লগইন করুন।",
    };
  }

  const normalized = buildNormalizedCoursePayload(payload);
  if (!normalized.title) {
    return {
      success: false,
      message: "Course title (English) is required.",
    };
  }

  const isAdminActor = user.role === "admin" || user.role === "super_admin";

  const enrichedPayload = {
    ...normalized,
    slug: payload?.slug || generateSlug(normalized.titleEn, normalized.titleBn),
    status: isAdminActor ? "approved" : "pending",
    isPublished: isAdminActor,
    rejectionReason: "",
    createdBy: user.id || null,
    creatorName: user.name || "ব্যবহারকারী",
    creatorEmail: user.email || "",
    creatorRole: user.role,
    reviewedBy: isAdminActor ? user.name || user.email : null,
    reviewedAt: isAdminActor ? new Date().toISOString() : null,
  };

  const result = await expressFetch("/api/courses", {
    method: "POST",
    auth: true,
    body: JSON.stringify(enrichedPayload),
  });

  if (!result.ok || !result.data?.success) {
    return {
      success: false,
      message: result.data?.message || result.error || "কোর্স সংরক্ষণ করা যায়নি।",
    };
  }

  const createdCourse = result.data.course || result.data.data || enrichedPayload;
  revalidateAllCourseRoutes(createdCourse?.slug);

  return {
    success: true,
    message:
      result.data.message ||
      (isAdminActor
        ? "নতুন কোর্স সফলভাবে তৈরি ও পাবলিক পেজে প্রকাশ করা হয়েছে!"
        : "আপনার কোর্সটি সফলভাবে জমা দেওয়া হয়েছে। অ্যাডমিন অনুমোদনের পর এটি পাবলিক পেজে প্রকাশিত হবে।"),
    course: createdCourse,
  };
}

/**
 * Server Action: Update an existing course in MongoDB `courses` collection by `_id`.
 */
export async function updateCourseAction(courseId, payload) {
  const user = await getServerSessionUser();
  if (!user || !["teacher", "admin", "super_admin"].includes(user.role)) {
    return {
      success: false,
      message: "অননুমোদিত অনুরোধ। কোর্স সম্পাদনা করতে অনুগ্রহ করে লগইন করুন।",
    };
  }

  const cleanId = String(courseId || "").trim();
  if (!isValidMongoId(cleanId)) {
    return {
      success: false,
      message: "অকার্যকর কোর্স আইডি। শুধুমাত্র ডেটাবেজে সংরক্ষিত কোর্স সম্পাদনা করা যাবে।",
    };
  }

  const normalized = buildNormalizedCoursePayload(payload);
  if (!normalized.title) {
    return {
      success: false,
      message: "Course title (English) is required.",
    };
  }

  let result = await expressFetch(`/api/courses/${encodeURIComponent(cleanId)}`, {
    method: "PUT",
    auth: true,
    body: JSON.stringify(normalized),
  });

  // Backward-compatible fallback if remote Express only has PATCH /:id
  if (!result.ok && (result.status === 404 || result.status === 405)) {
    result = await expressFetch(`/api/courses/${encodeURIComponent(cleanId)}`, {
      method: "PATCH",
      auth: true,
      body: JSON.stringify(normalized),
    });
  }

  if (!result.ok || !result.data?.success) {
    return {
      success: false,
      message: result.data?.message || result.error || "কোর্স হালনাগাদ করা যায়নি।",
    };
  }

  const updatedCourse = result.data.course || result.data.data || normalized;
  revalidateAllCourseRoutes(updatedCourse?.slug || payload?.slug);

  return {
    success: true,
    message: result.data.message || "কোর্সের তথ্য সফলভাবে হালনাগাদ করা হয়েছে!",
    course: updatedCourse,
  };
}

/**
 * Server Action: Admin Approve & Publish OR Reject a teacher-submitted course.
 * Targets genuine MongoDB `course._id`.
 */
export async function reviewCourseAction(courseId, action, rejectionReason = "") {
  const user = await getServerSessionUser();
  if (!user || !["admin", "super_admin"].includes(user.role)) {
    return {
      success: false,
      message: "শুধুমাত্র অ্যাডমিন বা সুপার অ্যাডমিন কোর্স অনুমোদন বা বাতিল করতে পারেন।",
    };
  }

  const cleanId = String(courseId || "").trim();
  if (!isValidMongoId(cleanId) || !["approve", "reject"].includes(action)) {
    return {
      success: false,
      message: "অকার্যকর কোর্স আইডি অথবা অ্যাকশন।",
    };
  }

  const isApprove = action === "approve";
  let result = await expressFetch(`/api/courses/${encodeURIComponent(cleanId)}/review`, {
    method: "PATCH",
    auth: true,
    body: JSON.stringify({ action, rejectionReason }),
  });

  // Backward-compatible fallback if remote Express has not yet deployed `/review` sub-route
  if (!result.ok && result.status === 404) {
    result = await expressFetch(`/api/courses/${encodeURIComponent(cleanId)}`, {
      method: "PATCH",
      auth: true,
      body: JSON.stringify({
        status: isApprove ? "approved" : "rejected",
        isPublished: isApprove,
        rejectionReason: isApprove ? "" : String(rejectionReason || "").trim(),
        reviewedBy: user.name || user.email || "অ্যাডমিন",
        reviewedAt: new Date().toISOString(),
      }),
    });
  }

  if (!result.ok || !result.data?.success) {
    return {
      success: false,
      message: result.data?.message || result.error || "কোর্স পর্যালোচনা সম্পন্ন করা যায়নি।",
    };
  }

  revalidateAllCourseRoutes(result.data?.course?.slug);

  return {
    success: true,
    message:
      result.data.message ||
      (isApprove
        ? "কোর্সটি অনুমোদিত হয়েছে এবং হোমপেজ ও কোর্স পেজে প্রকাশিত হয়েছে!"
        : "কোর্স প্রস্তাবনাটি বাতিল করা হয়েছে।"),
    course: result.data.course,
  };
}

/**
 * Server Action: Delete a course from the main `courses` collection by MongoDB `_id`.
 */
export async function deleteCourseAction(courseId) {
  const user = await getServerSessionUser();
  if (!user || !["teacher", "admin", "super_admin"].includes(user.role)) {
    return {
      success: false,
      message: "অননুমোদিত অনুরোধ।",
    };
  }

  const cleanId = String(courseId || "").trim();
  if (!isValidMongoId(cleanId)) {
    return { success: false, message: "অকার্যকর কোর্স আইডি।" };
  }

  const result = await expressFetch(`/api/courses/${encodeURIComponent(cleanId)}`, {
    method: "DELETE",
    auth: true,
  });

  if (!result.ok || !result.data?.success) {
    return {
      success: false,
      message: result.data?.message || result.error || "কোর্স মুছে ফেলা যায়নি।",
    };
  }

  revalidateAllCourseRoutes();

  return {
    success: true,
    message: result.data.message || "কোর্সটি স্থায়ীভাবে মুছে ফেলা হয়েছে।",
  };
}
