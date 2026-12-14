"use client";
/* eslint-disable @next/next/no-img-element */

import { useState, useMemo } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Search,
  ChevronRight,
  Clock,
  CheckCircle2,
  UserCheck,
  BookOpen,
  Sparkles,
  Award,
  Calendar,
  ArrowUpRight,
  Layers,
  ShieldCheck,
  Users,
  UserPlus,
  RefreshCw,
  AlertCircle,
} from "lucide-react";
import { siteConfig } from "@/config/siteConfig";
import TeachingMethodology from "@/components/public/courses/TeachingMethodology";
import CourseApplyModal from "@/components/public/courses/CourseApplyModal";
import CoursesLoadingSkeleton from "@/components/public/courses/CoursesLoadingSkeleton";
import { useLanguage } from "@/context/LanguageContext";
import {
  getCourseDepartmentLabel,
  getCourseLevelLabel,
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

const DEPT_GROUP_MATCHERS = {
  "quran-hifz": /কুরআন|কোরআন|হিফজ|তাজব|তাফস|quran|hifz|tajweed|tafsir/i,
  arabic: /আরবি|নাহু|ছরফ|arabic|nahu|sarf|grammar/i,
  "fiqh-aqeedah": /ফিকহ|আকীদা|আকিদা|হাদীস|হাদিস|fiqh|aqeedah|aqidah|hadith/i,
  "islamic-studies": /ইসলামিক|সীরাত|সিরাত|ইতিহাস|শিশু|islamic|seerah|sirat|history/i,
};

export default function PublicCoursesClient({
  courses: initialCourses = [],
  isLoading = false,
  fetchError = null,
}) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const urlDeptParam = (searchParams?.get("dept") || "").trim().toLowerCase();
  const urlDeptValue =
    urlDeptParam && DEPT_GROUP_MATCHERS[urlDeptParam]
      ? `group:${urlDeptParam}`
      : "all";
  const { lang, t, formatNumber } = useLanguage();
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [deptOverride, setDeptOverride] = useState({ param: urlDeptParam, value: null });
  const selectedDepartment =
    deptOverride.param === urlDeptParam && deptOverride.value !== null
      ? deptOverride.value
      : urlDeptValue;
  const setSelectedDepartment = (val) =>
    setDeptOverride({ param: urlDeptParam, value: val });
  const [selectedCourseForApply, setSelectedCourseForApply] = useState(null);
  const [retrying, setRetrying] = useState(false);

  const courses = useMemo(
    () =>
      Array.isArray(initialCourses)
        ? initialCourses.filter((c) => c && c._id)
        : [],
    [initialCourses]
  );

  const padNum = (n) => formatNumber(n < 10 ? `0${n}` : `${n}`);
  const getCourseTitle = (c) => getLocalizedText(c, "title", lang, "");
  const getCourseBadge = (c) => getLocalizedText(c, "badge", lang, "");
  const getCourseShortDesc = (c) => getLocalizedText(c, "shortDesc", lang, "");
  const getCourseClassDuration = (c) => getLocalizedText(c, "classDuration", lang, "");
  const getCourseSchedule = (c) => getLocalizedText(c, "schedule", lang, "");
  const getCourseSpecialProvision = (c) =>
    getLocalizedText(c, "specialProvision", lang, "");
  const getCourseFeatures = (c) => getLocalizedList(c, "features", lang, []);
  const getCourseDept = (c) => getCourseDepartmentLabel(c?.department, lang);
  const getModeLabel = (m) => getCourseModeLabel(m, t);

  const categories = useMemo(() => {
    const seen = new Set();
    const levelTabs = [];
    courses.forEach((c) => {
      const levelKey = c.level || "Beginner";
      if (!seen.has(levelKey)) {
        seen.add(levelKey);
        levelTabs.push({ id: levelKey, name: getCourseLevelLabel(levelKey, t) });
      }
    });
    return [{ id: "all", name: t("courses.allCoursesTab") }, ...levelTabs];
  }, [courses, t]);

  const departmentOptions = useMemo(() => {
    const map = new Map();
    (siteConfig.courseDepartments || []).forEach((d) => {
      const canonicalKey = d.labelEn || d.value;
      const label =
        lang === "bn"
          ? d.labelBn
          : lang === "ar"
            ? d.labelAr || d.labelEn
            : d.labelEn || d.labelBn;
      map.set(canonicalKey, label);
    });
    courses.forEach((c) => {
      const dept = String(c.department || "").trim();
      if (!dept) return;
      const matched = (siteConfig.courseDepartments || []).find(
        (d) =>
          d.value.toLowerCase() === dept.toLowerCase() ||
          (d.labelEn && d.labelEn.toLowerCase() === dept.toLowerCase())
      );
      if (!matched && !map.has(dept)) {
        map.set(dept, dept);
      }
    });
    return Array.from(map.entries()).map(([value, label]) => ({
      value,
      label,
    }));
  }, [courses, lang]);

  const filteredCourses = useMemo(() => {
    const q = searchTerm.toLowerCase();
    return courses.filter((c) => {
      const deptMeta = (siteConfig.courseDepartments || []).find(
        (d) =>
          d.value.toLowerCase() === String(c.department || "").toLowerCase() ||
          (d.labelEn &&
            d.labelEn.toLowerCase() === String(c.department || "").toLowerCase())
      );
      const displayTitle = getLocalizedText(c, "title", lang, "");
      const displayShortDesc = getLocalizedText(c, "shortDesc", lang, "");
      const displayDept = getCourseDepartmentLabel(c.department, lang);
      const matchesSearch =
        displayTitle.toLowerCase().includes(q) ||
        (c.titleBn || "").toLowerCase().includes(q) ||
        (c.titleEn || "").toLowerCase().includes(q) ||
        (c.titleAr || "").toLowerCase().includes(q) ||
        displayShortDesc.toLowerCase().includes(q) ||
        (c.department || "").toLowerCase().includes(q) ||
        displayDept.toLowerCase().includes(q) ||
        (deptMeta?.labelEn || "").toLowerCase().includes(q);
      const matchesCategory =
        selectedCategory === "all" ||
        c.slug === selectedCategory ||
        c.level === selectedCategory;
      let matchesDepartment = true;
      if (selectedDepartment.startsWith("group:")) {
        const groupKey = selectedDepartment.replace("group:", "");
        const matcher = DEPT_GROUP_MATCHERS[groupKey];
        const searchableText = [
          c.department,
          deptMeta?.labelEn,
          deptMeta?.labelBn,
          c.titleBn,
          c.titleEn,
          c.titleAr,
          c.shortDesc,
        ]
          .filter(Boolean)
          .join(" ");
        matchesDepartment = matcher ? matcher.test(searchableText) : true;
      } else if (selectedDepartment !== "all") {
        const targetLower = selectedDepartment.toLowerCase();
        matchesDepartment =
          String(c.department || "").trim().toLowerCase() === targetLower ||
          (deptMeta &&
            ((deptMeta.labelEn || "").toLowerCase() === targetLower ||
              (deptMeta.value || "").toLowerCase() === targetLower));
      }
      return matchesSearch && matchesCategory && matchesDepartment;
    });
  }, [courses, searchTerm, selectedCategory, selectedDepartment, lang]);

  const isDefaultUnfilteredView =
    selectedCategory === "all" &&
    selectedDepartment === "all" &&
    !searchTerm.trim();

  const handleRetry = () => {
    setRetrying(true);
    router.refresh();
    setTimeout(() => setRetrying(false), 900);
  };

  if (isLoading) {
    return <CoursesLoadingSkeleton variant="page" />;
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#F4F9FF] via-white to-[#E3F2FD]/45 dark:from-[#081226] dark:via-[#0B1730] dark:to-[#0F1F3D] font-bornomala transition-colors duration-200">
      {/* UPPER DARK ARCHITECTURAL HERO BAND */}
      <section className="relative overflow-hidden bg-gradient-to-br from-[#072B66] via-[#0D47A1] to-[#1565C0] dark:from-[#04112B] dark:via-[#081D45] dark:to-[#0D3270] text-white pt-12 pb-28 sm:pt-16 sm:pb-32">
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

        <div className="relative max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="inline-flex items-center gap-2 rounded-full bg-white/10 backdrop-blur-md border border-white/20 px-4 py-1.5 text-xs font-bold text-[#90CAF9] mb-4">
            <BookOpen className="w-3.5 h-3.5" />
            <span>{t("courses.badge")}</span>
          </div>

          <h1 className="text-2xl sm:text-4xl lg:text-[44px] font-extrabold tracking-tight leading-[1.2] text-white">
            {t("courses.titleStart")}{" "}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#90CAF9] to-white">
              {t("courses.titleHighlight")}
            </span>
          </h1>

          <p className="mt-3.5 text-xs sm:text-base text-[#E3F2FD]/90 max-w-2xl mx-auto leading-relaxed">
            {t("courses.subtitle")}
          </p>

          <div className="mt-5 flex items-center justify-center">
            <Link
              href="/policies#admission"
              className="group inline-flex items-center gap-1.5 rounded-full bg-white/15 hover:bg-white/25 backdrop-blur-md border border-white/25 px-4 py-1.5 text-xs font-bold text-[#E3F2FD] transition"
            >
              <ShieldCheck className="w-3.5 h-3.5 text-[#90CAF9] shrink-0" />
              <span>{t("courses.policyBanner")}</span>
              <ArrowUpRight className="w-3.5 h-3.5 text-[#90CAF9] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 shrink-0" />
            </Link>
          </div>
        </div>
      </section>

      {/* OVERLAPPING FLOATING FILTER & SEARCH DOCK */}
      <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 -mt-16 sm:-mt-20">
        <div className="rounded-3xl bg-white dark:bg-[#0F1F3D] border border-[#90CAF9]/80 dark:border-[#244785] p-5 sm:p-6 shadow-[0_18px_40px_-15px_rgba(13,71,161,0.16)] dark:shadow-black/40 flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-2">
            {categories.map((cat) => {
              const isSelected = selectedCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setSelectedCategory(cat.id)}
                  className={`px-4 py-2 rounded-xl text-xs font-bold transition-all duration-200 cursor-pointer ${
                    isSelected
                      ? "bg-[#0D47A1] dark:bg-[#2196F3] text-white shadow-xs"
                      : "bg-[#F4F9FF] dark:bg-[#13264A] text-[#0D47A1] dark:text-[#90CAF9] border border-[#90CAF9]/70 dark:border-[#244785] hover:bg-[#E3F2FD] dark:hover:bg-[#1A3566]"
                  }`}
                >
                  {cat.name}
                </button>
              );
            })}
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full lg:w-auto">
            <select
              value={selectedDepartment}
              onChange={(e) => setSelectedDepartment(e.target.value)}
              aria-label={t("courses.filterByDeptAria")}
              className="w-full sm:w-64 rounded-2xl border border-[#90CAF9] dark:border-[#244785] bg-[#F4F9FF]/70 dark:bg-[#13264A] focus:bg-white dark:focus:bg-[#162C54] px-3.5 py-2.5 text-xs sm:text-sm font-bold text-[#072B66] dark:text-slate-100 focus:outline-none focus:border-[#2196F3] focus:ring-2 focus:ring-[#2196F3]/20 transition cursor-pointer"
            >
              <option value="all">{t("courses.allDepartments")}</option>
              <option value="group:quran-hifz">{t("navDropdown.coursesQuranHifz")}</option>
              <option value="group:arabic">{t("navDropdown.coursesArabic")}</option>
              <option value="group:fiqh-aqeedah">{t("navDropdown.coursesFiqhAqeedah")}</option>
              <option value="group:islamic-studies">{t("navDropdown.coursesIslamicStudies")}</option>
              {departmentOptions.map((dept) => (
                <option key={dept.value} value={dept.value}>
                  {dept.label}
                </option>
              ))}
            </select>

            <div className="relative w-full sm:w-64 shrink-0">
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder={t("courses.searchPlaceholder")}
                className="w-full rounded-2xl border border-[#90CAF9] dark:border-[#244785] bg-[#F4F9FF]/60 dark:bg-[#13264A] focus:bg-white dark:focus:bg-[#162C54] ps-10 pe-4 py-2.5 text-xs sm:text-sm text-slate-800 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:border-[#2196F3] focus:ring-2 focus:ring-[#2196F3]/20 transition"
              />
              <Search className="w-4 h-4 text-[#2196F3] absolute start-3.5 top-1/2 -translate-y-1/2" />
            </div>
          </div>
        </div>
      </div>

      {/* MAIN COURSES SHOWCASE SECTION */}
      <div id="all-courses" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-14 sm:pt-18 pb-6 space-y-10 scroll-mt-24">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-6 border-b border-[#90CAF9]/50 dark:border-[#1E3A6D]">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 rounded-full bg-white dark:bg-[#162C54] border border-[#90CAF9]/80 dark:border-[#244785] px-3.5 py-1 text-xs font-bold text-[#0D47A1] dark:text-[#90CAF9] shadow-2xs">
              <Sparkles className="w-3.5 h-3.5 text-[#2196F3] dark:text-[#64B5F6]" />
              <span>{t("courses.selectBadge")}</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0D47A1] dark:text-white tracking-tight">
              {t("courses.selectTitleStart")}{" "}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#0D47A1] to-[#2196F3] dark:from-[#64B5F6] dark:to-[#90CAF9]">
                {t("courses.selectTitleHighlight")}
              </span>
            </h2>
          </div>

          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 max-w-md lg:text-end">
            {t("courses.showingCount", {
              count: padNum(filteredCourses.length),
            })}
          </p>
        </div>

        {/* Empty / Error State */}
        {courses.length === 0 ? (
          <div className="rounded-3xl bg-white dark:bg-[#0F1F3D] border-2 border-dashed border-[#90CAF9] dark:border-[#244785] p-12 text-center max-w-xl mx-auto space-y-3.5 shadow-soft">
            <div className="w-14 h-14 mx-auto rounded-2xl bg-[#E3F2FD] dark:bg-[#162C54] border border-[#90CAF9]/80 dark:border-[#244785] flex items-center justify-center">
              {fetchError ? (
                <AlertCircle className="w-7 h-7 text-rose-600 dark:text-rose-400" />
              ) : (
                <BookOpen className="w-7 h-7 text-[#2196F3]" />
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
                  className={`w-3.5 h-3.5 text-[#2196F3] ${
                    retrying ? "animate-spin" : ""
                  }`}
                />
                <span>{t("home.tryAgain")}</span>
              </button>
            </div>
          </div>
        ) : filteredCourses.length === 0 ? (
          <div className="rounded-3xl bg-white dark:bg-[#0F1F3D] border-2 border-dashed border-[#90CAF9] dark:border-[#244785] p-12 text-center max-w-lg mx-auto space-y-3 shadow-soft">
            <BookOpen className="w-10 h-10 text-[#2196F3] mx-auto" />
            <h3 className="text-lg font-extrabold text-[#0D47A1] dark:text-white">
              {t("courses.noMatchTitle")}
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-300">
              {t("courses.noMatchDesc")}
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchTerm("");
                setSelectedCategory("all");
                setSelectedDepartment("all");
              }}
              className="btn-outline text-xs mt-2 cursor-pointer"
            >
              {t("courses.viewAllCourses")}
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-stretch">
            {filteredCourses.map((course, idx) => {
              const numLabel = padNum(idx + 1);
              const title = getCourseTitle(course);

              if (idx === 0 && isDefaultUnfilteredView) {
                return (
                  <article
                    key={course._id}
                    className="lg:col-span-12 group relative rounded-3xl bg-white dark:bg-[#0F1F3D] border border-[#90CAF9]/80 dark:border-[#1E3A6D] overflow-hidden shadow-[0_18px_40px_-15px_rgba(13,71,161,0.14)] dark:shadow-black/30 transition-all duration-300 hover:border-[#2196F3] hover:-translate-y-1"
                  >
                    <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
                      <div className="lg:col-span-5 relative min-h-[240px] sm:min-h-[300px] overflow-hidden bg-[#E3F2FD] dark:bg-[#13264A]">
                        <img
                          src={course.image}
                          alt={title}
                          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                        />
                        <div
                          aria-hidden="true"
                          className="absolute inset-0 bg-gradient-to-tr from-[#072B66]/80 via-[#072B66]/20 to-transparent"
                        />

                        <div className="absolute top-4 start-4 inline-flex items-center gap-1.5 rounded-full bg-white/95 dark:bg-[#0F1F3D]/95 backdrop-blur-md px-3.5 py-1 text-[11px] font-extrabold text-[#0D47A1] dark:text-[#90CAF9] shadow-sm">
                          <Award className="w-3.5 h-3.5 text-[#2196F3]" />
                          <span>{getCourseBadge(course)}</span>
                        </div>

                        <div className="absolute bottom-4 inset-x-4 flex items-center justify-between gap-2">
                          <span className="inline-block rounded-lg bg-[#2196F3] px-3 py-1 text-[11px] font-bold tracking-wide text-white uppercase shadow-xs">
                            {getCourseDept(course)}
                          </span>
                          <span className="rounded-lg bg-[#0D47A1]/90 backdrop-blur-xs px-2.5 py-1 text-xs font-extrabold text-white">
                            {t("home.courseNumber", { num: numLabel })}
                          </span>
                        </div>
                      </div>

                      <div className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-between gap-6">
                        <div className="space-y-4">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="inline-flex items-center gap-1.5 rounded-xl bg-[#F4F9FF] dark:bg-[#13264A] border border-[#90CAF9]/70 dark:border-[#244785] px-3 py-1.5 text-xs font-bold text-[#0D47A1] dark:text-[#90CAF9]">
                              <Clock className="w-3.5 h-3.5 text-[#2196F3]" />
                              <span>
                                {getCourseClassDuration(course)} {t("home.perClass")}
                              </span>
                            </span>
                            <span className="inline-flex items-center gap-1.5 rounded-xl bg-[#F4F9FF] dark:bg-[#13264A] border border-[#90CAF9]/70 dark:border-[#244785] px-3 py-1.5 text-xs font-bold text-[#0D47A1] dark:text-[#90CAF9]">
                              <Calendar className="w-3.5 h-3.5 text-[#2196F3]" />
                              <span>{getCourseSchedule(course)}</span>
                            </span>
                            {(
                              course.courseModes || [
                                t("home.defaultCourseMode"),
                              ]
                            ).map((modeLabel) => (
                              <span
                                key={modeLabel}
                                className="inline-flex items-center gap-1.5 rounded-xl bg-[#E3F2FD] dark:bg-[#162C54] border border-[#90CAF9]/80 dark:border-[#244785] px-3 py-1.5 text-xs font-extrabold text-[#0D47A1] dark:text-[#90CAF9]"
                              >
                                <Users className="w-3.5 h-3.5 text-[#2196F3]" />
                                <span>{getModeLabel(modeLabel)}</span>
                              </span>
                            ))}
                          </div>

                          <div>
                            <h3 className="text-xl sm:text-2xl font-extrabold text-[#0D47A1] dark:text-white leading-snug group-hover:text-[#2196F3] dark:group-hover:text-[#64B5F6] transition-colors">
                              {title}
                            </h3>
                            <p className="mt-2 text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                              {getCourseShortDesc(course)}
                            </p>
                          </div>

                          {getCourseSpecialProvision(course) && (
                            <div className="rounded-2xl bg-gradient-to-r from-[#E3F2FD] to-[#F4F9FF] dark:from-[#162C54] dark:to-[#13264A] border border-[#90CAF9]/80 dark:border-[#244785] px-4 py-3 text-xs font-bold text-[#0D47A1] dark:text-[#90CAF9] flex items-center gap-2.5">
                              <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#0D47A1] dark:bg-[#2196F3] text-white">
                                <UserCheck className="w-4 h-4" />
                              </div>
                              <span>{getCourseSpecialProvision(course)}</span>
                            </div>
                          )}

                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                            {getCourseFeatures(course)
                              .slice(0, 4)
                              .map((feat, fIdx) => (
                                <div
                                  key={fIdx}
                                  className="flex items-start gap-2 text-xs text-slate-700 dark:text-slate-200 bg-[#F4F9FF]/70 dark:bg-[#13264A] rounded-xl px-3 py-2 border border-[#90CAF9]/40 dark:border-[#1E3A6D]"
                                >
                                  <CheckCircle2 className="w-4 h-4 text-[#2196F3] shrink-0 mt-0.5" />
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
                                course,
                                t("home.negotiableFee")
                              )}
                            </span>
                          </div>

                          <div className="flex flex-wrap items-center gap-2.5">
                            <Link
                              href={`/courses/${course.slug || course._id}`}
                              className="inline-flex items-center gap-1.5 rounded-xl border border-[#90CAF9] dark:border-[#244785] bg-white dark:bg-[#13264A] px-4 py-3 text-xs sm:text-sm font-bold text-[#0D47A1] dark:text-[#90CAF9] transition-all duration-200 hover:bg-[#E3F2FD] dark:hover:bg-[#1A3566] hover:border-[#2196F3]"
                            >
                              <BookOpen className="w-4 h-4 text-[#2196F3]" />
                              <span>{t("courses.viewDetails")}</span>
                            </Link>
                            <button
                              type="button"
                              onClick={() => setSelectedCourseForApply(course)}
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
                );
              }

              if (idx === 1 && isDefaultUnfilteredView) {
                return (
                  <article
                    key={course._id}
                    className="lg:col-span-6 group relative rounded-3xl bg-gradient-to-br from-[#072B66] via-[#0D47A1] to-[#1565C0] dark:from-[#0A1E46] dark:via-[#0F2F6B] dark:to-[#15418D] text-white overflow-hidden shadow-[0_18px_40px_-15px_rgba(13,71,161,0.28)] dark:border dark:border-[#244785] transition-all duration-300 hover:-translate-y-1 flex flex-col justify-between"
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
                          src={course.image}
                          alt={title}
                          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                        />
                        <div
                          aria-hidden="true"
                          className="absolute inset-0 bg-gradient-to-t from-[#072B66]/85 via-transparent to-transparent"
                        />
                        <div className="absolute top-3 start-3 inline-flex items-center gap-1.5 rounded-full bg-[#0D47A1]/90 backdrop-blur-md border border-white/20 px-3 py-1 text-[11px] font-bold text-[#E3F2FD]">
                          <Layers className="w-3 h-3 text-[#90CAF9]" />
                          <span>{getCourseBadge(course)}</span>
                        </div>
                        <div className="absolute top-3 end-3 rounded-lg bg-white/95 px-2.5 py-0.5 text-[11px] font-extrabold text-[#0D47A1]">
                          {numLabel}
                        </div>
                        <span className="absolute bottom-3 start-3 rounded-md bg-[#2196F3] px-2.5 py-0.5 text-[10px] font-bold tracking-wide text-white uppercase">
                          {getCourseDept(course)}
                        </span>
                      </div>

                      <div>
                        <h3 className="text-xl sm:text-2xl font-extrabold text-white leading-snug group-hover:text-[#90CAF9] transition-colors">
                          {title}
                        </h3>
                        <p className="mt-2 text-xs sm:text-[13px] text-[#E3F2FD]/85 line-clamp-2 leading-relaxed">
                          {getCourseShortDesc(course)}
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <span className="inline-flex items-center gap-1.5 rounded-xl bg-white/10 backdrop-blur-xs border border-white/20 px-3 py-1.5 text-[11px] font-bold text-white">
                          <Clock className="w-3.5 h-3.5 text-[#90CAF9]" />
                          <span>
                            {getCourseClassDuration(course)} {t("home.perClass")}
                          </span>
                        </span>
                        <span className="inline-flex items-center gap-1.5 rounded-xl bg-white/10 backdrop-blur-xs border border-white/20 px-3 py-1.5 text-[11px] font-bold text-white">
                          <Calendar className="w-3.5 h-3.5 text-[#90CAF9]" />
                          <span>{getCourseSchedule(course)}</span>
                        </span>
                        {(
                          course.courseModes || [t("home.defaultCourseMode")]
                        ).map((modeLabel) => (
                          <span
                            key={modeLabel}
                            className="inline-flex items-center gap-1.5 rounded-xl bg-[#2196F3]/30 border border-[#90CAF9]/40 px-3 py-1.5 text-[11px] font-extrabold text-white"
                          >
                            <Users className="w-3.5 h-3.5 text-[#90CAF9]" />
                            <span>{getModeLabel(modeLabel)}</span>
                          </span>
                        ))}
                      </div>

                      {getCourseSpecialProvision(course) && (
                        <div className="rounded-xl bg-white/10 border border-white/20 px-3.5 py-2.5 text-[11px] font-semibold text-[#E3F2FD] flex items-center gap-2">
                          <UserCheck className="w-4 h-4 text-[#90CAF9] shrink-0" />
                          <span>{getCourseSpecialProvision(course)}</span>
                        </div>
                      )}

                      <div className="space-y-2 pt-1">
                        {getCourseFeatures(course)
                          .slice(0, 3)
                          .map((feat, fIdx) => (
                            <div
                              key={fIdx}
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
                          {getHourlyDisplay(course, t("home.negotiableFee"))}
                        </span>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <Link
                          href={`/courses/${course.slug || course._id}`}
                          className="inline-flex items-center gap-1.5 rounded-xl border border-white/30 bg-white/15 hover:bg-white/25 px-3.5 py-2.5 text-xs font-bold text-white transition-all duration-200"
                        >
                          <BookOpen className="w-3.5 h-3.5 text-[#90CAF9]" />
                          <span>{t("courses.viewDetails")}</span>
                        </Link>
                        <button
                          type="button"
                          onClick={() => setSelectedCourseForApply(course)}
                          className="group/btn inline-flex items-center gap-1.5 rounded-xl bg-white dark:bg-[#2196F3] px-4 py-2.5 text-xs font-extrabold text-[#0D47A1] dark:text-white shadow-md transition-all duration-200 hover:bg-[#E3F2FD] dark:hover:bg-[#1976D2] cursor-pointer"
                        >
                          <UserPlus className="w-3.5 h-3.5 text-[#2196F3] dark:text-white" />
                          <span>{t("home.applyCourseBtn")}</span>
                          <ChevronRight className="w-3.5 h-3.5 rtl:rotate-180 transition-transform duration-200 group-hover/btn:translate-x-0.5 rtl:group-hover/btn:-translate-x-0.5" />
                        </button>
                      </div>
                    </div>
                  </article>
                );
              }

              const colSpan = isDefaultUnfilteredView
                ? "lg:col-span-6"
                : "lg:col-span-4";
              const isTinted = idx % 2 === 0;

              return (
                <article
                  key={course._id}
                  className={`${colSpan} group relative rounded-3xl overflow-hidden border shadow-[0_18px_40px_-15px_rgba(13,71,161,0.14)] dark:shadow-black/30 transition-all duration-300 hover:border-[#2196F3] hover:-translate-y-1 flex flex-col justify-between ${
                    isTinted
                      ? "bg-[#F4F9FF] dark:bg-[#13264A] border-[#90CAF9]/80 dark:border-[#244785]"
                      : "bg-white dark:bg-[#0F1F3D] border-[#90CAF9]/70 dark:border-[#1E3A6D]"
                  }`}
                >
                  <div>
                    <div className="relative aspect-video w-full overflow-hidden bg-[#E3F2FD] dark:bg-[#162C54]">
                      <img
                        src={course.image}
                        alt={title}
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                      <div
                        aria-hidden="true"
                        className="absolute inset-0 bg-gradient-to-t from-[#072B66]/70 via-transparent to-transparent"
                      />
                      <div className="absolute top-3.5 start-3.5 inline-flex items-center gap-1.5 rounded-full bg-white/95 dark:bg-[#0F1F3D]/95 backdrop-blur-md px-3 py-1 text-[11px] font-extrabold text-[#0D47A1] dark:text-[#90CAF9] shadow-xs">
                        <span className="h-1.5 w-1.5 rounded-full bg-[#2196F3]" />
                        <span>{getCourseBadge(course)}</span>
                      </div>
                      <div className="absolute top-3.5 end-3.5 rounded-lg bg-[#0D47A1]/90 px-2.5 py-0.5 text-[11px] font-extrabold text-white">
                        {numLabel}
                      </div>
                      <span className="absolute bottom-3 start-3.5 rounded-md bg-[#2196F3] px-2.5 py-0.5 text-[10px] font-bold tracking-wide text-white uppercase">
                        {getCourseDept(course)}
                      </span>
                    </div>

                    <div className="p-6 pb-5 space-y-4">
                      <div>
                        <h3 className="text-lg sm:text-xl font-extrabold text-[#0D47A1] dark:text-white leading-snug group-hover:text-[#2196F3] dark:group-hover:text-[#64B5F6] transition-colors">
                          {title}
                        </h3>
                        <p className="mt-2 text-xs sm:text-[13px] text-slate-600 dark:text-slate-300 line-clamp-2 leading-relaxed">
                          {getCourseShortDesc(course)}
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <span className="inline-flex items-center gap-1.5 rounded-xl bg-white dark:bg-[#0F1F3D] border border-[#90CAF9]/70 dark:border-[#244785] px-3 py-1.5 text-[11px] font-bold text-[#0D47A1] dark:text-[#90CAF9]">
                          <Clock className="w-3.5 h-3.5 text-[#2196F3]" />
                          <span>
                            {getCourseClassDuration(course)} {t("home.perClass")}
                          </span>
                        </span>
                        <span className="inline-flex items-center gap-1.5 rounded-xl bg-white dark:bg-[#0F1F3D] border border-[#90CAF9]/70 dark:border-[#244785] px-3 py-1.5 text-[11px] font-bold text-[#0D47A1] dark:text-[#90CAF9]">
                          <Calendar className="w-3.5 h-3.5 text-[#2196F3]" />
                          <span>{getCourseSchedule(course)}</span>
                        </span>
                        {(
                          course.courseModes || [t("home.defaultCourseMode")]
                        ).map((modeLabel) => (
                          <span
                            key={modeLabel}
                            className="inline-flex items-center gap-1.5 rounded-xl bg-[#E3F2FD] dark:bg-[#162C54] border border-[#90CAF9]/80 dark:border-[#244785] px-3 py-1.5 text-[11px] font-extrabold text-[#0D47A1] dark:text-[#90CAF9]"
                          >
                            <Users className="w-3.5 h-3.5 text-[#2196F3]" />
                            <span>{getModeLabel(modeLabel)}</span>
                          </span>
                        ))}
                      </div>

                      {getCourseSpecialProvision(course) && (
                        <div className="rounded-xl bg-[#E3F2FD]/75 dark:bg-[#162C54] border border-[#90CAF9]/70 dark:border-[#244785] px-3.5 py-2.5 text-[11px] font-bold text-[#0D47A1] dark:text-[#90CAF9] flex items-center gap-2">
                          <UserCheck className="w-4 h-4 text-[#2196F3] shrink-0" />
                          <span>{getCourseSpecialProvision(course)}</span>
                        </div>
                      )}

                      <div className="pt-3 border-t border-[#90CAF9]/40 dark:border-[#1E3A6D] space-y-2">
                        {getCourseFeatures(course)
                          .slice(0, 3)
                          .map((feat, fIdx) => (
                            <div
                              key={fIdx}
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

                  <div
                    className={`px-6 py-4 border-t border-[#90CAF9]/50 dark:border-[#1E3A6D] flex flex-wrap items-center justify-between gap-3 ${
                      isTinted
                        ? "bg-white dark:bg-[#0F1F3D]"
                        : "bg-[#F4F9FF]/80 dark:bg-[#13264A]"
                    }`}
                  >
                    <div>
                      <span className="text-[10px] font-semibold text-slate-500 dark:text-slate-400 block">
                        {t("home.hourlyFeeLabel")}
                      </span>
                      <span className="text-lg sm:text-xl font-extrabold text-[#0D47A1] dark:text-white">
                        {getHourlyDisplay(course, t("home.negotiableFee"))}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <Link
                        href={`/courses/${course.slug || course._id}`}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-[#90CAF9] dark:border-[#244785] bg-white dark:bg-[#0F1F3D] px-3.5 py-2.5 text-xs font-bold text-[#0D47A1] dark:text-[#90CAF9] transition-all duration-200 hover:bg-[#E3F2FD] dark:hover:bg-[#1A3566] hover:border-[#2196F3]"
                      >
                        <BookOpen className="w-3.5 h-3.5 text-[#2196F3]" />
                        <span>{t("courses.viewDetails")}</span>
                      </Link>
                      <button
                        type="button"
                        onClick={() => setSelectedCourseForApply(course)}
                        className="group/btn inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#0D47A1] to-[#2196F3] px-4 py-2.5 text-xs font-bold text-white shadow-sm transition-all duration-200 hover:shadow-md hover:shadow-[#2196F3]/30 cursor-pointer"
                      >
                        <UserPlus className="w-3.5 h-3.5" />
                        <span>{t("home.applyCourseBtn")}</span>
                        <ChevronRight className="w-3.5 h-3.5 rtl:rotate-180 transition-transform duration-200 group-hover/btn:translate-x-0.5 rtl:group-hover/btn:-translate-x-0.5" />
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>

      {/* Institutional Educational Philosophy & Teaching Methodology */}
      <TeachingMethodology />

      {/* Direct Admission Form Modal */}
      <CourseApplyModal
        course={selectedCourseForApply}
        isOpen={Boolean(selectedCourseForApply)}
        onClose={() => setSelectedCourseForApply(null)}
      />
    </div>
  );
}
