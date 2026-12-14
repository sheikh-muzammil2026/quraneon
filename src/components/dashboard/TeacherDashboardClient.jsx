"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  BookOpen,
  Users,
  FileCheck,
  Plus,
  Calendar,
  CheckCircle2,
  XCircle,
  Trash2,
  Award,
  CalendarCheck2,
  Check,
  X,
  Clock,
  Sparkles,
  CalendarX2,
  AlertTriangle,
  FileText,
  Send,
  Info,
  ShieldAlert,
  Pencil,
  MessageSquare,
  Layers,
  ArrowRightLeft,
  Eye,
} from "lucide-react";
import { toast } from "react-toastify";
import { resolveApiMessage } from "@/lib/toast-utils";
import {
  getCurrentUser,
  getAssignments,
  addAssignment,
  getSubmissions,
  gradeSubmission,
  getAttendanceRecords,
  saveAttendanceRecord,
  initStore,
} from "@/lib/store";
import { siteConfig } from "@/config/siteConfig";
import CountryFlag from "@/components/shared/CountryFlag";
import CourseCreationForm from "@/components/dashboard/CourseCreationForm";
import StudentDetailsModal from "@/components/dashboard/StudentDetailsModal";
import { deleteCourseAction } from "@/app/actions/courseActions";
import { buildApiUrl, buildClientAuthHeaders } from "@/lib/api-client";
import { normalizeLeavePolicy } from "@/lib/leave-policy-defaults";
import { useLanguage } from "@/context/LanguageContext";

