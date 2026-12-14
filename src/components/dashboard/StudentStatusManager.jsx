"use client";

import { useState, useMemo } from "react";
import {
  UserCheck,
  UserX,
  Users,
  Search,
  RefreshCw,
  Globe2,
  Eye,
  ShieldAlert,
  Loader2,
  CheckCircle2,
  XCircle,
} from "lucide-react";
import { toast } from "react-toastify";
import { resolveApiMessage } from "@/lib/toast-utils";
import { getCurrentUser } from "@/lib/store";
import { buildApiUrl, buildClientAuthHeaders } from "@/lib/api-client";
import { useLanguage } from "@/context/LanguageContext";
import StudentDetailsModal from "./StudentDetailsModal";
import CountryFlag from "@/components/shared/CountryFlag";

export default function StudentStatusManager({ initialStudents = [] }) {
  const { t, formatNumber } = useLanguage();
  const [students, setStudents] = useState(initialStudents);
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all"); // "all" | "active" | "inactive"
  const [togglingId, setTogglingId] = useState(null);
  const [selectedStudent, setSelectedStudent] = useState(null);

  const fetchAllStudents = async () => {
    setLoading(true);
    try {
      const res = await fetch(buildApiUrl("/api/users/users?role=student&includeInactive=true"), {
        headers: buildClientAuthHeaders(),
      });
      if (res.ok) {
        const data = await res.json().catch(() => []);
        setStudents(Array.isArray(data) ? data : []);
      } else {
        toast.error(t("studentStatus.errLoadList"));
      }
    } catch (err) {
      console.error("Failed to fetch all students:", err);
      toast.error(t("toasts.networkError"));
    } finally {
      setLoading(false);
    }
  };

  const handleSetStatus = async (student, nextStatus) => {
    const stId = student._id || student.id;
    setTogglingId(stId);
    try {
      const actor = getCurrentUser();
      const res = await fetch(buildApiUrl(`/api/users/users/${encodeURIComponent(stId)}/status`), {
        method: "PATCH",
        headers: buildClientAuthHeaders({
          "x-user-id": actor?.id || "",
          "x-user-role": actor?.role || "admin",
          "x-user-email": actor?.email || "",
        }),
        body: JSON.stringify({ status: nextStatus }),
      });

      const data = await res.json().catch(() => ({}));
      if (res.ok && data.success) {
        const resolvedStatus = data.status || nextStatus;
        setStudents((prev) =>
          prev.map((s) =>
            (s._id || s.id) === stId ? { ...s, status: resolvedStatus } : s
          )
        );
        toast.success(
          resolvedStatus === "active"
            ? t("studentStatus.activatedToast", { name: student.name || "" })
            : t("studentStatus.deactivatedToast", { name: student.name || "" })
        );
      } else {
        toast.error(resolveApiMessage(data.message, t("studentStatus.errStatusUpdate"), t));
      }
    } catch (err) {
      console.error("Toggle status error:", err);
      toast.error(t("toasts.networkError"));
    } finally {
      setTogglingId(null);
    }
  };

  const activeCount = useMemo(
    () => students.filter((s) => (s.status || "active") === "active").length,
    [students]
  );

  const inactiveCount = useMemo(
    () => students.filter((s) => (s.status || "active") !== "active").length,
    [students]
  );

  const filteredStudents = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return students.filter((st) => {
      const isActive = (st.status || "active") === "active";
      if (statusFilter === "active" && !isActive) return false;
      if (statusFilter === "inactive" && isActive) return false;
      if (!q) return true;
      return (
        (st.name || "").toLowerCase().includes(q) ||
        (st.email || "").toLowerCase().includes(q) ||
        (st.studentId || "").toLowerCase().includes(q) ||
        (st.phone || "").toLowerCase().includes(q) ||
        (st.country || "").toLowerCase().includes(q)
      );
    });
  }, [students, searchQuery, statusFilter]);

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="bg-white dark:bg-[#0F1F3D] rounded-2xl border border-[#90CAF9]/60 dark:border-[#1E3A6D] p-5 sm:p-6 shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 text-[11px] font-bold text-[#0D47A1] dark:text-[#90CAF9] bg-[#E3F2FD] dark:bg-[#13264A] px-2.5 py-0.5 rounded-full border border-[#90CAF9]/60 dark:border-[#244785]">
            <UserCheck className="w-3.5 h-3.5 text-[#2196F3]" />
            <span>{t("studentStatus.badge")}</span>
          </div>
          <h1 className="text-lg sm:text-xl font-black text-[#072B66] dark:text-white">
            {t("studentStatus.title")}
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {t("studentStatus.subtitle")}
          </p>
        </div>

        <button
          type="button"
          onClick={fetchAllStudents}
          className="btn-outline py-2 px-3.5 text-xs flex items-center gap-1.5 self-start sm:self-auto cursor-pointer"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
          <span>{t("studentStatus.refreshList")}</span>
        </button>
      </div>

      {/* Info Notice Banner */}
      <div className="rounded-2xl bg-[#E3F2FD]/60 dark:bg-[#13264A] border border-[#90CAF9]/70 dark:border-[#244785] px-4 py-3.5 flex items-start gap-3">
        <ShieldAlert className="w-5 h-5 text-[#0D47A1] dark:text-[#64B5F6] shrink-0 mt-0.5" />
        <p className="text-xs text-[#072B66] dark:text-slate-200 leading-relaxed">
          <span className="font-extrabold">{t("studentStatus.policyTitle")}</span>{" "}
          {t("studentStatus.policyBody")}
        </p>
      </div>

      {/* Summary Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white dark:bg-[#0F1F3D] rounded-2xl border border-[#90CAF9]/60 dark:border-[#1E3A6D] p-4 flex items-center gap-3.5 shadow-2xs">
          <div className="w-11 h-11 rounded-xl bg-[#E3F2FD] dark:bg-[#13264A] text-[#0D47A1] dark:text-[#90CAF9] flex items-center justify-center shrink-0">
            <Users className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs text-slate-500 dark:text-slate-400 font-bold">
              {t("studentStatus.totalStudents")}
            </p>
            <p className="text-2xl font-black text-[#072B66] dark:text-white">
              {formatNumber(students.length)}
            </p>
          </div>
        </div>

        <div className="bg-white dark:bg-[#0F1F3D] rounded-2xl border border-emerald-200 dark:border-emerald-800/60 p-4 flex items-center gap-3.5 shadow-2xs">
          <div className="w-11 h-11 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400 flex items-center justify-center shrink-0">
            <CheckCircle2 className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs text-slate-500 dark:text-slate-400 font-bold">
              {t("studentStatus.activeLabel")}
            </p>
            <p className="text-2xl font-black text-emerald-700 dark:text-emerald-400">
              {formatNumber(activeCount)}
            </p>
          </div>
        </div>

        <div className="bg-white dark:bg-[#0F1F3D] rounded-2xl border border-red-200 dark:border-red-800/60 p-4 flex items-center gap-3.5 shadow-2xs">
          <div className="w-11 h-11 rounded-xl bg-red-50 dark:bg-red-950/60 text-red-600 dark:text-red-400 flex items-center justify-center shrink-0">
            <XCircle className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs text-slate-500 dark:text-slate-400 font-bold">
              {t("studentStatus.inactiveLabel")}
            </p>
            <p className="text-2xl font-black text-red-600 dark:text-red-400">
              {formatNumber(inactiveCount)}
            </p>
          </div>
        </div>
      </div>

      {/* Main List Card */}
      <div className="bg-white dark:bg-[#0F1F3D] rounded-2xl border border-[#90CAF9]/60 dark:border-[#1E3A6D] p-4 sm:p-5 shadow-2xs space-y-4">
        {/* Search & Status Filter */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="relative flex-1 max-w-md">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={t("studentStatus.searchPlaceholder")}
              className="w-full ps-9 pe-3 py-2 border border-[#90CAF9]/60 dark:border-[#244785] rounded-xl bg-[#E3F2FD]/20 dark:bg-[#13264A] text-xs text-slate-800 dark:text-white focus:outline-hidden focus:border-[#2196F3]"
            />
            <Search className="w-4 h-4 text-slate-400 absolute start-3 top-2.5" />
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
            {[
              { id: "all", label: t("studentStatus.filterAll", { count: formatNumber(students.length) }) },
              { id: "active", label: t("studentStatus.filterActive", { count: formatNumber(activeCount) }) },
              { id: "inactive", label: t("studentStatus.filterInactive", { count: formatNumber(inactiveCount) }) },
            ].map((pill) => (
              <button
                key={pill.id}
                type="button"
                onClick={() => setStatusFilter(pill.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap transition cursor-pointer ${
                  statusFilter === pill.id
                    ? "bg-[#0D47A1] text-white"
                    : "bg-[#E3F2FD] dark:bg-[#13264A] text-[#0D47A1] dark:text-[#90CAF9] hover:bg-[#90CAF9]/40 dark:hover:bg-[#162C54]"
                }`}
              >
                {pill.label}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <div className="py-12 text-center text-xs text-slate-500 dark:text-slate-400">
            <RefreshCw className="w-5 h-5 text-[#2196F3] animate-spin mx-auto mb-2" />
            <span>{t("studentStatus.loadingList")}</span>
          </div>
        ) : filteredStudents.length === 0 ? (
          <div className="py-12 text-center text-xs text-slate-500 dark:text-slate-400">
            {t("studentStatus.emptyFilter")}
          </div>
        ) : (
          <>
            {/* Desktop Table */}
            <div className="hidden md:block overflow-x-auto border border-[#90CAF9]/40 dark:border-[#1E3A6D] rounded-xl">
              <table className="w-full text-start text-xs">
                <thead className="bg-[#E3F2FD] dark:bg-[#13264A] text-[#0D47A1] dark:text-[#90CAF9] font-bold border-b border-[#90CAF9]/40 dark:border-[#1E3A6D]">
                  <tr>
                    <th className="p-3 text-start">{t("studentStatus.colStudent")}</th>
                    <th className="p-3 text-start">{t("studentStatus.colStudentId")}</th>
                    <th className="p-3 text-start">{t("studentStatus.colContactCountry")}</th>
                    <th className="p-3 text-start">{t("studentStatus.colCurrentStatus")}</th>
                    <th className="p-3 text-end">{t("studentStatus.colChangeStatus")}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#90CAF9]/20 dark:divide-[#1E3A6D]">
                  {filteredStudents.map((st) => {
                    const stId = st._id || st.id;
                    const isActive = (st.status || "active") === "active";
                    const isBusy = togglingId === stId;

                    return (
                      <tr
                        key={stId}
                        className={`transition ${
                          isActive
                            ? "hover:bg-[#F8FAFD] dark:hover:bg-[#13264A]/60"
                            : "bg-red-50/35 dark:bg-red-950/20 hover:bg-red-50/60 dark:hover:bg-red-950/35"
                        }`}
                      >
                        <td className="p-3">
                          <div className="flex items-center gap-2.5">
                            {st.image ? (
                              <img
                                src={st.image}
                                alt={st.name}
                                className="w-8 h-8 rounded-full object-cover border border-[#90CAF9] dark:border-[#244785]"
                              />
                            ) : (
                              <div className="w-8 h-8 rounded-full bg-[#E3F2FD] dark:bg-[#13264A] text-[#0D47A1] dark:text-[#90CAF9] font-bold flex items-center justify-center border border-[#90CAF9] dark:border-[#244785]">
                                {st.name ? st.name.charAt(0).toUpperCase() : "S"}
                              </div>
                            )}
                            <div>
                              <p className="font-bold text-[#072B66] dark:text-white">{st.name}</p>
                              <p className="text-[10px] text-slate-500 dark:text-slate-400" dir="ltr">
                                {st.email}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="p-3">
                          <span className="font-mono font-bold text-[#0D47A1] dark:text-[#90CAF9] bg-[#E3F2FD] dark:bg-[#13264A] px-2 py-0.5 rounded-md border border-[#90CAF9]/40 dark:border-[#244785]">
                            {st.studentId || "—"}
                          </span>
                        </td>
                        <td className="p-3 text-slate-600 dark:text-slate-300">
                          <p className="font-semibold" dir="ltr">
                            {st.phone || t("common.notProvided")}
                          </p>
                          <div className="text-[10px] text-slate-500 dark:text-slate-400 flex items-center gap-1 mt-0.5">
                            {st.country || st.countryCode || st.nationality ? (
                              <CountryFlag
                                country={st.country}
                                countryCode={st.countryCode}
                                nationality={st.nationality}
                                phone={st.phone}
                                showName
                                size="xs"
                              />
                            ) : (
                              <>
                                <Globe2 className="w-3 h-3 text-[#2196F3]" />
                                <span>{t("common.notProvided")}</span>
                              </>
                            )}
                          </div>
                        </td>
                        <td className="p-3">
                          <span
                            className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                              isActive
                                ? "bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300"
                                : "bg-red-100 dark:bg-red-950/60 text-red-800 dark:text-red-300"
                            }`}
                          >
                            <span
                              className={`w-1.5 h-1.5 rounded-full ${
                                isActive ? "bg-emerald-500" : "bg-red-500"
                              }`}
                            />
                            <span>
                              {isActive ? t("studentStatus.activeLabel") : t("studentStatus.inactiveLabel")}
                            </span>
                          </span>
                        </td>
                        <td className="p-3 text-end">
                          <div className="flex items-center justify-end gap-2">
                            <button
                              type="button"
                              onClick={() => setSelectedStudent(st)}
                              className="p-1.5 rounded-lg text-[#0D47A1] dark:text-[#90CAF9] hover:bg-[#E3F2FD] dark:hover:bg-[#13264A] transition cursor-pointer"
                              title={t("studentStatus.viewFullProfileTitle")}
                            >
                              <Eye className="w-4 h-4" />
                            </button>

                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() =>
                                handleSetStatus(st, isActive ? "inactive" : "active")
                              }
                              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer disabled:opacity-60 ${
                                isActive
                                  ? "bg-red-50 dark:bg-red-950/50 hover:bg-red-600 text-red-700 dark:text-red-300 hover:text-white border border-red-200 dark:border-red-800"
                                  : "bg-emerald-600 hover:bg-emerald-700 text-white shadow-xs"
                              }`}
                            >
                              {isBusy ? (
                                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                              ) : isActive ? (
                                <UserX className="w-3.5 h-3.5" />
                              ) : (
                                <UserCheck className="w-3.5 h-3.5" />
                              )}
                              <span>
                                {isActive
                                  ? t("studentStatus.deactivateBtn")
                                  : t("studentStatus.activateBtn")}
                              </span>
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Mobile Cards */}
            <div className="grid grid-cols-1 gap-3 md:hidden">
              {filteredStudents.map((st) => {
                const stId = st._id || st.id;
                const isActive = (st.status || "active") === "active";
                const isBusy = togglingId === stId;

                return (
                  <div
                    key={stId}
                    className={`rounded-xl border p-3.5 space-y-3 ${
                      isActive
                        ? "border-[#90CAF9]/55 dark:border-[#1E3A6D] bg-[#F8FBFF]/60 dark:bg-[#13264A]"
                        : "border-red-200 dark:border-red-800/60 bg-red-50/40 dark:bg-red-950/25"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <CountryFlag
                            country={st.country}
                            countryCode={st.countryCode}
                            nationality={st.nationality}
                            phone={st.phone}
                            size="xs"
                          />
                          <p className="font-bold text-sm text-[#072B66] dark:text-white truncate">
                            {st.name}
                          </p>
                        </div>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate" dir="ltr">
                          {st.email}
                        </p>
                      </div>
                      <span
                        className={`shrink-0 inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          isActive
                            ? "bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300"
                            : "bg-red-100 dark:bg-red-950/60 text-red-800 dark:text-red-300"
                        }`}
                      >
                        <span>{isActive ? t("common.active") : t("common.inactive")}</span>
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-2 text-[11px] bg-white dark:bg-[#0B1730] rounded-lg p-2.5 border border-[#90CAF9]/30 dark:border-[#1E3A6D]">
                      <div>
                        <span className="text-slate-400 block text-[10px]">
                          {t("studentStatus.idShort")}
                        </span>
                        <span className="font-mono font-bold text-[#0D47A1] dark:text-[#90CAF9]">
                          {st.studentId || "—"}
                        </span>
                      </div>
                      <div>
                        <span className="text-slate-400 block text-[10px]">
                          {t("studentStatus.phoneShort")}
                        </span>
                        <span className="font-semibold text-slate-700 dark:text-slate-200" dir="ltr">
                          {st.phone || t("common.notProvided")}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => setSelectedStudent(st)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#E3F2FD] dark:bg-[#0B1730] text-[#0D47A1] dark:text-[#90CAF9] text-xs font-bold cursor-pointer"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>{t("common.viewDetails")}</span>
                      </button>

                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() =>
                          handleSetStatus(st, isActive ? "inactive" : "active")
                        }
                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer disabled:opacity-60 ${
                          isActive
                            ? "bg-red-600 text-white"
                            : "bg-emerald-600 text-white"
                        }`}
                      >
                        {isBusy ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        ) : isActive ? (
                          <UserX className="w-3.5 h-3.5" />
                        ) : (
                          <UserCheck className="w-3.5 h-3.5" />
                        )}
                        <span>
                          {isActive
                            ? t("studentStatus.deactivateBtn")
                            : t("studentStatus.activateBtn")}
                        </span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        )}
      </div>

      {/* Full Student Profile Modal */}
      <StudentDetailsModal
        mode="student"
        student={selectedStudent}
        isOpen={Boolean(selectedStudent)}
        onClose={() => setSelectedStudent(null)}
      />
    </div>
  );
}
