"use client";
/* eslint-disable @next/next/no-img-element */

import { useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  BookOpen,
  CheckCircle2,
  Clock,
  Layers,
  Send,
  ShieldCheck,
  Sparkles,
  UserCheck,
  Image as ImageIcon,
  ListChecks,
  Loader2,
  X,
  UploadCloud,
  Pencil,
  Users,
  Check,
} from "lucide-react";
import { toast } from "react-toastify";
import { resolveApiMessage } from "@/lib/toast-utils";
import { siteConfig } from "@/config/siteConfig";
import { buildApiUrl, buildClientAuthHeaders } from "@/lib/api-client";
import { createCourseAction, updateCourseAction } from "@/app/actions/courseActions";
import { useLanguage } from "@/context/LanguageContext";
import TrilingualField from "@/components/shared/TrilingualField";
import {
  getEditableField,
  getEditableListText,
  getLocalizedText,
} from "@/lib/localized-content";

export const COURSE_MODE_OPTIONS = [
  {
    value: "One-to-One Private Class",
    legacyValues: ["ওয়ান টু ওয়ান প্রাইভেট ক্লাস", "ওয়ান টু ওয়ান প্রাইভেট ক্লাস"],
    labelKey: "courseForm.modePrivate",
    labelEn: "One-to-One Private",
  },
  {
    value: "Group Batch",
    legacyValues: ["গ্রুপ ব্যাচ"],
    labelKey: "courseForm.modeGroup",
    labelEn: "Group Batch",
  },
  {
    value: "Dedicated Sisters' Batch",
    legacyValues: ["মহিলাদের জন্য বিশেষ ব্যাচ", "Women's Special Batch"],
    labelKey: "courseForm.modeWomen",
    labelEn: "Dedicated Sisters' Batch",
  },
  {
    value: "Kids & Teens Batch",
    legacyValues: ["শিশু-কিশোর ব্যাচ"],
    labelKey: "courseForm.modeKids",
    labelEn: "Kids & Teens Batch",
  },
];

const DEFAULT_SYLLABUS_EN = [
  "Arabic 29 letters Makhraj & Sifaat fundamentals",
  "Accurate Harakat & Tanween pronunciation practice",
  "Practical Mashq of Jazm, Tashdeed, Madd & Ghunnah",
  "Daily Masnoon Duas & fluent Quran recitation",
].join("\n");

const DEFAULT_FEATURES_EN = [
  "45-minute live interactive One-to-One / group sessions",
  "Digital color-coded sheets & PDF study guides",
  "Dedicated separate batches for sisters & children",
  "Final evaluation & internationally verified certificate",
].join("\n");

const DEFAULT_THUMBNAIL =
  "https://images.unsplash.com/photo-1609599006353-e629aaabfeae?q=80&w=600&auto=format&fit=crop";

const MAX_FILE_BYTES = 5 * 1024 * 1024;
const ALLOWED_TYPES = ["image/jpeg", "image/jpg", "image/png", "image/webp", "image/gif"];

function parseLines(raw) {
  return String(raw || "")
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);
}

function resolveInitialDepartment(rawDept) {
  const cleaned = String(rawDept || "").trim();
  if (!cleaned) return "Quran Education";
  const lower = cleaned.toLowerCase();
  const matched = (siteConfig.courseDepartments || []).find(
    (d) =>
      d.value.toLowerCase() === lower ||
      (d.labelEn && d.labelEn.toLowerCase() === lower) ||
      (d.labelBn && d.labelBn.toLowerCase() === lower) ||
      (d.labelAr && d.labelAr.toLowerCase() === lower)
  );
  return matched ? matched.labelEn || matched.value : cleaned;
}

function hasModeSelected(initialModes, option) {
  const lowerModes = initialModes.map((m) => String(m || "").trim().toLowerCase());
  if (lowerModes.includes(option.value.toLowerCase())) return true;
  return (option.legacyValues || []).some((legacy) =>
    lowerModes.includes(legacy.toLowerCase())
  );
}

