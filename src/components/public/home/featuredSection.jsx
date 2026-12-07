"use client";
/* eslint-disable @next/next/no-img-element */

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ChevronRight,
  Clock,
  CheckCircle2,
  UserCheck,
  BookOpen,
  Calendar,
  Sparkles,
  ArrowUpRight,
  Award,
  Layers,
  Users,
  UserPlus,
  RefreshCw,
  AlertCircle,
} from "lucide-react";
import CourseApplyModal from "@/components/public/courses/CourseApplyModal";
import CoursesLoadingSkeleton from "@/components/public/courses/CoursesLoadingSkeleton";
import { useLanguage } from "@/context/LanguageContext";

function getHourlyDisplay(course, fallbackLabel) {
  const direct = String(course?.hourlyRate || course?.hourlyFee || "").trim();
  if (direct) {
    return /ঘণ্টা|hr|hour|ساعة/i.test(direct) ? direct : `${direct} / hr`;
  }
  const rawFee = String(course?.fee || "").trim();
  const parenMatch = rawFee.match(/\(([^)]*(?:ঘণ্টা|hr|hour)[^)]*)\)/i);
  if (parenMatch && parenMatch[1]) {
    return parenMatch[1].replace(/\s*\/\s*/, " / ").trim();
  }
  if (/ঘণ্টা|hr|hour/i.test(rawFee)) {
    return rawFee.replace(/\s*\/\s*/, " / ").trim();
  }
  return rawFee || fallbackLabel;
}

