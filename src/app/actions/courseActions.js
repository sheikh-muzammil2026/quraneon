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
  revalidatePath("/dashboard/admin/course-management");
  revalidatePath("/dashboard/admin");
  revalidatePath("/dashboard/teacher");
}

function buildNormalizedCoursePayload(payload) {
  const titleBn = String(payload?.titleBn || payload?.title || "").trim();

  const syllabus = Array.isArray(payload?.syllabus)
    ? payload.syllabus.map((s) => String(s).trim()).filter(Boolean)
    : typeof payload?.syllabusText === "string"
    ? payload.syllabusText
        .split("\n")
        .map((s) => s.trim())
        .filter(Boolean)
    : [];

  const features = Array.isArray(payload?.features)
    ? payload.features.map((f) => String(f).trim()).filter(Boolean)
    : typeof payload?.featuresText === "string"
    ? payload.featuresText
        .split("\n")
        .map((f) => f.trim())
        .filter(Boolean)
    : [];

  const courseModes = normalizeCourseModes(payload?.courseModes, payload?.batchSize);
  const hourlyRate = extractHourlyRate({
    hourlyRate: payload?.hourlyRate || payload?.fee,
  });

  const clean = {
    titleBn,
    title: titleBn,
    titleEn: String(payload?.titleEn || "").trim(),
    department: String(payload?.department || "কুরআন শিক্ষা বিভাগ").trim(),
    level: String(payload?.level || "Beginner").trim(),
    badge: String(payload?.badge || "").trim() || `অনলাইন লাইভ • ${courseModes[0]}`,
    hourlyRate,
    fee: hourlyRate,
    duration: String(payload?.duration || "৩ মাস (৩৬টি ক্লাস)").trim(),
    classDuration: String(payload?.classDuration || "৪৫ মিনিট").trim(),
    lessons: String(payload?.lessons || "৩৬টি লাইভ ক্লাস").trim(),
    schedule: String(payload?.schedule || "সপ্তাহে ৪ দিন (সুবিধাজনক সময়)").trim(),
    classPlatform: String(payload?.classPlatform || "গুগল মিট / জুম লাইভ").trim(),
    batchSize: String(payload?.batchSize || courseModes.join(" • ")).trim(),
    courseModes,
    customModeNote: String(payload?.customModeNote || "").trim(),
    seats: Number(payload?.seats) || 15,
    instructor: String(payload?.instructor || "অভিজ্ঞ আন্তর্জাতিক ক্বারী টিম").trim(),
    instructorBio: String(
      payload?.instructorBio || "তাজবীদ ও মাখরাজে আন্তর্জাতিক সনদপ্রাপ্ত প্রশিক্ষক"
    ).trim(),
    specialProvision: String(payload?.specialProvision || "").trim(),
    shortDesc: String(payload?.shortDesc || "").trim(),
    fullDesc: String(payload?.fullDesc || payload?.shortDesc || "").trim(),
    syllabus: syllabus.length > 0 ? syllabus : ["মৌলিক পাঠ্যক্রম অন্তর্ভুক্ত"],
    features:
      features.length > 0
        ? features
        : [
            "৪৫ মিনিটের সরাসরি ইন্টারঅ্যাক্টিভ লাইভ ক্লাস",
            "ডিজিটাল কালার-কোডেড শিট ও পিডিএফ সহায়িকা",
            "নারী ও পুরুষ শিক্ষার্থীদের জন্য সম্পূর্ণ স্বতন্ত্র ব্যাচ",
            "কোর্স সমাপনী মূল্যায়ন ও আন্তর্জাতিক ভেরিফাইড সার্টিফিকেট",
          ],
    requirements: String(
      payload?.requirements ||
        "স্মার্টফোন/কম্পিউটার, ইন্টারনেট সংযোগ এবং নিয়মিত ক্লাসে উপস্থিত থাকার মানসিকতা।"
    ).trim(),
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
  if (!normalized.titleBn) {
    return {
      success: false,
      message: "কোর্সের বাংলা শিরোনাম আবশ্যক।",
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
  if (!normalized.titleBn) {
    return {
      success: false,
      message: "কোর্সের বাংলা শিরোনাম আবশ্যক।",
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
