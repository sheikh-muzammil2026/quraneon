"use client";
/* eslint-disable @next/next/no-img-element */

import { useState } from "react";
import Link from "next/link";
import {
  Briefcase,
  Users,
  CalendarCheck2,
  CalendarX2,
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
  FileText,
  ExternalLink,
  UserCheck,
  UserX,
  ShieldAlert,
  Loader2,
  Pencil,
  Landmark,
  Tag,
} from "lucide-react";
import { toast } from "react-toastify";
import { resolveApiMessage } from "@/lib/toast-utils";
import { buildApiUrl, buildClientAuthHeaders } from "@/lib/api-client";
import { triggerClientTagRevalidation } from "@/lib/client-cache";
import TeacherCvModal from "@/components/dashboard/TeacherCvModal";
import AdminTeacherEditModal, {
  FEATURED_INSTITUTIONS,
} from "@/components/dashboard/AdminTeacherEditModal";
import LeavePolicyManagerClient from "@/components/dashboard/LeavePolicyManagerClient";
import { normalizeLeavePolicy } from "@/lib/leave-policy-defaults";
import { useLanguage } from "@/context/LanguageContext";
import OnlineStatusDot, { useOnlinePresence } from "@/components/shared/OnlineStatusDot";
import CountryFlag from "@/components/shared/CountryFlag";

const TEACHER_SECTION_MAP = {
  directory: { tab: "teachers", titleKey: "teachersMgmt.dirTitle", subKey: "teachersMgmt.dirSubtitle" },
  applications: { tab: "applications", titleKey: "teachersMgmt.appTitle", subKey: "teachersMgmt.appSubtitle" },
  attendance: { tab: "attendance", titleKey: "teachersMgmt.attTitle", subKey: "teachersMgmt.attSubtitle" },
  leaves: { tab: "leaves", titleKey: "teachersMgmt.leaveTitle", subKey: "teachersMgmt.leaveSubtitle" },
};

