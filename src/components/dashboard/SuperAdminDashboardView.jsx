"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ShieldAlert,
  ShieldCheck,
  History,
  Settings,
  Users,
  BookOpen,
  Briefcase,
  AlertTriangle,
  CheckCircle2,
  Lock,
  Search,
  Filter,
  RefreshCw,
  Phone,
  MapPin,
  Building,
  Check,
  X,
  Wallet,
  Landmark,
  Copy,
} from "lucide-react";
import { toast } from "react-toastify";
import { resolveApiMessage } from "@/lib/toast-utils";
import { siteConfig } from "@/config/siteConfig";
import { getCurrentUser } from "@/lib/store";
import { buildApiUrl, buildClientAuthHeaders } from "@/lib/api-client";
import LeavePolicyManagerClient from "@/components/dashboard/LeavePolicyManagerClient";
import { useLanguage } from "@/context/LanguageContext";
import { useOnlinePresence } from "@/components/shared/OnlineStatusDot";
import CountryFlag from "@/components/shared/CountryFlag";

export default function SuperAdminDashboardView({
  section = "overview",
  sessionUser = null,
  initialStats = { totalAdmins: 0, totalTeachers: 0, totalStudents: 0, totalLogs: 0 },
  initialAdmins = [],
  initialAuditLogs = [],
  initialLeavePolicy = null,
}) {
  const { lang, t, formatNumber, formatDate } = useLanguage();
  const { onlineCount } = useOnlinePresence(true);
  const activeTab = section;
  const currentUser = sessionUser;

  const brandName =
    lang === "bn"
      ? siteConfig.identity.name.bn
      : lang === "ar"
      ? siteConfig.identity.name.ar || siteConfig.identity.name.en
      : siteConfig.identity.name.en;

  // Audit Logs State
  const [auditLogs, setAuditLogs] = useState(initialAuditLogs);
  const [loadingLogs, setLoadingLogs] = useState(false);
  const [logFilterAction, setLogFilterAction] = useState("all");
  const [logSearchEmail, setLogSearchEmail] = useState("");
  const logLimit = 25;

  // Admin Users State
  const [adminUsers, setAdminUsers] = useState(initialAdmins);
  const [loadingAdmins, setLoadingAdmins] = useState(false);
  const [targetAdminForRole, setTargetAdminForRole] = useState(null);
  const [newRoleConfirm, setNewRoleConfirm] = useState("");
  const [inspectPaymentAdmin, setInspectPaymentAdmin] = useState(null);
  const [copiedPaymentKey, setCopiedPaymentKey] = useState(null);

  const handleCopyPaymentValue = (val, key) => {
    if (!val || typeof navigator === "undefined" || !navigator.clipboard) return;
    navigator.clipboard.writeText(String(val)).catch(() => {});
    setCopiedPaymentKey(key);
    toast.success(t("toasts.copied"));
    setTimeout(() => setCopiedPaymentKey(null), 1800);
  };

  // System Stats
  const [stats, setStats] = useState(initialStats);

  const fetchAuditLogs = async () => {
    setLoadingLogs(true);
    try {
      let url = `/api/users/audit-logs?limit=${logLimit}`;
      if (logFilterAction !== "all") url += `&action=${encodeURIComponent(logFilterAction)}`;
      if (logSearchEmail.trim()) url += `&actorEmail=${encodeURIComponent(logSearchEmail.trim())}`;

      const res = await fetch(buildApiUrl(url), {
        headers: buildClientAuthHeaders(),
      });
      const data = await res.json().catch(() => ({}));
      if (data.success && Array.isArray(data.logs)) {
        setAuditLogs(data.logs);
        setStats((prev) => ({ ...prev, totalLogs: data.count ?? data.logs.length }));
      } else {
        setAuditLogs([]);
      }
    } catch {
      setAuditLogs([]);
    } finally {
      setLoadingLogs(false);
    }
  };

  const fetchAdminUsers = async () => {
    setLoadingAdmins(true);
    try {
      const res = await fetch(buildApiUrl("/api/users/users"), {
        headers: buildClientAuthHeaders(),
      });
      const data = await res.json().catch(() => []);
      if (Array.isArray(data)) {
        const adminsOnly = data.filter((u) => u.role === "admin" || u.role === "super_admin");
        setAdminUsers(adminsOnly);
        setStats((prev) => ({
          ...prev,
          totalAdmins: adminsOnly.length,
        }));
      } else {
        setAdminUsers([]);
      }
    } catch {
      setAdminUsers([]);
    } finally {
      setLoadingAdmins(false);
    }
  };

  const handleToggleAdminStatus = async (userId, currentStatus) => {
    const newStatus = currentStatus === "suspended" ? "active" : "suspended";
    const actor = currentUser || getCurrentUser();
    try {
      const res = await fetch(buildApiUrl(`/api/users/users/${userId}/status`), {
        method: "PATCH",
        headers: buildClientAuthHeaders({
          "x-user-id": actor?.id || "",
          "x-user-role": "super_admin",
          "x-user-email": actor?.email || "",
        }),
        body: JSON.stringify({ status: newStatus }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.success) {
        toast.success(resolveApiMessage(data.message, t("superAdmin.statusUpdatedToast"), t));
        setAdminUsers((prev) =>
          prev.map((u) => (u._id === userId || u.id === userId ? { ...u, status: data.status } : u))
        );
      } else {
        toast.error(resolveApiMessage(data.message, t("superAdmin.errStatusUpdate"), t));
      }
    } catch {
      toast.error(t("toasts.networkError"));
    }
    fetchAuditLogs();
  };

  const handleConfirmRoleChange = async () => {
    if (!targetAdminForRole || !newRoleConfirm) return;
    const userId = targetAdminForRole._id || targetAdminForRole.id;
    const actor = currentUser || getCurrentUser();

    try {
      const res = await fetch(buildApiUrl(`/api/users/users/${userId}/role`), {
        method: "PATCH",
        headers: buildClientAuthHeaders({
          "x-user-id": actor?.id || "",
          "x-user-role": "super_admin",
          "x-user-email": actor?.email || "",
        }),
        body: JSON.stringify({ role: newRoleConfirm }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.success) {
        toast.success(t("superAdmin.roleUpdatedToast", { role: newRoleConfirm }));
        setAdminUsers((prev) =>
          prev.map((u) => (u._id === userId || u.id === userId ? { ...u, role: newRoleConfirm } : u))
        );
      } else {
        toast.error(resolveApiMessage(data.message, t("superAdmin.errRoleUpdate"), t));
      }
    } catch {
      toast.error(t("toasts.networkError"));
    } finally {
      setTargetAdminForRole(null);
      setNewRoleConfirm("");
      fetchAuditLogs();
    }
  };

  const getRoleDisplay = (role) => {
    const roleMeta = siteConfig.roleLabels?.[role];
    if (!roleMeta) return { label: role, badgeClass: "badge-admin" };
    const label =
      lang === "bn"
        ? roleMeta.bn
        : lang === "ar"
        ? roleMeta.ar || roleMeta.en
        : roleMeta.en;
    return { label, badgeClass: roleMeta.badgeClass };
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="bg-white dark:bg-[#0F1F3D] rounded-2xl p-6 border border-[#90CAF9]/60 dark:border-[#1E3A6D] shadow-soft">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="badge-superadmin">
                <ShieldAlert className="w-3.5 h-3.5" />
                {t("superAdmin.badge")}
              </span>
            </div>
            <h1 className="text-2xl font-black text-[#0D47A1] dark:text-white">
              {t("superAdmin.title")}
            </h1>
            <p className="text-xs text-slate-600 dark:text-slate-300">
              {t("superAdmin.subtitle", { brand: brandName })}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Link href="/dashboard/admin" className="btn-outline py-2 px-3 text-xs">
              {t("superAdmin.goToAdmin")}
            </Link>
          </div>
        </div>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-[#0F1F3D] p-5 rounded-2xl border border-[#90CAF9]/60 dark:border-[#1E3A6D] shadow-soft space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 dark:text-slate-400">
              {t("superAdmin.totalAdmins")}
            </span>
            <div className="w-8 h-8 rounded-lg bg-purple-50 dark:bg-purple-950/50 text-purple-600 dark:text-purple-400 flex items-center justify-center">
              <ShieldCheck className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-black text-[#0D47A1] dark:text-white">
            {formatNumber(adminUsers.length)}
          </p>
          <span className="text-[11px] text-emerald-600 dark:text-emerald-400 font-semibold flex items-center gap-1">
            <CheckCircle2 className="w-3 h-3" /> {t("superAdmin.adminsSub")}
          </span>
        </div>

        <div className="bg-white dark:bg-[#0F1F3D] p-5 rounded-2xl border border-[#90CAF9]/60 dark:border-[#1E3A6D] shadow-soft space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 dark:text-slate-400">
              {t("superAdmin.auditLogRecords")}
            </span>
            <div className="w-8 h-8 rounded-lg bg-blue-50 dark:bg-[#162C54] text-blue-600 dark:text-[#64B5F6] flex items-center justify-center">
              <History className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-black text-[#0D47A1] dark:text-white">
            {formatNumber(stats.totalLogs > 0 ? stats.totalLogs : auditLogs.length)}
          </p>
          <span className="text-[11px] text-slate-500 dark:text-slate-400">
            {t("superAdmin.auditLogsSub")}
          </span>
        </div>

        <div className="bg-white dark:bg-[#0F1F3D] p-5 rounded-2xl border border-[#90CAF9]/60 dark:border-[#1E3A6D] shadow-soft space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 dark:text-slate-400">
              {t("superAdmin.securityStatus")}
            </span>
            <div className="w-8 h-8 rounded-lg bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
              <Lock className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-black text-emerald-700 dark:text-emerald-400">
            {t("superAdmin.securityProtected")}
          </p>
          <span className="text-[11px] text-slate-500 dark:text-slate-400">
            {t("superAdmin.securitySub")}
          </span>
        </div>

        <div className="bg-white dark:bg-[#0F1F3D] p-5 rounded-2xl border border-[#90CAF9]/60 dark:border-[#1E3A6D] shadow-soft space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 dark:text-slate-400">
              {t("superAdmin.whiteLabelConfig")}
            </span>
            <div className="w-8 h-8 rounded-lg bg-amber-50 dark:bg-amber-950/50 text-amber-600 dark:text-amber-400 flex items-center justify-center">
              <Settings className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-black text-[#0D47A1] dark:text-white">
            {t("superAdmin.whiteLabelValue")}
          </p>
          <span className="text-[11px] text-slate-500 dark:text-slate-400">
            {t("superAdmin.whiteLabelSub")}
          </span>
        </div>
      </div>

      {/* Live Presence, Approved Leave Days & Missed Classes Summary Row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white dark:bg-[#0F1F3D] p-5 rounded-2xl border border-[#90CAF9]/60 dark:border-[#1E3A6D] shadow-soft flex items-center justify-between gap-3">
          <div>
            <span className="text-xs font-bold text-slate-500 dark:text-slate-400">
              {t("attendanceCounters.onlineUsersNow")}
            </span>
            <p className="text-2xl font-black text-emerald-700 dark:text-emerald-400 mt-1">
              {formatNumber(onlineCount || stats.onlineUsersCount || 0)}
            </p>
          </div>
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 text-[11px] font-bold text-emerald-700 dark:text-emerald-300">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span>{t("presence.online")}</span>
          </span>
        </div>

        <div className="bg-white dark:bg-[#0F1F3D] p-5 rounded-2xl border border-[#90CAF9]/60 dark:border-[#1E3A6D] shadow-soft space-y-1">
          <span className="text-xs font-bold text-slate-500 dark:text-slate-400">
            {t("attendanceCounters.instituteLeaveDays")}
          </span>
          <p className="text-2xl font-black text-amber-700 dark:text-amber-400">
            {formatNumber(stats.totalApprovedLeaveDays || 0)}{" "}
            <span className="text-xs font-bold text-slate-500 dark:text-slate-400">
              {t("attendanceCounters.daysUnit")}
            </span>
          </p>
          <span className="text-[11px] text-slate-500 dark:text-slate-400 block">
            {t("attendanceCounters.teacherStudentSplit", {
              teachers: formatNumber(stats.teacherApprovedLeaveDays || 0),
              students: formatNumber(stats.studentApprovedLeaveDays || 0),
            })}
          </span>
        </div>

        <div className="bg-white dark:bg-[#0F1F3D] p-5 rounded-2xl border border-[#90CAF9]/60 dark:border-[#1E3A6D] shadow-soft space-y-1">
          <span className="text-xs font-bold text-slate-500 dark:text-slate-400">
            {t("attendanceCounters.instituteMissedClasses")}
          </span>
          <p className="text-2xl font-black text-rose-700 dark:text-rose-400">
            {formatNumber(stats.totalMissedClasses || 0)}{" "}
            <span className="text-xs font-bold text-slate-500 dark:text-slate-400">
              {t("attendanceCounters.classesUnit")}
            </span>
          </p>
          <span className="text-[11px] text-slate-500 dark:text-slate-400 block">
            {t("attendanceCounters.teacherStudentSplit", {
              teachers: formatNumber(stats.teacherMissedClasses || 0),
              students: formatNumber(stats.studentMissedClasses || 0),
            })}
          </span>
        </div>
      </div>

      {/* TAB 1: Overview & Shortcuts */}
      {activeTab === "overview" && (
        <div className="space-y-6">
          <div className="bg-white dark:bg-[#0F1F3D] rounded-2xl p-6 border border-[#90CAF9]/60 dark:border-[#1E3A6D] shadow-soft space-y-4">
            <h2 className="text-base font-black text-[#0D47A1] dark:text-white">
              {t("superAdmin.modulesHeading")}
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <Link
                href="/dashboard/admin/academics/students-management/admissions"
                className="p-4 rounded-xl border border-slate-200 dark:border-[#1E3A6D] bg-white dark:bg-[#13264A] hover:border-[#2196F3] hover:bg-[#E3F2FD]/40 dark:hover:bg-[#162C54] transition group"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-[#E3F2FD] dark:bg-[#162C54] text-[#2196F3] dark:text-[#64B5F6] flex items-center justify-center font-bold shrink-0">
                    <BookOpen className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-xs font-black text-[#0D47A1] dark:text-white group-hover:text-[#2196F3] dark:group-hover:text-[#64B5F6]">
                      {t("superAdmin.modEnrollTitle")}
                    </p>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">
                      {t("superAdmin.modEnrollSub")}
                    </p>
                  </div>
                </div>
              </Link>

              <Link
                href="/dashboard/admin/academics/teachers-management/applications"
                className="p-4 rounded-xl border border-slate-200 dark:border-[#1E3A6D] bg-white dark:bg-[#13264A] hover:border-[#2196F3] hover:bg-[#E3F2FD]/40 dark:hover:bg-[#162C54] transition group"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-[#E3F2FD] dark:bg-[#162C54] text-[#2196F3] dark:text-[#64B5F6] flex items-center justify-center font-bold shrink-0">
                    <Briefcase className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-xs font-black text-[#0D47A1] dark:text-white group-hover:text-[#2196F3] dark:group-hover:text-[#64B5F6]">
                      {t("superAdmin.modTeacherTitle")}
                    </p>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">
                      {t("superAdmin.modTeacherSub")}
                    </p>
                  </div>
                </div>
              </Link>

              <Link
                href="/dashboard/super-admin/admins"
                className="p-4 rounded-xl border border-slate-200 dark:border-[#1E3A6D] bg-white dark:bg-[#13264A] hover:border-[#2196F3] hover:bg-[#E3F2FD]/40 dark:hover:bg-[#162C54] transition group text-start cursor-pointer"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-purple-50 dark:bg-purple-950/50 text-purple-600 dark:text-purple-400 flex items-center justify-center font-bold shrink-0">
                    <ShieldCheck className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-xs font-black text-[#0D47A1] dark:text-white group-hover:text-[#2196F3] dark:group-hover:text-[#64B5F6]">
                      {t("superAdmin.modAdminsTitle")}
                    </p>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">
                      {t("superAdmin.modAdminsSub")}
                    </p>
                  </div>
                </div>
              </Link>
            </div>
          </div>

          {/* Security & Architectural Highlights */}
          <div className="card-ice border border-[#90CAF9] dark:border-[#1E3A6D] p-6 space-y-3">
            <h3 className="text-sm font-black text-[#0D47A1] dark:text-white flex items-center gap-2">
              <Lock className="w-4 h-4 text-[#2196F3] dark:text-[#64B5F6]" />
              {t("superAdmin.archHeading")}
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs text-slate-700 dark:text-slate-300">
              <div className="p-3 bg-white dark:bg-[#0F1F3D] rounded-xl border border-slate-200 dark:border-[#1E3A6D] space-y-1">
                <p className="font-bold text-[#0D47A1] dark:text-[#90CAF9]">
                  {t("superAdmin.arch1Title")}
                </p>
                <p className="text-slate-500 dark:text-slate-400">{t("superAdmin.arch1Desc")}</p>
              </div>

              <div className="p-3 bg-white dark:bg-[#0F1F3D] rounded-xl border border-slate-200 dark:border-[#1E3A6D] space-y-1">
                <p className="font-bold text-[#0D47A1] dark:text-[#90CAF9]">
                  {t("superAdmin.arch2Title")}
                </p>
                <p className="text-slate-500 dark:text-slate-400">{t("superAdmin.arch2Desc")}</p>
              </div>

              <div className="p-3 bg-white dark:bg-[#0F1F3D] rounded-xl border border-slate-200 dark:border-[#1E3A6D] space-y-1">
                <p className="font-bold text-[#0D47A1] dark:text-[#90CAF9]">
                  {t("superAdmin.arch3Title")}
                </p>
                <p className="text-slate-500 dark:text-slate-400">{t("superAdmin.arch3Desc")}</p>
              </div>

              <div className="p-3 bg-white dark:bg-[#0F1F3D] rounded-xl border border-slate-200 dark:border-[#1E3A6D] space-y-1">
                <p className="font-bold text-[#0D47A1] dark:text-[#90CAF9]">
                  {t("superAdmin.arch4Title")}
                </p>
                <p className="text-slate-500 dark:text-slate-400">{t("superAdmin.arch4Desc")}</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: Admin & Privilege Management */}
      {activeTab === "admins" && (
        <div className="card-white space-y-4 p-5!">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-bold text-[#0D47A1] dark:text-white flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-purple-600 dark:text-purple-400" />
                {t("superAdmin.adminsHeading")}
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                {t("superAdmin.adminsDesc")}
              </p>
            </div>
            <button
              onClick={fetchAdminUsers}
              disabled={loadingAdmins}
              className="btn-outline py-1 px-2.5 text-xs flex items-center gap-1 cursor-pointer shrink-0"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loadingAdmins ? "animate-spin" : ""}`} />
              <span>{t("common.refresh")}</span>
            </button>
          </div>

          <div className="table-wrapper">
            <table className="table-element">
              <thead className="table-head">
                <tr>
                  <th className="table-th">{t("superAdmin.colAdminName")}</th>
                  <th className="table-th">{t("superAdmin.colEmail")}</th>
                  <th className="table-th">{t("superAdmin.colCurrentRole")}</th>
                  <th className="table-th text-center">{t("superAdmin.colAccountStatus")}</th>
                  <th className="table-th text-end">{t("superAdmin.colActions")}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#90CAF9]/30 dark:divide-[#1E3A6D]">
                {adminUsers.length === 0 ? (
                  <tr>
                    <td
                      colSpan={5}
                      className="text-center py-8 text-xs text-slate-500 dark:text-slate-400 font-medium"
                    >
                      {loadingAdmins ? t("superAdmin.loadingAdmins") : t("superAdmin.noAdmins")}
                    </td>
                  </tr>
                ) : (
                  adminUsers.map((admin) => {
                    const adminId = admin._id || admin.id;
                    const isSuperAdmin = admin.role === "super_admin";
                    const isSuspended = admin.status === "suspended";
                    const roleMeta = getRoleDisplay(admin.role);

                    return (
                      <tr key={adminId} className="hover:bg-[#E3F2FD]/20 dark:hover:bg-[#13264A]">
                        <td className="table-td font-semibold text-[#0D47A1] dark:text-white">
                          <div className="flex items-center gap-1.5">
                            <CountryFlag
                              country={admin.country}
                              countryCode={admin.countryCode}
                              nationality={admin.nationality}
                              phone={admin.phone}
                              size="xs"
                            />
                            <span>{admin.name}</span>
                          </div>
                        </td>
                        <td className="table-td text-slate-600 dark:text-slate-300" dir="ltr">
                          {admin.email}
                        </td>
                        <td className="table-td">
                          <span className={roleMeta.badgeClass}>{roleMeta.label}</span>
                        </td>
                        <td className="table-td text-center">
                          <span className={isSuspended ? "badge-suspended" : "badge-active"}>
                            {isSuspended
                              ? t("superAdmin.statusSuspended")
                              : t("superAdmin.statusActive")}
                          </span>
                        </td>
                        <td className="table-td text-end">
                          <div className="flex items-center justify-end gap-2 flex-wrap">
                            <button
                              type="button"
                              onClick={() => setInspectPaymentAdmin(admin)}
                              className="inline-flex items-center gap-1 py-1 px-2.5 rounded-lg bg-[#E3F2FD] dark:bg-[#162C54] hover:bg-[#0D47A1] dark:hover:bg-[#2196F3] text-[#0D47A1] dark:text-[#90CAF9] hover:text-white font-bold text-[11px] border border-[#90CAF9]/80 dark:border-[#244785] transition cursor-pointer"
                              title={t("superAdmin.paymentInfoTitle")}
                            >
                              <Wallet className="w-3 h-3" />
                              <span>{t("superAdmin.paymentInfoBtn")}</span>
                            </button>

                            {isSuperAdmin ? (
                              <button
                                onClick={() => {
                                  setTargetAdminForRole(admin);
                                  setNewRoleConfirm("admin");
                                }}
                                className="btn-outline py-1 px-2 text-[11px] cursor-pointer"
                                title={t("superAdmin.demoteTitle")}
                              >
                                {t("superAdmin.demoteBtn")}
                              </button>
                            ) : (
                              <button
                                onClick={() => {
                                  setTargetAdminForRole(admin);
                                  setNewRoleConfirm("super_admin");
                                }}
                                className="py-1 px-2 rounded bg-purple-600 hover:bg-purple-700 text-white font-bold text-[11px] transition cursor-pointer"
                                title={t("superAdmin.promoteTitle")}
                              >
                                {t("superAdmin.promoteBtn")}
                              </button>
                            )}

                            <button
                              onClick={() => handleToggleAdminStatus(adminId, admin.status)}
                              className={`py-1 px-2 rounded text-[11px] font-bold transition cursor-pointer ${
                                isSuspended
                                  ? "bg-emerald-600 hover:bg-emerald-700 text-white"
                                  : "bg-rose-600 hover:bg-rose-700 text-white"
                              }`}
                            >
                              {isSuspended
                                ? t("superAdmin.activateBtn")
                                : t("superAdmin.suspendBtn")}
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
      )}

      {/* TAB 3: System Security & Audit Log Stream */}
      {activeTab === "audit-logs" && (
        <div id="audit-logs" className="card-white space-y-4 p-5!">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-black text-[#0D47A1] dark:text-white flex items-center gap-2">
                <History className="w-4 h-4 text-[#2196F3] dark:text-[#64B5F6]" />
                {t("superAdmin.auditHeading")}
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                {t("superAdmin.auditDesc")}
              </p>
            </div>
            <button
              onClick={fetchAuditLogs}
              disabled={loadingLogs}
              className="btn-outline py-1 px-2.5 text-xs flex items-center gap-1 cursor-pointer self-start sm:self-auto"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loadingLogs ? "animate-spin" : ""}`} />
              <span>{t("common.refresh")}</span>
            </button>
          </div>

          {/* Filter Bar */}
          <div className="bg-[#E3F2FD]/40 dark:bg-[#13264A] p-3 rounded-xl border border-[#90CAF9]/50 dark:border-[#1E3A6D] flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-2 flex-1 min-w-[200px]">
              <Search className="w-4 h-4 text-slate-400 shrink-0" />
              <input
                type="text"
                placeholder={t("superAdmin.searchEmailPlaceholder")}
                value={logSearchEmail}
                onChange={(e) => setLogSearchEmail(e.target.value)}
                className="form-input text-xs py-1.5 w-full"
              />
            </div>

            <div className="flex items-center gap-2 flex-wrap">
              <Filter className="w-4 h-4 text-slate-400 shrink-0" />
              <select
                value={logFilterAction}
                onChange={(e) => setLogFilterAction(e.target.value)}
                className="form-select text-xs py-1.5 h-auto"
              >
                <option value="all">{t("superAdmin.allActionsOption")}</option>
                <option value="USER_ROLE_UPDATED">{t("superAdmin.actionUserRoleUpdated")}</option>
                <option value="USER_STATUS_TOGGLED">{t("superAdmin.actionUserStatusToggled")}</option>
                <option value="COURSE_ENROLLMENT_APPROVED">{t("superAdmin.actionEnrollmentApproved")}</option>
                <option value="COURSE_ENROLLMENT_REJECTED">{t("superAdmin.actionEnrollmentRejected")}</option>
                <option value="TEACHER_APPLICATION_APPROVED">{t("superAdmin.actionTeacherAppApproved")}</option>
                <option value="TEACHER_APPLICATION_REJECTED">{t("superAdmin.actionTeacherAppRejected")}</option>
                <option value="ATTENDANCE_RECORDED">{t("superAdmin.actionAttendanceRecorded")}</option>
                <option value="LEAVE_POLICY_UPDATED">{t("superAdmin.actionLeavePolicyUpdated")}</option>
              </select>

              <button onClick={fetchAuditLogs} className="btn-primary py-1.5 px-3 text-xs">
                {t("superAdmin.applyFilterBtn")}
              </button>
            </div>
          </div>

          <div className="table-wrapper">
            <table className="table-element">
              <thead className="table-head">
                <tr>
                  <th className="table-th">{t("superAdmin.colAction")}</th>
                  <th className="table-th">{t("superAdmin.colActor")}</th>
                  <th className="table-th">{t("superAdmin.colTarget")}</th>
                  <th className="table-th">{t("superAdmin.colDetails")}</th>
                  <th className="table-th">{t("superAdmin.colTimestamp")}</th>
                  <th className="table-th">{t("superAdmin.colIp")}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#90CAF9]/30 dark:divide-[#1E3A6D]">
                {auditLogs.length > 0 ? (
                  auditLogs.map((log, idx) => (
                    <tr key={log._id || idx} className="hover:bg-[#E3F2FD]/20 dark:hover:bg-[#13264A]">
                      <td className="table-td">
                        <span className="badge-admin font-mono text-[10px]">{log.action}</span>
                      </td>
                      <td className="table-td">
                        <p className="font-bold text-xs text-[#0D47A1] dark:text-white">
                          {log.actor?.name || log.actor?.email}
                        </p>
                        <span className="text-[10px] text-slate-500 dark:text-slate-400 font-mono" dir="ltr">
                          {log.actor?.email} ({log.actor?.role})
                        </span>
                      </td>
                      <td className="table-td text-xs text-slate-700 dark:text-slate-300 font-medium">
                        {log.target?.name || log.target?.type || t("superAdmin.targetGeneral")}
                      </td>
                      <td className="table-td text-[11px] text-slate-600 dark:text-slate-400 font-mono" dir="ltr">
                        {typeof log.details === "object" ? JSON.stringify(log.details) : log.details}
                      </td>
                      <td className="table-td text-xs text-slate-500 dark:text-slate-400">
                        {log.timestamp
                          ? formatDate(log.timestamp, { dateStyle: "short", timeStyle: "short" })
                          : t("superAdmin.justNow")}
                      </td>
                      <td className="table-td text-[10px] font-mono text-slate-400 dark:text-slate-500" dir="ltr">
                        {log.ip || "127.0.0.1"}
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td
                      colSpan={6}
                      className="text-center py-6 text-xs text-slate-500 dark:text-slate-400"
                    >
                      {t("superAdmin.noAuditLogs")}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 4: Institutional White-Label Settings */}
      {activeTab === "settings" && (
        <div id="settings" className="space-y-6">
          <div className="card-white p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-200 dark:border-[#1E3A6D]">
              <div>
                <h2 className="text-base font-black text-[#0D47A1] dark:text-white flex items-center gap-2">
                  <Settings className="w-4 h-4 text-[#2196F3] dark:text-[#64B5F6]" />
                  {t("superAdmin.configHeading")}
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  {t("superAdmin.configDesc")}
                </p>
              </div>
              <span className="badge-active">{t("superAdmin.singleSourceBadge")}</span>
            </div>

            {/* Institution Identity Card */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              <div className="bg-[#E3F2FD]/40 dark:bg-[#13264A] p-4 rounded-xl border border-[#90CAF9]/60 dark:border-[#1E3A6D] space-y-2">
                <span className="font-bold text-[#0D47A1] dark:text-white flex items-center gap-1.5 text-sm">
                  <Building className="w-4 h-4 text-[#2196F3] dark:text-[#64B5F6]" />
                  {t("superAdmin.identityCardTitle")}
                </span>
                <div className="space-y-1 text-slate-700 dark:text-slate-300">
                  <p>
                    <span className="font-semibold text-slate-500 dark:text-slate-400">
                      {t("superAdmin.labelBnName")}
                    </span>{" "}
                    {siteConfig.identity?.name?.bn || t("superAdmin.notProvided")}
                  </p>
                  <p>
                    <span className="font-semibold text-slate-500 dark:text-slate-400">
                      {t("superAdmin.labelEnName")}
                    </span>{" "}
                    {siteConfig.identity?.name?.en || t("superAdmin.notProvided")}
                  </p>
                  <p>
                    <span className="font-semibold text-slate-500 dark:text-slate-400">
                      {t("superAdmin.labelShortBn")}
                    </span>{" "}
                    {siteConfig.identity?.name?.shortBn || t("superAdmin.notProvided")}
                  </p>
                  <p>
                    <span className="font-semibold text-slate-500 dark:text-slate-400">
                      {t("superAdmin.labelShortEn")}
                    </span>{" "}
                    {siteConfig.identity?.name?.shortEn || t("superAdmin.notProvided")}
                  </p>
                  <p>
                    <span className="font-semibold text-slate-500 dark:text-slate-400">
                      {t("superAdmin.labelEstablished")}
                    </span>{" "}
                    {siteConfig.identity?.establishedYear || t("superAdmin.notProvided")}
                  </p>
                </div>
              </div>

              {/* Leadership */}
              <div className="bg-[#E3F2FD]/40 dark:bg-[#13264A] p-4 rounded-xl border border-[#90CAF9]/60 dark:border-[#1E3A6D] space-y-2">
                <span className="font-bold text-[#0D47A1] dark:text-white flex items-center gap-1.5 text-sm">
                  <Users className="w-4 h-4 text-[#2196F3] dark:text-[#64B5F6]" />
                  {t("superAdmin.leadershipCardTitle")}
                </span>
                <div className="space-y-1 text-slate-700 dark:text-slate-300">
                  <p>
                    <span className="font-semibold text-slate-500 dark:text-slate-400">
                      {t("superAdmin.labelChairman")}
                    </span>{" "}
                    {lang === "bn"
                      ? siteConfig.identity?.leadership?.chairman?.name || t("superAdmin.notProvided")
                      : siteConfig.identity?.leadership?.chairman?.nameEn ||
                        siteConfig.identity?.leadership?.chairman?.name ||
                        t("superAdmin.notProvided")}
                  </p>
                  <p>
                    <span className="font-semibold text-slate-500 dark:text-slate-400">
                      {t("superAdmin.labelFounder")}
                    </span>{" "}
                    {lang === "bn"
                      ? siteConfig.identity?.founder?.name || t("superAdmin.notProvided")
                      : siteConfig.identity?.founder?.nameEn ||
                        siteConfig.identity?.founder?.name ||
                        t("superAdmin.notProvided")}
                  </p>
                  {siteConfig.identity?.leadership?.generalSecretary?.name && (
                    <p>
                      <span className="font-semibold text-slate-500 dark:text-slate-400">
                        {t("superAdmin.labelGenSec")}
                      </span>{" "}
                      {siteConfig.identity.leadership.generalSecretary.name}
                    </p>
                  )}
                  <p>
                    <span className="font-semibold text-slate-500 dark:text-slate-400">
                      {t("superAdmin.labelFaculty")}
                    </span>{" "}
                    {(lang === "bn"
                      ? siteConfig.identity?.leadership?.facultyOverview?.bn
                      : siteConfig.identity?.leadership?.facultyOverview?.en ||
                        siteConfig.identity?.leadership?.facultyOverview?.bn) ||
                      t("superAdmin.notProvided")}
                  </p>
                </div>
              </div>

              {/* Contact Information */}
              <div className="bg-[#E3F2FD]/40 dark:bg-[#13264A] p-4 rounded-xl border border-[#90CAF9]/60 dark:border-[#1E3A6D] space-y-2">
                <span className="font-bold text-[#0D47A1] dark:text-white flex items-center gap-1.5 text-sm">
                  <Phone className="w-4 h-4 text-[#2196F3] dark:text-[#64B5F6]" />
                  {t("superAdmin.contactCardTitle")}
                </span>
                <div className="space-y-1 text-slate-700 dark:text-slate-300">
                  <p>
                    <span className="font-semibold text-slate-500 dark:text-slate-400">
                      {t("superAdmin.labelMainPhone")}
                    </span>{" "}
                    <span dir="ltr">{siteConfig.contact?.phone || t("superAdmin.notProvided")}</span>
                  </p>
                  <p>
                    <span className="font-semibold text-slate-500 dark:text-slate-400">
                      {t("superAdmin.labelWhatsapp")}
                    </span>{" "}
                    <span dir="ltr">{siteConfig.contact?.whatsapp || t("superAdmin.notProvided")}</span>
                  </p>
                  <p>
                    <span className="font-semibold text-slate-500 dark:text-slate-400">
                      {t("superAdmin.labelSupportHours")}
                    </span>{" "}
                    {(lang === "bn"
                      ? siteConfig.contact?.supportHours?.bn
                      : siteConfig.contact?.supportHours?.en ||
                        siteConfig.contact?.supportHours?.bn) || t("superAdmin.notProvided")}
                  </p>
                  <p>
                    <span className="font-semibold text-slate-500 dark:text-slate-400">
                      {t("superAdmin.labelEmail")}
                    </span>{" "}
                    <span dir="ltr">{siteConfig.contact?.email || t("superAdmin.notProvided")}</span>
                  </p>
                  <p className="break-all">
                    <span className="font-semibold text-slate-500 dark:text-slate-400">
                      {t("superAdmin.labelWhatsappUrl")}
                    </span>{" "}
                    <span dir="ltr">
                      {siteConfig.contact?.socialLinks?.whatsapp ||
                        siteConfig.contact?.whatsappUrl ||
                        t("superAdmin.notProvided")}
                    </span>
                  </p>
                </div>
              </div>

              {/* Online Institutional Presence / Campus */}
              <div className="bg-[#E3F2FD]/40 dark:bg-[#13264A] p-4 rounded-xl border border-[#90CAF9]/60 dark:border-[#1E3A6D] space-y-2">
                <span className="font-bold text-[#0D47A1] dark:text-white flex items-center gap-1.5 text-sm">
                  <MapPin className="w-4 h-4 text-[#2196F3] dark:text-[#64B5F6]" />
                  {t("superAdmin.presenceCardTitle")}
                </span>
                <div className="space-y-1 text-slate-700 dark:text-slate-300">
                  {siteConfig.contact?.address ? (
                    <>
                      <p>
                        <span className="font-semibold text-slate-500 dark:text-slate-400">
                          {t("superAdmin.labelCampus")}
                        </span>{" "}
                        {siteConfig.contact.address.campus || t("superAdmin.notProvided")}
                      </p>
                      <p>
                        <span className="font-semibold text-slate-500 dark:text-slate-400">
                          {t("superAdmin.labelRegion")}
                        </span>{" "}
                        {[siteConfig.contact.address.district, siteConfig.contact.address.division]
                          .filter(Boolean)
                          .join(", ") || t("superAdmin.notProvided")}
                      </p>
                      <p>
                        <span className="font-semibold text-slate-500 dark:text-slate-400">
                          {t("superAdmin.labelPostal")}
                        </span>{" "}
                        {siteConfig.contact.address.postalCode || t("superAdmin.notProvided")}
                      </p>
                      <p>
                        <span className="font-semibold text-slate-500 dark:text-slate-400">
                          {t("superAdmin.labelCountry")}
                        </span>{" "}
                        {siteConfig.contact.address.country || t("superAdmin.notProvided")}
                      </p>
                    </>
                  ) : (
                    <>
                      <p>
                        <span className="font-semibold text-slate-500 dark:text-slate-400">
                          {t("superAdmin.labelMode")}
                        </span>{" "}
                        {siteConfig.presence?.modeOfOperation || "100% Online"}
                      </p>
                      <p>
                        <span className="font-semibold text-slate-500 dark:text-slate-400">
                          {t("superAdmin.labelServiceArea")}
                        </span>{" "}
                        {siteConfig.presence?.serviceArea || "Worldwide"}
                      </p>
                      <p>
                        <span className="font-semibold text-slate-500 dark:text-slate-400">
                          {t("superAdmin.labelEnvironment")}
                        </span>{" "}
                        {siteConfig.presence?.learningEnvironment || t("superAdmin.notProvided")}
                      </p>
                      <p>
                        <span className="font-semibold text-slate-500 dark:text-slate-400">
                          {t("superAdmin.labelContactMethod")}
                        </span>{" "}
                        {siteConfig.presence?.contactMethod || t("superAdmin.notProvided")}
                      </p>
                    </>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Dynamic Institutional Leave Rules Customization */}
          <LeavePolicyManagerClient initialPolicy={initialLeavePolicy} readOnly={false} />
        </div>
      )}

      {/* Role Promotion/Demotion Confirmation Modal */}
      {targetAdminForRole && (
        <div className="modal-backdrop">
          <div className="modal-dialog max-w-md">
            <div className="modal-header">
              <div className="flex items-center gap-2 text-[#0D47A1] dark:text-white">
                <ShieldAlert className="w-5 h-5 text-purple-600 dark:text-purple-400" />
                <h3 className="font-bold text-base">{t("superAdmin.roleModalTitle")}</h3>
              </div>
              <button
                onClick={() => setTargetAdminForRole(null)}
                className="text-slate-400 hover:text-slate-600 dark:hover:text-white p-1 cursor-pointer"
                aria-label={t("common.close")}
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="modal-body space-y-3 text-xs">
              <p className="text-slate-700 dark:text-slate-200 leading-relaxed">
                {t("superAdmin.roleModalPrompt", {
                  name: targetAdminForRole.name,
                  email: targetAdminForRole.email,
                  role:
                    newRoleConfirm === "super_admin"
                      ? t("superAdmin.roleSuperAdminLabel")
                      : t("superAdmin.roleAdminLabel"),
                })}
              </p>
              <div className="p-3 bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/60 rounded-lg text-amber-800 dark:text-amber-200 text-[11px] space-y-1">
                <p className="font-bold flex items-center gap-1">
                  <AlertTriangle className="w-3.5 h-3.5" />
                  {t("superAdmin.roleWarnTitle")}
                </p>
                <p>{t("superAdmin.roleWarnDesc")}</p>
              </div>
            </div>

            <div className="modal-footer">
              <button
                onClick={() => setTargetAdminForRole(null)}
                className="btn-outline text-xs cursor-pointer"
              >
                {t("common.cancel")}
              </button>
              <button
                onClick={handleConfirmRoleChange}
                className="btn-primary text-xs flex items-center gap-1.5 cursor-pointer"
              >
                <Check className="w-3.5 h-3.5" />
                <span>{t("superAdmin.confirmChangeBtn")}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* PAYMENT ACCOUNT DETAILS MODAL (SUPER ADMIN INSPECTION FOR SALARY DISBURSEMENT) */}
      {inspectPaymentAdmin && (
        <div
          className="fixed inset-0 z-50 bg-[#072B66]/65 dark:bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setInspectPaymentAdmin(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white dark:bg-[#0F1F3D] rounded-3xl max-w-lg w-full max-h-[90vh] overflow-y-auto border border-[#90CAF9]/80 dark:border-[#1E3A6D] shadow-2xl"
          >
            <div className="relative overflow-hidden bg-gradient-to-br from-[#072B66] via-[#0D47A1] to-[#1565C0] px-6 py-5 text-white flex items-center justify-between gap-3">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-lattice-dark opacity-70"
              />
              <div className="relative z-10 min-w-0">
                <span className="inline-flex items-center gap-1 text-[10px] font-bold text-[#90CAF9] uppercase tracking-wider">
                  <Wallet className="w-3 h-3" />
                  <span>{t("superAdmin.paymentModalBadge")}</span>
                </span>
                <h3 className="text-base sm:text-lg font-extrabold text-white truncate mt-0.5">
                  {inspectPaymentAdmin.name}
                </h3>
                <p className="text-[11px] text-[#E3F2FD]/85 font-ubuntu-sans truncate" dir="ltr">
                  {inspectPaymentAdmin.email}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setInspectPaymentAdmin(null)}
                className="relative z-10 p-1.5 rounded-xl bg-white/15 hover:bg-white/25 text-white transition cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 space-y-4 text-xs">
              {inspectPaymentAdmin.paymentDetails &&
              (inspectPaymentAdmin.paymentDetails.bank?.bankName ||
                inspectPaymentAdmin.paymentDetails.bank?.accountNumber ||
                inspectPaymentAdmin.paymentDetails.mfs?.bkash ||
                inspectPaymentAdmin.paymentDetails.mfs?.nagad ||
                inspectPaymentAdmin.paymentDetails.mfs?.rocket ||
                inspectPaymentAdmin.paymentDetails.otherGateway) ? (
                <>
                  {(inspectPaymentAdmin.paymentDetails.bank?.bankName ||
                    inspectPaymentAdmin.paymentDetails.bank?.accountNumber) && (
                    <div className="rounded-2xl bg-[#F4F9FF] dark:bg-[#13264A] border border-[#90CAF9]/75 dark:border-[#1E3A6D] p-4 space-y-2.5">
                      <h4 className="font-extrabold text-[#072B66] dark:text-white flex items-center gap-1.5">
                        <Landmark className="w-4 h-4 text-[#2196F3] dark:text-[#64B5F6]" />
                        <span>{t("superAdmin.bankSectionTitle")}</span>
                      </h4>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-[11px]">
                        <div className="rounded-xl bg-white dark:bg-[#0B1730] border border-[#90CAF9]/50 dark:border-[#1E3A6D] p-2.5">
                          <span className="text-slate-400 block">{t("superAdmin.bankName")}</span>
                          <span className="font-bold text-[#072B66] dark:text-white">
                            {inspectPaymentAdmin.paymentDetails.bank?.bankName || "—"}
                          </span>
                        </div>
                        <div className="rounded-xl bg-white dark:bg-[#0B1730] border border-[#90CAF9]/50 dark:border-[#1E3A6D] p-2.5">
                          <span className="text-slate-400 block">{t("superAdmin.branchName")}</span>
                          <span className="font-bold text-[#072B66] dark:text-white">
                            {inspectPaymentAdmin.paymentDetails.bank?.branchName || "—"}
                          </span>
                        </div>
                        <div className="rounded-xl bg-white dark:bg-[#0B1730] border border-[#90CAF9]/50 dark:border-[#1E3A6D] p-2.5">
                          <span className="text-slate-400 block">
                            {t("superAdmin.accountHolder")}
                          </span>
                          <span className="font-bold text-[#072B66] dark:text-white">
                            {inspectPaymentAdmin.paymentDetails.bank?.accountHolderName || "—"}
                          </span>
                        </div>
                        <div className="rounded-xl bg-white dark:bg-[#0B1730] border border-[#90CAF9]/50 dark:border-[#1E3A6D] p-2.5 flex items-center justify-between gap-2">
                          <div className="min-w-0">
                            <span className="text-slate-400 block">
                              {t("superAdmin.accountNumber")}
                            </span>
                            <span
                              className="font-mono font-extrabold text-[#0D47A1] dark:text-[#90CAF9] break-all"
                              dir="ltr"
                            >
                              {inspectPaymentAdmin.paymentDetails.bank?.accountNumber || "—"}
                            </span>
                          </div>
                          {inspectPaymentAdmin.paymentDetails.bank?.accountNumber && (
                            <button
                              type="button"
                              onClick={() =>
                                handleCopyPaymentValue(
                                  inspectPaymentAdmin.paymentDetails.bank.accountNumber,
                                  "adm-bank"
                                )
                              }
                              className="p-1.5 rounded-lg bg-[#E3F2FD] dark:bg-[#162C54] text-[#0D47A1] dark:text-[#90CAF9] cursor-pointer shrink-0"
                            >
                              {copiedPaymentKey === "adm-bank" ? (
                                <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                              ) : (
                                <Copy className="w-3.5 h-3.5" />
                              )}
                            </button>
                          )}
                        </div>
                        {inspectPaymentAdmin.paymentDetails.bank?.routingNumber && (
                          <div className="sm:col-span-2 rounded-xl bg-white dark:bg-[#0B1730] border border-[#90CAF9]/50 dark:border-[#1E3A6D] p-2.5">
                            <span className="text-slate-400 block">
                              {t("superAdmin.routingNumber")}
                            </span>
                            <span
                              className="font-mono font-bold text-[#072B66] dark:text-white"
                              dir="ltr"
                            >
                              {inspectPaymentAdmin.paymentDetails.bank.routingNumber}
                            </span>
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  {(inspectPaymentAdmin.paymentDetails.mfs?.bkash ||
                    inspectPaymentAdmin.paymentDetails.mfs?.nagad ||
                    inspectPaymentAdmin.paymentDetails.mfs?.rocket) && (
                    <div className="rounded-2xl bg-[#F4F9FF] dark:bg-[#13264A] border border-[#90CAF9]/75 dark:border-[#1E3A6D] p-4 space-y-2.5">
                      <h4 className="font-extrabold text-[#072B66] dark:text-white">
                        {t("superAdmin.mfsSectionTitle")}
                      </h4>
                      <div className="space-y-2">
                        {inspectPaymentAdmin.paymentDetails.mfs?.bkash && (
                          <div className="rounded-xl bg-white dark:bg-[#0B1730] border border-[#90CAF9]/50 dark:border-[#1E3A6D] px-3 py-2 flex items-center justify-between">
                            <div>
                              <span className="text-[10px] font-bold text-pink-700 dark:text-pink-400 block">
                                bKash (
                                {inspectPaymentAdmin.paymentDetails.mfs?.bkashType || "Personal"})
                              </span>
                              <span
                                className="font-mono font-extrabold text-[#072B66] dark:text-white"
                                dir="ltr"
                              >
                                {inspectPaymentAdmin.paymentDetails.mfs.bkash}
                              </span>
                            </div>
                            <button
                              type="button"
                              onClick={() =>
                                handleCopyPaymentValue(
                                  inspectPaymentAdmin.paymentDetails.mfs.bkash,
                                  "adm-bkash"
                                )
                              }
                              className="p-1.5 rounded-lg bg-[#E3F2FD] dark:bg-[#162C54] text-[#0D47A1] dark:text-[#90CAF9] cursor-pointer"
                            >
                              {copiedPaymentKey === "adm-bkash" ? (
                                <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                              ) : (
                                <Copy className="w-3.5 h-3.5" />
                              )}
                            </button>
                          </div>
                        )}
                        {inspectPaymentAdmin.paymentDetails.mfs?.nagad && (
                          <div className="rounded-xl bg-white dark:bg-[#0B1730] border border-[#90CAF9]/50 dark:border-[#1E3A6D] px-3 py-2 flex items-center justify-between">
                            <div>
                              <span className="text-[10px] font-bold text-orange-700 dark:text-orange-400 block">
                                Nagad
                              </span>
                              <span
                                className="font-mono font-extrabold text-[#072B66] dark:text-white"
                                dir="ltr"
                              >
                                {inspectPaymentAdmin.paymentDetails.mfs.nagad}
                              </span>
                            </div>
                            <button
                              type="button"
                              onClick={() =>
                                handleCopyPaymentValue(
                                  inspectPaymentAdmin.paymentDetails.mfs.nagad,
                                  "adm-nagad"
                                )
                              }
                              className="p-1.5 rounded-lg bg-[#E3F2FD] dark:bg-[#162C54] text-[#0D47A1] dark:text-[#90CAF9] cursor-pointer"
                            >
                              {copiedPaymentKey === "adm-nagad" ? (
                                <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                              ) : (
                                <Copy className="w-3.5 h-3.5" />
                              )}
                            </button>
                          </div>
                        )}
                        {inspectPaymentAdmin.paymentDetails.mfs?.rocket && (
                          <div className="rounded-xl bg-white dark:bg-[#0B1730] border border-[#90CAF9]/50 dark:border-[#1E3A6D] px-3 py-2 flex items-center justify-between">
                            <div>
                              <span className="text-[10px] font-bold text-purple-700 dark:text-purple-400 block">
                                Rocket
                              </span>
                              <span
                                className="font-mono font-extrabold text-[#072B66] dark:text-white"
                                dir="ltr"
                              >
                                {inspectPaymentAdmin.paymentDetails.mfs.rocket}
                              </span>
                            </div>
                            <button
                              type="button"
                              onClick={() =>
                                handleCopyPaymentValue(
                                  inspectPaymentAdmin.paymentDetails.mfs.rocket,
                                  "adm-rocket"
                                )
                              }
                              className="p-1.5 rounded-lg bg-[#E3F2FD] dark:bg-[#162C54] text-[#0D47A1] dark:text-[#90CAF9] cursor-pointer"
                            >
                              {copiedPaymentKey === "adm-rocket" ? (
                                <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                              ) : (
                                <Copy className="w-3.5 h-3.5" />
                              )}
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  {inspectPaymentAdmin.paymentDetails.otherGateway && (
                    <div className="rounded-2xl bg-[#F4F9FF] dark:bg-[#13264A] border border-[#90CAF9]/75 dark:border-[#1E3A6D] p-4 space-y-1">
                      <span className="text-[11px] font-extrabold text-[#072B66] dark:text-white block">
                        {t("superAdmin.otherGatewayTitle")}
                      </span>
                      <p className="text-slate-700 dark:text-slate-300 whitespace-pre-line">
                        {inspectPaymentAdmin.paymentDetails.otherGateway}
                      </p>
                    </div>
                  )}
                </>
              ) : (
                <div className="rounded-2xl bg-[#F4F9FF] dark:bg-[#13264A] border border-dashed border-[#90CAF9] dark:border-[#244785] p-8 text-center space-y-2">
                  <Wallet className="w-8 h-8 text-[#90CAF9] dark:text-[#64B5F6] mx-auto" />
                  <p className="font-bold text-[#072B66] dark:text-white">
                    {t("superAdmin.noPaymentTitle")}
                  </p>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    {t("superAdmin.noPaymentDesc")}
                  </p>
                </div>
              )}

              <div className="pt-2 flex justify-end">
                <button
                  type="button"
                  onClick={() => setInspectPaymentAdmin(null)}
                  className="btn-outline py-2 px-4 text-xs cursor-pointer"
                >
                  {t("common.close")}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
