"use client";

import { useRef, useState } from "react";
import { useReactToPrint } from "react-to-print";
import {
  X,
  Printer,
  CheckCircle2,
  Eye,
  Users,
  Paperclip,
  AlertTriangle,
  Globe,
  Mail,
  Phone,
  BookOpen,
  Clock,
  Loader2,
  ThumbsUp,
  BadgeCheck,
} from "lucide-react";
import { siteConfig } from "@/config/siteConfig";
import { useLanguage } from "@/context/LanguageContext";
import { getLocalizedText } from "@/lib/localized-content";

export default function OfficialNoticePadModal({
  notice,
  isOpen,
  onClose,
  isAdmin = false,
  onAcknowledge = null,
  acknowledging = false,
}) {
  const { lang, t, locale, formatNumber } = useLanguage();
  const padRef = useRef(null);
  const [logoError, setLogoError] = useState(false);
  const [trackingTab, setTrackingTab] = useState("ack"); // "ack" | "read"

  const audienceLabelMap = {
    all: t("notices.audienceAll"),
    teachers: t("notices.audienceTeachers"),
    students: t("notices.audienceStudents"),
    individual: t("notices.audienceIndividual"),
  };

  const roleLabelMap = {
    super_admin: {
      label: t("common.superAdmin"),
      cls: "bg-purple-100 dark:bg-purple-950/60 text-purple-800 dark:text-purple-300 border-purple-200 dark:border-purple-800",
    },
    admin: {
      label: t("common.admin"),
      cls: "bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 border-amber-200 dark:border-amber-800",
    },
    teacher: {
      label: t("common.teacher"),
      cls: "bg-sky-100 dark:bg-sky-950/60 text-sky-800 dark:text-sky-300 border-sky-200 dark:border-sky-800",
    },
    student: {
      label: t("common.student"),
      cls: "bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800",
    },
    accountant: {
      label: t("common.accountant"),
      cls: "bg-indigo-100 dark:bg-indigo-950/60 text-indigo-800 dark:text-indigo-300 border-indigo-200 dark:border-indigo-800",
    },
  };

  const formatDateValue = (dateStr) => {
    if (!dateStr) return "—";
    try {
      return new Date(dateStr).toLocaleDateString(locale, {
        day: "numeric",
        month: "long",
        year: "numeric",
      });
    } catch {
      return "—";
    }
  };

  const formatDateTimeValue = (dateStr) => {
    if (!dateStr) return "—";
    try {
      return new Date(dateStr).toLocaleString(locale, {
        day: "numeric",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      });
    } catch {
      return "—";
    }
  };

  const handlePrint = useReactToPrint({
    contentRef: padRef,
    documentTitle: `Official-Notice-${notice?.memoNo || notice?._id || "Pad"}`,
    pageStyle: `
      @page {
        size: A4 portrait;
        margin: 12mm;
      }
      @media print {
        body {
          -webkit-print-color-adjust: exact !important;
          print-color-adjust: exact !important;
          background: #ffffff !important;
        }
      }
    `,
  });

  if (!isOpen || !notice) return null;

  const isUrgent = notice.priority === "urgent";
  const addressText = `${t("brand.mode")} • ${t("brand.serviceArea")}`;
  const noticeTitle = getLocalizedText(notice, "title", lang, notice.title);
  const noticeDescription = getLocalizedText(notice, "description", lang, notice.description);

  const signatoryName =
    getLocalizedText(notice, "signatoryName", lang, "") ||
    t("brand.chairmanName") ||
    notice.publishedBy ||
    t("notices.directorDefaultSignatory");

  const signatoryTitle =
    getLocalizedText(notice, "signatoryTitle", lang, "") ||
    t("brand.chairmanRole") ||
    t("notices.authorityDefaultTitle");

  const readList = Array.isArray(notice.readBy) ? notice.readBy : [];
  const ackList = Array.isArray(notice.acknowledgements) ? notice.acknowledgements : [];
  const myAck = notice.myAcknowledgement || null;

  return (
    <div
      className="fixed inset-0 z-50 bg-[#072B66]/70 backdrop-blur-xs flex items-center justify-center p-2.5 sm:p-4 overflow-y-auto"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        onClick={(e) => e.stopPropagation()}
        className="bg-slate-100 dark:bg-[#081226] rounded-3xl max-w-4xl w-full max-h-[94vh] flex flex-col border border-[#90CAF9]/80 dark:border-[#1E3A6D] shadow-2xl overflow-hidden"
      >
        {/* Top Modal Action Bar (Screen Only) */}
        <div className="bg-gradient-to-r from-[#072B66] via-[#0D47A1] to-[#1565C0] text-white px-4 sm:px-6 py-3 flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="inline-flex items-center justify-center w-8 h-8 rounded-xl bg-white/15 border border-white/20 shrink-0">
              <BadgeCheck className="w-4 h-4 text-[#90CAF9]" />
            </span>
            <div className="min-w-0">
              <p className="text-xs sm:text-sm font-extrabold truncate">
                {t("notices.officialPadTitle")}
              </p>
              <p className="text-[10px] text-[#E3F2FD]/85 font-mono truncate">
                {t("notices.memoNo")}: {notice.memoNo || "—"}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handlePrint}
              className="inline-flex items-center gap-1.5 rounded-xl bg-white text-[#072B66] hover:bg-[#E3F2FD] px-3 py-1.5 text-xs font-extrabold shadow-xs transition cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5 text-[#2196F3]" />
              <span className="hidden sm:inline">{t("common.printPdf")}</span>
              <span className="sm:hidden">{t("common.print")}</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label={t("common.close")}
              className="p-1.5 rounded-xl bg-white/15 hover:bg-white/25 text-white transition cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-3 sm:p-6 space-y-5">
          {/* ============== A4 OFFICIAL MADRASAH PAD SHEET (Always crisp paper white) ============== */}
          <div
            ref={padRef}
            className="relative bg-white text-slate-900 rounded-2xl print:rounded-none border-2 border-[#0D47A1]/25 print:border-[#0D47A1]/50 shadow-lg print:shadow-none max-w-[794px] mx-auto overflow-hidden"
          >
            {/* Top Ornamental Accent Bar */}
            <div className="h-2.5 bg-gradient-to-r from-[#072B66] via-[#0D47A1] to-[#2196F3]" />

            <div className="relative p-5 sm:p-10 print:p-8 space-y-6">
              {/* Subtle Center Watermark */}
              <div
                aria-hidden="true"
                className="pointer-events-none select-none absolute inset-0 flex items-center justify-center overflow-hidden"
              >
                <div className="text-center opacity-[0.045] -rotate-12">
                  <p className="text-6xl sm:text-7xl font-black text-[#0D47A1] tracking-wider">
                    {t("brand.name")}
                  </p>
                  <p className="text-2xl font-bold text-[#0D47A1] tracking-[0.25em] uppercase mt-1">
                    {siteConfig.identity.name.en}
                  </p>
                </div>
              </div>

              {/* Letterhead */}
              <header className="relative z-10 text-center space-y-2 pb-5 border-b-4 border-double border-[#0D47A1]">
                <p className="font-arabic text-base sm:text-lg text-[#0D47A1] tracking-wide">
                  بِسْمِ اللَّهِ الرَّحْمٰنِ الرَّحِيْمِ
                </p>

                <div className="flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-4 pt-1">
                  <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-[#E3F2FD] border-2 border-[#0D47A1]/30 flex items-center justify-center overflow-hidden shrink-0 shadow-xs">
                    {!logoError && siteConfig.identity.logo ? (
                      <img
                        src={siteConfig.identity.logo}
                        alt={t("brand.name")}
                        onError={() => setLogoError(true)}
                        className="w-full h-full object-contain p-1.5"
                      />
                    ) : (
                      <BookOpen className="w-7 h-7 text-[#0D47A1]" />
                    )}
                  </div>

                  <div className="text-center sm:text-start">
                    <h2 className="text-2xl sm:text-3xl font-black text-[#072B66] tracking-tight leading-tight">
                      {t("brand.name")}
                    </h2>
                    <p className="text-xs sm:text-sm font-extrabold uppercase tracking-[0.18em] text-[#2196F3] font-ubuntu-sans">
                      {siteConfig.identity.name.en}
                    </p>
                    <p className="text-[11px] sm:text-xs font-semibold text-slate-600 mt-0.5">
                      {t("brand.tagline")}
                    </p>
                  </div>
                </div>

                {/* Contact & Presence Meta Line */}
                <div className="pt-2.5 flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-[11px] text-slate-600 font-medium">
                  <span className="inline-flex items-center gap-1">
                    <Globe className="w-3 h-3 text-[#2196F3]" />
                    <span>{addressText}</span>
                  </span>
                  <span className="inline-flex items-center gap-1 font-ubuntu-sans" dir="ltr">
                    <Mail className="w-3 h-3 text-[#2196F3]" />
                    <span>{siteConfig.contact.email}</span>
                  </span>
                  <span className="inline-flex items-center gap-1 font-ubuntu-sans" dir="ltr">
                    <Phone className="w-3 h-3 text-[#2196F3]" />
                    <span>{siteConfig.contact.whatsapp}</span>
                  </span>
                </div>
              </header>

              {/* Memo Number & Date Row */}
              <div className="relative z-10 flex flex-wrap items-center justify-between gap-2 text-xs font-bold text-slate-700 bg-[#F4F9FF] border border-[#90CAF9]/70 rounded-xl px-4 py-2.5">
                <div>
                  <span className="text-slate-500">{t("notices.memoNo")}: </span>
                  <span className="text-[#072B66] font-mono font-extrabold" dir="ltr">
                    {notice.memoNo || "—"}
                  </span>
                </div>
                <div>
                  <span className="text-slate-500">{t("common.date")}: </span>
                  <span className="text-[#072B66] font-extrabold">
                    {formatDateValue(notice.createdAt)}
                  </span>
                </div>
              </div>

              {/* Official Notice Heading & Subject */}
              <div className="relative z-10 text-center space-y-2.5">
                <span
                  className={`inline-flex items-center gap-1.5 px-4 py-1 rounded-full text-xs font-extrabold tracking-wide border ${
                    isUrgent
                      ? "bg-rose-50 text-rose-700 border-rose-300"
                      : "bg-[#E3F2FD] text-[#072B66] border-[#90CAF9]"
                  }`}
                >
                  {isUrgent && <AlertTriangle className="w-3.5 h-3.5" />}
                  <span>
                    {isUrgent
                      ? t("notices.urgentNoticeHeading")
                      : t("notices.normalNoticeHeading")}
                  </span>
                </span>

                <div className="text-start border-s-4 border-[#0D47A1] bg-[#F8FBFF] px-4 py-3 rounded-e-xl space-y-1">
                  <p className="text-xs sm:text-sm font-extrabold text-[#072B66]">
                    <span className="text-[#2196F3] me-1.5">{t("notices.subject")}:</span>
                    {noticeTitle}
                  </p>
                  <p className="text-[11px] text-slate-600 font-semibold">
                    <span className="text-slate-500 me-1">{t("notices.recipient")}:</span>
                    {audienceLabelMap[notice.targetAudience] || audienceLabelMap.all}
                  </p>
                </div>
              </div>

              {/* Formal Notice Body */}
              <div className="relative z-10 min-h-[180px] text-xs sm:text-sm text-slate-800 leading-[1.95] whitespace-pre-line px-1">
                {noticeDescription}
              </div>

              {/* Optional Attachment Link */}
              {notice.attachmentUrl && (
                <div className="relative z-10 pt-2">
                  <a
                    href={notice.attachmentUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-xl bg-[#E3F2FD] hover:bg-[#0D47A1] text-[#0D47A1] hover:text-white border border-[#90CAF9] px-3.5 py-2 text-xs font-bold transition print:border-slate-300"
                  >
                    <Paperclip className="w-3.5 h-3.5" />
                    <span>{t("notices.attachmentLink")}</span>
                  </a>
                </div>
              )}

              {/* Formal Signature & Seal Block */}
              <footer className="relative z-10 pt-8 mt-6 border-t border-[#90CAF9]/60 flex flex-col sm:flex-row items-start sm:items-end justify-between gap-6">
                <div className="text-[11px] text-slate-500 space-y-1">
                  <p className="font-bold text-[#0D47A1]">{t("notices.digitalIssued")}</p>
                  <p>
                    {t("notices.publishedBy")}: {notice.publishedBy || t("notices.adminDefaultPublisher")}
                  </p>
                  <p className="font-ubuntu-sans text-[10px] text-slate-400" dir="ltr">
                    {siteConfig.identity.siteUrl}
                  </p>
                </div>

                <div className="text-center min-w-[200px] self-end">
                  <div className="w-44 mx-auto border-b-2 border-[#072B66]/70 pb-1 mb-1.5">
                    <span className="text-sm text-[#0D47A1]/80 italic">{t("notices.byOrder")}</span>
                  </div>
                  <p className="text-sm font-black text-[#072B66]">{signatoryName}</p>
                  <p className="text-[11px] font-bold text-[#2196F3]">{signatoryTitle}</p>
                  <p className="text-[11px] font-semibold text-slate-500">
                    {t("brand.name")}
                  </p>
                </div>
              </footer>
            </div>

            {/* Bottom Institutional Strip */}
            <div className="bg-[#F4F9FF] border-t border-[#90CAF9]/50 px-6 py-2 text-center text-[10px] text-slate-500 font-medium">
              {t("brand.pledge")}
            </div>
          </div>

          {/* ============== INTERACTIVE ACKNOWLEDGE & REACTION BAR (Screen Only) ============== */}
          {typeof onAcknowledge === "function" && (
            <div className="max-w-[794px] mx-auto bg-white dark:bg-[#0F1F3D] rounded-2xl border border-[#90CAF9]/70 dark:border-[#1E3A6D] p-4 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="space-y-0.5">
                <p className="text-xs font-extrabold text-[#072B66] dark:text-white flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                  <span>{t("notices.ackSectionTitle")}</span>
                </p>
                {myAck ? (
                  <p className="text-[11px] text-emerald-700 dark:text-emerald-400 font-semibold">
                    {t("notices.acknowledgedMeta", {
                      reaction:
                        myAck.reaction === "acknowledged"
                          ? t("notices.acknowledgedShort")
                          : myAck.reaction,
                    })}{" "}
                    &bull; {formatDateTimeValue(myAck.timestamp)}
                  </p>
                ) : (
                  <p className="text-[11px] text-slate-500 dark:text-slate-300">
                    {t("notices.ackHint")}
                  </p>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <button
                  type="button"
                  disabled={acknowledging}
                  onClick={() => onAcknowledge(notice._id || notice.id, "acknowledged")}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-extrabold transition cursor-pointer disabled:opacity-60 ${
                    myAck?.reaction === "acknowledged"
                      ? "bg-emerald-600 text-white shadow-xs"
                      : "bg-[#0D47A1] hover:bg-[#09357A] text-white"
                  }`}
                >
                  {acknowledging ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <CheckCircle2 className="w-3.5 h-3.5" />
                  )}
                  <span>
                    {myAck ? t("notices.acknowledgedLabel") : t("notices.acknowledgeBtn")}
                  </span>
                </button>

                {["👍", "✅"].map((emoji) => {
                  const isSelected = myAck?.reaction === emoji;
                  return (
                    <button
                      key={emoji}
                      type="button"
                      disabled={acknowledging}
                      onClick={() => onAcknowledge(notice._id || notice.id, emoji)}
                      title={t("notices.reactionTitle", { emoji })}
                      className={`inline-flex items-center gap-1 px-3 py-2 rounded-xl text-xs font-bold border transition cursor-pointer disabled:opacity-60 ${
                        isSelected
                          ? "bg-[#E3F2FD] dark:bg-[#162C54] border-[#2196F3] text-[#0D47A1] dark:text-white ring-2 ring-[#2196F3]/30"
                          : "bg-slate-50 dark:bg-[#13264A] hover:bg-[#E3F2FD] dark:hover:bg-[#162C54] border-slate-200 dark:border-[#244785] text-slate-700 dark:text-slate-200"
                      }`}
                    >
                      <span>{emoji}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* ============== ADMIN / SUPER ADMIN READ & ACKNOWLEDGEMENT AUDIT VIEW ============== */}
          {isAdmin && (
            <div className="max-w-[794px] mx-auto bg-white dark:bg-[#0F1F3D] rounded-2xl border border-[#90CAF9]/70 dark:border-[#1E3A6D] p-4 sm:p-5 shadow-sm space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 pb-3 border-b border-slate-200 dark:border-[#1E3A6D]">
                <div>
                  <h3 className="text-sm font-extrabold text-[#072B66] dark:text-white flex items-center gap-2">
                    <Users className="w-4 h-4 text-[#2196F3]" />
                    <span>{t("notices.trackingTitle")}</span>
                  </h3>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    {t("notices.trackingSub")}
                  </p>
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setTrackingTab("ack")}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer inline-flex items-center gap-1.5 ${
                      trackingTab === "ack"
                        ? "bg-emerald-600 text-white"
                        : "bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-100"
                    }`}
                  >
                    <ThumbsUp className="w-3.5 h-3.5" />
                    <span>{t("notices.ackTab", { count: formatNumber(ackList.length) })}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setTrackingTab("read")}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer inline-flex items-center gap-1.5 ${
                      trackingTab === "read"
                        ? "bg-[#0D47A1] text-white"
                        : "bg-[#E3F2FD] dark:bg-[#13264A] text-[#0D47A1] dark:text-[#90CAF9] hover:bg-[#90CAF9]/40"
                    }`}
                  >
                    <Eye className="w-3.5 h-3.5" />
                    <span>{t("notices.readTab", { count: formatNumber(readList.length) })}</span>
                  </button>
                </div>
              </div>

              {trackingTab === "ack" ? (
                ackList.length === 0 ? (
                  <p className="text-center py-6 text-xs text-slate-500 dark:text-slate-400">
                    {t("notices.noAcksYet")}
                  </p>
                ) : (
                  <div className="divide-y divide-slate-100 dark:divide-[#1E3A6D] max-h-60 overflow-y-auto">
                    {ackList.map((entry, idx) => {
                      const roleMeta = roleLabelMap[entry.role] || {
                        label: entry.role || t("messages.defaultUser"),
                        cls: "bg-slate-100 dark:bg-[#13264A] text-slate-700 dark:text-slate-300 border-slate-200 dark:border-[#244785]",
                      };
                      return (
                        <div
                          key={`${entry.userId || entry.email}-${idx}`}
                          className="py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs"
                        >
                          <div className="flex items-center gap-2 min-w-0">
                            <span className="font-bold text-[#072B66] dark:text-white truncate">
                              {entry.name}
                            </span>
                            <span
                              className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${roleMeta.cls}`}
                            >
                              {roleMeta.label}
                            </span>
                          </div>
                          <div className="flex items-center gap-2.5">
                            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300 font-bold text-[11px]">
                              {entry.reaction === "acknowledged"
                                ? t("notices.acknowledgedLabel")
                                : entry.reaction}
                            </span>
                            <span className="inline-flex items-center gap-1 text-[11px] text-slate-500 dark:text-slate-400">
                              <Clock className="w-3 h-3" />
                              {formatDateTimeValue(entry.timestamp)}
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )
              ) : readList.length === 0 ? (
                <p className="text-center py-6 text-xs text-slate-500 dark:text-slate-400">
                  {t("notices.noReadsYet")}
                </p>
              ) : (
                <div className="divide-y divide-slate-100 dark:divide-[#1E3A6D] max-h-60 overflow-y-auto">
                  {readList.map((entry, idx) => {
                    const roleMeta = roleLabelMap[entry.role] || {
                      label: entry.role || t("messages.defaultUser"),
                      cls: "bg-slate-100 dark:bg-[#13264A] text-slate-700 dark:text-slate-300 border-slate-200 dark:border-[#244785]",
                    };
                    return (
                      <div
                        key={`${entry.userId || entry.email}-${idx}`}
                        className="py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs"
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <span className="font-bold text-[#072B66] dark:text-white truncate">
                            {entry.name}
                          </span>
                          <span
                            className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${roleMeta.cls}`}
                          >
                            {roleMeta.label}
                          </span>
                          {entry.email && (
                            <span className="text-[10px] text-slate-400 font-ubuntu-sans hidden sm:inline" dir="ltr">
                              ({entry.email})
                            </span>
                          )}
                        </div>
                        <span className="inline-flex items-center gap-1 text-[11px] text-slate-500 dark:text-slate-400">
                          <Clock className="w-3 h-3" />
                          {formatDateTimeValue(entry.readAt)}
                        </span>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