export default function CourseCreationForm({
  role = "teacher",
  defaultInstructor = "",
  mode = "create",
  initialCourse = null,
  onSuccess,
  onCancel,
  compact = false,
}) {
  const { lang, t, formatNumber } = useLanguage();
  const router = useRouter();
  const formRef = useRef(null);
  const fileInputRef = useRef(null);
  const [isPending, startTransition] = useTransition();

  const isEditMode = mode === "edit" && Boolean(initialCourse?._id);
  const normalizedRole = String(role || "teacher").toLowerCase();
  const isAdmin = normalizedRole === "admin" || normalizedRole === "super_admin";

  const [imageUrl, setImageUrl] = useState(initialCourse?.image || DEFAULT_THUMBNAIL);
  const [uploadingImage, setUploadingImage] = useState(false);

  const initialModes =
    Array.isArray(initialCourse?.courseModes) && initialCourse.courseModes.length > 0
      ? initialCourse.courseModes
      : [COURSE_MODE_OPTIONS[0].value];

  const initialDepartment = resolveInitialDepartment(initialCourse?.department);

  const initialHourlyRate =
    initialCourse?.hourlyRate || initialCourse?.hourlyFee || "$7 / hour";

  const editHeadingTitle = isEditMode
    ? getLocalizedText(initialCourse, "title", lang, "")
    : "";

  const handleImageFileSelect = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!ALLOWED_TYPES.includes(file.type)) {
      toast.error(t("courseForm.errImageType"));
      event.target.value = "";
      return;
    }

    if (file.size > MAX_FILE_BYTES) {
      toast.error(t("courseForm.errImageSize"));
      event.target.value = "";
      return;
    }

    setUploadingImage(true);
    try {
      const fileData = await new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(typeof reader.result === "string" ? reader.result : "");
        reader.onerror = () => reject(new Error(t("courseForm.errImageRead")));
        reader.readAsDataURL(file);
      });

      const res = await fetch(buildApiUrl("/api/courses/upload-thumbnail"), {
        method: "POST",
        headers: buildClientAuthHeaders(),
        body: JSON.stringify({
          fileData,
          fileName: file.name,
          fileSize: file.size,
        }),
      });

      const data = await res.json().catch(() => ({}));
      if (res.ok && data.success && data.url) {
        setImageUrl(data.url);
        toast.success(t("courseForm.thumbUploadedToast"));
      } else {
        toast.error(resolveApiMessage(data.message, t("courseForm.errThumbUpload"), t));
      }
    } catch {
      toast.error(t("toasts.networkError"));
    } finally {
      setUploadingImage(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    if (uploadingImage) {
      toast.info(t("courseForm.waitThumbUpload"));
      return;
    }

    const formData = new FormData(event.currentTarget);
    const getStr = (key) => String(formData.get(key) || "").trim();

    const titleEn = getStr("titleEn");
    const titleBn = getStr("titleBn");
    const titleAr = getStr("titleAr");

    if (!titleEn) {
      toast.error(t("courseForm.errTitleReq"));
      return;
    }

    const shortDescEn = getStr("shortDescEn");
    if (!shortDescEn) {
      toast.error(t("toasts.requiredFields"));
      return;
    }

    const selectedModes = formData
      .getAll("courseModes")
      .map((m) => String(m).trim())
      .filter(Boolean);

    if (selectedModes.length === 0) {
      toast.error(t("courseForm.errModeReq"));
      return;
    }

    const hourlyRate = getStr("hourlyRate") || "$7 / hour";

    const badgeEn = getStr("badgeEn") || "Live Online • Flexible Batch";
    const badgeBn = getStr("badgeBn");
    const badgeAr = getStr("badgeAr");

    const customModeNoteEn = getStr("customModeNoteEn");
    const customModeNoteBn = getStr("customModeNoteBn");
    const customModeNoteAr = getStr("customModeNoteAr");

    const durationEn = getStr("durationEn") || "3 Months (36 Classes)";
    const durationBn = getStr("durationBn");
    const durationAr = getStr("durationAr");

    const classDurationEn = getStr("classDurationEn") || "45 Minutes";
    const classDurationBn = getStr("classDurationBn");
    const classDurationAr = getStr("classDurationAr");

    const scheduleEn = getStr("scheduleEn") || "4 Days / Week (Flexible)";
    const scheduleBn = getStr("scheduleBn");
    const scheduleAr = getStr("scheduleAr");

    const classPlatformEn = getStr("classPlatformEn") || "Google Meet / Zoom Live";
    const classPlatformBn = getStr("classPlatformBn");
    const classPlatformAr = getStr("classPlatformAr");

    const instructorEn =
      getStr("instructorEn") || defaultInstructor || "Certified International Scholars";
    const instructorBn = getStr("instructorBn");
    const instructorAr = getStr("instructorAr");

    const specialProvisionEn = getStr("specialProvisionEn");
    const specialProvisionBn = getStr("specialProvisionBn");
    const specialProvisionAr = getStr("specialProvisionAr");

    const shortDescBn = getStr("shortDescBn");
    const shortDescAr = getStr("shortDescAr");

    const fullDescEn = getStr("fullDescEn") || shortDescEn;
    const fullDescBn = getStr("fullDescBn");
    const fullDescAr = getStr("fullDescAr");

    const syllabusEn = parseLines(formData.get("syllabusEn"));
    const syllabusBn = parseLines(formData.get("syllabusBn"));
    const syllabusAr = parseLines(formData.get("syllabusAr"));

    const featuresEn = parseLines(formData.get("featuresEn"));
    const featuresBn = parseLines(formData.get("featuresBn"));
    const featuresAr = parseLines(formData.get("featuresAr"));

    const translations = {
      en: {
        title: titleEn,
        badge: badgeEn,
        customModeNote: customModeNoteEn,
        duration: durationEn,
        classDuration: classDurationEn,
        schedule: scheduleEn,
        classPlatform: classPlatformEn,
        instructor: instructorEn,
        specialProvision: specialProvisionEn,
        shortDesc: shortDescEn,
        fullDesc: fullDescEn,
        syllabus: syllabusEn,
        features: featuresEn,
      },
      bn: {
        title: titleBn,
        badge: badgeBn,
        customModeNote: customModeNoteBn,
        duration: durationBn,
        classDuration: classDurationBn,
        schedule: scheduleBn,
        classPlatform: classPlatformBn,
        instructor: instructorBn,
        specialProvision: specialProvisionBn,
        shortDesc: shortDescBn,
        fullDesc: fullDescBn,
        syllabus: syllabusBn,
        features: featuresBn,
      },
      ar: {
        title: titleAr,
        badge: badgeAr,
        customModeNote: customModeNoteAr,
        duration: durationAr,
        classDuration: classDurationAr,
        schedule: scheduleAr,
        classPlatform: classPlatformAr,
        instructor: instructorAr,
        specialProvision: specialProvisionAr,
        shortDesc: shortDescAr,
        fullDesc: fullDescAr,
        syllabus: syllabusAr,
        features: featuresAr,
      },
    };

    const payload = {
      title: titleEn,
      titleEn,
      titleBn: titleBn || "",
      titleAr: titleAr || "",
      department: getStr("department") || "Quran Education",
      level: getStr("level") || "Beginner",
      badge: badgeEn,
      hourlyRate,
      fee: hourlyRate,
      duration: durationEn,
      classDuration: classDurationEn,
      lessons: durationEn,
      schedule: scheduleEn,
      classPlatform: classPlatformEn,
      batchSize: selectedModes.join(" • "),
      courseModes: selectedModes,
      customModeNote: customModeNoteEn,
      seats: Number(formData.get("seats") || 15),
      instructor: instructorEn,
      specialProvision: specialProvisionEn,
      shortDesc: shortDescEn,
      fullDesc: fullDescEn,
      syllabus: syllabusEn,
      features: featuresEn,
      translations,
      image: imageUrl || DEFAULT_THUMBNAIL,
      slug: initialCourse?.slug || undefined,
    };

    startTransition(async () => {
      const res = isEditMode
        ? await updateCourseAction(initialCourse._id, payload)
        : await createCourseAction(payload);

      if (res?.success) {
        toast.success(
          isEditMode
            ? t("courseForm.updatedToast")
            : isAdmin
              ? t("courseForm.createdAdminToast")
              : t("courseForm.createdTeacherToast")
        );
        if (!isEditMode) {
          formRef.current?.reset();
          setImageUrl(DEFAULT_THUMBNAIL);
        }
        router.refresh();
        if (typeof onSuccess === "function") {
          onSuccess(res.course);
        }
      } else {
        toast.error(resolveApiMessage(res?.message, t("courseForm.errSaveCourse"), t));
      }
    });
  };

  return (
    <div
      className={`rounded-3xl bg-white dark:bg-[#0F1F3D] border border-[#90CAF9]/80 dark:border-[#1E3A6D] shadow-[0_18px_40px_-15px_rgba(13,71,161,0.14)] overflow-hidden ${
        compact ? "" : "max-w-5xl mx-auto"
      }`}
    >
      {/* Top Role & Mode-Aware Header Banner */}
      <div className="relative overflow-hidden bg-gradient-to-br from-[#072B66] via-[#0D47A1] to-[#1565C0] px-6 py-5 sm:px-8 sm:py-6 text-white">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-15 bg-lattice"
        />
        <div className="relative flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-2 rounded-full bg-white/15 backdrop-blur-md border border-white/20 px-3.5 py-1 text-[11px] font-bold text-[#E3F2FD]">
              {isEditMode ? (
                <>
                  <Pencil className="w-3.5 h-3.5 text-[#90CAF9]" />
                  <span>{t("courseForm.editModeBadge")}</span>
                </>
              ) : isAdmin ? (
                <>
                  <ShieldCheck className="w-3.5 h-3.5 text-[#90CAF9]" />
                  <span>{t("courseForm.adminCreateBadge")}</span>
                </>
              ) : (
                <>
                  <Clock className="w-3.5 h-3.5 text-[#90CAF9]" />
                  <span>{t("courseForm.teacherCreateBadge")}</span>
                </>
              )}
            </div>
            <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight text-white">
              {isEditMode
                ? t("courseForm.editHeading", { title: editHeadingTitle })
                : isAdmin
                  ? t("courseForm.adminCreateHeading")
                  : t("courseForm.teacherCreateHeading")}
            </h2>
            <p className="text-xs text-[#E3F2FD]/85 leading-relaxed max-w-2xl">
              {isEditMode
                ? t("courseForm.editSubtitle")
                : isAdmin
                  ? t("courseForm.adminCreateSubtitle")
                  : t("courseForm.teacherCreateSubtitle")}
            </p>
          </div>

          {typeof onCancel === "function" && (
            <button
              type="button"
              onClick={onCancel}
              className="self-start sm:self-center inline-flex items-center justify-center rounded-xl bg-white/15 hover:bg-white/25 border border-white/20 p-2 text-white transition cursor-pointer"
              title={t("common.close")}
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Unified Trilingual Form Body */}
      <form
        key={initialCourse?._id || "new-course"}
        ref={formRef}
        onSubmit={handleSubmit}
        className="p-6 sm:p-8 space-y-6"
      >
        {/* Section 01: Core Identity & Hourly Pricing */}
        <div className="space-y-4">
          <div className="flex items-center gap-2 pb-2 border-b border-[#90CAF9]/50 dark:border-[#1E3A6D]">
            <span className="inline-flex h-6 w-6 items-center justify-center rounded-lg bg-[#0D47A1] text-[11px] font-extrabold text-white">
              {formatNumber(1)}
            </span>
            <h3 className="text-sm font-extrabold text-[#0D47A1] dark:text-white flex items-center gap-1.5">
              <BookOpen className="w-4 h-4 text-[#2196F3]" />
              <span>{t("courseForm.sec1Title")}</span>
            </h3>
          </div>

          <TrilingualField
            label={t("courseForm.titleLabel")}
            required
            nameEn="titleEn"
            nameBn="titleBn"
            nameAr="titleAr"
            defaultValueEn={getEditableField(initialCourse, "title", "en")}
            defaultValueBn={getEditableField(initialCourse, "title", "bn")}
            defaultValueAr={getEditableField(initialCourse, "title", "ar")}
            placeholderEn="e.g. Authentic Quran Recitation & Tajweed Mastery"
            placeholderBn="যেমন: সহীহ তাজবীদুল কুরআন ও মাখরাজ কোর্স"
            placeholderAr="مثال: إتقان تلاوة القرآن الكريم والتجويد"
          />

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
            <div className="space-y-1.5">
              <label className="block font-bold text-[#0D47A1] dark:text-[#90CAF9]">
                {t("courseForm.departmentLabel")}
              </label>
              <select
                name="department"
                defaultValue={initialDepartment}
                className="w-full rounded-2xl border border-[#90CAF9]/80 dark:border-[#244785] bg-[#F4F9FF]/60 dark:bg-[#13264A] focus:bg-white dark:focus:bg-[#0B1730] px-4 py-2.5 text-xs sm:text-sm text-slate-800 dark:text-white focus:outline-none focus:border-[#2196F3] focus:ring-2 focus:ring-[#2196F3]/20 transition"
              >
                {initialDepartment &&
                  !(siteConfig.courseDepartments || []).some(
                    (d) => (d.labelEn || d.value) === initialDepartment
                  ) && <option value={initialDepartment}>{initialDepartment}</option>}
                {(siteConfig.courseDepartments || []).map((dept) => {
                  const canonicalVal = dept.labelEn || dept.value;
                  return (
                    <option key={dept.value} value={canonicalVal}>
                      {lang === "bn"
                        ? dept.labelBn
                        : lang === "ar"
                          ? dept.labelAr || dept.labelEn
                          : dept.labelEn}
                    </option>
                  );
                })}
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="block font-bold text-[#0D47A1] dark:text-[#90CAF9]">
                {t("courseForm.levelLabel")}
              </label>
              <select
                name="level"
                defaultValue={initialCourse?.level || "Beginner"}
                className="w-full rounded-2xl border border-[#90CAF9]/80 dark:border-[#244785] bg-[#F4F9FF]/60 dark:bg-[#13264A] focus:bg-white dark:focus:bg-[#0B1730] px-4 py-2.5 text-xs sm:text-sm text-slate-800 dark:text-white focus:outline-none focus:border-[#2196F3] focus:ring-2 focus:ring-[#2196F3]/20 transition"
              >
                <option value="Beginner">{t("courseForm.levelBeginner")}</option>
                <option value="Intermediate">{t("courseForm.levelIntermediate")}</option>
                <option value="Advanced">{t("courseForm.levelAdvanced")}</option>
                <option value="Personalized">{t("courseForm.levelPersonalized")}</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="block font-bold text-[#0D47A1] dark:text-[#90CAF9]">
                {t("courseForm.hourlyRateLabel")} <span className="text-rose-600">*</span>
              </label>
              <input
                name="hourlyRate"
                type="text"
                dir="ltr"
                required
                defaultValue={initialHourlyRate}
                placeholder="$7 / hour"
                className="w-full rounded-2xl border border-[#90CAF9]/80 dark:border-[#244785] bg-[#F4F9FF]/60 dark:bg-[#13264A] focus:bg-white dark:focus:bg-[#0B1730] px-4 py-2.5 text-xs sm:text-sm font-bold text-[#0D47A1] dark:text-white placeholder-slate-400 focus:outline-none focus:border-[#2196F3] focus:ring-2 focus:ring-[#2196F3]/20 transition"
              />
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                {t("courseForm.hourlyRateHint")}
              </p>
            </div>
          </div>

          <TrilingualField
            label={t("courseForm.badgeLabel")}
            nameEn="badgeEn"
            nameBn="badgeBn"
            nameAr="badgeAr"
            defaultValueEn={
              getEditableField(initialCourse, "badge", "en") || "Live Online • Flexible Batch"
            }
            defaultValueBn={getEditableField(initialCourse, "badge", "bn")}
            defaultValueAr={getEditableField(initialCourse, "badge", "ar")}
            placeholderEn="Live Online • Flexible Batch"
            placeholderBn="অনলাইন লাইভ • নমনীয় ব্যাচ"
            placeholderAr="بث مباشر عبر الإنترنت • جدول مرن"
          />
        </div>

        {/* Section 02: Selectable Course Mode / Audience Options */}
        <div className="space-y-4">
          <div className="flex items-center gap-2 pb-2 border-b border-[#90CAF9]/50 dark:border-[#1E3A6D]">
            <span className="inline-flex h-6 w-6 items-center justify-center rounded-lg bg-[#0D47A1] text-[11px] font-extrabold text-white">
              {formatNumber(2)}
            </span>
            <h3 className="text-sm font-extrabold text-[#0D47A1] dark:text-white flex items-center gap-1.5">
              <Users className="w-4 h-4 text-[#2196F3]" />
              <span>{t("courseForm.sec2Title")}</span>
            </h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {COURSE_MODE_OPTIONS.map((opt) => {
              const checkedByDefault = hasModeSelected(initialModes, opt);
              return (
                <label key={opt.value} className="relative cursor-pointer block">
                  <input
                    type="checkbox"
                    name="courseModes"
                    value={opt.value}
                    defaultChecked={checkedByDefault}
                    className="peer sr-only"
                  />
                  <div className="rounded-2xl border border-[#90CAF9]/80 dark:border-[#244785] bg-[#F4F9FF]/50 dark:bg-[#13264A] text-[#072B66] dark:text-white px-4 py-3 flex items-center justify-between gap-3 transition-all duration-200 hover:border-[#2196F3] peer-checked:bg-[#0D47A1] peer-checked:border-[#0D47A1] peer-checked:text-white peer-checked:shadow-md peer-checked:shadow-[#0D47A1]/15">
                    <div>
                      <p className="text-xs sm:text-sm font-extrabold leading-snug">
                        {t(opt.labelKey)}
                      </p>
                      <p className="text-[11px] opacity-75 font-ubuntu-sans">{opt.labelEn}</p>
                    </div>
                    <span className="h-6 w-6 shrink-0 rounded-full border border-[#90CAF9] bg-white/90 text-[#0D47A1] flex items-center justify-center">
                      <Check className="w-3.5 h-3.5" />
                    </span>
                  </div>
                </label>
              );
            })}
          </div>

          <TrilingualField
            label={t("courseForm.customModeLabel")}
            nameEn="customModeNoteEn"
            nameBn="customModeNoteBn"
            nameAr="customModeNoteAr"
            defaultValueEn={getEditableField(initialCourse, "customModeNote", "en")}
            defaultValueBn={getEditableField(initialCourse, "customModeNote", "bn")}
            defaultValueAr={getEditableField(initialCourse, "customModeNote", "ar")}
            placeholderEn="e.g. Weekend special slots for international learners"
            placeholderBn="যেমন: আন্তর্জাতিক শিক্ষার্থীদের জন্য উইকেন্ড স্পেশাল স্লট"
            placeholderAr="مثال: مواعيد خاصة لنهاية الأسبوع للطلاب الدوليين"
          />
        </div>

        {/* Section 03: Direct Thumbnail Upload & Schedule/Delivery */}
        <div className="space-y-4">
          <div className="flex items-center gap-2 pb-2 border-b border-[#90CAF9]/50 dark:border-[#1E3A6D]">
            <span className="inline-flex h-6 w-6 items-center justify-center rounded-lg bg-[#0D47A1] text-[11px] font-extrabold text-white">
              {formatNumber(3)}
            </span>
            <h3 className="text-sm font-extrabold text-[#0D47A1] dark:text-white flex items-center gap-1.5">
              <Layers className="w-4 h-4 text-[#2196F3]" />
              <span>{t("courseForm.sec3Title")}</span>
            </h3>
          </div>

          {/* Direct Image File Upload Dropzone */}
          <div className="rounded-3xl bg-[#F4F9FF] dark:bg-[#13264A] border border-[#90CAF9]/80 dark:border-[#1E3A6D] p-4 sm:p-5">
            <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-center">
              <div className="md:col-span-5 relative h-40 sm:h-44 rounded-2xl overflow-hidden border border-[#90CAF9]/70 dark:border-[#244785] bg-white dark:bg-[#0B1730] shadow-xs">
                <img
                  src={imageUrl || DEFAULT_THUMBNAIL}
                  alt={t("courseForm.thumbAlt")}
                  className="w-full h-full object-cover"
                />
                {uploadingImage && (
                  <div className="absolute inset-0 bg-[#072B66]/70 backdrop-blur-xs flex flex-col items-center justify-center gap-2 text-white">
                    <Loader2 className="w-6 h-6 animate-spin text-[#90CAF9]" />
                    <span className="text-xs font-bold">{t("courseForm.uploadingThumb")}</span>
                  </div>
                )}
              </div>

              <div className="md:col-span-7 space-y-3">
                <div className="flex items-center gap-2 text-xs font-extrabold text-[#0D47A1] dark:text-[#90CAF9]">
                  <ImageIcon className="w-4 h-4 text-[#2196F3]" />
                  <span>{t("courseForm.thumbHeading")}</span>
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                  {t("courseForm.thumbHint")}
                </p>

                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/gif"
                  onChange={handleImageFileSelect}
                  className="hidden"
                />

                <div className="flex flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    disabled={uploadingImage}
                    onClick={() => fileInputRef.current?.click()}
                    className="inline-flex items-center gap-2 rounded-xl bg-[#0D47A1] hover:bg-[#2196F3] px-4 py-2.5 text-xs font-bold text-white shadow-sm transition cursor-pointer disabled:opacity-60"
                  >
                    {uploadingImage ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>{t("profile.uploadingAvatar")}</span>
                      </>
                    ) : (
                      <>
                        <UploadCloud className="w-4 h-4" />
                        <span>
                          {isEditMode
                            ? t("courseForm.changeThumbBtn")
                            : t("courseForm.uploadThumbBtn")}
                        </span>
                      </>
                    )}
                  </button>

                  {imageUrl !== DEFAULT_THUMBNAIL && (
                    <button
                      type="button"
                      disabled={uploadingImage}
                      onClick={() => setImageUrl(DEFAULT_THUMBNAIL)}
                      className="rounded-xl border border-[#90CAF9] dark:border-[#244785] bg-white dark:bg-[#0B1730] hover:bg-[#E3F2FD] dark:hover:bg-[#162C54] px-3.5 py-2.5 text-xs font-bold text-[#0D47A1] dark:text-[#90CAF9] transition cursor-pointer"
                    >
                      {t("courseForm.useDefaultThumbBtn")}
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <TrilingualField
              label={t("courseForm.durationLabel")}
              nameEn="durationEn"
              nameBn="durationBn"
              nameAr="durationAr"
              defaultValueEn={
                getEditableField(initialCourse, "duration", "en") || "3 Months (36 Classes)"
              }
              defaultValueBn={getEditableField(initialCourse, "duration", "bn")}
              defaultValueAr={getEditableField(initialCourse, "duration", "ar")}
              placeholderEn="3 Months (36 Classes)"
              placeholderBn="৩ মাস (৩৬টি ক্লাস)"
              placeholderAr="3 أشهر (36 حصة)"
            />

            <TrilingualField
              label={t("courseForm.classDurationLabel")}
              nameEn="classDurationEn"
              nameBn="classDurationBn"
              nameAr="classDurationAr"
              defaultValueEn={
                getEditableField(initialCourse, "classDuration", "en") || "45 Minutes"
              }
              defaultValueBn={getEditableField(initialCourse, "classDuration", "bn")}
              defaultValueAr={getEditableField(initialCourse, "classDuration", "ar")}
              placeholderEn="45 Minutes"
              placeholderBn="৪৫ মিনিট"
              placeholderAr="45 دقيقة"
            />

            <TrilingualField
              label={t("courseForm.scheduleLabel")}
              nameEn="scheduleEn"
              nameBn="scheduleBn"
              nameAr="scheduleAr"
              defaultValueEn={
                getEditableField(initialCourse, "schedule", "en") ||
                "4 Days / Week (Flexible)"
              }
              defaultValueBn={getEditableField(initialCourse, "schedule", "bn")}
              defaultValueAr={getEditableField(initialCourse, "schedule", "ar")}
              placeholderEn="4 Days / Week (Flexible)"
              placeholderBn="সপ্তাহে ৪ দিন (সুবিধাজনক সময়)"
              placeholderAr="4 أيام أسبوعياً (وقت مرن)"
            />

            <TrilingualField
              label={t("courseForm.platformLabel")}
              nameEn="classPlatformEn"
              nameBn="classPlatformBn"
              nameAr="classPlatformAr"
              defaultValueEn={
                getEditableField(initialCourse, "classPlatform", "en") ||
                "Google Meet / Zoom Live"
              }
              defaultValueBn={getEditableField(initialCourse, "classPlatform", "bn")}
              defaultValueAr={getEditableField(initialCourse, "classPlatform", "ar")}
              placeholderEn="Google Meet / Zoom Live"
              placeholderBn="গুগল মিট / জুম লাইভ"
              placeholderAr="Google Meet / Zoom مباشر"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-start">
            <div className="md:col-span-9">
              <TrilingualField
                label={t("courseForm.instructorLabel")}
                nameEn="instructorEn"
                nameBn="instructorBn"
                nameAr="instructorAr"
                defaultValueEn={
                  getEditableField(initialCourse, "instructor", "en") ||
                  defaultInstructor ||
                  "Certified International Scholars"
                }
                defaultValueBn={getEditableField(initialCourse, "instructor", "bn")}
                defaultValueAr={getEditableField(initialCourse, "instructor", "ar")}
                placeholderEn="Certified International Scholars"
                placeholderBn="অভিজ্ঞ আন্তর্জাতিক ক্বারী টিম"
                placeholderAr="نخبة من المعلمين المجازين دولياً"
              />
            </div>

            <div className="md:col-span-3 rounded-2xl border border-[#90CAF9]/55 dark:border-[#1E3A6D] bg-white/80 dark:bg-[#0B1730]/55 p-3.5 sm:p-4 space-y-2 text-xs">
              <label className="block font-extrabold text-[#0D47A1] dark:text-[#90CAF9]">
                {t("courseForm.seatsLabel")}
              </label>
              <input
                name="seats"
                type="number"
                min={1}
                defaultValue={initialCourse?.seats || 15}
                className="w-full rounded-2xl border border-[#90CAF9]/80 dark:border-[#244785] bg-[#F4F9FF]/60 dark:bg-[#13264A] focus:bg-white dark:focus:bg-[#0B1730] px-4 py-2.5 text-xs sm:text-sm text-slate-800 dark:text-white focus:outline-none focus:border-[#2196F3] focus:ring-2 focus:ring-[#2196F3]/20 transition"
              />
            </div>
          </div>

          <TrilingualField
            label={t("courseForm.specialProvisionLabel")}
            nameEn="specialProvisionEn"
            nameBn="specialProvisionBn"
            nameAr="specialProvisionAr"
            defaultValueEn={
              initialCourse
                ? getEditableField(initialCourse, "specialProvision", "en")
                : "Separate batches & dedicated female instructors for sisters and children"
            }
            defaultValueBn={getEditableField(initialCourse, "specialProvision", "bn")}
            defaultValueAr={getEditableField(initialCourse, "specialProvision", "ar")}
            placeholderEn="Separate batches & dedicated female instructors for sisters and children"
            placeholderBn="নারী ও শিশুদের জন্য সম্পূর্ণ পৃথক ব্যাচ ও ব্যক্তিগত তত্ত্বাবধান"
            placeholderAr="فصول منفصلة ومعلمات متخصصات للأخوات والأطفال"
          />
        </div>

        {/* Section 04: Descriptions & Syllabus */}
        <div className="space-y-4">
          <div className="flex items-center gap-2 pb-2 border-b border-[#90CAF9]/50 dark:border-[#1E3A6D]">
            <span className="inline-flex h-6 w-6 items-center justify-center rounded-lg bg-[#0D47A1] text-[11px] font-extrabold text-white">
              {formatNumber(4)}
            </span>
            <h3 className="text-sm font-extrabold text-[#0D47A1] dark:text-white flex items-center gap-1.5">
              <ListChecks className="w-4 h-4 text-[#2196F3]" />
              <span>{t("courseForm.sec4Title")}</span>
            </h3>
          </div>

          <TrilingualField
            label={t("courseForm.shortDescLabel")}
            required
            nameEn="shortDescEn"
            nameBn="shortDescBn"
            nameAr="shortDescAr"
            defaultValueEn={getEditableField(initialCourse, "shortDesc", "en")}
            defaultValueBn={getEditableField(initialCourse, "shortDesc", "bn")}
            defaultValueAr={getEditableField(initialCourse, "shortDesc", "ar")}
            placeholderEn="Write 1–2 sentences summarizing the course goals..."
            placeholderBn="কোর্সের মূল লক্ষ্য ও উপযোগিতা এক-দুই বাক্যে লিখুন..."
            placeholderAr="اكتب جملة أو جملتين تلخص أهداف الدورة..."
          />

          <TrilingualField
            label={t("courseForm.fullDescLabel")}
            as="textarea"
            rows={3}
            nameEn="fullDescEn"
            nameBn="fullDescBn"
            nameAr="fullDescAr"
            defaultValueEn={getEditableField(initialCourse, "fullDesc", "en")}
            defaultValueBn={getEditableField(initialCourse, "fullDesc", "bn")}
            defaultValueAr={getEditableField(initialCourse, "fullDesc", "ar")}
            placeholderEn="Describe teaching methodology, outcomes, and evaluation process..."
            placeholderBn="কোর্সটির পাঠদান পদ্ধতি, অর্জিত দক্ষতা ও মূল্যায়ন প্রক্রিয়া বিস্তারিত লিখুন..."
            placeholderAr="اشرح أسلوب التدريس والمهارات المكتسبة وآلية التقييم..."
          />

          <TrilingualField
            label={t("courseForm.syllabusLabel")}
            as="textarea"
            rows={4}
            nameEn="syllabusEn"
            nameBn="syllabusBn"
            nameAr="syllabusAr"
            defaultValueEn={getEditableListText(
              initialCourse,
              "syllabus",
              "en",
              DEFAULT_SYLLABUS_EN
            )}
            defaultValueBn={getEditableListText(initialCourse, "syllabus", "bn", "")}
            defaultValueAr={getEditableListText(initialCourse, "syllabus", "ar", "")}
            placeholderEn="One syllabus topic per line..."
            placeholderBn="প্রতি লাইনে একটি সিলেবাস বিষয়..."
            placeholderAr="بند واحد في كل سطر..."
          />

          <TrilingualField
            label={t("courseForm.featuresLabel")}
            as="textarea"
            rows={4}
            nameEn="featuresEn"
            nameBn="featuresBn"
            nameAr="featuresAr"
            defaultValueEn={getEditableListText(
              initialCourse,
              "features",
              "en",
              DEFAULT_FEATURES_EN
            )}
            defaultValueBn={getEditableListText(initialCourse, "features", "bn", "")}
            defaultValueAr={getEditableListText(initialCourse, "features", "ar", "")}
            placeholderEn="One highlight feature per line..."
            placeholderBn="প্রতি লাইনে একটি বিশেষ বৈশিষ্ট্য..."
            placeholderAr="ميزة واحدة في كل سطر..."
          />
        </div>

        {/* Role Submission Status Notice + Action Dock */}
        <div className="rounded-2xl bg-[#F4F9FF] dark:bg-[#13264A] border border-[#90CAF9]/70 dark:border-[#1E3A6D] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-2.5 text-xs text-[#0D47A1] dark:text-white">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#0D47A1] text-white">
              {isEditMode ? (
                <Pencil className="w-4 h-4" />
              ) : isAdmin ? (
                <Sparkles className="w-4 h-4" />
              ) : (
                <UserCheck className="w-4 h-4" />
              )}
            </div>
            <div>
              <p className="font-extrabold">
                {isEditMode
                  ? t("courseForm.statusEditTitle")
                  : isAdmin
                    ? t("courseForm.statusAdminTitle")
                    : t("courseForm.statusTeacherTitle")}
              </p>
              <p className="text-[11px] text-slate-600 dark:text-slate-300 mt-0.5">
                {isEditMode
                  ? t("courseForm.statusEditDesc")
                  : isAdmin
                    ? t("courseForm.statusAdminDesc")
                    : t("courseForm.statusTeacherDesc")}
              </p>
            </div>
          </div>

          <div className="flex items-center justify-end gap-2.5 shrink-0">
            {typeof onCancel === "function" && (
              <button
                type="button"
                onClick={onCancel}
                disabled={isPending || uploadingImage}
                className="rounded-xl border border-[#90CAF9] dark:border-[#244785] bg-white dark:bg-[#0B1730] px-4 py-2.5 text-xs font-bold text-[#0D47A1] dark:text-[#90CAF9] hover:bg-[#E3F2FD] dark:hover:bg-[#162C54] transition cursor-pointer"
              >
                {t("common.cancel")}
              </button>
            )}
            <button
              type="submit"
              disabled={isPending || uploadingImage}
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#0D47A1] to-[#2196F3] px-6 py-2.5 text-xs sm:text-sm font-bold text-white shadow-md shadow-[#0D47A1]/20 transition-all duration-200 hover:shadow-lg hover:-translate-y-0.5 disabled:opacity-60 cursor-pointer"
            >
              {isPending ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>{t("common.saving")}</span>
                </>
              ) : isEditMode ? (
                <>
                  <CheckCircle2 className="w-4 h-4" />
                  <span>{t("common.saveChanges")}</span>
                </>
              ) : isAdmin ? (
                <>
                  <CheckCircle2 className="w-4 h-4" />
                  <span>{t("courseForm.createPublishBtn")}</span>
                </>
              ) : (
                <>
                  <Send className="w-4 h-4 rtl:rotate-180" />
                  <span>{t("courseForm.submitProposalBtn")}</span>
                </>
              )}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
