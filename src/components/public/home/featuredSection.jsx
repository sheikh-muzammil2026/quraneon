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
import {
  getCourseDepartmentLabel,
  getCourseModeLabel,
  getLocalizedList,
  getLocalizedText,
} from "@/lib/localized-content";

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
  const getCourseTitle = (c) => getLocalizedText(c, "title", lang, "");
  const getCourseBadge = (c) => getLocalizedText(c, "badge", lang, "");
  const getCourseShortDesc = (c) => getLocalizedText(c, "shortDesc", lang, "");
  const getCourseDuration = (c) => getLocalizedText(c, "duration", lang, "");
  const getCourseClassDuration = (c) => getLocalizedText(c, "classDuration", lang, "");
  const getCourseSpecialProvision = (c) =>
    getLocalizedText(c, "specialProvision", lang, "");
  const getCourseFeatures = (c) => getLocalizedList(c, "features", lang, []);
  const getCourseDept = (c) => getCourseDepartmentLabel(c?.department, lang);
  const getModeLabel = (m) => getCourseModeLabel(m, t);

  const handleRetry = () => {
    setRetrying(true);
    router.refresh();
    setTimeout(() => setRetrying(false), 900);
  };

  return (
    <section className="relative overflow-hidden py-16 sm:py-24 bg-[#F4F8FD] dark:bg-[#081226] text-slate-900 dark:text-white transition-colors duration-500">
      {/* Custom Keyframes Synced with HeroSection */}
      <style jsx>{`
        @keyframes shimmerSweep {
          0% {
            transform: translateX(-150%) skewX(-20deg);
          }
          55%, 100% {
            transform: translateX(260%) skewX(-20deg);
          }
        }
        @keyframes circuitTrace {
          0% {
            stroke-dashoffset: 180;
          }
          100% {
            stroke-dashoffset: 0;
          }
        }
        @keyframes glowFloat {
          0%, 100% {
            transform: translateY(0px) scale(1);
            opacity: 0.45;
          }
          50% {
            transform: translateY(-10px) scale(1.06);
            opacity: 0.75;
          }
        }
        .anim-shimmer {
          animation: shimmerSweep 3.8s ease-in-out infinite;
        }
        .anim-circuit {
          stroke-dasharray: 22 14;
          animation: circuitTrace 4s linear infinite;
        }
        .anim-glow-float {
          animation: glowFloat 7s ease-in-out infinite;
        }
      `}</style>

      {/* Top Subtle Digital Lattice & Ambient Glows Matching Hero Transition */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.06] dark:opacity-15 bg-lattice"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 end-10 h-96 w-96 rounded-full bg-[#2196F3]/20 dark:bg-[#2196F3]/15 blur-[110px] anim-glow-float"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-16 -start-24 h-80 w-80 rounded-full bg-[#0D47A1]/15 dark:bg-[#64B5F6]/10 blur-[100px]"
      />

      {/* Decorative Animated Circuit Connector Line at Top */}
      <svg
        aria-hidden="true"
        viewBox="0 0 1200 40"
        className="pointer-events-none w-full h-8 opacity-40 dark:opacity-50 mb-4"
        fill="none"
        preserveAspectRatio="none"
      >
        <path
          d="M0 20 H420 L445 6 H755 L780 20 H1200"
          stroke="#2196F3"
          strokeWidth="1.5"
          className="anim-circuit"
        />
        <circle cx="445" cy="6" r="3" fill="#2196F3" />
        <circle cx="755" cy="6" r="3" fill="#2196F3" />
      </svg>

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Holographic Editorial Section Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-8 mb-12 border-b border-[#90CAF9]/60 dark:border-[#1E3A6D]">
          <div className="space-y-3 max-w-2xl">
            <div className="inline-flex items-center gap-2 rounded-full bg-white/90 dark:bg-[#0F1F3D]/90 backdrop-blur-md border border-[#90CAF9] dark:border-[#2196F3]/50 px-4 py-1.5 text-xs font-extrabold tracking-wider uppercase text-[#0D47A1] dark:text-[#90CAF9] shadow-sm">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#2196F3] opacity-75" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-[#2196F3]" />
              </span>
              <Sparkles className="w-3.5 h-3.5 text-[#2196F3] dark:text-[#64B5F6]" />
              <span>{t("home.coursesBadge")}</span>
            </div>

            <h2 className="text-3xl sm:text-4xl lg:text-[42px] font-black text-[#072B66] dark:text-white tracking-tight leading-[1.12]">
              {t("home.featuredCoursesStart")}{" "}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#0D47A1] via-[#1976D2] to-[#2196F3] dark:from-[#64B5F6] dark:via-[#90CAF9] dark:to-white">
                {t("home.featuredCoursesHighlight")}
              </span>
            </h2>

            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              {t("home.featuredSubtitle")}
            </p>
          </div>

          <Link
            href="/courses"
            className="group relative overflow-hidden self-start lg:self-auto inline-flex items-center gap-2.5 rounded-full bg-gradient-to-r from-[#072B66] via-[#0D47A1] to-[#2196F3] px-6 py-3.5 text-xs sm:text-sm font-extrabold text-white shadow-[0_12px_30px_-6px_rgba(13,71,161,0.4)] transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_18px_36px_-6px_rgba(33,150,243,0.5)]"
          >
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 w-14 bg-gradient-to-r from-transparent via-white/30 to-transparent anim-shimmer"
            />
            <BookOpen className="w-4 h-4 text-[#90CAF9]" />
            <span>{t("home.allCoursesDetails")}</span>
            <ArrowUpRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </Link>
        </div>

        {/* HOLOGRAPHIC ASYMMETRIC BENTO SHOWCASE (100% LIVE MONGODB COURSES) */}
        {courses.length === 0 ? (
          <div className="rounded-3xl bg-white/90 dark:bg-[#0F1F3D]/90 backdrop-blur-xl border-2 border-dashed border-[#90CAF9] dark:border-[#2196F3]/50 p-10 sm:p-14 text-center max-w-xl mx-auto space-y-3.5 shadow-[0_20px_50px_-15px_rgba(13,71,161,0.18)]">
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
                className="inline-flex items-center gap-2 rounded-full border border-[#90CAF9] dark:border-[#244785] bg-[#F4F9FF] dark:bg-[#162C54] hover:bg-[#E3F2FD] dark:hover:bg-[#1E3A6D] px-6 py-2.5 text-xs font-extrabold text-[#0D47A1] dark:text-[#90CAF9] transition cursor-pointer disabled:opacity-60"
              >
                <RefreshCw
                  className={`w-3.5 h-3.5 text-[#2196F3] dark:text-[#64B5F6] ${retrying ? "animate-spin" : ""
                    }`}
                />
                <span>{t("home.tryAgain")}</span>
              </button>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            {/* CARD 1: FLAGSHIP PORTAL SPLIT SHOWCASE */}
            {featuredCourse && (
              <article
                key={featuredCourse._id}
                className="lg:col-span-12 group relative rounded-[30px] bg-white/95 dark:bg-[#0F1F3D]/95 backdrop-blur-xl border-2 border-[#90CAF9]/80 dark:border-[#1E3A6D] overflow-hidden shadow-[0_22px_55px_-15px_rgba(13,71,161,0.18)] dark:shadow-[0_24px_60px_-15px_rgba(0,0,0,0.65)] transition-all duration-300 hover:border-[#2196F3] dark:hover:border-[#42A5F5] hover:shadow-[0_28px_65px_-15px_rgba(33,150,243,0.28)]"
              >
                {/* Top Holographic Accent Bar */}
                <div
                  aria-hidden="true"
                  className="h-1.5 w-full bg-gradient-to-r from-[#072B66] via-[#2196F3] to-[#90CAF9]"
                />

                <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
                  <div className="lg:col-span-5 relative min-h-[250px] sm:min-h-[300px] overflow-hidden bg-[#072B66]">
                    <img
                      src={featuredCourse.image}
                      alt={getCourseTitle(featuredCourse)}
                      className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                    <div
                      aria-hidden="true"
                      className="absolute inset-0 bg-gradient-to-tr from-[#062254]/85 via-[#072B66]/25 to-transparent"
                    />

                    {/* Portal Top Status Bar */}
                    <div className="absolute top-4 inset-x-4 flex items-center justify-between gap-2">
                      <div className="inline-flex items-center gap-1.5 rounded-full bg-white/95 dark:bg-[#081226]/90 backdrop-blur-md px-3.5 py-1 text-[11px] font-extrabold text-[#0D47A1] dark:text-[#90CAF9] shadow-md border border-[#90CAF9]/50">
                        <Award className="w-3.5 h-3.5 text-[#2196F3]" />
                        <span>{getCourseBadge(featuredCourse)}</span>
                      </div>

                      <span className="rounded-full bg-[#072B66]/90 backdrop-blur-md border border-[#90CAF9]/40 px-3 py-1 text-xs font-black text-[#E3F2FD]">
                        {t("home.courseNumber", { num: padNum(1) })}
                      </span>
                    </div>

                    <div className="absolute bottom-4 start-4">
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-[#0D47A1] to-[#2196F3] px-3.5 py-1 text-[11px] font-extrabold tracking-wide text-white uppercase shadow-md">
                        <span className="h-1.5 w-1.5 rounded-full bg-white animate-pulse" />
                        {getCourseDept(featuredCourse)}
                      </span>
                    </div>
                  </div>

                  <div className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-between gap-6">
                    <div className="space-y-4">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F4F8FD] dark:bg-[#13264A] border border-[#90CAF9]/70 dark:border-[#244785] px-3.5 py-1 text-xs font-bold text-[#0D47A1] dark:text-[#90CAF9]">
                          <Clock className="w-3.5 h-3.5 text-[#2196F3]" />
                          <span>
                            {getCourseClassDuration(featuredCourse)} {t("home.perClass")}
                          </span>
                        </span>
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F4F8FD] dark:bg-[#13264A] border border-[#90CAF9]/70 dark:border-[#244785] px-3.5 py-1 text-xs font-bold text-[#0D47A1] dark:text-[#90CAF9]">
                          <Calendar className="w-3.5 h-3.5 text-[#2196F3]" />
                          <span>{getCourseDuration(featuredCourse)}</span>
                        </span>
                        {(
                          featuredCourse.courseModes || [
                            t("home.defaultCourseMode"),
                          ]
                        ).map((modeLabel) => (
                          <span
                            key={modeLabel}
                            className="inline-flex items-center gap-1.5 rounded-full bg-[#E3F2FD] dark:bg-[#162C54] border border-[#90CAF9] dark:border-[#2196F3]/40 px-3.5 py-1 text-xs font-extrabold text-[#0D47A1] dark:text-[#90CAF9]"
                          >
                            <Users className="w-3.5 h-3.5 text-[#2196F3]" />
                            <span>{getModeLabel(modeLabel)}</span>
                          </span>
                        ))}
                      </div>

                      <div>
                        <h3 className="text-xl sm:text-2xl lg:text-[26px] font-black text-[#072B66] dark:text-white leading-snug group-hover:text-[#2196F3] dark:group-hover:text-[#64B5F6] transition-colors">
                          {getCourseTitle(featuredCourse)}
                        </h3>
                        <p className="mt-2 text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                          {getCourseShortDesc(featuredCourse)}
                        </p>
                      </div>

                      {getCourseSpecialProvision(featuredCourse) && (
                        <div className="rounded-2xl bg-gradient-to-r from-[#E3F2FD] to-[#F4F8FD] dark:from-[#162C54] dark:to-[#13264A] border border-[#90CAF9]/80 dark:border-[#244785] px-4 py-3 text-xs font-bold text-[#0D47A1] dark:text-[#90CAF9] flex items-center gap-2.5">
                          <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#0D47A1] to-[#2196F3] text-white shadow-xs">
                            <UserCheck className="w-4 h-4" />
                          </div>
                          <span>{getCourseSpecialProvision(featuredCourse)}</span>
                        </div>
                      )}

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                        {getCourseFeatures(featuredCourse)
                          .slice(0, 4)
                          .map((feat, idx) => (
                            <div
                              key={idx}
                              className="flex items-start gap-2 text-xs text-slate-700 dark:text-slate-200 bg-[#F4F8FD] dark:bg-[#13264A]/90 rounded-xl px-3.5 py-2.5 border border-[#90CAF9]/40 dark:border-[#1E3A6D]"
                            >
                              <CheckCircle2 className="w-4 h-4 text-[#2196F3] dark:text-[#64B5F6] shrink-0 mt-0.5" />
                              <span className="line-clamp-1 font-semibold">
                                {feat}
                              </span>
                            </div>
                          ))}
                      </div>
                    </div>

                    <div className="pt-4 border-t border-[#90CAF9]/50 dark:border-[#1E3A6D] flex flex-wrap items-center justify-between gap-4">
                      <div>
                        <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-[#90CAF9]/80 block">
                          {t("home.hourlyFeeLabel")}
                        </span>
                        <span className="text-xl sm:text-2xl font-black text-[#0D47A1] dark:text-white">
                          {getHourlyDisplay(
                            featuredCourse,
                            t("home.negotiableFee")
                          )}
                        </span>
                      </div>

                      <div className="flex flex-wrap items-center gap-3">
                        <Link
                          href={`/courses/${featuredCourse.slug || featuredCourse._id}`}
                          className="inline-flex items-center gap-1.5 rounded-full border border-[#90CAF9] dark:border-[#244785] bg-white dark:bg-[#13264A] px-5 py-3 text-xs sm:text-sm font-extrabold text-[#0D47A1] dark:text-[#90CAF9] transition-all duration-200 hover:bg-[#E3F2FD] dark:hover:bg-[#1A3566] hover:border-[#2196F3]"
                        >
                          <BookOpen className="w-4 h-4 text-[#2196F3]" />
                          <span>{t("home.detailsBtn")}</span>
                        </Link>
                        <button
                          type="button"
                          onClick={() =>
                            setSelectedCourseForApply(featuredCourse)
                          }
                          className="group/btn relative overflow-hidden inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#072B66] via-[#0D47A1] to-[#2196F3] px-6 py-3 text-xs sm:text-sm font-extrabold text-white shadow-[0_10px_25px_-5px_rgba(13,71,161,0.45)] transition-all duration-300 hover:shadow-[0_14px_30px_-5px_rgba(33,150,243,0.55)] hover:-translate-y-0.5 cursor-pointer"
                        >
                          <span
                            aria-hidden="true"
                            className="pointer-events-none absolute inset-y-0 w-14 bg-gradient-to-r from-transparent via-white/35 to-transparent anim-shimmer"
                          />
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

            {/* CARD 2: DEEP COBALT HOLOGRAPHIC CARD (Matches Hero Dark-Blue Stage) */}
            {secondCourse && (
              <article
                key={secondCourse._id}
                className="lg:col-span-6 group relative rounded-[30px] bg-gradient-to-br from-[#062254] via-[#0D47A1] to-[#1565C0] dark:from-[#06132E] dark:via-[#0B2352] dark:to-[#103478] text-white overflow-hidden shadow-[0_24px_60px_-15px_rgba(7,43,102,0.4)] border-2 border-[#2196F3]/50 dark:border-[#2196F3]/40 transition-all duration-300 hover:-translate-y-1.5 hover:shadow-[0_28px_70px_-15px_rgba(33,150,243,0.45)] flex flex-col justify-between"
              >
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 opacity-20 bg-lattice"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -bottom-20 -end-20 h-64 w-64 rounded-full bg-[#2196F3]/40 blur-3xl"
                />

                <div className="relative p-6 sm:p-7 space-y-5">
                  <div className="relative h-52 w-full rounded-2xl overflow-hidden border border-[#90CAF9]/40 shadow-lg">
                    <img
                      src={secondCourse.image}
                      alt={getCourseTitle(secondCourse)}
                      className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                    <div
                      aria-hidden="true"
                      className="absolute inset-0 bg-gradient-to-t from-[#062254]/90 via-transparent to-transparent"
                    />
                    <div className="absolute top-3 start-3 inline-flex items-center gap-1.5 rounded-full bg-[#072B66]/90 backdrop-blur-md border border-[#90CAF9]/40 px-3 py-1 text-[11px] font-extrabold text-[#E3F2FD]">
                      <Layers className="w-3 h-3 text-[#90CAF9]" />
                      <span>{getCourseBadge(secondCourse)}</span>
                    </div>
                    <div className="absolute top-3 end-3 rounded-full bg-white/95 px-3 py-0.5 text-[11px] font-black text-[#0D47A1]">
                      {padNum(2)}
                    </div>
                    <span className="absolute bottom-3 start-3 rounded-full bg-[#2196F3] px-3 py-0.5 text-[10px] font-extrabold tracking-wide text-white uppercase shadow-sm">
                      {getCourseDept(secondCourse)}
                    </span>
                  </div>

                  <div>
                    <h3 className="text-xl sm:text-2xl font-black text-white leading-snug group-hover:text-[#90CAF9] transition-colors">
                      {getCourseTitle(secondCourse)}
                    </h3>
                    <p className="mt-2 text-xs sm:text-[13px] text-[#E3F2FD]/85 line-clamp-2 leading-relaxed">
                      {getCourseShortDesc(secondCourse)}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 backdrop-blur-md border border-white/20 px-3 py-1 text-[11px] font-bold text-white">
                      <Clock className="w-3.5 h-3.5 text-[#90CAF9]" />
                      <span>
                        {getCourseClassDuration(secondCourse)} {t("home.perClass")}
                      </span>
                    </span>
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 backdrop-blur-md border border-white/20 px-3 py-1 text-[11px] font-bold text-white">
                      <Calendar className="w-3.5 h-3.5 text-[#90CAF9]" />
                      <span>{getCourseDuration(secondCourse)}</span>
                    </span>
                    {(
                      secondCourse.courseModes || [t("home.defaultCourseMode")]
                    ).map((modeLabel) => (
                      <span
                        key={modeLabel}
                        className="inline-flex items-center gap-1.5 rounded-full bg-[#2196F3]/35 border border-[#90CAF9]/45 px-3 py-1 text-[11px] font-extrabold text-white"
                      >
                        <Users className="w-3.5 h-3.5 text-[#90CAF9]" />
                        <span>{getModeLabel(modeLabel)}</span>
                      </span>
                    ))}
                  </div>

                  {getCourseSpecialProvision(secondCourse) && (
                    <div className="rounded-2xl bg-white/10 backdrop-blur-sm border border-white/20 px-3.5 py-2.5 text-[11px] font-semibold text-[#E3F2FD] flex items-center gap-2">
                      <UserCheck className="w-4 h-4 text-[#90CAF9] shrink-0" />
                      <span>{getCourseSpecialProvision(secondCourse)}</span>
                    </div>
                  )}

                  <div className="space-y-2 pt-1">
                    {getCourseFeatures(secondCourse)
                      .slice(0, 2)
                      .map((feat, idx) => (
                        <div
                          key={idx}
                          className="flex items-start gap-2 text-xs text-[#E3F2FD]/95"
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
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[#90CAF9] block">
                      {t("home.hourlyFeeLabel")}
                    </span>
                    <span className="text-lg sm:text-xl font-black text-white">
                      {getHourlyDisplay(secondCourse, t("home.negotiableFee"))}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <Link
                      href={`/courses/${secondCourse.slug || secondCourse._id}`}
                      className="inline-flex items-center gap-1.5 rounded-full border border-white/35 bg-white/10 hover:bg-white/20 px-4 py-2.5 text-xs font-bold text-white transition-all duration-200"
                    >
                      <BookOpen className="w-3.5 h-3.5 text-[#90CAF9]" />
                      <span>{t("home.detailsBtn")}</span>
                    </Link>
                    <button
                      type="button"
                      onClick={() => setSelectedCourseForApply(secondCourse)}
                      className="group/btn relative overflow-hidden inline-flex items-center gap-1.5 rounded-full bg-white dark:bg-[#2196F3] px-4 py-2.5 text-xs font-extrabold text-[#0D47A1] dark:text-white shadow-md transition-all duration-200 hover:bg-[#E3F2FD] dark:hover:bg-[#1976D2] cursor-pointer"
                    >
                      <UserPlus className="w-3.5 h-3.5 text-[#2196F3] dark:text-white" />
                      <span>{t("home.applyCourseBtn")}</span>
                      <ChevronRight className="w-3.5 h-3.5 rtl:rotate-180 transition-transform duration-200 group-hover/btn:translate-x-0.5 rtl:group-hover/btn:-translate-x-0.5" />
                    </button>
                  </div>
                </div>
              </article>
            )}

            {/* CARD 3: CRYSTAL GLASS AZURE PORTAL CARD */}
            {thirdCourse && (
              <article
                key={thirdCourse._id}
                className="lg:col-span-6 group relative rounded-[30px] bg-white/95 dark:bg-[#0F1F3D]/95 backdrop-blur-xl border-2 border-[#90CAF9]/80 dark:border-[#1E3A6D] overflow-hidden shadow-[0_20px_50px_-15px_rgba(13,71,161,0.16)] dark:shadow-black/50 transition-all duration-300 hover:border-[#2196F3] dark:hover:border-[#42A5F5] hover:shadow-[0_26px_60px_-15px_rgba(33,150,243,0.26)] hover:-translate-y-1.5 flex flex-col justify-between"
              >
                <div className="bg-gradient-to-b from-[#E3F2FD]/85 to-white dark:from-[#162C54] dark:to-[#0F1F3D] p-6 sm:p-7 pb-4 space-y-4">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-[#0D47A1] to-[#2196F3] px-3.5 py-1 text-[11px] font-extrabold text-white shadow-xs">
                      <Sparkles className="w-3 h-3 text-[#90CAF9]" />
                      <span>{getCourseBadge(thirdCourse)}</span>
                    </span>
                    <span className="text-xs font-black text-[#0D47A1] dark:text-[#90CAF9] bg-white dark:bg-[#081226] border border-[#90CAF9] dark:border-[#244785] px-3 py-0.5 rounded-full">
                      {t("home.courseNumber", { num: padNum(3) })}
                    </span>
                  </div>

                  <div className="relative h-52 w-full rounded-2xl overflow-hidden border border-[#90CAF9]/60 dark:border-[#244785] shadow-sm bg-[#E3F2FD] dark:bg-[#13264A]">
                    <img
                      src={thirdCourse.image}
                      alt={getCourseTitle(thirdCourse)}
                      className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                    <div className="absolute bottom-3 start-3">
                      <span className="inline-block rounded-full bg-white/95 dark:bg-[#081226]/90 backdrop-blur-md border border-[#90CAF9]/50 px-3 py-1 text-[10px] font-extrabold text-[#0D47A1] dark:text-[#90CAF9] uppercase shadow-xs">
                        {getCourseDept(thirdCourse)}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="px-6 sm:px-7 pb-6 flex-1 flex flex-col justify-between space-y-4">
                  <div className="space-y-3.5">
                    <div>
                      <h3 className="text-xl sm:text-2xl font-black text-[#072B66] dark:text-white leading-snug group-hover:text-[#2196F3] dark:group-hover:text-[#64B5F6] transition-colors">
                        {getCourseTitle(thirdCourse)}
                      </h3>
                      <p className="mt-2 text-xs sm:text-[13px] text-slate-600 dark:text-slate-300 line-clamp-2 leading-relaxed">
                        {getCourseShortDesc(thirdCourse)}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F4F8FD] dark:bg-[#13264A] border border-[#90CAF9]/70 dark:border-[#244785] px-3 py-1 text-[11px] font-bold text-[#0D47A1] dark:text-[#90CAF9]">
                        <Clock className="w-3.5 h-3.5 text-[#2196F3]" />
                        <span>
                          {getCourseClassDuration(thirdCourse)} {t("home.perClass")}
                        </span>
                      </span>
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F4F8FD] dark:bg-[#13264A] border border-[#90CAF9]/70 dark:border-[#244785] px-3 py-1 text-[11px] font-bold text-[#0D47A1] dark:text-[#90CAF9]">
                        <Calendar className="w-3.5 h-3.5 text-[#2196F3]" />
                        <span>{getCourseDuration(thirdCourse)}</span>
                      </span>
                      {(
                        thirdCourse.courseModes || [t("home.defaultCourseMode")]
                      ).map((modeLabel) => (
                        <span
                          key={modeLabel}
                          className="inline-flex items-center gap-1.5 rounded-full bg-[#E3F2FD] dark:bg-[#162C54] border border-[#90CAF9] dark:border-[#2196F3]/40 px-3 py-1 text-[11px] font-extrabold text-[#0D47A1] dark:text-[#90CAF9]"
                        >
                          <Users className="w-3.5 h-3.5 text-[#2196F3]" />
                          <span>{getModeLabel(modeLabel)}</span>
                        </span>
                      ))}
                    </div>

                    {getCourseSpecialProvision(thirdCourse) && (
                      <div className="rounded-2xl bg-[#E3F2FD]/75 dark:bg-[#162C54] border border-[#90CAF9]/70 dark:border-[#244785] px-3.5 py-2.5 text-[11px] font-bold text-[#0D47A1] dark:text-[#90CAF9] flex items-center gap-2">
                        <UserCheck className="w-4 h-4 text-[#2196F3] shrink-0" />
                        <span>{getCourseSpecialProvision(thirdCourse)}</span>
                      </div>
                    )}

                    <div className="space-y-2 pt-1">
                      {getCourseFeatures(thirdCourse)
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

                <div className="px-6 sm:px-7 py-4 bg-gradient-to-r from-[#F4F8FD] to-[#E3F2FD]/80 dark:from-[#13264A] dark:to-[#162C54] border-t border-[#90CAF9]/60 dark:border-[#1E3A6D] flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-[#90CAF9]/80 block">
                      {t("home.hourlyFeeLabel")}
                    </span>
                    <span className="text-lg sm:text-xl font-black text-[#0D47A1] dark:text-white">
                      {getHourlyDisplay(thirdCourse, t("home.negotiableFee"))}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <Link
                      href={`/courses/${thirdCourse.slug || thirdCourse._id}`}
                      className="inline-flex items-center gap-1.5 rounded-full border border-[#90CAF9] dark:border-[#244785] bg-white dark:bg-[#081226] px-4 py-2.5 text-xs font-extrabold text-[#0D47A1] dark:text-[#90CAF9] transition-all duration-200 hover:bg-[#E3F2FD] dark:hover:bg-[#1A3566] hover:border-[#2196F3]"
                    >
                      <BookOpen className="w-3.5 h-3.5 text-[#2196F3]" />
                      <span>{t("home.detailsBtn")}</span>
                    </Link>
                    <button
                      type="button"
                      onClick={() => setSelectedCourseForApply(thirdCourse)}
                      className="group/btn relative overflow-hidden inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-[#072B66] via-[#0D47A1] to-[#2196F3] px-4 py-2.5 text-xs font-extrabold text-white shadow-sm transition-all duration-200 hover:shadow-md hover:shadow-[#2196F3]/30 cursor-pointer"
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
                className="lg:col-span-6 group rounded-[30px] bg-white/95 dark:bg-[#0F1F3D]/95 backdrop-blur-xl border-2 border-[#90CAF9]/70 dark:border-[#1E3A6D] overflow-hidden shadow-[0_18px_45px_-15px_rgba(13,71,161,0.16)] dark:shadow-black/40 hover:border-[#2196F3] dark:hover:border-[#42A5F5] hover:-translate-y-1.5 transition-all duration-300 flex flex-col justify-between"
              >
                <div>
                  {course.image && (
                    <div className="relative h-48 w-full overflow-hidden bg-[#E3F2FD] dark:bg-[#13264A]">
                      <img
                        src={course.image}
                        alt={getCourseTitle(course)}
                        className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                      />
                      <span className="absolute top-3 end-3 rounded-full bg-[#072B66]/90 backdrop-blur-md border border-[#90CAF9]/40 px-3 py-0.5 text-[11px] font-black text-white">
                        {t("home.courseNumber", { num: padNum(idx + 4) })}
                      </span>
                    </div>
                  )}
                  <div className="p-6 space-y-3">
                    <span className="inline-block rounded-full bg-[#E3F2FD] dark:bg-[#162C54] border border-[#90CAF9]/60 dark:border-[#244785] px-3 py-1 text-[11px] font-extrabold text-[#0D47A1] dark:text-[#90CAF9]">
                      {getCourseBadge(course) || getCourseDept(course)}
                    </span>
                    <h3 className="text-xl font-black text-[#072B66] dark:text-white group-hover:text-[#2196F3] dark:group-hover:text-[#64B5F6] transition-colors">
                      {getCourseTitle(course)}
                    </h3>
                    <p className="text-xs text-slate-600 dark:text-slate-300 line-clamp-2 leading-relaxed">
                      {getCourseShortDesc(course)}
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
                              <span>{getModeLabel(modeLabel)}</span>
                            </span>
                          ))}
                        </div>
                      )}
                  </div>
                </div>
                <div className="px-6 py-4 bg-[#F4F8FD] dark:bg-[#13264A] border-t border-[#90CAF9]/50 dark:border-[#1E3A6D] flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-[#90CAF9]/80 block">
                      {t("home.hourlyFeeLabel")}
                    </span>
                    <span className="text-lg font-black text-[#0D47A1] dark:text-white">
                      {getHourlyDisplay(course, t("home.negotiableFee"))}
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <Link
                      href={`/courses/${course.slug || course._id}`}
                      className="inline-flex items-center gap-1.5 rounded-full border border-[#90CAF9] dark:border-[#244785] bg-white dark:bg-[#081226] px-4 py-2 text-xs font-extrabold text-[#0D47A1] dark:text-[#90CAF9] hover:bg-[#E3F2FD] dark:hover:bg-[#1A3566] hover:border-[#2196F3] transition"
                    >
                      <BookOpen className="w-3.5 h-3.5 text-[#2196F3]" />
                      <span>{t("home.detailsBtn")}</span>
                    </Link>
                    <button
                      type="button"
                      onClick={() => setSelectedCourseForApply(course)}
                      className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-[#072B66] via-[#0D47A1] to-[#2196F3] px-4 py-2 text-xs font-extrabold text-white shadow-sm hover:shadow-md transition cursor-pointer"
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