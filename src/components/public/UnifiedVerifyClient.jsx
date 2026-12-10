"use client";
/* eslint-disable @next/next/no-img-element */

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  ShieldCheck,
  ShieldAlert,
  Award,
  CreditCard,
  FileText,
  Search,
  CheckCircle2,
  Calendar,
  BookOpen,
  User,
  Droplets,
  Globe2,
  ArrowLeft,
  Clock,
} from "lucide-react";
import { siteConfig } from "@/config/siteConfig";
import { useLanguage } from "@/context/LanguageContext";

export default function UnifiedVerifyClient({ serial = "", verification = null }) {
  const router = useRouter();
  const { lang, t, formatNumber } = useLanguage();
  const [lookupInput, setLookupInput] = useState(serial || "");

  const isVerified = Boolean(verification?.verified && verification?.record);
  const type = verification?.type || "";
  const record = verification?.record || null;

  const handleLookupSubmit = (e) => {
    e.preventDefault();
    const cleaned = lookupInput.trim();
    if (!cleaned) return;
    router.push(`/verify/${encodeURIComponent(cleaned)}`);
  };

  return (
    <div className="min-h-screen bg-[#F4F9FF] dark:bg-[#081226] py-10 px-4 font-bornomala">
      <div className="max-w-3xl mx-auto space-y-6">
        {/* Top Institutional Header */}
        <div className="rounded-3xl bg-gradient-to-br from-[#072B66] via-[#0D47A1] to-[#1565C0] p-6 sm:p-7 text-white shadow-xl space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="font-arabic text-base font-bold text-[#90CAF9]">
                {siteConfig.identity.name.ar}
              </p>
              <h1 className="text-xl sm:text-2xl font-black text-white">
                {lang === "bn"
                  ? siteConfig.identity.name.bn
                  : lang === "ar"
                  ? siteConfig.identity.name.ar
                  : siteConfig.identity.name.en}
              </h1>
              <p className="text-[11px] font-bold text-[#E3F2FD]/85 uppercase tracking-wider">
                {siteConfig.identity.instituteSubtitle.en} — {t("verifyPortal.portalTitle")}
              </p>
            </div>
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 rounded-xl bg-white/15 hover:bg-white/25 border border-white/25 px-3.5 py-2 text-xs font-bold text-white transition"
            >
              <ArrowLeft className="w-3.5 h-3.5 rtl:rotate-180" />
              <span>{t("verifyPortal.backHome")}</span>
            </Link>
          </div>

          <form onSubmit={handleLookupSubmit} className="flex flex-col sm:flex-row gap-2">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-[#90CAF9] absolute start-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                dir="ltr"
                value={lookupInput}
                onChange={(e) => setLookupInput(e.target.value)}
                placeholder={t("verifyPortal.searchPlaceholder")}
                className="w-full ps-9 pe-3 py-2.5 rounded-xl bg-white/15 border border-white/25 text-xs font-mono font-bold text-white placeholder:text-white/60 focus:outline-none focus:bg-white/20"
              />
            </div>
            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl bg-white text-[#072B66] hover:bg-[#E3F2FD] text-xs font-extrabold transition cursor-pointer shrink-0"
            >
              {t("verifyPortal.verifyBtn")}
            </button>
          </form>
        </div>

        {/* Verification Result Card */}
        {!isVerified ? (
          <div className="rounded-3xl bg-white dark:bg-[#0F1F3D] border-2 border-rose-200 dark:border-rose-800/60 p-8 text-center space-y-3 shadow-md">
            <div className="w-16 h-16 rounded-full bg-rose-50 dark:bg-rose-950/50 text-rose-600 dark:text-rose-400 flex items-center justify-center mx-auto">
              <ShieldAlert className="w-8 h-8" />
            </div>
            <h2 className="text-lg font-black text-rose-700 dark:text-rose-400">
              {t("verifyPortal.notFoundTitle")}
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-300 max-w-md mx-auto">
              {t("verifyPortal.notFoundDesc")}
            </p>
            {serial && (
              <p dir="ltr" className="font-mono text-xs font-bold text-slate-500 bg-slate-100 dark:bg-[#13264A] inline-block px-3 py-1 rounded-lg">
                {serial}
              </p>
            )}
          </div>
        ) : (
          <div className="rounded-3xl bg-white dark:bg-[#0F1F3D] border-2 border-emerald-300 dark:border-emerald-700/70 overflow-hidden shadow-lg">
            {/* Verified Banner */}
            <div className="bg-emerald-50 dark:bg-emerald-950/50 border-b border-emerald-200 dark:border-emerald-800/60 px-6 py-4 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-2xl bg-emerald-600 text-white flex items-center justify-center shrink-0">
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-sm font-black text-emerald-800 dark:text-emerald-300">
                    {t("verifyPortal.verifiedHeading")}
                  </p>
                  <p className="text-[11px] text-emerald-700/85 dark:text-emerald-400/85">
                    {type === "certificate"
                      ? t("verifyPortal.typeCertificate")
                      : type === "id_card"
                      ? t("verifyPortal.typeIdCard")
                      : t("verifyPortal.typeMonthlyReport")}
                  </p>
                </div>
              </div>
              <span
                dir="ltr"
                className="font-mono text-xs font-black px-3 py-1 rounded-full bg-white dark:bg-[#0B1730] text-[#0D47A1] dark:text-[#90CAF9] border border-emerald-300 dark:border-emerald-700"
              >
                {verification.serial || serial}
              </span>
            </div>

            {/* CERTIFICATE RECORD */}
            {type === "certificate" && (
              <div className="p-6 space-y-5">
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 rounded-2xl bg-[#E3F2FD] dark:bg-[#162C54] text-[#0D47A1] dark:text-[#90CAF9] flex items-center justify-center shrink-0">
                    <Award className="w-6 h-6" />
                  </div>
                  <div className="space-y-1">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-[#2196F3]">
                      {record.certificateHeading || "CERTIFICATE OF COMPLETION"}
                    </p>
                    {record.certificateHeadingAr && (
                      <p dir="rtl" className="font-arabic text-sm font-bold text-[#B8860B]">
                        {record.certificateHeadingAr}
                      </p>
                    )}
                    <h2 className="text-xl font-black text-[#072B66] dark:text-white">
                      {record.studentName}
                    </h2>
                    {record.studentNameAr && (
                      <p dir="rtl" className="font-arabic text-base font-bold text-[#0D47A1] dark:text-[#90CAF9]">
                        {record.studentNameAr}
                      </p>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <div className="rounded-2xl bg-[#F4F9FF] dark:bg-[#13264A] border border-[#90CAF9]/50 dark:border-[#244785] p-3.5">
                    <span className="text-slate-500 dark:text-slate-400 block text-[10px] font-bold">
                      {t("verifyPortal.courseLabel")}
                    </span>
                    <strong className="text-[#072B66] dark:text-white text-sm block mt-0.5">
                      {record.courseName || "—"}
                    </strong>
                    {record.courseNameAr && (
                      <span dir="rtl" className="font-arabic text-xs font-bold text-[#0D47A1] dark:text-[#90CAF9] block mt-0.5">
                        {record.courseNameAr}
                      </span>
                    )}
                  </div>
                  <div className="rounded-2xl bg-[#F4F9FF] dark:bg-[#13264A] border border-[#90CAF9]/50 dark:border-[#244785] p-3.5">
                    <span className="text-slate-500 dark:text-slate-400 block text-[10px] font-bold">
                      {t("certificates.tplGradeHeading")}
                    </span>
                    <strong className="text-amber-700 dark:text-amber-400 text-sm block mt-0.5">
                      {record.grade || "—"}
                    </strong>
                    {record.gradeAr && (
                      <span dir="rtl" className="font-arabic text-xs font-bold text-amber-700 dark:text-amber-300 block mt-0.5">
                        {record.gradeAr}
                      </span>
                    )}
                  </div>
                  <div className="rounded-2xl bg-[#F4F9FF] dark:bg-[#13264A] border border-[#90CAF9]/50 dark:border-[#244785] p-3.5">
                    <span className="text-slate-500 dark:text-slate-400 block text-[10px] font-bold">
                      {t("certificates.tplRollId")}
                    </span>
                    <strong dir="ltr" className="font-mono text-[#0D47A1] dark:text-[#90CAF9]">
                      {record.studentId || "—"}
                    </strong>
                  </div>
                  <div className="rounded-2xl bg-[#F4F9FF] dark:bg-[#13264A] border border-[#90CAF9]/50 dark:border-[#244785] p-3.5">
                    <span className="text-slate-500 dark:text-slate-400 block text-[10px] font-bold">
                      {t("certificates.tplDateHeading")}
                    </span>
                    <strong dir="ltr" className="text-[#072B66] dark:text-white inline-flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5 text-[#2196F3]" />
                      {record.completionDate || record.issuedAt || "—"}
                    </strong>
                  </div>
                </div>
              </div>
            )}

            {/* DIGITAL ID CARD RECORD */}
            {type === "id_card" && (
              <div className="p-6 space-y-5">
                <div className="flex flex-col sm:flex-row items-center sm:items-start gap-5">
                  <div className="w-24 h-24 rounded-2xl bg-[#E3F2FD] dark:bg-[#162C54] border-2 border-[#0D47A1] overflow-hidden flex items-center justify-center shrink-0">
                    {record.image ? (
                      <img src={record.image} alt={record.name} className="w-full h-full object-cover" />
                    ) : (
                      <User className="w-10 h-10 text-[#0D47A1] dark:text-[#90CAF9]" />
                    )}
                  </div>
                  <div className="text-center sm:text-start space-y-1.5">
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#E3F2FD] dark:bg-[#162C54] text-[#0D47A1] dark:text-[#90CAF9] text-[10px] font-extrabold uppercase">
                      <CreditCard className="w-3 h-3" />
                      {String(record.role || "").toLowerCase() === "super_admin"
                        ? t("idCard.roleSuperAdmin")
                        : String(record.role || "").toLowerCase() === "admin"
                        ? t("idCard.roleAdmin")
                        : String(record.role || "").toLowerCase() === "teacher"
                        ? t("idCard.roleTeacher")
                        : t("idCard.roleStudent")}
                    </span>
                    <h2 className="text-xl font-black text-[#072B66] dark:text-white">
                      {record.name}
                    </h2>
                    <p className="text-xs font-bold text-[#2196F3]">
                      {record.department || record.courseTitle || record.designation || t("idCard.memberFallback")}
                    </p>
                    <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 pt-1 text-xs">
                      {(record.studentId || record.teacherId) && (
                        <span dir="ltr" className="font-mono font-bold px-2.5 py-0.5 rounded-lg bg-[#F4F9FF] dark:bg-[#13264A] border border-[#90CAF9]/60 text-[#0D47A1] dark:text-[#90CAF9]">
                          ID: {record.studentId || record.teacherId}
                        </span>
                      )}
                      {record.bloodGroup && (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-lg bg-rose-50 dark:bg-rose-950/50 text-rose-700 dark:text-rose-300 font-bold">
                          <Droplets className="w-3 h-3" />
                          {record.bloodGroup}
                        </span>
                      )}
                      {record.country && (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-lg bg-slate-100 dark:bg-[#13264A] text-slate-700 dark:text-slate-300 font-semibold">
                          <Globe2 className="w-3 h-3 text-[#2196F3]" />
                          {record.country}
                        </span>
                      )}
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-lg bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 font-bold">
                        <CheckCircle2 className="w-3 h-3" />
                        {String(record.status || "active").toLowerCase() === "active"
                          ? t("studentsMgmt.statusActive")
                          : t("studentsMgmt.statusInactive")}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* MONTHLY PROGRESS REPORT RECORD */}
            {type === "monthly_report" && (
              <div className="p-6 space-y-5">
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 rounded-2xl bg-[#E3F2FD] dark:bg-[#162C54] text-[#0D47A1] dark:text-[#90CAF9] flex items-center justify-center shrink-0">
                    <FileText className="w-6 h-6" />
                  </div>
                  <div className="space-y-0.5">
                    <h2 className="text-lg font-black text-[#072B66] dark:text-white">
                      {record.studentName}{" "}
                      {record.studentId && (
                        <span dir="ltr" className="font-mono text-xs text-[#2196F3]">
                          ({record.studentId})
                        </span>
                      )}
                    </h2>
                    <p className="text-xs font-bold text-slate-600 dark:text-slate-300">
                      {record.courseTitle} • {record.month}
                    </p>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">
                      {t("monthlyReport.teacherLabel")}: {record.teacherName}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                  <div className="rounded-xl bg-[#F4F9FF] dark:bg-[#13264A] p-3">
                    <span className="text-[10px] text-slate-500 dark:text-slate-400 block">
                      {t("monthlyReport.attendanceLabel")}
                    </span>
                    <strong className="text-[#0D47A1] dark:text-[#90CAF9]">
                      {formatNumber(record.attendedClasses)}/{formatNumber(record.totalClasses)} ({record.attendanceRate})
                    </strong>
                  </div>
                  <div className="rounded-xl bg-[#F4F9FF] dark:bg-[#13264A] p-3">
                    <span className="text-[10px] text-slate-500 dark:text-slate-400 block">
                      {t("monthlyReport.gradeLabel")}
                    </span>
                    <strong className="text-emerald-700 dark:text-emerald-400 text-sm">
                      {record.overallGrade}
                    </strong>
                  </div>
                  <div className="rounded-xl bg-[#F4F9FF] dark:bg-[#13264A] p-3">
                    <span className="text-[10px] text-slate-500 dark:text-slate-400 block">
                      {t("monthlyReport.currentSurahLabel")}
                    </span>
                    <strong className="text-[#072B66] dark:text-white">
                      {record.currentSurah || record.hifzRevision || "—"}
                    </strong>
                  </div>
                  <div className="rounded-xl bg-[#F4F9FF] dark:bg-[#13264A] p-3">
                    <span className="text-[10px] text-slate-500 dark:text-slate-400 block">
                      {t("monthlyReport.hifzPositionLabel")}
                    </span>
                    <strong className="text-[#072B66] dark:text-white">
                      {record.currentHifzPage
                        ? `${t("monthlyReport.pageShort")} ${record.currentHifzPage}`
                        : "—"}
                      {record.currentAyah
                        ? ` • ${t("monthlyReport.ayahShort")} ${record.currentAyah}`
                        : ""}
                    </strong>
                  </div>
                </div>

                {Array.isArray(record.lessonLogs) && record.lessonLogs.length > 0 && (
                  <div className="space-y-2">
                    <h3 className="text-xs font-extrabold text-[#0D47A1] dark:text-[#90CAF9] flex items-center gap-1.5">
                      <BookOpen className="w-4 h-4 text-[#2196F3]" />
                      <span>{t("monthlyReport.lessonLogsHeading")}</span>
                    </h3>
                    <div className="overflow-x-auto border border-[#90CAF9]/50 dark:border-[#1E3A6D] rounded-xl">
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
                          {record.lessonLogs.map((log, idx) => (
                            <tr key={idx}>
                              <td className="p-2 font-mono" dir="ltr">{log.date || "—"}</td>
                              <td className="p-2 font-semibold text-[#072B66] dark:text-white">{log.lessonTopic || "—"}</td>
                              <td className="p-2">
                                <span className="inline-flex items-center gap-1">
                                  <Clock className="w-3 h-3 text-[#2196F3]" />
                                  {formatNumber(log.durationMinutes || 0)} {t("monthlyReport.minUnit")}
                                </span>
                              </td>
                              <td className="p-2 font-bold text-[#0D47A1] dark:text-[#90CAF9]">{log.surahName || "—"}</td>
                              <td className="p-2 font-mono" dir="ltr">
                                {log.hifzPageFrom || log.hifzPageTo
                                  ? `${log.hifzPageFrom || "?"} - ${log.hifzPageTo || log.hifzPageFrom || "?"}`
                                  : "—"}
                              </td>
                              <td className="p-2 font-mono" dir="ltr">
                                {log.ayahFrom || log.ayahTo
                                  ? `${log.ayahFrom || "?"} - ${log.ayahTo || log.ayahFrom || "?"}`
                                  : "—"}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}

                {record.teacherRemarks && (
                  <div className="rounded-2xl bg-[#F4F9FF] dark:bg-[#13264A] border border-[#90CAF9]/50 dark:border-[#244785] p-3.5 text-xs">
                    <p className="font-bold text-[#0D47A1] dark:text-[#90CAF9] mb-1">
                      {t("monthlyReport.remarksLabel")}
                    </p>
                    <p className="text-slate-700 dark:text-slate-200">{record.teacherRemarks}</p>
                  </div>
                )}
              </div>
            )}

            {/* Footer */}
            <div className="bg-[#F8FBFF] dark:bg-[#0B1730] border-t border-slate-200 dark:border-[#1E3A6D] px-6 py-3 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500 dark:text-slate-400">
              <span>{siteConfig.identity.name.en} — {siteConfig.identity.instituteSubtitle.en}</span>
              <span dir="ltr">{siteConfig.contact.email}</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
