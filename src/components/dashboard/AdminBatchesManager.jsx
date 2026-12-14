"use client";

import { useState, useMemo } from "react";
import {
  UserPlus,
  GraduationCap,
  Layers,
  Plus,
  Pencil,
  Trash2,
  X,
  Search,
  Check,
  Clock,
  BookOpen,
  MessageSquare,
  RefreshCw,
  UserCheck,
  ArrowRightLeft,
  ShieldCheck,
  Loader2,
} from "lucide-react";
import { toast } from "react-toastify";
import { resolveApiMessage } from "@/lib/toast-utils";
import { buildApiUrl, buildClientAuthHeaders } from "@/lib/api-client";
import { useLanguage } from "@/context/LanguageContext";
import CountryFlag from "@/components/shared/CountryFlag";

export default function AdminBatchesManager({
  initialTeachers = [],
  initialStudents = [],
  initialAssignments = [],
  initialCourses = [],
}) {
  const { t, formatNumber } = useLanguage();
  const [teachers, setTeachers] = useState(() =>
    (Array.isArray(initialTeachers) ? initialTeachers : []).filter(
      (u) => (u.status || "active") === "active"
    )
  );
  const [students, setStudents] = useState(() =>
    (Array.isArray(initialStudents) ? initialStudents : []).filter(
      (u) => (u.status || "active") === "active"
    )
  );
  const [courses, setCourses] = useState(Array.isArray(initialCourses) ? initialCourses : []);
  const [assignments, setAssignments] = useState(
    Array.isArray(initialAssignments) ? initialAssignments : []
  );
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [busyId, setBusyId] = useState(null);

  // Filter pill: "all" | "batches" | "one_to_one" | "directory"
  const [viewFilter, setViewFilter] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");

  // Quick-add student per batch card: { [batchId]: selectedStudentId }
  const [quickAddStudentMap, setQuickAddStudentMap] = useState({});

  // Batch Create / Edit Modal
  const [batchModalOpen, setBatchModalOpen] = useState(false);
  const [editingBatch, setEditingBatch] = useState(null);
  const [batchForm, setBatchForm] = useState({
    name: "",
    courseTitle: "",
    schedule: "",
    teacherId: "",
    studentIds: [],
  });
  const [batchStudentSearch, setBatchStudentSearch] = useState("");

  // 1-to-1 Create / Edit Modal
  const [pairModalOpen, setPairModalOpen] = useState(false);
  const [editingPair, setEditingPair] = useState(null);
  const [pairForm, setPairForm] = useState({
    teacherId: "",
    studentId: "",
    courseTitle: "",
    schedule: "",
  });

  const loadAllData = async () => {
    setLoading(true);
    try {
      const headers = buildClientAuthHeaders();
      const [tRes, sRes, aRes, cRes] = await Promise.all([
        fetch(buildApiUrl("/api/users/users?role=teacher"), { headers }),
        fetch(buildApiUrl("/api/users/users?role=student"), { headers }),
        fetch(buildApiUrl("/api/teacher-student-assignments"), { headers }),
        fetch(buildApiUrl("/api/courses")).catch(() => null),
      ]);

      const tData = tRes.ok ? await tRes.json().catch(() => []) : [];
      const sData = sRes.ok ? await sRes.json().catch(() => []) : [];
      const aData = aRes.ok ? await aRes.json().catch(() => ({})) : {};
      const cData = cRes && cRes.ok ? await cRes.json().catch(() => ({})) : {};

      const activeTeachers = (Array.isArray(tData) ? tData : []).filter(
        (u) => (u.status || "active") === "active"
      );
      const activeStudents = (Array.isArray(sData) ? sData : []).filter(
        (u) => (u.status || "active") === "active"
      );

      setTeachers(activeTeachers);
      setStudents(activeStudents);
      setAssignments(Array.isArray(aData.assignments) ? aData.assignments : []);

      const courseList = Array.isArray(cData)
        ? cData
        : Array.isArray(cData.courses)
          ? cData.courses
          : Array.isArray(cData.data)
            ? cData.data
            : [];
      setCourses(courseList);
    } catch (err) {
      console.error("Failed to load batch management data:", err);
      toast.error(t("batches.errLoadData"));
    } finally {
      setLoading(false);
    }
  };

  const batches = useMemo(
    () => assignments.filter((a) => a.type === "batch"),
    [assignments]
  );

  const oneToOnePairs = useMemo(
    () => assignments.filter((a) => a.type === "one_to_one"),
    [assignments]
  );

  const qLower = searchQuery.trim().toLowerCase();

  const filteredBatches = useMemo(() => {
    if (!qLower) return batches;
    return batches.filter((b) => {
      const matchMain =
        (b.name || "").toLowerCase().includes(qLower) ||
        (b.courseTitle || "").toLowerCase().includes(qLower) ||
        (b.teacherName || "").toLowerCase().includes(qLower) ||
        (b.schedule || "").toLowerCase().includes(qLower);
      const matchStudent = (b.students || []).some(
        (s) =>
          (s.name || "").toLowerCase().includes(qLower) ||
          (s.studentId || "").toLowerCase().includes(qLower)
      );
      return matchMain || matchStudent;
    });
  }, [batches, qLower]);

  const filteredPairs = useMemo(() => {
    if (!qLower) return oneToOnePairs;
    return oneToOnePairs.filter((p) => {
      const student = p.students?.[0];
      return (
        (p.teacherName || "").toLowerCase().includes(qLower) ||
        (p.courseTitle || "").toLowerCase().includes(qLower) ||
        (student?.name || "").toLowerCase().includes(qLower) ||
        (student?.studentId || "").toLowerCase().includes(qLower)
      );
    });
  }, [oneToOnePairs, qLower]);

  const filteredModalStudents = useMemo(() => {
    const sq = batchStudentSearch.trim().toLowerCase();
    if (!sq) return students;
    return students.filter(
      (s) =>
        (s.name || "").toLowerCase().includes(sq) ||
        (s.email || "").toLowerCase().includes(sq) ||
        (s.studentId || "").toLowerCase().includes(sq)
    );
  }, [students, batchStudentSearch]);

  const teacherLoadMap = useMemo(() => {
    const map = {};
    for (const a of assignments) {
      const tid = String(a.teacherId || "");
      if (!tid) continue;
      if (!map[tid]) map[tid] = { batches: 0, oneToOne: 0 };
      if (a.type === "batch") map[tid].batches += 1;
      if (a.type === "one_to_one") map[tid].oneToOne += 1;
    }
    return map;
  }, [assignments]);

  const studentAssignedMap = useMemo(() => {
    const map = {};
    for (const a of assignments) {
      for (const sid of a.studentIds || []) {
        const key = String(sid);
        if (!map[key]) map[key] = [];
        map[key].push(
          a.type === "batch" ? a.name : `${t("studentModal.oneToOneBadge")} (${a.teacherName})`
        );
      }
    }
    return map;
  }, [assignments, t]);

  // ================= BATCH HANDLERS =================
  const openCreateBatchModal = (prefillTeacherId = "") => {
    setEditingBatch(null);
    setBatchForm({
      name: "",
      courseTitle: "",
      schedule: "",
      teacherId: prefillTeacherId,
      studentIds: [],
    });
    setBatchStudentSearch("");
    setBatchModalOpen(true);
  };

  const openEditBatchModal = (batch) => {
    setEditingBatch(batch);
    setBatchForm({
      name: batch.name || "",
      courseTitle: batch.courseTitle || "",
      schedule: batch.schedule || "",
      teacherId: batch.teacherId || "",
      studentIds: Array.isArray(batch.studentIds) ? [...batch.studentIds] : [],
    });
    setBatchStudentSearch("");
    setBatchModalOpen(true);
  };

  const toggleStudentInBatchForm = (studentId) => {
    const sid = String(studentId);
    setBatchForm((prev) => ({
      ...prev,
      studentIds: prev.studentIds.includes(sid)
        ? prev.studentIds.filter((id) => id !== sid)
        : [...prev.studentIds, sid],
    }));
  };

  const handleSaveBatch = async (e) => {
    e.preventDefault();
    if (!batchForm.name.trim()) {
      toast.error(t("batches.errBatchNameReq"));
      return;
    }
    if (!batchForm.teacherId) {
      toast.error(t("batches.errTeacherReq"));
      return;
    }

    setSaving(true);
    try {
      const isEdit = Boolean(editingBatch);
      const url = isEdit
        ? `/api/teacher-student-assignments/${encodeURIComponent(editingBatch._id || editingBatch.id)}`
        : "/api/teacher-student-assignments";

      const res = await fetch(buildApiUrl(url), {
        method: isEdit ? "PATCH" : "POST",
        headers: buildClientAuthHeaders(),
        body: JSON.stringify({
          type: "batch",
          name: batchForm.name.trim(),
          courseTitle: batchForm.courseTitle.trim(),
          schedule: batchForm.schedule.trim(),
          teacherId: batchForm.teacherId,
          studentIds: batchForm.studentIds,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.success) {
        toast.success(t("batches.batchSavedToast"));
        setBatchModalOpen(false);
        setEditingBatch(null);
        loadAllData();
      } else {
        toast.error(resolveApiMessage(data.message, t("batches.errBatchSave"), t));
      }
    } catch (err) {
      console.error("Save batch error:", err);
      toast.error(t("toasts.networkError"));
    } finally {
      setSaving(false);
    }
  };

  const handleQuickAddStudentToBatch = async (batch) => {
    const batchId = batch._id || batch.id;
    const studentId = quickAddStudentMap[batchId];
    if (!studentId) {
      toast.error(t("batches.errSelectStudentAdd"));
      return;
    }

    setBusyId(batchId);
    try {
      const res = await fetch(buildApiUrl(`/api/teacher-student-assignments/${encodeURIComponent(batchId)}`), {
        method: "PATCH",
        headers: buildClientAuthHeaders(),
        body: JSON.stringify({ addStudentId: studentId }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.success) {
        toast.success(t("batches.studentAddedToast"));
        setQuickAddStudentMap((prev) => ({ ...prev, [batchId]: "" }));
        loadAllData();
      } else {
        toast.error(resolveApiMessage(data.message, t("batches.errStudentAdd"), t));
      }
    } catch (err) {
      console.error("Quick add student error:", err);
      toast.error(t("toasts.networkError"));
    } finally {
      setBusyId(null);
    }
  };

  const handleRemoveStudentFromBatch = async (batch, studentId, studentName) => {
    if (
      !confirm(
        t("batches.confirmRemoveStudent", { student: studentName, batch: batch.name })
      )
    ) {
      return;
    }

    const batchId = batch._id || batch.id;
    setBusyId(batchId);
    try {
      const res = await fetch(buildApiUrl(`/api/teacher-student-assignments/${encodeURIComponent(batchId)}`), {
        method: "PATCH",
        headers: buildClientAuthHeaders(),
        body: JSON.stringify({ removeStudentId: studentId }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.success) {
        toast.info(t("batches.studentRemovedToast"));
        loadAllData();
      } else {
        toast.error(resolveApiMessage(data.message, t("batches.errStudentRemove"), t));
      }
    } catch (err) {
      console.error("Remove student from batch error:", err);
      toast.error(t("toasts.networkError"));
    } finally {
      setBusyId(null);
    }
  };

  // ================= 1-TO-1 PAIRING HANDLERS =================
  const openCreatePairModal = (prefillTeacherId = "", prefillStudentId = "") => {
    setEditingPair(null);
    setPairForm({
      teacherId: prefillTeacherId,
      studentId: prefillStudentId,
      courseTitle: "",
      schedule: "",
    });
    setPairModalOpen(true);
  };

  const openEditPairModal = (pair) => {
    setEditingPair(pair);
    setPairForm({
      teacherId: pair.teacherId || "",
      studentId: pair.studentIds?.[0] || "",
      courseTitle: pair.courseTitle || "",
      schedule: pair.schedule || "",
    });
    setPairModalOpen(true);
  };

  const handleSavePair = async (e) => {
    e.preventDefault();
    if (!pairForm.teacherId || !pairForm.studentId) {
      toast.error(t("batches.errTeacherStudentReq"));
      return;
    }

    setSaving(true);
    try {
      const isEdit = Boolean(editingPair);
      const url = isEdit
        ? `/api/teacher-student-assignments/${encodeURIComponent(editingPair._id || editingPair.id)}`
        : "/api/teacher-student-assignments";

      const res = await fetch(buildApiUrl(url), {
        method: isEdit ? "PATCH" : "POST",
        headers: buildClientAuthHeaders(),
        body: JSON.stringify({
          type: "one_to_one",
          teacherId: pairForm.teacherId,
          studentId: pairForm.studentId,
          courseTitle: pairForm.courseTitle.trim(),
          schedule: pairForm.schedule.trim(),
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.success) {
        toast.success(t("batches.pairSavedToast"));
        setPairModalOpen(false);
        setEditingPair(null);
        loadAllData();
      } else {
        toast.error(resolveApiMessage(data.message, t("batches.errPairSave"), t));
      }
    } catch (err) {
      console.error("Save 1-to-1 pair error:", err);
      toast.error(t("toasts.networkError"));
    } finally {
      setSaving(false);
    }
  };

  // ================= DELETE ASSIGNMENT =================
  const handleDeleteAssignment = async (item) => {
    const confirmMsg =
      item.type === "batch"
        ? t("batches.confirmDeleteBatch", { name: item.name || "" })
        : t("batches.confirmDeletePair", {
            teacher: item.teacherName || "",
            student: item.students?.[0]?.name || t("common.student"),
          });

    if (!confirm(confirmMsg)) {
      return;
    }

    const id = item._id || item.id;
    setBusyId(id);
    try {
      const res = await fetch(buildApiUrl(`/api/teacher-student-assignments/${encodeURIComponent(id)}`), {
        method: "DELETE",
        headers: buildClientAuthHeaders(),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.success) {
        toast.info(t("toasts.deletedSuccess"));
        loadAllData();
      } else {
        toast.error(resolveApiMessage(data.message, t("batches.errDelete"), t));
      }
    } catch (err) {
      console.error("Delete assignment error:", err);
      toast.error(t("toasts.networkError"));
    } finally {
      setBusyId(null);
    }
  };

  if (loading) {
    return (
      <div className="bg-white dark:bg-[#0F1F3D] rounded-2xl border border-[#90CAF9]/60 dark:border-[#1E3A6D] p-12 text-center space-y-2.5">
        <RefreshCw className="w-6 h-6 text-[#2196F3] animate-spin mx-auto" />
        <p className="text-xs font-bold text-slate-500 dark:text-slate-400">
          {t("batches.loadingData")}
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Summary & Action Toolbar */}
      <div className="bg-white dark:bg-[#0F1F3D] rounded-2xl border border-[#90CAF9]/60 dark:border-[#1E3A6D] p-4 sm:p-5 shadow-2xs space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 text-[11px] font-bold text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 px-2.5 py-0.5 rounded-full">
              <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
              <span>{t("batches.autoChatBanner")}</span>
            </div>
            <h2 className="text-base sm:text-lg font-extrabold text-[#072B66] dark:text-white">
              {t("batches.heading")}
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => openCreateBatchModal("")}
              className="btn-primary py-2 px-3.5 text-xs flex items-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>{t("batches.newBatchBtn")}</span>
            </button>
            <button
              type="button"
              onClick={() => openCreatePairModal("", "")}
              className="btn-accent py-2 px-3.5 text-xs flex items-center gap-1.5 cursor-pointer"
            >
              <ArrowRightLeft className="w-4 h-4" />
              <span>{t("batches.newPairBtn")}</span>
            </button>
            <button
              type="button"
              onClick={loadAllData}
              className="p-2 rounded-xl border border-[#90CAF9]/70 dark:border-[#244785] text-[#0D47A1] dark:text-[#90CAF9] hover:bg-[#E3F2FD] dark:hover:bg-[#13264A] transition cursor-pointer"
              title={t("common.refresh")}
            >
              <RefreshCw className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Mini Metrics */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="rounded-xl bg-[#F8FBFF] dark:bg-[#13264A] border border-[#90CAF9]/50 dark:border-[#1E3A6D] p-3">
            <p className="text-[11px] text-slate-500 dark:text-slate-400 font-bold">
              {t("batches.metricBatches")}
            </p>
            <p className="text-xl font-black text-[#0D47A1] dark:text-[#90CAF9] mt-0.5">
              {formatNumber(batches.length)}
            </p>
          </div>
          <div className="rounded-xl bg-[#F8FBFF] dark:bg-[#13264A] border border-[#90CAF9]/50 dark:border-[#1E3A6D] p-3">
            <p className="text-[11px] text-slate-500 dark:text-slate-400 font-bold">
              {t("batches.metricPairs")}
            </p>
            <p className="text-xl font-black text-[#2196F3] dark:text-[#64B5F6] mt-0.5">
              {formatNumber(oneToOnePairs.length)}
            </p>
          </div>
          <div className="rounded-xl bg-[#F8FBFF] dark:bg-[#13264A] border border-[#90CAF9]/50 dark:border-[#1E3A6D] p-3">
            <p className="text-[11px] text-slate-500 dark:text-slate-400 font-bold">
              {t("batches.metricTeachers")}
            </p>
            <p className="text-xl font-black text-emerald-700 dark:text-emerald-400 mt-0.5">
              {formatNumber(teachers.length)}
            </p>
          </div>
          <div className="rounded-xl bg-[#F8FBFF] dark:bg-[#13264A] border border-[#90CAF9]/50 dark:border-[#1E3A6D] p-3">
            <p className="text-[11px] text-slate-500 dark:text-slate-400 font-bold">
              {t("batches.metricStudents")}
            </p>
            <p className="text-xl font-black text-indigo-700 dark:text-indigo-400 mt-0.5">
              {formatNumber(students.length)}
            </p>
          </div>
        </div>

        {/* Search & View Filter Pills */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
          <div className="relative flex-1 max-w-md">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={t("batches.searchPlaceholder")}
              className="w-full ps-9 pe-3 py-2 border border-[#90CAF9]/60 dark:border-[#244785] rounded-xl bg-[#E3F2FD]/20 dark:bg-[#13264A] text-xs text-slate-800 dark:text-white focus:outline-hidden focus:border-[#2196F3]"
            />
            <Search className="w-4 h-4 text-slate-400 absolute start-3 top-2.5" />
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
            {[
              { id: "all", label: t("batches.filterAll") },
              { id: "batches", label: t("batches.filterBatches", { count: formatNumber(batches.length) }) },
              { id: "one_to_one", label: t("batches.filterOneToOne", { count: formatNumber(oneToOnePairs.length) }) },
              { id: "directory", label: t("batches.filterDirectory") },
            ].map((pill) => (
              <button
                key={pill.id}
                type="button"
                onClick={() => setViewFilter(pill.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap transition cursor-pointer ${
                  viewFilter === pill.id
                    ? "bg-[#0D47A1] text-white"
                    : "bg-[#E3F2FD] dark:bg-[#13264A] text-[#0D47A1] dark:text-[#90CAF9] hover:bg-[#90CAF9]/40 dark:hover:bg-[#162C54]"
                }`}
              >
                {pill.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* ================= SECTION A: BATCH / GROUP GENERATOR ================= */}
      {(viewFilter === "all" || viewFilter === "batches") && (
        <div className="space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-sm sm:text-base font-extrabold text-[#072B66] dark:text-white flex items-center gap-2">
              <Layers className="w-4 h-4 text-[#2196F3]" />
              <span>{t("batches.batchesHeading", { count: formatNumber(filteredBatches.length) })}</span>
            </h3>
            <button
              type="button"
              onClick={() => openCreateBatchModal("")}
              className="text-xs font-bold text-[#2196F3] dark:text-[#64B5F6] hover:text-[#0D47A1] dark:hover:text-[#90CAF9] inline-flex items-center gap-1 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>{t("batches.addBatchLink")}</span>
            </button>
          </div>

          {filteredBatches.length === 0 ? (
            <div className="bg-white dark:bg-[#0F1F3D] rounded-2xl border border-dashed border-[#90CAF9] dark:border-[#244785] p-8 text-center space-y-2.5">
              <Layers className="w-8 h-8 text-[#90CAF9] mx-auto" />
              <p className="text-xs font-bold text-slate-600 dark:text-slate-300">
                {t("batches.noBatches")}
              </p>
              <button
                type="button"
                onClick={() => openCreateBatchModal("")}
                className="btn-primary py-1.5 px-4 text-xs inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>{t("batches.createFirstBatch")}</span>
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {filteredBatches.map((batch) => {
                const bId = batch._id || batch.id;
                const assignedIds = new Set(batch.studentIds || []);
                const availableToAdd = students.filter(
                  (s) => !assignedIds.has(String(s._id || s.id))
                );
                const isBusy = busyId === bId;

                return (
                  <div
                    key={bId}
                    className="bg-white dark:bg-[#0F1F3D] rounded-2xl border border-[#90CAF9]/70 dark:border-[#1E3A6D] p-4 sm:p-5 shadow-2xs space-y-4 flex flex-col justify-between"
                  >
                    <div className="space-y-3">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="text-[10px] font-bold bg-[#E3F2FD] dark:bg-[#13264A] text-[#0D47A1] dark:text-[#90CAF9] px-2 py-0.5 rounded-full border border-[#90CAF9]/60 dark:border-[#244785]">
                              {t("batches.batchTag")}
                            </span>
                            <span className="inline-flex items-center gap-1 text-[10px] font-bold bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 px-2 py-0.5 rounded-full border border-emerald-200 dark:border-emerald-800">
                              <MessageSquare className="w-2.5 h-2.5" />
                              <span>{t("batches.chatActiveTag")}</span>
                            </span>
                          </div>
                          <h4 className="text-sm sm:text-base font-extrabold text-[#072B66] dark:text-white mt-1.5 break-words">
                            {batch.name}
                          </h4>
                          {batch.courseTitle && (
                            <p className="text-xs text-slate-600 dark:text-slate-300 flex items-center gap-1 mt-0.5">
                              <BookOpen className="w-3.5 h-3.5 text-[#2196F3] shrink-0" />
                              <span className="truncate">{batch.courseTitle}</span>
                            </p>
                          )}
                          {batch.schedule && (
                            <p className="text-[11px] text-slate-500 dark:text-slate-400 flex items-center gap-1 mt-0.5">
                              <Clock className="w-3 h-3 text-slate-400 shrink-0" />
                              <span>{batch.schedule}</span>
                            </p>
                          )}
                        </div>

                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => openEditBatchModal(batch)}
                            className="p-1.5 rounded-lg text-[#0D47A1] dark:text-[#90CAF9] hover:bg-[#E3F2FD] dark:hover:bg-[#13264A] transition cursor-pointer"
                            title={t("batches.editBatchTitle")}
                          >
                            <Pencil className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => handleDeleteAssignment(batch)}
                            className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 transition cursor-pointer"
                            title={t("batches.deleteBatchTitle")}
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>

                      {/* Assigned Teacher */}
                      <div className="rounded-xl bg-[#F8FBFF] dark:bg-[#13264A] border border-[#90CAF9]/45 dark:border-[#1E3A6D] px-3 py-2 flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2 min-w-0">
                          <div className="w-7 h-7 rounded-full bg-[#0D47A1] text-white text-xs font-bold flex items-center justify-center shrink-0">
                            {(batch.teacherName || "T").charAt(0).toUpperCase()}
                          </div>
                          <div className="min-w-0">
                            <p className="text-[10px] text-slate-400 font-bold">
                              {t("batches.assignedTeacherLabel")}
                            </p>
                            <p className="text-xs font-extrabold text-[#072B66] dark:text-white truncate">
                              {batch.teacherName}
                            </p>
                          </div>
                        </div>
                        <span className="text-[10px] font-bold text-[#0D47A1] dark:text-[#90CAF9] bg-white dark:bg-[#0B1730] px-2 py-0.5 rounded-md border border-[#90CAF9]/50 dark:border-[#244785] shrink-0">
                          {t("batches.studentsCountBadge", {
                            count: formatNumber((batch.students || []).length),
                          })}
                        </span>
                      </div>

                      {/* Assigned Students Chips */}
                      <div className="space-y-1.5">
                        <p className="text-[11px] font-bold text-slate-500 dark:text-slate-400">
                          {t("batches.enrolledStudentsLabel")}
                        </p>
                        {(batch.students || []).length > 0 ? (
                          <div className="flex flex-wrap gap-1.5">
                            {batch.students.map((st) => {
                              const sid = st._id || st.id;
                              return (
                                <span
                                  key={sid}
                                  className="inline-flex items-center gap-1.5 bg-[#E3F2FD]/70 dark:bg-[#13264A] border border-[#90CAF9]/60 dark:border-[#244785] text-[#072B66] dark:text-white text-[11px] font-bold ps-2.5 pe-1.5 py-1 rounded-full"
                                >
                                  <CountryFlag
                                    country={st.country}
                                    countryCode={st.countryCode}
                                    nationality={st.nationality}
                                    phone={st.phone}
                                    size="xs"
                                  />
                                  <span>{st.name}</span>
                                  {st.studentId && (
                                    <span className="font-mono text-[10px] text-[#0D47A1]/80 dark:text-[#90CAF9]">
                                      ({st.studentId})
                                    </span>
                                  )}
                                  <button
                                    type="button"
                                    disabled={isBusy}
                                    onClick={() => handleRemoveStudentFromBatch(batch, sid, st.name)}
                                    className="w-4 h-4 rounded-full hover:bg-red-100 dark:hover:bg-red-950/60 text-slate-500 dark:text-slate-400 hover:text-red-600 dark:hover:text-red-400 flex items-center justify-center transition cursor-pointer"
                                    title={t("batches.removeFromBatchTitle")}
                                  >
                                    <X className="w-3 h-3" />
                                  </button>
                                </span>
                              );
                            })}
                          </div>
                        ) : (
                          <p className="text-[11px] text-slate-400 italic">
                            {t("batches.noStudentsInBatch")}
                          </p>
                        )}
                      </div>
                    </div>

                    {/* Quick Add Student Footer */}
                    <div className="pt-3 border-t border-slate-100 dark:border-[#1E3A6D] flex items-center gap-2">
                      <select
                        value={quickAddStudentMap[bId] || ""}
                        onChange={(e) =>
                          setQuickAddStudentMap((prev) => ({ ...prev, [bId]: e.target.value }))
                        }
                        className="flex-1 min-w-0 text-xs border border-[#90CAF9]/60 dark:border-[#244785] rounded-xl px-2.5 py-1.5 bg-[#F8FBFF] dark:bg-[#13264A] text-slate-800 dark:text-white focus:outline-hidden focus:border-[#2196F3]"
                      >
                        <option value="">{t("batches.quickAddPlaceholder")}</option>
                        {availableToAdd.map((st) => {
                          const sid = String(st._id || st.id);
                          return (
                            <option key={sid} value={sid}>
                              {st.name} {st.studentId ? `(${st.studentId})` : ""}
                            </option>
                          );
                        })}
                      </select>
                      <button
                        type="button"
                        disabled={isBusy || !quickAddStudentMap[bId]}
                        onClick={() => handleQuickAddStudentToBatch(batch)}
                        className="px-3 py-1.5 rounded-xl bg-[#0D47A1] hover:bg-[#072B66] disabled:opacity-50 text-white text-xs font-bold inline-flex items-center gap-1 shrink-0 transition cursor-pointer"
                      >
                        {isBusy ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        ) : (
                          <UserPlus className="w-3.5 h-3.5" />
                        )}
                        <span>{t("batches.addBtn")}</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* ================= SECTION B: 1-TO-1 PAIRING ================= */}
      {(viewFilter === "all" || viewFilter === "one_to_one") && (
        <div className="space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-sm sm:text-base font-extrabold text-[#072B66] dark:text-white flex items-center gap-2">
              <ArrowRightLeft className="w-4 h-4 text-[#2196F3]" />
              <span>{t("batches.pairsHeading", { count: formatNumber(filteredPairs.length) })}</span>
            </h3>
            <button
              type="button"
              onClick={() => openCreatePairModal("", "")}
              className="text-xs font-bold text-[#2196F3] dark:text-[#64B5F6] hover:text-[#0D47A1] dark:hover:text-[#90CAF9] inline-flex items-center gap-1 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>{t("batches.addPairLink")}</span>
            </button>
          </div>

          {filteredPairs.length === 0 ? (
            <div className="bg-white dark:bg-[#0F1F3D] rounded-2xl border border-dashed border-[#90CAF9] dark:border-[#244785] p-8 text-center space-y-2.5">
              <ArrowRightLeft className="w-8 h-8 text-[#90CAF9] mx-auto" />
              <p className="text-xs font-bold text-slate-600 dark:text-slate-300">
                {t("batches.noPairs")}
              </p>
              <button
                type="button"
                onClick={() => openCreatePairModal("", "")}
                className="btn-accent py-1.5 px-4 text-xs inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>{t("batches.createFirstPair")}</span>
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
              {filteredPairs.map((pair) => {
                const pId = pair._id || pair.id;
                const studentObj = pair.students?.[0] || null;
                const isBusy = busyId === pId;

                return (
                  <div
                    key={pId}
                    className="bg-white dark:bg-[#0F1F3D] rounded-2xl border border-[#90CAF9]/70 dark:border-[#1E3A6D] p-4 shadow-2xs space-y-3"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1 text-[10px] font-bold bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 px-2 py-0.5 rounded-full border border-indigo-200 dark:border-indigo-800">
                        <ArrowRightLeft className="w-2.5 h-2.5" />
                        <span>{t("batches.oneToOneTag")}</span>
                      </span>
                      <div className="flex items-center gap-1">
                        <span className="inline-flex items-center gap-1 text-[10px] font-bold bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 px-2 py-0.5 rounded-full border border-emerald-200 dark:border-emerald-800">
                          <MessageSquare className="w-2.5 h-2.5" />
                          <span>{t("batches.chatOnTag")}</span>
                        </span>
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => openEditPairModal(pair)}
                          className="p-1 text-[#0D47A1] dark:text-[#90CAF9] hover:bg-[#E3F2FD] dark:hover:bg-[#13264A] rounded-lg transition cursor-pointer"
                          title={t("common.edit")}
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => handleDeleteAssignment(pair)}
                          className="p-1 text-slate-400 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 rounded-lg transition cursor-pointer"
                          title={t("batches.deletePairTitle")}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <div className="rounded-xl bg-[#F8FBFF] dark:bg-[#13264A] border border-[#90CAF9]/45 dark:border-[#1E3A6D] px-3 py-2">
                        <p className="text-[10px] font-bold text-slate-400">
                          {t("batches.teacherLabel")}
                        </p>
                        <p className="text-xs font-extrabold text-[#072B66] dark:text-white truncate">
                          {pair.teacherName}
                        </p>
                        {pair.teacherEmail && (
                          <p className="text-[10px] text-slate-500 dark:text-slate-400 truncate" dir="ltr">
                            {pair.teacherEmail}
                          </p>
                        )}
                      </div>

                      <div className="rounded-xl bg-[#E3F2FD]/45 dark:bg-[#162C54] border border-[#90CAF9]/50 dark:border-[#244785] px-3 py-2">
                        <p className="text-[10px] font-bold text-slate-500 dark:text-slate-400">
                          {t("batches.studentLabel")}
                        </p>
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-1.5 min-w-0">
                            <CountryFlag
                              country={studentObj?.country}
                              countryCode={studentObj?.countryCode}
                              nationality={studentObj?.nationality}
                              phone={studentObj?.phone}
                              size="xs"
                            />
                            <p className="text-xs font-extrabold text-[#0D47A1] dark:text-white truncate">
                              {studentObj?.name || t("common.student")}
                            </p>
                          </div>
                          {studentObj?.studentId && (
                            <span className="font-mono text-[10px] font-bold bg-white dark:bg-[#0B1730] text-[#0D47A1] dark:text-[#90CAF9] px-1.5 py-0.5 rounded border border-[#90CAF9]/50 dark:border-[#244785] shrink-0">
                              {studentObj.studentId}
                            </span>
                          )}
                        </div>
                        {studentObj?.email && (
                          <p className="text-[10px] text-slate-500 dark:text-slate-400 truncate" dir="ltr">
                            {studentObj.email}
                          </p>
                        )}
                      </div>
                    </div>

                    {(pair.courseTitle || pair.schedule) && (
                      <div className="pt-2 border-t border-slate-100 dark:border-[#1E3A6D] text-[11px] text-slate-600 dark:text-slate-300 space-y-1">
                        {pair.courseTitle && (
                          <p className="flex items-center gap-1.5 truncate">
                            <BookOpen className="w-3 h-3 text-[#2196F3] shrink-0" />
                            <span className="truncate">{pair.courseTitle}</span>
                          </p>
                        )}
                        {pair.schedule && (
                          <p className="flex items-center gap-1.5 truncate">
                            <Clock className="w-3 h-3 text-slate-400 shrink-0" />
                            <span className="truncate">{pair.schedule}</span>
                          </p>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* ================= SECTION C: AVAILABLE TEACHERS & ACTIVE STUDENTS DIRECTORY ================= */}
      {(viewFilter === "all" || viewFilter === "directory") && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {/* Teachers List */}
          <div className="bg-white dark:bg-[#0F1F3D] rounded-2xl border border-[#90CAF9]/60 dark:border-[#1E3A6D] p-4 sm:p-5 shadow-2xs space-y-3">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-[#1E3A6D] pb-2.5">
              <h3 className="text-sm font-extrabold text-[#072B66] dark:text-white flex items-center gap-2">
                <UserCheck className="w-4 h-4 text-[#2196F3]" />
                <span>
                  {t("batches.availableTeachersHeading", {
                    count: formatNumber(teachers.length),
                  })}
                </span>
              </h3>
            </div>
            {teachers.length === 0 ? (
              <p className="text-xs text-slate-400 py-6 text-center">
                {t("batches.noActiveTeachers")}
              </p>
            ) : (
              <div className="space-y-2 max-h-80 overflow-y-auto pe-1">
                {teachers.map((teacher) => {
                  const tid = String(teacher._id || teacher.id);
                  const load = teacherLoadMap[tid] || { batches: 0, oneToOne: 0 };
                  return (
                    <div
                      key={tid}
                      className="rounded-xl bg-[#F8FBFF] dark:bg-[#13264A] border border-[#90CAF9]/45 dark:border-[#1E3A6D] px-3 py-2.5 flex items-center justify-between gap-2"
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <CountryFlag
                            country={teacher.country}
                            countryCode={teacher.countryCode}
                            nationality={teacher.nationality}
                            phone={teacher.phone}
                            size="xs"
                          />
                          <p className="text-xs font-extrabold text-[#072B66] dark:text-white truncate">
                            {teacher.name}
                          </p>
                        </div>
                        <p className="text-[10px] text-slate-500 dark:text-slate-400 truncate" dir="ltr">
                          {teacher.email}
                        </p>
                        <div className="flex items-center gap-2 mt-1">
                          <span className="text-[10px] font-bold text-[#0D47A1] dark:text-[#90CAF9] bg-[#E3F2FD] dark:bg-[#0B1730] px-1.5 py-0.5 rounded">
                            {t("batches.batchCountLabel", { count: formatNumber(load.batches) })}
                          </span>
                          <span className="text-[10px] font-bold text-indigo-700 dark:text-indigo-300 bg-indigo-50 dark:bg-indigo-950/60 px-1.5 py-0.5 rounded">
                            {t("batches.pairCountLabel", { count: formatNumber(load.oneToOne) })}
                          </span>
                        </div>
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => openCreateBatchModal(tid)}
                          className="px-2 py-1 rounded-lg bg-[#E3F2FD] dark:bg-[#0B1730] hover:bg-[#0D47A1] text-[#0D47A1] dark:text-[#90CAF9] hover:text-white text-[10px] font-bold transition cursor-pointer"
                        >
                          {t("batches.plusBatchBtn")}
                        </button>
                        <button
                          type="button"
                          onClick={() => openCreatePairModal(tid, "")}
                          className="px-2 py-1 rounded-lg bg-indigo-50 dark:bg-indigo-950/60 hover:bg-indigo-600 text-indigo-700 dark:text-indigo-300 hover:text-white text-[10px] font-bold transition cursor-pointer"
                        >
                          {t("batches.plusPairBtn")}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Active Students List */}
          <div className="bg-white dark:bg-[#0F1F3D] rounded-2xl border border-[#90CAF9]/60 dark:border-[#1E3A6D] p-4 sm:p-5 shadow-2xs space-y-3">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-[#1E3A6D] pb-2.5">
              <h3 className="text-sm font-extrabold text-[#072B66] dark:text-white flex items-center gap-2">
                <GraduationCap className="w-4 h-4 text-[#2196F3]" />
                <span>
                  {t("batches.activeStudentsHeading", {
                    count: formatNumber(students.length),
                  })}
                </span>
              </h3>
            </div>
            {students.length === 0 ? (
              <p className="text-xs text-slate-400 py-6 text-center">
                {t("batches.noActiveStudents")}
              </p>
            ) : (
              <div className="space-y-2 max-h-80 overflow-y-auto pe-1">
                {students.map((s) => {
                  const sid = String(s._id || s.id);
                  const assignedLabels = studentAssignedMap[sid] || [];
                  return (
                    <div
                      key={sid}
                      className="rounded-xl bg-[#F8FBFF] dark:bg-[#13264A] border border-[#90CAF9]/45 dark:border-[#1E3A6D] px-3 py-2.5 flex items-center justify-between gap-2"
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <CountryFlag
                            country={s.country}
                            countryCode={s.countryCode}
                            nationality={s.nationality}
                            phone={s.phone}
                            size="xs"
                          />
                          <p className="text-xs font-extrabold text-[#072B66] dark:text-white truncate">
                            {s.name}
                          </p>
                          {s.studentId && (
                            <span className="font-mono text-[10px] font-bold bg-[#E3F2FD] dark:bg-[#0B1730] text-[#0D47A1] dark:text-[#90CAF9] px-1.5 py-0.5 rounded shrink-0">
                              {s.studentId}
                            </span>
                          )}
                        </div>
                        <p className="text-[10px] text-slate-500 dark:text-slate-400 truncate" dir="ltr">
                          {s.email}
                        </p>
                        {assignedLabels.length > 0 ? (
                          <p className="text-[10px] text-emerald-700 dark:text-emerald-400 font-bold truncate mt-0.5">
                            {t("batches.assignedPrefix")} {assignedLabels.join(", ")}
                          </p>
                        ) : (
                          <p className="text-[10px] text-amber-600 dark:text-amber-400 font-semibold mt-0.5">
                            {t("batches.unassignedLabel")}
                          </p>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() => openCreatePairModal("", sid)}
                        className="px-2.5 py-1 rounded-lg bg-[#E3F2FD] dark:bg-[#0B1730] hover:bg-[#0D47A1] text-[#0D47A1] dark:text-[#90CAF9] hover:text-white text-[10px] font-bold transition shrink-0 cursor-pointer"
                      >
                        {t("batches.assignPairBtn")}
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}

      {/* ================= MODAL: CREATE / EDIT BATCH ================= */}
      {batchModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-[#072B66]/65 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 overflow-y-auto"
          onClick={(e) => {
            if (e.target === e.currentTarget) setBatchModalOpen(false);
          }}
        >
          <div className="bg-white dark:bg-[#0F1F3D] rounded-2xl max-w-xl w-full border border-[#90CAF9] dark:border-[#244785] shadow-2xl overflow-hidden my-4 flex flex-col max-h-[90vh]">
            <div className="px-5 py-3.5 border-b border-slate-100 dark:border-[#1E3A6D] flex items-center justify-between bg-[#F8FBFF] dark:bg-[#13264A]">
              <h3 className="text-sm sm:text-base font-extrabold text-[#072B66] dark:text-white flex items-center gap-2">
                <Layers className="w-4 h-4 text-[#2196F3]" />
                <span>
                  {editingBatch
                    ? t("batches.editBatchModalTitle")
                    : t("batches.createBatchModalTitle")}
                </span>
              </h3>
              <button
                type="button"
                onClick={() => setBatchModalOpen(false)}
                aria-label={t("common.close")}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-[#162C54] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveBatch} className="p-5 space-y-4 overflow-y-auto">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-[#072B66] dark:text-[#90CAF9]">
                    {t("batches.batchNameLabel")}
                  </label>
                  <input
                    type="text"
                    required
                    value={batchForm.name}
                    onChange={(e) => setBatchForm({ ...batchForm, name: e.target.value })}
                    placeholder={t("batches.batchNamePlaceholder")}
                    className="w-full px-3 py-2 border border-[#90CAF9]/70 dark:border-[#244785] rounded-xl bg-white dark:bg-[#13264A] text-xs text-slate-800 dark:text-white focus:outline-hidden focus:border-[#2196F3]"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-[#072B66] dark:text-[#90CAF9]">
                    {t("batches.selectTeacherLabel")}
                  </label>
                  <select
                    required
                    value={batchForm.teacherId}
                    onChange={(e) => setBatchForm({ ...batchForm, teacherId: e.target.value })}
                    className="w-full px-3 py-2 border border-[#90CAF9]/70 dark:border-[#244785] rounded-xl text-xs bg-white dark:bg-[#13264A] text-slate-800 dark:text-white focus:outline-hidden focus:border-[#2196F3]"
                  >
                    <option value="">{t("batches.selectTeacherOption")}</option>
                    {teachers.map((teacher) => {
                      const tid = String(teacher._id || teacher.id);
                      return (
                        <option key={tid} value={tid}>
                          {teacher.name} ({teacher.email})
                        </option>
                      );
                    })}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-[#072B66] dark:text-[#90CAF9]">
                    {t("batches.courseNameOptLabel")}
                  </label>
                  <input
                    type="text"
                    list="batch-course-suggestions"
                    value={batchForm.courseTitle}
                    onChange={(e) => setBatchForm({ ...batchForm, courseTitle: e.target.value })}
                    placeholder={t("batches.courseNamePlaceholder")}
                    className="w-full px-3 py-2 border border-[#90CAF9]/70 dark:border-[#244785] rounded-xl bg-white dark:bg-[#13264A] text-xs text-slate-800 dark:text-white focus:outline-hidden focus:border-[#2196F3]"
                  />
                  <datalist id="batch-course-suggestions">
                    {courses.map((c) => (
                      <option key={c._id || c.id || c.slug} value={c.titleBn || c.title || ""} />
                    ))}
                  </datalist>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-[#072B66] dark:text-[#90CAF9]">
                    {t("batches.scheduleOptLabel")}
                  </label>
                  <input
                    type="text"
                    value={batchForm.schedule}
                    onChange={(e) => setBatchForm({ ...batchForm, schedule: e.target.value })}
                    placeholder={t("batches.schedulePlaceholder")}
                    className="w-full px-3 py-2 border border-[#90CAF9]/70 dark:border-[#244785] rounded-xl bg-white dark:bg-[#13264A] text-xs text-slate-800 dark:text-white focus:outline-hidden focus:border-[#2196F3]"
                  />
                </div>
              </div>

              {/* Multi-Select Students Checklist */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-[#072B66] dark:text-[#90CAF9]">
                    {t("batches.selectStudentsHeading", {
                      count: formatNumber(batchForm.studentIds.length),
                    })}
                  </label>
                  {batchForm.studentIds.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setBatchForm((p) => ({ ...p, studentIds: [] }))}
                      className="text-[11px] font-bold text-red-600 dark:text-red-400 hover:underline cursor-pointer"
                    >
                      {t("batches.clearAllBtn")}
                    </button>
                  )}
                </div>

                <div className="relative">
                  <input
                    type="text"
                    value={batchStudentSearch}
                    onChange={(e) => setBatchStudentSearch(e.target.value)}
                    placeholder={t("batches.searchModalStudentPlaceholder")}
                    className="w-full ps-8 pe-3 py-1.5 border border-[#90CAF9]/60 dark:border-[#244785] rounded-xl text-xs bg-[#F8FBFF] dark:bg-[#13264A] text-slate-800 dark:text-white focus:outline-hidden focus:border-[#2196F3]"
                  />
                  <Search className="w-3.5 h-3.5 text-slate-400 absolute start-2.5 top-2" />
                </div>

                <div className="max-h-48 overflow-y-auto border border-[#90CAF9]/50 dark:border-[#1E3A6D] rounded-xl divide-y divide-slate-100 dark:divide-[#1E3A6D]">
                  {filteredModalStudents.length === 0 ? (
                    <p className="text-xs text-slate-400 p-4 text-center">
                      {t("batches.noActiveStudents")}
                    </p>
                  ) : (
                    filteredModalStudents.map((st) => {
                      const sid = String(st._id || st.id);
                      const checked = batchForm.studentIds.includes(sid);
                      return (
                        <label
                          key={sid}
                          className={`flex items-center justify-between gap-2 px-3 py-2 cursor-pointer transition ${
                            checked
                              ? "bg-[#E3F2FD]/60 dark:bg-[#162C54]"
                              : "hover:bg-slate-50 dark:hover:bg-[#13264A]"
                          }`}
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <input
                              type="checkbox"
                              checked={checked}
                              onChange={() => toggleStudentInBatchForm(sid)}
                              className="w-4 h-4 accent-[#0D47A1] rounded"
                            />
                            <div className="min-w-0">
                              <p className="text-xs font-bold text-[#072B66] dark:text-white truncate">
                                {st.name}
                              </p>
                              <p className="text-[10px] text-slate-500 dark:text-slate-400 truncate" dir="ltr">
                                {st.email}
                              </p>
                            </div>
                          </div>
                          {st.studentId && (
                            <span className="font-mono text-[10px] font-bold bg-white dark:bg-[#0B1730] border border-[#90CAF9]/50 dark:border-[#244785] text-[#0D47A1] dark:text-[#90CAF9] px-1.5 py-0.5 rounded shrink-0">
                              {st.studentId}
                            </span>
                          )}
                        </label>
                      );
                    })
                  )}
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100 dark:border-[#1E3A6D]">
                <button
                  type="button"
                  onClick={() => setBatchModalOpen(false)}
                  className="btn-outline py-2 px-4 text-xs cursor-pointer"
                >
                  {t("common.cancel")}
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="btn-primary py-2 px-4 text-xs flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
                >
                  {saving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Check className="w-3.5 h-3.5" />}
                  <span>
                    {editingBatch ? t("common.saveChanges") : t("batches.createBatchSubmit")}
                  </span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ================= MODAL: CREATE / EDIT 1-TO-1 PAIRING ================= */}
      {pairModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-[#072B66]/65 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 overflow-y-auto"
          onClick={(e) => {
            if (e.target === e.currentTarget) setPairModalOpen(false);
          }}
        >
          <div className="bg-white dark:bg-[#0F1F3D] rounded-2xl max-w-md w-full border border-[#90CAF9] dark:border-[#244785] shadow-2xl overflow-hidden my-4">
            <div className="px-5 py-3.5 border-b border-slate-100 dark:border-[#1E3A6D] flex items-center justify-between bg-[#F8FBFF] dark:bg-[#13264A]">
              <h3 className="text-sm sm:text-base font-extrabold text-[#072B66] dark:text-white flex items-center gap-2">
                <ArrowRightLeft className="w-4 h-4 text-[#2196F3]" />
                <span>
                  {editingPair
                    ? t("batches.editPairModalTitle")
                    : t("batches.createPairModalTitle")}
                </span>
              </h3>
              <button
                type="button"
                onClick={() => setPairModalOpen(false)}
                aria-label={t("common.close")}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-[#162C54] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSavePair} className="p-5 space-y-3.5">
              <div className="space-y-1">
                <label className="text-xs font-bold text-[#072B66] dark:text-[#90CAF9]">
                  {t("batches.selectTeacherLabel")}
                </label>
                <select
                  required
                  value={pairForm.teacherId}
                  onChange={(e) => setPairForm({ ...pairForm, teacherId: e.target.value })}
                  className="w-full px-3 py-2 border border-[#90CAF9]/70 dark:border-[#244785] rounded-xl text-xs bg-white dark:bg-[#13264A] text-slate-800 dark:text-white focus:outline-hidden focus:border-[#2196F3]"
                >
                  <option value="">{t("batches.selectTeacherOption")}</option>
                  {teachers.map((teacher) => {
                    const tid = String(teacher._id || teacher.id);
                    return (
                      <option key={tid} value={tid}>
                        {teacher.name} ({teacher.email})
                      </option>
                    );
                  })}
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-[#072B66] dark:text-[#90CAF9]">
                  {t("batches.selectActiveStudentLabel")}
                </label>
                <select
                  required
                  value={pairForm.studentId}
                  onChange={(e) => setPairForm({ ...pairForm, studentId: e.target.value })}
                  className="w-full px-3 py-2 border border-[#90CAF9]/70 dark:border-[#244785] rounded-xl text-xs bg-white dark:bg-[#13264A] text-slate-800 dark:text-white focus:outline-hidden focus:border-[#2196F3]"
                >
                  <option value="">{t("batches.selectStudentOption")}</option>
                  {students.map((s) => {
                    const sid = String(s._id || s.id);
                    return (
                      <option key={sid} value={sid}>
                        {s.name} {s.studentId ? `(${s.studentId})` : ""} — {s.email}
                      </option>
                    );
                  })}
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-[#072B66] dark:text-[#90CAF9]">
                  {t("batches.courseNameOptLabel")}
                </label>
                <input
                  type="text"
                  list="pair-course-suggestions"
                  value={pairForm.courseTitle}
                  onChange={(e) => setPairForm({ ...pairForm, courseTitle: e.target.value })}
                  placeholder={t("batches.pairCoursePlaceholder")}
                  className="w-full px-3 py-2 border border-[#90CAF9]/70 dark:border-[#244785] rounded-xl bg-white dark:bg-[#13264A] text-xs text-slate-800 dark:text-white focus:outline-hidden focus:border-[#2196F3]"
                />
                <datalist id="pair-course-suggestions">
                  {courses.map((c) => (
                    <option key={c._id || c.id || c.slug} value={c.titleBn || c.title || ""} />
                  ))}
                </datalist>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-[#072B66] dark:text-[#90CAF9]">
                  {t("batches.scheduleOptLabel")}
                </label>
                <input
                  type="text"
                  value={pairForm.schedule}
                  onChange={(e) => setPairForm({ ...pairForm, schedule: e.target.value })}
                  placeholder={t("batches.pairSchedulePlaceholder")}
                  className="w-full px-3 py-2 border border-[#90CAF9]/70 dark:border-[#244785] rounded-xl bg-white dark:bg-[#13264A] text-xs text-slate-800 dark:text-white focus:outline-hidden focus:border-[#2196F3]"
                />
              </div>

              <div className="rounded-xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 px-3 py-2 text-[11px] text-emerald-800 dark:text-emerald-300 flex items-center gap-2">
                <MessageSquare className="w-4 h-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                <span>{t("batches.autoChatInfoBox")}</span>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100 dark:border-[#1E3A6D]">
                <button
                  type="button"
                  onClick={() => setPairModalOpen(false)}
                  className="btn-outline py-2 px-4 text-xs cursor-pointer"
                >
                  {t("common.cancel")}
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="btn-primary py-2 px-4 text-xs flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
                >
                  {saving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Check className="w-3.5 h-3.5" />}
                  <span>
                    {editingPair ? t("common.update") : t("batches.confirmPairSubmit")}
                  </span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
