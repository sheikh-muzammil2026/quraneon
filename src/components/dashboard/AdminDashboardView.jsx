"use client";

import { useState } from "react";
import Link from "next/link";
import {
  BookOpen,
  Trash2,
  Briefcase,
  ChevronRight,
  UserCheck,
  ShieldAlert,
  Clock,
  RefreshCw,
  CalendarCheck2,
  CheckCircle2,
  CalendarX2,
  AlertTriangle,
  Check,
  X,
  Loader2,
} from "lucide-react";
import { toast } from "react-toastify";
import { resolveApiMessage } from "@/lib/toast-utils";
import { siteConfig } from "@/config/siteConfig";
import { getCurrentUser } from "@/lib/store";
import { deleteUserAction } from "@/app/actions/userActions";
import { buildApiUrl, buildClientAuthHeaders } from "@/lib/api-client";
import { useLanguage } from "@/context/LanguageContext";
import OnlineStatusDot, { useOnlinePresence } from "@/components/shared/OnlineStatusDot";
import CountryFlag from "@/components/shared/CountryFlag";

export default function AdminDashboardView({
  section = "overview",
  sessionUser = null,
  initialStats = {
    registeredStudents: 0,
    runningCourses: 0,
    experiencedTeachers: 0,
    certifiedStudents: 0,
  },
  initialUsers = [],
  initialPendingEnrollmentsCount = 0,
  initialPendingAppsCount = 0,
  initialPendingLeavesCount = 0,
  initialTeacherAttendance = [],
  initialAttendanceStats = {
    totalDaysPresent: 0,
    totalClassesConducted: 0,
    totalTeachingHours: 0,
  },
  initialTeacherLeaves = [],
}) {
  const { lang, t, formatNumber } = useLanguage();
  const { isUserOnlineNow, onlineCount } = useOnlinePresence(true);
  const activeTab = section;
  const currentUser = sessionUser;
  const [loadingUsers, setLoadingUsers] = useState(false);
  const [deleteTargetUser, setDeleteTargetUser] = useState(null);
  const [deletingUser, setDeletingUser] = useState(false);
  const [pendingEnrollmentsCount, setPendingEnrollmentsCount] = useState(
    initialPendingEnrollmentsCount
  );
  const [pendingAppsCount, setPendingAppsCount] = useState(initialPendingAppsCount);

  // Courses state driven by core courses from siteConfig
  const [courses, setCourses] = useState(() =>
    siteConfig.courses.map((c, idx) => ({
      _id: String(c._id || c.slug || c.id || idx + 1),
      id: c.slug || String(idx + 1),
      titleBn: c.titleBn,
      titleEn: c.titleEn,
      title: c.titleEn || c.titleBn,
      teacher: c.instructor,
      schedule: c.schedule,
      fee: c.fee,
      seats: "15",
      enrolled: 10,
    }))
  );

  // System stats state
  const [stats, setStats] = useState(initialStats);

  // Users state with account status and roles
  const [users, setUsers] = useState(initialUsers);

  // Teacher Attendance Monitoring State
  const [teacherAttendanceRecords, setTeacherAttendanceRecords] = useState(
    initialTeacherAttendance
  );
  const [attendanceDateFilter, setAttendanceDateFilter] = useState(
    new Date().toISOString().split("T")[0]
  );
  const [attendanceStats, setAttendanceStats] = useState(initialAttendanceStats);
  const [loadingAttendance, setLoadingAttendance] = useState(false);

  const fetchTeacherAttendanceAdmin = async (filterDate) => {
    try {
      setLoadingAttendance(true);
      const targetDate = filterDate || attendanceDateFilter;
      const res = await fetch(
        buildApiUrl(`/api/teacher-attendance?date=${encodeURIComponent(targetDate)}`),
        { headers: buildClientAuthHeaders() }
      );
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.success) {
        setTeacherAttendanceRecords(data.records || []);
        if (data.stats) setAttendanceStats(data.stats);
      }
    } catch (err) {
      console.error("Error loading teacher attendance for admin:", err);
    } finally {
      setLoadingAttendance(false);
    }
  };

  // Teacher Leaves State for Admin
  const [teacherLeaves, setTeacherLeaves] = useState(initialTeacherLeaves);
  const [loadingLeaves, setLoadingLeaves] = useState(false);
  const [leaveStatusFilter, setLeaveStatusFilter] = useState("all");
  const [leaveStats, setLeaveStats] = useState({
    total: initialTeacherLeaves.length,
    pending: initialPendingLeavesCount,
    approved: initialTeacherLeaves.filter((l) => l.status === "approved").length,
    rejected: initialTeacherLeaves.filter((l) => l.status === "rejected").length,
    emergency: initialTeacherLeaves.filter((l) => l.isEmergency).length,
  });
  const [reviewingLeaveId, setReviewingLeaveId] = useState(null);
  const [reviewRemarks, setReviewRemarks] = useState("");
  const [showReviewModal, setShowReviewModal] = useState(false);
  const [selectedLeave, setSelectedLeave] = useState(null);
  const [reviewAction, setReviewAction] = useState("approved"); // "approved" | "rejected"

  const fetchTeacherLeavesAdmin = async (filterStatus) => {
    try {
      setLoadingLeaves(true);
      const targetStatus = filterStatus !== undefined ? filterStatus : leaveStatusFilter;
      const url =
        targetStatus && targetStatus !== "all"
          ? `/api/teacher-leaves?status=${encodeURIComponent(targetStatus)}`
          : "/api/teacher-leaves";
      const res = await fetch(buildApiUrl(url), { headers: buildClientAuthHeaders() });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.success) {
        setTeacherLeaves(data.leaves || []);
        if (data.stats) {
          setLeaveStats(data.stats);
        }
      }
    } catch (err) {
      console.error("Error loading teacher leaves for admin:", err);
    } finally {
      setLoadingLeaves(false);
    }
  };

  const handleOpenReviewModal = (leave, action) => {
    setSelectedLeave(leave);
    setReviewAction(action);
    setReviewRemarks(leave.adminRemarks || "");
    setShowReviewModal(true);
  };

  const handleConfirmReview = async () => {
    if (!selectedLeave) return;
    try {
      setReviewingLeaveId(selectedLeave._id || selectedLeave.id);
      const res = await fetch(
        buildApiUrl(`/api/teacher-leaves/${selectedLeave._id || selectedLeave.id}`),
        {
          method: "PATCH",
          headers: buildClientAuthHeaders(),
          body: JSON.stringify({
            status: reviewAction,
            adminRemarks: reviewRemarks,
          }),
        }
      );

      const data = await res.json().catch(() => ({}));
      if (res.ok && data.success) {
        toast.success(resolveApiMessage(data.message, t("admin.leaveUpdatedToast"), t));
        setShowReviewModal(false);
        setSelectedLeave(null);
        setReviewRemarks("");
        fetchTeacherLeavesAdmin();
      } else {
        toast.error(resolveApiMessage(data.message, t("admin.errUpdate"), t));
      }
    } catch {
      toast.error(t("toasts.networkError"));
    } finally {
      setReviewingLeaveId(null);
    }
  };

  const loadUsersAndStats = async () => {
    try {
      const resStats = await fetch(buildApiUrl("/api/users/stats"), {
        headers: buildClientAuthHeaders(),
      });
      const dataStats = await resStats.json().catch(() => ({}));
      if (dataStats.success && dataStats.stats) {
        setStats(dataStats.stats);
      }
    } catch {
      // Ignore stats fetch error
    }

    try {
      setLoadingUsers(true);
      const res = await fetch(buildApiUrl("/api/users/users"), {
        headers: buildClientAuthHeaders(),
      });
      const data = await res.json().catch(() => []);
      if (Array.isArray(data)) {
        setUsers(data.map((u) => ({ ...u, status: u.status || "active" })));
      }
    } catch {
      // keep existing users on network error
    } finally {
      setLoadingUsers(false);
    }

    try {
      const [resEnr, resApp] = await Promise.all([
        fetch(buildApiUrl("/api/course-enrollments?status=pending"), {
          headers: buildClientAuthHeaders(),
        }),
        fetch(buildApiUrl("/api/teacher-applications?status=pending"), {
          headers: buildClientAuthHeaders(),
        }),
      ]);
      const dataEnr = await resEnr.json().catch(() => ({}));
      const dataApp = await resApp.json().catch(() => ({}));
      if (dataEnr.success) setPendingEnrollmentsCount(dataEnr.count || 0);
      if (dataApp.success) setPendingAppsCount(dataApp.count || 0);
    } catch {
      // Ignore count fetch errors
    }
  };

  const handleToggleStatus = async (userId, currentStatus) => {
    const newStatus = currentStatus === "suspended" ? "active" : "suspended";
    const actor = currentUser || getCurrentUser();
    try {
      const res = await fetch(buildApiUrl(`/api/users/users/${userId}/status`), {
        method: "PATCH",
        headers: buildClientAuthHeaders({
          "x-user-id": actor?.id || "",
          "x-user-role": actor?.role || "admin",
          "x-user-email": actor?.email || "",
        }),
        body: JSON.stringify({ status: newStatus }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.success) {
        toast.success(resolveApiMessage(data.message, (newStatus === "active"
              ? t("admin.accountActivatedToast")
              : t("admin.accountSuspendedToast")), t));
        setUsers((prev) =>
          prev.map((u) => (u._id === userId || u.id === userId ? { ...u, status: data.status } : u))
        );
      } else {
        toast.error(resolveApiMessage(data.message, t("admin.errStatusChange"), t));
      }
    } catch {
      toast.error(t("toasts.networkError"));
    }
  };

  const handleConfirmDeleteUser = async () => {
    if (!deleteTargetUser) return;
    const targetId = deleteTargetUser._id || deleteTargetUser.id;
    setDeletingUser(true);

    try {
      const res = await deleteUserAction(targetId);
      if (res?.success) {
        toast.success(resolveApiMessage(res.message, t("admin.userDeletedToast"), t));
        setUsers((prev) => prev.filter((u) => String(u._id || u.id) !== String(targetId)));
        setDeleteTargetUser(null);
        loadUsersAndStats();
      } else {
        toast.error(resolveApiMessage(res?.message, t("admin.errDeleteUser"), t));
      }
    } catch {
      toast.error(t("toasts.networkError"));
    } finally {
      setDeletingUser(false);
    }
  };

  const handleRoleChange = async (userId, newRole) => {
    try {
      const res = await fetch(buildApiUrl(`/api/users/users/${userId}/role`), {
        method: "PATCH",
        headers: buildClientAuthHeaders(),
        body: JSON.stringify({ role: newRole }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.success) {
        toast.success(resolveApiMessage(data.message, t("admin.roleChangedToast", { role: newRole }), t));
        setUsers((prev) =>
          prev.map((u) => (u._id === userId || u.id === userId ? { ...u, role: newRole } : u))
        );
      } else {
        setUsers((prev) =>
          prev.map((u) => (u._id === userId || u.id === userId ? { ...u, role: newRole } : u))
        );
        toast.success(t("admin.roleChangedToast", { role: newRole }));
      }
    } catch {
      setUsers((prev) =>
        prev.map((u) => (u._id === userId || u.id === userId ? { ...u, role: newRole } : u))
      );
      toast.success(t("admin.roleChangedToast", { role: newRole }));
    }
  };

  // New course form
  const [newCourse, setNewCourse] = useState({ title: "", teacher: "", fee: "", seats: "" });
  const [showAddCourse, setShowAddCourse] = useState(false);

  const handleAddCourse = (e) => {
    e.preventDefault();
    if (!newCourse.title || !newCourse.fee) return;
    const newId = String(Date.now());
    const added = {
      _id: newId,
      id: newId,
      title: newCourse.title,
      teacher: newCourse.teacher || t("adminCourses.defaultInstructorTeam"),
      schedule: t("courseForm.scheduleDefault"),
      fee: newCourse.fee,
      seats: newCourse.seats || "15",
      enrolled: 0,
    };
    setCourses([...courses, added]);
    setNewCourse({ title: "", teacher: "", fee: "", seats: "" });
    setShowAddCourse(false);
    toast.success(t("admin.courseAddedToast"));
  };

  const handleDeleteCourse = (id) => {
    setCourses(courses.filter((c) => (c._id || c.id) !== id));
    toast.info(t("admin.courseDeletedToast"));
  };

  const getRoleDisplay = (role) => {
    const meta = siteConfig.roleLabels?.[role];
    if (!meta) return { label: role, badgeClass: "badge-success" };
    return {
      label: lang === "bn" ? meta.bn : lang === "ar" ? meta.ar || meta.en : meta.en,
      badgeClass: meta.badgeClass,
    };
  };

  const getLeaveTypeLabel = (type) => {
    if (type === "medical") return t("admin.leaveMedical");
    if (type === "umrah_hajj") return t("admin.leaveUmrahHajj");
    if (type === "educational") return t("admin.leaveEducational");
    if (type === "other") return t("admin.leaveOther");
    return t("admin.leavePersonal");
  };

  return (
    <div className="space-y-6">
      {/* Top Banner Notices: Teacher Recruitment & Course Enrollment Management */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Course Enrollments Management Card */}
        <div className="card-ice flex flex-col justify-between gap-4 border border-[#90CAF9] dark:border-[#1E3A6D]">
          <div className="flex items-start gap-3">
            <div className="icon-box-primary shrink-0">
              <BookOpen className="w-5 h-5" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-base font-bold text-[#0D47A1] dark:text-white">
                  {t("admin.enrollBannerTitle")}
                </h2>
                {pendingEnrollmentsCount > 0 && (
                  <span className="badge-pending">
                    {t("admin.pendingCountBadge", {
                      count: formatNumber(pendingEnrollmentsCount),
                    })}
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-300 mt-1">
                {t("admin.enrollBannerDesc")}
              </p>
            </div>
          </div>

          <Link href="/dashboard/admin/academics/students-management/admissions" className="btn-primary self-start">
            <span>{t("admin.viewEnrollListBtn")}</span>
            <ChevronRight className="w-4 h-4 rtl:rotate-180" />
          </Link>
        </div>

        {/* Teacher Applications Card */}
        <div className="card-white flex flex-col justify-between gap-4 p-5!">
          <div className="flex items-start gap-3">
            <div className="icon-box-primary shrink-0">
              <Briefcase className="w-5 h-5" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-base font-bold text-[#0D47A1] dark:text-white">
                  {t("admin.teacherBannerTitle")}
                </h2>
                {pendingAppsCount > 0 && (
                  <span className="badge-pending">
                    {t("admin.pendingCountBadge", { count: formatNumber(pendingAppsCount) })}
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-300 mt-1">
                {t("admin.teacherBannerDesc")}
              </p>
            </div>
          </div>

          <Link href="/dashboard/admin/academics/teachers-management/applications" className="btn-accent self-start">
            <span>{t("admin.viewTeacherAppsBtn")}</span>
            <ChevronRight className="w-4 h-4 rtl:rotate-180" />
          </Link>
        </div>
      </div>

      {/* Overview Metric Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="card-white-sm relative overflow-hidden">
          <p className="text-xs font-semibold text-slate-600 dark:text-slate-400">
            {t("admin.kpiStudents")}
          </p>
          <h3 className="text-2xl font-black text-[#0D47A1] dark:text-white mt-1">
            {formatNumber(stats.registeredStudents)}
          </h3>
        </div>

        <div className="card-white-sm relative overflow-hidden">
          <p className="text-xs font-semibold text-slate-600 dark:text-slate-400">
            {t("admin.kpiCourses")}
          </p>
          <h3 className="text-2xl font-black text-[#2196F3] dark:text-[#64B5F6] mt-1">
            {formatNumber(stats.runningCourses || courses.length)}
          </h3>
        </div>

        <div className="card-white-sm relative overflow-hidden">
          <p className="text-xs font-semibold text-slate-600 dark:text-slate-400">
            {t("admin.kpiTeachers")}
          </p>
          <h3 className="text-2xl font-black text-[#2196F3] dark:text-[#64B5F6] mt-1">
            {formatNumber(stats.experiencedTeachers)}
          </h3>
        </div>

        <div className="card-white-sm relative overflow-hidden">
          <p className="text-xs font-semibold text-slate-600 dark:text-slate-400">
            {t("admin.kpiCertified")}
          </p>
          <h3 className="text-2xl font-black text-[#0D47A1] dark:text-white mt-1">
            {formatNumber(stats.certifiedStudents)}
          </h3>
        </div>
      </div>

      {/* Live Presence, Approved Leave Days & Missed Classes Summary Row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="card-white-sm flex items-center justify-between gap-3">
          <div>
            <p className="text-xs font-semibold text-slate-600 dark:text-slate-400">
              {t("attendanceCounters.onlineUsersNow")}
            </p>
            <h3 className="text-xl font-black text-emerald-700 dark:text-emerald-400 mt-0.5">
              {formatNumber(onlineCount || stats.onlineUsersCount || 0)}
            </h3>
          </div>
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 text-[11px] font-bold text-emerald-700 dark:text-emerald-300">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span>{t("presence.online")}</span>
          </span>
        </div>

        <div className="card-white-sm space-y-0.5">
          <p className="text-xs font-semibold text-slate-600 dark:text-slate-400">
            {t("attendanceCounters.instituteLeaveDays")}
          </p>
          <h3 className="text-xl font-black text-amber-700 dark:text-amber-400">
            {formatNumber(stats.totalApprovedLeaveDays || 0)}{" "}
            <span className="text-xs font-bold text-slate-500 dark:text-slate-400">
              {t("attendanceCounters.daysUnit")}
            </span>
          </h3>
          <p className="text-[11px] text-slate-500 dark:text-slate-400">
            {t("attendanceCounters.teacherStudentSplit", {
              teachers: formatNumber(stats.teacherApprovedLeaveDays || 0),
              students: formatNumber(stats.studentApprovedLeaveDays || 0),
            })}
          </p>
        </div>

        <div className="card-white-sm space-y-0.5">
          <p className="text-xs font-semibold text-slate-600 dark:text-slate-400">
            {t("attendanceCounters.instituteMissedClasses")}
          </p>
          <h3 className="text-xl font-black text-rose-700 dark:text-rose-400">
            {formatNumber(stats.totalMissedClasses || 0)}{" "}
            <span className="text-xs font-bold text-slate-500 dark:text-slate-400">
              {t("attendanceCounters.classesUnit")}
            </span>
          </h3>
          <p className="text-[11px] text-slate-500 dark:text-slate-400">
            {t("attendanceCounters.teacherStudentSplit", {
              teachers: formatNumber(stats.teacherMissedClasses || 0),
              students: formatNumber(stats.studentMissedClasses || 0),
            })}
          </p>
        </div>
      </div>

      {/* Tab 1: Courses Management */}
      {activeTab === "overview" && (
        <div id="courses" className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-base font-bold text-[#0D47A1] dark:text-white">
              {t("admin.activeCoursesHeading")}
            </h2>
            <div className="flex items-center gap-2">
              <Link
                href="/dashboard/admin/academics/course-management"
                className="btn-primary py-1.5 px-3 text-xs flex items-center gap-1 shadow-2xs"
              >
                <BookOpen className="w-3.5 h-3.5" />
                <span>{t("admin.courseHubBtn")}</span>
                <ChevronRight className="w-3.5 h-3.5 rtl:rotate-180" />
              </Link>
            </div>
          </div>

          {showAddCourse && (
            <form onSubmit={handleAddCourse} className="card-white space-y-3 p-5!">
              <h3 className="text-xs font-bold text-[#0D47A1] dark:text-white">
                {t("admin.newCourseHeading")}
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                <input
                  type="text"
                  placeholder={t("admin.courseTitlePlaceholder")}
                  value={newCourse.title}
                  onChange={(e) => setNewCourse({ ...newCourse, title: e.target.value })}
                  className="form-input"
                  required
                />
                <input
                  type="text"
                  placeholder={t("admin.courseTeacherPlaceholder")}
                  value={newCourse.teacher}
                  onChange={(e) => setNewCourse({ ...newCourse, teacher: e.target.value })}
                  className="form-input"
                />
                <input
                  type="text"
                  placeholder={t("admin.courseFeePlaceholder")}
                  value={newCourse.fee}
                  onChange={(e) => setNewCourse({ ...newCourse, fee: e.target.value })}
                  className="form-input"
                  required
                />
                <input
                  type="text"
                  placeholder={t("admin.courseSeatsPlaceholder")}
                  value={newCourse.seats}
                  onChange={(e) => setNewCourse({ ...newCourse, seats: e.target.value })}
                  className="form-input"
                />
              </div>
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowAddCourse(false)}
                  className="btn-outline py-1.5 px-3"
                >
                  {t("common.cancel")}
                </button>
                <button type="submit" className="btn-primary py-1.5 px-4">
                  {t("common.save")}
                </button>
              </div>
            </form>
          )}

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {courses.map((course) => (
              <div
                key={course._id || course.id}
                className="card-white card-interactive p-5! space-y-3"
              >
                <div className="flex justify-between items-start gap-2">
                  <h3 className="font-bold text-sm text-[#0D47A1] dark:text-white">
                    {lang === "bn" ? course.titleBn || course.title : course.titleEn || course.title}
                  </h3>
                  <button
                    onClick={() => handleDeleteCourse(course._id || course.id)}
                    className="text-red-500 hover:text-red-700 dark:text-rose-400 p-1 cursor-pointer"
                    title={t("common.delete")}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {t("admin.instructorPrefix")} {course.teacher}
                </p>
                <div className="flex justify-between text-xs pt-2 border-t border-[#90CAF9]/30 dark:border-[#1E3A6D]">
                  <span className="font-bold text-[#0D47A1] dark:text-[#90CAF9]">{course.fee}</span>
                  <span className="text-slate-500 dark:text-slate-400">
                    {t("admin.enrolledPrefix")} {formatNumber(course.enrolled)}/{course.seats}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tab 2: Users List */}
      {activeTab === "users" && (
        <div id="users" className="card-white space-y-4 p-5!">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-bold text-[#0D47A1] dark:text-white">
                {t("admin.usersHeading")}
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                {t("admin.usersSub")}
              </p>
            </div>
            <button
              onClick={loadUsersAndStats}
              disabled={loadingUsers}
              className="btn-outline py-1 px-2.5 text-xs flex items-center gap-1 cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loadingUsers ? "animate-spin" : ""}`} />
              <span>{t("common.refresh")}</span>
            </button>
          </div>

          <div className="table-wrapper">
            <table className="table-element">
              <thead className="table-head">
                <tr>
                  <th className="table-th">{t("admin.colName")}</th>
                  <th className="table-th">{t("admin.colEmail")}</th>
                  <th className="table-th">{t("admin.colRole")}</th>
                  <th className="table-th">{t("admin.colId")}</th>
                  <th className="table-th text-center">{t("admin.colStatus")}</th>
                  <th className="table-th text-end">{t("admin.colActionsRole")}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#90CAF9]/30 dark:divide-[#1E3A6D]">
                {users.length === 0 ? (
                  <tr>
                    <td
                      colSpan={6}
                      className="text-center py-8 text-xs text-slate-500 dark:text-slate-400 font-medium"
                    >
                      {loadingUsers ? t("admin.loadingUsers") : t("admin.noUsers")}
                    </td>
                  </tr>
                ) : (
                  users.map((u) => {
                    const userId = u._id || u.id;
                    const isSuspended = u.status === "suspended";
                    const isSelf =
                      (currentUser?.id && String(currentUser.id) === String(userId)) ||
                      (currentUser?.email &&
                        u.email &&
                        currentUser.email.toLowerCase() === u.email.toLowerCase());
                    const canDelete =
                      !isSelf &&
                      u.role !== "super_admin" &&
                      !(u.role === "admin" && currentUser?.role !== "super_admin");
                    const roleMeta = getRoleDisplay(u.role);

                    return (
                      <tr key={userId} className="hover:bg-[#E3F2FD]/20 dark:hover:bg-[#13264A]">
                        <td className="table-td font-semibold text-[#0D47A1] dark:text-white">
                          <div className="flex items-center gap-2">
                            <div className="relative shrink-0">
                              {u.image ? (
                                <img
                                  src={u.image}
                                  alt={u.name}
                                  className="w-7 h-7 rounded-full object-cover border border-[#90CAF9]"
                                />
                              ) : (
                                <div className="w-7 h-7 rounded-full bg-[#E3F2FD] dark:bg-[#162C54] text-[#0D47A1] dark:text-[#90CAF9] font-bold text-[11px] flex items-center justify-center border border-[#90CAF9]/70 dark:border-[#244785]">
                                  {u.name ? u.name.charAt(0).toUpperCase() : "U"}
                                </div>
                              )}
                              <OnlineStatusDot
                                isOnline={isUserOnlineNow(u)}
                                size="xs"
                                className="absolute -bottom-0.5 -end-0.5"
                              />
                            </div>
                            <div className="min-w-0">
                              <div className="flex items-center gap-1.5">
                                <span className="truncate">{u.name}</span>
                                <CountryFlag
                                  country={u.country}
                                  countryCode={u.countryCode}
                                  nationality={u.nationality}
                                  phone={u.phone}
                                  size="xs"
                                />
                              </div>
                              {["student", "teacher"].includes(String(u.role || "").toLowerCase()) && u.attendanceMetrics && (
                                <span className="text-[10px] font-medium text-slate-500 dark:text-slate-400 block">
                                  {t("attendanceCounters.approvedLeaveDays")}: {formatNumber(u.attendanceMetrics.approvedLeaveDays || 0)} &bull; {t("attendanceCounters.missedClasses")}: {formatNumber(u.attendanceMetrics.missedClasses || 0)}
                                </span>
                              )}
                            </div>
                          </div>
                        </td>
                        <td className="table-td text-slate-600 dark:text-slate-300" dir="ltr">
                          {u.email}
                        </td>
                        <td className="table-td">
                          <span className={roleMeta.badgeClass}>{roleMeta.label}</span>
                        </td>
                        <td
                          className="table-td font-mono font-bold text-slate-700 dark:text-slate-200"
                          dir="ltr"
                        >
                          {u.teacherId || u.studentId || "—"}
                        </td>
                        <td className="table-td text-center">
                          <span className={isSuspended ? "badge-suspended" : "badge-active"}>
                            {isSuspended
                              ? t("admin.statusSuspendedFull")
                              : t("admin.statusActiveFull")}
                          </span>
                        </td>
                        <td className="table-td text-end">
                          <div className="flex items-center justify-end gap-2 flex-wrap">
                            {u.role !== "super_admin" && (
                              <select
                                value={u.role || "student"}
                                onChange={(e) => handleRoleChange(userId, e.target.value)}
                                className="form-select text-[11px] py-1 px-1.5 h-auto rounded border border-slate-300 dark:border-[#244785]"
                                title={t("admin.changeRoleTitle")}
                              >
                                <option value="student">{t("admin.roleStudent")}</option>
                                <option value="teacher">{t("admin.roleTeacher")}</option>
                                <option value="admin">{t("admin.roleAdmin")}</option>
                              </select>
                            )}

                            {u.role !== "super_admin" && !isSelf && (
                              <button
                                onClick={() => handleToggleStatus(userId, u.status)}
                                className={`py-1 px-2.5 rounded text-[11px] font-bold transition cursor-pointer ${
                                  isSuspended
                                    ? "bg-emerald-600 hover:bg-emerald-700 text-white"
                                    : "bg-amber-600 hover:bg-amber-700 text-white"
                                }`}
                                title={
                                  isSuspended
                                    ? t("admin.reactivateTitle")
                                    : t("admin.suspendTitle")
                                }
                              >
                                {isSuspended ? t("admin.activateBtn") : t("admin.suspendBtn")}
                              </button>
                            )}

                            {canDelete && (
                              <button
                                type="button"
                                onClick={() => setDeleteTargetUser(u)}
                                className="inline-flex items-center gap-1 py-1 px-2.5 rounded bg-rose-600 hover:bg-rose-700 text-white text-[11px] font-bold transition cursor-pointer shadow-2xs"
                                title={t("admin.deletePermanentTitle")}
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                                <span>{t("admin.deleteBtnShort")}</span>
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab 3: Teacher Attendance Monitoring */}
      {activeTab === "attendance" && (
        <div id="attendance" className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white dark:bg-[#0F1F3D] p-4 rounded-2xl border border-slate-200/80 dark:border-[#1E3A6D] shadow-xs">
            <div>
              <h2 className="text-base font-bold text-[#0D47A1] dark:text-white flex items-center gap-2">
                <CalendarCheck2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                {t("admin.attendanceHeading")}
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                {t("admin.attendanceSub")}
              </p>
            </div>

            <div className="flex items-center gap-2 self-start sm:self-auto">
              <div className="flex items-center gap-1.5 bg-slate-50 dark:bg-[#0B1730] border border-slate-200 dark:border-[#1E3A6D] rounded-xl px-2.5 py-1.5">
                <label className="text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                  {t("admin.dateLabel")}
                </label>
                <input
                  type="date"
                  value={attendanceDateFilter}
                  onChange={(e) => {
                    setAttendanceDateFilter(e.target.value);
                    fetchTeacherAttendanceAdmin(e.target.value);
                  }}
                  className="bg-transparent text-xs font-bold text-[#0D47A1] dark:text-white outline-hidden cursor-pointer"
                />
              </div>

              <button
                onClick={() => fetchTeacherAttendanceAdmin(attendanceDateFilter)}
                disabled={loadingAttendance}
                className="p-2 rounded-xl border border-slate-200 dark:border-[#1E3A6D] text-slate-600 dark:text-slate-300 hover:text-[#0D47A1] dark:hover:text-white hover:bg-slate-50 dark:hover:bg-[#162C54] transition cursor-pointer"
                title={t("common.refresh")}
              >
                <RefreshCw className={`w-4 h-4 ${loadingAttendance ? "animate-spin" : ""}`} />
              </button>
            </div>
          </div>

          {/* Daily Attendance Summary Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="card-white-sm border-s-4 border-s-emerald-600">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-semibold text-slate-600 dark:text-slate-400">
                    {t("admin.presentTeachers")}
                  </p>
                  <h3 className="text-2xl font-black text-emerald-700 dark:text-emerald-400 mt-1">
                    {formatNumber(
                      attendanceStats.totalDaysPresent || teacherAttendanceRecords.length
                    )}
                  </h3>
                </div>
                <div className="w-10 h-10 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
                  <UserCheck className="w-5 h-5" />
                </div>
              </div>
            </div>

            <div className="card-white-sm border-s-4 border-s-[#2196F3]">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-semibold text-slate-600 dark:text-slate-400">
                    {t("admin.totalClasses")}
                  </p>
                  <h3 className="text-2xl font-black text-[#0D47A1] dark:text-white mt-1">
                    {formatNumber(attendanceStats.totalClassesConducted || 0)}
                  </h3>
                </div>
                <div className="w-10 h-10 rounded-xl bg-blue-50 dark:bg-[#162C54] text-[#0D47A1] dark:text-[#64B5F6] flex items-center justify-center">
                  <BookOpen className="w-5 h-5" />
                </div>
              </div>
            </div>

            <div className="card-white-sm border-s-4 border-s-amber-500">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-semibold text-slate-600 dark:text-slate-400">
                    {t("admin.totalHours")}
                  </p>
                  <h3 className="text-2xl font-black text-amber-700 dark:text-amber-400 mt-1">
                    {t("admin.hoursUnit", {
                      count: formatNumber(attendanceStats.totalTeachingHours || 0),
                    })}
                  </h3>
                </div>
                <div className="w-10 h-10 rounded-xl bg-amber-50 dark:bg-amber-950/50 text-amber-600 dark:text-amber-400 flex items-center justify-center">
                  <Clock className="w-5 h-5" />
                </div>
              </div>
            </div>
          </div>

          {/* Teacher Attendance & Class Log Table */}
          <div className="table-responsive">
            <table className="table-default">
              <thead className="table-thead">
                <tr>
                  <th className="table-th">{t("admin.colTeacherId")}</th>
                  <th className="table-th">{t("admin.colCheckIn")}</th>
                  <th className="table-th text-center">{t("admin.colStatus")}</th>
                  <th className="table-th text-center">{t("admin.colTotalClassesTime")}</th>
                  <th className="table-th">{t("admin.colClassLogs")}</th>
                </tr>
              </thead>
              <tbody className="table-tbody">
                {loadingAttendance ? (
                  <tr>
                    <td colSpan={5} className="table-td text-center py-8 text-slate-400">
                      <div className="flex items-center justify-center gap-2">
                        <RefreshCw className="w-4 h-4 animate-spin text-[#0D47A1] dark:text-[#64B5F6]" />
                        <span>{t("admin.loadingAttendance")}</span>
                      </div>
                    </td>
                  </tr>
                ) : teacherAttendanceRecords.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="table-td text-center py-10 text-slate-400">
                      <div className="flex flex-col items-center justify-center gap-1">
                        <CalendarCheck2 className="w-8 h-8 text-slate-300 dark:text-slate-600 mb-1" />
                        <p className="text-sm font-semibold text-slate-600 dark:text-slate-300">
                          {t("admin.noAttendanceDate", { date: attendanceDateFilter })}
                        </p>
                        <p className="text-xs text-slate-400 dark:text-slate-500">
                          {t("admin.noAttendanceHint")}
                        </p>
                      </div>
                    </td>
                  </tr>
                ) : (
                  teacherAttendanceRecords.map((rec) => {
                    const recId = rec._id || `${rec.teacherEmail}-${rec.date}`;
                    const classes = Array.isArray(rec.classesConducted) ? rec.classesConducted : [];
                    return (
                      <tr key={recId} className="hover:bg-[#E3F2FD]/20 dark:hover:bg-[#13264A]">
                        <td className="table-td">
                          <div className="font-bold text-[#0D47A1] dark:text-white">
                            {rec.teacherName}
                          </div>
                          <div className="text-[11px] text-slate-500 dark:text-slate-400 font-mono mt-0.5" dir="ltr">
                            ID: {rec.teacherId || "0203"} • {rec.teacherEmail}
                          </div>
                        </td>
                        <td className="table-td text-slate-700 dark:text-slate-200 font-semibold whitespace-nowrap">
                          {rec.checkInTime || "—"}
                        </td>
                        <td className="table-td text-center whitespace-nowrap">
                          <span
                            className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                              rec.status === "present"
                                ? "bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800/60"
                                : rec.status === "late"
                                ? "bg-amber-50 dark:bg-amber-950/50 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-800/60"
                                : "bg-rose-50 dark:bg-rose-950/50 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-800/60"
                            }`}
                          >
                            <CheckCircle2 className="w-3 h-3" />
                            {rec.status === "present"
                              ? t("admin.statusPresent")
                              : rec.status === "late"
                              ? t("admin.statusLate")
                              : t("admin.statusAbsent")}
                          </span>
                        </td>
                        <td className="table-td text-center whitespace-nowrap">
                          <span className="font-bold text-[#0D47A1] dark:text-[#90CAF9]">
                            {t("admin.classesUnit", {
                              count: formatNumber(rec.totalClasses || classes.length),
                            })}
                          </span>
                          <div className="text-[11px] text-slate-500 dark:text-slate-400 font-medium">
                            {t("admin.hoursUnit", { count: formatNumber(rec.totalHours || 0) })}
                          </div>
                        </td>
                        <td className="table-td">
                          {classes.length > 0 ? (
                            <div className="space-y-1.5 max-w-md">
                              {classes.map((cls, idx) => (
                                <div
                                  key={idx}
                                  className="text-xs bg-slate-50 dark:bg-[#13264A] p-2 rounded-lg border border-slate-200/80 dark:border-[#1E3A6D]"
                                >
                                  <div className="flex items-center justify-between font-bold text-[#0D47A1] dark:text-white gap-2">
                                    <span>{cls.courseTitle || t("admin.generalClassDefault")}</span>
                                    <span className="text-[11px] font-semibold text-slate-600 dark:text-slate-300 bg-white dark:bg-[#0B1730] px-1.5 py-0.5 rounded border border-slate-200 dark:border-[#1E3A6D]">
                                      {t("admin.hoursUnit", {
                                        count: formatNumber(cls.durationHours || 1),
                                      })}{" "}
                                      •{" "}
                                      {t("admin.studentsShort", {
                                        count: formatNumber(cls.studentCount || 0),
                                      })}
                                    </span>
                                  </div>
                                  {cls.topic && (
                                    <div className="text-slate-700 dark:text-slate-300 text-[11px] mt-0.5">
                                      <span className="font-semibold text-slate-500 dark:text-slate-400">
                                        {t("admin.topicPrefix")}
                                      </span>{" "}
                                      {cls.topic}
                                    </div>
                                  )}
                                  {cls.notes && (
                                    <div className="text-slate-500 dark:text-slate-400 text-[10px] italic mt-0.5">
                                      {cls.notes}
                                    </div>
                                  )}
                                </div>
                              ))}
                            </div>
                          ) : (
                            <span className="text-xs text-slate-400 dark:text-slate-500">
                              {t("admin.noClassLogs")}
                            </span>
                          )}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab 4: Teacher Leaves Management */}
      {activeTab === "leaves" && (
        <div id="leaves" className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white dark:bg-[#0F1F3D] p-4 rounded-2xl border border-slate-200/80 dark:border-[#1E3A6D] shadow-xs">
            <div>
              <h2 className="text-base font-bold text-[#0D47A1] dark:text-white flex items-center gap-2">
                <CalendarX2 className="w-5 h-5 text-amber-600 dark:text-amber-400" />
                {t("admin.leavesHeading")}
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                {t("admin.leavesSub")}
              </p>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => fetchTeacherLeavesAdmin(leaveStatusFilter)}
                disabled={loadingLeaves}
                className="p-2 rounded-xl border border-slate-200 dark:border-[#1E3A6D] text-slate-600 dark:text-slate-300 hover:text-[#0D47A1] dark:hover:text-white hover:bg-slate-50 dark:hover:bg-[#162C54] transition cursor-pointer"
                title={t("common.refresh")}
              >
                <RefreshCw className={`w-4 h-4 ${loadingLeaves ? "animate-spin" : ""}`} />
              </button>
            </div>
          </div>

          {/* Metric Summary Cards */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
            <div className="card-white-sm border-s-4 border-s-[#2196F3]">
              <p className="text-xs font-semibold text-slate-600 dark:text-slate-400">
                {t("admin.kpiTotalLeaves")}
              </p>
              <h3 className="text-2xl font-black text-[#0D47A1] dark:text-white mt-1">
                {formatNumber(leaveStats.total || 0)}
              </h3>
            </div>
            <div className="card-white-sm border-s-4 border-s-amber-500">
              <p className="text-xs font-semibold text-slate-600 dark:text-slate-400">
                {t("admin.kpiPendingLeaves")}
              </p>
              <h3 className="text-2xl font-black text-amber-600 dark:text-amber-400 mt-1">
                {formatNumber(leaveStats.pending || 0)}
              </h3>
            </div>
            <div className="card-white-sm border-s-4 border-s-emerald-600">
              <p className="text-xs font-semibold text-slate-600 dark:text-slate-400">
                {t("admin.kpiApprovedLeaves")}
              </p>
              <h3 className="text-2xl font-black text-emerald-700 dark:text-emerald-400 mt-1">
                {formatNumber(leaveStats.approved || 0)}
              </h3>
            </div>
            <div className="card-white-sm border-s-4 border-s-rose-500">
              <p className="text-xs font-semibold text-slate-600 dark:text-slate-400">
                {t("admin.kpiEmergencyLeaves")}
              </p>
              <h3 className="text-2xl font-black text-rose-700 dark:text-rose-400 mt-1">
                {formatNumber(leaveStats.emergency || 0)}
              </h3>
            </div>
          </div>

          {/* Filter Pills */}
          <div className="flex flex-wrap items-center gap-2">
            {[
              { id: "all", label: t("admin.filterAllLeaves") },
              { id: "pending", label: t("admin.filterPending"), count: leaveStats.pending },
              { id: "approved", label: t("admin.filterApproved"), count: leaveStats.approved },
              { id: "rejected", label: t("admin.filterRejected"), count: leaveStats.rejected },
            ].map((f) => (
              <button
                key={f.id}
                onClick={() => {
                  setLeaveStatusFilter(f.id);
                  fetchTeacherLeavesAdmin(f.id);
                }}
                className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${
                  leaveStatusFilter === f.id
                    ? "bg-[#0D47A1] dark:bg-[#2196F3] text-white shadow-xs"
                    : "bg-white dark:bg-[#0F1F3D] text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-[#1E3A6D] hover:bg-slate-50 dark:hover:bg-[#162C54]"
                }`}
              >
                <span>{f.label}</span>
                {f.count !== undefined && f.count > 0 && (
                  <span
                    className={`px-1.5 py-0.2 rounded-full text-[10px] ${
                      leaveStatusFilter === f.id
                        ? "bg-white text-[#0D47A1]"
                        : "bg-slate-100 dark:bg-[#162C54] text-slate-700 dark:text-slate-200"
                    }`}
                  >
                    {formatNumber(f.count)}
                  </span>
                )}
              </button>
            ))}
          </div>

          {/* Leaves Table */}
          <div className="table-responsive">
            <table className="table-default">
              <thead className="table-thead">
                <tr>
                  <th className="table-th">{t("admin.colTeacherId")}</th>
                  <th className="table-th">{t("admin.colLeaveTypeDuration")}</th>
                  <th className="table-th">{t("admin.colPolicyReason")}</th>
                  <th className="table-th">{t("admin.colSubstitute")}</th>
                  <th className="table-th text-center">{t("admin.colStatus")}</th>
                  <th className="table-th text-end">{t("admin.colActions")}</th>
                </tr>
              </thead>
              <tbody className="table-tbody">
                {loadingLeaves ? (
                  <tr>
                    <td colSpan={6} className="table-td text-center py-8 text-slate-400">
                      <div className="flex items-center justify-center gap-2">
                        <RefreshCw className="w-4 h-4 animate-spin text-[#0D47A1] dark:text-[#64B5F6]" />
                        <span>{t("admin.loadingLeaves")}</span>
                      </div>
                    </td>
                  </tr>
                ) : teacherLeaves.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="table-td text-center py-10 text-slate-400">
                      <div className="flex flex-col items-center justify-center gap-1">
                        <CalendarX2 className="w-8 h-8 text-slate-300 dark:text-slate-600 mb-1" />
                        <p className="text-sm font-semibold text-slate-600 dark:text-slate-300">
                          {t("admin.noLeaves")}
                        </p>
                      </div>
                    </td>
                  </tr>
                ) : (
                  teacherLeaves.map((leave) => {
                    const lid = leave._id || leave.id;
                    return (
                      <tr key={lid} className="hover:bg-[#E3F2FD]/20 dark:hover:bg-[#13264A]">
                        <td className="table-td">
                          <div className="font-bold text-[#0D47A1] dark:text-white">
                            {leave.teacherName}
                          </div>
                          <div className="text-[11px] text-slate-500 dark:text-slate-400 font-mono mt-0.5" dir="ltr">
                            ID: {leave.teacherId || "0203"} • {leave.teacherEmail}
                          </div>
                        </td>
                        <td className="table-td">
                          <div className="font-semibold text-slate-800 dark:text-slate-100 text-xs">
                            {getLeaveTypeLabel(leave.leaveType)}
                          </div>
                          <div className="text-[11px] text-slate-500 dark:text-slate-400 font-mono mt-0.5">
                            {t("admin.dateRangeText", {
                              start: leave.startDate,
                              end: leave.endDate,
                            })}
                          </div>
                          <div className="text-[11px] font-bold text-[#0D47A1] dark:text-[#90CAF9] mt-0.5">
                            {t("admin.daysUnit", { count: formatNumber(leave.daysCount || 1) })}
                          </div>
                        </td>
                        <td className="table-td max-w-xs">
                          {leave.isEmergency ? (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-100 dark:bg-rose-950/50 text-rose-800 dark:text-rose-300 mb-1">
                              <ShieldAlert className="w-3 h-3" />
                              {t("admin.emergencyBadge")}
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 dark:bg-emerald-950/50 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800/60 mb-1">
                              ✓ {t("admin.standardNoticeBadge")}
                            </span>
                          )}
                          <p className="text-xs text-slate-700 dark:text-slate-300 line-clamp-2">
                            {leave.reason}
                          </p>
                          {leave.emergencyReason && leave.isEmergency && (
                            <p className="text-[11px] text-rose-700 dark:text-rose-300 italic mt-0.5">
                              {t("admin.emergencyReasonPrefix")} {leave.emergencyReason}
                            </p>
                          )}
                          {leave.adminRemarks && (
                            <div className="text-[11px] bg-slate-100 dark:bg-[#13264A] p-1.5 rounded text-slate-600 dark:text-slate-300 mt-1">
                              <span className="font-semibold text-[#0D47A1] dark:text-[#90CAF9]">
                                {t("admin.notePrefix")}
                              </span>{" "}
                              {leave.adminRemarks}
                            </div>
                          )}
                        </td>
                        <td className="table-td text-xs text-slate-600 dark:text-slate-300">
                          {leave.substituteTeacher || (
                            <span className="text-slate-400 dark:text-slate-500">—</span>
                          )}
                        </td>
                        <td className="table-td text-center whitespace-nowrap">
                          <span
                            className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                              leave.status === "approved"
                                ? "bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800/60"
                                : leave.status === "rejected"
                                ? "bg-rose-50 dark:bg-rose-950/50 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-800/60"
                                : "bg-amber-50 dark:bg-amber-950/50 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-800/60"
                            }`}
                          >
                            {leave.status === "approved"
                              ? t("admin.filterApproved")
                              : leave.status === "rejected"
                              ? t("admin.filterRejected")
                              : t("admin.filterPending")}
                          </span>
                        </td>
                        <td className="table-td text-end whitespace-nowrap">
                          <div className="flex items-center justify-end gap-1.5">
                            {leave.status === "pending" ? (
                              <>
                                <button
                                  type="button"
                                  onClick={() => handleOpenReviewModal(leave, "approved")}
                                  className="btn-primary text-[11px] py-1 px-2.5 bg-emerald-600 hover:bg-emerald-700"
                                  title={t("admin.approveLeaveTitle")}
                                >
                                  <Check className="w-3.5 h-3.5" />
                                  <span>{t("admin.approveShort")}</span>
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleOpenReviewModal(leave, "rejected")}
                                  className="py-1 px-2 rounded-lg text-[11px] font-bold bg-rose-50 dark:bg-rose-950/50 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-800/60 hover:bg-rose-100 dark:hover:bg-rose-900/50 transition cursor-pointer inline-flex items-center gap-1"
                                  title={t("admin.rejectLeaveTitle")}
                                >
                                  <X className="w-3.5 h-3.5" />
                                  <span>{t("admin.rejectShort")}</span>
                                </button>
                              </>
                            ) : (
                              <button
                                type="button"
                                onClick={() => handleOpenReviewModal(leave, leave.status)}
                                className="text-[11px] text-slate-600 dark:text-slate-300 hover:text-[#0D47A1] dark:hover:text-[#90CAF9] underline cursor-pointer"
                              >
                                {t("admin.editRemarksBtn")}
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Admin Leave Review Modal */}
      {showReviewModal && selectedLeave && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-[#0F1F3D] rounded-2xl max-w-md w-full border border-[#90CAF9] dark:border-[#1E3A6D] shadow-2xl p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-[#90CAF9]/40 dark:border-[#1E3A6D] pb-3">
              <h3 className="text-sm font-bold text-[#0D47A1] dark:text-white flex items-center gap-1.5">
                <CalendarX2 className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                {t("admin.reviewLeaveTitle")}
              </h3>
              <button
                onClick={() => {
                  setShowReviewModal(false);
                  setSelectedLeave(null);
                }}
                className="text-slate-400 hover:text-slate-600 dark:hover:text-white p-1 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="bg-slate-50 dark:bg-[#13264A] p-3 rounded-xl border border-slate-200 dark:border-[#1E3A6D] text-xs space-y-1">
              <div className="font-bold text-[#0D47A1] dark:text-white">
                {selectedLeave.teacherName}
              </div>
              <div className="text-slate-600 dark:text-slate-300">
                {t("admin.datePrefix")}{" "}
                {t("admin.dateRangeText", {
                  start: selectedLeave.startDate,
                  end: selectedLeave.endDate,
                })}{" "}
                ({t("admin.daysUnit", { count: formatNumber(selectedLeave.daysCount || 1) })})
              </div>
              <div className="text-slate-600 dark:text-slate-300">
                <span className="font-semibold">{t("admin.reasonPrefix")}</span>{" "}
                {selectedLeave.reason}
              </div>
              {selectedLeave.isEmergency && (
                <div className="text-rose-700 dark:text-rose-300 font-bold">
                  🚨 {t("admin.emergencyBadge")}: {selectedLeave.emergencyReason}
                </div>
              )}
            </div>

            <div className="space-y-3">
              <div>
                <label className="form-label text-xs">{t("admin.selectDecisionLabel")}</label>
                <div className="grid grid-cols-2 gap-2 mt-1">
                  <button
                    type="button"
                    onClick={() => setReviewAction("approved")}
                    className={`py-2 rounded-xl text-xs font-bold transition cursor-pointer border ${
                      reviewAction === "approved"
                        ? "bg-emerald-600 text-white border-emerald-600 shadow-xs"
                        : "bg-white dark:bg-[#0B1730] text-slate-700 dark:text-slate-200 border-slate-200 dark:border-[#1E3A6D] hover:bg-slate-50 dark:hover:bg-[#162C54]"
                    }`}
                  >
                    {t("admin.approveDecisionBtn")}
                  </button>
                  <button
                    type="button"
                    onClick={() => setReviewAction("rejected")}
                    className={`py-2 rounded-xl text-xs font-bold transition cursor-pointer border ${
                      reviewAction === "rejected"
                        ? "bg-rose-600 text-white border-rose-600 shadow-xs"
                        : "bg-white dark:bg-[#0B1730] text-slate-700 dark:text-slate-200 border-slate-200 dark:border-[#1E3A6D] hover:bg-slate-50 dark:hover:bg-[#162C54]"
                    }`}
                  >
                    {t("admin.rejectDecisionBtn")}
                  </button>
                </div>
              </div>

              <div>
                <label className="form-label text-xs">{t("admin.adminRemarksLabel")}</label>
                <textarea
                  rows={2}
                  value={reviewRemarks}
                  onChange={(e) => setReviewRemarks(e.target.value)}
                  placeholder={t("admin.adminRemarksPlaceholder")}
                  className="form-textarea text-xs"
                />
              </div>
            </div>

            <div className="pt-2 flex items-center justify-end gap-2 border-t border-[#90CAF9]/40 dark:border-[#1E3A6D]">
              <button
                type="button"
                onClick={() => {
                  setShowReviewModal(false);
                  setSelectedLeave(null);
                }}
                className="btn-outline text-xs py-2 px-3.5"
              >
                {t("common.cancel")}
              </button>
              <button
                type="button"
                onClick={handleConfirmReview}
                disabled={Boolean(reviewingLeaveId)}
                className={`text-xs py-2 px-5 font-bold rounded-xl text-white transition cursor-pointer ${
                  reviewAction === "approved"
                    ? "bg-emerald-600 hover:bg-emerald-700"
                    : "bg-rose-600 hover:bg-rose-700"
                }`}
              >
                {reviewingLeaveId ? t("common.saving") : t("admin.confirmDecisionBtn")}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Permanent Delete User Confirmation Modal */}
      {deleteTargetUser && (
        <div className="fixed inset-0 z-50 bg-[#072B66]/60 dark:bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-[#0F1F3D] rounded-3xl max-w-md w-full border border-rose-200 dark:border-rose-800/60 shadow-2xl overflow-hidden">
            <div className="bg-gradient-to-r from-[#072B66] to-[#0D47A1] px-6 py-4 text-white flex items-center justify-between">
              <div className="flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-rose-300" />
                <h3 className="text-sm font-extrabold">{t("admin.deleteUserModalTitle")}</h3>
              </div>
              <button
                type="button"
                disabled={deletingUser}
                onClick={() => setDeleteTargetUser(null)}
                className="rounded-lg bg-white/15 hover:bg-white/25 p-1 text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 space-y-4">
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                {t("admin.deleteUserModalPrompt")}
              </p>

              <div className="rounded-2xl bg-[#F4F9FF] dark:bg-[#13264A] border border-[#90CAF9]/70 dark:border-[#1E3A6D] p-4 space-y-1 text-xs">
                <p className="font-extrabold text-[#0D47A1] dark:text-white text-sm">
                  {deleteTargetUser.name || t("admin.defaultUser")}
                </p>
                <p className="text-slate-600 dark:text-slate-300" dir="ltr">
                  {deleteTargetUser.email}
                </p>
                <p className="text-[11px] font-bold text-[#2196F3] dark:text-[#64B5F6] pt-1">
                  {t("admin.rolePrefix")} {getRoleDisplay(deleteTargetUser.role).label}
                </p>
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-slate-100 dark:border-[#1E3A6D]">
                <button
                  type="button"
                  disabled={deletingUser}
                  onClick={() => setDeleteTargetUser(null)}
                  className="rounded-xl border border-[#90CAF9] dark:border-[#244785] bg-white dark:bg-[#0B1730] px-4 py-2 text-xs font-bold text-[#0D47A1] dark:text-[#90CAF9] hover:bg-[#E3F2FD] dark:hover:bg-[#162C54] transition cursor-pointer"
                >
                  {t("common.cancel")}
                </button>
                <button
                  type="button"
                  disabled={deletingUser}
                  onClick={handleConfirmDeleteUser}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-rose-600 hover:bg-rose-700 px-5 py-2 text-xs font-extrabold text-white shadow-md transition cursor-pointer disabled:opacity-60"
                >
                  {deletingUser ? (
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
        </div>
      )}
    </div>
  );
}
