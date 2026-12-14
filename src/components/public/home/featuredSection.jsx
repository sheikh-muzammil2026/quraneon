"use client";
/* eslint-disable @next/next/no-img-element */

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ChevronRight,
  ChevronLeft,
  Clock,
  CheckCircle2,
  BookOpen,
  Calendar,
  Sparkles,
  ArrowUpRight,
  Award,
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
  const isRtl = lang === "ar";

  const [selectedCourseForApply, setSelectedCourseForApply] = useState(null);
  const [retrying, setRetrying] = useState(false);

  // Carousel States
  const [visibleCards, setVisibleCards] = useState(4);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  const courses = Array.isArray(propCourses)
    ? propCourses.filter((c) => c && c._id)
    : [];

  // Responsive visible cards: 1 on mobile, 3 on medium (md), 4 on large (lg)
  useEffect(() => {
    const updateVisibleCount = () => {
      const width = window.innerWidth;
      if (width >= 1024) {
        setVisibleCards(4);
      } else if (width >= 768) {
        setVisibleCards(3);
      } else {
        setVisibleCards(1);
      }
    };

    updateVisibleCount();
    window.addEventListener("resize", updateVisibleCount);
    return () => window.removeEventListener("resize", updateVisibleCount);
  }, []);

  const maxIndex = Math.max(0, courses.length - visibleCards);

  useEffect(() => {
    setCurrentIndex((prev) => Math.min(prev, maxIndex));
  }, [maxIndex]);

  const slideNext = useCallback(() => {
    if (maxIndex <= 0) return;
    setCurrentIndex((prev) => (prev >= maxIndex ? 0 : prev + 1));
  }, [maxIndex]);

  const slidePrev = useCallback(() => {
    if (maxIndex <= 0) return;
    setCurrentIndex((prev) => (prev <= 0 ? maxIndex : prev - 1));
  }, [maxIndex]);

  // Auto-play Left-to-Right Carousel Timer
  useEffect(() => {
    if (isPaused || maxIndex <= 0 || selectedCourseForApply) return;
    const interval = setInterval(() => {
      slideNext();
    }, 3600);
    return () => clearInterval(interval);
  }, [isPaused, maxIndex, selectedCourseForApply, slideNext]);

  if (isLoading) {
    return <CoursesLoadingSkeleton variant="home" />;
  }

  const padNum = (n) => formatNumber(n < 10 ? `0${n}` : `${n}`);
  const getCourseTitle = (c) => getLocalizedText(c, "title", lang, "");
  const getCourseBadge = (c) => getLocalizedText(c, "badge", lang, "");
  const getCourseDuration = (c) => getLocalizedText(c, "duration", lang, "");
  const getCourseClassDuration = (c) =>
    getLocalizedText(c, "classDuration", lang, "");
  const getCourseFeatures = (c) => getLocalizedList(c, "features", lang, []);
  const getCourseDept = (c) => getCourseDepartmentLabel(c?.department, lang);
  const getModeLabel = (m) => getCourseModeLabel(m, t);

  const handleRetry = () => {
    setRetrying(true);
    router.refresh();
    setTimeout(() => setRetrying(false), 900);
  };

  const stepPercent = 100 / visibleCards;
  const translateValue = isRtl
    ? currentIndex * stepPercent
    : -(maxIndex - currentIndex) * stepPercent;

  return (
    <section className="relative overflow-hidden py-14 sm:py-20 bg-[#F4F8FD] dark:bg-[#081226] text-slate-900 dark:text-white transition-colors duration-500">
      <style jsx>{`
        @keyframes shimmerSweep {
          0% {
            transform: translateX(-150%) skewX(-20deg);
          }
          55%,
          100% {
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
          0%,
          100% {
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

      {/* Subtle Lattice & Ambient Glows */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.06] dark:opacity-15 bg-lattice"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 end-10 h-80 w-80 rounded-full bg-[#2196F3]/20 dark:bg-[#2196F3]/15 blur-[100px] anim-glow-float"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-12 -start-24 h-72 w-72 rounded-full bg-[#0D47A1]/15 dark:bg-[#64B5F6]/10 blur-[90px]"
      />

      {/* Top Circuit Connector */}
      <svg
        aria-hidden="true"
        viewBox="0 0 1200 32"
        className="pointer-events-none w-full h-6 opacity-40 dark:opacity-50 mb-3"
        fill="none"
        preserveAspectRatio="none"
      >
        <path
          d="M0 16 H420 L445 5 H755 L780 16 H1200"
          stroke="#2196F3"
          strokeWidth="1.5"
          className="anim-circuit"
        />
        <circle cx="445" cy="5" r="2.5" fill="#2196F3" />
        <circle cx="755" cy="5" r="2.5" fill="#2196F3" />
      </svg>

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header + Carousel Controls */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5 pb-6 mb-8 border-b border-[#90CAF9]/60 dark:border-[#1E3A6D]">
          <div className="space-y-2.5 max-w-2xl">
            <div className="inline-flex items-center gap-2 rounded-full bg-white/90 dark:bg-[#0F1F3D]/90 backdrop-blur-md border border-[#90CAF9] dark:border-[#2196F3]/50 px-3.5 py-1 text-[11px] font-extrabold tracking-wider uppercase text-[#0D47A1] dark:text-[#90CAF9] shadow-xs">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#2196F3] opacity-75" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-[#2196F3]" />
              </span>

              <span>{t("home.coursesBadge")}</span>
            </div>

            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-black text-[#072B66] dark:text-white tracking-tight leading-tight">
              {t("home.featuredCoursesStart")}{" "}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#0D47A1] via-[#1976D2] to-[#2196F3] dark:from-[#64B5F6] dark:via-[#90CAF9] dark:to-white">
                {t("home.featuredCoursesHighlight")}
              </span>
            </h2>

            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              {t("home.featuredSubtitle")}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 self-start lg:self-auto">
            {maxIndex > 0 && (
              <div className="inline-flex items-center gap-1.5 rounded-full bg-white/90 dark:bg-[#0F1F3D] border border-[#90CAF9]/80 dark:border-[#244785] p-1 shadow-xs">
                <button
                  type="button"
                  onClick={slidePrev}
                  aria-label="Previous courses"
                  className="p-2 rounded-full text-[#0D47A1] dark:text-[#90CAF9] hover:bg-[#E3F2FD] dark:hover:bg-[#162C54] hover:text-[#2196F3] transition cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4 rtl:rotate-180" />
                </button>
                <span className="px-1.5 text-[11px] font-black text-[#0D47A1] dark:text-[#90CAF9] tabular-nums">
                  {padNum(currentIndex + 1)} / {padNum(maxIndex + 1)}
                </span>
                <button
                  type="button"
                  onClick={slideNext}
                  aria-label="Next courses"
                  className="p-2 rounded-full text-[#0D47A1] dark:text-[#90CAF9] hover:bg-[#E3F2FD] dark:hover:bg-[#162C54] hover:text-[#2196F3] transition cursor-pointer"
                >
                  <ChevronRight className="w-4 h-4 rtl:rotate-180" />
                </button>
              </div>
            )}

            <Link
              href="/courses"
              className="group relative overflow-hidden inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#072B66] via-[#0D47A1] to-[#2196F3] px-5 py-2.5 text-xs sm:text-sm font-extrabold text-white shadow-[0_10px_24px_-6px_rgba(13,71,161,0.4)] transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_14px_30px_-6px_rgba(33,150,243,0.5)]"
            >
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-0 w-12 bg-gradient-to-r from-transparent via-white/30 to-transparent anim-shimmer"
              />
              <BookOpen className="w-3.5 h-3.5 text-[#90CAF9]" />
              <span>{t("home.allCoursesDetails")}</span>
              <ArrowUpRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </Link>
          </div>
        </div>

        {/* COMPACT LEFT-TO-RIGHT COURSE CAROUSEL */}
        {courses.length === 0 ? (
          <div className="rounded-3xl bg-white/90 dark:bg-[#0F1F3D]/90 backdrop-blur-xl border-2 border-dashed border-[#90CAF9] dark:border-[#2196F3]/50 p-10 text-center max-w-xl mx-auto space-y-3 shadow-[0_20px_50px_-15px_rgba(13,71,161,0.18)]">
            <div className="w-12 h-12 mx-auto rounded-2xl bg-[#E3F2FD] dark:bg-[#162C54] border border-[#90CAF9]/80 dark:border-[#244785] flex items-center justify-center text-[#0D47A1] dark:text-[#90CAF9]">
              {fetchError ? (
                <AlertCircle className="w-6 h-6 text-rose-600 dark:text-rose-400" />
              ) : (
                <BookOpen className="w-6 h-6 text-[#2196F3] dark:text-[#64B5F6]" />
              )}
            </div>
            <h3 className="text-base sm:text-lg font-extrabold text-[#072B66] dark:text-white">
              {t("home.noCoursesTitle")}
            </h3>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              {fetchError ? t("home.noCoursesError") : t("home.noCoursesDesc")}
            </p>
            <div className="pt-1">
              <button
                type="button"
                onClick={handleRetry}
                disabled={retrying}
                className="inline-flex items-center gap-2 rounded-full border border-[#90CAF9] dark:border-[#244785] bg-[#F4F9FF] dark:bg-[#162C54] hover:bg-[#E3F2FD] dark:hover:bg-[#1E3A6D] px-5 py-2 text-xs font-extrabold text-[#0D47A1] dark:text-[#90CAF9] transition cursor-pointer disabled:opacity-60"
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
          <div
            onMouseEnter={() => setIsPaused(true)}
            onMouseLeave={() => setIsPaused(false)}
            className="relative"
          >
            <div className="overflow-hidden py-2 -mx-2.5">
              <div
                className="flex transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-transform"
                style={{
                  transform: `translate3d(${translateValue}%, 0, 0)`,
                }}
              >
                {courses.map((course, idx) => {
                  const isFeatured = idx === 0;
                  const topFeature = getCourseFeatures(course)[0];

                  return (
                    <div
                      key={course._id}
                      style={{ flex: `0 0 ${100 / visibleCards}%` }}
                      className="w-full md:w-1/3 lg:w-1/4 shrink-0 px-2.5"
                    >
                      <article
                        className={`group relative h-full rounded-2xl overflow-hidden transition-all duration-300 hover:-translate-y-1.5 flex flex-col justify-between ${isFeatured
                          ? "bg-gradient-to-b from-[#072B66] via-[#0D47A1] to-[#1256B8] dark:from-[#081A3E] dark:via-[#0D2B63] dark:to-[#133C8A] text-white border border-[#2196F3]/70 shadow-[0_14px_34px_-12px_rgba(13,71,161,0.45)] hover:shadow-[0_20px_42px_-12px_rgba(33,150,243,0.5)]"
                          : "bg-white/95 dark:bg-[#0F1F3D]/95 backdrop-blur-xl text-slate-900 dark:text-white border border-[#90CAF9]/75 dark:border-[#1E3A6D] shadow-[0_12px_30px_-12px_rgba(13,71,161,0.14)] dark:shadow-black/50 hover:border-[#2196F3] dark:hover:border-[#42A5F5] hover:shadow-[0_18px_38px_-12px_rgba(33,150,243,0.25)]"
                          }`}
                      >
                        {/* Top Holographic Accent Strip */}
                        <div
                          aria-hidden="true"
                          className={`h-1 w-full ${isFeatured
                            ? "bg-gradient-to-r from-[#90CAF9] via-white to-[#2196F3]"
                            : "bg-gradient-to-r from-[#072B66] via-[#2196F3] to-[#90CAF9]"
                            }`}
                        />

                        <div>
                          {/* Compact Thumbnail Header */}
                          <div className="relative h-36 w-full overflow-hidden bg-[#072B66]">
                            {course.image ? (
                              <img
                                src={course.image}
                                alt={getCourseTitle(course)}
                                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                              />
                            ) : (
                              <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-[#072B66] to-[#2196F3]">
                                <BookOpen className="w-9 h-9 text-white/70" />
                              </div>
                            )}

                            <div
                              aria-hidden="true"
                              className="absolute inset-0 bg-gradient-to-t from-[#062254]/85 via-[#062254]/20 to-transparent"
                            />

                            {/* Badge & Number Pill */}
                            <div className="absolute top-2.5 inset-x-2.5 flex items-center justify-between gap-1.5">
                              {getCourseBadge(course) ? (
                                <span className="inline-flex items-center gap-1 rounded-full bg-white/95 dark:bg-[#081226]/90 backdrop-blur-md px-2.5 py-0.5 text-[10px] font-extrabold text-[#0D47A1] dark:text-[#90CAF9] shadow-xs truncate max-w-[75%]">
                                  <Award className="w-3 h-3 text-[#2196F3] shrink-0" />
                                  <span className="truncate">
                                    {getCourseBadge(course)}
                                  </span>
                                </span>
                              ) : (
                                <span />
                              )}

                              <span className="rounded-full bg-[#072B66]/90 backdrop-blur-md border border-[#90CAF9]/40 px-2 py-0.5 text-[10px] font-black text-[#E3F2FD] shrink-0">
                                {padNum(idx + 1)}
                              </span>
                            </div>

                            {/* Department Tag on Bottom-Start of Image */}
                            <span className="absolute bottom-2.5 start-2.5 inline-flex items-center gap-1 rounded-full bg-[#2196F3]/95 backdrop-blur-xs px-2.5 py-0.5 text-[9.5px] font-extrabold tracking-wide text-white uppercase shadow-xs max-w-[88%] truncate">
                              <span className="h-1.5 w-1.5 rounded-full bg-white shrink-0" />
                              <span className="truncate">
                                {getCourseDept(course)}
                              </span>
                            </span>
                          </div>

                          {/* Compact Body Content (Short Description Removed) */}
                          <div className="p-4 space-y-2.5">
                            <h3
                              className={`text-sm sm:text-[15px] font-black leading-snug line-clamp-2 min-h-[2.6rem] transition-colors ${isFeatured
                                ? "text-white group-hover:text-[#90CAF9]"
                                : "text-[#072B66] dark:text-white group-hover:text-[#2196F3] dark:group-hover:text-[#64B5F6]"
                                }`}
                            >
                              {getCourseTitle(course)}
                            </h3>

                            {/* Micro Meta Pills (Duration + Class Time + Mode) */}
                            <div className="flex flex-wrap items-center gap-1.5">
                              {getCourseClassDuration(course) && (
                                <span
                                  className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold ${isFeatured
                                    ? "bg-white/12 text-white border border-white/20"
                                    : "bg-[#F4F8FD] dark:bg-[#13264A] text-[#0D47A1] dark:text-[#90CAF9] border border-[#90CAF9]/60 dark:border-[#244785]"
                                    }`}
                                >
                                  <Clock className="w-2.5 h-2.5 text-[#2196F3] dark:text-[#64B5F6] shrink-0" />
                                  <span>{getCourseClassDuration(course)}</span>
                                </span>
                              )}

                              {getCourseDuration(course) && (
                                <span
                                  className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold ${isFeatured
                                    ? "bg-white/12 text-white border border-white/20"
                                    : "bg-[#F4F8FD] dark:bg-[#13264A] text-[#0D47A1] dark:text-[#90CAF9] border border-[#90CAF9]/60 dark:border-[#244785]"
                                    }`}
                                >
                                  <Calendar className="w-2.5 h-2.5 text-[#2196F3] dark:text-[#64B5F6] shrink-0" />
                                  <span>{getCourseDuration(course)}</span>
                                </span>
                              )}

                              {(
                                course.courseModes || [
                                  t("home.defaultCourseMode"),
                                ]
                              )
                                .slice(0, 1)
                                .map((modeLabel) => (
                                  <span
                                    key={modeLabel}
                                    className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-extrabold ${isFeatured
                                      ? "bg-[#2196F3]/35 text-white border border-[#90CAF9]/40"
                                      : "bg-[#E3F2FD] dark:bg-[#162C54] text-[#0D47A1] dark:text-[#90CAF9] border border-[#90CAF9]/80 dark:border-[#2196F3]/40"
                                      }`}
                                  >
                                    <Users className="w-2.5 h-2.5 text-[#2196F3] dark:text-[#64B5F6] shrink-0" />
                                    <span className="truncate max-w-[95px]">
                                      {getModeLabel(modeLabel)}
                                    </span>
                                  </span>
                                ))}
                            </div>

                            {/* Single Highlight Feature Line */}
                            {topFeature && (
                              <div
                                className={`flex items-center gap-1.5 text-[11px] pt-0.5 ${isFeatured
                                  ? "text-[#E3F2FD]/95"
                                  : "text-slate-600 dark:text-slate-300"
                                  }`}
                              >
                                <CheckCircle2
                                  className={`w-3.5 h-3.5 shrink-0 ${isFeatured
                                    ? "text-[#90CAF9]"
                                    : "text-[#2196F3] dark:text-[#64B5F6]"
                                    }`}
                                />
                                <span className="truncate font-medium">
                                  {topFeature}
                                </span>
                              </div>
                            )}
                          </div>
                        </div>

                        {/* Responsive Card Footer: Hourly Fee + Full-Width Responsive Buttons */}
                        <div
                          className={`p-3.5 border-t flex flex-col gap-2.5 ${isFeatured
                            ? "bg-white/10 backdrop-blur-md border-white/15"
                            : "bg-[#F4F8FD]/90 dark:bg-[#13264A] border-[#90CAF9]/50 dark:border-[#1E3A6D]"
                            }`}
                        >
                          <div className="flex items-baseline justify-between gap-2">
                            <span
                              className={`text-[10px] font-bold uppercase tracking-wider shrink-0 ${isFeatured
                                ? "text-[#90CAF9]"
                                : "text-slate-500 dark:text-[#90CAF9]/80"
                                }`}
                            >
                              {t("home.hourlyFeeLabel")}
                            </span>
                            <span
                              className={`text-sm sm:text-[15px] font-black truncate ${isFeatured
                                ? "text-white"
                                : "text-[#0D47A1] dark:text-white"
                                }`}
                            >
                              {getHourlyDisplay(
                                course,
                                t("home.negotiableFee")
                              )}
                            </span>
                          </div>

                          <div className="grid grid-cols-2 gap-2">
                            <Link
                              href={`/courses/${course.slug || course._id}`}
                              title={t("home.detailsBtn")}
                              className={`inline-flex items-center justify-center gap-1 rounded-xl border px-2.5 py-2 text-[11px] font-extrabold text-center transition-all duration-200 ${isFeatured
                                ? "border-white/35 bg-white/10 text-white hover:bg-white/20"
                                : "border-[#90CAF9] dark:border-[#244785] bg-white dark:bg-[#081226] text-[#0D47A1] dark:text-[#90CAF9] hover:bg-[#E3F2FD] dark:hover:bg-[#1A3566] hover:border-[#2196F3]"
                                }`}
                            >
                              <BookOpen className="w-3 h-3 shrink-0" />
                              <span className="truncate">
                                {t("home.detailsBtn")}
                              </span>
                            </Link>

                            <button
                              type="button"
                              onClick={() => setSelectedCourseForApply(course)}
                              className={`inline-flex items-center justify-center gap-1 rounded-xl px-2.5 py-2 text-[11px] font-extrabold text-center shadow-xs transition-all duration-200 cursor-pointer ${isFeatured
                                ? "bg-white text-[#0D47A1] hover:bg-[#E3F2FD]"
                                : "bg-gradient-to-r from-[#072B66] via-[#0D47A1] to-[#2196F3] text-white hover:shadow-md hover:shadow-[#2196F3]/30"
                                }`}
                            >
                              <UserPlus className="w-3 h-3 shrink-0" />
                              <span className="truncate">
                                {t("home.applyCourseBtn")}
                              </span>
                            </button>
                          </div>
                        </div>
                      </article>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Bottom Carousel Pagination Dots */}
            {maxIndex > 0 && (
              <div className="flex items-center justify-center gap-1.5 mt-5">
                {Array.from({ length: maxIndex + 1 }).map((_, dotIdx) => {
                  const isActive = dotIdx === currentIndex;
                  return (
                    <button
                      key={dotIdx}
                      type="button"
                      onClick={() => setCurrentIndex(dotIdx)}
                      aria-label={`Slide ${dotIdx + 1}`}
                      className={`h-2 rounded-full transition-all duration-300 cursor-pointer ${isActive
                        ? "w-7 bg-[#2196F3]"
                        : "w-2 bg-[#90CAF9]/70 dark:bg-[#244785] hover:bg-[#2196F3]/60"
                        }`}
                    />
                  );
                })}
              </div>
            )}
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