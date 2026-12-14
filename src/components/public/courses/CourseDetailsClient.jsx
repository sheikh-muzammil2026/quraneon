"use client";
/* eslint-disable @next/next/no-img-element */

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  CheckCircle2,
  Clock,
  Users,
  BookOpen,
  ChevronRight,
  AlertCircle,
  ShieldCheck,
  UserCheck,
  Sparkles,
  Award,
  Video,
  Mail,
  Layers,
} from "lucide-react";
import { siteConfig } from "@/config/siteConfig";
import CourseApplyModal from "@/components/public/courses/CourseApplyModal";
import { useLanguage } from "@/context/LanguageContext";
import {
  getCourseDepartmentLabel,
  getCourseModeLabel,
  getLocalizedList,
  getLocalizedText,
} from "@/lib/localized-content";

export default function CourseDetailsClient({
  course: initialCourse,
  sessionUser = null,
  initialEnrollment = null,
}) {
  const router = useRouter();
  const { lang, t, formatNumber } = useLanguage();
  const baseCourse = initialCourse || {};
  const course = {
    ...baseCourse,
    _id: String(baseCourse?._id || baseCourse?.id || baseCourse?.slug || ""),
    syllabus: Array.isArray(baseCourse?.syllabus) ? baseCourse.syllabus : [],
    features: Array.isArray(baseCourse?.features) ? baseCourse.features : [],
  };

  const courseTitle = getLocalizedText(course, "title", lang, "");
  const courseBadge = getLocalizedText(course, "badge", lang, "");
  const courseDept = getCourseDepartmentLabel(course.department, lang);
  const courseFullDesc = getLocalizedText(course, "fullDesc", lang, "") ||
    getLocalizedText(course, "shortDesc", lang, "");
  const courseClassDuration = getLocalizedText(course, "classDuration", lang, "");
  const courseDuration = getLocalizedText(course, "duration", lang, "");
  const courseSchedule = getLocalizedText(course, "schedule", lang, "");
  const coursePlatform = getLocalizedText(course, "classPlatform", lang, "");
  const courseSpecialProvision = getLocalizedText(course, "specialProvision", lang, "");
  const courseSyllabus = getLocalizedList(course, "syllabus", lang, []);
  const courseFeatures = getLocalizedList(course, "features", lang, []);
  const courseBatchDisplay =
    Array.isArray(course.courseModes) && course.courseModes.length > 0
      ? course.courseModes.map((m) => getCourseModeLabel(m, t)).join(" • ")
      : course.batchSize;

  const padNum = (n) => formatNumber(n < 10 ? `0${n}` : `${n}`);

  const admissionPolicy = siteConfig.admissionPolicy || {
    headingBn: t("admission.policyLinkAdmission"),
    badge: "",
    intro: "",
    points: [],
  };

  const currentUser = sessionUser;
  const [enrollmentStatus, setEnrollmentStatus] = useState(
    initialEnrollment?.status || null
  );
  const [enrollmentData, setEnrollmentData] = useState(
    initialEnrollment || null
  );
  const [showAdmissionModal, setShowAdmissionModal] = useState(false);

  const handleEnrollClick = () => {
    if (enrollmentStatus === "approved") {
      router.push("/dashboard/student#my-courses");
      return;
    }
    setShowAdmissionModal(true);
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#F4F9FF] via-white to-[#E3F2FD]/45 dark:from-[#081226] dark:via-[#0B1730] dark:to-[#0F1F3D] font-bornomala transition-colors duration-200">
      {/* UPPER DARK ARCHITECTURAL HERO BAND */}
      <section className="relative overflow-hidden bg-gradient-to-br from-[#072B66] via-[#0D47A1] to-[#1565C0] dark:from-[#04112B] dark:via-[#081D45] dark:to-[#0D3270] text-white pt-10 pb-28 sm:pt-14 sm:pb-32">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-15 bg-lattice"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 end-1/4 h-80 w-80 rounded-full bg-[#2196F3]/30 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute bottom-0 start-10 h-64 w-64 rounded-full bg-[#90CAF9]/15 blur-3xl"
        />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          <nav
            aria-label="Breadcrumb"
            className="flex flex-wrap items-center gap-2 text-xs font-semibold text-[#90CAF9]"
          >
            <Link href="/" className="hover:text-white transition">
              {t("nav.home")}
            </Link>
            <span className="text-white/40">/</span>
            <Link href="/courses" className="hover:text-white transition">
              {t("courses.allCoursesTab")}
            </Link>
            <span className="text-white/40">/</span>
            <span className="text-white font-bold">{courseTitle}</span>
          </nav>

          <div className="max-w-4xl space-y-4">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#2196F3] text-white text-xs font-extrabold px-3.5 py-1 shadow-xs">
                <Sparkles className="w-3.5 h-3.5" />
                <span>{courseBadge}</span>
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 backdrop-blur-md border border-white/25 text-[#E3F2FD] text-xs font-bold px-3.5 py-1">
                <span>{courseDept}</span>
              </span>
            </div>

            <h1 className="text-2xl sm:text-4xl lg:text-[42px] font-extrabold tracking-tight leading-[1.2] text-white">
              {courseTitle}
            </h1>

            <p className="text-xs sm:text-base text-[#E3F2FD]/90 leading-relaxed max-w-3xl">
              {courseFullDesc}
            </p>
          </div>
        </div>
      </section>

      {/* OVERLAPPING FLOATING METADATA CARDS */}
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-16 sm:-mt-20">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
          <div className="rounded-3xl bg-white dark:bg-[#0F1F3D] border border-[#90CAF9]/70 dark:border-[#1E3A6D] p-5 sm:p-6 shadow-[0_18px_40px_-15px_rgba(13,71,161,0.14)] dark:shadow-black/30 flex items-center gap-4 transition-transform duration-200 hover:-translate-y-1">
            <div className="w-12 h-12 rounded-2xl bg-[#E3F2FD] dark:bg-[#162C54] text-[#0D47A1] dark:text-[#90CAF9] flex items-center justify-center shrink-0">
              <Clock className="w-6 h-6 text-[#2196F3]" />
            </div>
            <div>
              <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400 block">
                {t("courses.classLength")}
              </span>
              <span className="text-base sm:text-lg font-extrabold text-[#0D47A1] dark:text-white">
                {courseClassDuration} {t("courses.perSession")}
              </span>
            </div>
          </div>

          <div className="rounded-3xl bg-white dark:bg-[#0F1F3D] border border-[#90CAF9]/70 dark:border-[#1E3A6D] p-5 sm:p-6 shadow-[0_18px_40px_-15px_rgba(13,71,161,0.14)] dark:shadow-black/30 flex items-center gap-4 transition-transform duration-200 hover:-translate-y-1">
            <div className="w-12 h-12 rounded-2xl bg-[#E3F2FD] dark:bg-[#162C54] text-[#0D47A1] dark:text-[#90CAF9] flex items-center justify-center shrink-0">
              <BookOpen className="w-6 h-6 text-[#2196F3]" />
            </div>
            <div>
              <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400 block">
                {t("courses.duration")}
              </span>
              <span className="text-base sm:text-lg font-extrabold text-[#0D47A1] dark:text-white">
                {courseDuration}
              </span>
            </div>
          </div>

          <div className="rounded-3xl bg-white dark:bg-[#0F1F3D] border border-[#90CAF9]/70 dark:border-[#1E3A6D] p-5 sm:p-6 shadow-[0_18px_40px_-15px_rgba(13,71,161,0.14)] dark:shadow-black/30 flex items-center gap-4 transition-transform duration-200 hover:-translate-y-1">
            <div className="w-12 h-12 rounded-2xl bg-[#0D47A1] dark:bg-[#2196F3] text-white flex items-center justify-center shrink-0">
              <Users className="w-6 h-6 text-[#90CAF9] dark:text-white" />
            </div>
            <div>
              <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400 block">
                {t("courses.batchPattern")}
              </span>
              <span className="text-base sm:text-lg font-extrabold text-[#0D47A1] dark:text-white">
                {courseBatchDisplay}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* MAIN ASYMMETRIC 12-COLUMN BENTO CONTENT */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* LEFT 8 COLUMNS */}
          <div className="lg:col-span-8 space-y-8">
            {course.image && (
              <div className="rounded-3xl bg-white dark:bg-[#0F1F3D] border border-[#90CAF9]/70 dark:border-[#1E3A6D] overflow-hidden shadow-[0_18px_40px_-15px_rgba(13,71,161,0.14)] dark:shadow-black/30">
                <div className="relative aspect-video sm:aspect-[21/9] w-full overflow-hidden bg-[#E3F2FD] dark:bg-[#13264A]">
                  <img
                    src={course.image}
                    alt={courseTitle}
                    className="w-full h-full object-cover"
                  />
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-gradient-to-t from-[#072B66]/75 via-transparent to-transparent"
                  />
                  <div className="absolute bottom-4 inset-x-5 flex flex-wrap items-center justify-between gap-2 text-white">
                    <span className="text-xs font-bold bg-[#0D47A1]/90 backdrop-blur-xs px-3 py-1 rounded-lg border border-white/20">
                      {courseSchedule}
                    </span>
                    <span className="text-xs font-bold bg-[#2196F3] px-3 py-1 rounded-lg">
                      {coursePlatform}
                    </span>
                  </div>
                </div>

                {courseSpecialProvision && (
                  <div className="p-4 sm:p-5 bg-gradient-to-r from-[#E3F2FD] via-[#F4F9FF] to-white dark:from-[#162C54] dark:via-[#13264A] dark:to-[#0F1F3D] border-t border-[#90CAF9]/60 dark:border-[#1E3A6D] flex items-center gap-3 text-xs sm:text-sm font-bold text-[#0D47A1] dark:text-[#90CAF9]">
                    <div className="w-9 h-9 rounded-xl bg-[#0D47A1] dark:bg-[#2196F3] text-white flex items-center justify-center shrink-0">
                      <UserCheck className="w-4 h-4 text-[#90CAF9] dark:text-white" />
                    </div>
                    <span>
                      {t("courses.specialProvisionPrefix")}{" "}
                      {courseSpecialProvision}
                    </span>
                  </div>
                )}
              </div>
            )}

            {/* SECTION 1: Detailed Curriculum & Syllabus */}
            <section className="rounded-3xl bg-white dark:bg-[#0F1F3D] border border-[#90CAF9]/70 dark:border-[#1E3A6D] p-6 sm:p-8 shadow-[0_18px_40px_-15px_rgba(13,71,161,0.14)] dark:shadow-black/30 space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-[#90CAF9]/50 dark:border-[#1E3A6D]">
                <div className="space-y-1.5">
                  <div className="inline-flex items-center gap-1.5 rounded-full bg-[#F4F9FF] dark:bg-[#162C54] border border-[#90CAF9]/80 dark:border-[#244785] px-3 py-0.5 text-[11px] font-bold text-[#0D47A1] dark:text-[#90CAF9]">
                    <Layers className="w-3.5 h-3.5 text-[#2196F3]" />
                    <span>{t("courses.structuredCurriculum")}</span>
                  </div>
                  <h2 className="text-xl sm:text-2xl font-extrabold text-[#0D47A1] dark:text-white tracking-tight">
                    {t("courses.syllabusTitleStart")}{" "}
                    <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#0D47A1] to-[#2196F3] dark:from-[#64B5F6] dark:to-[#90CAF9]">
                      {t("courses.syllabusTitleHighlight")}
                    </span>
                  </h2>
                </div>

                <span className="text-xs font-extrabold text-[#0D47A1] dark:text-[#90CAF9] bg-[#E3F2FD] dark:bg-[#162C54] border border-[#90CAF9]/70 dark:border-[#244785] px-3.5 py-1.5 rounded-full self-start sm:self-auto">
                  {t("courses.modulesCount", {
                    count: padNum(courseSyllabus.length),
                  })}
                </span>
              </div>

              <div className="grid grid-cols-1 gap-3">
                {courseSyllabus.map((topic, idx) => (
                  <div
                    key={idx}
                    className={`flex items-start gap-3.5 p-4 rounded-2xl border text-xs sm:text-sm text-slate-800 dark:text-slate-100 font-medium transition-all duration-200 hover:border-[#2196F3] hover:-translate-y-0.5 ${
                      idx % 2 === 0
                        ? "bg-[#F4F9FF] dark:bg-[#13264A] border-[#90CAF9]/60 dark:border-[#244785]"
                        : "bg-white dark:bg-[#0F1F3D] border-[#90CAF9]/50 dark:border-[#1E3A6D]"
                    }`}
                  >
                    <span className="w-7 h-7 rounded-xl bg-[#0D47A1] dark:bg-[#2196F3] text-white text-xs font-extrabold flex items-center justify-center shrink-0 shadow-2xs">
                      {padNum(idx + 1)}
                    </span>
                    <span className="leading-relaxed pt-0.5">{topic}</span>
                  </div>
                ))}
              </div>
            </section>

            {/* SECTION 2: Key Features */}
            <section className="rounded-3xl bg-[#F4F9FF] dark:bg-[#13264A] border border-[#90CAF9]/80 dark:border-[#244785] p-6 sm:p-8 shadow-[0_18px_40px_-15px_rgba(13,71,161,0.14)] dark:shadow-black/30 space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-[#90CAF9]/50 dark:border-[#1E3A6D]">
                <div className="space-y-1.5">
                  <div className="inline-flex items-center gap-1.5 rounded-full bg-white dark:bg-[#0F1F3D] border border-[#90CAF9]/80 dark:border-[#244785] px-3 py-0.5 text-[11px] font-bold text-[#0D47A1] dark:text-[#90CAF9]">
                    <Award className="w-3.5 h-3.5 text-[#2196F3]" />
                    <span>{t("courses.learningBenefits")}</span>
                  </div>
                  <h2 className="text-xl sm:text-2xl font-extrabold text-[#0D47A1] dark:text-white tracking-tight">
                    {t("courses.featuresTitleStart")}{" "}
                    <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#0D47A1] to-[#2196F3] dark:from-[#64B5F6] dark:to-[#90CAF9]">
                      {t("courses.featuresTitleHighlight")}
                    </span>
                  </h2>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                {courseFeatures.map((feat, idx) => (
                  <div
                    key={idx}
                    className="flex items-start gap-3 p-4 rounded-2xl bg-white dark:bg-[#0F1F3D] border border-[#90CAF9]/60 dark:border-[#1E3A6D] text-xs text-slate-700 dark:text-slate-200 shadow-2xs hover:border-[#2196F3] transition-all duration-200 hover:-translate-y-0.5"
                  >
                    <CheckCircle2 className="w-4 h-4 text-[#2196F3] shrink-0 mt-0.5" />
                    <span className="font-bold text-[#0D47A1] dark:text-slate-100 leading-relaxed">
                      {feat}
                    </span>
                  </div>
                ))}
              </div>
            </section>

            {/* SECTION 3: Institutional Admission Policy Card */}
            <section className="rounded-3xl bg-white dark:bg-[#0F1F3D] border border-[#90CAF9]/70 dark:border-[#1E3A6D] p-6 sm:p-8 shadow-[0_18px_40px_-15px_rgba(13,71,161,0.14)] dark:shadow-black/30 space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-[#90CAF9]/50 dark:border-[#1E3A6D]">
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F4F9FF] dark:bg-[#162C54] border border-[#90CAF9]/80 dark:border-[#244785] px-3 py-0.5 text-[11px] font-bold text-[#0D47A1] dark:text-[#90CAF9]">
                      <BookOpen className="w-3.5 h-3.5 text-[#2196F3]" />
                      <span>{t("admission.policyLinkAdmission")}</span>
                    </span>
                    {admissionPolicy.badge && (
                      <span className="text-[11px] font-bold text-[#0D47A1] dark:text-[#90CAF9] bg-[#E3F2FD] dark:bg-[#162C54] px-2.5 py-0.5 rounded-full border border-[#90CAF9]/60 dark:border-[#244785]">
                        {admissionPolicy.badge}
                      </span>
                    )}
                  </div>

                  <h2 className="text-xl sm:text-2xl font-extrabold text-[#0D47A1] dark:text-white tracking-tight pt-1">
                    {lang === "bn"
                      ? admissionPolicy.headingBn
                      : t("admission.policyLinkAdmission")}
                  </h2>
                </div>

                <span className="text-xs font-extrabold text-[#0D47A1] dark:text-[#90CAF9] bg-[#E3F2FD] dark:bg-[#162C54] border border-[#90CAF9]/70 dark:border-[#244785] px-3.5 py-1.5 rounded-full self-start sm:self-auto">
                  {t("courses.policyCountBadge", {
                    count: formatNumber(admissionPolicy.points.length),
                  })}
                </span>
              </div>

              {admissionPolicy.intro && (
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  {admissionPolicy.intro}
                </p>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {admissionPolicy.points.map((pt, idx) => (
                  <div
                    key={pt.id || idx}
                    className="flex items-start gap-3 p-3.5 rounded-2xl bg-[#F4F9FF] dark:bg-[#13264A] border border-[#90CAF9]/60 dark:border-[#244785]"
                  >
                    <span className="w-6 h-6 rounded-lg bg-[#0D47A1] dark:bg-[#2196F3] text-white text-xs font-extrabold flex items-center justify-center shrink-0">
                      {formatNumber(idx + 1)}
                    </span>
                    <span className="text-xs text-slate-700 dark:text-slate-200 leading-relaxed flex-1">
                      {pt.text}
                    </span>
                  </div>
                ))}
              </div>
            </section>
          </div>

          {/* RIGHT 4 COLUMNS: Sticky Enrollment Dock */}
          <aside className="lg:col-span-4 lg:sticky lg:top-24 space-y-6">
            <div className="rounded-3xl bg-white dark:bg-[#0F1F3D] border border-[#90CAF9]/80 dark:border-[#244785] overflow-hidden shadow-[0_20px_50px_-15px_rgba(13,71,161,0.18)] dark:shadow-black/40">
              <div className="relative bg-gradient-to-br from-[#072B66] via-[#0D47A1] to-[#1565C0] dark:from-[#0A1E46] dark:via-[#0F2F6B] dark:to-[#15418D] p-6 sm:p-7 text-white overflow-hidden">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 opacity-15 bg-lattice"
                />
                <div className="relative space-y-1.5">
                  <span className="text-xs font-bold text-[#90CAF9] block">
                    {t("courses.feeHeading")}
                  </span>
                  <div className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
                    {course.fee}
                  </div>
                  <span className="inline-block mt-1 rounded-lg bg-white/15 border border-white/20 px-2.5 py-1 text-[11px] font-bold text-[#E3F2FD]">
                    {t("courses.hourlyPrefix")}: {course.hourlyRate || course.hourlyFee || course.fee} •{" "}
                    {courseClassDuration}
                  </span>
                </div>
              </div>

              <div className="p-6 sm:p-7 space-y-5">
                <div className="space-y-3 text-xs text-slate-700 dark:text-slate-200">
                  <div className="flex items-start justify-between gap-2 pb-2.5 border-b border-slate-100 dark:border-[#1E3A6D]">
                    <span className="text-slate-500 dark:text-slate-400 shrink-0">
                      {t("courses.schedule")}:
                    </span>
                    <span className="font-extrabold text-[#0D47A1] dark:text-white text-end">
                      {courseSchedule}
                    </span>
                  </div>
                  <div className="flex items-start justify-between gap-2 pb-2.5 border-b border-slate-100 dark:border-[#1E3A6D]">
                    <span className="text-slate-500 dark:text-slate-400 shrink-0">
                      {t("courses.platform")}:
                    </span>
                    <span className="font-extrabold text-[#2196F3] dark:text-[#64B5F6] text-end flex items-center gap-1">
                      <Video className="w-3.5 h-3.5" />
                      <span>{coursePlatform}</span>
                    </span>
                  </div>
                  <div className="flex items-start justify-between gap-2">
                    <span className="text-slate-500 dark:text-slate-400 shrink-0">
                      {t("courses.certificate")}:
                    </span>
                    <span className="font-extrabold text-emerald-700 dark:text-emerald-400 text-end flex items-center gap-1">
                      <ShieldCheck className="w-3.5 h-3.5" />
                      <span>{t("courses.qrCertLabel")}</span>
                    </span>
                  </div>
                </div>

                {enrollmentStatus === "rejected" && (
                  <div className="bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800 p-3.5 rounded-2xl space-y-1 text-xs">
                    <div className="flex items-center gap-1.5 font-bold text-rose-700 dark:text-rose-300">
                      <AlertCircle className="w-4 h-4 shrink-0" />
                      <span>{t("courses.previousRejected")}</span>
                    </div>
                    {enrollmentData?.adminFeedback && (
                      <p className="text-slate-600 dark:text-slate-300 italic text-[11px] leading-relaxed">
                        {t("courses.rejectionReason")}: &ldquo;
                        {enrollmentData.adminFeedback}&rdquo;
                      </p>
                    )}
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">
                      {t("courses.reapplyHint")}
                    </p>
                  </div>
                )}

                <div>
                  {enrollmentStatus === "approved" ? (
                    <Link
                      href="/dashboard/student#my-courses"
                      className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-3.5 px-4 rounded-xl shadow-md transition duration-150 text-sm flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      <span>{t("courses.enrolledGoDashboard")}</span>
                    </Link>
                  ) : enrollmentStatus === "pending" ? (
                    <button
                      disabled
                      className="w-full bg-amber-100 dark:bg-amber-950/60 border border-amber-300 dark:border-amber-700 text-amber-900 dark:text-amber-200 font-bold py-3.5 px-4 rounded-xl text-sm flex items-center justify-center gap-2 cursor-not-allowed shadow-2xs"
                    >
                      <Clock className="w-4 h-4 text-amber-700 dark:text-amber-300 animate-pulse" />
                      <span>{t("courses.applicationPending")}</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={handleEnrollClick}
                      className="group w-full inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#0D47A1] to-[#2196F3] px-5 py-3.5 text-sm font-extrabold text-white shadow-lg shadow-[#0D47A1]/20 transition-all duration-200 hover:shadow-xl hover:-translate-y-0.5 cursor-pointer"
                    >
                      <span>{t("courses.enrollNowFull")}</span>
                      <ChevronRight className="w-4 h-4 rtl:rotate-180 transition-transform group-hover:translate-x-1 rtl:group-hover:-translate-x-1" />
                    </button>
                  )}
                </div>
              </div>

              <div className="px-6 py-4 bg-[#F4F9FF] dark:bg-[#13264A] border-t border-[#90CAF9]/50 dark:border-[#1E3A6D] text-center space-y-1">
                <p className="text-[11px] text-slate-500 dark:text-slate-400 font-medium">
                  {t("courses.admissionHelpText")}
                </p>
                <a
                  href={`mailto:${siteConfig.contact.email}`}
                  className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#0D47A1] dark:text-[#90CAF9] hover:text-[#2196F3] transition font-ubuntu-sans"
                  dir="ltr"
                >
                  <Mail className="w-3.5 h-3.5 text-[#2196F3]" />
                  <span>{siteConfig.contact.email}</span>
                </a>
              </div>
            </div>
          </aside>
        </div>
      </div>

      {/* Shared Admission Modal */}
      <CourseApplyModal
        course={course}
        isOpen={showAdmissionModal}
        onClose={() => setShowAdmissionModal(false)}
        currentUser={currentUser}
        skipExistingCheck={Boolean(currentUser)}
        onSuccess={(enrollment) => {
          setEnrollmentStatus("pending");
          setEnrollmentData(enrollment);
        }}
      />
    </div>
  );
}