export default function CoursesSection({
  courses: propCourses = [],
  isLoading = false,
  fetchError = null,
}) {
  const router = useRouter();
  const { lang, t, formatNumber } = useLanguage();
  const [selectedCourseForApply, setSelectedCourseForApply] = useState(null);
  const [retrying, setRetrying] = useState(false);

  if (isLoading) {
    return <CoursesLoadingSkeleton variant="home" />;
  }

  const courses = Array.isArray(propCourses)
    ? propCourses.filter((c) => c && c._id)
    : [];
  const [featuredCourse, secondCourse, thirdCourse, ...extraCourses] = courses;

  const padNum = (n) => formatNumber(n < 10 ? `0${n}` : `${n}`);
  const getCourseTitle = (c) =>
    lang === "bn"
      ? c?.titleBn || c?.titleEn || c?.title
      : c?.titleEn || c?.titleBn || c?.title;

  const handleRetry = () => {
    setRetrying(true);
    router.refresh();
    setTimeout(() => setRetrying(false), 900);
  };

  return (
    <section className="relative overflow-hidden py-16 sm:py-22 bg-gradient-to-b from-[#E3F2FD]/60 via-[#F8FBFF] to-white dark:from-[#0F1F3D] dark:via-[#0B1730] dark:to-[#081226] border-t border-[#90CAF9]/40 dark:border-[#1E3A6D] transition-colors duration-200">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 end-10 h-80 w-80 rounded-full bg-[#2196F3]/10 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-10 -start-20 h-72 w-72 rounded-full bg-[#0D47A1]/10 blur-3xl"
      />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Editorial Section Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-8 mb-10 border-b border-[#90CAF9]/50 dark:border-[#1E3A6D]">
          <div className="space-y-2.5 max-w-2xl">
            <div className="inline-flex items-center gap-2 rounded-full bg-white dark:bg-[#162C54] border border-[#90CAF9]/80 dark:border-[#244785] px-3.5 py-1 text-xs font-bold text-[#0D47A1] dark:text-[#90CAF9] shadow-2xs">
              <Sparkles className="w-3.5 h-3.5 text-[#2196F3] dark:text-[#64B5F6]" />
              <span>{t("home.coursesBadge")}</span>
            </div>

            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-[#0D47A1] dark:text-white tracking-tight leading-tight">
              {t("home.featuredCoursesStart")}{" "}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#0D47A1] to-[#2196F3] dark:from-[#64B5F6] dark:to-[#90CAF9]">
                {t("home.featuredCoursesHighlight")}
              </span>
            </h2>

            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              {t("home.featuredSubtitle")}
            </p>
          </div>

          <Link
            href="/courses"
            className="group self-start lg:self-auto inline-flex items-center gap-2 rounded-xl bg-[#0D47A1] dark:bg-[#2196F3] px-5 py-3 text-xs sm:text-sm font-bold text-white shadow-md shadow-[#0D47A1]/15 transition-all duration-200 hover:bg-[#2196F3] dark:hover:bg-[#1976D2] hover:-translate-y-0.5"
          >
            <BookOpen className="w-4 h-4" />
            <span>{t("home.allCoursesDetails")}</span>
            <ArrowUpRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </Link>
        </div>

        {/* UNIQUE ASYMMETRIC BENTO SHOWCASE (100% LIVE MONGODB COURSES) */}
        {courses.length === 0 ? (
          <div className="rounded-3xl bg-white dark:bg-[#0F1F3D] border-2 border-dashed border-[#90CAF9] dark:border-[#244785] p-10 sm:p-14 text-center max-w-xl mx-auto space-y-3.5 shadow-soft">
            <div className="w-14 h-14 mx-auto rounded-2xl bg-[#E3F2FD] dark:bg-[#162C54] border border-[#90CAF9]/80 dark:border-[#244785] flex items-center justify-center text-[#0D47A1] dark:text-[#90CAF9]">
              {fetchError ? (
                <AlertCircle className="w-7 h-7 text-rose-600 dark:text-rose-400" />
              ) : (
                <BookOpen className="w-7 h-7 text-[#2196F3] dark:text-[#64B5F6]" />
              )}
            </div>
            <h3 className="text-lg sm:text-xl font-extrabold text-[#072B66] dark:text-white">
              {t("home.noCoursesTitle")}
            </h3>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              {fetchError ? t("home.noCoursesError") : t("home.noCoursesDesc")}
            </p>
            <div className="pt-2">
              <button
                type="button"
                onClick={handleRetry}
                disabled={retrying}
                className="inline-flex items-center gap-2 rounded-xl border border-[#90CAF9] dark:border-[#244785] bg-[#F4F9FF] dark:bg-[#162C54] hover:bg-[#E3F2FD] dark:hover:bg-[#1E3A6D] px-5 py-2.5 text-xs font-bold text-[#0D47A1] dark:text-[#90CAF9] transition cursor-pointer disabled:opacity-60"
              >
                <RefreshCw
                  className={`w-3.5 h-3.5 text-[#2196F3] dark:text-[#64B5F6] ${
                    retrying ? "animate-spin" : ""
                  }`}
                />
                <span>{t("home.tryAgain")}</span>
              </button>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-7">
            {/* CARD 1: FLAGSHIP HORIZONTAL SPLIT SHOWCASE */}
            {featuredCourse && (
              <article
                key={featuredCourse._id}
                className="lg:col-span-12 group relative rounded-3xl bg-white dark:bg-[#0F1F3D] border border-[#90CAF9]/80 dark:border-[#1E3A6D] overflow-hidden shadow-[0_18px_45px_-15px_rgba(13,71,161,0.14)] dark:shadow-black/30 transition-all duration-300 hover:border-[#2196F3] dark:hover:border-[#42A5F5] hover:shadow-[0_24px_50px_-15px_rgba(33,150,243,0.22)]"
              >
                <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
                  <div className="lg:col-span-5 relative min-h-[240px] sm:min-h-[290px] overflow-hidden bg-[#E3F2FD] dark:bg-[#13264A]">
                    <img
                      src={featuredCourse.image}
                      alt={getCourseTitle(featuredCourse)}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    <div
                      aria-hidden="true"
                      className="absolute inset-0 bg-gradient-to-tr from-[#072B66]/80 via-[#072B66]/20 to-transparent"
                    />

                    <div className="absolute top-4 start-4 inline-flex items-center gap-1.5 rounded-full bg-white/95 dark:bg-[#0F1F3D]/95 backdrop-blur-md px-3.5 py-1 text-[11px] font-extrabold text-[#0D47A1] dark:text-[#90CAF9] shadow-sm">
                      <Award className="w-3.5 h-3.5 text-[#2196F3]" />
                      <span>{featuredCourse.badge}</span>
                    </div>

                    <div className="absolute bottom-4 inset-x-4 flex items-center justify-between gap-2">
                      <span className="inline-block rounded-lg bg-[#2196F3] px-3 py-1 text-[11px] font-bold tracking-wide text-white uppercase shadow-xs">
                        {featuredCourse.department}
                      </span>
                      <span className="rounded-lg bg-[#0D47A1]/90 backdrop-blur-xs px-2.5 py-1 text-xs font-extrabold text-white">
                        {t("home.courseNumber", { num: padNum(1) })}
                      </span>
                    </div>
                  </div>

                  <div className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-between gap-6">
                    <div className="space-y-4">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="inline-flex items-center gap-1.5 rounded-lg bg-[#F4F9FF] dark:bg-[#13264A] border border-[#90CAF9]/70 dark:border-[#244785] px-3 py-1 text-xs font-bold text-[#0D47A1] dark:text-[#90CAF9]">
                          <Clock className="w-3.5 h-3.5 text-[#2196F3]" />
                          <span>
                            {featuredCourse.classDuration} {t("home.perClass")}
                          </span>
                        </span>
                        <span className="inline-flex items-center gap-1.5 rounded-lg bg-[#F4F9FF] dark:bg-[#13264A] border border-[#90CAF9]/70 dark:border-[#244785] px-3 py-1 text-xs font-bold text-[#0D47A1] dark:text-[#90CAF9]">
                          <Calendar className="w-3.5 h-3.5 text-[#2196F3]" />
                          <span>{featuredCourse.duration}</span>
                        </span>
                        {(
                          featuredCourse.courseModes || [
                            t("home.defaultCourseMode"),
                          ]
                        ).map((modeLabel) => (
                          <span
                            key={modeLabel}
                            className="inline-flex items-center gap-1.5 rounded-lg bg-[#E3F2FD] dark:bg-[#162C54] border border-[#90CAF9]/80 dark:border-[#244785] px-3 py-1 text-xs font-extrabold text-[#0D47A1] dark:text-[#90CAF9]"
                          >
                            <Users className="w-3.5 h-3.5 text-[#2196F3]" />
                            <span>{modeLabel}</span>
                          </span>
                        ))}
                      </div>

                      <div>
                        <h3 className="text-xl sm:text-2xl font-extrabold text-[#0D47A1] dark:text-white leading-snug group-hover:text-[#2196F3] dark:group-hover:text-[#64B5F6] transition-colors">
                          {getCourseTitle(featuredCourse)}
                        </h3>
                        <p className="mt-2 text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                          {featuredCourse.shortDesc}
                        </p>
                      </div>

                      {featuredCourse.specialProvision && (
                        <div className="rounded-2xl bg-gradient-to-r from-[#E3F2FD] to-[#F4F9FF] dark:from-[#162C54] dark:to-[#13264A] border border-[#90CAF9]/80 dark:border-[#244785] px-4 py-3 text-xs font-bold text-[#0D47A1] dark:text-[#90CAF9] flex items-center gap-2.5">
                          <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#0D47A1] dark:bg-[#2196F3] text-white">
                            <UserCheck className="w-4 h-4" />
                          </div>
                          <span>{featuredCourse.specialProvision}</span>
                        </div>
                      )}

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-2">
                        {(featuredCourse.features || [])
                          .slice(0, 4)
                          .map((feat, idx) => (
                            <div
                              key={idx}
                              className="flex items-start gap-2 text-xs text-slate-700 dark:text-slate-200 bg-[#F8FBFF] dark:bg-[#13264A] rounded-xl px-3 py-2 border border-slate-100 dark:border-[#1E3A6D]"
                            >
                              <CheckCircle2 className="w-4 h-4 text-[#2196F3] dark:text-[#64B5F6] shrink-0 mt-0.5" />
                              <span className="line-clamp-1 font-medium">
                                {feat}
                              </span>
                            </div>
                          ))}
                      </div>
                    </div>

                    <div className="pt-4 border-t border-[#90CAF9]/50 dark:border-[#1E3A6D] flex flex-wrap items-center justify-between gap-4">
                      <div>
                        <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 block">
                          {t("home.hourlyFeeLabel")}
                        </span>
                        <span className="text-xl sm:text-2xl font-extrabold text-[#0D47A1] dark:text-white">
                          {getHourlyDisplay(
                            featuredCourse,
                            t("home.negotiableFee")
                          )}
                        </span>
                      </div>

                      <div className="flex flex-wrap items-center gap-2.5">
                        <Link
                          href={`/courses/${featuredCourse.slug || featuredCourse._id}`}
                          className="inline-flex items-center gap-1.5 rounded-xl border border-[#90CAF9] dark:border-[#244785] bg-white dark:bg-[#13264A] px-4 py-3 text-xs sm:text-sm font-bold text-[#0D47A1] dark:text-[#90CAF9] transition-all duration-200 hover:bg-[#E3F2FD] dark:hover:bg-[#1A3566] hover:border-[#2196F3]"
                        >
                          <BookOpen className="w-4 h-4 text-[#2196F3]" />
                          <span>{t("home.detailsBtn")}</span>
                        </Link>
                        <button
                          type="button"
                          onClick={() =>
                            setSelectedCourseForApply(featuredCourse)
                          }
                          className="group/btn inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#0D47A1] to-[#2196F3] px-5 py-3 text-xs sm:text-sm font-bold text-white shadow-md shadow-[#0D47A1]/20 transition-all duration-200 hover:shadow-lg hover:-translate-y-0.5 cursor-pointer"
                        >
                          <UserPlus className="w-4 h-4" />
                          <span>{t("home.applyCourseBtn")}</span>
                          <ChevronRight className="w-4 h-4 rtl:rotate-180 transition-transform duration-200 group-hover/btn:translate-x-1 rtl:group-hover/btn:-translate-x-1" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </article>
            )}

            {/* CARD 2: DEEP ARCHITECTURAL NAVY CARD */}
            {secondCourse && (
              <article
                key={secondCourse._id}
                className="lg:col-span-6 group relative rounded-3xl bg-gradient-to-br from-[#072B66] via-[#0D47A1] to-[#1565C0] dark:from-[#0A1E46] dark:via-[#0F2F6B] dark:to-[#15418D] text-white overflow-hidden shadow-[0_20px_50px_-15px_rgba(13,71,161,0.3)] dark:border dark:border-[#244785] transition-all duration-300 hover:-translate-y-1.5 flex flex-col justify-between"
              >
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 opacity-15 bg-lattice"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -bottom-16 -end-16 h-56 w-56 rounded-full bg-[#2196F3]/35 blur-3xl"
                />

                <div className="relative p-6 sm:p-7 space-y-5">
                  <div className="relative h-48 sm:h-52 w-full rounded-2xl overflow-hidden border border-white/20 shadow-md">
                    <img
                      src={secondCourse.image}
                      alt={getCourseTitle(secondCourse)}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    <div
                      aria-hidden="true"
                      className="absolute inset-0 bg-gradient-to-t from-[#072B66]/85 via-transparent to-transparent"
                    />
                    <div className="absolute top-3 start-3 inline-flex items-center gap-1.5 rounded-full bg-[#0D47A1]/90 backdrop-blur-md border border-white/20 px-3 py-1 text-[11px] font-bold text-[#E3F2FD]">
                      <Layers className="w-3 h-3 text-[#90CAF9]" />
                      <span>{secondCourse.badge}</span>
                    </div>
                    <div className="absolute top-3 end-3 rounded-lg bg-white/95 px-2.5 py-0.5 text-[11px] font-extrabold text-[#0D47A1]">
                      {padNum(2)}
                    </div>
                    <span className="absolute bottom-3 start-3 rounded-md bg-[#2196F3] px-2.5 py-0.5 text-[10px] font-bold tracking-wide text-white uppercase">
                      {secondCourse.department}
                    </span>
                  </div>

                  <div>
                    <h3 className="text-xl sm:text-2xl font-extrabold text-white leading-snug group-hover:text-[#90CAF9] transition-colors">
                      {getCourseTitle(secondCourse)}
                    </h3>
                    <p className="mt-2 text-xs sm:text-[13px] text-[#E3F2FD]/85 line-clamp-2 leading-relaxed">
                      {secondCourse.shortDesc}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center gap-1.5 rounded-xl bg-white/10 backdrop-blur-xs border border-white/20 px-3 py-1.5 text-[11px] font-bold text-white">
                      <Clock className="w-3.5 h-3.5 text-[#90CAF9]" />
                      <span>
                        {secondCourse.classDuration} {t("home.perClass")}
                      </span>
                    </span>
                    <span className="inline-flex items-center gap-1.5 rounded-xl bg-white/10 backdrop-blur-xs border border-white/20 px-3 py-1.5 text-[11px] font-bold text-white">
                      <Calendar className="w-3.5 h-3.5 text-[#90CAF9]" />
                      <span>{secondCourse.duration}</span>
                    </span>
                    {(
                      secondCourse.courseModes || [t("home.defaultCourseMode")]
                    ).map((modeLabel) => (
                      <span
                        key={modeLabel}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-[#2196F3]/30 border border-[#90CAF9]/40 px-3 py-1.5 text-[11px] font-extrabold text-white"
                      >
                        <Users className="w-3.5 h-3.5 text-[#90CAF9]" />
                        <span>{modeLabel}</span>
                      </span>
                    ))}
                  </div>

                  {secondCourse.specialProvision && (
                    <div className="rounded-xl bg-white/10 border border-white/20 px-3.5 py-2.5 text-[11px] font-semibold text-[#E3F2FD] flex items-center gap-2">
                      <UserCheck className="w-4 h-4 text-[#90CAF9] shrink-0" />
                      <span>{secondCourse.specialProvision}</span>
                    </div>
                  )}

                  <div className="space-y-2 pt-1">
                    {(secondCourse.features || [])
                      .slice(0, 2)
                      .map((feat, idx) => (
                        <div
                          key={idx}
                          className="flex items-start gap-2 text-xs text-[#E3F2FD]/90"
                        >
                          <CheckCircle2 className="w-4 h-4 text-[#90CAF9] shrink-0 mt-0.5" />
                          <span className="line-clamp-1 font-medium">
                            {feat}
                          </span>
                        </div>
                      ))}
                  </div>
                </div>

                <div className="relative px-6 sm:px-7 py-4 bg-white/10 backdrop-blur-md border-t border-white/15 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <span className="text-[10px] font-medium text-[#90CAF9] block">
                      {t("home.hourlyFeeLabel")}
                    </span>
                    <span className="text-lg sm:text-xl font-extrabold text-white">
                      {getHourlyDisplay(secondCourse, t("home.negotiableFee"))}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <Link
                      href={`/courses/${secondCourse.slug || secondCourse._id}`}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-white/30 bg-white/15 hover:bg-white/25 px-3.5 py-2.5 text-xs font-bold text-white transition-all duration-200"
                    >
                      <BookOpen className="w-3.5 h-3.5 text-[#90CAF9]" />
                      <span>{t("home.detailsBtn")}</span>
                    </Link>
                    <button
                      type="button"
                      onClick={() => setSelectedCourseForApply(secondCourse)}
                      className="group/btn inline-flex items-center gap-1.5 rounded-xl bg-white dark:bg-[#2196F3] px-4 py-2.5 text-xs font-extrabold text-[#0D47A1] dark:text-white shadow-md transition-all duration-200 hover:bg-[#E3F2FD] dark:hover:bg-[#1976D2] cursor-pointer"
                    >
                      <UserPlus className="w-3.5 h-3.5 text-[#2196F3] dark:text-white" />
                      <span>{t("home.applyCourseBtn")}</span>
                      <ChevronRight className="w-3.5 h-3.5 rtl:rotate-180 transition-transform duration-200 group-hover/btn:translate-x-0.5 rtl:group-hover/btn:-translate-x-0.5" />
                    </button>
                  </div>
                </div>
              </article>
            )}

            {/* CARD 3: MODERN EDITORIAL SKY-ACCENT CARD */}
            {thirdCourse && (
              <article
                key={thirdCourse._id}
                className="lg:col-span-6 group relative rounded-3xl bg-white dark:bg-[#0F1F3D] border-2 border-[#90CAF9]/70 dark:border-[#1E3A6D] overflow-hidden shadow-[0_18px_40px_-15px_rgba(13,71,161,0.12)] dark:shadow-black/30 transition-all duration-300 hover:border-[#2196F3] dark:hover:border-[#42A5F5] hover:shadow-[0_24px_45px_-15px_rgba(33,150,243,0.22)] hover:-translate-y-1.5 flex flex-col justify-between"
              >
                <div className="bg-gradient-to-b from-[#E3F2FD]/80 to-white dark:from-[#162C54] dark:to-[#0F1F3D] p-6 sm:p-7 pb-4 space-y-4">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-[#0D47A1] dark:bg-[#2196F3] px-3 py-1 text-[11px] font-bold text-white shadow-2xs">
                      <Sparkles className="w-3 h-3 text-[#90CAF9] dark:text-white" />
                      <span>{thirdCourse.badge}</span>
                    </span>
                    <span className="text-xs font-extrabold text-[#0D47A1] dark:text-[#90CAF9] bg-white dark:bg-[#13264A] border border-[#90CAF9] dark:border-[#244785] px-2.5 py-0.5 rounded-lg">
                      {t("home.courseNumber", { num: padNum(3) })}
                    </span>
                  </div>

                  <div className="relative h-48 sm:h-52 w-full rounded-2xl overflow-hidden border border-[#90CAF9]/60 dark:border-[#244785] shadow-xs bg-[#E3F2FD] dark:bg-[#13264A]">
                    <img
                      src={thirdCourse.image}
                      alt={getCourseTitle(thirdCourse)}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    <div className="absolute bottom-3 start-3">
                      <span className="inline-block rounded-md bg-white/95 dark:bg-[#0F1F3D]/95 backdrop-blur-md px-2.5 py-1 text-[10px] font-extrabold text-[#0D47A1] dark:text-[#90CAF9] uppercase shadow-xs">
                        {thirdCourse.department}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="px-6 sm:px-7 pb-6 flex-1 flex flex-col justify-between space-y-4">
                  <div className="space-y-3.5">
                    <div>
                      <h3 className="text-xl sm:text-2xl font-extrabold text-[#0D47A1] dark:text-white leading-snug group-hover:text-[#2196F3] dark:group-hover:text-[#64B5F6] transition-colors">
                        {getCourseTitle(thirdCourse)}
                      </h3>
                      <p className="mt-2 text-xs sm:text-[13px] text-slate-600 dark:text-slate-300 line-clamp-2 leading-relaxed">
                        {thirdCourse.shortDesc}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <span className="inline-flex items-center gap-1.5 rounded-xl bg-[#F4F9FF] dark:bg-[#13264A] border border-[#90CAF9]/70 dark:border-[#244785] px-3 py-1.5 text-[11px] font-bold text-[#0D47A1] dark:text-[#90CAF9]">
                        <Clock className="w-3.5 h-3.5 text-[#2196F3]" />
                        <span>
                          {thirdCourse.classDuration} {t("home.perClass")}
                        </span>
                      </span>
                      <span className="inline-flex items-center gap-1.5 rounded-xl bg-[#F4F9FF] dark:bg-[#13264A] border border-[#90CAF9]/70 dark:border-[#244785] px-3 py-1.5 text-[11px] font-bold text-[#0D47A1] dark:text-[#90CAF9]">
                        <Calendar className="w-3.5 h-3.5 text-[#2196F3]" />
                        <span>{thirdCourse.duration}</span>
                      </span>
                      {(
                        thirdCourse.courseModes || [t("home.defaultCourseMode")]
                      ).map((modeLabel) => (
                        <span
                          key={modeLabel}
                          className="inline-flex items-center gap-1.5 rounded-xl bg-[#E3F2FD] dark:bg-[#162C54] border border-[#90CAF9]/80 dark:border-[#244785] px-3 py-1.5 text-[11px] font-extrabold text-[#0D47A1] dark:text-[#90CAF9]"
                        >
                          <Users className="w-3.5 h-3.5 text-[#2196F3]" />
                          <span>{modeLabel}</span>
                        </span>
                      ))}
                    </div>

                    {thirdCourse.specialProvision && (
                      <div className="rounded-xl bg-[#E3F2FD]/70 dark:bg-[#162C54] border border-[#90CAF9]/70 dark:border-[#244785] px-3.5 py-2.5 text-[11px] font-bold text-[#0D47A1] dark:text-[#90CAF9] flex items-center gap-2">
                        <UserCheck className="w-4 h-4 text-[#2196F3] shrink-0" />
                        <span>{thirdCourse.specialProvision}</span>
                      </div>
                    )}

                    <div className="space-y-2 pt-1">
                      {(thirdCourse.features || [])
                        .slice(0, 2)
                        .map((feat, idx) => (
                          <div
                            key={idx}
                            className="flex items-start gap-2 text-xs text-slate-600 dark:text-slate-300"
                          >
                            <CheckCircle2 className="w-4 h-4 text-[#2196F3] shrink-0 mt-0.5" />
                            <span className="line-clamp-1 font-medium">
                              {feat}
                            </span>
                          </div>
                        ))}
                    </div>
                  </div>
                </div>

                <div className="px-6 sm:px-7 py-4 bg-gradient-to-r from-[#F4F9FF] to-[#E3F2FD]/70 dark:from-[#13264A] dark:to-[#162C54] border-t border-[#90CAF9]/60 dark:border-[#1E3A6D] flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <span className="text-[10px] font-semibold text-slate-500 dark:text-slate-400 block">
                      {t("home.hourlyFeeLabel")}
                    </span>
                    <span className="text-lg sm:text-xl font-extrabold text-[#0D47A1] dark:text-white">
                      {getHourlyDisplay(thirdCourse, t("home.negotiableFee"))}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <Link
                      href={`/courses/${thirdCourse.slug || thirdCourse._id}`}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-[#90CAF9] dark:border-[#244785] bg-white dark:bg-[#0F1F3D] px-3.5 py-2.5 text-xs font-bold text-[#0D47A1] dark:text-[#90CAF9] transition-all duration-200 hover:bg-[#E3F2FD] dark:hover:bg-[#1A3566] hover:border-[#2196F3]"
                    >
                      <BookOpen className="w-3.5 h-3.5 text-[#2196F3]" />
                      <span>{t("home.detailsBtn")}</span>
                    </Link>
                    <button
                      type="button"
                      onClick={() => setSelectedCourseForApply(thirdCourse)}
                      className="group/btn inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#0D47A1] to-[#2196F3] px-4 py-2.5 text-xs font-bold text-white shadow-sm transition-all duration-200 hover:shadow-md hover:shadow-[#2196F3]/30 cursor-pointer"
                    >
                      <UserPlus className="w-3.5 h-3.5" />
                      <span>{t("home.applyCourseBtn")}</span>
                      <ChevronRight className="w-3.5 h-3.5 rtl:rotate-180 transition-transform duration-200 group-hover/btn:translate-x-0.5 rtl:group-hover/btn:-translate-x-0.5" />
                    </button>
                  </div>
                </div>
              </article>
            )}

            {/* Additional published courses from MongoDB */}
            {extraCourses.map((course, idx) => (
              <article
                key={course._id}
                className="lg:col-span-6 group rounded-3xl bg-white dark:bg-[#0F1F3D] border border-[#90CAF9]/70 dark:border-[#1E3A6D] overflow-hidden shadow-[0_18px_40px_-15px_rgba(13,71,161,0.14)] dark:shadow-black/30 hover:border-[#2196F3] dark:hover:border-[#42A5F5] hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between"
              >
                <div>
                  {course.image && (
                    <div className="relative h-44 w-full overflow-hidden bg-[#E3F2FD] dark:bg-[#13264A]">
                      <img
                        src={course.image}
                        alt={getCourseTitle(course)}
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                      <span className="absolute top-3 end-3 rounded-lg bg-[#0D47A1]/90 px-2.5 py-0.5 text-[11px] font-extrabold text-white">
                        {t("home.courseNumber", { num: padNum(idx + 4) })}
                      </span>
                    </div>
                  )}
                  <div className="p-6 space-y-3">
                    <span className="inline-block rounded-full bg-[#E3F2FD] dark:bg-[#162C54] px-3 py-1 text-[11px] font-bold text-[#0D47A1] dark:text-[#90CAF9]">
                      {course.badge || course.department}
                    </span>
                    <h3 className="text-xl font-extrabold text-[#0D47A1] dark:text-white group-hover:text-[#2196F3] dark:group-hover:text-[#64B5F6] transition-colors">
                      {getCourseTitle(course)}
                    </h3>
                    <p className="text-xs text-slate-600 dark:text-slate-300 line-clamp-2 leading-relaxed">
                      {course.shortDesc}
                    </p>
                    {Array.isArray(course.courseModes) &&
                      course.courseModes.length > 0 && (
                        <div className="flex flex-wrap gap-1.5 pt-1">
                          {course.courseModes.map((modeLabel) => (
                            <span
                              key={modeLabel}
                              className="inline-flex items-center gap-1 rounded-full bg-[#E3F2FD] dark:bg-[#162C54] border border-[#90CAF9]/70 dark:border-[#244785] px-2.5 py-0.5 text-[10px] font-extrabold text-[#0D47A1] dark:text-[#90CAF9]"
                            >
                              <Users className="w-3 h-3 text-[#2196F3]" />
                              <span>{modeLabel}</span>
                            </span>
                          ))}
                        </div>
                      )}
                  </div>
                </div>
                <div className="px-6 py-4 bg-[#F4F9FF] dark:bg-[#13264A] border-t border-[#90CAF9]/50 dark:border-[#1E3A6D] flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <span className="text-[10px] font-semibold text-slate-500 dark:text-slate-400 block">
                      {t("home.hourlyFeeLabel")}
                    </span>
                    <span className="text-lg font-extrabold text-[#0D47A1] dark:text-white">
                      {getHourlyDisplay(course, t("home.negotiableFee"))}
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <Link
                      href={`/courses/${course.slug || course._id}`}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-[#90CAF9] dark:border-[#244785] bg-white dark:bg-[#0F1F3D] px-3.5 py-2 text-xs font-bold text-[#0D47A1] dark:text-[#90CAF9] hover:bg-[#E3F2FD] dark:hover:bg-[#1A3566] hover:border-[#2196F3] transition"
                    >
                      <BookOpen className="w-3.5 h-3.5 text-[#2196F3]" />
                      <span>{t("home.detailsBtn")}</span>
                    </Link>
                    <button
                      type="button"
                      onClick={() => setSelectedCourseForApply(course)}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#0D47A1] to-[#2196F3] px-4 py-2 text-xs font-bold text-white shadow-sm hover:shadow-md transition cursor-pointer"
                    >
                      <UserPlus className="w-3.5 h-3.5" />
                      <span>{t("home.applyCourseBtn")}</span>
                      <ChevronRight className="w-3.5 h-3.5 rtl:rotate-180" />
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>

      {/* Direct Admission Form Modal */}
      <CourseApplyModal
        course={selectedCourseForApply}
        isOpen={Boolean(selectedCourseForApply)}
        onClose={() => setSelectedCourseForApply(null)}
      />
    </section>
  );
}
