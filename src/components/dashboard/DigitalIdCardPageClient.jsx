"use client";

import { useState, useMemo } from "react";
import { CreditCard, Search, Users, UserCheck } from "lucide-react";
import DigitalIdCard from "@/components/shared/DigitalIdCard";
import { useLanguage } from "@/context/LanguageContext";

export default function DigitalIdCardPageClient({
  currentUser = null,
  isAdmin = false,
  directoryUsers = [],
}) {
  const { t } = useLanguage();
  const [selectedUser, setSelectedUser] = useState(currentUser);
  const [searchTerm, setSearchTerm] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");

  const activeDirectory = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return (Array.isArray(directoryUsers) ? directoryUsers : []).filter((u) => {
      if (String(u.status || "active").toLowerCase() === "pending") return false;
      if (roleFilter !== "all" && String(u.role || "").toLowerCase() !== roleFilter) {
        return false;
      }
      if (!q) return true;
      return (
        String(u.name || "").toLowerCase().includes(q) ||
        String(u.email || "").toLowerCase().includes(q) ||
        String(u.studentId || "").toLowerCase().includes(q) ||
        String(u.teacherId || "").toLowerCase().includes(q)
      );
    });
  }, [directoryUsers, searchTerm, roleFilter]);

  return (
    <div className="space-y-6 font-bornomala pb-10">
      {/* Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#072B66] via-[#0D47A1] to-[#1565C0] p-6 sm:p-7 text-white shadow-[0_18px_40px_-15px_rgba(13,71,161,0.26)]">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-lattice-dark opacity-70"
        />
        <div className="relative z-10 space-y-1.5">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 border border-white/20 px-3 py-0.5 text-[11px] font-bold text-[#E3F2FD]">
            <CreditCard className="w-3.5 h-3.5 text-[#90CAF9]" />
            <span>{t("idCard.badge")}</span>
          </span>
          <h1 className="text-xl sm:text-2xl font-black text-white">
            {t("idCard.pageTitle")}
          </h1>
          <p className="text-xs text-[#E3F2FD]/85 max-w-2xl">
            {t("idCard.pageSubtitle")}
          </p>
        </div>
      </div>

      {/* Admin Member Picker (allows printing ID cards for any active Student/Teacher/Admin) */}
      {isAdmin && directoryUsers.length > 0 && (
        <div className="rounded-3xl bg-white dark:bg-[#0F1F3D] border border-[#90CAF9]/75 dark:border-[#1E3A6D] p-5 space-y-3 shadow-xs">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-xs font-extrabold text-[#072B66] dark:text-white flex items-center gap-1.5">
              <Users className="w-4 h-4 text-[#2196F3]" />
              <span>{t("idCard.adminPickerTitle")}</span>
            </h2>
            <button
              type="button"
              onClick={() => setSelectedUser(currentUser)}
              className="text-xs font-bold text-[#2196F3] hover:underline inline-flex items-center gap-1 cursor-pointer"
            >
              <UserCheck className="w-3.5 h-3.5" />
              <span>{t("idCard.showMyCardBtn")}</span>
            </button>
          </div>

          <div className="flex flex-col sm:flex-row gap-2.5">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute start-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder={t("idCard.searchMemberPlaceholder")}
                className="w-full ps-9 pe-3 py-2 rounded-xl border border-[#90CAF9]/60 dark:border-[#244785] bg-[#F8FBFF] dark:bg-[#0B1730] text-xs text-slate-800 dark:text-slate-100 focus:outline-none focus:border-[#2196F3]"
              />
            </div>
            <select
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
              className="px-3 py-2 rounded-xl border border-[#90CAF9]/60 dark:border-[#244785] bg-white dark:bg-[#0B1730] text-xs font-bold text-[#072B66] dark:text-slate-100"
            >
              <option value="all">{t("studentsMgmt.filterAll")}</option>
              <option value="student">{t("idCard.roleStudent")}</option>
              <option value="teacher">{t("idCard.roleTeacher")}</option>
              <option value="admin">{t("idCard.roleAdmin")}</option>
              <option value="super_admin">{t("idCard.roleSuperAdmin")}</option>
            </select>
          </div>

          <div className="flex flex-wrap gap-2 max-h-36 overflow-y-auto pt-1">
            {activeDirectory.slice(0, 30).map((member) => {
              const isSelected =
                String(selectedUser?._id || selectedUser?.id || selectedUser?.email) ===
                String(member._id || member.id || member.email);
              return (
                <button
                  key={member._id || member.id || member.email}
                  type="button"
                  onClick={() => setSelectedUser(member)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition cursor-pointer ${
                    isSelected
                      ? "bg-[#0D47A1] text-white border-[#0D47A1]"
                      : "bg-[#F4F9FF] dark:bg-[#13264A] text-[#072B66] dark:text-slate-200 border-[#90CAF9]/60 dark:border-[#244785] hover:bg-[#E3F2FD]"
                  }`}
                >
                  {member.name}{" "}
                  {member.studentId || member.teacherId ? (
                    <span dir="ltr" className="opacity-75 font-mono text-[10px]">
                      ({member.studentId || member.teacherId})
                    </span>
                  ) : null}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Printable Digital ID Card */}
      <div className="rounded-3xl bg-white dark:bg-[#0F1F3D] border border-[#90CAF9]/75 dark:border-[#1E3A6D] p-5 sm:p-6 shadow-xs">
        <DigitalIdCard user={selectedUser || currentUser} showControls />
      </div>
    </div>
  );
}
