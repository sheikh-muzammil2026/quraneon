"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  BookOpen,
  Plus,
  Search,
  Clock,
  Users,
  Video,
  Award,
  Trash2,
  Eye,
  CheckCircle2,
  XCircle,
  Sparkles,
  Calendar,
  ShieldCheck,
  AlertCircle,
  Loader2,
  X,
  ArrowUpRight,
  Layers,
  UserCheck,
  Pencil,
} from "lucide-react";
import { toast } from "react-toastify";
import { resolveApiMessage } from "@/lib/toast-utils";
import CourseCreationForm from "@/components/dashboard/CourseCreationForm";
import { reviewCourseAction, deleteCourseAction } from "@/app/actions/courseActions";
import { useLanguage } from "@/context/LanguageContext";
import {
  getCourseDepartmentLabel,
  getCourseLevelLabel,
  getCourseModeLabel,
  getLocalizedList,
  getLocalizedText,
} from "@/lib/localized-content";

export default function AdminCourseManagementClient({
  courses = [],
  stats = { total: 0, published: 0, pending: 0, rejected: 0 },
  currentUser = null,
  activeStatus = "all",
  activeView = "catalog",
  editCourse = null,
  initialSearch = "",
  serverError = null,
}) {
  const { lang, t, formatNumber } = useLanguage();
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const [syllabusModalCourse, setSyllabusModalCourse] = useState(null);
  const [rejectModalCourse, setRejectModalCourse] = useState(null);
  const [rejectReason, setRejectReason] = useState("");
  const [deleteModalCourse, setDeleteModalCourse] = useState(null);

  const buildUrl = (overrides = {}) => {
    const params = new URLSearchParams();
    const view = overrides.view !== undefined ? overrides.view : activeView;
    const status = overrides.status !== undefined ? overrides.status : activeStatus;
    const search = overrides.search !== undefined ? overrides.search : initialSearch;
    const id = overrides.id !== undefined ? overrides.id : "";

    if (view && view !== "catalog") params.set("view", view);
    if (view === "edit" && id) params.set("id", id);
    if (status && status !== "all") params.set("status", status);
    if (search && search.trim()) params.set("search", search.trim());
    const qs = params.toString();
    return `/dashboard/admin/academics/course-management${qs ? `?${qs}` : ""}`;
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const q = String(formData.get("search") || "").trim();
    router.push(buildUrl({ view: "catalog", search: q }));
  };

  const handleApproveAndPublish = (courseId) => {
    startTransition(async () => {
      const res = await reviewCourseAction(courseId, "approve");
      if (res?.success) {
        toast.success(t("adminCourses.approvedToast"));
        router.refresh();
      } else {
        toast.error(resolveApiMessage(res?.message, t("adminCourses.errApprove"), t));
      }
    });
  };

  const handleConfirmReject = (e) => {
    e.preventDefault();
    if (!rejectModalCourse) return;
    const courseId = rejectModalCourse._id || rejectModalCourse.id || rejectModalCourse.slug;

    startTransition(async () => {
      const res = await reviewCourseAction(courseId, "reject", rejectReason);
      if (res?.success) {
        toast.info(t("adminCourses.rejectedToast"));
        setRejectModalCourse(null);
        setRejectReason("");
        router.refresh();
      } else {
        toast.error(resolveApiMessage(res?.message, t("adminCourses.errReject"), t));
      }
    });
  };

  const handleConfirmDelete = () => {
    if (!deleteModalCourse) return;
    const courseId = deleteModalCourse._id || deleteModalCourse.id || deleteModalCourse.slug;

    startTransition(async () => {
      const res = await deleteCourseAction(courseId);
      if (res?.success) {
        toast.success(t("adminCourses.deletedToast"));
        setDeleteModalCourse(null);
        router.refresh();
      } else {
        toast.error(resolveApiMessage(res?.message, t("adminCourses.errDelete"), t));
      }
    });
  };

  const statusTabs = [
    { id: "all", label: t("adminCourses.tabAll"), count: stats.total },
    { id: "pending", label: t("adminCourses.tabPending"), count: stats.pending },
    { id: "published", label: t("adminCourses.tabPublished"), count: stats.published },
    { id: "rejected", label: t("adminCourses.tabRejected"), count: stats.rejected },
  ];

  return (
    <div className="min-h-screen pb-12">
      {/* DARK NAVY INSTITUTIONAL HERO HEADER */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#072B66] via-[#0D47A1] to-[#1565C0] text-white px-6 pt-8 pb-24 sm:px-10 sm:pt-10 sm:pb-28 shadow-[0_18px_40px_-15px_rgba(13,71,161,0.28)]">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-15 bg-lattice"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 end-16 h-72 w-72 rounded-full bg-[#2196F3]/30 blur-3xl"
        />

        <div className="relative max-w-7xl mx-auto flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="space-y-3 max-w-2xl">
            <div className="flex flex-wrap items-center gap-2">
              <Link
                href="/dashboard/admin"
                className="text-xs font-bold text-[#90CAF9] hover:text-white transition"
              >
                {t("sidebar.adminDashboard")}
              </Link>
              <span className="text-white/40">/</span>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 backdrop-blur-md border border-white/20 px-3 py-0.5 text-[11px] font-bold text-[#E3F2FD]">
                <ShieldCheck className="w-3.5 h-3.5 text-[#90CAF9]" />
                <span>{t("adminCourses.badge")}</span>
              </span>
            </div>

            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight leading-tight">
              {t("adminCourses.headingStart")}{" "}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#90CAF9] to-white">
                {t("adminCourses.headingHighlight")}
              </span>
            </h1>

            <p className="text-xs sm:text-sm text-[#E3F2FD]/85 leading-relaxed">
              {t("adminCourses.subtitle")}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <Link
              href="/courses"
              target="_blank"
              className="inline-flex items-center gap-1.5 rounded-xl bg-white/15 hover:bg-white/25 backdrop-blur-md border border-white/25 px-4 py-2.5 text-xs font-bold text-white transition"
            >
              <span>{t("adminCourses.publicCoursesBtn")}</span>
              <ArrowUpRight className="w-4 h-4 text-[#90CAF9]" />
            </Link>

            {activeView === "create" || activeView === "edit" ? (
              <Link
                href={buildUrl({ view: "catalog", id: "" })}
                className="inline-flex items-center gap-2 rounded-xl bg-white px-5 py-2.5 text-xs sm:text-sm font-extrabold text-[#0D47A1] shadow-md hover:bg-[#E3F2FD] transition"
              >
                <BookOpen className="w-4 h-4" />
                <span>{t("adminCourses.viewAllListBtn")}</span>
              </Link>
            ) : (
              <Link
                href={buildUrl({ view: "create" })}
                className="inline-flex items-center gap-2 rounded-xl bg-white px-5 py-2.5 text-xs sm:text-sm font-extrabold text-[#0D47A1] shadow-md hover:bg-[#E3F2FD] transition"
              >
                <Plus className="w-4 h-4" />
                <span>{t("adminCourses.createPublishBtn")}</span>
              </Link>
            )}
          </div>
        </div>
      </section>

      {/* OVERLAPPING FLOATING METRICS & FILTER DOCK */}
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-16 space-y-8">
        {/* 4-Card Bento KPI Strip */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="rounded-3xl bg-white dark:bg-[#0F1F3D] border border-[#90CAF9]/80 dark:border-[#1E3A6D] p-5 shadow-[0_18px_40px_-15px_rgba(13,71,161,0.14)] flex items-center justify-between hover:-translate-y-1 transition duration-200">
            <div>
              <p className="text-xs font-bold text-slate-500 dark:text-slate-400">
                {t("adminCourses.kpiTotal")}
              </p>
              <h3 className="text-2xl font-extrabold text-[#0D47A1] dark:text-white mt-1">
                {formatNumber(stats.total)}
              </h3>
            </div>
            <div className="h-11 w-11 rounded-2xl bg-[#E3F2FD] dark:bg-[#13264A] text-[#0D47A1] dark:text-[#90CAF9] flex items-center justify-center">
              <BookOpen className="w-5 h-5 text-[#2196F3]" />
            </div>
          </div>

          <div className="rounded-3xl bg-[#F4F9FF] dark:bg-[#13264A] border border-[#90CAF9]/80 dark:border-[#1E3A6D] p-5 shadow-[0_18px_40px_-15px_rgba(13,71,161,0.14)] flex items-center justify-between hover:-translate-y-1 transition duration-200">
            <div>
              <p className="text-xs font-bold text-slate-600 dark:text-slate-300">
                {t("adminCourses.kpiPublished")}
              </p>
              <h3 className="text-2xl font-extrabold text-emerald-700 dark:text-emerald-400 mt-1">
                {formatNumber(stats.published)}
              </h3>
            </div>
            <div className="h-11 w-11 rounded-2xl bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400 flex items-center justify-center">
              <CheckCircle2 className="w-5 h-5" />
            </div>
          </div>

          <div className="rounded-3xl bg-gradient-to-br from-[#072B66] to-[#0D47A1] text-white p-5 shadow-[0_18px_40px_-15px_rgba(13,71,161,0.28)] flex items-center justify-between hover:-translate-y-1 transition duration-200">
            <div>
              <p className="text-xs font-bold text-[#90CAF9]">{t("adminCourses.kpiPending")}</p>
              <h3 className="text-2xl font-extrabold text-white mt-1">
                {formatNumber(stats.pending)}
              </h3>
            </div>
            <div className="h-11 w-11 rounded-2xl bg-white/15 border border-white/20 text-[#90CAF9] flex items-center justify-center">
              <Clock className="w-5 h-5" />
            </div>
          </div>

          <div className="rounded-3xl bg-white dark:bg-[#0F1F3D] border border-rose-200 dark:border-rose-800/60 p-5 shadow-[0_18px_40px_-15px_rgba(13,71,161,0.12)] flex items-center justify-between hover:-translate-y-1 transition duration-200">
            <div>
              <p className="text-xs font-bold text-slate-500 dark:text-slate-400">
                {t("adminCourses.kpiRejected")}
              </p>
              <h3 className="text-2xl font-extrabold text-rose-700 dark:text-rose-400 mt-1">
                {formatNumber(stats.rejected)}
              </h3>
            </div>
            <div className="h-11 w-11 rounded-2xl bg-rose-50 dark:bg-rose-950/60 text-rose-600 dark:text-rose-400 flex items-center justify-center">
              <XCircle className="w-5 h-5" />
            </div>
          </div>
        </div>

        {/* Server Connectivity Notice if any */}
        {serverError && (
          <div className="rounded-2xl bg-amber-50 dark:bg-amber-950/50 border border-amber-300 dark:border-amber-800 px-5 py-3.5 text-xs font-semibold text-amber-900 dark:text-amber-200 flex items-center gap-2.5">
            <AlertCircle className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
            <span>{serverError}</span>
          </div>
        )}

        {/* VIEW 1: REUSABLE COURSE CREATION / EDIT FORM */}
        {activeView === "edit" && editCourse ? (
          <CourseCreationForm
            mode="edit"
            initialCourse={editCourse}
            role={currentUser?.role || "admin"}
            defaultInstructor={
              editCourse.instructor || currentUser?.name || t("adminCourses.defaultInstructorTeam")
            }
            onSuccess={() => router.push(buildUrl({ view: "catalog", id: "" }))}
            onCancel={() => router.push(buildUrl({ view: "catalog", id: "" }))}
          />
        ) : activeView === "create" ? (
          <CourseCreationForm
            mode="create"
            role={currentUser?.role || "admin"}
            defaultInstructor={currentUser?.name || t("adminCourses.defaultInstructorTeam")}
            onSuccess={() => router.push(buildUrl({ view: "catalog", status: "all", id: "" }))}
            onCancel={() => router.push(buildUrl({ view: "catalog", id: "" }))}
          />
        ) : (
          /* VIEW 2: COURSE CATALOG & TEACHER REVIEW QUEUE */
          <div className="space-y-8">
            {/* Filter & Search Dock */}
            <div className="rounded-3xl bg-white dark:bg-[#0F1F3D] border border-[#90CAF9]/80 dark:border-[#1E3A6D] p-5 shadow-[0_18px_40px_-15px_rgba(13,71,161,0.14)] flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-4">
              <div className="flex flex-wrap items-center gap-2">
                {statusTabs.map((tab) => {
                  const isActive = activeStatus === tab.id;
                  return (
                    <Link
                      key={tab.id}
                      href={buildUrl({ view: "catalog", status: tab.id })}
                      className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition-all duration-200 ${
                        isActive
                          ? "bg-[#0D47A1] text-white shadow-sm"
                          : "bg-[#F4F9FF] dark:bg-[#13264A] text-[#0D47A1] dark:text-[#90CAF9] border border-[#90CAF9]/70 dark:border-[#244785] hover:bg-[#E3F2FD] dark:hover:bg-[#162C54]"
                      }`}
                    >
                      <span>{tab.label}</span>
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-extrabold ${
                          isActive
                            ? "bg-white/20 text-white"
                            : tab.id === "pending" && tab.count > 0
                              ? "bg-amber-500 text-white"
                              : "bg-white dark:bg-[#0B1730] text-[#0D47A1] dark:text-[#90CAF9]"
                        }`}
                      >
                        {formatNumber(tab.count)}
                      </span>
                    </Link>
                  );
                })}
              </div>

              <form onSubmit={handleSearchSubmit} className="relative w-full lg:w-80 shrink-0">
                <input
                  name="search"
                  type="text"
                  defaultValue={initialSearch}
                  placeholder={t("adminCourses.searchPlaceholder")}
                  className="w-full rounded-2xl border border-[#90CAF9] dark:border-[#244785] bg-[#F4F9FF]/60 dark:bg-[#13264A] focus:bg-white dark:focus:bg-[#0B1730] ps-10 pe-4 py-2.5 text-xs sm:text-sm text-slate-800 dark:text-white placeholder-slate-400 focus:outline-none focus:border-[#2196F3] focus:ring-2 focus:ring-[#2196F3]/20 transition"
                />
                <Search className="w-4 h-4 text-[#2196F3] absolute start-3.5 top-1/2 -translate-y-1/2" />
              </form>
            </div>

            {/* Editorial Split Header */}
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-6 border-b border-[#90CAF9]/50 dark:border-[#1E3A6D]">
              <div className="space-y-2">
                <div className="inline-flex items-center gap-2 rounded-full bg-white dark:bg-[#0F1F3D] border border-[#90CAF9]/80 dark:border-[#244785] px-3.5 py-1 text-xs font-bold text-[#0D47A1] dark:text-[#90CAF9] shadow-2xs">
                  <Sparkles className="w-3.5 h-3.5 text-[#2196F3]" />
                  <span>{t("adminCourses.registryBadge")}</span>
                </div>
                <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0D47A1] dark:text-white tracking-tight">
                  {t("adminCourses.listHeadingStart")}{" "}
                  <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#0D47A1] to-[#2196F3] dark:from-[#90CAF9] dark:to-[#64B5F6]">
                    {t("adminCourses.listHeadingHighlight")}
                  </span>
                </h2>
              </div>

              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 max-w-md lg:text-end">
                {t("adminCourses.showingSummary", { count: formatNumber(courses.length) })}
              </p>
            </div>

            {/* Empty State */}
            {courses.length === 0 ? (
              <div className="rounded-3xl bg-white dark:bg-[#0F1F3D] border-2 border-dashed border-[#90CAF9] dark:border-[#244785] p-12 text-center max-w-lg mx-auto space-y-4 shadow-[0_18px_40px_-15px_rgba(13,71,161,0.12)]">
                <BookOpen className="w-10 h-10 text-[#2196F3] mx-auto" />
                <h3 className="text-lg font-extrabold text-[#0D47A1] dark:text-white">
                  {t("adminCourses.emptyTitle")}
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                  {t("adminCourses.emptyDesc")}
                </p>
                <Link
                  href={buildUrl({ view: "create" })}
                  className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#0D47A1] to-[#2196F3] px-5 py-2.5 text-xs font-bold text-white shadow-md"
                >
                  <Plus className="w-4 h-4" />
                  <span>{t("adminCourses.createNewBtn")}</span>
                </Link>
              </div>
            ) : (
              /* ASYMMETRIC 12-COLUMN BENTO COURSE GRID */
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
                {courses.map((course, idx) => {
                  const courseId = course._id || course.id || course.slug;
                  const numDisplay = formatNumber(idx + 1);
                  const isPendingStatus = course.status === "pending";
                  const isApproved = course.status === "approved" && course.isPublished;
                  const isRejected = course.status === "rejected";

                  const isSpotlight = isPendingStatus && idx === 0;
                  const colSpan =
                    isSpotlight || (idx === 0 && courses.length > 2)
                      ? "lg:col-span-12"
                      : "lg:col-span-6";
                  const isTinted = !isSpotlight && idx % 2 === 1;

                  if (isSpotlight) {
                    return (
                      <article
                        key={courseId}
                        className="lg:col-span-12 group relative rounded-3xl bg-gradient-to-br from-[#072B66] via-[#0D47A1] to-[#1565C0] text-white overflow-hidden shadow-[0_20px_50px_-15px_rgba(13,71,161,0.3)] transition-all duration-300 hover:-translate-y-1"
                      >
                        <div
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-0 opacity-15 bg-lattice"
                        />
                        <div className="relative grid grid-cols-1 lg:grid-cols-12 items-stretch">
                          <div className="lg:col-span-4 relative min-h-[220px] overflow-hidden bg-[#072B66]">
                            <img
                              src={course.image}
                              alt={getLocalizedText(course, "title", lang, "")}
                              className="w-full h-full object-cover opacity-90 group-hover:scale-105 transition duration-500"
                            />
                            <div className="absolute top-4 start-4 inline-flex items-center gap-1.5 rounded-full bg-amber-400 px-3 py-1 text-[11px] font-extrabold text-[#072B66] shadow-sm">
                              <Clock className="w-3.5 h-3.5" />
                              <span>{t("adminCourses.pendingBadge")}</span>
                            </div>
                            <span className="absolute bottom-4 end-4 rounded-lg bg-white/95 px-2.5 py-0.5 text-xs font-extrabold text-[#0D47A1]">
                              {numDisplay}
                            </span>
                          </div>

                          <div className="lg:col-span-8 p-6 sm:p-8 flex flex-col justify-between gap-5">
                            <div className="space-y-3">
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="rounded-lg bg-[#2196F3] px-3 py-1 text-[11px] font-bold text-white">
                                  {getCourseDepartmentLabel(course.department, lang)}
                                </span>
                                <span className="rounded-lg bg-white/15 border border-white/20 px-3 py-1 text-[11px] font-bold text-[#E3F2FD]">
                                  {t("adminCourses.proposerLabel")}{" "}
                                  {course.creatorName || getLocalizedText(course, "instructor", lang, "")} (
                                  {course.creatorRole === "teacher"
                                    ? t("common.teacher")
                                    : t("common.admin")}
                                  )
                                </span>
                              </div>

                              <h3 className="text-xl sm:text-2xl font-extrabold text-white leading-snug">
                                {getLocalizedText(course, "title", lang, "")}
                              </h3>
                              <p className="text-xs sm:text-sm text-[#E3F2FD]/85 line-clamp-2 leading-relaxed">
                                {getLocalizedText(course, "shortDesc", lang, "") ||
                                  getLocalizedText(course, "fullDesc", lang, "")}
                              </p>

                              <div className="flex flex-wrap gap-2 pt-1 text-[11px] font-bold">
                                <span className="inline-flex items-center gap-1.5 rounded-xl bg-white/10 border border-white/20 px-3 py-1.5">
                                  <Clock className="w-3.5 h-3.5 text-[#90CAF9]" />
                                  <span>{getLocalizedText(course, "duration", lang, "")}</span>
                                </span>
                                <span className="inline-flex items-center gap-1.5 rounded-xl bg-white/10 border border-white/20 px-3 py-1.5">
                                  <Calendar className="w-3.5 h-3.5 text-[#90CAF9]" />
                                  <span>{getLocalizedText(course, "schedule", lang, "")}</span>
                                </span>
                                <span className="inline-flex items-center gap-1.5 rounded-xl bg-white/10 border border-white/20 px-3 py-1.5">
                                  <Award className="w-3.5 h-3.5 text-[#90CAF9]" />
                                  <span>
                                    {t("adminCourses.hourlyFeeLabel")}:{" "}
                                    {course.hourlyRate || course.fee}
                                  </span>
                                </span>
                              </div>

                              {Array.isArray(course.courseModes) && course.courseModes.length > 0 && (
                                <div className="flex flex-wrap gap-1.5 pt-1">
                                  {course.courseModes.map((modeLabel) => (
                                    <span
                                      key={modeLabel}
                                      className="inline-flex items-center gap-1 rounded-full bg-white/15 border border-white/25 px-2.5 py-0.5 text-[10px] font-bold text-[#E3F2FD]"
                                    >
                                      <Users className="w-3 h-3 text-[#90CAF9]" />
                                      <span>{getCourseModeLabel(modeLabel, t)}</span>
                                    </span>
                                  ))}
                                </div>
                              )}
                            </div>

                            {/* Docked Action Bar */}
                            <div className="pt-4 border-t border-white/20 flex flex-wrap items-center justify-between gap-3">
                              <div className="flex flex-wrap items-center gap-2">
                                <button
                                  type="button"
                                  onClick={() => setSyllabusModalCourse(course)}
                                  className="inline-flex items-center gap-1.5 rounded-xl bg-white/15 hover:bg-white/25 border border-white/25 px-3.5 py-2 text-xs font-bold text-white transition cursor-pointer"
                                >
                                  <Eye className="w-4 h-4" />
                                  <span>{t("adminCourses.syllabusAndDetailsBtn")}</span>
                                </button>
                                <Link
                                  href={buildUrl({ view: "edit", id: courseId })}
                                  className="inline-flex items-center gap-1.5 rounded-xl bg-white hover:bg-[#E3F2FD] px-3.5 py-2 text-xs font-extrabold text-[#0D47A1] shadow-sm transition"
                                >
                                  <Pencil className="w-3.5 h-3.5" />
                                  <span>{t("common.edit")}</span>
                                </Link>
                              </div>

                              <div className="flex flex-wrap items-center gap-2">
                                <button
                                  type="button"
                                  disabled={isPending}
                                  onClick={() => handleApproveAndPublish(courseId)}
                                  className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 px-4 py-2 text-xs font-extrabold text-white shadow-md transition cursor-pointer disabled:opacity-50"
                                >
                                  <CheckCircle2 className="w-4 h-4" />
                                  <span>{t("adminCourses.approvePublishBtn")}</span>
                                </button>
                                <button
                                  type="button"
                                  disabled={isPending}
                                  onClick={() => {
                                    setRejectModalCourse(course);
                                    setRejectReason("");
                                  }}
                                  className="inline-flex items-center gap-1.5 rounded-xl bg-rose-500/90 hover:bg-rose-500 px-3.5 py-2 text-xs font-bold text-white transition cursor-pointer disabled:opacity-50"
                                >
                                  <XCircle className="w-4 h-4" />
                                  <span>{t("studentModal.rejectBtn")}</span>
                                </button>
                                <button
                                  type="button"
                                  disabled={isPending}
                                  onClick={() => setDeleteModalCourse(course)}
                                  className="inline-flex items-center justify-center rounded-xl bg-white/10 hover:bg-rose-600 border border-white/20 p-2 text-white transition cursor-pointer"
                                  title={t("common.delete")}
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </div>
                            </div>
                          </div>
                        </div>
                      </article>
                    );
                  }

                  return (
                    <article
                      key={courseId}
                      className={`${colSpan} group relative rounded-3xl overflow-hidden border shadow-[0_18px_40px_-15px_rgba(13,71,161,0.14)] transition-all duration-300 hover:border-[#2196F3] hover:-translate-y-1 flex flex-col justify-between ${
                        isTinted
                          ? "bg-[#F4F9FF] dark:bg-[#13264A] border-[#90CAF9]/80 dark:border-[#1E3A6D]"
                          : "bg-white dark:bg-[#0F1F3D] border-[#90CAF9]/70 dark:border-[#1E3A6D]"
                      }`}
                    >
                      <div>
                        {/* Thumbnail Header */}
                        <div className="relative h-48 w-full overflow-hidden bg-[#E3F2FD] dark:bg-[#081226]">
                          <img
                            src={course.image}
                            alt={getLocalizedText(course, "title", lang, "")}
                            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                          />
                          <div
                            aria-hidden="true"
                            className="absolute inset-0 bg-gradient-to-t from-[#072B66]/75 via-transparent to-transparent"
                          />

                          {/* Status Pill */}
                          <div className="absolute top-3.5 start-3.5">
                            {isApproved && (
                              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-600 text-white px-3 py-1 text-[11px] font-extrabold shadow-xs">
                                <CheckCircle2 className="w-3.5 h-3.5" />
                                <span>{t("adminCourses.publishedBadge")}</span>
                              </span>
                            )}
                            {isPendingStatus && (
                              <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-500 text-white px-3 py-1 text-[11px] font-extrabold shadow-xs">
                                <Clock className="w-3.5 h-3.5" />
                                <span>{t("common.pending")}</span>
                              </span>
                            )}
                            {isRejected && (
                              <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-600 text-white px-3 py-1 text-[11px] font-extrabold shadow-xs">
                                <XCircle className="w-3.5 h-3.5" />
                                <span>{t("adminCourses.rejectedBadge")}</span>
                              </span>
                            )}
                          </div>

                          <span className="absolute top-3.5 end-3.5 rounded-lg bg-[#0D47A1]/90 px-2.5 py-0.5 text-[11px] font-extrabold text-white">
                            {numDisplay}
                          </span>

                          <div className="absolute bottom-3 start-3.5 end-3.5 flex items-center justify-between gap-2">
                            <span className="rounded-md bg-[#2196F3] px-2.5 py-0.5 text-[10px] font-bold text-white">
                              {getCourseDepartmentLabel(course.department, lang)}
                            </span>
                            <span className="rounded-md bg-white/95 px-2 py-0.5 text-[10px] font-extrabold text-[#0D47A1]">
                              {getCourseLevelLabel(course.level, t)}
                            </span>
                          </div>
                        </div>

                        {/* Body */}
                        <div className="p-6 space-y-3.5">
                          <div>
                            <h3 className="text-lg sm:text-xl font-extrabold text-[#0D47A1] dark:text-white leading-snug group-hover:text-[#2196F3] dark:group-hover:text-[#64B5F6] transition-colors">
                              {getLocalizedText(course, "title", lang, "")}
                            </h3>
                            <p className="mt-1.5 text-xs text-slate-600 dark:text-slate-300 line-clamp-2 leading-relaxed">
                              {getLocalizedText(course, "shortDesc", lang, "") ||
                                getLocalizedText(course, "fullDesc", lang, "")}
                            </p>
                          </div>

                          <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold text-[#0D47A1] dark:text-[#90CAF9]">
                            <span className="inline-flex items-center gap-1.5 rounded-xl bg-white dark:bg-[#0B1730] border border-[#90CAF9]/70 dark:border-[#244785] px-3 py-1">
                              <UserCheck className="w-3.5 h-3.5 text-[#2196F3]" />
                              <span>
                                {course.creatorName || getLocalizedText(course, "instructor", lang, "")} (
                                {course.creatorRole === "teacher"
                                  ? t("common.teacher")
                                  : t("common.admin")}
                                )
                              </span>
                            </span>
                            <span className="inline-flex items-center gap-1.5 rounded-xl bg-white dark:bg-[#0B1730] border border-[#90CAF9]/70 dark:border-[#244785] px-3 py-1">
                              <Clock className="w-3.5 h-3.5 text-[#2196F3]" />
                              <span>{getLocalizedText(course, "duration", lang, "")}</span>
                            </span>
                            <span className="inline-flex items-center gap-1.5 rounded-xl bg-white dark:bg-[#0B1730] border border-[#90CAF9]/70 dark:border-[#244785] px-3 py-1">
                              <Video className="w-3.5 h-3.5 text-[#2196F3]" />
                              <span>{getLocalizedText(course, "classPlatform", lang, "")}</span>
                            </span>
                          </div>

                          {Array.isArray(course.courseModes) && course.courseModes.length > 0 && (
                            <div className="flex flex-wrap items-center gap-1.5">
                              {course.courseModes.map((modeLabel) => (
                                <span
                                  key={modeLabel}
                                  className="inline-flex items-center gap-1 rounded-full bg-[#E3F2FD] dark:bg-[#162C54] border border-[#90CAF9]/70 dark:border-[#244785] px-2.5 py-0.5 text-[10px] font-extrabold text-[#0D47A1] dark:text-[#90CAF9]"
                                >
                                  <Users className="w-3 h-3 text-[#2196F3]" />
                                  <span>{getCourseModeLabel(modeLabel, t)}</span>
                                </span>
                              ))}
                            </div>
                          )}

                          {isRejected && course.rejectionReason && (
                            <div className="rounded-xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800 px-3 py-2 text-[11px] text-rose-800 dark:text-rose-200">
                              <span className="font-bold">
                                {t("adminCourses.rejectionReasonLabel")}{" "}
                              </span>
                              {course.rejectionReason}
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Docked Footer */}
                      <div
                        className={`px-6 py-4 border-t border-[#90CAF9]/50 dark:border-[#1E3A6D] flex flex-wrap items-center justify-between gap-3 ${
                          isTinted ? "bg-white dark:bg-[#0F1F3D]" : "bg-[#F4F9FF]/80 dark:bg-[#13264A]"
                        }`}
                      >
                        <div>
                          <span className="text-[10px] font-semibold text-slate-500 dark:text-slate-400 block">
                            {t("adminCourses.hourlyFeeLabel")}
                          </span>
                          <span className="text-base sm:text-lg font-extrabold text-[#0D47A1] dark:text-[#90CAF9]">
                            {course.hourlyRate || course.fee}
                          </span>
                        </div>

                        <div className="flex flex-wrap items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => setSyllabusModalCourse(course)}
                            className="inline-flex items-center gap-1 rounded-xl border border-[#90CAF9] dark:border-[#244785] bg-white dark:bg-[#0B1730] hover:bg-[#E3F2FD] dark:hover:bg-[#162C54] px-3 py-1.5 text-xs font-bold text-[#0D47A1] dark:text-[#90CAF9] transition cursor-pointer"
                            title={t("adminCourses.viewSyllabusTitle")}
                          >
                            <Eye className="w-3.5 h-3.5 text-[#2196F3]" />
                            <span>{t("adminCourses.syllabusBtn")}</span>
                          </button>

                          <Link
                            href={buildUrl({ view: "edit", id: courseId })}
                            className="inline-flex items-center gap-1 rounded-xl bg-[#0D47A1] hover:bg-[#2196F3] px-3 py-1.5 text-xs font-bold text-white shadow-xs transition"
                            title={t("adminCourses.editCourseTitle")}
                          >
                            <Pencil className="w-3.5 h-3.5" />
                            <span>{t("common.edit")}</span>
                          </Link>

                          {!isApproved && (
                            <button
                              type="button"
                              disabled={isPending}
                              onClick={() => handleApproveAndPublish(courseId)}
                              className="inline-flex items-center gap-1 rounded-xl bg-emerald-600 hover:bg-emerald-700 px-3 py-1.5 text-xs font-bold text-white shadow-xs transition cursor-pointer disabled:opacity-50"
                              title={t("adminCourses.approvePublishBtn")}
                            >
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              <span>{t("adminCourses.approvePublishBtn")}</span>
                            </button>
                          )}

                          {isPendingStatus && (
                            <button
                              type="button"
                              disabled={isPending}
                              onClick={() => {
                                setRejectModalCourse(course);
                                setRejectReason("");
                              }}
                              className="inline-flex items-center gap-1 rounded-xl bg-rose-600 hover:bg-rose-700 px-3 py-1.5 text-xs font-bold text-white shadow-xs transition cursor-pointer disabled:opacity-50"
                              title={t("studentModal.rejectBtn")}
                            >
                              <XCircle className="w-3.5 h-3.5" />
                              <span>{t("studentModal.rejectBtn")}</span>
                            </button>
                          )}

                          <button
                            type="button"
                            disabled={isPending}
                            onClick={() => setDeleteModalCourse(course)}
                            className="inline-flex items-center justify-center rounded-xl border border-rose-200 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/50 hover:bg-rose-600 text-rose-600 dark:text-rose-400 hover:text-white p-1.5 transition cursor-pointer"
                            title={t("adminCourses.deletePermanentTitle")}
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>

      {/* MODAL 1: Syllabus & Details Viewer */}
      {syllabusModalCourse && (
        <div className="fixed inset-0 z-50 bg-[#072B66]/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-[#0F1F3D] rounded-3xl max-w-xl w-full border border-[#90CAF9] dark:border-[#244785] shadow-2xl overflow-hidden max-h-[88vh] flex flex-col">
            <div className="bg-gradient-to-r from-[#072B66] to-[#0D47A1] px-6 py-4 text-white flex items-center justify-between">
              <div>
                <span className="text-[10px] font-bold text-[#90CAF9] uppercase">
                  {getCourseDepartmentLabel(syllabusModalCourse.department, lang)}
                </span>
                <h3 className="text-base font-extrabold">
                  {getLocalizedText(syllabusModalCourse, "title", lang, "")}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSyllabusModalCourse(null)}
                aria-label={t("common.close")}
                className="rounded-lg bg-white/15 hover:bg-white/25 p-1.5 text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 space-y-4 overflow-y-auto text-xs">
              <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
                {getLocalizedText(syllabusModalCourse, "fullDesc", lang, "") ||
                  getLocalizedText(syllabusModalCourse, "shortDesc", lang, "")}
              </p>

              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-2xl bg-[#F4F9FF] dark:bg-[#13264A] border border-[#90CAF9]/60 dark:border-[#1E3A6D] p-3">
                  <span className="text-[10px] text-slate-500 dark:text-slate-400 block font-bold">
                    {t("adminCourses.instructorLabel")}
                  </span>
                  <span className="font-extrabold text-[#0D47A1] dark:text-white">
                    {getLocalizedText(syllabusModalCourse, "instructor", lang, "")}
                  </span>
                </div>
                <div className="rounded-2xl bg-[#F4F9FF] dark:bg-[#13264A] border border-[#90CAF9]/60 dark:border-[#1E3A6D] p-3">
                  <span className="text-[10px] text-slate-500 dark:text-slate-400 block font-bold">
                    {t("adminCourses.feeAndDurationLabel")}
                  </span>
                  <span className="font-extrabold text-[#0D47A1] dark:text-white">
                    {syllabusModalCourse.fee} &bull;{" "}
                    {getLocalizedText(syllabusModalCourse, "duration", lang, "")}
                  </span>
                </div>
              </div>

              <div>
                <h4 className="font-extrabold text-[#0D47A1] dark:text-[#90CAF9] mb-2 flex items-center gap-1.5">
                  <Layers className="w-4 h-4 text-[#2196F3]" />
                  <span>{t("adminCourses.syllabusHeading")}</span>
                </h4>
                <ul className="space-y-2 rounded-2xl bg-[#F4F9FF] dark:bg-[#13264A] border border-[#90CAF9]/50 dark:border-[#1E3A6D] p-4">
                  {getLocalizedList(syllabusModalCourse, "syllabus", lang, []).map(
                    (item, idx) => (
                    <li key={idx} className="flex items-start gap-2.5 text-slate-700 dark:text-slate-200">
                      <span className="h-5 w-5 shrink-0 rounded-md bg-[#0D47A1] text-white text-[10px] font-bold flex items-center justify-center">
                        {formatNumber(idx + 1)}
                      </span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="px-6 py-4 bg-[#F4F9FF] dark:bg-[#13264A] border-t border-[#90CAF9]/50 dark:border-[#1E3A6D] flex justify-end">
              <button
                type="button"
                onClick={() => setSyllabusModalCourse(null)}
                className="rounded-xl bg-[#0D47A1] hover:bg-[#2196F3] px-5 py-2 text-xs font-bold text-white transition cursor-pointer"
              >
                {t("common.close")}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 2: Reject Teacher Course with Reason */}
      {rejectModalCourse && (
        <div className="fixed inset-0 z-50 bg-[#072B66]/60 backdrop-blur-xs flex items-center justify-center p-4">
          <form
            onSubmit={handleConfirmReject}
            className="bg-white dark:bg-[#0F1F3D] rounded-3xl max-w-md w-full p-6 border border-rose-200 dark:border-rose-800 shadow-2xl space-y-4"
          >
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-[#1E3A6D] pb-3">
              <h3 className="text-sm font-extrabold text-rose-700 dark:text-rose-400 flex items-center gap-2">
                <XCircle className="w-4 h-4" />
                <span>{t("adminCourses.rejectModalTitle")}</span>
              </h3>
              <button
                type="button"
                onClick={() => setRejectModalCourse(null)}
                aria-label={t("common.close")}
                className="text-slate-400 hover:text-slate-600 dark:hover:text-white p-1 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              {t("adminCourses.courseLabel")}{" "}
              <span className="font-extrabold text-[#0D47A1] dark:text-white">
                {getLocalizedText(rejectModalCourse, "title", lang, "")}
              </span>
            </p>

            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-200">
                {t("adminCourses.rejectReasonField")}
              </label>
              <textarea
                rows={3}
                value={rejectReason}
                onChange={(e) => setRejectReason(e.target.value)}
                placeholder={t("adminCourses.rejectReasonPlaceholder")}
                className="w-full rounded-2xl border border-slate-300 dark:border-[#244785] bg-white dark:bg-[#13264A] text-slate-800 dark:text-white px-3.5 py-2.5 text-xs focus:outline-none focus:border-rose-500"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setRejectModalCourse(null)}
                className="rounded-xl border border-slate-300 dark:border-[#244785] px-4 py-2 text-xs font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-[#13264A] cursor-pointer"
              >
                {t("adminCourses.goBackBtn")}
              </button>
              <button
                type="submit"
                disabled={isPending}
                className="inline-flex items-center gap-1.5 rounded-xl bg-rose-600 hover:bg-rose-700 px-4 py-2 text-xs font-bold text-white shadow-xs transition cursor-pointer disabled:opacity-50"
              >
                {isPending && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                <span>{t("adminCourses.confirmRejectBtn")}</span>
              </button>
            </div>
          </form>
        </div>
      )}

      {/* MODAL 3: Delete Course Confirmation */}
      {deleteModalCourse && (
        <div className="fixed inset-0 z-50 bg-[#072B66]/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-[#0F1F3D] rounded-3xl max-w-md w-full p-6 border border-rose-200 dark:border-rose-800 shadow-2xl space-y-4">
            <div className="flex items-center gap-3">
              <div className="h-11 w-11 rounded-2xl bg-rose-100 dark:bg-rose-950/60 text-rose-600 dark:text-rose-400 flex items-center justify-center shrink-0">
                <Trash2 className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm font-extrabold text-rose-700 dark:text-rose-400">
                  {t("adminCourses.deleteModalTitle")}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  {t("adminCourses.deleteModalSub")}
                </p>
              </div>
            </div>

            <div className="rounded-2xl bg-[#F4F9FF] dark:bg-[#13264A] border border-[#90CAF9]/60 dark:border-[#1E3A6D] p-3.5 text-xs">
              <p className="font-extrabold text-[#0D47A1] dark:text-white">
                {getLocalizedText(deleteModalCourse, "title", lang, "")}
              </p>
              <p className="text-slate-500 dark:text-slate-400 mt-0.5">
                {getCourseDepartmentLabel(deleteModalCourse.department, lang)}
              </p>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setDeleteModalCourse(null)}
                className="rounded-xl border border-slate-300 dark:border-[#244785] px-4 py-2 text-xs font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-[#13264A] cursor-pointer"
              >
                {t("common.cancel")}
              </button>
              <button
                type="button"
                disabled={isPending}
                onClick={handleConfirmDelete}
                className="inline-flex items-center gap-1.5 rounded-xl bg-rose-600 hover:bg-rose-700 px-4 py-2 text-xs font-bold text-white shadow-xs transition cursor-pointer disabled:opacity-50"
              >
                {isPending && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                <span>{t("common.confirmDelete")}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
