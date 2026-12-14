"use client";

import { useRef } from "react";
import Link from "next/link";
import { useReactToPrint } from "react-to-print";
import QRCode from "react-qr-code";
import {
  ShieldCheck,
  CheckCircle2,
  Printer,
  BookOpen,
  Award,
  ArrowLeft,
  AlertCircle,
  Sparkles,
  Clock,
} from "lucide-react";
import { siteConfig } from "@/config/siteConfig";
import { useLanguage } from "@/context/LanguageContext";
import CountryFlag from "@/components/shared/CountryFlag";

export default function VerifyReportClient({ report = null, id = "" }) {
  const { lang, t, dir, formatNumber } = useLanguage();
  const printRef = useRef(null);

  const handlePrint = useReactToPrint({
    contentRef: printRef,
    documentTitle: `Verified-Report-${report?._id || id || "Record"}`,
  });

  const instituteNamePrimary =
    lang === "ar"
      ? siteConfig.identity.name.ar
      : lang === "bn"
      ? siteConfig.identity.name.bn
      : siteConfig.identity.name.en;
  const instituteNameSecondary =
    lang === "en" ? siteConfig.identity.name.ar : siteConfig.identity.name.en;
  const instituteTagline =
    lang === "ar"
      ? siteConfig.identity.tagline.ar
      : lang === "bn"
      ? siteConfig.identity.tagline.bn
      : siteConfig.identity.tagline.en;
  const founderName =
    lang === "ar"
      ? siteConfig.identity.founder.nameAr
      : lang === "bn"
      ? siteConfig.identity.founder.name
      : siteConfig.identity.founder.nameEn;

  if (!report) {
    return (
      <div className="min-h-screen bg-[#E3F2FD] dark:bg-[#081226] flex items-center justify-center p-4 font-bornomala">
        <div className="max-w-md w-full bg-white dark:bg-[#0F1F3D] rounded-3xl shadow-xl p-8 border border-rose-200 dark:border-rose-800/60 text-center space-y-4">
          <div className="w-16 h-16 bg-rose-50 dark:bg-rose-950/50 text-rose-600 dark:text-rose-400 rounded-full flex items-center justify-center mx-auto">
            <AlertCircle className="w-8 h-8" />
          </div>
          <h1 className="text-xl font-black text-rose-700 dark:text-rose-400">
            {t("verifyReport.notFoundTitle")}
          </h1>
          <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
            {t("verifyReport.notFoundDescBefore")}
            <span dir="ltr" className="font-mono font-bold text-slate-800 dark:text-white">
              {id}
            </span>
            {t("verifyReport.notFoundDescAfter")}
          </p>
          <div className="pt-2">
            <Link
              href="/"
              className="btn-primary inline-flex items-center gap-2 text-xs py-2.5 px-5"
            >
              <ArrowLeft className="w-4 h-4 rtl:rotate-180" />
              <span>{t("verifyReport.backHomeBtn")}</span>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const reportId = report._id ? String(report._id) : id;

  return (
    <div className="min-h-screen bg-[#E3F2FD] dark:bg-[#081226] py-8 sm:py-12 px-3 sm:px-6 font-bornomala transition-colors duration-300">
      <div className="max-w-3xl mx-auto space-y-6">
        {/* Navigation & Verification Status Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 bg-white dark:bg-[#0F1F3D] p-4 rounded-2xl border border-[#90CAF9] dark:border-[#1E3A6D] shadow-xs print:hidden">
          <Link
            href="/"
            className="text-xs font-bold text-[#0D47A1] dark:text-[#90CAF9] hover:underline flex items-center gap-1.5"
          >
            <ArrowLeft className="w-4 h-4 rtl:rotate-180" />
            <span>{t("verifyReport.homeLink")}</span>
          </Link>

          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-1.5 bg-emerald-50 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800/60 px-3 py-1 rounded-full text-xs font-bold">
              <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
              <span>{t("verifyReport.verifiedBadge")}</span>
            </div>

            <button
              type="button"
              onClick={handlePrint}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#0D47A1] hover:bg-[#1565C0] dark:bg-[#2196F3] dark:hover:bg-[#1976D2] text-white px-3.5 py-1.5 text-xs font-bold shadow-xs transition cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>{t("verifyReport.printBtn")}</span>
            </button>
          </div>
        </div>

        {/* Certificate Card (Crisp White Paper on Print) */}
        <div
          ref={printRef}
          id="certificate-print-card"
          dir={dir}
          className="bg-white dark:bg-[#0F1F3D] print:bg-white rounded-3xl border-2 border-[#90CAF9] dark:border-[#244785] print:border-[#90CAF9] shadow-xl print:shadow-none p-6 sm:p-10 space-y-6 relative overflow-hidden text-slate-800 dark:text-slate-100 print:text-slate-900"
        >
          {/* Top Decorative Border */}
          <div className="absolute top-0 inset-x-0 h-2 bg-gradient-to-r from-[#0D47A1] via-[#2196F3] to-[#0D47A1]" />

          {/* Institutional Header */}
          <div className="text-center pb-6 border-b border-slate-200 dark:border-[#1E3A6D] print:border-slate-200 space-y-2">
            <div className="inline-flex items-center gap-2 bg-[#E3F2FD] dark:bg-[#13264A] print:bg-[#E3F2FD] px-3 py-1 rounded-full text-[11px] font-bold text-[#0D47A1] dark:text-[#90CAF9] print:text-[#0D47A1]">
              <Sparkles className="w-3.5 h-3.5 text-[#2196F3] dark:text-[#64B5F6]" />
              <span>{instituteTagline}</span>
            </div>
            <h1 className="text-xl sm:text-2xl font-black text-[#0D47A1] dark:text-white print:text-[#0D47A1]">
              {instituteNamePrimary}
            </h1>
            <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 print:text-slate-500 font-ubuntu-sans">
              {instituteNameSecondary} • {siteConfig.presence.modeOfOperation}
            </p>
            <div className="pt-2">
              <span className="inline-block bg-gradient-to-r from-[#0D47A1] to-[#2196F3] text-white text-xs sm:text-sm font-bold px-4 py-1.5 rounded-xl shadow-xs">
                {t("verifyReport.reportTitleBadge")}
              </span>
            </div>
          </div>

          {/* Student & Course Info Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-[#E3F2FD]/40 dark:bg-[#13264A] print:bg-[#E3F2FD]/40 p-4 rounded-2xl border border-[#90CAF9]/60 dark:border-[#244785] print:border-[#90CAF9]/60 text-xs">
            <div className="space-y-1.5">
              <div className="flex items-center gap-2">
                <span className="text-slate-500 dark:text-slate-400 print:text-slate-500 font-medium">
                  {t("verifyReport.studentName")}
                </span>
                <span className="font-bold text-slate-900 dark:text-white print:text-slate-900 text-sm inline-flex items-center gap-1.5">
                  <span>{report.studentName}</span>
                  <CountryFlag
                    country={report.studentCountry || report.country}
                    countryCode={report.studentCountryCode || report.countryCode}
                    size="xs"
                  />
                </span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-slate-500 dark:text-slate-400 print:text-slate-500 font-medium">
                  {t("verifyReport.studentId")}
                </span>
                <span dir="ltr" className="font-mono font-bold text-[#0D47A1] dark:text-[#90CAF9] print:text-[#0D47A1]">
                  {report.studentId || "—"}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-slate-500 dark:text-slate-400 print:text-slate-500 font-medium">
                  {t("verifyReport.course")}
                </span>
                <span className="font-bold text-slate-800 dark:text-slate-100 print:text-slate-800">
                  {report.courseTitle}
                </span>
              </div>
            </div>

            <div className="space-y-1.5 sm:text-end">
              <div className="flex sm:justify-end items-center gap-2">
                <span className="text-slate-500 dark:text-slate-400 print:text-slate-500 font-medium">
                  {t("verifyReport.evaluationMonth")}
                </span>
                <span dir="ltr" className="font-bold text-[#0D47A1] dark:text-[#90CAF9] print:text-[#0D47A1]">
                  {report.month}
                </span>
              </div>
              <div className="flex sm:justify-end items-center gap-2">
                <span className="text-slate-500 dark:text-slate-400 print:text-slate-500 font-medium">
                  {t("verifyReport.issueDate")}
                </span>
                <span dir="ltr" className="font-mono text-slate-700 dark:text-slate-200 print:text-slate-700">
                  {report.issuedAt || "—"}
                </span>
              </div>
              <div className="flex sm:justify-end items-center gap-2">
                <span className="text-slate-500 dark:text-slate-400 print:text-slate-500 font-medium">
                  {t("verifyReport.reportId")}
                </span>
                <span
                  dir="ltr"
                  className="font-mono text-[10px] text-slate-500 dark:text-slate-300 print:text-slate-600 bg-white dark:bg-[#0B1730] print:bg-white px-2 py-0.5 rounded border border-slate-200 dark:border-[#244785]"
                >
                  {report.reportSerial || reportId}
                </span>
              </div>
            </div>
          </div>

          {/* Metrics 4-Box Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
            <div className="p-3.5 bg-white dark:bg-[#13264A] print:bg-white rounded-xl border border-slate-200 dark:border-[#244785] print:border-slate-200 shadow-2xs text-center space-y-1">
              <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-300 print:text-slate-500">
                {t("verifyReport.attendanceLabel")}
              </p>
              <h3 dir="ltr" className="text-lg font-black text-[#0D47A1] dark:text-[#90CAF9] print:text-[#0D47A1]">
                {report.attendanceRate || `${formatNumber(100)}%`}
              </h3>
              <p className="text-[10px] text-slate-500 dark:text-slate-400 print:text-slate-500 font-mono">
                <span dir="ltr">
                  {formatNumber(report.attendedClasses || 0)}/{formatNumber(report.totalClasses || 0)}
                </span>{" "}
                {t("verifyReport.daysUnit")}
              </p>
            </div>

            <div className="p-3.5 bg-white dark:bg-[#13264A] print:bg-white rounded-xl border border-slate-200 dark:border-[#244785] print:border-slate-200 shadow-2xs text-center space-y-1">
              <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-300 print:text-slate-500">
                {t("verifyReport.tajweedLabel")}
              </p>
              <h3 className="text-base font-black text-[#0D47A1] dark:text-[#90CAF9] print:text-[#0D47A1]">
                {report.tajweedAccuracy || t("verifyReport.tajweedFallback")}
              </h3>
              <p className="text-[10px] text-slate-500 dark:text-slate-400 print:text-slate-500">
                {t("verifyReport.tajweedSub")}
              </p>
            </div>

            <div className="p-3.5 bg-white dark:bg-[#13264A] print:bg-white rounded-xl border border-slate-200 dark:border-[#244785] print:border-slate-200 shadow-2xs text-center space-y-1">
              <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-300 print:text-slate-500">
                {t("verifyReport.homeworkLabel")}
              </p>
              <h3 className="text-lg font-black text-[#2196F3] dark:text-[#64B5F6] print:text-[#2196F3]">
                {report.homeworkScore || "A"}
              </h3>
              <p className="text-[10px] text-slate-500 dark:text-slate-400 print:text-slate-500">
                {t("verifyReport.homeworkSub")}
              </p>
            </div>

            <div className="p-3.5 bg-white dark:bg-[#13264A] print:bg-white rounded-xl border border-slate-200 dark:border-[#244785] print:border-slate-200 shadow-2xs text-center space-y-1">
              <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-300 print:text-slate-500">
                {t("verifyReport.overallGradeLabel")}
              </p>
              <h3 className="text-lg font-black text-amber-600 dark:text-amber-400 print:text-amber-600">
                {report.overallGrade || t("verifyReport.overallGradeFallback")}
              </h3>
              <p className="text-[10px] text-slate-500 dark:text-slate-400 print:text-slate-500">
                {report.punctualityStatus || t("verifyReport.punctualityFallback")}
              </p>
            </div>
          </div>

          {/* Hifz & Lesson Progress */}
          {report.hifzRevision && (
            <div className="bg-slate-50 dark:bg-[#13264A] print:bg-slate-50 p-4 rounded-xl border border-slate-200 dark:border-[#244785] print:border-slate-200 text-xs space-y-1">
              <div className="font-bold text-[#0D47A1] dark:text-[#90CAF9] print:text-[#0D47A1] uppercase tracking-wider text-[11px] flex items-center gap-1.5">
                <BookOpen className="w-3.5 h-3.5 text-[#2196F3] dark:text-[#64B5F6]" />
                <span>{t("verifyReport.hifzHeading")}</span>
              </div>
              <p className="text-slate-800 dark:text-slate-100 print:text-slate-800 font-semibold leading-relaxed">
                {report.hifzRevision}
              </p>
            </div>
          )}

          {/* Detailed Lesson Logs & Hifz Handoff Table */}
          {(report.currentSurah ||
            report.currentHifzPage ||
            report.currentAyah ||
            (Array.isArray(report.lessonLogs) && report.lessonLogs.length > 0)) && (
            <div className="bg-slate-50 dark:bg-[#13264A] print:bg-slate-50 p-4 rounded-xl border border-slate-200 dark:border-[#244785] print:border-slate-200 text-xs space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="font-bold text-[#0D47A1] dark:text-[#90CAF9] print:text-[#0D47A1] uppercase tracking-wider text-[11px] flex items-center gap-1.5">
                  <BookOpen className="w-3.5 h-3.5 text-[#2196F3]" />
                  <span>{t("monthlyReport.lessonLogsHeading")}</span>
                </div>
                <div className="flex flex-wrap items-center gap-1.5 text-[10px] font-bold">
                  {report.currentSurah && (
                    <span className="px-2 py-0.5 rounded-full bg-white dark:bg-[#0B1730] print:bg-white border border-[#90CAF9]/70 text-[#0D47A1] dark:text-[#90CAF9] print:text-[#0D47A1]">
                      {t("monthlyReport.currentSurahLabel")}: {report.currentSurah}
                    </span>
                  )}
                  {report.currentHifzPage && (
                    <span dir="ltr" className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 font-mono">
                      {t("monthlyReport.pageShort")}: {report.currentHifzPage}
                    </span>
                  )}
                  {report.currentAyah && (
                    <span dir="ltr" className="px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 font-mono">
                      {t("monthlyReport.ayahShort")}: {report.currentAyah}
                    </span>
                  )}
                </div>
              </div>

              {Array.isArray(report.lessonLogs) && report.lessonLogs.length > 0 && (
                <div className="overflow-x-auto border border-slate-200 dark:border-[#1E3A6D] print:border-slate-300 rounded-xl bg-white dark:bg-[#0B1730] print:bg-white">
                  <table className="w-full text-start text-[11px]">
                    <thead className="bg-[#E3F2FD] dark:bg-[#162C54] print:bg-[#E3F2FD] text-[#0D47A1] dark:text-[#90CAF9] print:text-[#0D47A1] font-bold">
                      <tr>
                        <th className="p-2 text-start">{t("monthlyReport.colDate")}</th>
                        <th className="p-2 text-start">{t("monthlyReport.colTopic")}</th>
                        <th className="p-2 text-start">{t("monthlyReport.colDuration")}</th>
                        <th className="p-2 text-start">{t("monthlyReport.colSurah")}</th>
                        <th className="p-2 text-start">{t("monthlyReport.colHifzPages")}</th>
                        <th className="p-2 text-start">{t("monthlyReport.colAyahs")}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-[#1E3A6D] print:divide-slate-200">
                      {report.lessonLogs.map((log, idx) => (
                        <tr key={idx}>
                          <td className="p-2 font-mono" dir="ltr">{log.date || "—"}</td>
                          <td className="p-2 font-semibold">{log.lessonTopic || "—"}</td>
                          <td className="p-2">
                            <span className="inline-flex items-center gap-1 font-mono" dir="ltr">
                              <Clock className="w-3 h-3 text-[#2196F3]" />
                              {formatNumber(log.durationMinutes || 0)} {t("monthlyReport.minUnit")}
                            </span>
                          </td>
                          <td className="p-2 font-bold text-[#0D47A1] dark:text-[#90CAF9] print:text-[#0D47A1]">
                            {log.surahName || "—"}
                          </td>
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
          {report.teacherRemarks && (
            <div className="bg-slate-50 dark:bg-[#13264A] print:bg-slate-50 p-4 rounded-xl border border-slate-200 dark:border-[#244785] print:border-slate-200 text-xs space-y-1.5">
              <div className="font-bold text-[#0D47A1] dark:text-[#90CAF9] print:text-[#0D47A1] uppercase tracking-wider text-[11px] flex items-center gap-1.5">
                <Award className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                <span>{t("verifyReport.teacherRemarksHeading")}</span>
              </div>
              <p className="text-slate-700 dark:text-slate-200 print:text-slate-700 italic leading-relaxed bg-white dark:bg-[#0B1730] print:bg-white p-3 rounded-lg border border-slate-100 dark:border-[#1E3A6D]">
                &ldquo;{report.teacherRemarks}&rdquo;
              </p>
            </div>
          )}

          {/* Verification Authority Footer */}
          <div className="pt-4 border-t border-slate-200 dark:border-[#1E3A6D] print:border-slate-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs">
            <div className="space-y-0.5">
              <p className="font-bold text-[#0D47A1] dark:text-[#90CAF9] print:text-[#0D47A1]">
                {t("verifyReport.evaluatorLabel")} {report.teacherName || founderName}
              </p>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 print:text-slate-500">
                {t("verifyReport.verifyingAuthorityLabel")}{" "}
                {report.verifiedBy || t("verifyReport.verifyingAuthorityFallback")}
              </p>
              <p className="text-[10px] text-slate-400 font-mono">
                {instituteNamePrimary}
              </p>
            </div>

            <div className="flex items-center gap-3">
              <div className="bg-white p-1.5 rounded-xl border border-slate-200 shadow-2xs flex flex-col items-center">
                <QRCode
                  value={`${siteConfig.identity.siteUrl}/verify/${encodeURIComponent(
                    report.reportSerial || reportId
                  )}`}
                  size={56}
                  level="M"
                  fgColor="#072B66"
                />
                <span dir="ltr" className="text-[7.5px] font-mono font-bold text-slate-500 mt-0.5">
                  {report.reportSerial || "VERIFIED"}
                </span>
              </div>
              <div className="flex items-center gap-2 bg-emerald-50 dark:bg-emerald-950/60 print:bg-emerald-50 px-4 py-2 rounded-xl border border-emerald-200 dark:border-emerald-800/60 text-emerald-800 dark:text-emerald-300 print:text-emerald-800 font-bold text-xs">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                <span>{t("verifyReport.digitallySealed")}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Footer actions */}
        <div className="text-center text-xs text-slate-500 dark:text-slate-400 space-y-2 print:hidden">
          <p>
            {t("verifyReport.contactPrefix")}{" "}
            <span dir="ltr" className="font-ubuntu-sans font-semibold">
              {siteConfig.contact.phone} • {siteConfig.contact.email}
            </span>
          </p>
          <p className="font-mono text-[11px]">
            © {formatNumber(new Date().getFullYear())} {instituteNamePrimary}.{" "}
            {t("verifyReport.rightsReserved")}
          </p>
        </div>
      </div>
    </div>
  );
}
