"use client";
/* eslint-disable @next/next/no-img-element */

import { useState } from "react";
import Link from "next/link";
import QRCode from "react-qr-code";
import {
  GraduationCap,
  Users,
  CalendarCheck2,
  FileText,
  Search,
  CheckCircle,
  XCircle,
  Clock,
  Trash2,
  Eye,
  Check,
  X,
  RefreshCw,
  Globe2,
  MessageSquare,
  UserCheck,
  UserX,
  Award,
  ArrowUpRight,
  Mail,
  Pencil,
  Loader2,
} from "lucide-react";
import { toast } from "react-toastify";
import { resolveApiMessage } from "@/lib/toast-utils";
import { siteConfig } from "@/config/siteConfig";
import { buildApiUrl, buildClientAuthHeaders } from "@/lib/api-client";
import StudentDetailsModal from "./StudentDetailsModal";
import AdminBatchesManager from "./AdminBatchesManager";
import { useLanguage } from "@/context/LanguageContext";
import OnlineStatusDot, { useOnlinePresence } from "@/components/shared/OnlineStatusDot";
import CountryFlag from "@/components/shared/CountryFlag";

const STUDENT_SECTION_MAP = {
  directory: { tab: "students", titleKey: "studentsMgmt.dirTitle", subKey: "studentsMgmt.dirSubtitle" },
  admissions: { tab: "admissions", titleKey: "studentsMgmt.admTitle", subKey: "studentsMgmt.admSubtitle" },
  batches: { tab: "batches", titleKey: "studentsMgmt.batchTitle", subKey: "studentsMgmt.batchSubtitle" },
  attendance: { tab: "attendance", titleKey: "studentsMgmt.attTitle", subKey: "studentsMgmt.attSubtitle" },
  reports: { tab: "reports", titleKey: "studentsMgmt.repTitle", subKey: "studentsMgmt.repSubtitle" },
};