export default function TeacherDashboardClient({
  teacherCourses = [],
  publishedCourses = [],
  sessionUser = null,
  section = "overview",
  initialEnrollments = [],
  initialAssignedGroups = [],
  initialAttendanceLogs = [],
  initialTeacherAttendance = [],
  initialTeacherAttendanceStats = {
    totalDaysPresent: 0,
    totalClassesConducted: 0,
    totalTeachingHours: 0,
  },
  initialTeacherLeaves = [],
  initialLeavePolicy = null,
}) {
  const { lang, t, formatNumber, formatDate } = useLanguage();
  const showSection = (name) => section === name;
  const router = useRouter();
  const [isMutatingCourse, startCourseTransition] = useTransition();
  const [currentUser, setCurrentUser] = useState(sessionUser);
  const [, setAssignments] = useState(() =>
    typeof window !== "undefined" ? getAssignments() : []
  );
  const [enrollments, setEnrollments] = useState(initialEnrollments);
  const [submissions, setSubmissions] = useState(() =>
    typeof window !== "undefined" ? getSubmissions() : []
  );
  const [attendanceLogs, setAttendanceLogs] = useState(initialAttendanceLogs);
  const [assignedGroups, setAssignedGroups] = useState(initialAssignedGroups);
  const [loadingAssignedGroups, setLoadingAssignedGroups] = useState(false);
  const [viewingStudent, setViewingStudent] = useState(null);

  const brandName =
    lang === "bn"
      ? siteConfig.identity.name.bn
      : lang === "ar"
      ? siteConfig.identity.name.ar || siteConfig.identity.name.en
      : siteConfig.identity.name.en;

  const courses = teacherCourses;
  const dropdownCourses =
    publishedCourses.length > 0
      ? publishedCourses
      : teacherCourses.length > 0
      ? teacherCourses
      : siteConfig.courses || [];

  // Modal state for shared Course Creation / Edit Form
  const [showCourseModal, setShowCourseModal] = useState(false);
  const [editingCourse, setEditingCourse] = useState(null);

  // Modal / Form state for Assignment
  const [showAssignModal, setShowAssignModal] = useState(false);
  const [assignForm, setAssignForm] = useState({
    courseId: "",
    title: "",
    dueDate: "",
    totalMarks: 20,
    instructions: "",
  });

  // Easy Attendance taking state
  const [attendanceCourse, setAttendanceCourse] = useState("");
  const [attendanceDate, setAttendanceDate] = useState(
    new Date().toISOString().split("T")[0]
  );
  const [lessonTopic, setLessonTopic] = useState("");
  const [rosterAttendance, setRosterAttendance] = useState(() => {
    const initial = {};
    (initialEnrollments || []).forEach((enr) => {
      initial[enr.id || enr.studentEmail] = "present";
    });
    return initial;
  });
  const [savingAttendance, setSavingAttendance] = useState(false);

  // Teacher Daily Attendance & Class Log State
  const [teacherAttendanceLogs, setTeacherAttendanceLogs] = useState(initialTeacherAttendance);
  const [teacherAttendanceStats, setTeacherAttendanceStats] = useState(
    initialTeacherAttendanceStats
  );
  const [loadingTeacherAttendance, setLoadingTeacherAttendance] = useState(false);
  const [showCheckInModal, setShowCheckInModal] = useState(false);
  const [checkInSubmitting, setCheckInSubmitting] = useState(false);
  const [checkInForm, setCheckInForm] = useState(() => ({
    date: new Date().toISOString().split("T")[0],
    checkInTime: new Date().toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" }),
    status: "present",
    courseTitle: "",
    topic: "",
    durationHours: "1.5",
    studentCount: "12",
    notes: "",
  }));

  // Grading state
  const [gradingSubId, setGradingSubId] = useState(null);
  const [gradeInput, setGradeInput] = useState("");
  const [feedbackInput, setFeedbackInput] = useState("");

  const fetchTeacherAttendance = async () => {
    try {
      setLoadingTeacherAttendance(true);
      const res = await fetch(buildApiUrl("/api/teacher-attendance"), {
        headers: buildClientAuthHeaders(),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.success) {
        setTeacherAttendanceLogs(data.records || []);
        if (data.stats) {
          setTeacherAttendanceStats(data.stats);
        }
      }
    } catch (err) {
      console.error("Error loading teacher attendance:", err);
    } finally {
      setLoadingTeacherAttendance(false);
    }
  };

  const handleTeacherCheckIn = async (e) => {
    if (e) e.preventDefault();
    setCheckInSubmitting(true);
    try {
      const payload = {
        date: checkInForm.date,
        checkInTime: checkInForm.checkInTime,
        status: checkInForm.status,
        teacherId: currentUser?.teacherId || currentUser?.id || "0203",
        teacherName: currentUser?.name || t("teacher.defaultTeacherName"),
        teacherEmail: currentUser?.email || "",
        totalHours: Number(checkInForm.durationHours) || 1.5,
        totalClasses: 1,
        classesConducted: checkInForm.courseTitle
          ? [
              {
                courseTitle: checkInForm.courseTitle,
                topic: checkInForm.topic || t("teacher.defaultCheckInTopic"),
                durationHours: Number(checkInForm.durationHours) || 1.5,
                studentCount: Number(checkInForm.studentCount) || 10,
                notes: checkInForm.notes || "",
              },
            ]
          : [],
        notes: checkInForm.notes || "",
      };

      const res = await fetch(buildApiUrl("/api/teacher-attendance"), {
        method: "POST",
        headers: buildClientAuthHeaders(),
        body: JSON.stringify(payload),
      });

      const data = await res.json().catch(() => ({}));
      if (res.ok && data.success) {
        toast.success(resolveApiMessage(data.message, t("teacher.checkInSavedToast"), t));
        setShowCheckInModal(false);
        fetchTeacherAttendance();
      } else {
        toast.error(resolveApiMessage(data.message, t("teacher.errCheckInSave"), t));
      }
    } catch {
      toast.error(t("toasts.networkError"));
    } finally {
      setCheckInSubmitting(false);
    }
  };

  // Teacher Leave Management State
  const [teacherLeaves, setTeacherLeaves] = useState(initialTeacherLeaves);
  const [leavePolicy, setLeavePolicy] = useState(() => normalizeLeavePolicy(initialLeavePolicy));
  const [loadingTeacherLeaves, setLoadingTeacherLeaves] = useState(false);
  const [showLeaveModal, setShowLeaveModal] = useState(false);
  const [leaveModalTab, setLeaveModalTab] = useState("form"); // "form" | "policy" | "history"
  const [leaveFormSubmitting, setLeaveFormSubmitting] = useState(false);
  const [leaveForm, setLeaveForm] = useState({
    leaveType: "personal",
    startDate: "",
    endDate: "",
    isEmergency: false,
    emergencyReason: "",
    reason: "",
    substituteTeacher: "",
  });

  const advanceNoticeDays = Number(leavePolicy?.limits?.advanceNoticeDays ?? 7);
  const allowEmergencyLeave = leavePolicy?.limits?.allowEmergencyLeave !== false;
  const activePolicyRules = (leavePolicy?.rules || []).filter((r) => r.isActive !== false);

  const fetchLeavePolicy = async () => {
    try {
      const res = await fetch(buildApiUrl("/api/leave-policies"), {
        headers: buildClientAuthHeaders(),
        cache: "no-store",
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.success && data.policy) {
        setLeavePolicy(normalizeLeavePolicy(data.policy));
      }
    } catch {
      // keep existing policy fallback
    }
  };

  const fetchTeacherLeaves = async () => {
    try {
      setLoadingTeacherLeaves(true);
      const res = await fetch(buildApiUrl("/api/teacher-leaves"), {
        headers: buildClientAuthHeaders(),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.success) {
        setTeacherLeaves(data.leaves || []);
      }
    } catch (err) {
      console.error("Error loading teacher leaves:", err);
    } finally {
      setLoadingTeacherLeaves(false);
    }
  };

  const handleLeaveSubmit = async (e) => {
    if (e) e.preventDefault();
    if (!leaveForm.startDate || !leaveForm.endDate) {
      toast.error(t("teacher.errLeaveDatesReq"));
      return;
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const startCompare = new Date(leaveForm.startDate);
    startCompare.setHours(0, 0, 0, 0);
    const diffDays = Math.round((startCompare.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));

    if (leaveForm.isEmergency && !allowEmergencyLeave) {
      toast.error(t("teacher.errEmergencyDisabled"));
      return;
    }

    if (!leaveForm.isEmergency && advanceNoticeDays > 0 && diffDays < advanceNoticeDays) {
      toast.error(
        allowEmergencyLeave
          ? t("teacher.errAdvanceNoticeEmergency", { days: formatNumber(advanceNoticeDays) })
          : t("teacher.errAdvanceNotice", { days: formatNumber(advanceNoticeDays) })
      );
      return;
    }

    if (leaveForm.isEmergency && !leaveForm.emergencyReason.trim() && !leaveForm.reason.trim()) {
      toast.error(t("teacher.errEmergencyReasonReq"));
      return;
    }

    if (!leaveForm.reason.trim()) {
      toast.error(t("teacher.errLeaveReasonReq"));
      return;
    }

    setLeaveFormSubmitting(true);
    try {
      const payload = {
        ...leaveForm,
        teacherId: currentUser?.teacherId || currentUser?.id || "0203",
        teacherName: currentUser?.name || t("teacher.defaultTeacherName"),
        teacherEmail: currentUser?.email || "",
      };

      const res = await fetch(buildApiUrl("/api/teacher-leaves"), {
        method: "POST",
        headers: buildClientAuthHeaders(),
        body: JSON.stringify(payload),
      });

      const data = await res.json().catch(() => ({}));
      if (res.ok && data.success) {
        toast.success(resolveApiMessage(data.message, t("teacher.leaveSubmittedToast"), t));
        setLeaveForm({
          leaveType: "personal",
          startDate: "",
          endDate: "",
          isEmergency: false,
          emergencyReason: "",
          reason: "",
          substituteTeacher: "",
        });
        fetchTeacherLeaves();
        setLeaveModalTab("history");
      } else {
        toast.error(resolveApiMessage(data.message, t("teacher.errLeaveSubmit"), t));
      }
    } catch {
      toast.error(t("toasts.networkError"));
    } finally {
      setLeaveFormSubmitting(false);
    }
  };

  const handleCancelLeave = async (leaveId) => {
    if (!confirm(t("teacher.confirmCancelLeave"))) return;
    try {
      const res = await fetch(buildApiUrl(`/api/teacher-leaves/${leaveId}`), {
        method: "DELETE",
        headers: buildClientAuthHeaders(),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.success) {
        toast.success(t("teacher.leaveCancelledToast"));
        fetchTeacherLeaves();
      } else {
        toast.error(resolveApiMessage(data.message, t("teacher.errLeaveCancel"), t));
      }
    } catch {
      toast.error(t("toasts.networkError"));
    }
  };

  // Student Monthly Report Generation State
  const createEmptyLessonRow = () => ({
    date: new Date().toISOString().split("T")[0],
    lessonTopic: "",
    durationMinutes: "45",
    surahName: "",
    hifzPageFrom: "",
    hifzPageTo: "",
    ayahFrom: "",
    ayahTo: "",
  });

  const [showReportModal, setShowReportModal] = useState(false);
  const [reportSubmitting, setReportSubmitting] = useState(false);
  const [reportForm, setReportForm] = useState({
    studentEmail: "",
    studentId: "",
    studentName: "",
    courseTitle: "",
    month: "",
    totalClasses: "12",
    attendedClasses: "11",
    attendanceRate: "92%",
    tajweedAccuracy: "Excellent",
    hifzRevision: "",
    homeworkScore: "A+",
    overallGrade: "Mumtaz (A+)",
    teacherRemarks: "",
    currentSurah: "",
    currentHifzPage: "",
    currentAyah: "",
    lessonLogs: [createEmptyLessonRow()],
  });

  const handleOpenReportModal = (student) => {
    const target = student || enrollments[0] || null;
    const currentMonthLabel = formatDate(new Date(), { month: "long", year: "numeric" });
    setReportForm({
      studentEmail: target?.studentEmail || "",
      studentId: target?.studentId || "0401",
      studentName: target?.studentName || "",
      courseTitle: target?.courseTitle || "",
      month: currentMonthLabel,
      totalClasses: "12",
      attendedClasses: "11",
      attendanceRate: "92%",
      tajweedAccuracy: t("teacher.tajweedExcellent"),
      hifzRevision: t("teacher.defaultHifzProgress"),
      homeworkScore: "A+",
      overallGrade: t("teacher.gradeMumtaz"),
      teacherRemarks: t("teacher.defaultTeacherRemarks"),
      currentSurah: "",
      currentHifzPage: "",
      currentAyah: "",
      lessonLogs: [createEmptyLessonRow()],
    });
    setShowReportModal(true);
  };

  const handleUpdateLessonLog = (index, field, value) => {
    setReportForm((prev) => {
      const nextLogs = (prev.lessonLogs || []).map((row, idx) =>
        idx === index ? { ...row, [field]: value } : row
      );
      return { ...prev, lessonLogs: nextLogs };
    });
  };

  const handleAddLessonLogRow = () => {
    setReportForm((prev) => ({
      ...prev,
      lessonLogs: [...(prev.lessonLogs || []), createEmptyLessonRow()],
    }));
  };

  const handleRemoveLessonLogRow = (index) => {
    setReportForm((prev) => {
      const nextLogs = (prev.lessonLogs || []).filter((_, idx) => idx !== index);
      return {
        ...prev,
        lessonLogs: nextLogs.length > 0 ? nextLogs : [createEmptyLessonRow()],
      };
    });
  };

  const handleReportSubmit = async (e) => {
    if (e) e.preventDefault();
    if (!reportForm.studentEmail) {
      toast.error(t("teacher.errSelectStudentReport"));
      return;
    }

    setReportSubmitting(true);
    try {
      const payload = {
        ...reportForm,
        teacherName: currentUser?.name || siteConfig.identity.founder.nameEn,
      };

      const res = await fetch(buildApiUrl("/api/monthly-reports"), {
        method: "POST",
        headers: buildClientAuthHeaders(),
        body: JSON.stringify(payload),
      });

      const data = await res.json().catch(() => ({}));
      if (res.ok && data.success) {
        toast.success(resolveApiMessage(data.message, t("teacher.reportIssuedToast"), t));
        setShowReportModal(false);
      } else {
        toast.error(resolveApiMessage(data.message, t("teacher.errReportIssue"), t));
      }
    } catch {
      toast.error(t("toasts.networkError"));
    } finally {
      setReportSubmitting(false);
    }
  };

  const refreshData = async () => {
    initStore();
    const user = getCurrentUser() || sessionUser;
    setCurrentUser(user);
    setAssignments(getAssignments());
    setSubmissions(getSubmissions());

    if (dropdownCourses.length > 0 && !attendanceCourse) {
      setAttendanceCourse(
        dropdownCourses[0].slug || dropdownCourses[0]._id || dropdownCourses[0].id
      );
    }

    try {
      const resStudents = await fetch(buildApiUrl("/api/teacher/students"), {
        headers: buildClientAuthHeaders(),
        cache: "no-store",
      });
      const dataStudents = await resStudents.json().catch(() => ({}));
      if (resStudents.ok && dataStudents.success && Array.isArray(dataStudents.students)) {
        const scopedStudents = dataStudents.students.map((st) => ({
          id: st.id || st._id,
          userId: st.userId ? String(st.userId) : "",
          studentId: st.studentId || "—",
          studentName: st.studentName || st.userName || "",
          studentEmail: st.studentEmail || st.userEmail || "",
          country: st.country || "",
          countryCode: st.countryCode || "",
          courseId: st.courseId || st.courseSlug || "",
          courseTitle: st.courseTitle || "",
          teacherName: st.teacherName || user?.name || "",
          enrolledAt: st.enrolledAt || st.approvedAt || "",
          progress: st.progress || 0,
        }));
        setEnrollments(scopedStudents);

        const initialRoster = {};
        scopedStudents.forEach((enr) => {
          initialRoster[enr.id || enr.studentEmail] = "present";
        });
        setRosterAttendance(initialRoster);
      } else {
        setEnrollments([]);
        setRosterAttendance({});
      }
    } catch {
      setEnrollments([]);
      setRosterAttendance({});
    }

    try {
      setLoadingAssignedGroups(true);
      const resAssign = await fetch(buildApiUrl("/api/teacher-student-assignments"), {
        headers: buildClientAuthHeaders(),
      });
      const dataAssign = await resAssign.json().catch(() => ({}));
      if (resAssign.ok && dataAssign.success && Array.isArray(dataAssign.assignments)) {
        setAssignedGroups(dataAssign.assignments);
      }
    } catch (err) {
      console.error("Failed to fetch teacher assignments:", err);
    } finally {
      setLoadingAssignedGroups(false);
    }

    try {
      const res = await fetch(buildApiUrl("/api/attendance"), {
        headers: buildClientAuthHeaders(),
      });
      const data = await res.json();
      if (data.success && Array.isArray(data.records)) {
        setAttendanceLogs(data.records);
      } else {
        setAttendanceLogs(getAttendanceRecords());
      }
    } catch {
      setAttendanceLogs(getAttendanceRecords());
    }
  };

  const totalStudents = enrollments.length;
  const activeCoursesCount = courses.length;
  const pendingGradingCount = submissions.filter((s) => s.status !== "graded").length;

  const handleCreateAssignment = (e) => {
    e.preventDefault();
    if (!assignForm.title.trim() || !assignForm.courseId) {
      toast.error(t("teacher.errAssignReq"));
      return;
    }

    const selectedCourse = dropdownCourses.find(
      (c) => String(c._id || c.id || c.slug) === String(assignForm.courseId)
    );

    addAssignment({
      ...assignForm,
      courseTitle:
        (lang === "bn" ? selectedCourse?.titleBn : selectedCourse?.titleEn) ||
        selectedCourse?.title ||
        t("studentsMgmt.defaultCourse"),
    });

    toast.success(t("teacher.assignCreatedToast"));
    setAssignForm({
      courseId: "",
      title: "",
      dueDate: "",
      totalMarks: 20,
      instructions: "",
    });
    setShowAssignModal(false);
    refreshData();
  };

  const handleDeleteCourse = (id) => {
    if (!confirm(t("teacher.confirmDeleteCourse"))) return;
    startCourseTransition(async () => {
      const res = await deleteCourseAction(id);
      if (res?.success) {
        toast.info(resolveApiMessage(res.message, t("teacher.courseDeletedToast"), t));
        router.refresh();
      } else {
        toast.error(resolveApiMessage(res?.message, t("teacher.errCourseDelete"), t));
      }
    });
  };

  const handleSaveGrade = (submissionId) => {
    if (!gradeInput.trim()) {
      toast.error(t("teacher.errGradeReq"));
      return;
    }
    gradeSubmission(submissionId, gradeInput.trim(), feedbackInput.trim());
    toast.success(t("teacher.gradeSavedToast"));
    setGradingSubId(null);
    setGradeInput("");
    setFeedbackInput("");
    refreshData();
  };

  const handleMarkAllPresent = () => {
    const updated = {};
    enrollments.forEach((enr) => {
      updated[enr.id || enr.studentEmail] = "present";
    });
    setRosterAttendance(updated);
    toast.info(t("teacher.allMarkedPresentToast"));
  };

  const handleToggleStatus = (studentKey, newStatus) => {
    setRosterAttendance((prev) => ({
      ...prev,
      [studentKey]: newStatus,
    }));
  };

  const handleSaveAttendance = async (e) => {
    e.preventDefault();
    if (!attendanceCourse) {
      toast.error(t("teacher.errSelectCourseAtt"));
      return;
    }

    setSavingAttendance(true);
    const selectedCourseObj = dropdownCourses.find(
      (c) => c._id === attendanceCourse || c.slug === attendanceCourse || c.id === attendanceCourse
    );

    const recordsArray = enrollments.map((enr) => {
      const key = enr.id || enr.studentEmail;
      return {
        studentId: enr.studentId || "0401",
        studentName: enr.studentName,
        studentEmail: enr.studentEmail,
        status: rosterAttendance[key] || "present",
      };
    });

    const payload = {
      courseSlug: selectedCourseObj?.slug || attendanceCourse,
      courseTitle:
        selectedCourseObj?.title || selectedCourseObj?.titleBn || t("studentsMgmt.defaultCourse"),
      date: attendanceDate,
      teacherId: currentUser?.id || "teacher-1",
      teacherName: currentUser?.name || siteConfig.identity.founder.nameEn,
      lessonTopic: lessonTopic.trim() || t("teacher.defaultLessonTopic"),
      records: recordsArray,
    };

    try {
      const res = await fetch(buildApiUrl("/api/attendance"), {
        method: "POST",
        headers: buildClientAuthHeaders(),
        body: JSON.stringify(payload),
      });

      if (res.ok) {
        toast.success(t("teacher.attendanceSavedToast"));
      } else {
        saveAttendanceRecord(payload);
        toast.success(t("teacher.attendanceSavedToast"));
      }
    } catch {
      saveAttendanceRecord(payload);
      toast.success(t("teacher.attendanceSavedToast"));
    } finally {
      setSavingAttendance(false);
      refreshData();
    }
  };

  const getCourseLabel = (c) =>
    lang === "bn" ? c.titleBn || c.title : c.titleEn || c.title || c.titleBn;

  const getLeaveTypeLabel = (leaveType) => {
    if (leaveType === "medical") return t("admin.leaveMedical");
    if (leaveType === "umrah_hajj") return t("admin.leaveUmrahHajj");
    if (leaveType === "educational") return t("admin.leaveEducational");
    if (leaveType === "other") return t("admin.leaveOther");
    return t("admin.leavePersonal");
  };

  return (
    <div className="space-y-5">
      {/* Compact Welcome Banner */}
      <div className="bg-white dark:bg-[#0F1F3D] rounded-2xl border border-[#90CAF9]/60 dark:border-[#1E3A6D] shadow-soft px-4 py-3.5 sm:px-5 sm:py-4 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-3.5">
        <div className="space-y-1 min-w-0">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="inline-flex items-center gap-1 bg-[#E3F2FD] dark:bg-[#162C54] text-[#0D47A1] dark:text-[#90CAF9] border border-[#90CAF9]/70 dark:border-[#244785] px-2.5 py-0.5 rounded-full text-[10px] font-bold">
              {t("teacher.portalBadge")}
            </span>
            <span className="text-[10px] font-bold text-slate-500 dark:text-slate-300 bg-slate-100 dark:bg-[#13264A] px-2.5 py-0.5 rounded-full border border-slate-200 dark:border-[#1E3A6D]">
              {brandName}
            </span>
          </div>
          <h1 className="text-lg sm:text-xl font-extrabold text-[#0D47A1] dark:text-white leading-snug tracking-tight truncate">
            {t("dashboard.welcomeGreeting", {
              name: currentUser?.name || t("teacher.defaultTeacherName"),
            })}
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
            {t("teacher.compactSubtitle")}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setShowCheckInModal(true)}
            className="btn-primary py-1.5 px-3 text-xs flex items-center gap-1.5 cursor-pointer shadow-xs"
          >
            <Clock className="w-3.5 h-3.5" />
            <span>{t("teacher.dailyCheckIn")}</span>
          </button>
          <Link
            href="/dashboard/teacher/attendance"
            className="btn-accent py-1.5 px-3 text-xs flex items-center gap-1.5"
          >
            <CalendarCheck2 className="w-3.5 h-3.5" />
            <span>{t("teacher.attendanceLog")}</span>
          </Link>
          <button
            type="button"
            onClick={() => handleOpenReportModal(null)}
            className="btn-accent py-1.5 px-3 text-xs flex items-center gap-1.5 cursor-pointer shadow-xs"
          >
            <Award className="w-3.5 h-3.5" />
            <span>{t("teacher.monthlyReport")}</span>
          </button>
          <button
            type="button"
            onClick={() => {
              fetchLeavePolicy();
              setShowLeaveModal(true);
            }}
            className="btn-outline py-1.5 px-3 text-xs flex items-center gap-1.5 cursor-pointer text-[#0D47A1] dark:text-[#90CAF9] border-[#90CAF9] dark:border-[#244785] hover:bg-[#E3F2FD] dark:hover:bg-[#162C54]"
          >
            <CalendarX2 className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
            <span>{t("teacher.leaveAndPolicy")}</span>
            {teacherLeaves.some((l) => l.status === "pending") && (
              <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse" />
            )}
          </button>
          <button
            onClick={() => {
              setEditingCourse(null);
              setShowCourseModal(true);
            }}
            className="btn-outline py-1.5 px-3 text-xs flex items-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>{t("teacher.newCourse")}</span>
          </button>
          <button
            onClick={() => setShowAssignModal(true)}
            className="btn-outline py-1.5 px-3 text-xs flex items-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>{t("teacher.assignment")}</span>
          </button>
        </div>
      </div>

      {/* Overview Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <div className="card-white flex items-center gap-4">
          <div className="icon-box-primary">
            <Users className="w-6 h-6 text-[#0D47A1] dark:text-[#90CAF9]" />
          </div>
          <div>
            <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              {t("teacher.totalStudents")}
            </p>
            <h3 className="text-2xl font-black text-[#0D47A1] dark:text-white mt-0.5">
              {formatNumber(totalStudents)}
            </h3>
          </div>
        </div>

        <div className="card-white flex items-center gap-4">
          <div className="icon-box-primary bg-sky-50 dark:bg-[#162C54] text-[#2196F3] dark:text-[#64B5F6]">
            <BookOpen className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              {t("teacher.activeCourses")}
            </p>
            <h3 className="text-2xl font-black text-[#2196F3] dark:text-[#64B5F6] mt-0.5">
              {formatNumber(activeCoursesCount)}
            </h3>
          </div>
        </div>

        <div className="card-white flex items-center gap-4">
          <div className="icon-box-primary bg-amber-50 dark:bg-amber-950/50 text-amber-600 dark:text-amber-400 border-amber-200 dark:border-amber-800/60">
            <FileCheck className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              {t("teacher.pendingGrading")}
            </p>
            <h3 className="text-2xl font-black text-amber-600 dark:text-amber-400 mt-0.5">
              {formatNumber(pendingGradingCount)}
            </h3>
          </div>
        </div>

        <div className="card-white flex items-center gap-4">
          <div className="icon-box-primary bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400 border-emerald-200 dark:border-emerald-800/60">
            <CalendarCheck2 className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              {t("teacher.attendanceLogs")}
            </p>
            <h3 className="text-2xl font-black text-emerald-700 dark:text-emerald-400 mt-0.5">
              {formatNumber(attendanceLogs.length)}
            </h3>
          </div>
        </div>
      </div>

      {/* Quick Navigation Shortcuts on Overview */}
      {section === "overview" && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {[
            {
              title: t("teacher.scCheckInTitle"),
              desc: t("teacher.scCheckInDesc"),
              href: "/dashboard/teacher/check-in",
              icon: Clock,
            },
            {
              title: t("teacher.scAttendanceTitle"),
              desc: t("teacher.scAttendanceDesc"),
              href: "/dashboard/teacher/attendance",
              icon: CalendarCheck2,
            },
            {
              title: t("teacher.scCoursesTitle"),
              desc: t("teacher.scCoursesDesc"),
              href: "/dashboard/teacher/courses",
              icon: BookOpen,
            },
            {
              title: t("teacher.scStudentsTitle"),
              desc: t("teacher.scStudentsDesc"),
              href: "/dashboard/teacher/students",
              icon: Users,
            },
            {
              title: t("teacher.scSubmissionsTitle"),
              desc: t("teacher.scSubmissionsDesc"),
              href: "/dashboard/teacher/submissions",
              icon: FileCheck,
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

      {/* SECTION: Teacher Daily Check-in & Class Log */}
      {(showSection("overview") || showSection("check-in")) &&
        (() => {
          const todayDateStr = new Date().toISOString().split("T")[0];
          const todayCheckInRecord = teacherAttendanceLogs.find((r) => r.date === todayDateStr);

          return (
            <div
              id="teacher-attendance"
              className="card-white space-y-5 border border-[#2196F3]/40 dark:border-[#1E3A6D] shadow-soft scroll-mt-6"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-[#90CAF9]/40 dark:border-[#1E3A6D] gap-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-[#E3F2FD] dark:bg-[#162C54] border border-[#90CAF9] dark:border-[#244785] text-[#0D47A1] dark:text-[#90CAF9] flex items-center justify-center shrink-0">
                    <Clock className="w-5 h-5 text-[#2196F3] dark:text-[#64B5F6]" />
                  </div>
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="text-base sm:text-lg font-black text-[#0D47A1] dark:text-white">
                        {t("teacher.checkInHeading")}
                      </h2>
                      {todayCheckInRecord ? (
                        <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950/50 text-emerald-800 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-800/60 flex items-center gap-1">
                          <CheckCircle2 className="w-3 h-3" />
                          <span>
                            {t("teacher.checkInDoneBadge", {
                              time: todayCheckInRecord.checkInTime,
                            })}
                          </span>
                        </span>
                      ) : (
                        <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-amber-100 dark:bg-amber-950/50 text-amber-800 dark:text-amber-300 border border-amber-300 dark:border-amber-800/60">
                          {t("teacher.checkInPendingBadge")}
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                      {t("teacher.checkInSub")}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    if (todayCheckInRecord) {
                      setCheckInForm({
                        date: todayCheckInRecord.date || todayDateStr,
                        checkInTime: todayCheckInRecord.checkInTime || "",
                        status: todayCheckInRecord.status || "present",
                        courseTitle: todayCheckInRecord.classesConducted?.[0]?.courseTitle || "",
                        topic: todayCheckInRecord.classesConducted?.[0]?.topic || "",
                        durationHours: String(todayCheckInRecord.totalHours || 1.5),
                        studentCount: String(
                          todayCheckInRecord.classesConducted?.[0]?.studentCount || 10
                        ),
                        notes: todayCheckInRecord.notes || "",
                      });
                    }
                    setShowCheckInModal(true);
                  }}
                  className="btn-primary flex items-center gap-1.5 self-start sm:self-auto text-xs py-2 px-4 shadow-xs cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>
                    {todayCheckInRecord
                      ? t("teacher.updateCheckInBtn")
                      : t("teacher.submitCheckInBtn")}
                  </span>
                </button>
              </div>

              {/* Attendance Stats Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="card-ice p-3.5 space-y-1">
                  <span className="text-slate-500 dark:text-slate-400 text-[11px] font-bold block">
                    {t("teacher.statDaysPresent")}
                  </span>
                  <h4 className="text-xl font-black text-[#0D47A1] dark:text-white">
                    {t("admin.daysUnit", {
                      count: formatNumber(teacherAttendanceStats.totalDaysPresent || 0),
                    })}
                  </h4>
                </div>
                <div className="card-ice p-3.5 space-y-1">
                  <span className="text-slate-500 dark:text-slate-400 text-[11px] font-bold block">
                    {t("teacher.statClassesConducted")}
                  </span>
                  <h4 className="text-xl font-black text-[#2196F3] dark:text-[#64B5F6]">
                    {formatNumber(teacherAttendanceStats.totalClassesConducted || 0)}
                  </h4>
                </div>
                <div className="card-ice p-3.5 space-y-1">
                  <span className="text-slate-500 dark:text-slate-400 text-[11px] font-bold block">
                    {t("teacher.statTeachingHours")}
                  </span>
                  <h4 className="text-xl font-black text-emerald-700 dark:text-emerald-400">
                    {t("admin.hoursUnit", {
                      count: formatNumber(teacherAttendanceStats.totalTeachingHours || 0),
                    })}
                  </h4>
                </div>
              </div>

              {/* Recent Check-In History Table */}
              <div className="overflow-x-auto rounded-xl border border-[#90CAF9]/50 dark:border-[#1E3A6D]">
                <table className="w-full text-start text-xs border-collapse">
                  <thead className="bg-[#E3F2FD]/80 dark:bg-[#13264A] text-[#0D47A1] dark:text-[#90CAF9] font-bold border-b border-[#90CAF9]/60 dark:border-[#1E3A6D]">
                    <tr>
                      <th className="py-2.5 px-3 text-start">{t("teacher.colDate")}</th>
                      <th className="py-2.5 px-3 text-start">{t("teacher.colCheckInTime")}</th>
                      <th className="py-2.5 px-3 text-start">{t("teacher.colStatus")}</th>
                      <th className="py-2.5 px-3 text-start">{t("teacher.colClassTopic")}</th>
                      <th className="py-2.5 px-3 text-start">{t("teacher.colDuration")}</th>
                      <th className="py-2.5 px-3 text-end">{t("teacher.colStudentsPresent")}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-[#1E3A6D] bg-white dark:bg-[#0F1F3D]">
                    {teacherAttendanceLogs.length > 0 ? (
                      teacherAttendanceLogs.slice(0, 7).map((log, idx) => (
                        <tr
                          key={log._id || idx}
                          className="hover:bg-slate-50 dark:hover:bg-[#13264A] transition"
                        >
                          <td
                            className="py-2.5 px-3 font-semibold text-slate-800 dark:text-slate-100"
                            dir="ltr"
                          >
                            {log.date}
                          </td>
                          <td
                            className="py-2.5 px-3 font-mono font-medium text-slate-600 dark:text-slate-300"
                            dir="ltr"
                          >
                            {log.checkInTime || "—"}
                          </td>
                          <td className="py-2.5 px-3">
                            <span
                              className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                                log.status === "present"
                                  ? "bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800/60"
                                  : log.status === "late"
                                  ? "bg-amber-50 dark:bg-amber-950/50 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-800/60"
                                  : "bg-rose-50 dark:bg-rose-950/50 text-rose-700 dark:text-rose-300 border-rose-200 dark:border-rose-800/60"
                              }`}
                            >
                              {log.status === "present"
                                ? t("teacher.statusPresent")
                                : log.status === "late"
                                ? t("teacher.statusLate")
                                : t("teacher.statusLeave")}
                            </span>
                          </td>
                          <td className="py-2.5 px-3">
                            {log.classesConducted && log.classesConducted.length > 0 ? (
                              <div className="space-y-0.5">
                                <p className="font-bold text-[#0D47A1] dark:text-white">
                                  {log.classesConducted[0].courseTitle ||
                                    t("teacher.regularClassDefault")}
                                </p>
                                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                                  {log.classesConducted[0].topic ||
                                    t("teacher.generalTeachingDefault")}
                                </p>
                              </div>
                            ) : (
                              <span className="text-slate-400 dark:text-slate-500">
                                {t("teacher.generalDailyAttendance")}
                              </span>
                            )}
                          </td>
                          <td className="py-2.5 px-3 font-mono text-[#0D47A1] dark:text-[#90CAF9] font-bold">
                            {t("admin.hoursUnit", {
                              count: formatNumber(log.totalHours || 1.5),
                            })}
                          </td>
                          <td className="py-2.5 px-3 text-end font-mono font-bold text-slate-700 dark:text-slate-200">
                            {formatNumber(log.classesConducted?.[0]?.studentCount || 10)}
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan={6} className="py-6 text-center text-slate-400">
                          {loadingTeacherAttendance
                            ? t("teacher.loadingAttendance")
                            : t("teacher.noAttendanceLogs")}
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          );
        })()}

      {/* SECTION: 1-Click Easy Attendance Tool */}
      {showSection("attendance") && (
        <div id="attendance" className="card-white space-y-6 scroll-mt-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-slate-200 dark:border-[#1E3A6D] gap-3">
            <div>
              <div className="flex items-center gap-2">
                <span className="p-2 bg-[#E3F2FD] dark:bg-[#162C54] rounded-lg text-[#0D47A1] dark:text-[#90CAF9]">
                  <CalendarCheck2 className="w-5 h-5" />
                </span>
                <h2 className="text-lg font-black text-[#0D47A1] dark:text-white">
                  {t("teacher.studentAttHeading")}
                </h2>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
                {t("teacher.studentAttSub")}
              </p>
            </div>

            <button
              type="button"
              onClick={handleMarkAllPresent}
              className="btn-accent flex items-center gap-1.5 self-start sm:self-auto cursor-pointer"
            >
              <Sparkles className="w-4 h-4" />
              <span>{t("teacher.markAllPresentBtn")}</span>
            </button>
          </div>

          <form onSubmit={handleSaveAttendance} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="form-group">
                <label className="form-label">{t("teacher.selectCourseLabel")}</label>
                <select
                  value={attendanceCourse}
                  onChange={(e) => setAttendanceCourse(e.target.value)}
                  className="form-select"
                  required
                >
                  <option value="">{t("teacher.selectCourseOpt")}</option>
                  {dropdownCourses.map((c) => (
                    <option key={c._id || c.id || c.slug} value={c.slug || c._id || c.id}>
                      {getCourseLabel(c)}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">{t("teacher.classDateLabel")}</label>
                <input
                  type="date"
                  value={attendanceDate}
                  onChange={(e) => setAttendanceDate(e.target.value)}
                  className="form-input"
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">{t("teacher.lessonTopicLabel")}</label>
                <input
                  type="text"
                  value={lessonTopic}
                  onChange={(e) => setLessonTopic(e.target.value)}
                  placeholder={t("placeholders.lessonTopic")}
                  className="form-input"
                  required
                />
              </div>
            </div>

            <div>
              <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                <h3 className="text-xs font-bold text-slate-700 dark:text-slate-200 uppercase tracking-wider">
                  {t("teacher.rosterHeading", { count: formatNumber(enrollments.length) })}
                </h3>
                <span className="text-xs text-slate-500 dark:text-slate-400">
                  {t("teacher.rosterLegend")}
                </span>
              </div>

              <div className="table-wrapper">
                <table className="table-element">
                  <thead className="table-head">
                    <tr>
                      <th className="table-th">{t("teacher.colIdRoll")}</th>
                      <th className="table-th">{t("teacher.colStudentName")}</th>
                      <th className="table-th">{t("teacher.colEmail")}</th>
                      <th className="table-th text-center">{t("teacher.colAttendanceStatus")}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-[#1E3A6D]">
                    {enrollments.length === 0 ? (
                      <tr>
                        <td colSpan="4" className="table-td text-center text-slate-400 py-6">
                          {t("teacher.noEnrolledActive")}
                        </td>
                      </tr>
                    ) : (
                      enrollments.map((enr) => {
                        const key = enr.id || enr.studentEmail;
                        const currentStatus = rosterAttendance[key] || "present";

                        return (
                          <tr
                            key={key}
                            className="hover:bg-slate-50/60 dark:hover:bg-[#13264A]"
                          >
                            <td
                              className="table-td font-mono font-bold text-[#0D47A1] dark:text-[#90CAF9]"
                              dir="ltr"
                            >
                              {enr.studentId || "—"}
                            </td>
                            <td className="table-td font-bold text-slate-800 dark:text-white">
                              {enr.studentName}
                            </td>
                            <td className="table-td text-slate-500 dark:text-slate-400" dir="ltr">
                              {enr.studentEmail}
                            </td>
                            <td className="table-td">
                              <div className="flex items-center justify-center gap-2 flex-wrap">
                                <button
                                  type="button"
                                  onClick={() => handleToggleStatus(key, "present")}
                                  className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1 transition cursor-pointer ${
                                    currentStatus === "present"
                                      ? "bg-emerald-600 text-white shadow-xs"
                                      : "bg-slate-100 dark:bg-[#13264A] text-slate-600 dark:text-slate-300 hover:bg-emerald-50 dark:hover:bg-emerald-950/50 hover:text-emerald-700"
                                  }`}
                                >
                                  <Check className="w-3.5 h-3.5" />
                                  <span>{t("teacher.statusPresent")}</span>
                                </button>

                                <button
                                  type="button"
                                  onClick={() => handleToggleStatus(key, "absent")}
                                  className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1 transition cursor-pointer ${
                                    currentStatus === "absent"
                                      ? "bg-rose-600 text-white shadow-xs"
                                      : "bg-slate-100 dark:bg-[#13264A] text-slate-600 dark:text-slate-300 hover:bg-rose-50 dark:hover:bg-rose-950/50 hover:text-rose-700"
                                  }`}
                                >
                                  <X className="w-3.5 h-3.5" />
                                  <span>{t("teacher.statusAbsent")}</span>
                                </button>

                                <button
                                  type="button"
                                  onClick={() => handleToggleStatus(key, "excused")}
                                  className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1 transition cursor-pointer ${
                                    currentStatus === "excused"
                                      ? "bg-amber-500 text-white shadow-xs"
                                      : "bg-slate-100 dark:bg-[#13264A] text-slate-600 dark:text-slate-300 hover:bg-amber-50 dark:hover:bg-amber-950/50 hover:text-amber-700"
                                  }`}
                                >
                                  <Clock className="w-3.5 h-3.5" />
                                  <span>{t("teacher.statusExcused")}</span>
                                </button>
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

            <div className="flex justify-end gap-3 pt-2">
              <button
                type="submit"
                disabled={savingAttendance}
                className="btn-primary flex items-center gap-2 cursor-pointer"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>
                  {savingAttendance ? t("common.saving") : t("teacher.saveAttendanceBtn")}
                </span>
              </button>
            </div>
          </form>

          {attendanceLogs.length > 0 && (
            <div className="pt-6 border-t border-slate-200 dark:border-[#1E3A6D] space-y-3">
              <h3 className="text-xs font-bold text-slate-700 dark:text-slate-200 uppercase tracking-wider">
                {t("teacher.recentSessionsHeading", { count: formatNumber(attendanceLogs.length) })}
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {attendanceLogs.slice(0, 4).map((log, idx) => (
                  <div key={log._id || log.id || idx} className="card-ice p-3 text-xs space-y-1.5">
                    <div className="flex justify-between items-center gap-2">
                      <span className="font-bold text-[#0D47A1] dark:text-white">
                        {log.courseTitle || log.courseSlug}
                      </span>
                      <span className="font-mono text-slate-500 dark:text-slate-400 text-[11px]" dir="ltr">
                        {log.date}
                      </span>
                    </div>
                    <p className="text-slate-600 dark:text-slate-300">
                      {t("teacher.lessonPrefix")} {log.lessonTopic}
                    </p>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400 flex items-center gap-3 pt-1">
                      <span>
                        {t("teacher.recordedCount", {
                          count: formatNumber(log.records?.length || 0),
                        })}
                      </span>
                      <span className="text-emerald-700 dark:text-emerald-400 font-bold">
                        {t("teacher.presentCount", {
                          count: formatNumber(
                            log.records?.filter((r) => r.status === "present").length || 0
                          ),
                        })}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Teacher Courses Section */}
      {showSection("courses") && (
        <div id="courses" className="space-y-6 scroll-mt-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-[#90CAF9]/50 dark:border-[#1E3A6D]">
            <div className="space-y-1.5">
              <div className="inline-flex items-center gap-2 rounded-full bg-white dark:bg-[#0F1F3D] border border-[#90CAF9]/80 dark:border-[#1E3A6D] px-3.5 py-1 text-xs font-bold text-[#0D47A1] dark:text-[#90CAF9] shadow-2xs">
                <Sparkles className="w-3.5 h-3.5 text-[#2196F3] dark:text-[#64B5F6]" />
                <span>{t("teacher.coursesPill")}</span>
              </div>
              <h2 className="text-xl sm:text-2xl font-extrabold text-[#0D47A1] dark:text-white tracking-tight">
                {t("teacher.myCoursesStart")}{" "}
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#0D47A1] to-[#2196F3] dark:from-[#90CAF9] dark:to-[#64B5F6]">
                  {t("teacher.myCoursesHighlight")}
                </span>
              </h2>
              <p className="text-xs text-slate-600 dark:text-slate-400">
                {t("teacher.coursesSub")}
              </p>
            </div>

            <button
              type="button"
              onClick={() => {
                setEditingCourse(null);
                setShowCourseModal(true);
              }}
              className="self-start sm:self-auto inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#0D47A1] to-[#2196F3] px-5 py-2.5 text-xs font-bold text-white shadow-md shadow-[#0D47A1]/20 transition-all duration-200 hover:-translate-y-0.5 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>{t("teacher.proposeCourseBtn")}</span>
            </button>
          </div>

          {courses.length === 0 ? (
            <div className="rounded-3xl bg-white dark:bg-[#0F1F3D] border-2 border-dashed border-[#90CAF9] dark:border-[#244785] p-10 text-center space-y-3 shadow-[0_18px_40px_-15px_rgba(13,71,161,0.1)]">
              <BookOpen className="w-9 h-9 text-[#2196F3] dark:text-[#64B5F6] mx-auto" />
              <h3 className="text-base font-extrabold text-[#0D47A1] dark:text-white">
                {t("teacher.noCoursesTitle")}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 max-w-md mx-auto">
                {t("teacher.noCoursesDesc")}
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
              {courses.map((course, idx) => {
                const cId = course._id || course.id || course.slug;
                const isApproved = course.status === "approved" && course.isPublished;
                const isRejected = course.status === "rejected";
                const isPendingReview = !isApproved && !isRejected;
                const isTinted = idx % 2 === 1;

                return (
                  <article
                    key={cId}
                    className={`lg:col-span-6 group rounded-3xl overflow-hidden border shadow-[0_18px_40px_-15px_rgba(13,71,161,0.14)] transition-all duration-300 hover:border-[#2196F3] hover:-translate-y-1 flex flex-col justify-between ${
                      isTinted
                        ? "bg-[#F4F9FF] dark:bg-[#13264A] border-[#90CAF9]/80 dark:border-[#244785]"
                        : "bg-white dark:bg-[#0F1F3D] border-[#90CAF9]/70 dark:border-[#1E3A6D]"
                    }`}
                  >
                    <div className="p-6 space-y-3.5">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="rounded-lg bg-[#0D47A1] dark:bg-[#2196F3] px-2.5 py-0.5 text-[10px] font-extrabold text-white">
                            {t("teacher.courseIndexLabel", { num: formatNumber(idx + 1) })}
                          </span>
                          <span className="rounded-lg bg-[#E3F2FD] dark:bg-[#162C54] border border-[#90CAF9]/70 dark:border-[#244785] px-2.5 py-0.5 text-[10px] font-bold text-[#0D47A1] dark:text-[#90CAF9]">
                            {course.department || course.category}
                          </span>
                        </div>

                        <div className="flex items-center gap-2">
                          {isApproved && (
                            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 dark:bg-emerald-950/50 text-emerald-800 dark:text-emerald-300 px-2.5 py-0.5 text-[10px] font-extrabold">
                              <CheckCircle2 className="w-3 h-3" />
                              <span>{t("teacher.statusPublished")}</span>
                            </span>
                          )}
                          {isPendingReview && (
                            <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 dark:bg-amber-950/50 text-amber-800 dark:text-amber-300 px-2.5 py-0.5 text-[10px] font-extrabold">
                              <Clock className="w-3 h-3" />
                              <span>{t("teacher.statusPendingReview")}</span>
                            </span>
                          )}
                          {isRejected && (
                            <span className="inline-flex items-center gap-1 rounded-full bg-rose-100 dark:bg-rose-950/50 text-rose-800 dark:text-rose-300 px-2.5 py-0.5 text-[10px] font-extrabold">
                              <XCircle className="w-3 h-3" />
                              <span>{t("teacher.statusRejected")}</span>
                            </span>
                          )}

                          <button
                            type="button"
                            onClick={() => {
                              setEditingCourse(course);
                              setShowCourseModal(true);
                            }}
                            className="inline-flex items-center gap-1 rounded-lg bg-[#E3F2FD] dark:bg-[#162C54] hover:bg-[#0D47A1] dark:hover:bg-[#2196F3] text-[#0D47A1] dark:text-[#90CAF9] hover:text-white px-2 py-1 text-[10px] font-bold transition cursor-pointer"
                            title={t("teacher.editCourseTitle")}
                          >
                            <Pencil className="w-3 h-3" />
                            <span>{t("common.edit")}</span>
                          </button>

                          <button
                            type="button"
                            disabled={isMutatingCourse}
                            onClick={() => handleDeleteCourse(cId)}
                            className="text-rose-400 hover:text-rose-600 transition cursor-pointer p-1"
                            title={t("common.delete")}
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>

                      <div>
                        <h3 className="font-extrabold text-base sm:text-lg text-[#0D47A1] dark:text-white leading-snug">
                          {getCourseLabel(course)}
                        </h3>
                        <p className="text-xs text-slate-600 dark:text-slate-300 mt-1 line-clamp-2 leading-relaxed">
                          {course.shortDesc || course.description || ""}
                        </p>
                      </div>

                      <div className="flex flex-wrap gap-2 text-[11px] font-bold text-[#0D47A1] dark:text-[#90CAF9]">
                        <span className="inline-flex items-center gap-1 rounded-xl bg-white dark:bg-[#0B1730] border border-[#90CAF9]/70 dark:border-[#1E3A6D] px-2.5 py-1">
                          <Clock className="w-3.5 h-3.5 text-[#2196F3] dark:text-[#64B5F6]" />
                          <span>{course.duration || t("teacher.defaultDuration")}</span>
                        </span>
                        <span className="inline-flex items-center gap-1 rounded-xl bg-white dark:bg-[#0B1730] border border-[#90CAF9]/70 dark:border-[#1E3A6D] px-2.5 py-1">
                          <Calendar className="w-3.5 h-3.5 text-[#2196F3] dark:text-[#64B5F6]" />
                          <span>{course.schedule}</span>
                        </span>
                      </div>

                      {Array.isArray(course.courseModes) && course.courseModes.length > 0 && (
                        <div className="flex flex-wrap gap-1.5">
                          {course.courseModes.map((modeLabel) => (
                            <span
                              key={modeLabel}
                              className="inline-flex items-center gap-1 rounded-full bg-[#E3F2FD] dark:bg-[#162C54] border border-[#90CAF9]/70 dark:border-[#244785] px-2.5 py-0.5 text-[10px] font-extrabold text-[#0D47A1] dark:text-[#90CAF9]"
                            >
                              <Users className="w-3 h-3 text-[#2196F3] dark:text-[#64B5F6]" />
                              <span>{modeLabel}</span>
                            </span>
                          ))}
                        </div>
                      )}

                      {isRejected && course.rejectionReason && (
                        <div className="rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800/60 px-3 py-2 text-[11px] text-rose-800 dark:text-rose-300">
                          <span className="font-bold">{t("teacher.adminRemarksPrefix")} </span>
                          {course.rejectionReason}
                        </div>
                      )}
                    </div>

                    <div
                      className={`px-6 py-4 border-t border-[#90CAF9]/50 dark:border-[#1E3A6D] flex items-center justify-between ${
                        isTinted
                          ? "bg-white dark:bg-[#0F1F3D]"
                          : "bg-[#F4F9FF]/80 dark:bg-[#13264A]"
                      }`}
                    >
                      <div>
                        <span className="text-[10px] font-semibold text-slate-500 dark:text-slate-400 block">
                          {t("teacher.hourlyFeeLabel")}
                        </span>
                        <span className="text-base font-extrabold text-[#0D47A1] dark:text-[#90CAF9]">
                          {course.hourlyRate || course.fee}
                        </span>
                      </div>
                      <span className="text-[11px] font-bold text-slate-600 dark:text-slate-300">
                        {t("teacher.seatsLabel", { count: formatNumber(course.seats || 15) })}
                      </span>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Assigned Batches & 1-to-1 Students Section */}
      {(showSection("overview") || showSection("students")) && (
        <div
          id="assigned-groups"
          className="card-white space-y-5 border border-[#90CAF9]/70 dark:border-[#1E3A6D] scroll-mt-6"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-100 dark:border-[#1E3A6D]">
            <div>
              <h2 className="text-base sm:text-lg font-black text-[#0D47A1] dark:text-white flex items-center gap-2">
                <Layers className="w-5 h-5 text-[#2196F3] dark:text-[#64B5F6]" />
                <span>{t("teacher.assignedHeading")}</span>
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                {t("teacher.assignedSub")}
              </p>
            </div>
            <span className="text-xs font-bold text-[#0D47A1] dark:text-[#90CAF9] bg-[#E3F2FD] dark:bg-[#162C54] px-3 py-1 rounded-full border border-[#90CAF9]/60 dark:border-[#244785] self-start sm:self-auto">
              {t("teacher.totalAssignmentsBadge", { count: formatNumber(assignedGroups.length) })}
            </span>
          </div>

          {loadingAssignedGroups ? (
            <p className="text-xs text-slate-500 dark:text-slate-400 py-6 text-center">
              {t("teacher.loadingGroups")}
            </p>
          ) : assignedGroups.length === 0 ? (
            <div className="rounded-xl border border-dashed border-[#90CAF9] dark:border-[#244785] bg-[#F8FBFF] dark:bg-[#0B1730] p-6 text-center space-y-1.5">
              <Users className="w-8 h-8 text-[#90CAF9] dark:text-[#64B5F6] mx-auto" />
              <p className="text-xs font-bold text-[#0D47A1] dark:text-white">
                {t("teacher.noGroupsTitle")}
              </p>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                {t("teacher.noGroupsDesc")}
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {assignedGroups.map((group) => {
                const isOneToOne = group.type === "one_to_one";
                const studentsList = Array.isArray(group.students) ? group.students : [];
                return (
                  <div
                    key={group._id || group.id}
                    className="rounded-2xl border border-[#90CAF9]/60 dark:border-[#1E3A6D] bg-[#F8FBFF]/60 dark:bg-[#13264A] p-4 space-y-3"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <span
                          className={`inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full border ${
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
                            {isOneToOne ? t("teacher.oneToOneBadge") : t("teacher.batchGroupBadge")}
                          </span>
                        </span>
                        <h3 className="text-sm font-extrabold text-[#072B66] dark:text-white mt-1.5">
                          {isOneToOne
                            ? group.courseTitle || t("teacher.oneToOneDefault")
                            : group.name}
                        </h3>
                        {!isOneToOne && group.courseTitle && (
                          <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">
                            {group.courseTitle}
                          </p>
                        )}
                        {group.schedule && (
                          <p className="text-[11px] text-slate-500 dark:text-slate-400 flex items-center gap-1 mt-0.5">
                            <Clock className="w-3 h-3 text-[#2196F3] dark:text-[#64B5F6]" />
                            <span>{group.schedule}</span>
                          </p>
                        )}
                      </div>
                      <span className="text-[10px] font-bold text-[#0D47A1] dark:text-[#90CAF9] bg-white dark:bg-[#0B1730] px-2 py-1 rounded-lg border border-[#90CAF9]/50 dark:border-[#1E3A6D] shrink-0">
                        {formatNumber(studentsList.length)}
                      </span>
                    </div>

                    {studentsList.length === 0 ? (
                      <p className="text-[11px] text-slate-400 italic">
                        {t("teacher.noActiveInBatch")}
                      </p>
                    ) : (
                      <div className="space-y-2">
                        {studentsList.map((st) => {
                          const sid = st._id || st.id;
                          return (
                            <div
                              key={sid}
                              className="rounded-xl bg-white dark:bg-[#0F1F3D] border border-[#90CAF9]/45 dark:border-[#1E3A6D] px-3 py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                            >
                              <div className="min-w-0">
                                <div className="flex items-center gap-1.5">
                                  <p className="text-xs font-extrabold text-[#072B66] dark:text-white truncate">
                                    {st.name}
                                  </p>
                                  {st.studentId && (
                                    <span
                                      className="font-mono text-[10px] font-bold bg-[#E3F2FD] dark:bg-[#162C54] text-[#0D47A1] dark:text-[#90CAF9] px-1.5 py-0.5 rounded shrink-0"
                                      dir="ltr"
                                    >
                                      {st.studentId}
                                    </span>
                                  )}
                                </div>
                                <p className="text-[10px] text-slate-500 dark:text-slate-400 truncate" dir="ltr">
                                  {st.email}
                                </p>
                              </div>

                              <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                                <button
                                  type="button"
                                  onClick={() =>
                                    setViewingStudent({ mode: "student", student: st })
                                  }
                                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#F4F9FF] dark:bg-[#13264A] hover:bg-[#0D47A1] dark:hover:bg-[#2196F3] text-[#0D47A1] dark:text-[#90CAF9] hover:text-white border border-[#90CAF9]/80 dark:border-[#244785] text-[11px] font-bold transition cursor-pointer"
                                  title={t("teacher.viewStudentProfileTitle")}
                                >
                                  <Eye className="w-3.5 h-3.5" />
                                  <span>{t("teacher.detailsBtn")}</span>
                                </button>
                                <Link
                                  href={`/dashboard/messages?contactId=${encodeURIComponent(sid)}`}
                                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#0D47A1] dark:bg-[#2196F3] hover:bg-[#072B66] text-white text-[11px] font-bold transition"
                                >
                                  <MessageSquare className="w-3 h-3 text-[#90CAF9] dark:text-white" />
                                  <span>{t("teacher.messageStudentBtn")}</span>
                                </Link>
                                <button
                                  type="button"
                                  onClick={() =>
                                    handleOpenReportModal({
                                      studentEmail: st.email,
                                      studentId: st.studentId || "0401",
                                      studentName: st.name,
                                      courseTitle: group.courseTitle || group.name || "",
                                    })
                                  }
                                  className="inline-flex items-center gap-1 px-2 py-1.5 rounded-lg bg-[#E3F2FD] dark:bg-[#162C54] hover:bg-[#2196F3] text-[#0D47A1] dark:text-[#90CAF9] hover:text-white text-[11px] font-bold transition cursor-pointer"
                                  title={t("teacher.issueReportTitle")}
                                >
                                  <Award className="w-3 h-3" />
                                  <span>{t("teacher.reportBtn")}</span>
                                </button>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Enrolled Students Table */}
      {showSection("students") && (
        <div id="students" className="space-y-4 scroll-mt-6">
          <h2 className="text-lg font-black text-[#0D47A1] dark:text-white">
            {t("teacher.enrolledHeading")}
          </h2>

          <div className="table-wrapper">
            <table className="table-element">
              <thead className="table-head">
                <tr>
                  <th className="table-th">{t("admin.colId")}</th>
                  <th className="table-th">{t("teacher.colStudentName")}</th>
                  <th className="table-th">{t("teacher.colEmail")}</th>
                  <th className="table-th">{t("teacher.colCourseName")}</th>
                  <th className="table-th">{t("teacher.colEnrolledDate")}</th>
                  <th className="table-th">{t("teacher.colProgress")}</th>
                  <th className="table-th text-end">{t("teacher.colMonthlyEval")}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-[#1E3A6D]">
                {enrollments.length === 0 ? (
                  <tr>
                    <td colSpan="7" className="table-td text-center text-slate-400 py-8">
                      {t("teacher.noEnrolledTable")}
                    </td>
                  </tr>
                ) : (
                  enrollments.map((enr) => (
                    <tr key={enr.id} className="hover:bg-slate-50/60 dark:hover:bg-[#13264A]">
                      <td
                        className="table-td font-mono font-bold text-[#0D47A1] dark:text-[#90CAF9]"
                        dir="ltr"
                      >
                        {enr.studentId || "—"}
                      </td>
                      <td className="table-td font-bold text-slate-800 dark:text-white">
                        <div className="flex items-center gap-1.5">
                          <CountryFlag
                            country={enr.country}
                            countryCode={enr.countryCode}
                            size="xs"
                          />
                          <span>{enr.studentName}</span>
                        </div>
                      </td>
                      <td className="table-td text-slate-600 dark:text-slate-300" dir="ltr">
                        {enr.studentEmail}
                      </td>
                      <td className="table-td font-semibold text-[#0D47A1] dark:text-[#90CAF9]">
                        {enr.courseTitle}
                      </td>
                      <td className="table-td text-slate-500 dark:text-slate-400">
                        {enr.enrolledAt && enr.enrolledAt !== "—"
                          ? formatDate(enr.enrolledAt)
                          : "—"}
                      </td>
                      <td className="table-td">
                        <div className="flex items-center gap-2">
                          <div className="w-20 bg-slate-200 dark:bg-[#0B1730] h-2 rounded-full overflow-hidden">
                            <div
                              className="bg-[#2196F3] h-full"
                              style={{ width: `${enr.progress || 10}%` }}
                            />
                          </div>
                          <span className="font-bold text-slate-700 dark:text-slate-200 text-xs">
                            {formatNumber(enr.progress || 10)}%
                          </span>
                        </div>
                      </td>
                      <td className="table-td text-end">
                        <div className="inline-flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() =>
                              setViewingStudent(
                                enr.userId
                                  ? {
                                      mode: "student",
                                      student: {
                                        _id: enr.userId,
                                        name: enr.studentName,
                                        email: enr.studentEmail,
                                        studentId: enr.studentId,
                                      },
                                    }
                                  : {
                                      mode: "admission",
                                      enrollment: {
                                        _id: enr.id,
                                        userName: enr.studentName,
                                        userEmail: enr.studentEmail,
                                        courseTitle: enr.courseTitle,
                                        studentId: enr.studentId,
                                      },
                                    }
                              )
                            }
                            className="inline-flex items-center gap-1 rounded-lg bg-[#F4F9FF] dark:bg-[#13264A] hover:bg-[#0D47A1] dark:hover:bg-[#2196F3] text-[#0D47A1] dark:text-[#90CAF9] hover:text-white border border-[#90CAF9]/80 dark:border-[#244785] text-[11px] font-bold py-1 px-2.5 transition cursor-pointer"
                            title={t("teacher.viewStudentProfileTitle")}
                          >
                            <Eye className="w-3.5 h-3.5" />
                            <span>{t("teacher.detailsBtn")}</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleOpenReportModal(enr)}
                            className="btn-accent text-[11px] py-1 px-2.5 inline-flex items-center gap-1 cursor-pointer"
                            title={t("teacher.issueReportTitle")}
                          >
                            <Award className="w-3.5 h-3.5" />
                            <span>{t("teacher.giveReportBtn")}</span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Submitted Assignments & Grading Section */}
      {showSection("submissions") && (
        <div id="submissions" className="space-y-4 scroll-mt-6">
          <h2 className="text-lg font-black text-[#0D47A1] dark:text-white">
            {t("teacher.submissionsHeading")}
          </h2>

          <div className="table-wrapper">
            <table className="table-element">
              <thead className="table-head">
                <tr>
                  <th className="table-th">{t("teacher.colAssignmentName")}</th>
                  <th className="table-th">{t("teacher.colStudent")}</th>
                  <th className="table-th">{t("teacher.colSubmittedDate")}</th>
                  <th className="table-th">{t("teacher.colStatus")}</th>
                  <th className="table-th">{t("teacher.colMarks")}</th>
                  <th className="table-th text-end">{t("teacher.colAction")}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-[#1E3A6D]">
                {submissions.length === 0 ? (
                  <tr>
                    <td colSpan="6" className="table-td text-center text-slate-400 py-8">
                      {t("teacher.noSubmissions")}
                    </td>
                  </tr>
                ) : (
                  submissions.map((sub) => (
                    <tr key={sub.id} className="hover:bg-slate-50/60 dark:hover:bg-[#13264A]">
                      <td className="table-td font-bold text-[#0D47A1] dark:text-white">
                        {sub.assignmentTitle}
                      </td>
                      <td className="table-td font-semibold text-slate-800 dark:text-slate-100">
                        {sub.studentName}
                      </td>
                      <td className="table-td text-slate-500 dark:text-slate-400">
                        {sub.submittedAt}
                      </td>
                      <td className="table-td">
                        <span
                          className={
                            sub.status === "graded" ? "badge-success" : "badge-pending"
                          }
                        >
                          {sub.status === "graded"
                            ? t("teacher.statusGraded")
                            : t("teacher.statusAwaitingGrade")}
                        </span>
                      </td>
                      <td className="table-td font-bold text-[#2196F3] dark:text-[#64B5F6]">
                        {sub.grade}
                      </td>
                      <td className="table-td text-end">
                        <button
                          onClick={() => {
                            setGradingSubId(sub.id);
                            setGradeInput(sub.status === "graded" ? sub.grade : "19/20");
                            setFeedbackInput(sub.note || "");
                          }}
                          className="btn-primary text-xs px-3 py-1 cursor-pointer"
                        >
                          {t("teacher.gradeEditBtn")}
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Modal: Shared Reusable Course Creation / Edit Form */}
      {showCourseModal && (
        <div className="fixed inset-0 z-50 bg-[#072B66]/60 dark:bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5 overflow-y-auto">
          <div className="w-full max-w-4xl my-6 max-h-[92vh] overflow-y-auto rounded-3xl">
            <CourseCreationForm
              mode={editingCourse ? "edit" : "create"}
              initialCourse={editingCourse}
              role="teacher"
              defaultInstructor={currentUser?.name || siteConfig.identity.founder.nameEn}
              onSuccess={() => {
                setShowCourseModal(false);
                setEditingCourse(null);
              }}
              onCancel={() => {
                setShowCourseModal(false);
                setEditingCourse(null);
              }}
              compact
            />
          </div>
        </div>
      )}

      {/* Modal: Create Assignment */}
      {showAssignModal && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="card-white max-w-lg w-full space-y-4 shadow-2xl">
            <div className="flex justify-between items-center pb-3 border-b border-slate-200 dark:border-[#1E3A6D]">
              <h3 className="text-base font-black text-[#0D47A1] dark:text-white">
                {t("teacher.createAssignTitle")}
              </h3>
              <button
                onClick={() => setShowAssignModal(false)}
                className="text-slate-400 hover:text-slate-600 dark:hover:text-white p-1 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateAssignment} className="space-y-3">
              <div className="form-group">
                <label className="form-label">{t("teacher.selectCourseLabel")}</label>
                <select
                  required
                  value={assignForm.courseId}
                  onChange={(e) => setAssignForm({ ...assignForm, courseId: e.target.value })}
                  className="form-select"
                >
                  <option value="">{t("teacher.selectCourseOpt")}</option>
                  {dropdownCourses.map((c) => (
                    <option key={c._id || c.id || c.slug} value={c._id || c.id || c.slug}>
                      {getCourseLabel(c)}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">{t("teacher.assignTitleLabel")}</label>
                <input
                  type="text"
                  required
                  value={assignForm.title}
                  onChange={(e) => setAssignForm({ ...assignForm, title: e.target.value })}
                  placeholder={t("teacher.assignTitlePlaceholder")}
                  className="form-input"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="form-group">
                  <label className="form-label">{t("teacher.dueDateLabel")}</label>
                  <input
                    type="date"
                    required
                    value={assignForm.dueDate}
                    onChange={(e) => setAssignForm({ ...assignForm, dueDate: e.target.value })}
                    className="form-input"
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">{t("teacher.totalMarksLabel")}</label>
                  <input
                    type="number"
                    value={assignForm.totalMarks}
                    onChange={(e) =>
                      setAssignForm({ ...assignForm, totalMarks: Number(e.target.value) })
                    }
                    className="form-input"
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">{t("teacher.instructionsLabel")}</label>
                <textarea
                  rows={3}
                  value={assignForm.instructions}
                  onChange={(e) => setAssignForm({ ...assignForm, instructions: e.target.value })}
                  placeholder={t("teacher.instructionsPlaceholder")}
                  className="form-textarea"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAssignModal(false)}
                  className="btn-outline cursor-pointer"
                >
                  {t("common.cancel")}
                </button>
                <button type="submit" className="btn-primary cursor-pointer">
                  {t("teacher.publishAssignBtn")}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Grading Submission */}
      {gradingSubId && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="card-white max-w-sm w-full space-y-4 shadow-2xl">
            <h3 className="text-base font-black text-[#0D47A1] dark:text-white">
              {t("teacher.gradeModalTitle")}
            </h3>

            <div className="form-group">
              <label className="form-label">{t("teacher.gradeMarksLabel")}</label>
              <input
                type="text"
                value={gradeInput}
                onChange={(e) => setGradeInput(e.target.value)}
                placeholder={t("teacher.gradeMarksPlaceholder")}
                className="form-input"
              />
            </div>

            <div className="form-group">
              <label className="form-label">{t("teacher.teacherFeedbackLabel")}</label>
              <textarea
                rows={3}
                value={feedbackInput}
                onChange={(e) => setFeedbackInput(e.target.value)}
                placeholder={t("teacher.teacherFeedbackPlaceholder")}
                className="form-textarea"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                onClick={() => setGradingSubId(null)}
                className="btn-outline text-xs cursor-pointer"
              >
                {t("common.cancel")}
              </button>
              <button
                onClick={() => handleSaveGrade(gradingSubId)}
                className="btn-primary text-xs cursor-pointer"
              >
                {t("teacher.saveGradeBtn")}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: Teacher Daily Check-in & Class Log */}
      {showCheckInModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-[#0F1F3D] rounded-2xl max-w-lg w-full border border-[#90CAF9] dark:border-[#1E3A6D] shadow-2xl p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-[#90CAF9]/40 dark:border-[#1E3A6D] pb-3">
              <div className="flex items-center gap-2">
                <Clock className="w-5 h-5 text-[#2196F3] dark:text-[#64B5F6]" />
                <h3 className="text-base font-bold text-[#0D47A1] dark:text-white">
                  {t("teacher.checkInModalTitle")}
                </h3>
              </div>
              <button
                onClick={() => setShowCheckInModal(false)}
                className="text-slate-400 hover:text-slate-600 dark:hover:text-white p-1 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleTeacherCheckIn} className="space-y-3.5">
              <div className="grid grid-cols-2 gap-3">
                <div className="form-group">
                  <label className="form-label text-xs">{t("teacher.colDate")} *</label>
                  <input
                    type="date"
                    required
                    value={checkInForm.date}
                    onChange={(e) => setCheckInForm({ ...checkInForm, date: e.target.value })}
                    className="form-input text-xs"
                  />
                </div>
                <div className="form-group">
                  <label className="form-label text-xs">{t("teacher.colCheckInTime")} *</label>
                  <input
                    type="text"
                    dir="ltr"
                    required
                    value={checkInForm.checkInTime}
                    onChange={(e) =>
                      setCheckInForm({ ...checkInForm, checkInTime: e.target.value })
                    }
                    placeholder={t("teacher.checkInTimePlaceholder")}
                    className="form-input text-xs"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="form-group">
                  <label className="form-label text-xs">{t("teacher.attendanceStatusLabel")}</label>
                  <select
                    value={checkInForm.status}
                    onChange={(e) => setCheckInForm({ ...checkInForm, status: e.target.value })}
                    className="form-select text-xs"
                  >
                    <option value="present">{t("teacher.optPresent")}</option>
                    <option value="late">{t("teacher.optLate")}</option>
                    <option value="leave">{t("teacher.optLeave")}</option>
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label text-xs">{t("teacher.teachingHoursLabel")}</label>
                  <input
                    type="number"
                    step="0.5"
                    min="0.5"
                    max="12"
                    value={checkInForm.durationHours}
                    onChange={(e) =>
                      setCheckInForm({ ...checkInForm, durationHours: e.target.value })
                    }
                    className="form-input text-xs font-mono"
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label text-xs">{t("teacher.courseOrLessonLabel")}</label>
                <select
                  value={checkInForm.courseTitle}
                  onChange={(e) => setCheckInForm({ ...checkInForm, courseTitle: e.target.value })}
                  className="form-select text-xs"
                >
                  <option value="">{t("teacher.selectCourseOptBlank")}</option>
                  {dropdownCourses.map((c) => (
                    <option key={c._id || c.id || c.slug} value={getCourseLabel(c)}>
                      {getCourseLabel(c)}
                    </option>
                  ))}
                  <option value={t("teacher.presetCourse1")}>{t("teacher.presetCourse1")}</option>
                  <option value={t("teacher.presetCourse2")}>{t("teacher.presetCourse2")}</option>
                  <option value={t("teacher.presetCourse3")}>{t("teacher.presetCourse3")}</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="form-group">
                  <label className="form-label text-xs">{t("teacher.topicModalLabel")}</label>
                  <input
                    type="text"
                    value={checkInForm.topic}
                    onChange={(e) => setCheckInForm({ ...checkInForm, topic: e.target.value })}
                    placeholder={t("placeholders.lessonTopic")}
                    className="form-input text-xs"
                  />
                </div>
                <div className="form-group">
                  <label className="form-label text-xs">{t("teacher.studentCountLabel")}</label>
                  <input
                    type="number"
                    min="1"
                    value={checkInForm.studentCount}
                    onChange={(e) =>
                      setCheckInForm({ ...checkInForm, studentCount: e.target.value })
                    }
                    className="form-input text-xs font-mono"
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label text-xs">{t("teacher.notesOptLabel")}</label>
                <input
                  type="text"
                  value={checkInForm.notes}
                  onChange={(e) => setCheckInForm({ ...checkInForm, notes: e.target.value })}
                  placeholder={t("teacher.notesOptPlaceholder")}
                  className="form-input text-xs"
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-2 border-t border-[#90CAF9]/40 dark:border-[#1E3A6D]">
                <button
                  type="button"
                  onClick={() => setShowCheckInModal(false)}
                  className="btn-outline text-xs py-2 px-3.5"
                >
                  {t("common.cancel")}
                </button>
                <button
                  type="submit"
                  disabled={checkInSubmitting}
                  className="btn-primary text-xs py-2 px-5 font-bold"
                >
                  {checkInSubmitting ? t("common.saving") : t("teacher.submitCheckInModalBtn")}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Leave Application & Policy Modal */}
      {showLeaveModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
          <div className="bg-white dark:bg-[#0F1F3D] rounded-2xl max-w-2xl w-full border border-[#90CAF9] dark:border-[#1E3A6D] shadow-2xl p-5 sm:p-6 space-y-4 my-8 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-[#90CAF9]/40 dark:border-[#1E3A6D] pb-3">
              <div className="flex items-center gap-2">
                <CalendarX2 className="w-5 h-5 text-amber-600 dark:text-amber-400" />
                <div>
                  <h3 className="text-base font-bold text-[#0D47A1] dark:text-white">
                    {t("teacher.leaveModalTitle")}
                  </h3>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    {advanceNoticeDays > 0
                      ? t("teacher.leaveSubAdvance", { days: formatNumber(advanceNoticeDays) })
                      : t("teacher.leaveSubGeneral")}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setShowLeaveModal(false)}
                className="text-slate-400 hover:text-slate-600 dark:hover:text-white p-1 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Tabs */}
            <div className="flex flex-wrap items-center gap-2 border-b border-slate-200 dark:border-[#1E3A6D] pb-2">
              <button
                type="button"
                onClick={() => setLeaveModalTab("form")}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                  leaveModalTab === "form"
                    ? "bg-[#0D47A1] dark:bg-[#2196F3] text-white"
                    : "bg-slate-100 dark:bg-[#13264A] text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-[#162C54]"
                }`}
              >
                <Send className="w-3.5 h-3.5 rtl:rotate-180" />
                <span>{t("teacher.newLeaveTab")}</span>
              </button>
              <button
                type="button"
                onClick={() => setLeaveModalTab("policy")}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                  leaveModalTab === "policy"
                    ? "bg-[#0D47A1] dark:bg-[#2196F3] text-white"
                    : "bg-slate-100 dark:bg-[#13264A] text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-[#162C54]"
                }`}
              >
                <FileText className="w-3.5 h-3.5" />
                <span>{t("teacher.policyTab")}</span>
              </button>
              <button
                type="button"
                onClick={() => setLeaveModalTab("history")}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                  leaveModalTab === "history"
                    ? "bg-[#0D47A1] dark:bg-[#2196F3] text-white"
                    : "bg-slate-100 dark:bg-[#13264A] text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-[#162C54]"
                }`}
              >
                <CalendarX2 className="w-3.5 h-3.5" />
                <span>
                  {t("teacher.myLeavesTab")} ({formatNumber(teacherLeaves.length)})
                </span>
              </button>
            </div>

            {/* Tab 1: Leave Form */}
            {leaveModalTab === "form" && (
              <form onSubmit={handleLeaveSubmit} className="space-y-4">
                {leaveForm.startDate &&
                  advanceNoticeDays > 0 &&
                  (() => {
                    const today = new Date();
                    today.setHours(0, 0, 0, 0);
                    const startD = new Date(leaveForm.startDate);
                    startD.setHours(0, 0, 0, 0);
                    const noticeDays = Math.round(
                      (startD.getTime() - today.getTime()) / (1000 * 60 * 60 * 24)
                    );
                    const isUnderNoticeLimit = noticeDays < advanceNoticeDays;

                    if (isUnderNoticeLimit && !leaveForm.isEmergency) {
                      return (
                        <div className="bg-amber-50 dark:bg-amber-950/40 border border-amber-300 dark:border-amber-800/60 rounded-xl p-3 flex items-start gap-2.5 text-xs text-amber-900 dark:text-amber-200">
                          <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
                          <div>
                            <div className="font-bold">
                              {t("teacher.shortNoticeHeading", {
                                days: formatNumber(advanceNoticeDays),
                                detail:
                                  noticeDays < 0
                                    ? t("teacher.pastDateLabel")
                                    : t("teacher.daysInAdvanceLabel", {
                                        days: formatNumber(noticeDays),
                                      }),
                              })}
                            </div>
                            <p className="text-[11px] text-amber-800 dark:text-amber-300 mt-0.5">
                              {t("teacher.shortNoticeDesc", {
                                days: formatNumber(advanceNoticeDays),
                              })}{" "}
                              {allowEmergencyLeave && t("teacher.shortNoticeEmergencyHint")}
                            </p>
                          </div>
                        </div>
                      );
                    }

                    if (!isUnderNoticeLimit) {
                      return (
                        <div className="bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-300 dark:border-emerald-800/60 rounded-xl p-2.5 flex items-center gap-2 text-xs text-emerald-800 dark:text-emerald-300">
                          <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                          <span>
                            {t("teacher.noticeCompliantBanner", {
                              days: formatNumber(advanceNoticeDays),
                              actual: formatNumber(noticeDays),
                            })}
                          </span>
                        </div>
                      );
                    }

                    return null;
                  })()}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="form-group">
                    <label className="form-label text-xs">{t("teacher.leaveType")} *</label>
                    <select
                      value={leaveForm.leaveType}
                      onChange={(e) => setLeaveForm({ ...leaveForm, leaveType: e.target.value })}
                      className="form-select text-xs"
                      required
                    >
                      <option value="personal">{t("teacher.leaveTypePersonal")}</option>
                      <option value="medical">{t("teacher.leaveTypeMedical")}</option>
                      <option value="umrah_hajj">{t("teacher.leaveTypeUmrah")}</option>
                      <option value="educational">{t("teacher.leaveTypeEducational")}</option>
                      <option value="other">{t("teacher.leaveTypeOther")}</option>
                    </select>
                  </div>

                  <div className="form-group">
                    <label className="form-label text-xs">{t("teacher.substituteOptLabel")}</label>
                    <input
                      type="text"
                      value={leaveForm.substituteTeacher}
                      onChange={(e) =>
                        setLeaveForm({ ...leaveForm, substituteTeacher: e.target.value })
                      }
                      placeholder={t("placeholders.substituteTeacher")}
                      className="form-input text-xs"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="form-group">
                    <label className="form-label text-xs">{t("teacher.startDate")} *</label>
                    <input
                      type="date"
                      required
                      value={leaveForm.startDate}
                      onChange={(e) => setLeaveForm({ ...leaveForm, startDate: e.target.value })}
                      className="form-input text-xs"
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label text-xs">{t("teacher.endDate")} *</label>
                    <input
                      type="date"
                      required
                      value={leaveForm.endDate}
                      min={leaveForm.startDate || undefined}
                      onChange={(e) => setLeaveForm({ ...leaveForm, endDate: e.target.value })}
                      className="form-input text-xs"
                    />
                  </div>
                </div>

                {leaveForm.startDate && leaveForm.endDate && (
                  <div className="text-xs text-slate-600 dark:text-slate-300 bg-slate-50 dark:bg-[#13264A] border border-slate-200 dark:border-[#1E3A6D] px-3 py-1.5 rounded-lg flex items-center justify-between font-medium">
                    <span>{t("teacher.leaveDurationLabel")}</span>
                    <span className="font-bold text-[#0D47A1] dark:text-[#90CAF9]">
                      {t("admin.daysUnit", {
                        count: formatNumber(
                          Math.max(
                            1,
                            Math.round(
                              (new Date(leaveForm.endDate).getTime() -
                                new Date(leaveForm.startDate).getTime()) /
                                (1000 * 60 * 60 * 24)
                            ) + 1
                          )
                        ),
                      })}
                    </span>
                  </div>
                )}

                {allowEmergencyLeave && (
                  <div className="p-3 rounded-xl border border-rose-200 dark:border-rose-800/60 bg-rose-50/60 dark:bg-rose-950/35 space-y-2">
                    <label className="flex items-center gap-2 cursor-pointer select-none">
                      <input
                        type="checkbox"
                        checked={leaveForm.isEmergency}
                        onChange={(e) =>
                          setLeaveForm({ ...leaveForm, isEmergency: e.target.checked })
                        }
                        className="w-4 h-4 text-rose-600 rounded focus:ring-rose-500 border-gray-300 cursor-pointer"
                      />
                      <span className="text-xs font-bold text-rose-800 dark:text-rose-300 flex items-center gap-1.5">
                        <ShieldAlert className="w-3.5 h-3.5 text-rose-600 dark:text-rose-400" />
                        {t("teacher.emergencyCheckboxLabel", {
                          days: formatNumber(advanceNoticeDays),
                        })}
                      </span>
                    </label>
                    <p className="text-[11px] text-rose-700/90 dark:text-rose-300/90 ps-6">
                      {t("teacher.emergencyCheckboxSub")}
                    </p>

                    {leaveForm.isEmergency && (
                      <div className="pt-2">
                        <label className="form-label text-xs text-rose-900 dark:text-rose-200">
                          {t("teacher.emergencyReasonLabel")}
                        </label>
                        <textarea
                          rows={2}
                          required
                          value={leaveForm.emergencyReason}
                          onChange={(e) =>
                            setLeaveForm({ ...leaveForm, emergencyReason: e.target.value })
                          }
                          placeholder={t("teacher.emergencyReasonPlaceholder", {
                            days: formatNumber(advanceNoticeDays),
                          })}
                          className="form-textarea text-xs bg-white dark:bg-[#0B1730]"
                        />
                      </div>
                    )}
                  </div>
                )}

                <div className="form-group">
                  <label className="form-label text-xs">{t("teacher.leaveReason")} *</label>
                  <textarea
                    rows={3}
                    required
                    value={leaveForm.reason}
                    onChange={(e) => setLeaveForm({ ...leaveForm, reason: e.target.value })}
                    placeholder={t("teacher.leaveReasonPlaceholder")}
                    className="form-textarea text-xs"
                  />
                </div>

                <div className="pt-2 flex items-center justify-end gap-2 border-t border-[#90CAF9]/40 dark:border-[#1E3A6D]">
                  <button
                    type="button"
                    onClick={() => setShowLeaveModal(false)}
                    className="btn-outline text-xs py-2 px-3.5"
                  >
                    {t("common.cancel")}
                  </button>
                  <button
                    type="submit"
                    disabled={leaveFormSubmitting}
                    className="btn-primary text-xs py-2 px-5 font-bold"
                  >
                    {leaveFormSubmitting ? t("teacher.submittingLeave") : t("teacher.submitLeave")}
                  </button>
                </div>
              </form>
            )}

            {/* Tab 2: Dynamic Leave Policy Guidelines */}
            {leaveModalTab === "policy" && (
              <div className="space-y-3.5 text-xs text-slate-700 dark:text-slate-300">
                <div className="p-3.5 bg-[#E3F2FD]/50 dark:bg-[#13264A] border border-[#90CAF9] dark:border-[#1E3A6D] rounded-xl">
                  <h4 className="font-bold text-sm text-[#0D47A1] dark:text-white mb-1 flex items-center gap-1.5">
                    <Info className="w-4 h-4 text-[#2196F3] dark:text-[#64B5F6]" />
                    {leavePolicy?.headingBn || t("admin.institutionalPolicyTab")}
                  </h4>
                  {leavePolicy?.introBn && (
                    <p className="text-slate-600 dark:text-slate-300">{leavePolicy.introBn}</p>
                  )}
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  <div className="p-2.5 rounded-xl bg-white dark:bg-[#13264A] border border-[#90CAF9]/70 dark:border-[#1E3A6D] text-center">
                    <p className="text-[10px] font-bold text-slate-500 dark:text-slate-400">
                      {t("teacher.advanceNotice")}
                    </p>
                    <p className="text-sm font-black text-[#0D47A1] dark:text-white mt-0.5">
                      {t("admin.daysUnit", {
                        count: formatNumber(leavePolicy?.limits?.advanceNoticeDays ?? 7),
                      })}
                    </p>
                  </div>
                  <div className="p-2.5 rounded-xl bg-white dark:bg-[#13264A] border border-[#90CAF9]/70 dark:border-[#1E3A6D] text-center">
                    <p className="text-[10px] font-bold text-slate-500 dark:text-slate-400">
                      {t("teacher.monthlyCasual")}
                    </p>
                    <p className="text-sm font-black text-[#0D47A1] dark:text-white mt-0.5">
                      {t("admin.daysUnit", {
                        count: formatNumber(leavePolicy?.limits?.maxMonthlyCasualLeave ?? 2),
                      })}
                    </p>
                  </div>
                  <div className="p-2.5 rounded-xl bg-white dark:bg-[#13264A] border border-[#90CAF9]/70 dark:border-[#1E3A6D] text-center">
                    <p className="text-[10px] font-bold text-slate-500 dark:text-slate-400">
                      {t("teacher.yearlyCasual")}
                    </p>
                    <p className="text-sm font-black text-[#0D47A1] dark:text-white mt-0.5">
                      {t("admin.daysUnit", {
                        count: formatNumber(leavePolicy?.limits?.maxYearlyCasualLeave ?? 12),
                      })}
                    </p>
                  </div>
                  <div className="p-2.5 rounded-xl bg-white dark:bg-[#13264A] border border-[#90CAF9]/70 dark:border-[#1E3A6D] text-center">
                    <p className="text-[10px] font-bold text-slate-500 dark:text-slate-400">
                      {t("teacher.yearlyMedical")}
                    </p>
                    <p className="text-sm font-black text-[#0D47A1] dark:text-white mt-0.5">
                      {t("admin.daysUnit", {
                        count: formatNumber(leavePolicy?.limits?.maxYearlyMedicalLeave ?? 10),
                      })}
                    </p>
                  </div>
                </div>

                {(leavePolicy?.limits?.lateArrivalRuleBn || leavePolicy?.limits?.halfDayRuleBn) && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {leavePolicy.limits.lateArrivalRuleBn && (
                      <div className="p-3 rounded-xl bg-amber-50/70 dark:bg-amber-950/35 border border-amber-200 dark:border-amber-800/60 space-y-0.5">
                        <div className="font-bold text-amber-800 dark:text-amber-300 flex items-center gap-1.5 text-[11px]">
                          <Clock className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0" />
                          <span>{t("teacher.lateArrivalRule")}</span>
                        </div>
                        <p className="text-[11px] text-amber-900/85 dark:text-amber-200 leading-relaxed">
                          {leavePolicy.limits.lateArrivalRuleBn}
                        </p>
                      </div>
                    )}
                    {leavePolicy.limits.halfDayRuleBn && (
                      <div className="p-3 rounded-xl bg-sky-50/70 dark:bg-sky-950/35 border border-sky-200 dark:border-sky-800/60 space-y-0.5">
                        <div className="font-bold text-[#0D47A1] dark:text-[#90CAF9] flex items-center gap-1.5 text-[11px]">
                          <Calendar className="w-3.5 h-3.5 text-[#2196F3] dark:text-[#64B5F6] shrink-0" />
                          <span>{t("teacher.halfDayRule")}</span>
                        </div>
                        <p className="text-[11px] text-slate-700 dark:text-slate-300 leading-relaxed">
                          {leavePolicy.limits.halfDayRuleBn}
                        </p>
                      </div>
                    )}
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {activePolicyRules.map((rule, idx) => {
                    const toneBorder =
                      rule.tone === "rose"
                        ? "border-rose-200 dark:border-rose-800/60"
                        : rule.tone === "emerald"
                        ? "border-emerald-200 dark:border-emerald-800/60"
                        : rule.tone === "amber"
                        ? "border-amber-200 dark:border-amber-800/60"
                        : "border-slate-200 dark:border-[#1E3A6D]";
                    const toneTitle =
                      rule.tone === "rose"
                        ? "text-rose-800 dark:text-rose-300"
                        : rule.tone === "emerald"
                        ? "text-emerald-800 dark:text-emerald-300"
                        : rule.tone === "amber"
                        ? "text-amber-800 dark:text-amber-300"
                        : "text-[#0D47A1] dark:text-[#90CAF9]";
                    const toneIcon =
                      rule.tone === "rose"
                        ? "text-rose-600 dark:text-rose-400"
                        : rule.tone === "emerald"
                        ? "text-emerald-600 dark:text-emerald-400"
                        : rule.tone === "amber"
                        ? "text-amber-600 dark:text-amber-400"
                        : "text-[#2196F3] dark:text-[#64B5F6]";

                    const RuleIcon =
                      rule.category === "emergency"
                        ? ShieldAlert
                        : rule.category === "substitute"
                        ? Users
                        : rule.category === "approval"
                        ? CheckCircle2
                        : rule.category === "notice" || rule.category === "late"
                        ? Clock
                        : rule.category === "quota"
                        ? Calendar
                        : Info;

                    return (
                      <div
                        key={rule.id || idx}
                        className={`p-3 bg-white dark:bg-[#13264A] rounded-xl border ${toneBorder} shadow-2xs space-y-1`}
                      >
                        <div className={`font-bold flex items-center gap-1.5 ${toneTitle}`}>
                          <RuleIcon className={`w-4 h-4 shrink-0 ${toneIcon}`} />
                          <span>
                            {formatNumber(idx + 1)}. {rule.title}
                          </span>
                        </div>
                        <p className="text-slate-600 dark:text-slate-300 text-[11px] leading-relaxed">
                          {rule.description}
                        </p>
                      </div>
                    );
                  })}
                </div>

                <div className="pt-2 text-end">
                  <button
                    type="button"
                    onClick={() => setLeaveModalTab("form")}
                    className="btn-accent text-xs py-2 px-4"
                  >
                    {t("teacher.backToFormBtn")}
                  </button>
                </div>
              </div>
            )}

            {/* Tab 3: Leave Application History */}
            {leaveModalTab === "history" && (
              <div className="space-y-3">
                {loadingTeacherLeaves ? (
                  <div className="text-center py-8 text-slate-400 text-xs">
                    {t("teacher.loadingLeaves")}
                  </div>
                ) : teacherLeaves.length === 0 ? (
                  <div className="text-center py-8 text-slate-400">
                    <CalendarX2 className="w-8 h-8 mx-auto text-slate-300 dark:text-slate-600 mb-2" />
                    <p className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                      {t("teacher.noLeavesHistory")}
                    </p>
                    <button
                      type="button"
                      onClick={() => setLeaveModalTab("form")}
                      className="btn-primary text-xs py-1.5 px-3 mt-3"
                    >
                      {t("teacher.applyNewLeaveBtn")}
                    </button>
                  </div>
                ) : (
                  <div className="space-y-2.5 max-h-[50vh] overflow-y-auto pe-1">
                    {teacherLeaves.map((leave) => {
                      const lid = leave._id || leave.id;
                      return (
                        <div
                          key={lid}
                          className="p-3 rounded-xl border border-slate-200 dark:border-[#1E3A6D] bg-slate-50 dark:bg-[#13264A] hover:bg-slate-100/80 dark:hover:bg-[#162C54] transition space-y-2"
                        >
                          <div className="flex items-center justify-between gap-2 flex-wrap">
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className="font-bold text-xs text-[#0D47A1] dark:text-white">
                                {getLeaveTypeLabel(leave.leaveType)}
                              </span>
                              {leave.isEmergency && (
                                <span className="text-[10px] bg-rose-100 dark:bg-rose-950/50 text-rose-700 dark:text-rose-300 px-2 py-0.5 rounded-full font-bold">
                                  🚨 {t("teacher.emergencyLeave")}
                                </span>
                              )}
                              <span className="text-xs text-slate-500 dark:text-slate-400 font-mono">
                                {t("admin.dateRangeText", {
                                  start: leave.startDate,
                                  end: leave.endDate,
                                })}{" "}
                                ({t("admin.daysUnit", { count: formatNumber(leave.daysCount || 1) })})
                              </span>
                            </div>

                            <span
                              className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full ${
                                leave.status === "approved"
                                  ? "bg-emerald-100 dark:bg-emerald-950/50 text-emerald-800 dark:text-emerald-300"
                                  : leave.status === "rejected"
                                  ? "bg-rose-100 dark:bg-rose-950/50 text-rose-800 dark:text-rose-300"
                                  : "bg-amber-100 dark:bg-amber-950/50 text-amber-800 dark:text-amber-300"
                              }`}
                            >
                              {leave.status === "approved"
                                ? t("admin.filterApproved")
                                : leave.status === "rejected"
                                ? t("admin.filterRejected")
                                : t("admin.filterPending")}
                            </span>
                          </div>

                          <p className="text-xs text-slate-700 dark:text-slate-200 leading-relaxed">
                            <span className="font-semibold text-slate-500 dark:text-slate-400">
                              {t("admin.reasonPrefix")}
                            </span>{" "}
                            {leave.reason}
                          </p>

                          {leave.substituteTeacher && (
                            <div className="text-[11px] text-slate-600 dark:text-slate-300">
                              <span className="font-semibold text-slate-500 dark:text-slate-400">
                                {t("teacher.proposedSubstituteLabel")}
                              </span>{" "}
                              {leave.substituteTeacher}
                            </div>
                          )}

                          {leave.adminRemarks && (
                            <div className="text-[11px] bg-white dark:bg-[#0B1730] p-2 rounded-lg border border-slate-200 dark:border-[#1E3A6D] text-slate-700 dark:text-slate-300">
                              <span className="font-bold text-[#0D47A1] dark:text-[#90CAF9]">
                                {t("teacher.adminRemarksLabel")}
                              </span>{" "}
                              {leave.adminRemarks}
                            </div>
                          )}

                          {leave.status === "pending" && (
                            <div className="text-end pt-1">
                              <button
                                type="button"
                                onClick={() => handleCancelLeave(lid)}
                                className="text-[11px] font-bold text-rose-600 dark:text-rose-400 hover:underline cursor-pointer"
                              >
                                {t("teacher.cancelLeaveBtn")}
                              </button>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Monthly Progress Report Modal */}
      {showReportModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
          <div className="bg-white dark:bg-[#0F1F3D] rounded-2xl max-w-xl w-full border border-[#90CAF9] dark:border-[#1E3A6D] shadow-2xl p-5 sm:p-6 space-y-4 my-8 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-[#90CAF9]/40 dark:border-[#1E3A6D] pb-3">
              <div className="flex items-center gap-2">
                <Award className="w-5 h-5 text-amber-600 dark:text-amber-400" />
                <div>
                  <h3 className="text-base font-bold text-[#0D47A1] dark:text-white">
                    {t("teacher.reportModalTitle")}
                  </h3>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    {t("teacher.reportModalSub")}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setShowReportModal(false)}
                className="text-slate-400 hover:text-slate-600 dark:hover:text-white p-1 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleReportSubmit} className="space-y-3.5">
              <div className="form-group">
                <label className="form-label text-xs">{t("teacher.selectStudentLabel")}</label>
                <select
                  required
                  value={reportForm.studentEmail}
                  onChange={(e) => {
                    const sel = enrollments.find((enr) => enr.studentEmail === e.target.value);
                    if (sel) {
                      setReportForm({
                        ...reportForm,
                        studentEmail: sel.studentEmail,
                        studentId: sel.studentId || "0401",
                        studentName: sel.studentName,
                        courseTitle: sel.courseTitle,
                      });
                    } else {
                      setReportForm({ ...reportForm, studentEmail: e.target.value });
                    }
                  }}
                  className="form-select text-xs"
                >
                  <option value="">{t("teacher.selectStudentOpt")}</option>
                  {enrollments.map((enr) => (
                    <option key={enr.id} value={enr.studentEmail}>
                      {enr.studentName} (ID: {enr.studentId || "—"}) — {enr.courseTitle}
                    </option>
                  ))}
                </select>
              </div>

              {reportForm.studentEmail && (
                <div className="bg-[#E3F2FD]/50 dark:bg-[#13264A] p-2.5 rounded-xl border border-[#90CAF9]/50 dark:border-[#1E3A6D] text-xs flex flex-wrap justify-between items-center gap-2 text-slate-700 dark:text-slate-200">
                  <div>
                    <span className="font-semibold text-slate-500 dark:text-slate-400">
                      {t("admin.colName")}:
                    </span>{" "}
                    {reportForm.studentName}
                  </div>
                  <div>
                    <span className="font-semibold text-slate-500 dark:text-slate-400">
                      {t("admin.colId")}:
                    </span>{" "}
                    <span className="font-mono font-bold text-[#0D47A1] dark:text-[#90CAF9]" dir="ltr">
                      {reportForm.studentId}
                    </span>
                  </div>
                  <div>
                    <span className="font-semibold text-slate-500 dark:text-slate-400">
                      {t("studentsMgmt.colCourse")}:
                    </span>{" "}
                    {reportForm.courseTitle}
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="form-group">
                  <label className="form-label text-xs">{t("teacher.evalMonthLabel")}</label>
                  <input
                    type="text"
                    required
                    value={reportForm.month}
                    onChange={(e) => setReportForm({ ...reportForm, month: e.target.value })}
                    placeholder={t("teacher.evalMonthPlaceholder")}
                    className="form-input text-xs"
                  />
                </div>
                <div className="form-group">
                  <label className="form-label text-xs">{t("teacher.attendanceRateLabel")}</label>
                  <input
                    type="text"
                    dir="ltr"
                    value={reportForm.attendanceRate}
                    onChange={(e) =>
                      setReportForm({ ...reportForm, attendanceRate: e.target.value })
                    }
                    placeholder={t("teacher.attendanceRatePlaceholder")}
                    className="form-input text-xs font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="form-group">
                  <label className="form-label text-xs">{t("teacher.totalClassesLabel")}</label>
                  <input
                    type="number"
                    min="1"
                    value={reportForm.totalClasses}
                    onChange={(e) => {
                      const tot = Number(e.target.value) || 1;
                      const att = Number(reportForm.attendedClasses) || 0;
                      const rate = `${Math.min(100, Math.round((att / tot) * 100))}%`;
                      setReportForm({
                        ...reportForm,
                        totalClasses: e.target.value,
                        attendanceRate: rate,
                      });
                    }}
                    className="form-input text-xs font-mono"
                  />
                </div>
                <div className="form-group">
                  <label className="form-label text-xs">{t("teacher.attendedClassesLabel")}</label>
                  <input
                    type="number"
                    min="0"
                    value={reportForm.attendedClasses}
                    onChange={(e) => {
                      const att = Number(e.target.value) || 0;
                      const tot = Number(reportForm.totalClasses) || 1;
                      const rate = `${Math.min(100, Math.round((att / tot) * 100))}%`;
                      setReportForm({
                        ...reportForm,
                        attendedClasses: e.target.value,
                        attendanceRate: rate,
                      });
                    }}
                    className="form-input text-xs font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="form-group">
                  <label className="form-label text-xs">{t("teacher.tajweedQualityLabel")}</label>
                  <select
                    value={reportForm.tajweedAccuracy}
                    onChange={(e) =>
                      setReportForm({ ...reportForm, tajweedAccuracy: e.target.value })
                    }
                    className="form-select text-xs"
                  >
                    <option value={t("teacher.tajweedExcellent")}>
                      {t("teacher.tajweedExcellent")}
                    </option>
                    <option value={t("teacher.tajweedGood")}>{t("teacher.tajweedGood")}</option>
                    <option value={t("teacher.tajweedImproving")}>
                      {t("teacher.tajweedImproving")}
                    </option>
                    <option value={t("teacher.tajweedNeedsPractice")}>
                      {t("teacher.tajweedNeedsPractice")}
                    </option>
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label text-xs">{t("teacher.overallGradeLabel")}</label>
                  <select
                    value={reportForm.overallGrade}
                    onChange={(e) => setReportForm({ ...reportForm, overallGrade: e.target.value })}
                    className="form-select text-xs"
                  >
                    <option value={t("teacher.gradeMumtaz")}>{t("teacher.gradeMumtaz")}</option>
                    <option value={t("teacher.gradeJayyidJiddan")}>
                      {t("teacher.gradeJayyidJiddan")}
                    </option>
                    <option value={t("teacher.gradeJayyid")}>{t("teacher.gradeJayyid")}</option>
                    <option value={t("teacher.gradeMaqbul")}>{t("teacher.gradeMaqbul")}</option>
                  </select>
                </div>
              </div>

              <div className="form-group">
                <label className="form-label text-xs">{t("teacher.hifzProgressLabel")}</label>
                <input
                  type="text"
                  value={reportForm.hifzRevision}
                  onChange={(e) => setReportForm({ ...reportForm, hifzRevision: e.target.value })}
                  placeholder={t("teacher.hifzProgressPlaceholder")}
                  className="form-input text-xs"
                />
              </div>

              {/* Handoff Position (Current Surah, Hifz Page & Ayah) */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 p-3 rounded-xl bg-[#F4F9FF] dark:bg-[#13264A] border border-[#90CAF9]/60 dark:border-[#244785]">
                <div>
                  <label className="form-label text-[11px]">{t("monthlyReport.currentSurahLabel")}</label>
                  <input
                    type="text"
                    value={reportForm.currentSurah || ""}
                    onChange={(e) => setReportForm({ ...reportForm, currentSurah: e.target.value })}
                    placeholder={t("monthlyReport.surahPlaceholder")}
                    className="form-input text-xs"
                  />
                </div>
                <div>
                  <label className="form-label text-[11px]">{t("monthlyReport.currentHifzPageLabel")}</label>
                  <input
                    type="text"
                    dir="ltr"
                    value={reportForm.currentHifzPage || ""}
                    onChange={(e) => setReportForm({ ...reportForm, currentHifzPage: e.target.value })}
                    placeholder={t("monthlyReport.pageExamplePh")}
                    className="form-input text-xs font-mono"
                  />
                </div>
                <div>
                  <label className="form-label text-[11px]">{t("monthlyReport.currentAyahLabel")}</label>
                  <input
                    type="text"
                    dir="ltr"
                    value={reportForm.currentAyah || ""}
                    onChange={(e) => setReportForm({ ...reportForm, currentAyah: e.target.value })}
                    placeholder={t("monthlyReport.ayahExamplePh")}
                    className="form-input text-xs font-mono"
                  />
                </div>
              </div>

              {/* Detailed Session / Lesson Logs (Date, Topic, Duration, Surah, Hifz Pages & Ayahs) */}
              <div className="space-y-2 p-3 rounded-xl bg-[#F8FBFF] dark:bg-[#0B1730] border border-[#90CAF9]/60 dark:border-[#244785]">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-extrabold text-[#0D47A1] dark:text-[#90CAF9]">
                    {t("monthlyReport.lessonLogsHeading")}
                  </span>
                  <button
                    type="button"
                    onClick={handleAddLessonLogRow}
                    className="inline-flex items-center gap-1 rounded-lg bg-[#E3F2FD] dark:bg-[#162C54] hover:bg-[#0D47A1] text-[#0D47A1] dark:text-[#90CAF9] hover:text-white px-2.5 py-1 text-[11px] font-bold transition cursor-pointer"
                  >
                    <Plus className="w-3 h-3" />
                    <span>{t("monthlyReport.addSessionBtn")}</span>
                  </button>
                </div>

                <div className="space-y-2 max-h-56 overflow-y-auto pe-1">
                  {(reportForm.lessonLogs || []).map((log, idx) => (
                    <div
                      key={idx}
                      className="p-2.5 rounded-xl bg-white dark:bg-[#13264A] border border-slate-200 dark:border-[#1E3A6D] space-y-2"
                    >
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                        <input
                          type="date"
                          value={log.date}
                          onChange={(e) => handleUpdateLessonLog(idx, "date", e.target.value)}
                          className="form-input text-[11px] py-1.5"
                        />
                        <input
                          type="text"
                          value={log.lessonTopic}
                          onChange={(e) => handleUpdateLessonLog(idx, "lessonTopic", e.target.value)}
                          placeholder={t("monthlyReport.topicPlaceholder")}
                          className="form-input text-[11px] py-1.5 sm:col-span-2"
                        />
                        <input
                          type="number"
                          min="0"
                          value={log.durationMinutes}
                          onChange={(e) => handleUpdateLessonLog(idx, "durationMinutes", e.target.value)}
                          placeholder={t("monthlyReport.durationPh")}
                          className="form-input text-[11px] py-1.5 font-mono"
                        />
                      </div>
                      <div className="grid grid-cols-2 sm:grid-cols-6 gap-2 items-center">
                        <input
                          type="text"
                          value={log.surahName}
                          onChange={(e) => handleUpdateLessonLog(idx, "surahName", e.target.value)}
                          placeholder={t("monthlyReport.surahPlaceholder")}
                          className="form-input text-[11px] py-1.5 sm:col-span-2"
                        />
                        <input
                          type="text"
                          dir="ltr"
                          value={log.hifzPageFrom}
                          onChange={(e) => handleUpdateLessonLog(idx, "hifzPageFrom", e.target.value)}
                          placeholder={t("monthlyReport.pageFromPh")}
                          className="form-input text-[11px] py-1.5 font-mono"
                        />
                        <input
                          type="text"
                          dir="ltr"
                          value={log.hifzPageTo}
                          onChange={(e) => handleUpdateLessonLog(idx, "hifzPageTo", e.target.value)}
                          placeholder={t("monthlyReport.pageToPh")}
                          className="form-input text-[11px] py-1.5 font-mono"
                        />
                        <input
                          type="text"
                          dir="ltr"
                          value={log.ayahFrom}
                          onChange={(e) => handleUpdateLessonLog(idx, "ayahFrom", e.target.value)}
                          placeholder={t("monthlyReport.ayahFromPh")}
                          className="form-input text-[11px] py-1.5 font-mono"
                        />
                        <div className="flex items-center gap-1">
                          <input
                            type="text"
                            dir="ltr"
                            value={log.ayahTo}
                            onChange={(e) => handleUpdateLessonLog(idx, "ayahTo", e.target.value)}
                            placeholder={t("monthlyReport.ayahToPh")}
                            className="form-input text-[11px] py-1.5 font-mono flex-1"
                          />
                          {(reportForm.lessonLogs || []).length > 1 && (
                            <button
                              type="button"
                              onClick={() => handleRemoveLessonLogRow(idx)}
                              className="p-1.5 rounded-lg text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/50 cursor-pointer shrink-0"
                              title={t("common.delete")}
                            >
                              <X className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="form-group">
                <label className="form-label text-xs">{t("teacher.teacherRemarksLabel")}</label>
                <textarea
                  rows={3}
                  required
                  value={reportForm.teacherRemarks}
                  onChange={(e) => setReportForm({ ...reportForm, teacherRemarks: e.target.value })}
                  placeholder={t("teacher.teacherRemarksPlaceholder")}
                  className="form-textarea text-xs"
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-2 border-t border-[#90CAF9]/40 dark:border-[#1E3A6D]">
                <button
                  type="button"
                  onClick={() => setShowReportModal(false)}
                  className="btn-outline text-xs py-2 px-3.5"
                >
                  {t("common.cancel")}
                </button>
                <button
                  type="submit"
                  disabled={reportSubmitting}
                  className="btn-primary text-xs py-2 px-5 font-bold"
                >
                  {reportSubmitting ? t("teacher.issuingReport") : t("teacher.issueReportBtn")}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Read-Only Full Student Details Modal */}
      <StudentDetailsModal
        mode={viewingStudent?.mode || "student"}
        student={viewingStudent?.student || null}
        enrollment={viewingStudent?.enrollment || null}
        isOpen={Boolean(viewingStudent)}
        onClose={() => setViewingStudent(null)}
      />
    </div>
  );
}
