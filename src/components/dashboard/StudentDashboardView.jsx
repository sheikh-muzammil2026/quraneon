"use client";

import { useState } from "react";
import Link from "next/link";
import {
  BookOpen,
  FileCheck,
  Award,
  CalendarDays,
  Clock,
  CheckCircle2,
  AlertCircle,
  XCircle,
  Send,
  RotateCcw,
  IdCard,
  FileSpreadsheet,
  Printer,
  ShieldCheck,
  Sparkles,
  Quote,
  MessageSquare,
  Layers,
  ArrowRightLeft,
  UserCheck,
} from "lucide-react";
import { toast } from "react-toastify";
import {
  getCurrentUser,
  getCourses,
  getAssignments,
  getSubmissions,
  submitAssignment,
  getMonthlyReports,
  initStore,
} from "@/lib/store";
import { siteConfig } from "@/config/siteConfig";
import { buildApiUrl, buildClientAuthHeaders } from "@/lib/api-client";
import QRCode from "react-qr-code";
import { useLanguage } from "@/context/LanguageContext";
import CountryFlag from "@/components/shared/CountryFlag";

export default function StudentDashboardView({
  section = "overview",
  sessionUser = null,
  initialEnrollments = [],
  initialTeacherAssignments = [],
  initialMonthlyReports = [],
  initialPublishedCourses = [],
}) {
  const { lang, t, formatNumber, formatDate } = useLanguage();
  const showSection = (name) => section === name;
  const [currentUser, setCurrentUser] = useState(sessionUser);
  const [allCourses, setAllCourses] = useState(() =>
    Array.isArray(initialPublishedCourses) && initialPublishedCourses.length > 0
      ? initialPublishedCourses
      : typeof window !== "undefined"
        ? getCourses()
        : []
  );
  const [assignments, setAssignments] = useState(() =>
    typeof window !== "undefined" ? getAssignments() : []
  );
  const [submissions, setSubmissions] = useState(() =>
    typeof window !== "undefined" ? getSubmissions() : []
  );
  const [monthlyReports, setMonthlyReports] = useState(initialMonthlyReports);
  const [dbEnrollments, setDbEnrollments] = useState(initialEnrollments);
  const [teacherAssignments, setTeacherAssignments] = useState(initialTeacherAssignments);

  // Assignment submission modal
  const [selectedAssign, setSelectedAssign] = useState(null);
  const [submitNote, setSubmitNote] = useState("");

  const brandName =
    lang === "bn"
      ? siteConfig.identity.name.bn
      : lang === "ar"
      ? siteConfig.identity.name.ar || siteConfig.identity.name.en
      : siteConfig.identity.name.en;

  const fetchRemoteData = async (email, sId) => {
    if (!email) return;
    try {
      const headers = buildClientAuthHeaders();
      const res = await fetch(
        buildApiUrl(`/api/course-enrollments?userEmail=${encodeURIComponent(email)}`),
        { headers }
      );
      const data = await res.json().catch(() => ({}));
      if (data.success && Array.isArray(data.enrollments)) {
        setDbEnrollments(data.enrollments);
      }

      try {
        const assignRes = await fetch(buildApiUrl("/api/teacher-student-assignments"), { headers });
        const assignData = await assignRes.json().catch(() => ({}));
        if (assignRes.ok && assignData.success && Array.isArray(assignData.assignments)) {
          setTeacherAssignments(assignData.assignments);
        }
      } catch (assignErr) {
        console.warn("Failed to fetch assigned teachers:", assignErr);
      }

      const repRes = await fetch(
        buildApiUrl(
          `/api/monthly-reports?studentEmail=${encodeURIComponent(email)}&studentId=${encodeURIComponent(sId || "")}`
        ),
        { headers }
      );
      const repData = await repRes.json().catch(() => ({}));
      if (repData.success && Array.isArray(repData.reports) && repData.reports.length > 0) {
        setMonthlyReports(repData.reports);
      } else {
        setMonthlyReports(getMonthlyReports(email));
      }
    } catch (err) {
      console.warn("Failed to fetch remote student data, using store fallback:", err);
      setMonthlyReports(getMonthlyReports(email));
    }
  };

  const refreshData = () => {
    initStore();
    const user = getCurrentUser() || sessionUser;
    setCurrentUser(user);
    if (allCourses.length === 0) setAllCourses(getCourses());
    setAssignments(getAssignments());
    setSubmissions(getSubmissions());
    if (user?.email) {
      fetchRemoteData(user.email, user.studentId);
    }
  };

  const approvedEnrollments = dbEnrollments.filter((e) => e.status === "approved");
  const pendingEnrollments = dbEnrollments.filter((e) => e.status === "pending");
  const rejectedEnrollments = dbEnrollments.filter((e) => e.status === "rejected");

  const studentId =
    currentUser?.studentId || approvedEnrollments.find((e) => e.studentId)?.studentId || null;

  const mySubmissions = submissions.filter(
    (s) => s.studentId === currentUser?.id || s.studentEmail === currentUser?.email
  );

  const enrolledCoursesCount = approvedEnrollments.length;
  const completedAssignmentsCount = mySubmissions.filter((s) => s.status === "graded").length;
  const averageGrade =
    completedAssignmentsCount > 0
      ? t("student.gradeMumtaz")
      : mySubmissions.length > 0
      ? t("student.gradeEvaluating")
      : t("student.gradeNotStarted");

  const totalTasks = assignments.length;
  const progressPercent =
    totalTasks > 0 ? Math.min(100, Math.round((mySubmissions.length / totalTasks) * 100)) : 0;

  const handleSubmitAssignment = (e) => {
    e.preventDefault();
    if (!selectedAssign) return;

    const res = submitAssignment({
      assignmentId: selectedAssign.id,
      assignmentTitle: selectedAssign.title,
      student: currentUser,
      courseId: selectedAssign.courseId,
      note: submitNote.trim() || t("student.defaultSubmitNote"),
    });

    if (res.success) {
      toast.success(t("student.submitSuccessToast"));
      setSelectedAssign(null);
      setSubmitNote("");
      refreshData();
    } else {
      toast.info(t("toasts.alreadySubmittedAssignment"));
    }
  };

  const activeReport = monthlyReports.length > 0 ? monthlyReports[0] : null;

  return (
    <div className="space-y-8">
      {/* Welcome Banner */}
      <div className="card-white flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="section-pill">{t("student.portalBadge")}</span>
            <span className="text-xs font-black text-white bg-[#0D47A1] dark:bg-[#2196F3] px-3.5 py-1 rounded-full shadow-xs flex items-center gap-1.5">
              <IdCard className="w-3.5 h-3.5 text-[#90CAF9] dark:text-white" />
              <span>
                {t("student.studentIdLabel", { id: studentId || t("student.idPending") })}
              </span>
            </span>
            <CountryFlag
              country={currentUser?.country}
              countryCode={currentUser?.countryCode}
              nationality={currentUser?.nationality}
              phone={currentUser?.phone}
              showName
              size="xs"
              variant="pill"
            />
          </div>
          <h1 className="page-title-main">
            {t("student.welcomeHeading", {
              name: currentUser?.name || t("student.defaultStudentName"),
            })}
          </h1>
          <p className="page-subtitle-muted">
            {t("student.subtitle", { brand: brandName })}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <Link
            href="/dashboard/student/conduct"
            className="btn-outline flex items-center gap-1.5"
          >
            <ShieldCheck className="w-4 h-4 text-[#2196F3] dark:text-[#64B5F6]" />
            <span>{t("student.conductBtn")}</span>
          </Link>
          <Link
            href="/dashboard/student/monthly-report"
            className="btn-accent flex items-center gap-2"
          >
            <FileSpreadsheet className="w-4 h-4" />
            <span>{t("student.monthlyReportBtn")}</span>
          </Link>
          <Link
            href="/dashboard/student/assignments"
            className="btn-primary flex items-center gap-2"
          >
            <FileCheck className="w-4 h-4 text-[#90CAF9]" />
            <span>{t("student.assignmentsBtn")}</span>
          </Link>
        </div>
      </div>

      {/* Overview Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
        <div className="card-white flex items-center gap-4">
          <div className="icon-box-primary">
            <BookOpen className="w-6 h-6 text-[#0D47A1] dark:text-[#90CAF9]" />
          </div>
          <div>
            <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              {t("student.kpiApprovedCourses")}
            </p>
            <h3 className="text-2xl font-black text-[#0D47A1] dark:text-white mt-0.5">
              {formatNumber(enrolledCoursesCount)}
            </h3>
          </div>
        </div>

        <div className="card-white flex items-center gap-4">
          <div className="icon-box-primary bg-sky-50 dark:bg-[#162C54] text-[#2196F3] dark:text-[#64B5F6]">
            <FileCheck className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              {t("student.kpiSubmittedAssigns")}
            </p>
            <h3 className="text-2xl font-black text-[#2196F3] dark:text-[#64B5F6] mt-0.5">
              {formatNumber(mySubmissions.length)}
            </h3>
          </div>
        </div>

        <div className="card-white flex items-center gap-4">
          <div className="icon-box-primary bg-amber-50 dark:bg-amber-950/50 text-amber-600 dark:text-amber-400 border-amber-200 dark:border-amber-800/60">
            <Award className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              {t("student.kpiOverallPerf")}
            </p>
            <h3 className="text-xl font-black text-amber-600 dark:text-amber-400 mt-0.5">
              {averageGrade}
            </h3>
          </div>
        </div>
      </div>

      {/* Overall Progress Tracker */}
      <div className="card-white space-y-2">
        <div className="flex justify-between items-center text-xs">
          <span className="font-bold text-[#0D47A1] dark:text-white">
            {t("student.progressHeading")}
          </span>
          <span className="font-extrabold text-[#2196F3] dark:text-[#64B5F6]">
            {t("student.progressPercentLabel", { percent: formatNumber(progressPercent) })}
          </span>
        </div>
        <div className="w-full bg-[#E3F2FD] dark:bg-[#0B1730] border border-[#90CAF9]/60 dark:border-[#1E3A6D] h-3 rounded-full overflow-hidden">
          <div
            className="bg-gradient-to-r from-[#0D47A1] to-[#2196F3] h-full transition-all duration-500 rounded-full"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
      </div>

      {/* Quick Submenu Shortcut Cards on Overview */}
      {section === "overview" && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {[
            {
              title: t("student.scCoursesTitle"),
              desc: t("student.scCoursesDesc"),
              href: "/dashboard/student/my-courses",
              icon: BookOpen,
            },
            {
              title: t("student.scBrowseTitle"),
              desc: t("student.scBrowseDesc"),
              href: "/dashboard/student/available-courses",
              icon: Sparkles,
            },
            {
              title: t("student.scAssignTitle"),
              desc: t("student.scAssignDesc"),
              href: "/dashboard/student/assignments",
              icon: FileCheck,
            },
            {
              title: t("student.scReportTitle"),
              desc: t("student.scReportDesc"),
              href: "/dashboard/student/monthly-report",
              icon: FileSpreadsheet,
            },
            {
              title: t("student.scConductTitle"),
              desc: t("student.scConductDesc"),
              href: "/dashboard/student/conduct",
              icon: ShieldCheck,
            },
          ].map((card) => {
            const CardIcon = card.icon;
            return (
              <Link
                key={card.href}
                href={card.href}
                className="card-white p-4 hover:border-[#2196F3] hover:shadow-md transition flex items-start gap-3 group"
              >
                <div className="w-10 h-10 rounded-xl bg-[#E3F2FD] dark:bg-[#162C54] border border-[#90CAF9]/70 dark:border-[#244785] text-[#0D47A1] dark:text-[#90CAF9] flex items-center justify-center shrink-0 group-hover:bg-[#0D47A1] dark:group-hover:bg-[#2196F3] group-hover:text-white transition">
                  <CardIcon className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <h3 className="text-sm font-extrabold text-[#0D47A1] dark:text-white group-hover:text-[#2196F3] dark:group-hover:text-[#64B5F6] transition">
                    {card.title}
                  </h3>
                  <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5 leading-relaxed">
                    {card.desc}
                  </p>
                </div>
              </Link>
            );
          })}
        </div>
      )}

      {/* SECTION: Monthly Verified Parent Report */}
      {showSection("monthly-report") && (
        <>
          <div
            id="monthly-report"
            className="card-white space-y-6 scroll-mt-6 border-2 border-[#90CAF9] dark:border-[#244785]"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-slate-200 dark:border-[#1E3A6D] gap-3">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="p-2 bg-emerald-50 dark:bg-emerald-950/50 rounded-lg text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800/60">
                    <ShieldCheck className="w-5 h-5" />
                  </span>
                  <div>
                    <span className="text-[10px] font-black uppercase tracking-wider text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/50 px-2 py-0.5 rounded border border-emerald-200 dark:border-emerald-800/60">
                      {t("student.verifiedCopyBadge")}
                    </span>
                    <h2 className="text-lg font-black text-[#0D47A1] dark:text-white mt-0.5">
                      {t("student.monthlyReportHeading")}
                    </h2>
                  </div>
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-400">
                  {t("student.monthlyReportSub")}
                </p>
              </div>

              {activeReport && (
                <button
                  onClick={() => window.print()}
                  className="btn-outline flex items-center gap-1.5 self-start sm:self-auto cursor-pointer print:hidden"
                >
                  <Printer className="w-4 h-4 text-[#0D47A1] dark:text-[#90CAF9]" />
                  <span>{t("student.printReportBtn")}</span>
                </button>
              )}
            </div>

            {!activeReport ? (
              <div className="card-ice p-8 text-center space-y-3 border border-[#90CAF9]/80 dark:border-[#1E3A6D] rounded-2xl">
                <ShieldCheck className="w-10 h-10 text-[#90CAF9] dark:text-[#64B5F6] mx-auto" />
                <h3 className="text-sm font-bold text-[#0D47A1] dark:text-white">
                  {t("student.noReportTitle")}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 max-w-md mx-auto">
                  {t("student.noReportDesc")}
                </p>
              </div>
            ) : (
              <div className="card-ice p-6 space-y-6 border border-[#90CAF9]/80 dark:border-[#1E3A6D] rounded-2xl">
                {/* Header Metadata */}
                <div className="flex flex-col md:flex-row md:items-center justify-between pb-4 border-b border-[#90CAF9]/40 dark:border-[#1E3A6D] gap-4">
                  <div>
                    <p className="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase">
                      {t("student.institutionLabel")}
                    </p>
                    <h3 className="text-sm font-black text-[#0D47A1] dark:text-white">
                      {brandName}
                    </h3>
                    <p className="text-xs text-slate-600 dark:text-slate-400">
                      {siteConfig.identity.name.en} &bull; {siteConfig.presence.mode}
                    </p>
                  </div>

                  <div className="text-start md:text-end space-y-0.5 text-xs">
                    <p className="font-bold text-slate-800 dark:text-slate-100">
                      {t("student.evalMonthPrefix")}{" "}
                      <span className="text-[#0D47A1] dark:text-[#90CAF9]">
                        {activeReport.month}
                      </span>
                    </p>
                    <p className="text-slate-600 dark:text-slate-300">
                      {t("student.studentNamePrefix")}{" "}
                      <span className="font-bold">{activeReport.studentName}</span>
                    </p>
                    <p className="text-slate-600 dark:text-slate-300 font-mono">
                      {t("student.idPrefix")}{" "}
                      <span className="font-bold text-[#0D47A1] dark:text-[#90CAF9]" dir="ltr">
                        {activeReport.studentId || studentId || "—"}
                      </span>
                    </p>
                  </div>
                </div>

                {/* Metrics Grid */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                  <div className="bg-white dark:bg-[#0F1F3D] p-4 rounded-xl border border-slate-200 dark:border-[#1E3A6D] shadow-2xs">
                    <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                      {t("student.metricAttRate")}
                    </p>
                    <h4 className="text-xl font-black text-emerald-700 dark:text-emerald-400 mt-1">
                      {activeReport.attendanceRate || "100%"}
                    </h4>
                    <p className="text-[10px] text-slate-500 dark:text-slate-400 mt-0.5">
                      {t("student.classesCompletedSub", {
                        attended: formatNumber(activeReport.attendedClasses || 0),
                        total: formatNumber(activeReport.totalClasses || 0),
                      })}
                    </p>
                  </div>

                  <div className="bg-white dark:bg-[#0F1F3D] p-4 rounded-xl border border-slate-200 dark:border-[#1E3A6D] shadow-2xs">
                    <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                      {t("student.metricTajweed")}
                    </p>
                    <h4 className="text-base font-black text-[#0D47A1] dark:text-white mt-1">
                      {activeReport.tajweedAccuracy || t("student.tajweedDefault")}
                    </h4>
                    <p className="text-[10px] text-slate-500 dark:text-slate-400 mt-0.5">
                      {t("student.tajweedSub")}
                    </p>
                  </div>

                  <div className="bg-white dark:bg-[#0F1F3D] p-4 rounded-xl border border-slate-200 dark:border-[#1E3A6D] shadow-2xs">
                    <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                      {t("student.metricHomework")}
                    </p>
                    <h4 className="text-xl font-black text-[#2196F3] dark:text-[#64B5F6] mt-1">
                      {activeReport.homeworkScore || "—"}
                    </h4>
                    <p className="text-[10px] text-slate-500 dark:text-slate-400 mt-0.5">
                      {t("student.homeworkSub")}
                    </p>
                  </div>

                  <div className="bg-white dark:bg-[#0F1F3D] p-4 rounded-xl border border-slate-200 dark:border-[#1E3A6D] shadow-2xs">
                    <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                      {t("student.metricOverallGrade")}
                    </p>
                    <h4 className="text-xl font-black text-amber-600 dark:text-amber-400 mt-1">
                      {activeReport.overallGrade || t("student.gradeMumtaz")}
                    </h4>
                    <p className="text-[10px] text-slate-500 dark:text-slate-400 mt-0.5">
                      {activeReport.punctualityStatus || t("student.punctualityDefault")}
                    </p>
                  </div>
                </div>

                {/* Hifz / Lesson Revision Details */}
                {activeReport.hifzRevision && (
                  <div className="bg-white dark:bg-[#0F1F3D] p-4 rounded-xl border border-slate-200 dark:border-[#1E3A6D] space-y-1">
                    <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                      {t("student.hifzRevisionLabel")}
                    </span>
                    <p className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                      {activeReport.hifzRevision}
                    </p>
                  </div>
                )}

                {/* Current Hifz / Surah Handoff Position & Detailed Lesson Logs */}
                {(activeReport.currentSurah ||
                  activeReport.currentHifzPage ||
                  activeReport.currentAyah ||
                  (Array.isArray(activeReport.lessonLogs) && activeReport.lessonLogs.length > 0)) && (
                  <div className="bg-white dark:bg-[#0F1F3D] p-4 rounded-xl border border-[#90CAF9]/60 dark:border-[#1E3A6D] space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-[11px] font-extrabold text-[#0D47A1] dark:text-[#90CAF9] uppercase tracking-wider">
                        {t("monthlyReport.lessonLogsHeading")}
                      </span>
                      <div className="flex flex-wrap items-center gap-1.5 text-[10px] font-bold">
                        {activeReport.currentSurah && (
                          <span className="px-2 py-0.5 rounded-full bg-[#E3F2FD] dark:bg-[#162C54] text-[#0D47A1] dark:text-[#90CAF9]">
                            {t("monthlyReport.currentSurahLabel")}: {activeReport.currentSurah}
                          </span>
                        )}
                        {activeReport.currentHifzPage && (
                          <span dir="ltr" className="px-2 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 font-mono">
                            {t("monthlyReport.pageShort")}: {activeReport.currentHifzPage}
                          </span>
                        )}
                        {activeReport.currentAyah && (
                          <span dir="ltr" className="px-2 py-0.5 rounded-full bg-amber-50 dark:bg-amber-950/50 text-amber-700 dark:text-amber-300 font-mono">
                            {t("monthlyReport.ayahShort")}: {activeReport.currentAyah}
                          </span>
                        )}
                      </div>
                    </div>

                    {Array.isArray(activeReport.lessonLogs) && activeReport.lessonLogs.length > 0 && (
                      <div className="overflow-x-auto border border-slate-200 dark:border-[#1E3A6D] rounded-xl">
                        <table className="w-full text-start text-[11px]">
                          <thead className="bg-[#E3F2FD] dark:bg-[#13264A] text-[#0D47A1] dark:text-[#90CAF9] font-bold">
                            <tr>
                              <th className="p-2 text-start">{t("monthlyReport.colDate")}</th>
                              <th className="p-2 text-start">{t("monthlyReport.colTopic")}</th>
                              <th className="p-2 text-start">{t("monthlyReport.colDuration")}</th>
                              <th className="p-2 text-start">{t("monthlyReport.colSurah")}</th>
                              <th className="p-2 text-start">{t("monthlyReport.colHifzPages")}</th>
                              <th className="p-2 text-start">{t("monthlyReport.colAyahs")}</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100 dark:divide-[#1E3A6D]">
                            {activeReport.lessonLogs.map((log, lIdx) => (
                              <tr key={lIdx}>
                                <td className="p-2 font-mono" dir="ltr">{log.date || "—"}</td>
                                <td className="p-2 font-semibold text-slate-800 dark:text-white">{log.lessonTopic || "—"}</td>
                                <td className="p-2 font-mono" dir="ltr">
                                  {formatNumber(log.durationMinutes || 0)} {t("monthlyReport.minUnit")}
                                </td>
                                <td className="p-2 font-bold text-[#0D47A1] dark:text-[#90CAF9]">{log.surahName || "—"}</td>
                                <td className="p-2 font-mono" dir="ltr">
                                  {log.hifzPageFrom || log.hifzPageTo
                                    ? `${log.hifzPageFrom || "?"}-${log.hifzPageTo || log.hifzPageFrom || "?"}`
                                    : "—"}
                                </td>
                                <td className="p-2 font-mono" dir="ltr">
                                  {log.ayahFrom || log.ayahTo
                                    ? `${log.ayahFrom || "?"}-${log.ayahTo || log.ayahFrom || "?"}`
                                    : "—"}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>
                )}

                {/* Teacher's Remarks */}
                {activeReport.teacherRemarks && (
                  <div className="bg-white dark:bg-[#0F1F3D] p-4 rounded-xl border border-slate-200 dark:border-[#1E3A6D] space-y-2">
                    <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5 text-[#2196F3] dark:text-[#64B5F6]" />
                      <span>{t("student.teacherRemarksHeading")}</span>
                    </span>
                    <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed italic bg-slate-50/60 dark:bg-[#13264A] p-3 rounded-lg border border-slate-100 dark:border-[#1E3A6D]">
                      &ldquo;{activeReport.teacherRemarks}&rdquo;
                    </p>
                  </div>
                )}

                {/* Verification, QR Code & Seal Footer */}
                <div className="pt-4 border-t border-[#90CAF9]/40 dark:border-[#1E3A6D] flex flex-col sm:flex-row items-start sm:items-center justify-between text-xs text-slate-600 dark:text-slate-300 gap-4">
                  <div className="space-y-0.5">
                    <p className="font-bold text-[#0D47A1] dark:text-white">
                      {t("student.evaluatorPrefix")}{" "}
                      {activeReport.teacherName || siteConfig.identity.founder.nameEn}
                    </p>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">
                      {t("student.verifierPrefix")}{" "}
                      {activeReport.verifiedBy || t("student.defaultVerifier")}
                    </p>
                    <p className="text-[10px] text-slate-400 font-mono" dir="ltr">
                      {t("student.idPrefix")}{" "}
                      {activeReport.reportSerial || activeReport._id || activeReport.id || "—"}
                    </p>
                  </div>

                  {/* Dynamic QR Code & Digital Verification Seal */}
                  <div className="flex items-center gap-3">
                    <div className="bg-white p-1.5 rounded-xl border border-slate-200 shadow-2xs flex flex-col items-center">
                      <QRCode
                        value={`${
                          typeof window !== "undefined" && window.location?.origin
                            ? window.location.origin
                            : siteConfig.identity.siteUrl
                        }/verify/${encodeURIComponent(
                          activeReport.reportSerial || activeReport._id || activeReport.id || ""
                        )}`}
                        size={58}
                        level="M"
                      />
                      <span className="text-[8px] font-bold text-slate-500 mt-1 uppercase tracking-wider">
                        {t("student.qrVerifyLabel")}
                      </span>
                    </div>

                    <div className="flex items-center gap-2 bg-emerald-50 dark:bg-emerald-950/50 px-3.5 py-2 rounded-xl border border-emerald-200 dark:border-emerald-800/60 text-emerald-800 dark:text-emerald-300 font-bold text-xs">
                      <ShieldCheck className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                      <div>
                        <div>{t("student.digitallyVerifiedTitle")}</div>
                        <div className="text-[10px] font-normal text-emerald-700 dark:text-emerald-400">
                          {brandName}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          <style jsx global>{`
            @media print {
              body * {
                visibility: hidden;
              }
              #monthly-report,
              #monthly-report * {
                visibility: visible;
              }
              #monthly-report {
                position: absolute;
                left: 0;
                top: 0;
                width: 100%;
                margin: 0;
                padding: 24px;
                background: white !important;
                color: #0f172a !important;
                border: 2px solid #0d47a1 !important;
                border-radius: 16px;
                page-break-inside: avoid;
              }
              #monthly-report button {
                display: none !important;
              }
            }
          `}</style>
        </>
      )}

      {/* SECTION: Rejected Enrollment Requests */}
      {(showSection("overview") || showSection("my-courses")) &&
        rejectedEnrollments.length > 0 && (
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <XCircle className="w-5 h-5 text-rose-600 dark:text-rose-400" />
              <h2 className="text-lg font-black text-rose-700 dark:text-rose-400">
                {t("student.rejectedHeading")}
              </h2>
            </div>

            <div className="space-y-3">
              {rejectedEnrollments.map((enr) => (
                <div
                  key={enr._id || enr.id}
                  className="bg-rose-50/70 dark:bg-rose-950/30 rounded-xl border-2 border-rose-200 dark:border-rose-800/60 p-5 shadow-soft flex flex-col md:flex-row md:items-center justify-between gap-4"
                >
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="badge-danger">{t("student.rejectedBadge")}</span>
                      <span className="text-xs text-slate-500 dark:text-slate-400">
                        {t("student.appliedDatePrefix")} {formatDate(enr.appliedAt)}
                      </span>
                    </div>

                    <h3 className="text-base font-bold text-slate-800 dark:text-white">
                      {enr.courseTitle}
                    </h3>

                    <div className="bg-white/90 dark:bg-[#0F1F3D] border border-rose-200 dark:border-rose-800/60 rounded-lg p-3 text-xs text-rose-900 dark:text-rose-200 mt-2">
                      <p className="font-bold text-rose-800 dark:text-rose-300 flex items-center gap-1.5 mb-1">
                        <AlertCircle className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0" />
                        <span>{t("student.adminFeedbackHeading")}</span>
                      </p>
                      <p className="italic ps-5">
                        &ldquo;{enr.adminFeedback || t("student.defaultRejectFeedback")}&rdquo;
                      </p>
                    </div>
                  </div>

                  <div className="shrink-0 flex items-center">
                    <Link
                      href={`/courses/${enr.courseSlug || "course-1"}`}
                      className="btn-primary flex items-center gap-1.5"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span>{t("student.reapplyBtn")}</span>
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

      {/* SECTION: Pending Applications */}
      {(showSection("overview") || showSection("my-courses")) &&
        pendingEnrollments.length > 0 && (
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <Clock className="w-5 h-5 text-amber-600 dark:text-amber-400" />
              <h2 className="text-lg font-black text-amber-700 dark:text-amber-400">
                {t("student.pendingHeading")}
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {pendingEnrollments.map((enr) => (
                <div
                  key={enr._id || enr.id}
                  className="bg-amber-50/60 dark:bg-amber-950/30 rounded-xl border border-amber-200 dark:border-amber-800/60 p-5 shadow-soft space-y-3"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="badge-pending">{t("student.pendingBadge")}</span>
                      <h3 className="font-bold text-base text-slate-800 dark:text-white mt-2">
                        {enr.courseTitle}
                      </h3>
                    </div>
                    <Clock className="w-5 h-5 text-amber-500 shrink-0" />
                  </div>

                  <p className="text-xs text-slate-600 dark:text-slate-300">
                    {t("student.pendingDesc")}
                  </p>

                  <div className="pt-2 border-t border-amber-200/80 dark:border-amber-800/60 flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
                    <span>
                      {t("student.appliedOnPrefix")} {formatDate(enr.appliedAt)}
                    </span>
                    <Link
                      href={`/courses/${enr.courseSlug || "course-1"}`}
                      className="text-[#0D47A1] dark:text-[#90CAF9] font-bold hover:underline"
                    >
                      {t("student.courseDetailsLink")}
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

      {/* SECTION: My Assigned Teachers & Batches */}
      {(showSection("overview") || showSection("my-courses")) && (
        <div id="my-teachers" className="space-y-4 scroll-mt-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-lg font-black text-[#0D47A1] dark:text-white flex items-center gap-2">
              <UserCheck className="w-5 h-5 text-[#2196F3] dark:text-[#64B5F6]" />
              <span>{t("student.myTeachersHeading")}</span>
            </h2>
            <span className="text-xs text-slate-500 dark:text-slate-400">
              {t("student.myTeachersSub")}
            </span>
          </div>

          {teacherAssignments.length === 0 ? (
            <div className="card-white p-6 text-center space-y-2 border-dashed">
              <Layers className="w-8 h-8 text-[#90CAF9] dark:text-[#64B5F6] mx-auto" />
              <p className="text-xs font-bold text-[#0D47A1] dark:text-white">
                {t("student.noTeacherAssignedTitle")}
              </p>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                {t("student.noTeacherAssignedDesc")}
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {teacherAssignments.map((assign) => {
                const isOneToOne = assign.type === "one_to_one";
                return (
                  <div
                    key={assign._id || assign.id}
                    className="card-white flex flex-col justify-between gap-4 border border-[#90CAF9]/70 dark:border-[#1E3A6D] hover:border-[#2196F3] transition"
                  >
                    <div className="space-y-2.5">
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className={`inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-0.5 rounded-full border ${
                            isOneToOne
                              ? "bg-indigo-50 dark:bg-indigo-950/50 text-indigo-700 dark:text-indigo-300 border-indigo-200 dark:border-indigo-800/60"
                              : "bg-[#E3F2FD] dark:bg-[#162C54] text-[#0D47A1] dark:text-[#90CAF9] border-[#90CAF9]/60 dark:border-[#244785]"
                          }`}
                        >
                          {isOneToOne ? (
                            <ArrowRightLeft className="w-3 h-3" />
                          ) : (
                            <Layers className="w-3 h-3" />
                          )}
                          <span>
                            {isOneToOne
                              ? t("student.oneToOneLabel")
                              : assign.name || t("student.batchLabel")}
                          </span>
                        </span>
                        <span className="text-[10px] font-bold text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800/60 px-2 py-0.5 rounded-full">
                          {t("student.messagingActiveBadge")}
                        </span>
                      </div>

                      <div className="rounded-xl bg-[#F8FBFF] dark:bg-[#13264A] border border-[#90CAF9]/45 dark:border-[#1E3A6D] p-3 flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-[#0D47A1] dark:bg-[#2196F3] text-white font-extrabold flex items-center justify-center shrink-0">
                          {(assign.teacherName || "T").charAt(0).toUpperCase()}
                        </div>
                        <div className="min-w-0">
                          <p className="text-[10px] font-bold text-slate-400">
                            {t("student.assignedTeacherLabel")}
                          </p>
                          <p className="text-sm font-extrabold text-[#072B66] dark:text-white truncate">
                            {assign.teacherName}
                          </p>
                          {assign.teacherEmail && (
                            <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate" dir="ltr">
                              {assign.teacherEmail}
                            </p>
                          )}
                        </div>
                      </div>

                      {(assign.courseTitle || assign.schedule) && (
                        <div className="text-xs text-slate-600 dark:text-slate-300 space-y-1">
                          {assign.courseTitle && (
                            <p className="flex items-center gap-1.5">
                              <BookOpen className="w-3.5 h-3.5 text-[#2196F3] dark:text-[#64B5F6] shrink-0" />
                              <span className="font-semibold text-[#072B66] dark:text-white">
                                {assign.courseTitle}
                              </span>
                            </p>
                          )}
                          {assign.schedule && (
                            <p className="flex items-center gap-1.5">
                              <Clock className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                              <span>{assign.schedule}</span>
                            </p>
                          )}
                        </div>
                      )}
                    </div>

                    <div className="pt-3 border-t border-slate-100 dark:border-[#1E3A6D] flex items-center justify-between gap-2">
                      <Link
                        href={`/dashboard/messages?contactId=${encodeURIComponent(assign.teacherId)}`}
                        className="btn-primary py-2 px-3.5 text-xs flex items-center gap-1.5 w-full sm:w-auto justify-center"
                      >
                        <MessageSquare className="w-3.5 h-3.5 text-[#90CAF9]" />
                        <span>{t("student.messageTeacherBtn")}</span>
                      </Link>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* SECTION: My Enrolled Courses */}
      {(showSection("overview") || showSection("my-courses")) && (
        <div id="my-courses" className="space-y-5 scroll-mt-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 pb-4 border-b border-[#90CAF9]/50 dark:border-[#1E3A6D]">
            <div className="space-y-1.5">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white dark:bg-[#0F1F3D] border border-[#90CAF9]/80 dark:border-[#1E3A6D] px-3 py-1 text-[11px] font-bold text-[#0D47A1] dark:text-[#90CAF9] shadow-2xs">
                <Sparkles className="w-3.5 h-3.5 text-[#2196F3] dark:text-[#64B5F6]" />
                <span>{t("student.activeBatchBadge")}</span>
              </span>
              <h2 className="text-xl sm:text-2xl font-black text-[#072B66] dark:text-white tracking-tight">
                {t("student.myCoursesStart")}{" "}
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#0D47A1] to-[#2196F3] dark:from-[#90CAF9] dark:to-[#64B5F6]">
                  {t("student.myCoursesHighlight")}
                </span>
              </h2>
            </div>
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E3F2FD] dark:bg-[#162C54] border border-[#90CAF9]/80 dark:border-[#244785] px-3.5 py-1 text-xs font-extrabold text-[#0D47A1] dark:text-[#90CAF9]">
                <BookOpen className="w-3.5 h-3.5 text-[#2196F3] dark:text-[#64B5F6]" />
                <span>
                  {t("student.activeCoursesCountBadge", {
                    count: formatNumber(approvedEnrollments.length),
                  })}
                </span>
              </span>
            </div>
          </div>

          {approvedEnrollments.length === 0 ? (
            <div className="rounded-3xl bg-white dark:bg-[#0F1F3D] border border-dashed border-[#90CAF9] dark:border-[#244785] p-8 sm:p-10 text-center space-y-3 shadow-[0_18px_40px_-15px_rgba(13,71,161,0.1)]">
              <div className="w-14 h-14 rounded-2xl bg-[#E3F2FD] dark:bg-[#162C54] text-[#0D47A1] dark:text-[#90CAF9] flex items-center justify-center mx-auto">
                <BookOpen className="w-7 h-7 text-[#2196F3] dark:text-[#64B5F6]" />
              </div>
              <h3 className="text-base font-extrabold text-[#072B66] dark:text-white">
                {t("student.noEnrolledTitle")}
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-400 max-w-md mx-auto leading-relaxed">
                {t("student.noEnrolledDesc")}
              </p>
              <div className="pt-2">
                <Link
                  href="/dashboard/student/available-courses"
                  className="btn-primary inline-flex items-center gap-2 text-xs py-2.5 px-5"
                >
                  <BookOpen className="w-4 h-4" />
                  <span>{t("student.browseAllCoursesBtn")}</span>
                </Link>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {approvedEnrollments.map((enr, idx) => {
                const matchedAssign = teacherAssignments.find(
                  (a) =>
                    (enr.courseSlug && a.courseSlug === enr.courseSlug) ||
                    (enr.courseTitle && a.courseTitle === enr.courseTitle)
                );
                const matchedCourse = allCourses.find(
                  (c) =>
                    (enr.courseSlug && (c.slug === enr.courseSlug || c.id === enr.courseSlug)) ||
                    (enr.courseTitle && (c.titleBn === enr.courseTitle || c.title === enr.courseTitle))
                );
                const scheduleText =
                  enr.preferredSchedule ||
                  matchedAssign?.schedule ||
                  matchedCourse?.schedule ||
                  t("student.defaultSchedule");
                const daysText =
                  enr.preferredDays ||
                  matchedAssign?.days ||
                  matchedCourse?.duration ||
                  t("student.defaultDays");
                const batchLabel = matchedAssign
                  ? matchedAssign.type === "one_to_one"
                    ? t("student.oneToOneLabel")
                    : matchedAssign.name || t("student.batchLabel")
                  : t("student.defaultBatch");
                const displayProgress =
                  typeof activeReport?.attendanceRate === "number" &&
                  activeReport.attendanceRate > 0
                    ? Math.min(100, Math.round(activeReport.attendanceRate))
                    : progressPercent;
                const progressLabel =
                  typeof activeReport?.attendanceRate === "number" &&
                  activeReport.attendanceRate > 0
                    ? t("student.classProgressLabel")
                    : t("student.assignProgressLabel");

                return (
                  <article
                    key={enr._id || enr.id}
                    className="rounded-3xl bg-white dark:bg-[#0F1F3D] border border-[#90CAF9]/75 dark:border-[#1E3A6D] shadow-[0_18px_40px_-15px_rgba(13,71,161,0.14)] hover:border-[#2196F3] hover:-translate-y-1 transition-all duration-300 overflow-hidden flex flex-col justify-between"
                  >
                    <div className="p-6 space-y-4">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span className="inline-flex h-7 w-7 items-center justify-center rounded-xl bg-[#072B66] dark:bg-[#2196F3] text-xs font-extrabold text-white shadow-2xs">
                            {formatNumber(idx + 1)}
                          </span>
                          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800/60 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700 dark:text-emerald-300">
                            <CheckCircle2 className="w-3 h-3" />
                            <span>{t("student.enrollmentActiveBadge")}</span>
                          </span>
                        </div>
                        {studentId && (
                          <span
                            className="text-[11px] font-mono font-extrabold text-[#0D47A1] dark:text-[#90CAF9] bg-[#E3F2FD] dark:bg-[#162C54] px-2.5 py-0.5 rounded-full border border-[#90CAF9]/70 dark:border-[#244785]"
                            dir="ltr"
                          >
                            {t("student.idPrefix")} {studentId}
                          </span>
                        )}
                      </div>

                      <div className="space-y-1">
                        <h3 className="font-extrabold text-base sm:text-lg text-[#072B66] dark:text-white leading-snug">
                          {enr.courseTitle}
                        </h3>
                        <p className="text-xs text-slate-500 dark:text-slate-400 flex flex-wrap items-center gap-x-2 gap-y-0.5">
                          <span>
                            {t("student.enrolledDatePrefix")}{" "}
                            <strong className="text-slate-700 dark:text-slate-200">
                              {formatDate(enr.approvedAt || enr.appliedAt)}
                            </strong>
                          </span>
                          <span className="text-slate-300 dark:text-slate-600">•</span>
                          <span className="font-semibold text-[#0D47A1] dark:text-[#90CAF9]">
                            {batchLabel}
                          </span>
                        </p>
                      </div>

                      <div className="rounded-2xl bg-[#F4F9FF] dark:bg-[#13264A] border border-[#90CAF9]/60 dark:border-[#1E3A6D] p-4 space-y-3">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
                          <div className="flex items-start gap-2">
                            <CalendarDays className="w-4 h-4 text-[#2196F3] dark:text-[#64B5F6] shrink-0 mt-0.5" />
                            <div className="min-w-0">
                              <span className="text-[10px] font-bold text-slate-500 dark:text-slate-400 block">
                                {t("student.routineTimeLabel")}
                              </span>
                              <span className="font-bold text-[#072B66] dark:text-white block truncate">
                                {scheduleText}
                              </span>
                            </div>
                          </div>

                          <div className="flex items-start gap-2">
                            <Clock className="w-4 h-4 text-[#0D47A1] dark:text-[#90CAF9] shrink-0 mt-0.5" />
                            <div className="min-w-0">
                              <span className="text-[10px] font-bold text-slate-500 dark:text-slate-400 block">
                                {matchedAssign?.teacherName
                                  ? t("student.assignedTeacherLabel")
                                  : t("student.weeklyDaysLabel")}
                              </span>
                              <span className="font-bold text-[#072B66] dark:text-white block truncate">
                                {matchedAssign?.teacherName || daysText}
                              </span>
                            </div>
                          </div>
                        </div>

                        <div className="pt-2 border-t border-[#90CAF9]/40 dark:border-[#1E3A6D] space-y-1.5">
                          <div className="flex items-center justify-between text-[11px]">
                            <span className="font-bold text-[#0D47A1] dark:text-[#90CAF9]">
                              {progressLabel}
                            </span>
                            <span className="font-extrabold text-[#072B66] dark:text-white font-ubuntu-sans">
                              {formatNumber(displayProgress)}%
                            </span>
                          </div>
                          <div className="w-full h-2 rounded-full bg-white dark:bg-[#0B1730] border border-[#90CAF9]/60 dark:border-[#1E3A6D] overflow-hidden">
                            <div
                              className="h-full rounded-full bg-gradient-to-r from-[#0D47A1] to-[#2196F3] transition-all duration-500"
                              style={{ width: `${Math.max(displayProgress, 8)}%` }}
                            />
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="px-6 py-4 bg-gradient-to-r from-[#F4F9FF] to-[#E3F2FD]/65 dark:from-[#13264A] dark:to-[#162C54] border-t border-[#90CAF9]/50 dark:border-[#1E3A6D] flex flex-wrap items-center justify-between gap-2.5">
                      <Link
                        href={`/courses/${enr.courseSlug || "course-1"}`}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-[#0D47A1] dark:bg-[#2196F3] hover:bg-[#2196F3] dark:hover:bg-[#1976D2] text-white px-4 py-2 text-xs font-extrabold shadow-xs transition"
                      >
                        <BookOpen className="w-3.5 h-3.5 text-[#90CAF9] dark:text-white" />
                        <span>{t("student.courseDetailsRoutineBtn")}</span>
                      </Link>

                      <div className="flex items-center gap-2">
                        <Link
                          href="/dashboard/student/assignments"
                          className="inline-flex items-center gap-1.5 rounded-xl bg-white dark:bg-[#0F1F3D] hover:bg-[#E3F2FD] dark:hover:bg-[#1E3A6D] text-[#072B66] dark:text-white border border-[#90CAF9]/80 dark:border-[#244785] px-3 py-2 text-xs font-bold transition"
                        >
                          <FileCheck className="w-3.5 h-3.5 text-[#2196F3] dark:text-[#64B5F6]" />
                          <span>{t("student.assignmentsShortBtn")}</span>
                        </Link>
                        <Link
                          href="/dashboard/student/monthly-report"
                          className="inline-flex items-center gap-1 rounded-xl bg-white dark:bg-[#0F1F3D] hover:bg-[#E3F2FD] dark:hover:bg-[#1E3A6D] text-[#0D47A1] dark:text-[#90CAF9] border border-[#90CAF9]/80 dark:border-[#244785] px-3 py-2 text-xs font-bold transition"
                          title={t("student.viewReport")}
                        >
                          <FileSpreadsheet className="w-3.5 h-3.5 text-[#2196F3] dark:text-[#64B5F6]" />
                          <span>{t("student.reportShortBtn")}</span>
                        </Link>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* SECTION: Available Courses To Enroll */}
      {showSection("available-courses") && (
        <div id="available-courses" className="space-y-4 scroll-mt-6">
          <div className="flex flex-wrap justify-between items-center gap-2">
            <h2 className="text-lg font-black text-[#0D47A1] dark:text-white">
              {t("student.availableHeading")}
            </h2>
            <span className="text-xs text-slate-500 dark:text-slate-400">
              {t("student.coreCoursesBadge")}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {siteConfig.courses.map((c) => {
              const isApproved = approvedEnrollments.some((e) => e.courseSlug === c.slug);
              const isPending = pendingEnrollments.some((e) => e.courseSlug === c.slug);

              return (
                <div
                  key={c._id || c.id || c.slug}
                  className="card-white flex flex-col justify-between space-y-4 hover:border-[#2196F3] transition"
                >
                  <div>
                    <span className="text-[10px] font-bold text-[#0D47A1] dark:text-[#90CAF9] bg-[#E3F2FD] dark:bg-[#162C54] px-2.5 py-0.5 rounded border border-[#90CAF9]/50 dark:border-[#244785]">
                      {c.duration}
                    </span>
                    <h3 className="font-bold text-sm text-[#0D47A1] dark:text-white mt-2">
                      {lang === "bn" ? c.titleBn : c.titleEn || c.titleBn}
                    </h3>
                    <p className="text-xs text-slate-600 dark:text-slate-300 mt-1 line-clamp-2">
                      {lang === "bn" ? c.shortDesc : c.shortDescEn || c.shortDesc}
                    </p>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-2">
                      {t("student.schedulePrefix")} {c.schedule}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-slate-100 dark:border-[#1E3A6D] flex items-center justify-between">
                    <span className="text-base font-extrabold text-[#0D47A1] dark:text-[#90CAF9]">
                      {c.fee}
                    </span>

                    {isApproved ? (
                      <span className="badge-success flex items-center gap-1">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>{t("student.enrolledStatusBadge")}</span>
                      </span>
                    ) : isPending ? (
                      <span className="badge-pending flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5" />
                        <span>{t("student.pendingStatusBadge")}</span>
                      </span>
                    ) : (
                      <Link
                        href={`/courses/${c.slug || c._id || c.id}`}
                        className="btn-accent text-xs px-3 py-1.5"
                      >
                        {t("student.applyNowBtn")}
                      </Link>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* SECTION: Assignments Section & Interactive Submission */}
      {showSection("assignments") && (
        <div id="assignments" className="space-y-4 scroll-mt-6">
          <h2 className="text-lg font-black text-[#0D47A1] dark:text-white">
            {t("student.assignmentsHeading")}
          </h2>

          {assignments.length === 0 ? (
            <div className="card-white p-6 text-center text-xs text-slate-500 dark:text-slate-400">
              {t("student.noAssignments")}
            </div>
          ) : (
            <div className="space-y-3">
              {assignments.map((assign) => {
                const submission = mySubmissions.find((s) => s.assignmentId === assign.id);
                return (
                  <div
                    key={assign.id}
                    className="card-white flex flex-col md:flex-row md:items-center justify-between gap-4"
                  >
                    <div className="space-y-1">
                      <span className="text-[10px] font-bold text-[#0D47A1] dark:text-[#90CAF9] bg-[#E3F2FD] dark:bg-[#162C54] px-2 py-0.5 rounded border border-[#90CAF9]/50 dark:border-[#244785]">
                        {assign.courseTitle}
                      </span>
                      <h3 className="text-sm font-bold text-[#0D47A1] dark:text-white">
                        {assign.title}
                      </h3>
                      <p className="text-xs text-slate-600 dark:text-slate-300">
                        {assign.instructions}
                      </p>
                      <div className="flex items-center gap-4 text-xs text-slate-500 dark:text-slate-400 pt-1">
                        <span>
                          {t("student.dueDatePrefix")} {assign.dueDate}
                        </span>
                        <span>
                          {t("student.fullMarksPrefix")} {formatNumber(assign.totalMarks)}
                        </span>
                      </div>
                    </div>

                    <div className="shrink-0 flex items-center gap-3">
                      {submission ? (
                        <div className="text-end">
                          <span
                            className={
                              submission.status === "graded" ? "badge-success" : "badge-pending"
                            }
                          >
                            {submission.status === "graded"
                              ? t("student.gradedPrefix", { grade: submission.grade })
                              : t("student.submittedBadge")}
                          </span>
                          {submission.note && (
                            <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 italic">
                              {t("student.remarkPrefix")} {submission.note}
                            </p>
                          )}
                        </div>
                      ) : (
                        <button
                          onClick={() => setSelectedAssign(assign)}
                          className="btn-primary flex items-center gap-1.5 cursor-pointer"
                        >
                          <Send className="w-3.5 h-3.5 text-[#90CAF9] rtl:rotate-180" />
                          <span>{t("student.submitBtn")}</span>
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* SECTION: Student Code of Conduct */}
      {showSection("conduct") && (
        <div
          id="conduct"
          className="card-white space-y-6 scroll-mt-6 border-2 border-[#90CAF9]/60 dark:border-[#1E3A6D] shadow-soft"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#90CAF9]/40 dark:border-[#1E3A6D] pb-4">
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-ubuntu-sans text-xs font-bold text-[#0D47A1] dark:text-[#90CAF9] bg-[#E3F2FD] dark:bg-[#162C54] border border-[#90CAF9] dark:border-[#244785] px-3 py-1 rounded-full flex items-center gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#2196F3] dark:text-[#64B5F6]" />
                  <span>{siteConfig.studentCodeOfConduct.tag}</span>
                </span>
                <span className="text-xs font-bold text-[#0D47A1] dark:text-[#90CAF9] bg-[#E3F2FD] dark:bg-[#162C54] px-2 py-0.5 rounded border border-[#90CAF9]/60 dark:border-[#244785]">
                  {t("student.scConductTitle")}
                </span>
              </div>
              <h2 className="text-xl sm:text-2xl font-extrabold text-[#0D47A1] dark:text-white tracking-tight">
                {lang === "bn"
                  ? siteConfig.studentCodeOfConduct.headingBn
                  : t("student.scConductTitle")}
              </h2>
            </div>
            <span className="text-xs font-bold text-[#2196F3] dark:text-[#64B5F6] bg-[#E3F2FD] dark:bg-[#162C54] px-3 py-1 rounded-full self-start sm:self-auto">
              {t("student.conductRulesCount")}
            </span>
          </div>

          <div className="policy-quote flex items-start gap-3">
            <Quote className="w-5 h-5 text-[#2196F3] dark:text-[#64B5F6] shrink-0 mt-0.5" />
            <p className="text-xs sm:text-sm font-medium text-[#0D47A1] dark:text-slate-200 leading-relaxed">
              {lang === "bn"
                ? siteConfig.studentCodeOfConduct.intro
                : siteConfig.studentCodeOfConduct.introEn || siteConfig.studentCodeOfConduct.intro}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1">
            {siteConfig.studentCodeOfConduct.rules.map((rule, idx) => (
              <div key={rule.id} className="policy-item">
                <span className="policy-num-badge">{formatNumber(idx + 1)}</span>
                <span className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed flex-1">
                  {lang === "bn" ? rule.text : rule.textEn || rule.text}
                </span>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 pt-2 border-t border-[#90CAF9]/40 dark:border-[#1E3A6D]">
            <div className="p-3.5 bg-[#E3F2FD]/40 dark:bg-[#13264A] rounded-xl border border-[#90CAF9]/40 dark:border-[#1E3A6D] space-y-1">
              <span className="text-xs font-bold text-[#0D47A1] dark:text-[#90CAF9] block">
                {t("student.conductCard1Title")}
              </span>
              <p className="text-[11px] text-slate-600 dark:text-slate-300 leading-relaxed">
                {t("student.conductCard1Desc")}
              </p>
            </div>
            <div className="p-3.5 bg-[#E3F2FD]/40 dark:bg-[#13264A] rounded-xl border border-[#90CAF9]/40 dark:border-[#1E3A6D] space-y-1">
              <span className="text-xs font-bold text-[#0D47A1] dark:text-[#90CAF9] block">
                {t("student.conductCard2Title")}
              </span>
              <p className="text-[11px] text-slate-600 dark:text-slate-300 leading-relaxed">
                {t("student.conductCard2Desc")}
              </p>
            </div>
            <div className="p-3.5 bg-[#E3F2FD]/40 dark:bg-[#13264A] rounded-xl border border-[#90CAF9]/40 dark:border-[#1E3A6D] space-y-1">
              <span className="text-xs font-bold text-[#0D47A1] dark:text-[#90CAF9] block">
                {t("student.conductCard3Title")}
              </span>
              <p className="text-[11px] text-slate-600 dark:text-slate-300 leading-relaxed">
                {t("student.conductCard3Desc")}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Assignment Submission Modal */}
      {selectedAssign && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="card-white max-w-lg w-full space-y-4 shadow-2xl">
            <div>
              <span className="text-xs font-bold text-[#0D47A1] dark:text-[#90CAF9] bg-[#E3F2FD] dark:bg-[#162C54] px-2.5 py-0.5 rounded">
                {selectedAssign.courseTitle}
              </span>
              <h3 className="text-lg font-black text-[#0D47A1] dark:text-white mt-1">
                {selectedAssign.title}
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-300 mt-1">
                {selectedAssign.instructions}
              </p>
            </div>

            <form onSubmit={handleSubmitAssignment} className="space-y-4">
              <div className="form-group">
                <label className="form-label">{t("student.submitModalLabel")}</label>
                <textarea
                  rows={4}
                  required
                  value={submitNote}
                  onChange={(e) => setSubmitNote(e.target.value)}
                  placeholder={t("student.submitModalPlaceholder")}
                  className="form-textarea"
                />
              </div>

              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setSelectedAssign(null)}
                  className="btn-outline cursor-pointer"
                >
                  {t("common.cancel")}
                </button>
                <button type="submit" className="btn-primary cursor-pointer">
                  {t("student.submitBtn")}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