export default function StudentsManagementView({
  section = "directory",
  initialStudents = [],
  initialEnrollments = [],
  initialAttendance = [],
  initialReports = [],
  initialTeachers = [],
  initialAssignments = [],
  initialCourses = [],
}) {
  const { t, formatNumber, formatDate } = useLanguage();
  const { isUserOnlineNow } = useOnlinePresence(true);
  const sectionMeta = STUDENT_SECTION_MAP[section] || STUDENT_SECTION_MAP.directory;
  const activeTab = sectionMeta.tab;

  // Tab 1: Students Directory State
  const [students, setStudents] = useState(initialStudents);
  const [loadingStudents, setLoadingStudents] = useState(false);
  const [studentSearch, setStudentSearch] = useState("");
  const [togglingStatusId, setTogglingStatusId] = useState(null);
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [editingStudentContact, setEditingStudentContact] = useState(null);
  const [contactForm, setContactForm] = useState({
    guardianEmail: "",
    guardianEmailRouting: "both",
    phone: "",
    whatsapp: "",
    monthlyFee: "",
  });
  const [savingStudentContact, setSavingStudentContact] = useState(false);

  const openEditContactModal = (st) => {
    setEditingStudentContact(st);
    setContactForm({
      guardianEmail: st.guardianEmail || "",
      guardianEmailRouting: st.guardianEmailRouting || "both",
      phone: st.phone || "",
      whatsapp: st.whatsapp || st.phone || "",
      monthlyFee: st.monthlyFee ?? "",
    });
  };

  const handleSaveStudentContact = async (e) => {
    e.preventDefault();
    if (!editingStudentContact) return;
    const stId = editingStudentContact._id || editingStudentContact.id;
    setSavingStudentContact(true);
    try {
      const res = await fetch(buildApiUrl(`/api/users/users/${stId}/contact`), {
        method: "PATCH",
        headers: buildClientAuthHeaders(),
        body: JSON.stringify({
          guardianEmail: contactForm.guardianEmail.trim().toLowerCase(),
          guardianEmailRouting: contactForm.guardianEmailRouting,
          phone: contactForm.phone.trim(),
          whatsapp: contactForm.whatsapp.trim(),
          monthlyFee: contactForm.monthlyFee === "" ? undefined : Number(contactForm.monthlyFee),
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.success) {
        toast.success(resolveApiMessage(data.message, t("studentsMgmt.contactUpdatedToast"), t));
        setStudents((prev) =>
          prev.map((s) =>
            String(s._id || s.id) === String(stId)
              ? {
                  ...s,
                  ...(data.user || {}),
                  guardianEmail: contactForm.guardianEmail.trim().toLowerCase(),
                  guardianEmailRouting: contactForm.guardianEmailRouting,
                }
              : s
          )
        );
        setEditingStudentContact(null);
      } else {
        toast.error(resolveApiMessage(data.message, t("studentsMgmt.errContactUpdate"), t));
      }
    } catch {
      toast.error(t("toasts.networkError"));
    } finally {
      setSavingStudentContact(false);
    }
  };

  // Tab 2: Admissions / Enrollments State
  const [enrollments, setEnrollments] = useState(initialEnrollments);
  const [loadingEnrollments, setLoadingEnrollments] = useState(false);
  const [enrollmentSearch, setEnrollmentSearch] = useState("");
  const [enrollmentStatusFilter, setEnrollmentStatusFilter] = useState("all");
  const [selectedEnrollment, setSelectedEnrollment] = useState(null);
  const [rejectingItem, setRejectingItem] = useState(null);
  const [rejectFeedback, setRejectFeedback] = useState("");
  const [processingEnrollId, setProcessingEnrollId] = useState(null);

  // Tab 4: Attendance State
  const [attendanceRecords, setAttendanceRecords] = useState(initialAttendance);
  const [loadingAttendance, setLoadingAttendance] = useState(false);

  // Tab 5: Monthly Reports State
  const [reports, setReports] = useState(initialReports);
  const [loadingReports, setLoadingReports] = useState(false);
  const [viewingReport, setViewingReport] = useState(null);

  const fetchStudents = async () => {
    setLoadingStudents(true);
    try {
      const res = await fetch(buildApiUrl("/api/users/users?role=student"), {
        headers: buildClientAuthHeaders(),
      });
      if (res.ok) {
        const data = await res.json().catch(() => []);
        setStudents(Array.isArray(data) ? data : []);
      }
    } catch (err) {
      console.error("Failed to fetch students:", err);
      toast.error(t("studentsMgmt.errLoadStudents"));
    } finally {
      setLoadingStudents(false);
    }
  };

  const fetchEnrollments = async () => {
    setLoadingEnrollments(true);
    try {
      const res = await fetch(buildApiUrl("/api/course-enrollments"), {
        headers: buildClientAuthHeaders(),
      });
      const data = await res.json().catch(() => ({}));
      if (data.success && Array.isArray(data.enrollments)) {
        setEnrollments(data.enrollments);
      }
    } catch (err) {
      console.error("Failed to fetch enrollments:", err);
      toast.error(t("studentsMgmt.errLoadAdm"));
    } finally {
      setLoadingEnrollments(false);
    }
  };

  const fetchAttendance = async () => {
    setLoadingAttendance(true);
    try {
      const res = await fetch(buildApiUrl("/api/attendance"), {
        headers: buildClientAuthHeaders(),
      });
      if (res.ok) {
        const data = await res.json().catch(() => []);
        setAttendanceRecords(Array.isArray(data) ? data : data.records || []);
      }
    } catch (err) {
      console.error("Failed to fetch attendance:", err);
    } finally {
      setLoadingAttendance(false);
    }
  };

  const fetchReports = async () => {
    setLoadingReports(true);
    try {
      const res = await fetch(buildApiUrl("/api/monthly-reports"), {
        headers: buildClientAuthHeaders(),
      });
      if (res.ok) {
        const data = await res.json().catch(() => []);
        setReports(Array.isArray(data) ? data : data.reports || []);
      }
    } catch (err) {
      console.error("Failed to fetch monthly reports:", err);
    } finally {
      setLoadingReports(false);
    }
  };

  const handleToggleStudentStatus = async (studentId, currentStatus) => {
    const nextStatus = currentStatus === "active" ? "inactive" : "active";
    setTogglingStatusId(studentId);
    try {
      const res = await fetch(buildApiUrl(`/api/users/users/${studentId}/status`), {
        method: "PATCH",
        headers: buildClientAuthHeaders(),
        body: JSON.stringify({ status: nextStatus }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.success) {
        if (nextStatus === "inactive") {
          toast.info(t("studentsMgmt.studentDeactivatedToast"));
          setStudents((prev) => prev.filter((s) => s._id !== studentId && s.id !== studentId));
        } else {
          toast.success(t("studentsMgmt.studentActivatedToast"));
          setStudents((prev) =>
            prev.map((s) =>
              s._id === studentId || s.id === studentId ? { ...s, status: nextStatus } : s
            )
          );
        }
      } else {
        toast.error(resolveApiMessage(data.message, t("studentsMgmt.errStatusToggle"), t));
      }
    } catch (err) {
      console.error("Toggle student status error:", err);
      toast.error(t("toasts.networkError"));
    } finally {
      setTogglingStatusId(null);
    }
  };

  const handleApproveEnrollment = async (enrollId) => {
    setProcessingEnrollId(enrollId);
    try {
      const res = await fetch(buildApiUrl(`/api/course-enrollments/${enrollId}`), {
        method: "PATCH",
        headers: buildClientAuthHeaders(),
        body: JSON.stringify({ action: "approve" }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.success) {
        toast.success(t("studentsMgmt.admApprovedToast", { id: data.studentId }));
        setEnrollments((prev) =>
          prev.map((e) =>
            e._id === enrollId || e.id === enrollId
              ? { ...e, status: "approved", studentId: data.studentId }
              : e
          )
        );
        if (
          selectedEnrollment &&
          (selectedEnrollment._id === enrollId || selectedEnrollment.id === enrollId)
        ) {
          setSelectedEnrollment((prev) => ({
            ...prev,
            status: "approved",
            studentId: data.studentId,
          }));
        }
        fetchStudents();
      } else {
        toast.error(resolveApiMessage(data.message, t("studentsMgmt.errApprove"), t));
      }
    } catch (err) {
      console.error("Approve error:", err);
      toast.error(t("toasts.networkError"));
    } finally {
      setProcessingEnrollId(null);
    }
  };

  const openRejectModal = (enrollment) => {
    setRejectingItem(enrollment);
    setRejectFeedback(t("studentsMgmt.defaultRejectFeedback"));
  };

  const submitRejectEnrollment = async () => {
    if (!rejectingItem) return;
    const enrollId = rejectingItem._id || rejectingItem.id;
    setProcessingEnrollId(enrollId);
    try {
      const res = await fetch(buildApiUrl(`/api/course-enrollments/${enrollId}`), {
        method: "PATCH",
        headers: buildClientAuthHeaders(),
        body: JSON.stringify({
          action: "reject",
          adminFeedback: rejectFeedback.trim(),
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.success) {
        toast.info(t("studentsMgmt.admRejectedToast"));
        setEnrollments((prev) =>
          prev.map((e) =>
            e._id === enrollId || e.id === enrollId
              ? { ...e, status: "rejected", adminFeedback: rejectFeedback.trim() }
              : e
          )
        );
        if (
          selectedEnrollment &&
          (selectedEnrollment._id === enrollId || selectedEnrollment.id === enrollId)
        ) {
          setSelectedEnrollment((prev) => ({
            ...prev,
            status: "rejected",
            adminFeedback: rejectFeedback.trim(),
          }));
        }
        setRejectingItem(null);
        setRejectFeedback("");
      } else {
        toast.error(resolveApiMessage(data.message, t("studentsMgmt.errReject"), t));
      }
    } catch (err) {
      console.error("Reject error:", err);
      toast.error(t("toasts.networkError"));
    } finally {
      setProcessingEnrollId(null);
    }
  };

  const handleDeleteEnrollment = async (enrollId) => {
    if (!confirm(t("studentsMgmt.confirmDeleteAdm"))) return;
    setProcessingEnrollId(enrollId);
    try {
      const res = await fetch(buildApiUrl(`/api/course-enrollments/${enrollId}`), {
        method: "DELETE",
        headers: buildClientAuthHeaders(),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.success) {
        toast.success(t("studentsMgmt.admDeletedToast"));
        setEnrollments((prev) => prev.filter((e) => e._id !== enrollId && e.id !== enrollId));
        if (
          selectedEnrollment &&
          (selectedEnrollment._id === enrollId || selectedEnrollment.id === enrollId)
        ) {
          setSelectedEnrollment(null);
        }
      } else {
        toast.error(resolveApiMessage(data.message, t("studentsMgmt.errDeleteAdm"), t));
      }
    } catch (err) {
      console.error("Delete enrollment error:", err);
      toast.error(t("toasts.networkError"));
    } finally {
      setProcessingEnrollId(null);
    }
  };

  const filteredStudents = students.filter((s) => {
    const isActive = (s.status || "active") === "active";
    if (!isActive) return false;
    return (
      (s.name || "").toLowerCase().includes(studentSearch.toLowerCase()) ||
      (s.email || "").toLowerCase().includes(studentSearch.toLowerCase()) ||
      (s.phone || "").toLowerCase().includes(studentSearch.toLowerCase()) ||
      (s.studentId || "").toLowerCase().includes(studentSearch.toLowerCase()) ||
      (s.country || "").toLowerCase().includes(studentSearch.toLowerCase())
    );
  });

  const filteredEnrollments = enrollments.filter((e) => {
    const matchesSearch =
      (e.userName || "").toLowerCase().includes(enrollmentSearch.toLowerCase()) ||
      (e.userEmail || "").toLowerCase().includes(enrollmentSearch.toLowerCase()) ||
      (e.courseTitle || "").toLowerCase().includes(enrollmentSearch.toLowerCase()) ||
      (e.studentId || "").toLowerCase().includes(enrollmentSearch.toLowerCase()) ||
      (e.country || "").toLowerCase().includes(enrollmentSearch.toLowerCase());
    const matchesStatus =
      enrollmentStatusFilter === "all" || (e.status || "pending") === enrollmentStatusFilter;
    return matchesSearch && matchesStatus;
  });

  const pendingEnrollmentsCount = enrollments.filter((e) => e.status === "pending").length;
  const activeStudentsCount = students.filter((s) => (s.status || "active") === "active").length;

  return (
    <div className="space-y-6 pb-10">
      {/* Top Header & Breadcrumb */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white dark:bg-[#0F1F3D] p-5 rounded-2xl border border-[#90CAF9]/60 dark:border-[#1E3A6D] shadow-2xs">
        <div>
          <div className="flex flex-wrap items-center gap-2 text-xs font-bold text-slate-400 dark:text-slate-500 mb-1">
            <Link
              href="/dashboard/admin/overview"
              className="text-[#2196F3] dark:text-[#64B5F6] hover:underline"
            >
              {t("sidebar.adminDashboard")}
            </Link>
            <span>/</span>
            <Link
              href="/dashboard/admin/academics"
              className="text-[#2196F3] dark:text-[#64B5F6] hover:underline"
            >
              {t("sidebar.academicsMgmt")}
            </Link>
            <span>/</span>
            <Link
              href="/dashboard/admin/academics/students-management/directory"
              className="text-[#2196F3] dark:text-[#64B5F6] hover:underline"
            >
              {t("sidebar.studentsMgmt")}
            </Link>
            <span>/</span>
            <span className="text-[#0D47A1] dark:text-[#90CAF9]">{t(sectionMeta.titleKey)}</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-black text-[#0D47A1] dark:text-white flex items-center gap-2">
            <GraduationCap className="w-6 h-6 text-[#2196F3] dark:text-[#64B5F6] shrink-0" />
            <span>{t(sectionMeta.titleKey)}</span>
          </h1>
          <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
            {t(sectionMeta.subKey)}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => {
              fetchStudents();
              fetchEnrollments();
              fetchAttendance();
              fetchReports();
              toast.info(t("studentsMgmt.dataRefreshedToast"));
            }}
            className="btn-outline py-2 px-3 text-xs flex items-center gap-1.5 cursor-pointer shadow-2xs"
            title={t("common.refresh")}
          >
            <RefreshCw className="w-3.5 h-3.5 text-[#2196F3] dark:text-[#64B5F6]" />
            <span>{t("common.refresh")}</span>
          </button>
        </div>
      </div>

      {/* Quick Overview Summary Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-[#0F1F3D] p-4 rounded-xl border border-[#90CAF9]/60 dark:border-[#1E3A6D] shadow-2xs flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#E3F2FD] dark:bg-[#162C54] text-[#0D47A1] dark:text-[#90CAF9] flex items-center justify-center shrink-0">
            <Users className="w-5 h-5 text-[#2196F3] dark:text-[#64B5F6]" />
          </div>
          <div>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 font-bold">
              {t("studentsMgmt.kpiTotalStudents")}
            </p>
            <h3 className="text-lg font-black text-[#0D47A1] dark:text-white">
              {formatNumber(students.length)}
            </h3>
          </div>
        </div>

        <div className="bg-white dark:bg-[#0F1F3D] p-4 rounded-xl border border-emerald-200 dark:border-emerald-800/60 shadow-2xs flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
            <CheckCircle className="w-5 h-5" />
          </div>
          <div>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 font-bold">
              {t("studentsMgmt.kpiActiveStudents")}
            </p>
            <h3 className="text-lg font-black text-emerald-700 dark:text-emerald-400">
              {formatNumber(activeStudentsCount)}
            </h3>
          </div>
        </div>

        <div className="bg-white dark:bg-[#0F1F3D] p-4 rounded-xl border border-amber-200 dark:border-amber-800/60 shadow-2xs flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-amber-50 dark:bg-amber-950/50 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0">
            <Clock className="w-5 h-5" />
          </div>
          <div>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 font-bold">
              {t("studentsMgmt.kpiPendingAdm")}
            </p>
            <h3 className="text-lg font-black text-amber-700 dark:text-amber-400">
              {formatNumber(pendingEnrollmentsCount)}
            </h3>
          </div>
        </div>

        <div className="bg-white dark:bg-[#0F1F3D] p-4 rounded-xl border border-[#90CAF9]/60 dark:border-[#1E3A6D] shadow-2xs flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#E3F2FD] dark:bg-[#162C54] text-[#0D47A1] dark:text-[#90CAF9] flex items-center justify-center shrink-0">
            <Award className="w-5 h-5 text-[#2196F3] dark:text-[#64B5F6]" />
          </div>
          <div>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 font-bold">
              {t("studentsMgmt.kpiMonthlyReports")}
            </p>
            <h3 className="text-lg font-black text-[#0D47A1] dark:text-white">
              {formatNumber(reports.length)}
            </h3>
          </div>
        </div>
      </div>

      {/* ================= TAB 1: Student Directory ================= */}
      {activeTab === "students" && (
        <div className="bg-white dark:bg-[#0F1F3D] rounded-2xl border border-[#90CAF9]/60 dark:border-[#1E3A6D] p-5 shadow-2xs space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="relative flex-1 max-w-md">
              <input
                type="text"
                value={studentSearch}
                onChange={(e) => setStudentSearch(e.target.value)}
                placeholder={t("studentsMgmt.searchDirPlaceholder")}
                className="w-full ps-9 pe-3 py-2 border border-[#90CAF9]/60 dark:border-[#1E3A6D] rounded-xl bg-[#E3F2FD]/20 dark:bg-[#0B1730] text-xs text-slate-800 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-hidden focus:border-[#2196F3]"
              />
              <Search className="w-4 h-4 text-slate-400 absolute start-3 top-2.5" />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800/60 text-xs font-bold">
                <UserCheck className="w-3.5 h-3.5" />
                <span>
                  {t("studentsMgmt.activeOnlyBadge", {
                    count: formatNumber(filteredStudents.length),
                  })}
                </span>
              </span>
              <Link
                href="/dashboard/admin/academics/students-management/status"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#E3F2FD] dark:bg-[#162C54] hover:bg-[#0D47A1] dark:hover:bg-[#2196F3] text-[#0D47A1] dark:text-[#90CAF9] hover:text-white text-xs font-bold transition"
              >
                <UserX className="w-3.5 h-3.5" />
                <span>{t("studentsMgmt.statusMgmtBtn")}</span>
              </Link>
            </div>
          </div>

          {loadingStudents ? (
            <div className="py-12 text-center text-xs text-slate-500 dark:text-slate-400">
              <RefreshCw className="w-5 h-5 text-[#2196F3] animate-spin mx-auto mb-2" />
              <span>{t("studentsMgmt.loadingStudents")}</span>
            </div>
          ) : filteredStudents.length > 0 ? (
            <>
              {/* Desktop Table View */}
              <div className="hidden md:block overflow-x-auto border border-[#90CAF9]/40 dark:border-[#1E3A6D] rounded-xl">
                <table className="w-full text-start text-xs">
                  <thead className="bg-[#E3F2FD] dark:bg-[#13264A] text-[#0D47A1] dark:text-[#90CAF9] font-bold border-b border-[#90CAF9]/40 dark:border-[#1E3A6D]">
                    <tr>
                      <th className="p-3 text-start">{t("studentsMgmt.colStudent")}</th>
                      <th className="p-3 text-start">{t("studentsMgmt.colIdInfo")}</th>
                      <th className="p-3 text-start">{t("studentsMgmt.colContact")}</th>
                      <th className="p-3 text-start">{t("studentsMgmt.colCountry")}</th>
                      <th className="p-3 text-start">{t("studentsMgmt.colStatus")}</th>
                      <th className="p-3 text-end">{t("studentsMgmt.colAction")}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#90CAF9]/20 dark:divide-[#1E3A6D]">
                    {filteredStudents.map((st) => {
                      const stId = st._id || st.id;
                      const isActive = (st.status || "active") === "active";
                      return (
                        <tr
                          key={stId}
                          className="hover:bg-[#F8FAFD] dark:hover:bg-[#13264A] transition"
                        >
                          <td className="p-3">
                            <div className="flex items-center gap-2.5">
                              <div className="relative shrink-0">
                                {st.image ? (
                                  <img
                                    src={st.image}
                                    alt={st.name}
                                    className="w-8 h-8 rounded-full object-cover border border-[#90CAF9]"
                                  />
                                ) : (
                                  <div className="w-8 h-8 rounded-full bg-[#E3F2FD] dark:bg-[#162C54] text-[#0D47A1] dark:text-[#90CAF9] font-bold flex items-center justify-center border border-[#90CAF9] dark:border-[#244785]">
                                    {st.name ? st.name.charAt(0).toUpperCase() : "S"}
                                  </div>
                                )}
                                <OnlineStatusDot
                                  isOnline={isUserOnlineNow(st)}
                                  size="xs"
                                  className="absolute -bottom-0.5 -end-0.5"
                                />
                              </div>
                              <div>
                                <p className="font-bold text-[#0D47A1] dark:text-white">
                                  {st.name}
                                </p>
                                <p className="text-[10px] text-slate-400" dir="ltr">
                                  {st.email}
                                </p>
                                {st.attendanceMetrics && (
                                  <div className="flex flex-wrap items-center gap-1.5 mt-1">
                                    <span className="inline-flex items-center px-1.5 py-0.5 rounded bg-amber-50 dark:bg-amber-950/50 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-800/60 text-[10px] font-bold">
                                      {t("attendanceCounters.approvedLeaveDays")}:{" "}
                                      {formatNumber(st.attendanceMetrics.approvedLeaveDays || 0)}
                                    </span>
                                    <span className="inline-flex items-center px-1.5 py-0.5 rounded bg-rose-50 dark:bg-rose-950/50 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-800/60 text-[10px] font-bold">
                                      {t("attendanceCounters.missedClasses")}:{" "}
                                      {formatNumber(st.attendanceMetrics.missedClasses || 0)}
                                    </span>
                                  </div>
                                )}
                                {st.guardianEmail ? (
                                  <p className="text-[10px] text-emerald-700 dark:text-emerald-400 font-semibold flex items-center gap-1 mt-0.5">
                                    <Mail className="w-2.5 h-2.5 shrink-0" />
                                    <span>
                                      {t("studentsMgmt.guardianPrefix")}{" "}
                                      <span dir="ltr">{st.guardianEmail}</span>
                                    </span>
                                  </p>
                                ) : (
                                  <p className="text-[10px] text-amber-600/90 dark:text-amber-400 mt-0.5">
                                    {t("studentsMgmt.noGuardianEmail")}
                                  </p>
                                )}
                              </div>
                            </div>
                          </td>
                          <td className="p-3">
                            <span
                              className="font-mono font-bold text-[#0D47A1] dark:text-[#90CAF9] bg-[#E3F2FD] dark:bg-[#162C54] px-2 py-0.5 rounded-md border border-[#90CAF9]/40 dark:border-[#244785]"
                              dir="ltr"
                            >
                              {st.studentId || "0400+"}
                            </span>
                          </td>
                          <td className="p-3 text-slate-600 dark:text-slate-300" dir="ltr">
                            {st.phone || t("studentsMgmt.noInfo")}
                          </td>
                          <td className="p-3">
                            {st.country || st.countryCode || st.nationality ? (
                              <CountryFlag
                                country={st.country}
                                countryCode={st.countryCode}
                                nationality={st.nationality}
                                phone={st.phone}
                                showName
                                size="sm"
                                className="text-[11px] text-slate-600 dark:text-slate-300"
                              />
                            ) : (
                              <span className="inline-flex items-center gap-1 text-[11px] text-slate-600 dark:text-slate-300">
                                <Globe2 className="w-3 h-3 text-[#2196F3] dark:text-[#64B5F6]" />
                                <span>{t("studentsMgmt.noInfo")}</span>
                              </span>
                            )}
                          </td>
                          <td className="p-3">
                            <span
                              className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                isActive
                                  ? "bg-emerald-100 dark:bg-emerald-950/50 text-emerald-800 dark:text-emerald-300"
                                  : "bg-red-100 dark:bg-rose-950/50 text-red-800 dark:text-rose-300"
                              }`}
                            >
                              <span
                                className={`w-1.5 h-1.5 rounded-full ${
                                  isActive ? "bg-emerald-500" : "bg-red-500"
                                }`}
                              />
                              <span>
                                {isActive
                                  ? t("studentsMgmt.statusActive")
                                  : t("studentsMgmt.statusInactive")}
                              </span>
                            </span>
                          </td>
                          <td className="p-3 text-end">
                            <div className="flex items-center justify-end gap-1.5">
                              <button
                                type="button"
                                onClick={() => setSelectedStudent(st)}
                                className="p-1.5 text-[#0D47A1] dark:text-[#90CAF9] hover:bg-[#E3F2FD] dark:hover:bg-[#162C54] rounded-lg transition cursor-pointer"
                                title={t("studentsMgmt.viewProfileTitle")}
                                aria-label={t("studentsMgmt.viewProfileTitle")}
                              >
                                <Eye className="w-4 h-4" />
                              </button>

                              <button
                                type="button"
                                onClick={() => openEditContactModal(st)}
                                className="p-1.5 text-[#2196F3] dark:text-[#64B5F6] hover:bg-[#E3F2FD] dark:hover:bg-[#162C54] rounded-lg transition cursor-pointer"
                                title={t("studentsMgmt.editContactTitle")}
                                aria-label={t("studentsMgmt.editContactTitle")}
                              >
                                <Pencil className="w-3.5 h-3.5" />
                              </button>

                              <button
                                type="button"
                                onClick={() => handleToggleStudentStatus(stId, st.status || "active")}
                                disabled={togglingStatusId === stId}
                                className={`p-1.5 rounded-lg text-xs font-bold transition cursor-pointer flex items-center gap-1 ${
                                  isActive
                                    ? "text-amber-600 dark:text-amber-400 hover:bg-amber-50 dark:hover:bg-amber-950/40"
                                    : "text-emerald-600 dark:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-950/40"
                                }`}
                                title={
                                  isActive
                                    ? t("studentsMgmt.deactivateTitle")
                                    : t("studentsMgmt.activateTitle")
                                }
                              >
                                {isActive ? (
                                  <UserX className="w-3.5 h-3.5" />
                                ) : (
                                  <UserCheck className="w-3.5 h-3.5" />
                                )}
                              </button>

                              <Link
                                href="/dashboard/messages"
                                className="p-1.5 text-[#0D47A1] dark:text-[#90CAF9] hover:bg-[#E3F2FD] dark:hover:bg-[#162C54] rounded-lg transition"
                                title={t("studentsMgmt.directMsgTitle")}
                              >
                                <MessageSquare className="w-3.5 h-3.5 text-[#2196F3] dark:text-[#64B5F6]" />
                              </Link>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {/* Mobile Cards View */}
              <div className="grid grid-cols-1 gap-3 md:hidden">
                {filteredStudents.map((st) => {
                  const stId = st._id || st.id;
                  const isActive = (st.status || "active") === "active";
                  return (
                    <div
                      key={stId}
                      className="rounded-xl border border-[#90CAF9]/50 dark:border-[#1E3A6D] bg-[#F8FBFF]/60 dark:bg-[#13264A] p-3.5 space-y-3"
                    >
                      <div className="flex items-start justify-between gap-2.5">
                        <div className="flex items-center gap-2.5 min-w-0">
                          {st.image ? (
                            <img
                              src={st.image}
                              alt={st.name}
                              className="w-10 h-10 rounded-full object-cover border border-[#90CAF9] shrink-0"
                            />
                          ) : (
                            <div className="w-10 h-10 rounded-full bg-[#E3F2FD] dark:bg-[#162C54] text-[#0D47A1] dark:text-[#90CAF9] font-bold flex items-center justify-center border border-[#90CAF9] dark:border-[#244785] shrink-0">
                              {st.name ? st.name.charAt(0).toUpperCase() : "S"}
                            </div>
                          )}
                          <div className="min-w-0">
                            <p className="font-bold text-sm text-[#0D47A1] dark:text-white truncate">
                              {st.name}
                            </p>
                            <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate" dir="ltr">
                              {st.email}
                            </p>
                          </div>
                        </div>
                        <span
                          className={`shrink-0 inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold ${
                            isActive
                              ? "bg-emerald-100 dark:bg-emerald-950/50 text-emerald-800 dark:text-emerald-300"
                              : "bg-red-100 dark:bg-rose-950/50 text-red-800 dark:text-rose-300"
                          }`}
                        >
                          <span
                            className={`w-1.5 h-1.5 rounded-full ${
                              isActive ? "bg-emerald-500" : "bg-red-500"
                            }`}
                          />
                          <span>
                            {isActive
                              ? t("studentsMgmt.statusActive")
                              : t("studentsMgmt.statusInactive")}
                          </span>
                        </span>
                      </div>

                      <div className="grid grid-cols-2 gap-2 text-[11px] text-slate-600 dark:text-slate-300 bg-white dark:bg-[#0B1730] rounded-lg p-2.5 border border-[#90CAF9]/30 dark:border-[#1E3A6D]">
                        <div>
                          <span className="text-slate-400 block text-[10px]">
                            {t("studentsMgmt.colIdInfo")}
                          </span>
                          <span className="font-mono font-bold text-[#0D47A1] dark:text-[#90CAF9]" dir="ltr">
                            {st.studentId || "0400+"}
                          </span>
                        </div>
                        <div>
                          <span className="text-slate-400 block text-[10px]">
                            {t("studentsMgmt.colContact")}
                          </span>
                          <span className="font-semibold" dir="ltr">
                            {st.phone || t("studentsMgmt.noInfo")}
                          </span>
                        </div>
                        <div className="col-span-2">
                          <span className="text-slate-400 block text-[10px]">
                            {t("studentsMgmt.colCountry")}
                          </span>
                          {st.country || st.countryCode || st.nationality ? (
                            <CountryFlag
                              country={st.country}
                              countryCode={st.countryCode}
                              nationality={st.nationality}
                              phone={st.phone}
                              showName
                              size="sm"
                              className="font-semibold"
                            />
                          ) : (
                            <span className="inline-flex items-center gap-1 font-semibold">
                              <Globe2 className="w-3 h-3 text-[#2196F3] dark:text-[#64B5F6]" />
                              <span>{t("studentsMgmt.noInfo")}</span>
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center justify-end gap-2 pt-1">
                        <button
                          type="button"
                          onClick={() => setSelectedStudent(st)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#E3F2FD] dark:bg-[#162C54] text-[#0D47A1] dark:text-[#90CAF9] hover:bg-[#2196F3] hover:text-white text-xs font-bold transition cursor-pointer"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          <span>{t("studentsMgmt.detailsBtn")}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => openEditContactModal(st)}
                          className="p-1.5 rounded-lg text-[#2196F3] dark:text-[#64B5F6] border border-[#90CAF9]/50 dark:border-[#244785] hover:bg-[#E3F2FD] dark:hover:bg-[#162C54] transition cursor-pointer"
                          title={t("studentsMgmt.editContactTitle")}
                        >
                          <Pencil className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleToggleStudentStatus(stId, st.status || "active")}
                          disabled={togglingStatusId === stId}
                          className={`p-1.5 rounded-lg text-xs font-bold transition cursor-pointer border ${
                            isActive
                              ? "text-amber-600 dark:text-amber-400 border-amber-200 dark:border-amber-800/60 hover:bg-amber-50 dark:hover:bg-amber-950/40"
                              : "text-emerald-600 dark:text-emerald-400 border-emerald-200 dark:border-emerald-800/60 hover:bg-emerald-50 dark:hover:bg-emerald-950/40"
                          }`}
                          title={
                            isActive
                              ? t("studentsMgmt.deactivateTitle")
                              : t("studentsMgmt.activateTitle")
                          }
                        >
                          {isActive ? (
                            <UserX className="w-4 h-4" />
                          ) : (
                            <UserCheck className="w-4 h-4" />
                          )}
                        </button>
                        <Link
                          href="/dashboard/messages"
                          className="p-1.5 text-[#0D47A1] dark:text-[#90CAF9] border border-[#90CAF9]/50 dark:border-[#244785] hover:bg-[#E3F2FD] dark:hover:bg-[#162C54] rounded-lg transition"
                          title={t("studentsMgmt.directMsgTitle")}
                        >
                          <MessageSquare className="w-4 h-4 text-[#2196F3] dark:text-[#64B5F6]" />
                        </Link>
                      </div>
                    </div>
                  );
                })}
              </div>
            </>
          ) : (
            <div className="py-12 text-center text-xs text-slate-500 dark:text-slate-400">
              {t("studentsMgmt.noStudentsFound")}
            </div>
          )}
        </div>
      )}

      {/* ================= TAB 2: Admissions ================= */}
      {activeTab === "admissions" && (
        <div className="bg-white dark:bg-[#0F1F3D] rounded-2xl border border-[#90CAF9]/60 dark:border-[#1E3A6D] p-5 shadow-2xs space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="relative flex-1 max-w-md">
              <input
                type="text"
                value={enrollmentSearch}
                onChange={(e) => setEnrollmentSearch(e.target.value)}
                placeholder={t("studentsMgmt.searchAdmPlaceholder")}
                className="w-full ps-9 pe-3 py-2 border border-[#90CAF9]/60 dark:border-[#1E3A6D] rounded-xl bg-[#E3F2FD]/20 dark:bg-[#0B1730] text-xs text-slate-800 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-hidden focus:border-[#2196F3]"
              />
              <Search className="w-4 h-4 text-slate-400 absolute start-3 top-2.5" />
            </div>

            <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
              <span className="text-xs text-slate-500 dark:text-slate-400 font-bold shrink-0">
                {t("studentsMgmt.statusFilterLabel")}
              </span>
              {[
                { id: "all", label: t("studentsMgmt.filterAll") },
                { id: "pending", label: t("studentsMgmt.filterPending") },
                { id: "approved", label: t("studentsMgmt.filterApproved") },
                { id: "rejected", label: t("studentsMgmt.filterRejected") },
              ].map((st) => (
                <button
                  key={st.id}
                  onClick={() => setEnrollmentStatusFilter(st.id)}
                  className={`px-3 py-1 text-xs font-bold rounded-lg transition cursor-pointer whitespace-nowrap ${
                    enrollmentStatusFilter === st.id
                      ? "bg-[#0D47A1] dark:bg-[#2196F3] text-white"
                      : "bg-[#E3F2FD] dark:bg-[#13264A] text-[#0D47A1] dark:text-[#90CAF9] hover:bg-[#90CAF9]/40 dark:hover:bg-[#162C54]"
                  }`}
                >
                  {st.label}
                </button>
              ))}
            </div>
          </div>

          {loadingEnrollments ? (
            <div className="py-12 text-center text-xs text-slate-500 dark:text-slate-400">
              <RefreshCw className="w-5 h-5 text-[#2196F3] animate-spin mx-auto mb-2" />
              <span>{t("studentsMgmt.loadingAdm")}</span>
            </div>
          ) : filteredEnrollments.length > 0 ? (
            <>
              {/* Desktop Admissions Table */}
              <div className="hidden md:block overflow-x-auto border border-[#90CAF9]/40 dark:border-[#1E3A6D] rounded-xl">
                <table className="w-full text-start text-xs">
                  <thead className="bg-[#E3F2FD] dark:bg-[#13264A] text-[#0D47A1] dark:text-[#90CAF9] font-bold border-b border-[#90CAF9]/40 dark:border-[#1E3A6D]">
                    <tr>
                      <th className="p-3 text-start">{t("studentsMgmt.colApplicant")}</th>
                      <th className="p-3 text-start">{t("studentsMgmt.colCourse")}</th>
                      <th className="p-3 text-start">{t("studentsMgmt.colIdCountry")}</th>
                      <th className="p-3 text-start">{t("studentsMgmt.colDate")}</th>
                      <th className="p-3 text-start">{t("studentsMgmt.colStatus")}</th>
                      <th className="p-3 text-end">{t("studentsMgmt.colSteps")}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#90CAF9]/20 dark:divide-[#1E3A6D]">
                    {filteredEnrollments.map((item) => {
                      const eId = item._id || item.id;
                      const isPending = item.status === "pending" || !item.status;
                      const isApproved = item.status === "approved";
                      const isRejected = item.status === "rejected";

                      return (
                        <tr
                          key={eId}
                          className="hover:bg-[#F8FAFD] dark:hover:bg-[#13264A] transition"
                        >
                          <td className="p-3">
                            <p className="font-bold text-[#0D47A1] dark:text-white">
                              {item.userName || t("studentsMgmt.unnamedApplicant")}
                            </p>
                            <p className="text-[10px] text-slate-500 dark:text-slate-400" dir="ltr">
                              {item.userEmail}
                            </p>
                            <p className="text-[10px] text-slate-400" dir="ltr">
                              {item.phone}
                            </p>
                          </td>
                          <td className="p-3">
                            <span className="font-semibold text-slate-700 dark:text-slate-200 block max-w-xs truncate">
                              {item.courseTitle || item.courseSlug}
                            </span>
                            <span className="text-[10px] text-slate-400">
                              {t("studentsMgmt.feePrefix")} {item.fee || "$63/USD"}
                            </span>
                          </td>
                          <td className="p-3">
                            {item.studentId ? (
                              <span
                                className="font-mono font-bold text-xs text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/50 px-2 py-0.5 rounded-md border border-emerald-200 dark:border-emerald-800/60"
                                dir="ltr"
                              >
                                {item.studentId}
                              </span>
                            ) : (
                              <span className="text-[10px] text-slate-400">
                                {t("studentsMgmt.unassignedId")}
                              </span>
                            )}
                            <div className="text-[10px] text-slate-500 dark:text-slate-400 flex items-center gap-1 mt-0.5">
                              {item.country || item.countryCode || item.nationality ? (
                                <CountryFlag
                                  country={item.country}
                                  countryCode={item.countryCode}
                                  nationality={item.nationality}
                                  phone={item.phone}
                                  showName
                                  size="xs"
                                />
                              ) : (
                                <>
                                  <Globe2 className="w-3 h-3 text-[#2196F3] dark:text-[#64B5F6]" />
                                  <span>{t("studentsMgmt.noInfo")}</span>
                                </>
                              )}
                            </div>
                          </td>
                          <td className="p-3 text-slate-500 dark:text-slate-400 text-[11px]">
                            {item.appliedAt
                              ? formatDate(item.appliedAt)
                              : t("studentsMgmt.noInfo")}
                          </td>
                          <td className="p-3">
                            {isPending && (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 dark:bg-amber-950/50 text-amber-800 dark:text-amber-300">
                                <Clock className="w-3 h-3" />
                                <span>{t("studentsMgmt.filterPending")}</span>
                              </span>
                            )}
                            {isApproved && (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 dark:bg-emerald-950/50 text-emerald-800 dark:text-emerald-300">
                                <CheckCircle className="w-3 h-3" />
                                <span>{t("studentsMgmt.filterApproved")}</span>
                              </span>
                            )}
                            {isRejected && (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-red-100 dark:bg-rose-950/50 text-red-800 dark:text-rose-300">
                                <XCircle className="w-3 h-3" />
                                <span>{t("studentsMgmt.filterRejected")}</span>
                              </span>
                            )}
                          </td>
                          <td className="p-3 text-end">
                            <div className="flex items-center justify-end gap-1.5">
                              <button
                                type="button"
                                onClick={() => setSelectedEnrollment(item)}
                                className="p-1.5 text-[#0D47A1] dark:text-[#90CAF9] hover:bg-[#E3F2FD] dark:hover:bg-[#162C54] rounded-lg transition cursor-pointer"
                                title={t("studentsMgmt.viewFullAppTitle")}
                                aria-label={t("studentsMgmt.viewFullAppTitle")}
                              >
                                <Eye className="w-4 h-4" />
                              </button>

                              {isPending && (
                                <>
                                  <button
                                    type="button"
                                    onClick={() => handleApproveEnrollment(eId)}
                                    disabled={processingEnrollId === eId}
                                    className="p-1.5 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 rounded-lg transition cursor-pointer"
                                    title={t("studentsMgmt.approveIssueIdTitle")}
                                  >
                                    <Check className="w-4 h-4" />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => openRejectModal(item)}
                                    disabled={processingEnrollId === eId}
                                    className="p-1.5 text-red-600 dark:text-rose-400 hover:bg-red-50 dark:hover:bg-rose-950/40 rounded-lg transition cursor-pointer"
                                    title={t("studentsMgmt.rejectAppTitle")}
                                  >
                                    <X className="w-4 h-4" />
                                  </button>
                                </>
                              )}

                              <button
                                type="button"
                                onClick={() => handleDeleteEnrollment(eId)}
                                disabled={processingEnrollId === eId}
                                className="p-1.5 text-slate-400 hover:text-red-600 dark:hover:text-rose-400 hover:bg-red-50 dark:hover:bg-rose-950/40 rounded-lg transition cursor-pointer"
                                title={t("studentsMgmt.deleteTitle")}
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {/* Mobile Admissions Cards View */}
              <div className="grid grid-cols-1 gap-3 md:hidden">
                {filteredEnrollments.map((item) => {
                  const eId = item._id || item.id;
                  const isPending = item.status === "pending" || !item.status;
                  const isApproved = item.status === "approved";
                  const isRejected = item.status === "rejected";

                  return (
                    <div
                      key={eId}
                      className="rounded-xl border border-[#90CAF9]/50 dark:border-[#1E3A6D] bg-[#F8FBFF]/60 dark:bg-[#13264A] p-3.5 space-y-3"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <p className="font-bold text-sm text-[#0D47A1] dark:text-white truncate">
                            {item.userName || t("studentsMgmt.unnamedApplicant")}
                          </p>
                          <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate" dir="ltr">
                            {item.userEmail}
                          </p>
                        </div>
                        {isPending && (
                          <span className="shrink-0 inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 dark:bg-amber-950/50 text-amber-800 dark:text-amber-300">
                            <Clock className="w-3 h-3" />
                            <span>{t("studentsMgmt.filterPending")}</span>
                          </span>
                        )}
                        {isApproved && (
                          <span className="shrink-0 inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 dark:bg-emerald-950/50 text-emerald-800 dark:text-emerald-300">
                            <CheckCircle className="w-3 h-3" />
                            <span>{t("studentsMgmt.filterApproved")}</span>
                          </span>
                        )}
                        {isRejected && (
                          <span className="shrink-0 inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-red-100 dark:bg-rose-950/50 text-red-800 dark:text-rose-300">
                            <XCircle className="w-3 h-3" />
                            <span>{t("studentsMgmt.filterRejected")}</span>
                          </span>
                        )}
                      </div>

                      <div className="grid grid-cols-2 gap-2 text-[11px] text-slate-600 dark:text-slate-300 bg-white dark:bg-[#0B1730] rounded-lg p-2.5 border border-[#90CAF9]/30 dark:border-[#1E3A6D]">
                        <div className="col-span-2">
                          <span className="text-slate-400 block text-[10px]">
                            {t("studentsMgmt.colCourse")}
                          </span>
                          <span className="font-bold text-[#072B66] dark:text-white">
                            {item.courseTitle || item.courseSlug}
                          </span>
                        </div>
                        <div>
                          <span className="text-slate-400 block text-[10px]">
                            {t("studentsMgmt.phoneLabel")}
                          </span>
                          <span className="font-semibold" dir="ltr">
                            {item.phone || t("studentsMgmt.noInfo")}
                          </span>
                        </div>
                        <div>
                          <span className="text-slate-400 block text-[10px]">
                            {t("studentsMgmt.colCountry")}
                          </span>
                          {item.country || item.countryCode || item.nationality ? (
                            <CountryFlag
                              country={item.country}
                              countryCode={item.countryCode}
                              nationality={item.nationality}
                              phone={item.phone}
                              showName
                              size="xs"
                              className="font-semibold"
                            />
                          ) : (
                            <span className="font-semibold">{t("studentsMgmt.noInfo")}</span>
                          )}
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center justify-end gap-2 pt-1">
                        <button
                          type="button"
                          onClick={() => setSelectedEnrollment(item)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#E3F2FD] dark:bg-[#162C54] text-[#0D47A1] dark:text-[#90CAF9] hover:bg-[#2196F3] hover:text-white text-xs font-bold transition cursor-pointer"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          <span>{t("studentsMgmt.detailsBtn")}</span>
                        </button>
                        {isPending && (
                          <>
                            <button
                              type="button"
                              onClick={() => handleApproveEnrollment(eId)}
                              disabled={processingEnrollId === eId}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-bold cursor-pointer"
                            >
                              <Check className="w-3.5 h-3.5" />
                              <span>{t("admin.approveShort")}</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => openRejectModal(item)}
                              disabled={processingEnrollId === eId}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-red-600 text-white text-xs font-bold cursor-pointer"
                            >
                              <X className="w-3.5 h-3.5" />
                              <span>{t("admin.rejectShort")}</span>
                            </button>
                          </>
                        )}
                        <button
                          type="button"
                          onClick={() => handleDeleteEnrollment(eId)}
                          disabled={processingEnrollId === eId}
                          className="p-1.5 text-slate-400 hover:text-red-600 dark:hover:text-rose-400 hover:bg-red-50 dark:hover:bg-rose-950/40 rounded-lg border border-slate-200 dark:border-[#1E3A6D] transition cursor-pointer"
                          title={t("studentsMgmt.deleteTitle")}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </>
          ) : (
            <div className="py-12 text-center text-xs text-slate-500 dark:text-slate-400">
              {t("studentsMgmt.noAdmFound")}
            </div>
          )}
        </div>
      )}

      {/* ================= TAB 3: Batches & 1-to-1 Pairings ================= */}
      {activeTab === "batches" && (
        <AdminBatchesManager
          initialTeachers={initialTeachers}
          initialStudents={initialStudents}
          initialAssignments={initialAssignments}
          initialCourses={initialCourses}
        />
      )}

      {/* ================= TAB 4: Attendance ================= */}
      {activeTab === "attendance" && (
        <div className="bg-white dark:bg-[#0F1F3D] rounded-2xl border border-[#90CAF9]/60 dark:border-[#1E3A6D] p-5 shadow-2xs space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-sm font-bold text-[#0D47A1] dark:text-white flex items-center gap-2">
              <CalendarCheck2 className="w-4 h-4 text-[#2196F3] dark:text-[#64B5F6]" />
              <span>{t("studentsMgmt.recentAttendanceHeading")}</span>
            </h3>
            <span className="text-xs text-slate-500 dark:text-slate-400 font-bold">
              {t("studentsMgmt.totalRecordsLabel", { count: formatNumber(attendanceRecords.length) })}
            </span>
          </div>

          {loadingAttendance ? (
            <div className="py-12 text-center text-xs text-slate-500 dark:text-slate-400">
              <RefreshCw className="w-5 h-5 text-[#2196F3] animate-spin mx-auto mb-2" />
              <span>{t("studentsMgmt.loadingAttendance")}</span>
            </div>
          ) : attendanceRecords.length > 0 ? (
            <div className="overflow-x-auto border border-[#90CAF9]/40 dark:border-[#1E3A6D] rounded-xl">
              <table className="w-full text-start text-xs">
                <thead className="bg-[#E3F2FD] dark:bg-[#13264A] text-[#0D47A1] dark:text-[#90CAF9] font-bold border-b border-[#90CAF9]/40 dark:border-[#1E3A6D]">
                  <tr>
                    <th className="p-3 text-start">{t("studentsMgmt.colStudent")}</th>
                    <th className="p-3 text-start">{t("studentsMgmt.colCourseClass")}</th>
                    <th className="p-3 text-start">{t("studentsMgmt.colDate")}</th>
                    <th className="p-3 text-start">{t("studentsMgmt.colStatus")}</th>
                    <th className="p-3 text-start">{t("studentsMgmt.colTeacherRemarks")}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#90CAF9]/20 dark:divide-[#1E3A6D]">
                  {attendanceRecords.slice(0, 15).map((att, idx) => (
                    <tr key={att._id || att.id || idx} className="hover:bg-[#F8FAFD] dark:hover:bg-[#13264A]">
                      <td className="p-3 font-bold text-[#0D47A1] dark:text-white">
                        {att.studentName || att.userName || t("studentsMgmt.defaultStudent")}
                      </td>
                      <td className="p-3 text-slate-600 dark:text-slate-300">
                        {att.courseTitle || att.courseName || t("studentsMgmt.defaultCourse")}
                      </td>
                      <td className="p-3 text-slate-500 dark:text-slate-400 text-[11px]">
                        {att.date ? formatDate(att.date) : t("studentsMgmt.todayLabel")}
                      </td>
                      <td className="p-3">
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                            att.status === "present" || !att.status
                              ? "bg-emerald-100 dark:bg-emerald-950/50 text-emerald-800 dark:text-emerald-300"
                              : "bg-red-100 dark:bg-rose-950/50 text-red-800 dark:text-rose-300"
                          }`}
                        >
                          {att.status === "present" || !att.status
                            ? t("admin.statusPresent")
                            : t("admin.statusAbsent")}
                        </span>
                      </td>
                      <td className="p-3 text-slate-500 dark:text-slate-400 text-[11px]">
                        {att.remarks || att.note || t("studentsMgmt.regularAttendanceDefault")}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="py-12 text-center text-xs text-slate-500 dark:text-slate-400">
              {t("studentsMgmt.noAttendance")}
            </div>
          )}
        </div>
      )}

      {/* ================= TAB 5: Monthly Reports ================= */}
      {activeTab === "reports" && (
        <div className="bg-white dark:bg-[#0F1F3D] rounded-2xl border border-[#90CAF9]/60 dark:border-[#1E3A6D] p-5 shadow-2xs space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-sm font-bold text-[#0D47A1] dark:text-white flex items-center gap-2">
              <FileText className="w-4 h-4 text-[#2196F3] dark:text-[#64B5F6]" />
              <span>{t("studentsMgmt.reportsHeading")}</span>
            </h3>
            <span className="text-xs text-slate-500 dark:text-slate-400 font-bold">
              {t("studentsMgmt.totalReportsLabel", { count: formatNumber(reports.length) })}
            </span>
          </div>

          {loadingReports ? (
            <div className="py-12 text-center text-xs text-slate-500 dark:text-slate-400">
              <RefreshCw className="w-5 h-5 text-[#2196F3] animate-spin mx-auto mb-2" />
              <span>{t("studentsMgmt.loadingReports")}</span>
            </div>
          ) : reports.length > 0 ? (
            <div className="overflow-x-auto border border-[#90CAF9]/40 dark:border-[#1E3A6D] rounded-xl">
              <table className="w-full text-start text-xs">
                <thead className="bg-[#E3F2FD] dark:bg-[#13264A] text-[#0D47A1] dark:text-[#90CAF9] font-bold border-b border-[#90CAF9]/40 dark:border-[#1E3A6D]">
                  <tr>
                    <th className="p-3 text-start">{t("studentsMgmt.colStudent")}</th>
                    <th className="p-3 text-start">{t("studentsMgmt.colMonthYear")}</th>
                    <th className="p-3 text-start">{t("studentsMgmt.colClassAttendance")}</th>
                    <th className="p-3 text-start">{t("studentsMgmt.colTajweedLesson")}</th>
                    <th className="p-3 text-start">{t("studentsMgmt.colGradePerf")}</th>
                    <th className="p-3 text-end">{t("studentsMgmt.colVerifyReport")}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#90CAF9]/20 dark:divide-[#1E3A6D]">
                  {reports.map((rep, idx) => {
                    const repId = rep._id || rep.id || idx;
                    return (
                      <tr key={repId} className="hover:bg-[#F8FAFD] dark:hover:bg-[#13264A]">
                        <td className="p-3">
                          <p className="font-bold text-[#0D47A1] dark:text-white">
                            {rep.studentName || t("studentsMgmt.defaultStudent")}
                          </p>
                          <p className="text-[10px] text-slate-400 font-mono" dir="ltr">
                            {rep.studentId || "0401+"}
                          </p>
                        </td>
                        <td className="p-3 text-slate-600 dark:text-slate-300 font-medium">
                          {rep.month || "—"}
                        </td>
                        <td className="p-3 text-slate-600 dark:text-slate-300">
                          {t("studentsMgmt.daysSuffix", {
                            attended: formatNumber(rep.attendedClasses || 12),
                            total: formatNumber(rep.totalClasses || 12),
                          })}
                        </td>
                        <td className="p-3">
                          <span className="text-emerald-700 dark:text-emerald-400 font-bold block">
                            {rep.tajweedAccuracy || rep.tajweedScore || "—"}
                          </span>
                          {(rep.currentSurah || (Array.isArray(rep.lessonLogs) && rep.lessonLogs.length > 0)) && (
                            <span className="text-[10px] text-slate-500 dark:text-slate-400">
                              {rep.currentSurah ? `${rep.currentSurah} • ` : ""}
                              {Array.isArray(rep.lessonLogs)
                                ? `${formatNumber(rep.lessonLogs.length)} ${t("monthlyReport.logsUnit")}`
                                : ""}
                            </span>
                          )}
                        </td>
                        <td className="p-3">
                          <span className="bg-emerald-100 dark:bg-emerald-950/50 text-emerald-800 dark:text-emerald-300 px-2 py-0.5 rounded-full text-[10px] font-black">
                            {rep.overallGrade || rep.grade || "A+"}
                          </span>
                        </td>
                        <td className="p-3 text-end">
                          <div className="inline-flex items-center justify-end gap-2">
                            <button
                              type="button"
                              onClick={() => setViewingReport(rep)}
                              className="inline-flex items-center gap-1 rounded-lg bg-[#E3F2FD] dark:bg-[#162C54] hover:bg-[#0D47A1] text-[#0D47A1] dark:text-[#90CAF9] hover:text-white px-2.5 py-1 text-[11px] font-bold transition cursor-pointer"
                            >
                              <Eye className="w-3 h-3" />
                              <span>{t("monthlyReport.auditViewBtn")}</span>
                            </button>
                            <Link
                              href={`/verify/${encodeURIComponent(rep.reportSerial || repId)}`}
                              target="_blank"
                              className="inline-flex items-center gap-1 text-[11px] font-bold text-[#2196F3] dark:text-[#64B5F6] hover:underline"
                            >
                              <span>{t("studentsMgmt.verifyReportBtn")}</span>
                              <ArrowUpRight className="w-3 h-3" />
                            </Link>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="py-12 text-center text-xs text-slate-500 dark:text-slate-400">
              {t("studentsMgmt.noReports")}
            </div>
          )}
        </div>
      )}

      {/* MODAL: Admin Audit View for Detailed Monthly Progress Report */}
      {viewingReport && (
        <div
          className="fixed inset-0 z-50 bg-[#072B66]/70 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setViewingReport(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white dark:bg-[#0F1F3D] rounded-3xl max-w-3xl w-full p-6 shadow-2xl border border-[#90CAF9]/75 dark:border-[#1E3A6D] space-y-4 max-h-[90vh] overflow-y-auto"
          >
            <div className="flex items-start justify-between gap-3 border-b border-slate-100 dark:border-[#1E3A6D] pb-3">
              <div>
                <h3 className="text-sm font-extrabold text-[#072B66] dark:text-white flex items-center gap-2">
                  <FileText className="w-4 h-4 text-[#2196F3]" />
                  <span>{t("monthlyReport.adminAuditTitle")}</span>
                </h3>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                  {viewingReport.studentName} ({viewingReport.studentId}) • {viewingReport.courseTitle} •{" "}
                  {viewingReport.month}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setViewingReport(null)}
                className="text-slate-400 hover:text-slate-700 p-1 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
              <div className="rounded-xl bg-[#F4F9FF] dark:bg-[#13264A] p-3">
                <span className="text-[10px] text-slate-500 block">{t("monthlyReport.teacherLabel")}</span>
                <strong className="text-[#072B66] dark:text-white">{viewingReport.teacherName || "—"}</strong>
              </div>
              <div className="rounded-xl bg-[#F4F9FF] dark:bg-[#13264A] p-3">
                <span className="text-[10px] text-slate-500 block">{t("monthlyReport.attendanceLabel")}</span>
                <strong className="text-[#0D47A1] dark:text-[#90CAF9]">
                  {formatNumber(viewingReport.attendedClasses || 0)}/{formatNumber(viewingReport.totalClasses || 0)} ({viewingReport.attendanceRate || "—"})
                </strong>
              </div>
              <div className="rounded-xl bg-[#F4F9FF] dark:bg-[#13264A] p-3">
                <span className="text-[10px] text-slate-500 block">{t("monthlyReport.currentSurahLabel")}</span>
                <strong className="text-[#072B66] dark:text-white">
                  {viewingReport.currentSurah || viewingReport.hifzRevision || "—"}
                </strong>
              </div>
              <div className="rounded-xl bg-[#F4F9FF] dark:bg-[#13264A] p-3">
                <span className="text-[10px] text-slate-500 block">{t("monthlyReport.hifzPositionLabel")}</span>
                <strong className="text-emerald-700 dark:text-emerald-400 font-mono" dir="ltr">
                  {viewingReport.currentHifzPage
                    ? `${t("monthlyReport.pageShort")} ${viewingReport.currentHifzPage}`
                    : "—"}
                  {viewingReport.currentAyah
                    ? ` • ${t("monthlyReport.ayahShort")} ${viewingReport.currentAyah}`
                    : ""}
                </strong>
              </div>
            </div>

            {Array.isArray(viewingReport.lessonLogs) && viewingReport.lessonLogs.length > 0 && (
              <div className="overflow-x-auto border border-[#90CAF9]/45 dark:border-[#1E3A6D] rounded-xl">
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
                    {viewingReport.lessonLogs.map((log, lIdx) => (
                      <tr key={lIdx}>
                        <td className="p-2 font-mono" dir="ltr">{log.date || "—"}</td>
                        <td className="p-2 font-semibold text-[#072B66] dark:text-white">{log.lessonTopic || "—"}</td>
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

            <div className="flex flex-wrap items-center justify-between gap-4 pt-2 border-t border-slate-100 dark:border-[#1E3A6D]">
              <div className="flex items-center gap-3">
                <div className="bg-white p-1.5 rounded-xl border border-slate-200">
                  <QRCode
                    value={`${siteConfig.identity.siteUrl}/verify/${encodeURIComponent(
                      viewingReport.reportSerial || viewingReport._id || ""
                    )}`}
                    size={54}
                    fgColor="#072B66"
                  />
                </div>
                <div className="text-xs">
                  <p className="font-mono font-extrabold text-[#0D47A1] dark:text-[#90CAF9]" dir="ltr">
                    {viewingReport.reportSerial || viewingReport._id}
                  </p>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    {viewingReport.teacherRemarks || "—"}
                  </p>
                </div>
              </div>
              <Link
                href={`/verify/${encodeURIComponent(viewingReport.reportSerial || viewingReport._id || "")}`}
                target="_blank"
                className="btn-primary py-2 px-4 text-xs inline-flex items-center gap-1.5"
              >
                <span>{t("studentsMgmt.verifyReportBtn")}</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: Full Student Profile */}
      <StudentDetailsModal
        mode="student"
        student={selectedStudent}
        fallbackEnrollments={
          selectedStudent
            ? enrollments.filter((e) => {
                const stId = String(selectedStudent._id || selectedStudent.id || "");
                const stEmail = String(selectedStudent.email || "").toLowerCase().trim();
                return (
                  (e.userId && String(e.userId) === stId) ||
                  (stEmail && String(e.userEmail || "").toLowerCase().trim() === stEmail)
                );
              })
            : []
        }
        isOpen={Boolean(selectedStudent)}
        onClose={() => setSelectedStudent(null)}
      />

      {/* MODAL: Full Admission Application Details */}
      <StudentDetailsModal
        mode="admission"
        enrollment={selectedEnrollment}
        isOpen={Boolean(selectedEnrollment)}
        onClose={() => setSelectedEnrollment(null)}
        onApprove={handleApproveEnrollment}
        onReject={(item) => openRejectModal(item)}
        processingId={processingEnrollId}
      />

      {/* MODAL: Edit Student Guardian Email & Contact */}
      {editingStudentContact && (
        <div
          className="fixed inset-0 z-[60] bg-[#072B66]/65 dark:bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => !savingStudentContact && setEditingStudentContact(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white dark:bg-[#0F1F3D] rounded-3xl max-w-md w-full border border-[#90CAF9]/80 dark:border-[#1E3A6D] shadow-2xl overflow-hidden"
          >
            <div className="bg-gradient-to-r from-[#072B66] to-[#0D47A1] px-5 py-4 text-white flex items-center justify-between">
              <div>
                <h3 className="text-sm font-extrabold">{t("admin.editStudentContact")}</h3>
                <p className="text-[11px] text-[#E3F2FD]/85">
                  {editingStudentContact.name} (
                  <span dir="ltr">
                    {editingStudentContact.studentId || editingStudentContact.email}
                  </span>
                  )
                </p>
              </div>
              <button
                type="button"
                onClick={() => setEditingStudentContact(null)}
                className="p-1 rounded-lg bg-white/15 hover:bg-white/25 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveStudentContact} className="p-5 space-y-3.5 text-xs">
              <div>
                <label className="form-label">{t("admin.studentLoginEmail")}</label>
                <input
                  type="text"
                  dir="ltr"
                  readOnly
                  value={editingStudentContact.email || ""}
                  className="form-input bg-slate-100 dark:bg-[#0B1730]/70 text-slate-500 dark:text-slate-400 font-ubuntu-sans cursor-not-allowed"
                />
              </div>

              <div>
                <label className="form-label">{t("studentsMgmt.guardianEmailLabel")}</label>
                <input
                  type="email"
                  dir="ltr"
                  value={contactForm.guardianEmail}
                  onChange={(e) =>
                    setContactForm({ ...contactForm, guardianEmail: e.target.value })
                  }
                  placeholder={t("placeholders.guardianEmail")}
                  className="form-input font-ubuntu-sans"
                />
                <p className="text-[10px] text-slate-500 dark:text-slate-400 mt-1">
                  {t("studentsMgmt.guardianEmailHint")}
                </p>
              </div>

              <div>
                <label className="form-label">{t("studentsMgmt.routingLabel")}</label>
                <select
                  value={contactForm.guardianEmailRouting}
                  onChange={(e) =>
                    setContactForm({ ...contactForm, guardianEmailRouting: e.target.value })
                  }
                  className="form-select"
                >
                  <option value="both">{t("studentsMgmt.routingBoth")}</option>
                  <option value="guardian_only">{t("studentsMgmt.routingGuardianOnly")}</option>
                  <option value="student_only">{t("studentsMgmt.routingStudentOnly")}</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="form-label">{t("studentsMgmt.phoneWhatsappLabel")}</label>
                  <input
                    type="text"
                    dir="ltr"
                    value={contactForm.whatsapp}
                    onChange={(e) =>
                      setContactForm({
                        ...contactForm,
                        whatsapp: e.target.value,
                        phone: e.target.value,
                      })
                    }
                    placeholder={t("placeholders.phone")}
                    className="form-input"
                  />
                </div>
                <div>
                  <label className="form-label">{t("admin.monthlyFeeAmount")}</label>
                  <input
                    type="number"
                    min="0"
                    value={contactForm.monthlyFee}
                    onChange={(e) =>
                      setContactForm({ ...contactForm, monthlyFee: e.target.value })
                    }
                    placeholder={t("placeholders.amount")}
                    className="form-input font-mono"
                  />
                </div>
              </div>

              <div className="pt-2 border-t border-slate-100 dark:border-[#1E3A6D] flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setEditingStudentContact(null)}
                  disabled={savingStudentContact}
                  className="btn-outline py-2 px-3.5 text-xs"
                >
                  {t("common.cancel")}
                </button>
                <button
                  type="submit"
                  disabled={savingStudentContact}
                  className="btn-primary py-2 px-4 text-xs flex items-center gap-1.5"
                >
                  {savingStudentContact && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  <span>{t("common.save")}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: Reject Reason */}
      {rejectingItem && (
        <div className="fixed inset-0 z-[60] bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-[#0F1F3D] rounded-2xl max-w-sm w-full p-5 shadow-xl border border-red-200 dark:border-rose-800/60 space-y-3">
            <h3 className="font-bold text-sm text-red-600 dark:text-rose-400">
              {t("studentsMgmt.rejectModalTitle")}
            </h3>
            <textarea
              rows={3}
              value={rejectFeedback}
              onChange={(e) => setRejectFeedback(e.target.value)}
              className="w-full p-2.5 border border-slate-200 dark:border-[#1E3A6D] bg-white dark:bg-[#0B1730] text-slate-800 dark:text-slate-100 rounded-xl text-xs focus:outline-hidden focus:border-red-500"
              placeholder={t("studentsMgmt.rejectPlaceholder")}
            />
            <div className="flex justify-end gap-2">
              <button
                onClick={() => setRejectingItem(null)}
                className="btn-outline py-1.5 px-3 text-xs"
              >
                {t("common.cancel")}
              </button>
              <button
                onClick={submitRejectEnrollment}
                className="bg-red-600 hover:bg-red-700 text-white font-bold py-1.5 px-4 rounded-xl text-xs transition cursor-pointer"
              >
                {t("studentsMgmt.confirmRejectBtn")}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