export default function TeachersManagementView({
  section = "directory",
  initialTeachers = [],
  initialApplications = [],
  initialAttendance = [],
  initialAttendanceStats = {},
  initialLeaves = [],
  initialLeaveStats = {},
  initialLeavePolicy = null,
  sessionUser = null,
}) {
  const { t, formatNumber, formatDate } = useLanguage();
  const { isUserOnlineNow } = useOnlinePresence(true);
  const sectionMeta = TEACHER_SECTION_MAP[section] || TEACHER_SECTION_MAP.directory;
  const activeTab = sectionMeta.tab;
  const isSuperAdmin = String(sessionUser?.role || "").toLowerCase() === "super_admin";
  const [leavePolicy, setLeavePolicy] = useState(() => normalizeLeavePolicy(initialLeavePolicy));
  const [leaveSubTab, setLeaveSubTab] = useState("requests"); // "requests" | "policy"
  const advanceNoticeDays = Number(leavePolicy?.limits?.advanceNoticeDays ?? 7);

  // Tab 1: Teachers Directory
  const [teachers, setTeachers] = useState(initialTeachers);
  const [loadingTeachers, setLoadingTeachers] = useState(false);
  const [teacherSearch, setTeacherSearch] = useState("");
  const [teacherStatusFilter, setTeacherStatusFilter] = useState("all");
  const [togglingStatusId, setTogglingStatusId] = useState(null);
  const [deletingTeacher, setDeletingTeacher] = useState(null);
  const [deletingTeacherLoading, setDeletingTeacherLoading] = useState(false);

  // Tab 2: Applications & CVs
  const [applications, setApplications] = useState(initialApplications);
  const [loadingApplications, setLoadingApplications] = useState(false);
  const [appSearch, setAppSearch] = useState("");
  const [appStatusFilter, setAppStatusFilter] = useState("all");
  const [selectedApp, setSelectedApp] = useState(null);
  const [selectedTeacherUser, setSelectedTeacherUser] = useState(null);
  const [approvingApp, setApprovingApp] = useState(null);
  const [approveCategory, setApproveCategory] = useState("General");
  const [approveHourlyRate, setApproveHourlyRate] = useState("500");
  const [approveCurrency, setApproveCurrency] = useState("BDT");
  const [approveDisplayInstitution, setApproveDisplayInstitution] = useState("");
  const [approveSubjectsText, setApproveSubjectsText] = useState("");
  const [approveBio, setApproveBio] = useState("");
  const [editingTarget, setEditingTarget] = useState(null); // { mode: "teacher"|"application", record }
  const [rejectingApp, setRejectingApp] = useState(null);
  const [rejectReason, setRejectReason] = useState("");
  const [processingAppId, setProcessingAppId] = useState(null);

  // Tab 3: Attendance State
  const [attendanceRecords, setAttendanceRecords] = useState(initialAttendance);
  const [attendanceStats, setAttendanceStats] = useState(initialAttendanceStats);
  const [attendanceDateFilter, setAttendanceDateFilter] = useState(
    new Date().toISOString().split("T")[0]
  );
  const [loadingAttendance, setLoadingAttendance] = useState(false);

  // Tab 4: Leaves State
  const [leaves, setLeaves] = useState(initialLeaves);
  const [, setLeaveStats] = useState(initialLeaveStats);
  const [leaveStatusFilter, setLeaveStatusFilter] = useState("all");
  const [loadingLeaves, setLoadingLeaves] = useState(false);
  const [reviewingLeave, setReviewingLeave] = useState(null);
  const [leaveRemarks, setLeaveRemarks] = useState("");
  const [processingLeaveId, setProcessingLeaveId] = useState(null);

  const fetchTeachers = async () => {
    setLoadingTeachers(true);
    try {
      const res = await fetch(buildApiUrl("/api/users/users?role=teacher"), {
        headers: buildClientAuthHeaders(),
      });
      if (res.ok) {
        const data = await res.json().catch(() => []);
        setTeachers(Array.isArray(data) ? data : []);
      }
    } catch (err) {
      console.error("Failed to fetch teachers:", err);
      toast.error(t("teachersMgmt.errLoadTeachers"));
    } finally {
      setLoadingTeachers(false);
    }
  };

  const fetchApplications = async () => {
    setLoadingApplications(true);
    try {
      const res = await fetch(buildApiUrl("/api/teacher-applications"), {
        headers: buildClientAuthHeaders(),
      });
      const data = await res.json().catch(() => ({}));
      if (data.success && Array.isArray(data.applications)) {
        setApplications(data.applications);
      }
    } catch (err) {
      console.error("Failed to fetch applications:", err);
      toast.error(t("teachersMgmt.errLoadApps"));
    } finally {
      setLoadingApplications(false);
    }
  };

  const fetchAttendance = async (date) => {
    setLoadingAttendance(true);
    try {
      const targetDate = date || attendanceDateFilter;
      const res = await fetch(buildApiUrl(`/api/teacher-attendance?date=${targetDate}`), {
        headers: buildClientAuthHeaders(),
      });
      const data = await res.json().catch(() => ({}));
      if (data.success) {
        setAttendanceRecords(Array.isArray(data.records) ? data.records : []);
        setAttendanceStats(data.stats || {});
      }
    } catch (err) {
      console.error("Failed to fetch attendance:", err);
    } finally {
      setLoadingAttendance(false);
    }
  };

  const fetchLeaves = async (status = "all") => {
    setLoadingLeaves(true);
    try {
      const url =
        status && status !== "all" ? `/api/teacher-leaves?status=${status}` : "/api/teacher-leaves";
      const res = await fetch(buildApiUrl(url), {
        headers: buildClientAuthHeaders(),
      });
      const data = await res.json().catch(() => ({}));
      if (data.success) {
        setLeaves(Array.isArray(data.leaves) ? data.leaves : []);
        setLeaveStats(data.stats || {});
      }
    } catch (err) {
      console.error("Failed to fetch leaves:", err);
    } finally {
      setLoadingLeaves(false);
    }
  };

  const handleToggleTeacherStatus = async (teacherId, currentStatus) => {
    const nextStatus = currentStatus === "active" ? "inactive" : "active";
    setTogglingStatusId(teacherId);
    try {
      const res = await fetch(buildApiUrl(`/api/users/users/${teacherId}/status`), {
        method: "PATCH",
        headers: buildClientAuthHeaders(),
        body: JSON.stringify({ status: nextStatus }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.success) {
        toast.success(
          t("teachersMgmt.teacherStatusToast", {
            status:
              nextStatus === "active"
                ? t("studentsMgmt.statusActive")
                : t("studentsMgmt.statusInactive"),
          })
        );
        setTeachers((prev) =>
          prev.map((item) =>
            item._id === teacherId || item.id === teacherId ? { ...item, status: nextStatus } : item
          )
        );
      } else {
        toast.error(resolveApiMessage(data.message, t("studentsMgmt.errStatusToggle"), t));
      }
    } catch (err) {
      console.error("Toggle teacher status error:", err);
      toast.error(t("toasts.networkError"));
    } finally {
      setTogglingStatusId(null);
    }
  };

  const handleConfirmDeleteTeacher = async () => {
    if (!deletingTeacher) return;
    const tId = deletingTeacher._id || deletingTeacher.id;
    const tEmailLower = String(deletingTeacher.email || "").trim().toLowerCase();
    const tCode = String(deletingTeacher.teacherId || "").trim();

    setDeletingTeacherLoading(true);
    try {
      const res = await fetch(buildApiUrl(`/api/users/users/${encodeURIComponent(tId)}`), {
        method: "DELETE",
        headers: buildClientAuthHeaders(),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.success) {
        toast.success(resolveApiMessage(data.message, t("teachersMgmt.teacherDeletedToast"), t));
        setTeachers((prev) => prev.filter((item) => String(item._id || item.id) !== String(tId)));
        setApplications((prev) =>
          prev.filter((a) => {
            const appEmail = String(a.email || "").trim().toLowerCase();
            const appTid = String(a.teacherId || "").trim();
            if (tEmailLower && appEmail === tEmailLower) return false;
            if (tCode && appTid === tCode) return false;
            return true;
          })
        );
        if (
          selectedTeacherUser &&
          String(selectedTeacherUser._id || selectedTeacherUser.id) === String(tId)
        ) {
          setSelectedTeacherUser(null);
          setSelectedApp(null);
        }
        setDeletingTeacher(null);
      } else {
        toast.error(resolveApiMessage(data.message, t("teachersMgmt.errDeleteTeacher"), t));
      }
    } catch (err) {
      console.error("Delete teacher error:", err);
      toast.error(t("toasts.networkError"));
    } finally {
      setDeletingTeacherLoading(false);
    }
  };

  const openApproveModal = (appOrId) => {
    const appObj =
      typeof appOrId === "object" && appOrId !== null
        ? appOrId
        : applications.find((a) => String(a._id || a.id) === String(appOrId)) || selectedApp;
    if (!appObj) return;
    const rawDept = String(appObj.teacherCategory || appObj.department || appObj.specialization || "").toLowerCase();
    let guessedCat = "General";
    if (rawDept.includes("hifz") || rawDept.includes("হিফজ") || rawDept.includes("حفظ")) guessedCat = "Hifz";
    else if (rawDept.includes("arab") || rawDept.includes("আরবি") || rawDept.includes("عرب")) guessedCat = "Arabic";
    else if (rawDept.includes("tajweed") || rawDept.includes("nazera") || rawDept.includes("নাজেরা")) guessedCat = "Tajweed";
    else if (rawDept.includes("fiqh") || rawDept.includes("aqeedah") || rawDept.includes("ফিকহ")) guessedCat = "Fiqh & Aqeedah";
    setApproveCategory(appObj.teacherCategory || guessedCat);
    setApproveHourlyRate(appObj.hourlyRate !== undefined ? String(appObj.hourlyRate) : "500");
    setApproveCurrency(appObj.rateCurrency || "BDT");
    setApproveDisplayInstitution(
      appObj.displayInstitution ||
        appObj.currentUniversity ||
        appObj.institutionAttended ||
        ""
    );
    setApproveSubjectsText(
      Array.isArray(appObj.subjects) ? appObj.subjects.join(", ") : ""
    );
    setApproveBio(appObj.bio || "");
    setApprovingApp(appObj);
  };

  const handleApproveApp = async (appId, compensation = null) => {
    setProcessingAppId(appId);
    try {
      const payload = {
        action: "approve",
        status: "approved",
        ...(compensation
          ? {
              teacherCategory: compensation.teacherCategory,
              hourlyRate: Number(compensation.hourlyRate || 0),
              rateCurrency: compensation.rateCurrency || "BDT",
              displayInstitution: String(compensation.displayInstitution || "").trim(),
              subjects: String(compensation.subjectsText || "")
                .split(/[,;\n]+/)
                .map((s) => s.trim())
                .filter(Boolean),
              bio: String(compensation.bio || "").trim(),
            }
          : {}),
      };
      const res = await fetch(buildApiUrl(`/api/teacher-applications/${appId}`), {
        method: "PATCH",
        headers: buildClientAuthHeaders(),
        body: JSON.stringify(payload),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.success) {
        triggerClientTagRevalidation(["faculty"]);
        toast.success(resolveApiMessage(data.message, t("teachersMgmt.appApprovedToast"), t));
        setApplications((prev) =>
          prev.map((a) =>
            a._id === appId || a.id === appId
              ? {
                  ...a,
                  status: "approved",
                  teacherId: data.teacherId || a.teacherId,
                  teacherCategory: data.teacherCategory || compensation?.teacherCategory || a.teacherCategory,
                  hourlyRate: data.hourlyRate ?? (compensation ? Number(compensation.hourlyRate || 0) : a.hourlyRate),
                  rateCurrency: data.rateCurrency || compensation?.rateCurrency || a.rateCurrency,
                  displayInstitution: data.displayInstitution ?? compensation?.displayInstitution ?? a.displayInstitution,
                  subjects: data.subjects ?? a.subjects,
                  bio: data.bio ?? compensation?.bio ?? a.bio,
                  approvedAt: data.approvedAt || new Date().toISOString(),
                }
              : a
          )
        );
        if (selectedApp && (selectedApp._id === appId || selectedApp.id === appId)) {
          setSelectedApp((prev) => ({
            ...prev,
            status: "approved",
            teacherId: data.teacherId || prev?.teacherId,
            teacherCategory: data.teacherCategory || compensation?.teacherCategory || prev?.teacherCategory,
            hourlyRate: data.hourlyRate ?? (compensation ? Number(compensation.hourlyRate || 0) : prev?.hourlyRate),
            rateCurrency: data.rateCurrency || compensation?.rateCurrency || prev?.rateCurrency,
            displayInstitution: data.displayInstitution ?? compensation?.displayInstitution ?? prev?.displayInstitution,
            subjects: data.subjects ?? prev?.subjects,
            bio: data.bio ?? compensation?.bio ?? prev?.bio,
            approvedAt: data.approvedAt || new Date().toISOString(),
          }));
        }
        setApprovingApp(null);
        fetchTeachers();
      } else {
        toast.error(resolveApiMessage(data.message, t("teachersMgmt.errApproveApp"), t));
      }
    } catch (err) {
      console.error("Approve app error:", err);
      toast.error(t("toasts.networkError"));
    } finally {
      setProcessingAppId(null);
    }
  };

  const submitRejectApp = async () => {
    if (!rejectingApp) return;
    const appId = rejectingApp._id || rejectingApp.id;
    const trimmedReason = rejectReason.trim();
    setProcessingAppId(appId);
    try {
      const res = await fetch(buildApiUrl(`/api/teacher-applications/${appId}`), {
        method: "PATCH",
        headers: buildClientAuthHeaders(),
        body: JSON.stringify({
          action: "reject",
          status: "rejected",
          rejectionReason: trimmedReason,
          rejectReason: trimmedReason,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.success) {
        const finalReason = data.rejectionReason || trimmedReason;
        toast.info(resolveApiMessage(data.message, t("teachersMgmt.appRejectedToast"), t));
        setApplications((prev) =>
          prev.map((a) =>
            a._id === appId || a.id === appId
              ? {
                  ...a,
                  status: "rejected",
                  rejectionReason: finalReason,
                  rejectReason: finalReason,
                }
              : a
          )
        );
        if (selectedApp && (selectedApp._id === appId || selectedApp.id === appId)) {
          setSelectedApp((prev) => ({
            ...prev,
            status: "rejected",
            rejectionReason: finalReason,
            rejectReason: finalReason,
          }));
        }
        setRejectingApp(null);
        setRejectReason("");
      } else {
        toast.error(resolveApiMessage(data.message, t("studentsMgmt.errReject"), t));
      }
    } catch (err) {
      console.error("Reject app error:", err);
      toast.error(t("toasts.networkError"));
    } finally {
      setProcessingAppId(null);
    }
  };

  const handleOpenTeacherCv = (teacher) => {
    const emailLower = String(teacher?.email || "").trim().toLowerCase();
    const matchedApp = emailLower
      ? applications.find((a) => String(a.email || "").trim().toLowerCase() === emailLower) || null
      : null;
    setSelectedTeacherUser(teacher);
    setSelectedApp(matchedApp);
  };

  const handleCloseCvModal = () => {
    setSelectedApp(null);
    setSelectedTeacherUser(null);
  };

  const handleDeleteApp = async (appId) => {
    if (!confirm(t("teachersMgmt.confirmDeleteApp"))) return;
    setProcessingAppId(appId);
    try {
      const res = await fetch(buildApiUrl(`/api/teacher-applications/${appId}`), {
        method: "DELETE",
        headers: buildClientAuthHeaders(),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.success) {
        toast.success(t("teachersMgmt.appDeletedToast"));
        setApplications((prev) => prev.filter((a) => a._id !== appId && a.id !== appId));
        if (selectedApp && (selectedApp._id === appId || selectedApp.id === appId)) {
          setSelectedApp(null);
        }
      } else {
        toast.error(resolveApiMessage(data.message, t("studentsMgmt.errDeleteAdm"), t));
      }
    } catch (err) {
      console.error("Delete app error:", err);
      toast.error(t("toasts.networkError"));
    } finally {
      setProcessingAppId(null);
    }
  };

  const handleUpdateLeaveStatus = async (leaveId, status, remarks = "") => {
    setProcessingLeaveId(leaveId);
    try {
      const res = await fetch(buildApiUrl(`/api/teacher-leaves/${leaveId}`), {
        method: "PATCH",
        headers: buildClientAuthHeaders(),
        body: JSON.stringify({ status, adminRemarks: remarks }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.success) {
        toast.success(
          t("teachersMgmt.leaveStatusToast", {
            status:
              status === "approved"
                ? t("studentsMgmt.filterApproved")
                : t("studentsMgmt.filterRejected"),
          })
        );
        setLeaves((prev) =>
          prev.map((l) =>
            l._id === leaveId || l.id === leaveId ? { ...l, status, adminRemarks: remarks } : l
          )
        );
        setReviewingLeave(null);
        setLeaveRemarks("");
      } else {
        toast.error(resolveApiMessage(data.message, t("admin.errUpdate"), t));
      }
    } catch (err) {
      console.error("Leave update error:", err);
      toast.error(t("toasts.networkError"));
    } finally {
      setProcessingLeaveId(null);
    }
  };

  const filteredTeachers = teachers.filter((item) => {
    const matchesSearch =
      (item.name || "").toLowerCase().includes(teacherSearch.toLowerCase()) ||
      (item.email || "").toLowerCase().includes(teacherSearch.toLowerCase()) ||
      (item.phone || "").toLowerCase().includes(teacherSearch.toLowerCase()) ||
      (item.designation || "").toLowerCase().includes(teacherSearch.toLowerCase());
    const matchesStatus =
      teacherStatusFilter === "all" || (item.status || "active") === teacherStatusFilter;
    return matchesSearch && matchesStatus;
  });

  const filteredApplications = applications.filter((a) => {
    const matchesSearch =
      (a.name || "").toLowerCase().includes(appSearch.toLowerCase()) ||
      (a.email || "").toLowerCase().includes(appSearch.toLowerCase()) ||
      (a.phone || "").toLowerCase().includes(appSearch.toLowerCase()) ||
      (a.countryOfResidence || a.country || "").toLowerCase().includes(appSearch.toLowerCase()) ||
      (a.department || "").toLowerCase().includes(appSearch.toLowerCase());
    const matchesStatus = appStatusFilter === "all" || a.status === appStatusFilter;
    return matchesSearch && matchesStatus;
  });

  const pendingAppsCount = applications.filter((a) => a.status === "pending" || !a.status).length;
  const pendingLeavesCount = leaves.filter((l) => l.status === "pending").length;

  return (
    <div className="space-y-6 pb-10">
      {/* Top Header */}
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
              href="/dashboard/admin/academics/teachers-management/directory"
              className="text-[#2196F3] dark:text-[#64B5F6] hover:underline"
            >
              {t("sidebar.teachersMgmt")}
            </Link>
            <span>/</span>
            <span className="text-[#0D47A1] dark:text-[#90CAF9]">{t(sectionMeta.titleKey)}</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-black text-[#0D47A1] dark:text-white flex items-center gap-2">
            <Briefcase className="w-6 h-6 text-[#2196F3] dark:text-[#64B5F6] shrink-0" />
            <span>{t(sectionMeta.titleKey)}</span>
          </h1>
          <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
            {t(sectionMeta.subKey)}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => {
              fetchTeachers();
              fetchApplications();
              fetchAttendance();
              fetchLeaves();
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

      {/* Metric Summary Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-[#0F1F3D] p-4 rounded-xl border border-[#90CAF9]/60 dark:border-[#1E3A6D] shadow-2xs flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#E3F2FD] dark:bg-[#162C54] text-[#0D47A1] dark:text-[#90CAF9] flex items-center justify-center shrink-0">
            <Users className="w-5 h-5 text-[#2196F3] dark:text-[#64B5F6]" />
          </div>
          <div>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 font-bold">
              {t("teachersMgmt.kpiTotalTeachers")}
            </p>
            <h3 className="text-lg font-black text-[#0D47A1] dark:text-white">
              {formatNumber(teachers.length)}
            </h3>
          </div>
        </div>

        <div className="bg-white dark:bg-[#0F1F3D] p-4 rounded-xl border border-amber-200 dark:border-amber-800/60 shadow-2xs flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-amber-50 dark:bg-amber-950/50 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0">
            <Briefcase className="w-5 h-5" />
          </div>
          <div>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 font-bold">
              {t("teachersMgmt.kpiPendingApps")}
            </p>
            <h3 className="text-lg font-black text-amber-700 dark:text-amber-400">
              {formatNumber(pendingAppsCount)}
            </h3>
          </div>
        </div>

        <div className="bg-white dark:bg-[#0F1F3D] p-4 rounded-xl border border-emerald-200 dark:border-emerald-800/60 shadow-2xs flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
            <CalendarCheck2 className="w-5 h-5" />
          </div>
          <div>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 font-bold">
              {t("teachersMgmt.kpiPresentToday")}
            </p>
            <h3 className="text-lg font-black text-emerald-700 dark:text-emerald-400">
              {formatNumber(attendanceStats.totalDaysPresent || attendanceRecords.length)}
            </h3>
          </div>
        </div>

        <div className="bg-white dark:bg-[#0F1F3D] p-4 rounded-xl border border-rose-200 dark:border-rose-800/60 shadow-2xs flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-rose-50 dark:bg-rose-950/50 text-rose-600 dark:text-rose-400 flex items-center justify-center shrink-0">
            <CalendarX2 className="w-5 h-5" />
          </div>
          <div>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 font-bold">
              {t("teachersMgmt.kpiPendingLeaves")}
            </p>
            <h3 className="text-lg font-black text-rose-700 dark:text-rose-400">
              {formatNumber(pendingLeavesCount)}
            </h3>
          </div>
        </div>
      </div>

      {/* ================= TAB 1: Teachers Directory ================= */}
      {activeTab === "teachers" && (
        <div className="bg-white dark:bg-[#0F1F3D] rounded-2xl border border-[#90CAF9]/60 dark:border-[#1E3A6D] p-5 shadow-2xs space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="relative flex-1 max-w-md">
              <input
                type="text"
                value={teacherSearch}
                onChange={(e) => setTeacherSearch(e.target.value)}
                placeholder={t("teachersMgmt.searchDirPlaceholder")}
                className="w-full ps-9 pe-3 py-2 border border-[#90CAF9]/60 dark:border-[#1E3A6D] rounded-xl bg-[#E3F2FD]/20 dark:bg-[#0B1730] text-xs text-slate-800 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-hidden focus:border-[#2196F3]"
              />
              <Search className="w-4 h-4 text-slate-400 absolute start-3 top-2.5" />
            </div>

            <div className="flex items-center gap-2">
              <span className="text-xs text-slate-500 dark:text-slate-400 font-bold shrink-0">
                {t("teachersMgmt.filterLabel")}
              </span>
              {[
                { id: "all", label: t("studentsMgmt.filterAll") },
                { id: "active", label: t("studentsMgmt.statusActive") },
                { id: "inactive", label: t("studentsMgmt.statusInactive") },
              ].map((st) => (
                <button
                  key={st.id}
                  onClick={() => setTeacherStatusFilter(st.id)}
                  className={`px-3 py-1 text-xs font-bold rounded-lg transition cursor-pointer ${
                    teacherStatusFilter === st.id
                      ? "bg-[#0D47A1] dark:bg-[#2196F3] text-white"
                      : "bg-[#E3F2FD] dark:bg-[#13264A] text-[#0D47A1] dark:text-[#90CAF9] hover:bg-[#90CAF9]/40 dark:hover:bg-[#162C54]"
                  }`}
                >
                  {st.label}
                </button>
              ))}
            </div>
          </div>

          {loadingTeachers ? (
            <div className="py-12 text-center text-xs text-slate-500 dark:text-slate-400">
              <RefreshCw className="w-5 h-5 text-[#2196F3] animate-spin mx-auto mb-2" />
              <span>{t("teachersMgmt.loadingTeachers")}</span>
            </div>
          ) : filteredTeachers.length > 0 ? (
            <div className="overflow-x-auto border border-[#90CAF9]/40 dark:border-[#1E3A6D] rounded-xl">
              <table className="w-full text-start text-xs">
                <thead className="bg-[#E3F2FD] dark:bg-[#13264A] text-[#0D47A1] dark:text-[#90CAF9] font-bold border-b border-[#90CAF9]/40 dark:border-[#1E3A6D]">
                  <tr>
                    <th className="p-3 text-start">{t("teachersMgmt.colTeacher")}</th>
                    <th className="p-3 text-start">{t("teachersMgmt.colDesignationDept")}</th>
                    <th className="p-3 text-start">{t("teachersMgmt.colContact")}</th>
                    <th className="p-3 text-start">{t("teachersMgmt.colQualification")}</th>
                    <th className="p-3 text-start">{t("teachersMgmt.colStatus")}</th>
                    <th className="p-3 text-end">{t("teachersMgmt.colAction")}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#90CAF9]/20 dark:divide-[#1E3A6D]">
                  {filteredTeachers.map((teacher) => {
                    const tId = teacher._id || teacher.id;
                    const isActive = (teacher.status || "active") === "active";
                    return (
                      <tr
                        key={tId}
                        className="hover:bg-[#F8FAFD] dark:hover:bg-[#13264A] transition"
                      >
                        <td className="p-3">
                          <div className="flex items-center gap-2.5">
                            <div className="relative shrink-0">
                              {teacher.image ? (
                                <img
                                  src={teacher.image}
                                  alt={teacher.name}
                                  className="w-8 h-8 rounded-full object-cover border border-[#90CAF9]"
                                />
                              ) : (
                                <div className="w-8 h-8 rounded-full bg-[#E3F2FD] dark:bg-[#162C54] text-[#0D47A1] dark:text-[#90CAF9] font-bold flex items-center justify-center border border-[#90CAF9] dark:border-[#244785]">
                                  {teacher.name ? teacher.name.charAt(0).toUpperCase() : "T"}
                                </div>
                              )}
                              <OnlineStatusDot
                                isOnline={isUserOnlineNow(teacher)}
                                size="xs"
                                className="absolute -bottom-0.5 -end-0.5"
                              />
                            </div>
                            <div>
                              <div className="flex items-center gap-1.5 flex-wrap">
                                <p className="font-bold text-[#0D47A1] dark:text-white">
                                  {teacher.name}
                                </p>
                                <CountryFlag
                                  country={teacher.country}
                                  countryCode={teacher.countryCode}
                                  nationality={teacher.nationality}
                                  phone={teacher.phone}
                                  size="xs"
                                />
                              </div>
                              <p className="text-[10px] text-slate-400" dir="ltr">
                                {teacher.email}
                              </p>
                              {teacher.attendanceMetrics && (
                                <div className="flex flex-wrap items-center gap-1.5 mt-1">
                                  <span className="inline-flex items-center px-1.5 py-0.5 rounded bg-amber-50 dark:bg-amber-950/50 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-800/60 text-[10px] font-bold">
                                    {t("attendanceCounters.approvedLeaveDays")}:{" "}
                                    {formatNumber(teacher.attendanceMetrics.approvedLeaveDays || 0)}
                                  </span>
                                  <span className="inline-flex items-center px-1.5 py-0.5 rounded bg-rose-50 dark:bg-rose-950/50 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-800/60 text-[10px] font-bold">
                                    {t("attendanceCounters.missedClasses")}:{" "}
                                    {formatNumber(teacher.attendanceMetrics.missedClasses || 0)}
                                  </span>
                                </div>
                              )}
                            </div>
                          </div>
                        </td>
                        <td className="p-3">
                          <span className="font-semibold text-[#0D47A1] dark:text-slate-100 block">
                            {teacher.designation || t("teachersMgmt.defaultDesignation")}
                          </span>
                          <span className="text-[10px] text-[#2196F3] dark:text-[#64B5F6] font-medium">
                            {teacher.department || t("teachersMgmt.defaultDepartment")}
                          </span>
                        </td>
                        <td className="p-3 text-slate-600 dark:text-slate-300" dir="ltr">
                          {teacher.phone || t("studentsMgmt.noInfo")}
                        </td>
                        <td className="p-3 text-slate-600 dark:text-slate-300 max-w-xs">
                          <span className="block truncate">
                            {teacher.qualification || t("teachersMgmt.notProvided")}
                          </span>
                          {(teacher.displayInstitution || teacher.currentUniversity || teacher.institutionAttended) && (
                            <span className="inline-flex items-center gap-1 mt-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#E3F2FD] dark:bg-[#162C54] text-[#0D47A1] dark:text-[#90CAF9] border border-[#90CAF9]/60 dark:border-[#244785] max-w-[210px] truncate">
                              <Landmark className="w-2.5 h-2.5 shrink-0 text-[#2196F3]" />
                              <span className="truncate">
                                {teacher.displayInstitution ||
                                  teacher.currentUniversity ||
                                  teacher.institutionAttended}
                              </span>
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
                              onClick={() => handleOpenTeacherCv(teacher)}
                              className="p-1.5 text-[#0D47A1] dark:text-[#90CAF9] hover:bg-[#E3F2FD] dark:hover:bg-[#162C54] rounded-lg transition cursor-pointer"
                              title={t("teachersMgmt.viewCvTitle")}
                            >
                              <Eye className="w-4 h-4" />
                            </button>

                            <button
                              type="button"
                              onClick={() =>
                                setEditingTarget({ mode: "teacher", record: teacher })
                              }
                              className="p-1.5 text-[#2196F3] dark:text-[#64B5F6] hover:bg-[#E3F2FD] dark:hover:bg-[#162C54] rounded-lg transition cursor-pointer"
                              title={t("teachersMgmt.editTeacherBtn")}
                            >
                              <Pencil className="w-3.5 h-3.5" />
                            </button>

                            <button
                              type="button"
                              onClick={() =>
                                handleToggleTeacherStatus(tId, teacher.status || "active")
                              }
                              disabled={togglingStatusId === tId}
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

                            <button
                              type="button"
                              onClick={() => setDeletingTeacher(teacher)}
                              className="p-1.5 text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 rounded-lg transition cursor-pointer"
                              title={t("teachersMgmt.deleteTeacherTitle")}
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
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
              {t("teachersMgmt.noTeachersFound")}
            </div>
          )}
        </div>
      )}

      {/* ================= TAB 2: Job Applications & CVs ================= */}
      {activeTab === "applications" && (
        <div className="bg-white dark:bg-[#0F1F3D] rounded-2xl border border-[#90CAF9]/60 dark:border-[#1E3A6D] p-5 shadow-2xs space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="relative flex-1 max-w-md">
              <input
                type="text"
                value={appSearch}
                onChange={(e) => setAppSearch(e.target.value)}
                placeholder={t("teachersMgmt.searchAppPlaceholder")}
                className="w-full ps-9 pe-3 py-2 border border-[#90CAF9]/60 dark:border-[#1E3A6D] rounded-xl bg-[#E3F2FD]/20 dark:bg-[#0B1730] text-xs text-slate-800 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-hidden focus:border-[#2196F3]"
              />
              <Search className="w-4 h-4 text-slate-400 absolute start-3 top-2.5" />
            </div>

            <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
              <span className="text-xs text-slate-500 dark:text-slate-400 font-bold shrink-0">
                {t("teachersMgmt.filterLabel")}
              </span>
              {[
                { id: "all", label: t("studentsMgmt.filterAll") },
                { id: "pending", label: t("studentsMgmt.filterPending") },
                { id: "approved", label: t("studentsMgmt.filterApproved") },
                { id: "rejected", label: t("studentsMgmt.filterRejected") },
              ].map((st) => (
                <button
                  key={st.id}
                  onClick={() => setAppStatusFilter(st.id)}
                  className={`px-3 py-1 text-xs font-bold rounded-lg transition cursor-pointer whitespace-nowrap ${
                    appStatusFilter === st.id
                      ? "bg-[#0D47A1] dark:bg-[#2196F3] text-white"
                      : "bg-[#E3F2FD] dark:bg-[#13264A] text-[#0D47A1] dark:text-[#90CAF9] hover:bg-[#90CAF9]/40 dark:hover:bg-[#162C54]"
                  }`}
                >
                  {st.label}
                </button>
              ))}
            </div>
          </div>

          {loadingApplications ? (
            <div className="py-12 text-center text-xs text-slate-500 dark:text-slate-400">
              <RefreshCw className="w-5 h-5 text-[#2196F3] animate-spin mx-auto mb-2" />
              <span>{t("teachersMgmt.loadingApps")}</span>
            </div>
          ) : filteredApplications.length > 0 ? (
            <div className="overflow-x-auto border border-[#90CAF9]/40 dark:border-[#1E3A6D] rounded-xl">
              <table className="w-full text-start text-xs">
                <thead className="bg-[#E3F2FD] dark:bg-[#13264A] text-[#0D47A1] dark:text-[#90CAF9] font-bold border-b border-[#90CAF9]/40 dark:border-[#1E3A6D]">
                  <tr>
                    <th className="p-3 text-start">{t("teachersMgmt.colApplicant")}</th>
                    <th className="p-3 text-start">{t("teachersMgmt.colAppliedDept")}</th>
                    <th className="p-3 text-start">{t("teachersMgmt.colCv")}</th>
                    <th className="p-3 text-start">{t("teachersMgmt.colCountryPhone")}</th>
                    <th className="p-3 text-start">{t("teachersMgmt.colDate")}</th>
                    <th className="p-3 text-start">{t("teachersMgmt.colStatus")}</th>
                    <th className="p-3 text-end">{t("teachersMgmt.colSteps")}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#90CAF9]/20 dark:divide-[#1E3A6D]">
                  {filteredApplications.map((app) => {
                    const appId = app._id || app.id;
                    const isPending = app.status === "pending" || !app.status;
                    const isApproved = app.status === "approved";
                    const isRejected = app.status === "rejected";

                    return (
                      <tr
                        key={appId}
                        className="hover:bg-[#F8FAFD] dark:hover:bg-[#13264A] transition"
                      >
                        <td className="p-3">
                          <div className="flex items-center gap-2">
                            {app.photoUrl ? (
                              <img
                                src={app.photoUrl}
                                alt={app.name}
                                className="w-7 h-7 rounded-full object-cover border border-[#90CAF9]"
                              />
                            ) : (
                              <div className="w-7 h-7 rounded-full bg-[#E3F2FD] dark:bg-[#162C54] text-[#0D47A1] dark:text-[#90CAF9] font-bold text-[10px] flex items-center justify-center">
                                {app.name ? app.name.charAt(0).toUpperCase() : "U"}
                              </div>
                            )}
                            <div>
                              <p className="font-bold text-[#0D47A1] dark:text-white">{app.name}</p>
                              <p className="text-[10px] text-slate-400" dir="ltr">
                                {app.email}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="p-3">
                          <span className="font-semibold text-slate-700 dark:text-slate-200 block">
                            {app.department || app.designation || t("teachersMgmt.defaultDepartment")}
                          </span>
                          <span className="text-[10px] text-slate-400">
                            {t("teachersMgmt.expPrefix")}{" "}
                            {app.experience || t("teachersMgmt.defaultExp")}
                          </span>
                        </td>
                        <td className="p-3">
                          {app.cvUrl ? (
                            <a
                              href={app.cvUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 text-[11px] font-bold text-[#2196F3] dark:text-[#64B5F6] hover:underline bg-[#E3F2FD] dark:bg-[#162C54] px-2 py-0.5 rounded-md border border-[#90CAF9]/50 dark:border-[#244785]"
                            >
                              <FileText className="w-3.5 h-3.5" />
                              <span>{t("teachersMgmt.viewCvBtn")}</span>
                              <ExternalLink className="w-2.5 h-2.5" />
                            </a>
                          ) : (
                            <span className="text-[10px] text-slate-400">
                              {t("teachersMgmt.noCvAttached")}
                            </span>
                          )}
                        </td>
                        <td className="p-3">
                          {app.countryOfResidence || app.country || app.countryCode || app.nationality ? (
                            <CountryFlag
                              country={app.countryOfResidence || app.country}
                              countryCode={app.countryCode}
                              nationality={app.nationality}
                              phone={app.phone}
                              showName
                              size="sm"
                              className="text-[11px] text-slate-700 dark:text-slate-300"
                            />
                          ) : (
                            <span className="inline-flex items-center gap-1 text-[11px] text-slate-700 dark:text-slate-300">
                              <Globe2 className="w-3 h-3 text-[#2196F3] dark:text-[#64B5F6]" />
                              <span>{t("teachersMgmt.notProvided")}</span>
                            </span>
                          )}
                          <p className="text-[10px] text-slate-400" dir="ltr">
                            {(() => {
                              const dial =
                                app.phoneDialCode ||
                                (String(app.countryCode || "").startsWith("+") ? app.countryCode : "");
                              if (!app.phone) return t("teachersMgmt.notProvided");
                              if (dial && !String(app.phone).startsWith(dial) && !String(app.phone).startsWith("+")) {
                                return `${dial} ${app.phone}`;
                              }
                              return app.phone;
                            })()}
                          </p>
                        </td>
                        <td className="p-3 text-slate-500 dark:text-slate-400 text-[11px]">
                          {app.createdAt
                            ? formatDate(app.createdAt)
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
                              onClick={() => {
                                setSelectedTeacherUser(null);
                                setSelectedApp(app);
                              }}
                              className="p-1.5 text-[#0D47A1] dark:text-[#90CAF9] hover:bg-[#E3F2FD] dark:hover:bg-[#162C54] rounded-lg transition cursor-pointer"
                              title={t("teachersMgmt.viewFullCvTitle")}
                            >
                              <Eye className="w-4 h-4" />
                            </button>

                            <button
                              type="button"
                              onClick={() =>
                                setEditingTarget({ mode: "application", record: app })
                              }
                              className="p-1.5 text-[#2196F3] dark:text-[#64B5F6] hover:bg-[#E3F2FD] dark:hover:bg-[#162C54] rounded-lg transition cursor-pointer"
                              title={t("teachersMgmt.editAppBtn")}
                            >
                              <Pencil className="w-3.5 h-3.5" />
                            </button>

                            {isPending && (
                              <>
                                <button
                                  onClick={() => openApproveModal(app)}
                                  disabled={processingAppId === appId}
                                  className="p-1.5 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 rounded-lg transition cursor-pointer"
                                  title={t("admin.approveShort")}
                                >
                                  <Check className="w-4 h-4" />
                                </button>
                                <button
                                  onClick={() => setRejectingApp(app)}
                                  disabled={processingAppId === appId}
                                  className="p-1.5 text-red-600 dark:text-rose-400 hover:bg-red-50 dark:hover:bg-rose-950/40 rounded-lg transition cursor-pointer"
                                  title={t("admin.rejectShort")}
                                >
                                  <X className="w-4 h-4" />
                                </button>
                              </>
                            )}

                            <button
                              onClick={() => handleDeleteApp(appId)}
                              disabled={processingAppId === appId}
                              className="p-1.5 text-slate-400 hover:text-red-600 dark:hover:text-rose-400 hover:bg-red-50 dark:hover:bg-rose-950/40 rounded-lg transition cursor-pointer"
                              title={t("common.delete")}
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
          ) : (
            <div className="py-12 text-center text-xs text-slate-500 dark:text-slate-400">
              {t("teachersMgmt.noAppsFound")}
            </div>
          )}
        </div>
      )}

      {/* ================= TAB 3: Daily Attendance Monitor ================= */}
      {activeTab === "attendance" && (
        <div className="bg-white dark:bg-[#0F1F3D] rounded-2xl border border-[#90CAF9]/60 dark:border-[#1E3A6D] p-5 shadow-2xs space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="text-sm font-bold text-[#0D47A1] dark:text-white flex items-center gap-2">
                <CalendarCheck2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                <span>{t("teachersMgmt.attCardHeading")}</span>
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                {t("teachersMgmt.attCardSub")}
              </p>
            </div>

            <div className="flex items-center gap-2">
              <input
                type="date"
                value={attendanceDateFilter}
                onChange={(e) => {
                  setAttendanceDateFilter(e.target.value);
                  fetchAttendance(e.target.value);
                }}
                className="p-2 border border-[#90CAF9]/60 dark:border-[#1E3A6D] rounded-xl text-xs bg-[#E3F2FD]/20 dark:bg-[#0B1730] font-bold text-[#0D47A1] dark:text-white cursor-pointer"
              />
              <button
                onClick={() => fetchAttendance(attendanceDateFilter)}
                className="btn-outline py-2 px-3 text-xs"
              >
                {t("teachersMgmt.searchBtn")}
              </button>
            </div>
          </div>

          {loadingAttendance ? (
            <div className="py-12 text-center text-xs text-slate-500 dark:text-slate-400">
              <RefreshCw className="w-5 h-5 text-[#2196F3] animate-spin mx-auto mb-2" />
              <span>{t("teachersMgmt.loadingAtt")}</span>
            </div>
          ) : attendanceRecords.length > 0 ? (
            <div className="overflow-x-auto border border-[#90CAF9]/40 dark:border-[#1E3A6D] rounded-xl">
              <table className="w-full text-start text-xs">
                <thead className="bg-[#E3F2FD] dark:bg-[#13264A] text-[#0D47A1] dark:text-[#90CAF9] font-bold border-b border-[#90CAF9]/40 dark:border-[#1E3A6D]">
                  <tr>
                    <th className="p-3 text-start">{t("teachersMgmt.colTeacher")}</th>
                    <th className="p-3 text-start">{t("teachersMgmt.colDate")}</th>
                    <th className="p-3 text-start">{t("teachersMgmt.colCheckIn")}</th>
                    <th className="p-3 text-start">{t("teachersMgmt.colConductedClasses")}</th>
                    <th className="p-3 text-start">{t("teachersMgmt.colStatus")}</th>
                    <th className="p-3 text-start">{t("teachersMgmt.colClassNote")}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#90CAF9]/20 dark:divide-[#1E3A6D]">
                  {attendanceRecords.map((att, idx) => (
                    <tr
                      key={att._id || att.id || idx}
                      className="hover:bg-[#F8FAFD] dark:hover:bg-[#13264A]"
                    >
                      <td className="p-3 font-bold text-[#0D47A1] dark:text-white">
                        {att.teacherName || t("teachersMgmt.defaultTeacher")}
                      </td>
                      <td className="p-3 text-slate-600 dark:text-slate-300 text-[11px]" dir="ltr">
                        {att.date}
                      </td>
                      <td
                        className="p-3 text-slate-600 dark:text-slate-300 font-mono text-[11px]"
                        dir="ltr"
                      >
                        {att.checkInTime || "09:00 AM"}
                      </td>
                      <td className="p-3 font-bold text-emerald-700 dark:text-emerald-400">
                        {formatNumber(
                          att.totalClasses ||
                            (Array.isArray(att.classesConducted) ? att.classesConducted.length : 1)
                        )}
                      </td>
                      <td className="p-3">
                        <span className="bg-emerald-100 dark:bg-emerald-950/50 text-emerald-800 dark:text-emerald-300 px-2 py-0.5 rounded-full text-[10px] font-bold">
                          {att.status === "present" ? t("admin.statusPresent") : t("admin.statusLate")}
                        </span>
                      </td>
                      <td className="p-3 text-slate-500 dark:text-slate-400 text-[11px]">
                        {att.note || t("teachersMgmt.defaultClassNote")}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="py-12 text-center text-xs text-slate-500 dark:text-slate-400">
              {t("teachersMgmt.noAttDate")}
            </div>
          )}
        </div>
      )}

      {/* ================= TAB 4: Leave Requests & Policy ================= */}
      {activeTab === "leaves" && (
        <div className="space-y-4">
          {/* Sub-tab Switcher */}
          <div className="bg-white dark:bg-[#0F1F3D] rounded-2xl border border-[#90CAF9]/60 dark:border-[#1E3A6D] p-2 shadow-2xs flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => setLeaveSubTab("requests")}
                className={`px-3.5 py-2 rounded-xl text-xs font-extrabold transition cursor-pointer flex items-center gap-1.5 ${
                  leaveSubTab === "requests"
                    ? "bg-[#0D47A1] dark:bg-[#2196F3] text-white shadow-xs"
                    : "text-[#0D47A1] dark:text-[#90CAF9] hover:bg-[#E3F2FD] dark:hover:bg-[#162C54]"
                }`}
              >
                <CalendarX2 className="w-3.5 h-3.5" />
                <span>
                  {t("admin.leaveRequestsTab")} ({formatNumber(leaves.length)})
                </span>
              </button>
              <button
                type="button"
                onClick={() => setLeaveSubTab("policy")}
                className={`px-3.5 py-2 rounded-xl text-xs font-extrabold transition cursor-pointer flex items-center gap-1.5 ${
                  leaveSubTab === "policy"
                    ? "bg-[#0D47A1] dark:bg-[#2196F3] text-white shadow-xs"
                    : "text-[#0D47A1] dark:text-[#90CAF9] hover:bg-[#E3F2FD] dark:hover:bg-[#162C54]"
                }`}
              >
                <FileText className="w-3.5 h-3.5" />
                <span>
                  {isSuperAdmin
                    ? t("admin.customizePolicyTab")
                    : t("admin.institutionalPolicyTab")}
                </span>
              </button>
            </div>
            <span className="text-[11px] font-bold text-[#0D47A1] dark:text-[#90CAF9] bg-[#E3F2FD] dark:bg-[#162C54] px-3 py-1 rounded-full border border-[#90CAF9]/70 dark:border-[#244785]">
              {t("admin.currentAdvanceNotice", { days: formatNumber(advanceNoticeDays) })}
            </span>
          </div>

          {leaveSubTab === "policy" ? (
            <LeavePolicyManagerClient
              initialPolicy={leavePolicy}
              readOnly={!isSuperAdmin}
              onPolicySaved={(updated) => setLeavePolicy(updated)}
            />
          ) : (
            <div className="bg-white dark:bg-[#0F1F3D] rounded-2xl border border-[#90CAF9]/60 dark:border-[#1E3A6D] p-5 shadow-2xs space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h3 className="text-sm font-bold text-[#0D47A1] dark:text-white flex items-center gap-2">
                    <CalendarX2 className="w-4 h-4 text-rose-600 dark:text-rose-400" />
                    <span>{t("teachersMgmt.leaveReviewHeading")}</span>
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    {t("teachersMgmt.leaveReviewSub", { days: formatNumber(advanceNoticeDays) })}
                  </p>
                </div>

                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-xs text-slate-500 dark:text-slate-400 font-bold shrink-0">
                    {t("teachersMgmt.filterLabel")}
                  </span>
                  {[
                    { id: "all", label: t("studentsMgmt.filterAll") },
                    { id: "pending", label: t("studentsMgmt.filterPending") },
                    { id: "approved", label: t("studentsMgmt.filterApproved") },
                    { id: "rejected", label: t("studentsMgmt.filterRejected") },
                  ].map((st) => (
                    <button
                      key={st.id}
                      onClick={() => {
                        setLeaveStatusFilter(st.id);
                        fetchLeaves(st.id);
                      }}
                      className={`px-3 py-1 text-xs font-bold rounded-lg transition cursor-pointer ${
                        leaveStatusFilter === st.id
                          ? "bg-[#0D47A1] dark:bg-[#2196F3] text-white"
                          : "bg-[#E3F2FD] dark:bg-[#13264A] text-[#0D47A1] dark:text-[#90CAF9] hover:bg-[#90CAF9]/40 dark:hover:bg-[#162C54]"
                      }`}
                    >
                      {st.label}
                    </button>
                  ))}
                </div>
              </div>

              {loadingLeaves ? (
                <div className="py-12 text-center text-xs text-slate-500 dark:text-slate-400">
                  <RefreshCw className="w-5 h-5 text-[#2196F3] animate-spin mx-auto mb-2" />
                  <span>{t("teachersMgmt.loadingLeaves")}</span>
                </div>
              ) : leaves.length > 0 ? (
                <div className="overflow-x-auto border border-[#90CAF9]/40 dark:border-[#1E3A6D] rounded-xl">
                  <table className="w-full text-start text-xs">
                    <thead className="bg-[#E3F2FD] dark:bg-[#13264A] text-[#0D47A1] dark:text-[#90CAF9] font-bold border-b border-[#90CAF9]/40 dark:border-[#1E3A6D]">
                      <tr>
                        <th className="p-3 text-start">{t("teachersMgmt.colTeacher")}</th>
                        <th className="p-3 text-start">{t("teachersMgmt.colLeaveType")}</th>
                        <th className="p-3 text-start">{t("teachersMgmt.colPeriod")}</th>
                        <th className="p-3 text-start">{t("teachersMgmt.colDays")}</th>
                        <th className="p-3 text-start">{t("teachersMgmt.colPolicy")}</th>
                        <th className="p-3 text-start">{t("teachersMgmt.colStatus")}</th>
                        <th className="p-3 text-end">{t("teachersMgmt.colSteps")}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#90CAF9]/20 dark:divide-[#1E3A6D]">
                      {leaves.map((l) => {
                        const lId = l._id || l.id;
                        const isPending = l.status === "pending";
                        return (
                          <tr key={lId} className="hover:bg-[#F8FAFD] dark:hover:bg-[#13264A]">
                            <td className="p-3">
                              <p className="font-bold text-[#0D47A1] dark:text-white">
                                {l.teacherName || t("teachersMgmt.defaultTeacher")}
                              </p>
                              <p className="text-[10px] text-slate-400" dir="ltr">
                                {l.teacherEmail}
                              </p>
                            </td>
                            <td className="p-3">
                              <span className="font-semibold text-slate-700 dark:text-slate-200">
                                {l.leaveType === "emergency"
                                  ? t("teachersMgmt.typeEmergency")
                                  : l.leaveType === "sick" || l.leaveType === "medical"
                                  ? t("teachersMgmt.typeSick")
                                  : t("teachersMgmt.typeCasual")}
                              </span>
                            </td>
                            <td className="p-3 text-slate-600 dark:text-slate-300 text-[11px]">
                              {t("admin.dateRangeText", { start: l.startDate, end: l.endDate })}
                            </td>
                            <td className="p-3 font-bold text-[#0D47A1] dark:text-[#90CAF9]">
                              {t("admin.daysUnit", {
                                count: formatNumber(l.totalDays || l.daysCount || 1),
                              })}
                            </td>
                            <td className="p-3">
                              {l.isEmergency ? (
                                <span className="bg-rose-100 dark:bg-rose-950/50 text-rose-800 dark:text-rose-300 text-[9px] font-black px-2 py-0.5 rounded-full">
                                  {t("teachersMgmt.typeEmergency")}
                                </span>
                              ) : (l.appliedDaysInAdvance ?? 0) >=
                                (l.requiredNoticeDays ?? advanceNoticeDays) ? (
                                <span className="bg-emerald-100 dark:bg-emerald-950/50 text-emerald-800 dark:text-emerald-300 text-[9px] font-bold px-2 py-0.5 rounded-full">
                                  {t("teachersMgmt.advanceNotifiedBadge", {
                                    days: formatNumber(l.requiredNoticeDays ?? advanceNoticeDays),
                                  })}
                                </span>
                              ) : (
                                <span className="bg-amber-100 dark:bg-amber-950/50 text-amber-800 dark:text-amber-300 text-[9px] font-bold px-2 py-0.5 rounded-full">
                                  {t("teachersMgmt.shortNoticeBadge")}
                                </span>
                              )}
                            </td>
                            <td className="p-3">
                              <span
                                className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                  l.status === "approved"
                                    ? "bg-emerald-100 dark:bg-emerald-950/50 text-emerald-800 dark:text-emerald-300"
                                    : l.status === "rejected"
                                    ? "bg-red-100 dark:bg-rose-950/50 text-red-800 dark:text-rose-300"
                                    : "bg-amber-100 dark:bg-amber-950/50 text-amber-800 dark:text-amber-300"
                                }`}
                              >
                                {l.status === "approved"
                                  ? t("studentsMgmt.filterApproved")
                                  : l.status === "rejected"
                                  ? t("studentsMgmt.filterRejected")
                                  : t("studentsMgmt.filterPending")}
                              </span>
                            </td>
                            <td className="p-3 text-end">
                              {isPending && (
                                <div className="flex items-center justify-end gap-1.5">
                                  <button
                                    onClick={() => handleUpdateLeaveStatus(lId, "approved")}
                                    disabled={processingLeaveId === lId}
                                    className="p-1.5 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 rounded-lg transition cursor-pointer"
                                    title={t("admin.approveLeaveTitle")}
                                  >
                                    <Check className="w-4 h-4" />
                                  </button>
                                  <button
                                    onClick={() => setReviewingLeave(l)}
                                    disabled={processingLeaveId === lId}
                                    className="p-1.5 text-red-600 dark:text-rose-400 hover:bg-red-50 dark:hover:bg-rose-950/40 rounded-lg transition cursor-pointer"
                                    title={t("admin.rejectLeaveTitle")}
                                  >
                                    <X className="w-4 h-4" />
                                  </button>
                                </div>
                              )}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="py-12 text-center text-xs text-slate-500 dark:text-slate-400">
                  {t("teachersMgmt.noLeavesFound")}
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* MODAL: Read-Only Academic CV */}
      <TeacherCvModal
        application={selectedApp}
        teacherUser={selectedTeacherUser}
        isOpen={Boolean(selectedApp || selectedTeacherUser)}
        onClose={handleCloseCvModal}
        onApprove={openApproveModal}
        onReject={(appRecord) => setRejectingApp(appRecord)}
        processingId={processingAppId}
      />

      {/* MODAL: Approve Teacher & Set Category / Hourly Rate / Highlighted Institution */}
      {approvingApp && (
        <div
          className="fixed inset-0 z-[65] bg-[#072B66]/70 dark:bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto"
          onClick={() => {
            if (!processingAppId) setApprovingApp(null);
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white dark:bg-[#0F1F3D] rounded-2xl max-w-lg w-full p-5 shadow-2xl border border-[#90CAF9]/70 dark:border-[#1E3A6D] space-y-4 my-6"
          >
            <div className="flex items-start justify-between gap-2 border-b border-slate-100 dark:border-[#1E3A6D] pb-3">
              <div>
                <h3 className="font-extrabold text-sm text-[#072B66] dark:text-white flex items-center gap-1.5">
                  <CheckCircle className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                  <span>{t("payroll.approveRateModalTitle")}</span>
                </h3>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                  {approvingApp.fullName || approvingApp.name} —{" "}
                  <span dir="ltr">{approvingApp.email}</span>
                </p>
              </div>
              <button
                type="button"
                onClick={() => setApprovingApp(null)}
                disabled={Boolean(processingAppId)}
                className="text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 p-1 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3.5 text-xs max-h-[68vh] overflow-y-auto pe-1">
              {/* Highlighted Institution Selection for Public Card */}
              <div className="rounded-xl bg-[#F4F9FF] dark:bg-[#13264A] border border-[#90CAF9]/70 dark:border-[#244785] p-3 space-y-2">
                <label className="block font-extrabold text-[#0D47A1] dark:text-[#90CAF9] flex items-center gap-1.5">
                  <Landmark className="w-3.5 h-3.5 text-[#2196F3]" />
                  <span>{t("teachersMgmt.highlightedInstLabel")}</span>
                </label>
                <input
                  type="text"
                  value={approveDisplayInstitution}
                  onChange={(e) => setApproveDisplayInstitution(e.target.value)}
                  placeholder={t("teachersMgmt.highlightedInstPlaceholder")}
                  className="w-full p-2.5 rounded-xl border border-[#90CAF9]/80 dark:border-[#244785] bg-white dark:bg-[#0B1730] text-slate-800 dark:text-slate-100 font-bold focus:outline-none focus:border-[#2196F3]"
                />
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-[10px] font-bold text-slate-500 dark:text-slate-400">
                    {t("teachersMgmt.quickPickInstitutions")}
                  </span>
                  {Array.from(
                    new Set(
                      [
                        approvingApp.currentUniversity,
                        approvingApp.institutionAttended,
                        ...FEATURED_INSTITUTIONS,
                      ]
                        .map((s) => String(s || "").trim())
                        .filter(Boolean)
                    )
                  ).map((inst) => (
                    <button
                      key={inst}
                      type="button"
                      onClick={() => setApproveDisplayInstitution(inst)}
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold border transition cursor-pointer ${
                        approveDisplayInstitution === inst
                          ? "bg-[#0D47A1] dark:bg-[#2196F3] text-white border-[#0D47A1] dark:border-[#2196F3]"
                          : "bg-white dark:bg-[#0B1730] text-[#0D47A1] dark:text-[#90CAF9] border-[#90CAF9]/70 dark:border-[#244785] hover:border-[#2196F3]"
                      }`}
                    >
                      {inst}
                    </button>
                  ))}
                </div>
                <p className="text-[10px] text-slate-500 dark:text-slate-400">
                  {t("teachersMgmt.highlightedInstHint")}
                </p>
              </div>

              {/* Optional Subjects Tags for Public Card */}
              <div>
                <label className="block font-bold text-[#0D47A1] dark:text-[#90CAF9] mb-1 flex items-center gap-1.5">
                  <Tag className="w-3.5 h-3.5 text-[#2196F3]" />
                  <span>{t("teachersMgmt.subjectsLabel")}</span>
                </label>
                <input
                  type="text"
                  value={approveSubjectsText}
                  onChange={(e) => setApproveSubjectsText(e.target.value)}
                  placeholder={t("teachersMgmt.subjectsPlaceholder")}
                  className="w-full p-2.5 rounded-xl border border-[#90CAF9]/70 dark:border-[#244785] bg-[#F8FBFF] dark:bg-[#0B1730] text-slate-800 dark:text-slate-100 focus:outline-none focus:border-[#2196F3]"
                />
              </div>

              {/* Optional Short Bio */}
              <div>
                <label className="block font-bold text-[#0D47A1] dark:text-[#90CAF9] mb-1">
                  {t("teachersMgmt.bioLabel")}
                </label>
                <textarea
                  rows={2}
                  value={approveBio}
                  onChange={(e) => setApproveBio(e.target.value)}
                  placeholder={t("teachersMgmt.bioPlaceholder")}
                  className="w-full p-2.5 rounded-xl border border-[#90CAF9]/70 dark:border-[#244785] bg-[#F8FBFF] dark:bg-[#0B1730] text-slate-800 dark:text-slate-100 focus:outline-none focus:border-[#2196F3]"
                />
              </div>

              <div>
                <label className="block font-bold text-[#0D47A1] dark:text-[#90CAF9] mb-1">
                  {t("payroll.colCategory")}
                </label>
                <select
                  value={approveCategory}
                  onChange={(e) => setApproveCategory(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-[#90CAF9]/70 dark:border-[#244785] bg-[#F8FBFF] dark:bg-[#0B1730] text-slate-800 dark:text-slate-100 focus:outline-none focus:border-[#2196F3]"
                >
                  <option value="Hifz">{t("payroll.catHifz")}</option>
                  <option value="Arabic">{t("payroll.catArabic")}</option>
                  <option value="Tajweed">{t("payroll.catTajweed")}</option>
                  <option value="Fiqh & Aqeedah">{t("payroll.catFiqh")}</option>
                  <option value="General">{t("payroll.catGeneral")}</option>
                </select>
              </div>

              <div className="grid grid-cols-3 gap-2.5">
                <div className="col-span-2">
                  <label className="block font-bold text-[#0D47A1] dark:text-[#90CAF9] mb-1">
                    {t("payroll.colHourlyRate")}
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="10"
                    value={approveHourlyRate}
                    onChange={(e) => setApproveHourlyRate(e.target.value)}
                    placeholder="500"
                    className="w-full p-2.5 rounded-xl border border-[#90CAF9]/70 dark:border-[#244785] bg-[#F8FBFF] dark:bg-[#0B1730] text-slate-800 dark:text-slate-100 font-bold focus:outline-none focus:border-[#2196F3]"
                  />
                </div>
                <div>
                  <label className="block font-bold text-[#0D47A1] dark:text-[#90CAF9] mb-1">
                    {t("payroll.currencyLabel")}
                  </label>
                  <select
                    value={approveCurrency}
                    onChange={(e) => setApproveCurrency(e.target.value)}
                    className="w-full p-2.5 rounded-xl border border-[#90CAF9]/70 dark:border-[#244785] bg-[#F8FBFF] dark:bg-[#0B1730] text-slate-800 dark:text-slate-100 font-bold focus:outline-none focus:border-[#2196F3]"
                  >
                    <option value="BDT">{t("finance.currencyBDT")}</option>
                    <option value="USD">{t("finance.currencyUSD")}</option>
                  </select>
                </div>
              </div>

              <p className="text-[11px] text-slate-500 dark:text-slate-400 bg-[#F4F9FF] dark:bg-[#13264A] border border-[#90CAF9]/40 dark:border-[#244785] rounded-xl p-2.5">
                {t("payroll.approveRateHint")}
              </p>
            </div>

            <div className="flex justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={() => setApprovingApp(null)}
                disabled={Boolean(processingAppId)}
                className="btn-outline py-1.5 px-3 text-xs cursor-pointer"
              >
                {t("common.cancel")}
              </button>
              <button
                type="button"
                disabled={Boolean(processingAppId)}
                onClick={() =>
                  handleApproveApp(approvingApp._id || approvingApp.id, {
                    teacherCategory: approveCategory,
                    hourlyRate: Number(approveHourlyRate || 0),
                    rateCurrency: approveCurrency,
                    displayInstitution: approveDisplayInstitution,
                    subjectsText: approveSubjectsText,
                    bio: approveBio,
                  })
                }
                className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-1.5 px-4 rounded-xl text-xs transition inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
              >
                {processingAppId ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Check className="w-3.5 h-3.5" />
                )}
                <span>{t("payroll.confirmApproveBtn")}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: Admin Edit Teacher Profile or Application */}
      {editingTarget?.record && (
        <AdminTeacherEditModal
          key={`${editingTarget.mode}-${editingTarget.record._id || editingTarget.record.id}`}
          mode={editingTarget.mode}
          record={editingTarget.record}
          isOpen={Boolean(editingTarget)}
          onClose={() => setEditingTarget(null)}
          onSaved={(updatedRecord) => {
            if (!updatedRecord) return;
            const updatedId = String(updatedRecord._id || updatedRecord.id);
            if (editingTarget.mode === "teacher") {
              setTeachers((prev) =>
                prev.map((item) =>
                  String(item._id || item.id) === updatedId
                    ? { ...item, ...updatedRecord }
                    : item
                )
              );
            } else {
              setApplications((prev) =>
                prev.map((item) =>
                  String(item._id || item.id) === updatedId
                    ? { ...item, ...updatedRecord }
                    : item
                )
              );
              fetchTeachers();
            }
          }}
        />
      )}

      {/* MODAL: Reject Application */}
      {rejectingApp && (
        <div className="fixed inset-0 z-[60] bg-[#072B66]/70 dark:bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-[#0F1F3D] rounded-2xl max-w-sm w-full p-5 shadow-xl border border-red-200 dark:border-rose-800/60 space-y-3">
            <h3 className="font-bold text-sm text-red-600 dark:text-rose-400">
              {t("teachersMgmt.rejectAppModalTitle")}
            </h3>
            <textarea
              rows={3}
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
              className="w-full p-2.5 border border-slate-200 dark:border-[#1E3A6D] bg-white dark:bg-[#0B1730] text-slate-800 dark:text-slate-100 rounded-xl text-xs focus:outline-hidden focus:border-red-500"
              placeholder={t("teachersMgmt.rejectAppPlaceholder")}
            />
            <div className="flex justify-end gap-2">
              <button
                onClick={() => setRejectingApp(null)}
                className="btn-outline py-1.5 px-3 text-xs"
              >
                {t("common.cancel")}
              </button>
              <button
                onClick={submitRejectApp}
                className="bg-red-600 hover:bg-red-700 text-white font-bold py-1.5 px-4 rounded-xl text-xs transition cursor-pointer"
              >
                {t("studentsMgmt.confirmRejectBtn")}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: Permanent Delete Teacher Confirmation */}
      {deletingTeacher && (
        <div
          className="fixed inset-0 z-50 bg-[#072B66]/70 dark:bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget && !deletingTeacherLoading) {
              setDeletingTeacher(null);
            }
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="delete-teacher-modal-title"
            className="bg-white dark:bg-[#0F1F3D] rounded-3xl max-w-md w-full p-6 shadow-2xl border border-rose-200 dark:border-rose-800/60 space-y-5"
          >
            <div className="flex items-start justify-between gap-3 border-b border-rose-100 dark:border-[#1E3A6D] pb-3.5">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-2xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800/60 text-rose-600 dark:text-rose-400 flex items-center justify-center shrink-0">
                  <ShieldAlert className="w-5 h-5" />
                </div>
                <div>
                  <h3
                    id="delete-teacher-modal-title"
                    className="font-extrabold text-base text-[#072B66] dark:text-white"
                  >
                    {t("teachersMgmt.deleteTeacherModalTitle")}
                  </h3>
                  <p className="text-[11px] text-rose-600 dark:text-rose-400 font-semibold">
                    {t("teachersMgmt.deleteTeacherWarn")}
                  </p>
                </div>
              </div>
              <button
                type="button"
                disabled={deletingTeacherLoading}
                onClick={() => setDeletingTeacher(null)}
                aria-label={t("common.close")}
                className="text-slate-400 hover:text-slate-700 dark:hover:text-white p-1 rounded-lg hover:bg-slate-100 dark:hover:bg-[#162C54] transition cursor-pointer disabled:opacity-50"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="rounded-2xl bg-[#F8FBFF] dark:bg-[#13264A] border border-[#90CAF9]/60 dark:border-[#1E3A6D] p-4 space-y-2 text-xs">
              <div className="flex items-center justify-between gap-2">
                <span className="text-slate-500 dark:text-slate-400 font-semibold">
                  {t("teachersMgmt.labelTeacherName")}
                </span>
                <span className="font-extrabold text-[#072B66] dark:text-white">
                  {deletingTeacher.name || "—"}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-slate-500 dark:text-slate-400 font-semibold">
                  {t("teachersMgmt.labelTeacherId")}
                </span>
                <span
                  className="font-mono font-bold text-[#0D47A1] dark:text-[#90CAF9] bg-[#E3F2FD] dark:bg-[#162C54] px-2 py-0.5 rounded-md"
                  dir="ltr"
                >
                  {deletingTeacher.teacherId || t("teachersMgmt.unassignedId")}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-slate-500 dark:text-slate-400 font-semibold">
                  {t("teachersMgmt.labelEmailAddr")}
                </span>
                <span
                  className="font-ubuntu-sans font-semibold text-slate-700 dark:text-slate-200 truncate max-w-[220px]"
                  dir="ltr"
                >
                  {deletingTeacher.email || "—"}
                </span>
              </div>
            </div>

            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              {t("teachersMgmt.deleteTeacherBody")}
            </p>

            <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-slate-100 dark:border-[#1E3A6D]">
              <button
                type="button"
                disabled={deletingTeacherLoading}
                onClick={() => setDeletingTeacher(null)}
                className="px-4 py-2 rounded-xl border border-[#90CAF9] dark:border-[#244785] bg-white dark:bg-[#0B1730] hover:bg-[#E3F2FD] dark:hover:bg-[#162C54] text-[#0D47A1] dark:text-[#90CAF9] text-xs font-bold transition cursor-pointer disabled:opacity-50"
              >
                {t("common.cancel")}
              </button>
              <button
                type="button"
                disabled={deletingTeacherLoading}
                onClick={handleConfirmDeleteTeacher}
                className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-extrabold shadow-sm transition cursor-pointer disabled:opacity-60"
              >
                {deletingTeacherLoading ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>{t("admin.deleting")}</span>
                  </>
                ) : (
                  <>
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>{t("admin.deletePermanentBtn")}</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: Reject Leave */}
      {reviewingLeave && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-[#0F1F3D] rounded-2xl max-w-sm w-full p-5 shadow-xl border border-rose-200 dark:border-rose-800/60 space-y-3">
            <h3 className="font-bold text-sm text-rose-600 dark:text-rose-400">
              {t("teachersMgmt.rejectLeaveModalTitle")}
            </h3>
            <textarea
              rows={3}
              value={leaveRemarks}
              onChange={(e) => setLeaveRemarks(e.target.value)}
              className="w-full p-2.5 border border-slate-200 dark:border-[#1E3A6D] bg-white dark:bg-[#0B1730] text-slate-800 dark:text-slate-100 rounded-xl text-xs focus:outline-hidden focus:border-rose-500"
              placeholder={t("teachersMgmt.rejectLeavePlaceholder")}
            />
            <div className="flex justify-end gap-2">
              <button
                onClick={() => setReviewingLeave(null)}
                className="btn-outline py-1.5 px-3 text-xs"
              >
                {t("common.cancel")}
              </button>
              <button
                onClick={() =>
                  handleUpdateLeaveStatus(
                    reviewingLeave._id || reviewingLeave.id,
                    "rejected",
                    leaveRemarks
                  )
                }
                className="bg-rose-600 hover:bg-rose-700 text-white font-bold py-1.5 px-4 rounded-xl text-xs transition cursor-pointer"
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
