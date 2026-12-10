"use client";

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
import { siteConfig } from "@/config/siteConfig";
import { buildApiUrl, buildClientAuthHeaders } from "@/lib/api-client";
import { createCourseAction, updateCourseAction } from "@/app/actions/courseActions";
import { useLanguage } from "@/context/LanguageContext";

export const COURSE_MODE_OPTIONS = [
  {
    value: "ওয়ান টু ওয়ান প্রাইভেট ক্লাস",
    labelKey: "courseForm.modePrivate",
    labelEn: "One-to-One Private",
  },
  {
    value: "গ্রুপ ব্যাচ",
    labelKey: "courseForm.modeGroup",
    labelEn: "Group Batch",
  },
  {
    value: "মহিলাদের জন্য বিশেষ ব্যাচ",
    labelKey: "courseForm.modeWomen",
    labelEn: "Women's Special Batch",
  },
  {
    value: "শিশু-কিশোর ব্যাচ",
    labelKey: "courseForm.modeKids",
    labelEn: "Kids & Teens Batch",
  },
];

const DEFAULT_SYLLABUS_TEXT = [
  "Arabic 29 letters Makhraj & Sifaat fundamentals",
  "Accurate Harakat & Tanween pronunciation practice",
  "Practical Mashq of Jazm, Tashdeed, Madd & Ghunnah",
  "Daily Masnoon Duas & fluent Quran recitation",
].join("\n");

const DEFAULT_FEATURES_TEXT = [
  "45-minute live interactive One-to-One / group sessions",
  "Digital color-coded sheets & PDF study guides",
  "Dedicated separate batches for sisters & children",
  "Final evaluation & internationally verified certificate",
].join("\n");

const DEFAULT_THUMBNAIL =
  "https://images.unsplash.com/photo-1609599006353-e629aaabfeae?q=80&w=600&auto=format&fit=crop";

const MAX_FILE_BYTES = 5 * 1024 * 1024;
const ALLOWED_TYPES = ["image/jpeg", "image/jpg", "image/png", "image/webp", "image/gif"];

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
      : ["ওয়ান টু ওয়ান প্রাইভেট ক্লাস"];

  const initialSyllabusText =
    Array.isArray(initialCourse?.syllabus) && initialCourse.syllabus.length > 0
      ? initialCourse.syllabus.join("\n")
      : DEFAULT_SYLLABUS_TEXT;

  const initialFeaturesText =
    Array.isArray(initialCourse?.features) && initialCourse.features.length > 0
      ? initialCourse.features.join("\n")
      : DEFAULT_FEATURES_TEXT;

  const initialHourlyRate =
    initialCourse?.hourlyRate || initialCourse?.hourlyFee || t("courseForm.hourlyRateDefault");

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
        toast.error(data.message || t("courseForm.errThumbUpload"));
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
    const titleBn = String(formData.get("titleBn") || "").trim();
    if (!titleBn) {
      toast.error(t("courseForm.errTitleReq"));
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

    const hourlyRate = String(
      formData.get("hourlyRate") || t("courseForm.hourlyRateDefault")
    ).trim();

    const payload = {
      titleBn,
      titleEn: String(formData.get("titleEn") || "").trim(),
      department: String(formData.get("department") || "কুরআন শিক্ষা বিভাগ").trim(),
      level: String(formData.get("level") || "Beginner").trim(),
      badge: String(formData.get("badge") || "").trim(),
      hourlyRate,
      fee: hourlyRate,
      duration: String(formData.get("duration") || t("courseForm.durationDefault")).trim(),
      classDuration: String(
        formData.get("classDuration") || t("courseForm.classDurationDefault")
      ).trim(),
      lessons: String(formData.get("lessons") || t("courseForm.durationDefault")).trim(),
      schedule: String(formData.get("schedule") || t("courseForm.scheduleDefault")).trim(),
      classPlatform: String(
        formData.get("classPlatform") || t("courseForm.platformDefault")
      ).trim(),
      batchSize: selectedModes.join(" • "),
      courseModes: selectedModes,
      customModeNote: String(formData.get("customModeNote") || "").trim(),
      seats: Number(formData.get("seats") || 15),
      instructor: String(formData.get("instructor") || defaultInstructor || "").trim(),
      instructorBio: String(formData.get("instructorBio") || "").trim(),
      specialProvision: String(formData.get("specialProvision") || "").trim(),
      shortDesc: String(formData.get("shortDesc") || "").trim(),
      fullDesc: String(formData.get("fullDesc") || "").trim(),
      syllabusText: String(formData.get("syllabusText") || "").trim(),
      featuresText: String(formData.get("featuresText") || "").trim(),
      requirements: String(formData.get("requirements") || "").trim(),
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
        toast.error(res?.message || t("courseForm.errSaveCourse"));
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
                ? t("courseForm.editHeading", { title: initialCourse.titleBn || "" })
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

      {/* Unified Form Body */}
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

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            <div className="space-y-1.5">
              <label className="block font-bold text-[#0D47A1] dark:text-[#90CAF9]">
                {t("courseForm.titlePrimaryLabel")} <span className="text-rose-600">*</span>
              </label>
              <input
                name="titleBn"
                type="text"
                required
                defaultValue={initialCourse?.titleBn || ""}
                placeholder={t("courseForm.titlePrimaryPlaceholder")}
                className="w-full rounded-2xl border border-[#90CAF9]/80 dark:border-[#244785] bg-[#F4F9FF]/60 dark:bg-[#13264A] focus:bg-white dark:focus:bg-[#0B1730] px-4 py-2.5 text-xs sm:text-sm text-slate-800 dark:text-white placeholder-slate-400 focus:outline-none focus:border-[#2196F3] focus:ring-2 focus:ring-[#2196F3]/20 transition"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block font-bold text-[#0D47A1] dark:text-[#90CAF9]">
                {t("courseForm.titleEnLabel")}
              </label>
              <input
                name="titleEn"
                type="text"
                dir="ltr"
                defaultValue={initialCourse?.titleEn || ""}
                placeholder={t("courseForm.titleEnPlaceholder")}
                className="w-full rounded-2xl border border-[#90CAF9]/80 dark:border-[#244785] bg-[#F4F9FF]/60 dark:bg-[#13264A] focus:bg-white dark:focus:bg-[#0B1730] px-4 py-2.5 text-xs sm:text-sm text-slate-800 dark:text-white placeholder-slate-400 focus:outline-none focus:border-[#2196F3] focus:ring-2 focus:ring-[#2196F3]/20 transition"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block font-bold text-[#0D47A1] dark:text-[#90CAF9]">
                {t("courseForm.departmentLabel")}
              </label>
              <select
                name="department"
                defaultValue={initialCourse?.department || "কুরআন শিক্ষা বিভাগ"}
                className="w-full rounded-2xl border border-[#90CAF9]/80 dark:border-[#244785] bg-[#F4F9FF]/60 dark:bg-[#13264A] focus:bg-white dark:focus:bg-[#0B1730] px-4 py-2.5 text-xs sm:text-sm text-slate-800 dark:text-white focus:outline-none focus:border-[#2196F3] focus:ring-2 focus:ring-[#2196F3]/20 transition"
              >
                {initialCourse?.department &&
                  !(siteConfig.courseDepartments || []).some(
                    (d) => d.value === initialCourse.department
                  ) && (
                    <option value={initialCourse.department}>
                      {initialCourse.department}
                    </option>
                  )}
                {(siteConfig.courseDepartments || []).map((dept) => (
                  <option key={dept.value} value={dept.value}>
                    {lang === "bn"
                      ? dept.labelBn
                      : lang === "ar"
                      ? dept.labelAr || dept.labelEn
                      : dept.labelEn}
                  </option>
                ))}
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
                {t("courseForm.badgeLabel")}
              </label>
              <input
                name="badge"
                type="text"
                defaultValue={initialCourse?.badge || t("courseForm.badgeDefault")}
                className="w-full rounded-2xl border border-[#90CAF9]/80 dark:border-[#244785] bg-[#F4F9FF]/60 dark:bg-[#13264A] focus:bg-white dark:focus:bg-[#0B1730] px-4 py-2.5 text-xs sm:text-sm text-slate-800 dark:text-white focus:outline-none focus:border-[#2196F3] focus:ring-2 focus:ring-[#2196F3]/20 transition"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block font-bold text-[#0D47A1] dark:text-[#90CAF9]">
                {t("courseForm.hourlyRateLabel")} <span className="text-rose-600">*</span>
              </label>
              <input
                name="hourlyRate"
                type="text"
                required
                defaultValue={initialHourlyRate}
                placeholder={t("courseForm.hourlyRatePlaceholder")}
                className="w-full rounded-2xl border border-[#90CAF9]/80 dark:border-[#244785] bg-[#F4F9FF]/60 dark:bg-[#13264A] focus:bg-white dark:focus:bg-[#0B1730] px-4 py-2.5 text-xs sm:text-sm font-bold text-[#0D47A1] dark:text-white placeholder-slate-400 focus:outline-none focus:border-[#2196F3] focus:ring-2 focus:ring-[#2196F3]/20 transition"
              />
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                {t("courseForm.hourlyRateHint")}
              </p>
            </div>
          </div>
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
              const checkedByDefault = initialModes.includes(opt.value);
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

          <div className="text-xs space-y-1.5">
            <label className="block font-bold text-[#0D47A1] dark:text-[#90CAF9]">
              {t("courseForm.customModeLabel")}
            </label>
            <input
              name="customModeNote"
              type="text"
              defaultValue={initialCourse?.customModeNote || ""}
              placeholder={t("courseForm.customModePlaceholder")}
              className="w-full rounded-2xl border border-[#90CAF9]/80 dark:border-[#244785] bg-[#F4F9FF]/60 dark:bg-[#13264A] focus:bg-white dark:focus:bg-[#0B1730] px-4 py-2.5 text-xs sm:text-sm text-slate-800 dark:text-white placeholder-slate-400 focus:outline-none focus:border-[#2196F3] focus:ring-2 focus:ring-[#2196F3]/20 transition"
            />
          </div>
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

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
            <div className="space-y-1.5">
              <label className="block font-bold text-[#0D47A1] dark:text-[#90CAF9]">
                {t("courseForm.durationLabel")}
              </label>
              <input
                name="duration"
                type="text"
                defaultValue={initialCourse?.duration || t("courseForm.durationDefault")}
                className="w-full rounded-2xl border border-[#90CAF9]/80 dark:border-[#244785] bg-[#F4F9FF]/60 dark:bg-[#13264A] focus:bg-white dark:focus:bg-[#0B1730] px-4 py-2.5 text-xs sm:text-sm text-slate-800 dark:text-white focus:outline-none focus:border-[#2196F3] focus:ring-2 focus:ring-[#2196F3]/20 transition"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block font-bold text-[#0D47A1] dark:text-[#90CAF9]">
                {t("courseForm.classDurationLabel")}
              </label>
              <input
                name="classDuration"
                type="text"
                defaultValue={initialCourse?.classDuration || t("courseForm.classDurationDefault")}
                className="w-full rounded-2xl border border-[#90CAF9]/80 dark:border-[#244785] bg-[#F4F9FF]/60 dark:bg-[#13264A] focus:bg-white dark:focus:bg-[#0B1730] px-4 py-2.5 text-xs sm:text-sm text-slate-800 dark:text-white focus:outline-none focus:border-[#2196F3] focus:ring-2 focus:ring-[#2196F3]/20 transition"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block font-bold text-[#0D47A1] dark:text-[#90CAF9]">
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

            <div className="space-y-1.5">
              <label className="block font-bold text-[#0D47A1] dark:text-[#90CAF9]">
                {t("courseForm.scheduleLabel")}
              </label>
              <input
                name="schedule"
                type="text"
                defaultValue={initialCourse?.schedule || t("courseForm.scheduleDefault")}
                className="w-full rounded-2xl border border-[#90CAF9]/80 dark:border-[#244785] bg-[#F4F9FF]/60 dark:bg-[#13264A] focus:bg-white dark:focus:bg-[#0B1730] px-4 py-2.5 text-xs sm:text-sm text-slate-800 dark:text-white focus:outline-none focus:border-[#2196F3] focus:ring-2 focus:ring-[#2196F3]/20 transition"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block font-bold text-[#0D47A1] dark:text-[#90CAF9]">
                {t("courseForm.platformLabel")}
              </label>
              <input
                name="classPlatform"
                type="text"
                defaultValue={initialCourse?.classPlatform || t("courseForm.platformDefault")}
                className="w-full rounded-2xl border border-[#90CAF9]/80 dark:border-[#244785] bg-[#F4F9FF]/60 dark:bg-[#13264A] focus:bg-white dark:focus:bg-[#0B1730] px-4 py-2.5 text-xs sm:text-sm text-slate-800 dark:text-white focus:outline-none focus:border-[#2196F3] focus:ring-2 focus:ring-[#2196F3]/20 transition"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block font-bold text-[#0D47A1] dark:text-[#90CAF9]">
                {t("courseForm.instructorLabel")}
              </label>
              <input
                name="instructor"
                type="text"
                defaultValue={
                  initialCourse?.instructor ||
                  defaultInstructor ||
                  t("adminCourses.defaultInstructorTeam")
                }
                className="w-full rounded-2xl border border-[#90CAF9]/80 dark:border-[#244785] bg-[#F4F9FF]/60 dark:bg-[#13264A] focus:bg-white dark:focus:bg-[#0B1730] px-4 py-2.5 text-xs sm:text-sm text-slate-800 dark:text-white focus:outline-none focus:border-[#2196F3] focus:ring-2 focus:ring-[#2196F3]/20 transition"
              />
            </div>
          </div>

          <div className="text-xs space-y-1.5">
            <label className="block font-bold text-[#0D47A1] dark:text-[#90CAF9]">
              {t("courseForm.specialProvisionLabel")}
            </label>
            <input
              name="specialProvision"
              type="text"
              defaultValue={
                initialCourse?.specialProvision ?? t("courseForm.specialProvisionDefault")
              }
              className="w-full rounded-2xl border border-[#90CAF9]/80 dark:border-[#244785] bg-[#F4F9FF]/60 dark:bg-[#13264A] focus:bg-white dark:focus:bg-[#0B1730] px-4 py-2.5 text-xs sm:text-sm text-slate-800 dark:text-white focus:outline-none focus:border-[#2196F3] focus:ring-2 focus:ring-[#2196F3]/20 transition"
            />
          </div>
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

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            <div className="space-y-1.5 md:col-span-2">
              <label className="block font-bold text-[#0D47A1] dark:text-[#90CAF9]">
                {t("courseForm.shortDescLabel")} <span className="text-rose-600">*</span>
              </label>
              <input
                name="shortDesc"
                type="text"
                required
                defaultValue={initialCourse?.shortDesc || ""}
                placeholder={t("courseForm.shortDescPlaceholder")}
                className="w-full rounded-2xl border border-[#90CAF9]/80 dark:border-[#244785] bg-[#F4F9FF]/60 dark:bg-[#13264A] focus:bg-white dark:focus:bg-[#0B1730] px-4 py-2.5 text-xs sm:text-sm text-slate-800 dark:text-white placeholder-slate-400 focus:outline-none focus:border-[#2196F3] focus:ring-2 focus:ring-[#2196F3]/20 transition"
              />
            </div>

            <div className="space-y-1.5 md:col-span-2">
              <label className="block font-bold text-[#0D47A1] dark:text-[#90CAF9]">
                {t("courseForm.fullDescLabel")}
              </label>
              <textarea
                name="fullDesc"
                rows={3}
                defaultValue={initialCourse?.fullDesc || ""}
                placeholder={t("courseForm.fullDescPlaceholder")}
                className="w-full rounded-2xl border border-[#90CAF9]/80 dark:border-[#244785] bg-[#F4F9FF]/60 dark:bg-[#13264A] focus:bg-white dark:focus:bg-[#0B1730] px-4 py-2.5 text-xs sm:text-sm text-slate-800 dark:text-white placeholder-slate-400 focus:outline-none focus:border-[#2196F3] focus:ring-2 focus:ring-[#2196F3]/20 transition"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block font-bold text-[#0D47A1] dark:text-[#90CAF9]">
                {t("courseForm.syllabusLabel")}
              </label>
              <textarea
                name="syllabusText"
                rows={4}
                defaultValue={initialSyllabusText}
                className="w-full rounded-2xl border border-[#90CAF9]/80 dark:border-[#244785] bg-[#F4F9FF]/60 dark:bg-[#13264A] focus:bg-white dark:focus:bg-[#0B1730] px-4 py-2.5 text-xs text-slate-800 dark:text-white focus:outline-none focus:border-[#2196F3] focus:ring-2 focus:ring-[#2196F3]/20 transition"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block font-bold text-[#0D47A1] dark:text-[#90CAF9]">
                {t("courseForm.featuresLabel")}
              </label>
              <textarea
                name="featuresText"
                rows={4}
                defaultValue={initialFeaturesText}
                className="w-full rounded-2xl border border-[#90CAF9]/80 dark:border-[#244785] bg-[#F4F9FF]/60 dark:bg-[#13264A] focus:bg-white dark:focus:bg-[#0B1730] px-4 py-2.5 text-xs text-slate-800 dark:text-white focus:outline-none focus:border-[#2196F3] focus:ring-2 focus:ring-[#2196F3]/20 transition"
              />
            </div>
          </div>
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
