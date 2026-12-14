"use client";

import { useState, useEffect, useRef } from "react";
import { useReactToPrint } from "react-to-print";
import {
  X,
  Printer,
  CheckCircle2,
  XCircle,
  Clock,
  Mail,
  Phone,
  Globe2,
  MapPin,
  User,
  Users,
  Calendar,
  BookOpen,
  GraduationCap,
  Languages,
  ShieldCheck,
  CreditCard,
  Clock3,
  CalendarDays,
  FileText,
  Sparkles,
  Hash,
  Loader2,
  MessageSquare,
  AlertCircle,
  UserCheck,
  Award,
  Layers,
} from "lucide-react";
import { buildApiUrl, buildClientAuthHeaders } from "@/lib/api-client";
import { getCachedData, swrFetchJson } from "@/lib/client-cache";
import { useLanguage } from "@/context/LanguageContext";
import OnlineStatusDot from "@/components/shared/OnlineStatusDot";
import CountryFlag from "@/components/shared/CountryFlag";

function hasVal(v) {
  if (v === undefined || v === null) return false;
  if (Array.isArray(v)) return v.length > 0;
  return String(v).trim() !== "";
}

function InfoCell({ icon: Icon, label, value, emptyLabel, mono = false, ltr = false }) {
  const display = hasVal(value) ? String(value).trim() : emptyLabel;
  const isEmpty = display === emptyLabel;

  return (
    <div className="rounded-xl bg-[#F8FBFF] dark:bg-[#13264A] border border-[#90CAF9]/45 dark:border-[#1E3A6D] px-3.5 py-2.5 space-y-0.5 print:border-slate-200 print:bg-white">
      <p className="text-[11px] font-bold text-slate-500 dark:text-slate-400 flex items-center gap-1.5 print:text-slate-500">
        {Icon && <Icon className="w-3.5 h-3.5 text-[#2196F3] shrink-0" />}
        <span>{label}</span>
      </p>
      <p
        dir={ltr ? "ltr" : undefined}
        className={`text-xs sm:text-[13px] font-bold leading-snug break-words ${
          mono ? "font-mono" : ""
        } ${
          isEmpty
            ? "text-slate-400 dark:text-slate-500 italic font-medium"
            : "text-[#072B66] dark:text-white print:text-[#072B66]"
        }`}
      >
        {display}
      </p>
    </div>
  );
}

function SectionHeading({ numberLabel, icon: Icon, title }) {
  return (
    <div className="flex items-center justify-between gap-2 pb-2 border-b-2 border-[#E3F2FD] dark:border-[#1E3A6D] print:border-slate-200">
      <div className="flex items-center gap-2.5">
        <span className="w-7 h-7 rounded-lg bg-[#0D47A1] text-white text-xs font-extrabold flex items-center justify-center shrink-0">
          {numberLabel}
        </span>
        <div className="flex items-center gap-1.5">
          {Icon && <Icon className="w-4 h-4 text-[#2196F3] shrink-0" />}
          <h4 className="text-sm sm:text-base font-extrabold text-[#072B66] dark:text-white print:text-[#072B66]">
            {title}
          </h4>
        </div>
      </div>
    </div>
  );
}

export default function StudentDetailsModal({
  mode = "student", // "student" | "admission"
  student = null,
  enrollment = null,
  fallbackEnrollments = [],
  isOpen = false,
  onClose,
  onApprove,
  onReject,
  processingId = null,
}) {
  const { t, locale, formatNumber } = useLanguage();
  const emptyFallback = t("common.notProvided");

  const formatDateValue = (dateVal, includeTime = false) => {
    if (!dateVal) return emptyFallback;
    const d = new Date(dateVal);
    if (Number.isNaN(d.getTime())) return String(dateVal);
    if (includeTime) {
      return d.toLocaleString(locale, {
        year: "numeric",
        month: "long",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      });
    }
    return d.toLocaleDateString(locale, {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  const formatListOrText = (val) => {
    if (Array.isArray(val)) {
      const cleaned = val.map((item) => String(item || "").trim()).filter(Boolean);
      return cleaned.length > 0 ? cleaned.join(", ") : emptyFallback;
    }
    return hasVal(val) ? String(val).trim() : emptyFallback;
  };

  const formatGender = (val) => {
    const g = String(val || "").toLowerCase().trim();
    if (!g) return emptyFallback;
    if (g === "male" || g === "পুরুষ") return t("profile.genderMale");
    if (g === "female" || g === "মহিলা" || g === "নারী") return t("profile.genderFemale");
    return String(val);
  };

  const formatStatusLabel = (status, isAdmission = false) => {
    const s = String(status || (isAdmission ? "pending" : "active")).toLowerCase();
    if (isAdmission) {
      if (s === "approved") return t("common.approved");
      if (s === "rejected") return t("common.rejected");
      return t("common.pending");
    }
    if (s === "inactive") return t("common.inactive");
    if (s === "suspended") return t("common.suspended");
    return t("common.active");
  };

  const formatAuthProvider = (val) => {
    const p = String(val || "").toLowerCase().trim();
    if (!p || p === "credentials" || p === "email") return t("studentModal.authEmailPassword");
    if (p === "google") return "Google OAuth";
    return String(val);
  };

  const printRef = useRef(null);
  const [freshData, setFreshData] = useState(null);
  const [loadingFresh, setLoadingFresh] = useState(false);
  const [financeHistory, setFinanceHistory] = useState(null);

  const isAdmissionMode = mode === "admission";
  const targetId = isAdmissionMode
    ? enrollment?._id || enrollment?.id || null
    : student?._id || student?.id || null;

  const financeStudentEmail = (
    isAdmissionMode ? enrollment?.userEmail : student?.email
  )?.trim()?.toLowerCase() || "";
  const financeStudentId = (
    isAdmissionMode ? enrollment?.studentId : student?.studentId
  )?.trim() || "";
  const financeCacheKey = `${targetId || ""}|${financeStudentEmail}|${financeStudentId}`;

  // Fetch student finance payment history for Admin view (with SWR client cache)
  useEffect(() => {
    if (!isOpen || isAdmissionMode || (!targetId && !financeStudentEmail)) return;

    let cancelled = false;
    const params = new URLSearchParams();
    if (financeStudentEmail) params.set("email", financeStudentEmail);
    if (financeStudentId) params.set("studentId", financeStudentId);
    const cacheId = `student-finance:${financeCacheKey}`;

    const cached = getCachedData(cacheId, 60000);
    if (cached?.data && cached.isStale) {
      Promise.resolve().then(() => {
        if (!cancelled) {
          setFinanceHistory({
            cacheKey: financeCacheKey,
            summary: cached.data.summary || { totalIncome: 0, totalExpense: 0, count: 0 },
            transactions: Array.isArray(cached.data.transactions) ? cached.data.transactions : [],
          });
        }
      });
    }

    swrFetchJson(
      cacheId,
      async () => {
        const res = await fetch(
          buildApiUrl(
            `/api/finance/user-history/${encodeURIComponent(targetId || "lookup")}?${params.toString()}`
          ),
          { headers: buildClientAuthHeaders() }
        );
        return res.ok ? res.json() : null;
      },
      { maxAgeMs: 60000 }
    )
      .then((data) => {
        if (!cancelled && data?.success) {
          setFinanceHistory({
            cacheKey: financeCacheKey,
            summary: data.summary || { totalIncome: 0, totalExpense: 0, count: 0 },
            transactions: Array.isArray(data.transactions) ? data.transactions : [],
          });
        }
      })
      .catch(() => {});

    return () => {
      cancelled = true;
    };
  }, [isOpen, isAdmissionMode, targetId, financeStudentEmail, financeStudentId, financeCacheKey]);

  const activeFinanceHistory =
    !isAdmissionMode && financeHistory && financeHistory.cacheKey === financeCacheKey
      ? financeHistory
      : null;

  // Fetch complete fresh MongoDB record when modal opens (SWR instant hydrate + background refresh)
  useEffect(() => {
    if (!isOpen || !targetId) return;

    let cancelled = false;
    const cacheId = `student-detail:${mode}:${String(targetId)}`;
    const cached = getCachedData(cacheId, 45000);

    const loadFullRecord = async () => {
      if (cached?.data) {
        setFreshData({
          targetId: String(targetId),
          mode,
          ...cached.data,
        });
      } else {
        setLoadingFresh(true);
      }

      try {
        const endpoint = isAdmissionMode
          ? `/api/course-enrollments/${encodeURIComponent(targetId)}`
          : `/api/users/users/${encodeURIComponent(targetId)}`;

        const data = await swrFetchJson(
          cacheId,
          async () => {
            const res = await fetch(buildApiUrl(endpoint), {
              headers: buildClientAuthHeaders(),
            });
            const json = await res.json().catch(() => ({}));
            return res.ok && json.success ? json : null;
          },
          { maxAgeMs: 45000 }
        );

        if (!cancelled && data?.success) {
          setFreshData({
            targetId: String(targetId),
            mode,
            ...data,
          });
        }
      } catch (err) {
        console.error("Failed to fetch full student/admission details:", err);
      } finally {
        if (!cancelled) setLoadingFresh(false);
      }
    };

    loadFullRecord();
    return () => {
      cancelled = true;
    };
  }, [isOpen, targetId, isAdmissionMode, mode]);

  // Escape key close & body scroll lock
  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e) => {
      if (e.key === "Escape") onClose?.();
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleKey);
    };
  }, [isOpen, onClose]);

  const activeFresh =
    freshData && targetId && freshData.targetId === String(targetId) && freshData.mode === mode
      ? freshData
      : null;

  const admissionDoc = isAdmissionMode
    ? {
        ...(enrollment || {}),
        ...(activeFresh?.enrollment || {}),
        ...(enrollment?.status ? { status: enrollment.status } : {}),
        ...(enrollment?.studentId ? { studentId: enrollment.studentId } : {}),
        ...(enrollment?.adminFeedback !== undefined ? { adminFeedback: enrollment.adminFeedback } : {}),
      }
    : null;

  const studentUserDoc = isAdmissionMode
    ? activeFresh?.user || null
    : { ...(student || {}), ...(activeFresh?.user || {}) };

  const studentEnrollments = isAdmissionMode
    ? admissionDoc
      ? [admissionDoc]
      : []
    : Array.isArray(activeFresh?.enrollments) && activeFresh.enrollments.length > 0
      ? activeFresh.enrollments
      : Array.isArray(fallbackEnrollments)
        ? fallbackEnrollments
        : [];

  const latestEnrollment = studentEnrollments[0] || null;
  const studentAssignments = Array.isArray(activeFresh?.assignments) ? activeFresh.assignments : [];

  const displayName = isAdmissionMode
    ? admissionDoc?.userName || studentUserDoc?.name || t("studentModal.defaultApplicant")
    : studentUserDoc?.name || latestEnrollment?.userName || t("studentModal.defaultStudent");

  const handlePrint = useReactToPrint({
    contentRef: printRef,
    documentTitle: `${isAdmissionMode ? "Admission_Form" : "Student_Profile"}_${String(displayName).replace(/\s+/g, "_")}`,
  });

  if (!isOpen || (!student && !enrollment)) return null;

  const photoSrc = studentUserDoc?.image || studentUserDoc?.photoUrl || "";
  const studentIdDisplay =
    (isAdmissionMode ? admissionDoc?.studentId : studentUserDoc?.studentId) ||
    studentUserDoc?.studentId ||
    latestEnrollment?.studentId ||
    "";

  const statusRaw = isAdmissionMode
    ? String(admissionDoc?.status || "pending").toLowerCase()
    : String(studentUserDoc?.status || "active").toLowerCase();

  const isPending = isAdmissionMode && statusRaw === "pending";
  const isApprovedOrActive = isAdmissionMode
    ? statusRaw === "approved"
    : statusRaw === "active";
  const isRejectedOrInactive = isAdmissionMode
    ? statusRaw === "rejected"
    : statusRaw === "inactive" || statusRaw === "suspended";

  const isProcessing = Boolean(
    processingId && targetId && String(processingId) === String(targetId)
  );

  const emailVal = isAdmissionMode
    ? admissionDoc?.userEmail || studentUserDoc?.email
    : studentUserDoc?.email || latestEnrollment?.userEmail;
  const guardianEmailVal = isAdmissionMode
    ? admissionDoc?.guardianEmail || studentUserDoc?.guardianEmail
    : studentUserDoc?.guardianEmail || latestEnrollment?.guardianEmail;
  const guardianRoutingVal = isAdmissionMode
    ? admissionDoc?.guardianEmailRouting || studentUserDoc?.guardianEmailRouting || "both"
    : studentUserDoc?.guardianEmailRouting || latestEnrollment?.guardianEmailRouting || "both";
  const guardianRoutingLabel =
    guardianRoutingVal === "guardian_only"
      ? t("profile.routingGuardianOnly")
      : guardianRoutingVal === "student_only"
        ? t("profile.routingStudentOnly")
        : t("profile.routingBoth");
  const phoneVal = isAdmissionMode
    ? admissionDoc?.phone || studentUserDoc?.phone
    : studentUserDoc?.phone || latestEnrollment?.phone;
  const whatsappVal = isAdmissionMode
    ? admissionDoc?.whatsapp || studentUserDoc?.whatsapp || admissionDoc?.phone
    : studentUserDoc?.whatsapp || latestEnrollment?.whatsapp || phoneVal;
  const fatherNameVal = isAdmissionMode
    ? admissionDoc?.fatherName || studentUserDoc?.fatherName
    : studentUserDoc?.fatherName || latestEnrollment?.fatherName;
  const dobVal = isAdmissionMode
    ? admissionDoc?.dateOfBirth || studentUserDoc?.dateOfBirth
    : studentUserDoc?.dateOfBirth || latestEnrollment?.dateOfBirth;
  const countryVal = isAdmissionMode
    ? admissionDoc?.country || studentUserDoc?.country
    : studentUserDoc?.country || latestEnrollment?.country;
  const countryCodeVal = isAdmissionMode
    ? admissionDoc?.countryCode || studentUserDoc?.countryCode
    : studentUserDoc?.countryCode || latestEnrollment?.countryCode;
  const nationalityVal = isAdmissionMode
    ? admissionDoc?.nationality || studentUserDoc?.nationality
    : studentUserDoc?.nationality || latestEnrollment?.nationality;
  const languagesVal = isAdmissionMode
    ? admissionDoc?.languagesUnderstood || studentUserDoc?.languagesUnderstood
    : studentUserDoc?.languagesUnderstood || latestEnrollment?.languagesUnderstood;
  const addressVal = studentUserDoc?.address || admissionDoc?.address || "";
  const genderVal = studentUserDoc?.gender || admissionDoc?.gender || "";
  const bioVal = studentUserDoc?.bio || "";

  const enrolledCourses = Array.isArray(studentUserDoc?.enrolledCourses)
    ? studentUserDoc.enrolledCourses
    : [];

  return (
    <div
      className="fixed inset-0 z-50 bg-[#072B66]/70 backdrop-blur-sm flex items-center justify-center p-2.5 sm:p-5 overflow-y-auto"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose?.();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="student-details-modal-title"
        className="relative w-full max-w-4xl bg-white dark:bg-[#0F1F3D] rounded-2xl sm:rounded-3xl shadow-2xl border border-[#90CAF9]/80 dark:border-[#1E3A6D] overflow-hidden my-3 sm:my-4 flex flex-col max-h-[92vh]"
      >
        {/* Top Sticky Toolbar (Non-Printable) */}
        <div className="sticky top-0 z-20 bg-white/95 dark:bg-[#0F1F3D]/95 backdrop-blur-md border-b border-[#90CAF9]/50 dark:border-[#1E3A6D] px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-[#E3F2FD] dark:bg-[#13264A] text-[#0D47A1] dark:text-[#90CAF9] flex items-center justify-center shrink-0">
              {isAdmissionMode ? (
                <FileText className="w-5 h-5" />
              ) : (
                <GraduationCap className="w-5 h-5" />
              )}
            </div>
            <div className="min-w-0">
              <h2
                id="student-details-modal-title"
                className="text-sm sm:text-base font-extrabold text-[#072B66] dark:text-white truncate"
              >
                {isAdmissionMode
                  ? t("studentModal.admissionTitle")
                  : t("studentModal.profileTitle")}
              </h2>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                <span>{t("studentModal.readOnlyRecord")}</span>
                {loadingFresh && (
                  <span className="inline-flex items-center gap-1 text-[#2196F3] dark:text-[#64B5F6] font-bold">
                    <Loader2 className="w-3 h-3 animate-spin" />
                    <span>{t("studentModal.syncingDb")}</span>
                  </span>
                )}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <button
              type="button"
              onClick={handlePrint}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#E3F2FD] dark:bg-[#13264A] hover:bg-[#2196F3] text-[#0D47A1] dark:text-[#90CAF9] hover:text-white text-xs font-bold transition cursor-pointer"
              title={t("studentModal.printTitle")}
            >
              <Printer className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">{t("studentModal.printPdf")}</span>
            </button>

            {isPending && onApprove && (
              <button
                type="button"
                disabled={isProcessing}
                onClick={() => onApprove(targetId)}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white text-xs font-bold transition cursor-pointer"
              >
                {isProcessing ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <CheckCircle2 className="w-3.5 h-3.5" />
                )}
                <span>{t("studentModal.approveBtn")}</span>
              </button>
            )}

            {isPending && onReject && (
              <button
                type="button"
                disabled={isProcessing}
                onClick={() => onReject(admissionDoc)}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-red-600 hover:bg-red-700 disabled:opacity-60 text-white text-xs font-bold transition cursor-pointer"
              >
                <XCircle className="w-3.5 h-3.5" />
                <span>{t("studentModal.rejectBtn")}</span>
              </button>
            )}

            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-xl text-slate-500 dark:text-slate-400 hover:text-[#072B66] dark:hover:text-white hover:bg-[#E3F2FD]/70 dark:hover:bg-[#13264A] transition cursor-pointer"
              aria-label={t("common.close")}
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Scrollable Printable Academic Record Body */}
        <div className="overflow-y-auto flex-1 bg-slate-50/70 dark:bg-[#081226] p-3 sm:p-6">
          <div
            ref={printRef}
            className="bg-white dark:bg-[#0F1F3D] rounded-2xl border border-[#90CAF9]/70 dark:border-[#1E3A6D] shadow-sm overflow-hidden print:bg-white print:border-0 print:shadow-none print:rounded-none"
          >
            {/* Institutional Hero Banner */}
            <div className="bg-gradient-to-br from-[#072B66] via-[#0D47A1] to-[#1565C0] text-white px-5 sm:px-8 py-6">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-4 mb-5 border-b border-white/15">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-lg bg-white/15 border border-white/25 flex items-center justify-center">
                    <BookOpen className="w-4 h-4 text-[#90CAF9]" />
                  </div>
                  <div>
                    <p className="text-xs sm:text-sm font-extrabold tracking-tight leading-tight">
                      {t("brand.name")}
                    </p>
                    <p className="text-[10px] text-[#90CAF9] uppercase tracking-wider">
                      {t("brand.mode")} &bull; {t("brand.serviceArea")}
                    </p>
                  </div>
                </div>
                <span className="text-[10px] font-bold uppercase tracking-widest bg-white/15 border border-white/20 px-2.5 py-1 rounded-full">
                  {isAdmissionMode
                    ? t("studentModal.admissionBadge")
                    : t("studentModal.studentRecordBadge")}
                </span>
              </div>

              <div className="flex flex-col sm:flex-row items-center sm:items-start gap-5">
                {/* Profile Avatar */}
                <div className="relative shrink-0">
                  {photoSrc ? (
                    <img
                      src={photoSrc}
                      alt={displayName}
                      className="w-24 h-24 sm:w-28 sm:h-28 rounded-2xl object-cover border-3 border-white/80 shadow-lg bg-white"
                    />
                  ) : (
                    <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-2xl bg-white/15 border-2 border-white/40 flex items-center justify-center text-3xl sm:text-4xl font-extrabold text-white shadow-inner">
                      {String(displayName).charAt(0).toUpperCase()}
                    </div>
                  )}
                  <OnlineStatusDot
                    isOnline={Boolean(studentUserDoc?.isOnline)}
                    size="lg"
                    className="absolute -bottom-1 -end-1 print:hidden"
                  />
                </div>

                {/* Primary Identity Details */}
                <div className="flex-1 text-center sm:text-start space-y-2.5 min-w-0">
                  <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
                    <h3 className="text-xl sm:text-2xl font-extrabold tracking-tight text-white break-words">
                      {displayName}
                    </h3>
                    <span
                      className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                        isApprovedOrActive
                          ? "bg-emerald-400/20 text-emerald-100 border border-emerald-300/40"
                          : isRejectedOrInactive
                            ? "bg-red-400/20 text-red-100 border border-red-300/40"
                            : "bg-amber-400/20 text-amber-100 border border-amber-300/40"
                      }`}
                    >
                      {isApprovedOrActive ? (
                        <CheckCircle2 className="w-3 h-3" />
                      ) : isRejectedOrInactive ? (
                        <XCircle className="w-3 h-3" />
                      ) : (
                        <Clock className="w-3 h-3" />
                      )}
                      <span>{formatStatusLabel(statusRaw, isAdmissionMode)}</span>
                    </span>
                    {!isAdmissionMode && studentUserDoc?.attendanceMetrics && (
                      <>
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-white/15 text-amber-200 border border-white/25">
                          <CalendarDays className="w-3 h-3" />
                          <span>
                            {t("attendanceCounters.approvedLeaveDays")}:{" "}
                            {formatNumber(studentUserDoc.attendanceMetrics.approvedLeaveDays || 0)}
                          </span>
                        </span>
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-white/15 text-rose-200 border border-white/25">
                          <AlertCircle className="w-3 h-3" />
                          <span>
                            {t("attendanceCounters.missedClasses")}:{" "}
                            {formatNumber(studentUserDoc.attendanceMetrics.missedClasses || 0)}
                          </span>
                        </span>
                      </>
                    )}
                  </div>

                  {isAdmissionMode && admissionDoc?.courseTitle && (
                    <p className="text-xs sm:text-sm font-bold text-[#E3F2FD]">
                      {t("studentModal.appliedCourseLabel")} {admissionDoc.courseTitle}
                    </p>
                  )}

                  <div className="flex flex-wrap items-center justify-center sm:justify-start gap-x-4 gap-y-1.5 text-xs text-[#E3F2FD]">
                    {hasVal(studentIdDisplay) && (
                      <span className="inline-flex items-center gap-1.5 bg-white/15 px-2.5 py-1 rounded-lg font-mono font-bold text-white border border-white/20">
                        <Hash className="w-3.5 h-3.5 text-[#90CAF9]" />
                        <span>
                          {t("studentModal.idPrefix")} {studentIdDisplay}
                        </span>
                      </span>
                    )}
                    {hasVal(emailVal) && (
                      <span className="inline-flex items-center gap-1.5 break-all" dir="ltr">
                        <Mail className="w-3.5 h-3.5 text-[#90CAF9] shrink-0" />
                        <span>{emailVal}</span>
                      </span>
                    )}
                    {hasVal(phoneVal) && (
                      <span className="inline-flex items-center gap-1.5" dir="ltr">
                        <Phone className="w-3.5 h-3.5 text-[#90CAF9] shrink-0" />
                        <span>{phoneVal}</span>
                      </span>
                    )}
                    {(hasVal(countryVal) || hasVal(countryCodeVal) || hasVal(nationalityVal)) && (
                      <CountryFlag
                        country={countryVal}
                        countryCode={countryCodeVal}
                        nationality={nationalityVal}
                        phone={phoneVal}
                        showName
                        size="sm"
                        className="text-[#E3F2FD]"
                      />
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Structured Content Sections */}
            <div className="p-4 sm:p-7 space-y-6">
              {/* Alert Banner if Admission Rejected with Feedback */}
              {isAdmissionMode && statusRaw === "rejected" && hasVal(admissionDoc?.adminFeedback) && (
                <div className="rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800 p-4 flex items-start gap-3">
                  <AlertCircle className="w-5 h-5 text-red-600 dark:text-red-400 shrink-0 mt-0.5" />
                  <div className="space-y-0.5">
                    <p className="text-xs font-extrabold text-red-800 dark:text-red-300">
                      {t("studentModal.rejectionHeading")}
                    </p>
                    <p className="text-xs text-red-700 dark:text-red-200 leading-relaxed">
                      {admissionDoc.adminFeedback}
                    </p>
                  </div>
                </div>
              )}

              {/* SECTION 1: Personal & Guardian */}
              <section className="space-y-3">
                <SectionHeading
                  numberLabel={formatNumber(1)}
                  icon={User}
                  title={t("studentModal.sec1Title")}
                />
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  <InfoCell icon={User} label={t("studentModal.fullName")} value={displayName} emptyLabel={emptyFallback} />
                  <InfoCell icon={Users} label={t("studentModal.fatherName")} value={fatherNameVal} emptyLabel={emptyFallback} />
                  <InfoCell icon={Calendar} label={t("studentModal.dob")} value={formatDateValue(dobVal)} emptyLabel={emptyFallback} />
                  <InfoCell icon={Globe2} label={t("studentModal.nationality")} value={nationalityVal} emptyLabel={emptyFallback} />
                  <div className="rounded-xl bg-[#F8FBFF] dark:bg-[#13264A] border border-[#90CAF9]/45 dark:border-[#1E3A6D] px-3.5 py-2.5 space-y-0.5 print:bg-white print:border-slate-200">
                    <p className="text-[10px] font-bold uppercase tracking-wide text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                      <Globe2 className="w-3 h-3 text-[#2196F3] shrink-0" />
                      <span>{t("studentModal.country")}</span>
                    </p>
                    <div className="text-xs font-bold text-[#072B66] dark:text-white pt-0.5">
                      {hasVal(countryVal) || hasVal(countryCodeVal) || hasVal(nationalityVal) ? (
                        <CountryFlag
                          country={countryVal}
                          countryCode={countryCodeVal}
                          nationality={nationalityVal}
                          phone={phoneVal}
                          showName
                          size="sm"
                        />
                      ) : (
                        <span className="text-slate-400 font-normal">{emptyFallback}</span>
                      )}
                    </div>
                  </div>
                  <InfoCell icon={Languages} label={t("studentModal.languages")} value={formatListOrText(languagesVal)} emptyLabel={emptyFallback} />
                  {!isAdmissionMode && (
                    <InfoCell icon={UserCheck} label={t("studentModal.gender")} value={formatGender(genderVal)} emptyLabel={emptyFallback} />
                  )}
                  <InfoCell icon={Hash} label={t("studentModal.studentId")} value={studentIdDisplay} emptyLabel={emptyFallback} mono />
                  <InfoCell
                    icon={ShieldCheck}
                    label={isAdmissionMode ? t("studentModal.appStatus") : t("studentModal.accountStatus")}
                    value={formatStatusLabel(statusRaw, isAdmissionMode)}
                    emptyLabel={emptyFallback}
                  />
                </div>

                {!isAdmissionMode && (
                  <div className="rounded-xl bg-[#F8FBFF] dark:bg-[#13264A] border border-[#90CAF9]/45 dark:border-[#1E3A6D] px-4 py-3 space-y-1 print:bg-white print:border-slate-200">
                    <p className="text-[11px] font-bold text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5 text-[#2196F3]" />
                      <span>{t("studentModal.bioLabel")}</span>
                    </p>
                    <p
                      className={`text-xs sm:text-[13px] leading-relaxed ${
                        hasVal(bioVal)
                          ? "text-[#072B66] dark:text-slate-200 font-medium print:text-[#072B66]"
                          : "text-slate-400 dark:text-slate-500 italic"
                      }`}
                    >
                      {hasVal(bioVal) ? bioVal : emptyFallback}
                    </p>
                  </div>
                )}
              </section>

              {/* SECTION 2: Contact & Address */}
              <section className="space-y-3">
                <SectionHeading
                  numberLabel={formatNumber(2)}
                  icon={Phone}
                  title={t("studentModal.sec2Title")}
                />
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  <InfoCell icon={Mail} label={t("studentModal.studentEmail")} value={emailVal} emptyLabel={emptyFallback} ltr />
                  <InfoCell icon={Mail} label={t("studentModal.guardianEmail")} value={guardianEmailVal} emptyLabel={emptyFallback} ltr />
                  <InfoCell icon={ShieldCheck} label={t("studentModal.emailRouting")} value={guardianRoutingLabel} emptyLabel={emptyFallback} />
                  <InfoCell icon={Phone} label={t("studentModal.phone")} value={phoneVal} emptyLabel={emptyFallback} ltr />
                  <InfoCell icon={MessageSquare} label={t("studentModal.whatsapp")} value={whatsappVal} emptyLabel={emptyFallback} ltr />
                  <InfoCell icon={MapPin} label={t("studentModal.address")} value={addressVal} emptyLabel={emptyFallback} />
                  <InfoCell
                    icon={ShieldCheck}
                    label={t("studentModal.emailVerification")}
                    value={
                      (isAdmissionMode ? admissionDoc?.emailVerified : studentUserDoc?.emailVerified)
                        ? t("common.verified")
                        : t("common.unverified")
                    }
                    emptyLabel={emptyFallback}
                  />
                  {isAdmissionMode ? (
                    <>
                      <InfoCell
                        icon={UserCheck}
                        label={t("studentModal.applicantType")}
                        value={
                          admissionDoc?.isGuest
                            ? t("studentModal.guestApplicant")
                            : t("studentModal.registeredAccount")
                        }
                        emptyLabel={emptyFallback}
                      />
                      <InfoCell
                        icon={ShieldCheck}
                        label={t("studentModal.verificationMethod")}
                        value={
                          admissionDoc?.verificationMethod ||
                          (admissionDoc?.emailVerifiedByMx ? t("studentModal.mxVerified") : emptyFallback)
                        }
                        emptyLabel={emptyFallback}
                      />
                      <InfoCell
                        icon={Calendar}
                        label={t("studentModal.emailVerifiedDate")}
                        value={formatDateValue(admissionDoc?.verifiedAt, true)}
                        emptyLabel={emptyFallback}
                      />
                    </>
                  ) : (
                    <InfoCell
                      icon={ShieldCheck}
                      label={t("studentModal.authProvider")}
                      value={formatAuthProvider(studentUserDoc?.authProvider)}
                      emptyLabel={emptyFallback}
                    />
                  )}
                </div>
              </section>

              {/* SECTION 3: Admission Course Details OR Student Enrolled Courses */}
              {isAdmissionMode ? (
                <section className="space-y-3">
                  <SectionHeading
                    numberLabel={formatNumber(3)}
                    icon={BookOpen}
                    title={t("studentModal.sec3AdmissionTitle")}
                  />
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                    <InfoCell icon={BookOpen} label={t("studentModal.selectedCourse")} value={admissionDoc?.courseTitle} emptyLabel={emptyFallback} />
                    <InfoCell icon={Layers} label={t("studentModal.courseSlug")} value={admissionDoc?.courseSlug} emptyLabel={emptyFallback} mono />
                    <InfoCell icon={Hash} label={t("studentModal.courseId")} value={admissionDoc?.courseId} emptyLabel={emptyFallback} mono />
                    <InfoCell icon={Clock3} label={t("studentModal.preferredSchedule")} value={admissionDoc?.preferredSchedule} emptyLabel={emptyFallback} />
                    <InfoCell icon={CalendarDays} label={t("studentModal.preferredDays")} value={formatListOrText(admissionDoc?.preferredDays)} emptyLabel={emptyFallback} />
                    <InfoCell icon={CreditCard} label={t("studentModal.courseFee")} value={admissionDoc?.fee} emptyLabel={emptyFallback} />
                    <InfoCell icon={CreditCard} label={t("studentModal.paymentMethod")} value={admissionDoc?.paymentMethod} emptyLabel={emptyFallback} />
                    <InfoCell
                      icon={CreditCard}
                      label={t("studentModal.paidAmount")}
                      value={
                        Number(admissionDoc?.paidAmount) > 0
                          ? `${admissionDoc?.currency || "USD"} ${admissionDoc.paidAmount}`
                          : t("common.unpaid")
                      }
                      emptyLabel={emptyFallback}
                      mono
                    />
                    <InfoCell icon={Hash} label={t("studentModal.txnId")} value={admissionDoc?.transactionId} emptyLabel={emptyFallback} mono />
                    <InfoCell icon={Phone} label={t("studentModal.senderAccount")} value={admissionDoc?.senderNumber} emptyLabel={emptyFallback} mono />
                    <InfoCell icon={Calendar} label={t("studentModal.paymentDate")} value={formatDateValue(admissionDoc?.paymentDate)} emptyLabel={emptyFallback} />
                    <InfoCell icon={User} label={t("studentModal.linkedUserId")} value={admissionDoc?.userId} emptyLabel={emptyFallback} mono />
                  </div>
                </section>
              ) : (
                <>
                  {/* Student Mode Section 3: Enrolled Courses & Admission History */}
                  <section className="space-y-3">
                    <SectionHeading
                      numberLabel={formatNumber(3)}
                      icon={BookOpen}
                      title={t("studentModal.sec3StudentTitle")}
                    />

                    <div className="space-y-2">
                      <p className="text-xs font-bold text-[#0D47A1] dark:text-[#90CAF9]">
                        {t("studentModal.activeCoursesHeading", {
                          count: formatNumber(enrolledCourses.length),
                        })}
                      </p>
                      {enrolledCourses.length > 0 ? (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                          {enrolledCourses.map((c, idx) => (
                            <div
                              key={`${c.courseSlug || c.courseTitle || idx}-${idx}`}
                              className="rounded-xl bg-[#E3F2FD]/45 dark:bg-[#13264A] border border-[#90CAF9]/60 dark:border-[#1E3A6D] px-3.5 py-2.5 flex items-center justify-between gap-2 print:bg-white"
                            >
                              <div className="min-w-0">
                                <p className="text-xs font-extrabold text-[#072B66] dark:text-white truncate print:text-[#072B66]">
                                  {c.courseTitle || c.courseSlug || t("studentModal.courseApplicationDefault")}
                                </p>
                                <p className="text-[10px] text-slate-500 dark:text-slate-400">
                                  {t("studentModal.enrolledOn")} {formatDateValue(c.enrolledAt)}
                                </p>
                              </div>
                              <span className="shrink-0 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300">
                                {t("common.active")}
                              </span>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <p className="text-xs text-slate-400 italic bg-[#F8FBFF] dark:bg-[#13264A] border border-[#90CAF9]/35 dark:border-[#1E3A6D] rounded-xl px-3.5 py-2.5">
                          {emptyFallback}
                        </p>
                      )}
                    </div>

                    {/* All Admission Submissions History */}
                    <div className="space-y-2 pt-1">
                      <p className="text-xs font-bold text-[#0D47A1] dark:text-[#90CAF9]">
                        {t("studentModal.admissionHistoryHeading", {
                          count: formatNumber(studentEnrollments.length),
                        })}
                      </p>
                      {studentEnrollments.length > 0 ? (
                        <div className="space-y-2.5">
                          {studentEnrollments.map((enr) => {
                            const enrStatus = String(enr.status || "pending").toLowerCase();
                            return (
                              <div
                                key={enr._id || enr.id}
                                className="rounded-xl bg-[#F8FBFF] dark:bg-[#13264A] border border-[#90CAF9]/45 dark:border-[#1E3A6D] p-3.5 space-y-2 print:bg-white"
                              >
                                <div className="flex flex-wrap items-center justify-between gap-2">
                                  <p className="text-xs sm:text-sm font-extrabold text-[#072B66] dark:text-white print:text-[#072B66]">
                                    {enr.courseTitle || enr.courseSlug || t("studentModal.courseApplicationDefault")}
                                  </p>
                                  <span
                                    className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                      enrStatus === "approved"
                                        ? "bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300"
                                        : enrStatus === "rejected"
                                          ? "bg-red-100 dark:bg-red-950/60 text-red-800 dark:text-red-300"
                                          : "bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300"
                                    }`}
                                  >
                                    {formatStatusLabel(enrStatus, true)}
                                  </span>
                                </div>
                                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-[11px] text-slate-600 dark:text-slate-300">
                                  <p>
                                    <span className="text-slate-400 font-bold">{t("studentModal.preferredTimeShort")} </span>
                                    <span className="font-semibold text-[#072B66] dark:text-white">
                                      {hasVal(enr.preferredSchedule) ? enr.preferredSchedule : emptyFallback}
                                    </span>
                                  </p>
                                  <p>
                                    <span className="text-slate-400 font-bold">{t("studentModal.preferredDaysShort")} </span>
                                    <span className="font-semibold text-[#072B66] dark:text-white">
                                      {formatListOrText(enr.preferredDays)}
                                    </span>
                                  </p>
                                  <p>
                                    <span className="text-slate-400 font-bold">{t("studentModal.appliedDateShort")} </span>
                                    <span className="font-semibold text-[#072B66] dark:text-white">
                                      {formatDateValue(enr.appliedAt)}
                                    </span>
                                  </p>
                                  <p>
                                    <span className="text-slate-400 font-bold">{t("studentModal.feePaymentShort")} </span>
                                    <span className="font-semibold text-[#072B66] dark:text-white">
                                      {Number(enr.paidAmount) > 0
                                        ? `${enr.currency || "USD"} ${enr.paidAmount}`
                                        : enr.paymentStatus === "unpaid"
                                          ? t("common.unpaid")
                                          : hasVal(enr.fee)
                                            ? enr.fee
                                            : emptyFallback}
                                      {hasVal(enr.paymentMethod) ? ` (${enr.paymentMethod})` : ""}
                                    </span>
                                  </p>
                                  {hasVal(enr.transactionId) && (
                                    <p>
                                      <span className="text-slate-400 font-bold">{t("studentModal.txnId")}: </span>
                                      <span className="font-mono font-semibold text-[#0D47A1] dark:text-[#64B5F6]">
                                        {enr.transactionId}
                                      </span>
                                    </p>
                                  )}
                                  {hasVal(enr.adminFeedback) && (
                                    <p className="sm:col-span-2 text-red-600 dark:text-red-400">
                                      <span className="font-bold">{t("studentModal.adminFeedbackLabel")} </span>
                                      <span>{enr.adminFeedback}</span>
                                    </p>
                                  )}
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      ) : (
                        <p className="text-xs text-slate-400 italic bg-[#F8FBFF] dark:bg-[#13264A] border border-[#90CAF9]/35 dark:border-[#1E3A6D] rounded-xl px-3.5 py-2.5">
                          {t("studentModal.noAdmissionHistory")}
                        </p>
                      )}
                    </div>
                  </section>

                  {/* Student Mode Section 4: Assigned Batches & Teachers */}
                  <section className="space-y-3">
                    <SectionHeading
                      numberLabel={formatNumber(4)}
                      icon={Award}
                      title={t("studentModal.sec4Title")}
                    />
                    {studentAssignments.length > 0 ? (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {studentAssignments.map((assign) => (
                          <div
                            key={assign._id || assign.id}
                            className="rounded-xl bg-[#F8FBFF] dark:bg-[#13264A] border border-[#90CAF9]/55 dark:border-[#1E3A6D] p-3.5 space-y-1.5 print:bg-white"
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-xs font-extrabold text-[#072B66] dark:text-white print:text-[#072B66]">
                                {assign.type === "one_to_one"
                                  ? t("studentModal.oneToOneClass")
                                  : assign.name || t("studentModal.batchDefault")}
                              </span>
                              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#E3F2FD] dark:bg-[#0B1730] text-[#0D47A1] dark:text-[#90CAF9]">
                                {assign.type === "one_to_one"
                                  ? t("studentModal.oneToOneBadge")
                                  : t("studentModal.batchGroupBadge")}
                              </span>
                            </div>
                            <p className="text-[11px] text-slate-600 dark:text-slate-300">
                              <span className="text-slate-400 font-bold">{t("studentModal.teacherLabel")} </span>
                              <span className="font-bold text-[#0D47A1] dark:text-[#90CAF9]">
                                {assign.teacherName || emptyFallback}
                              </span>
                            </p>
                            {hasVal(assign.courseTitle) && (
                              <p className="text-[11px] text-slate-600 dark:text-slate-300">
                                <span className="text-slate-400 font-bold">{t("studentModal.courseLabel")} </span>
                                <span>{assign.courseTitle}</span>
                              </p>
                            )}
                            {hasVal(assign.schedule) && (
                              <p className="text-[11px] text-slate-600 dark:text-slate-300">
                                <span className="text-slate-400 font-bold">{t("studentModal.scheduleLabel")} </span>
                                <span>{assign.schedule}</span>
                              </p>
                            )}
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-xs text-slate-400 italic bg-[#F8FBFF] dark:bg-[#13264A] border border-[#90CAF9]/35 dark:border-[#1E3A6D] rounded-xl px-3.5 py-2.5">
                        {t("studentModal.noAssignments")}
                      </p>
                    )}
                  </section>

                  {/* Student Mode Section 5 (Admin): Fee & Finance Report History */}
                  {activeFinanceHistory && (
                    <section className="space-y-3">
                      <SectionHeading
                        numberLabel={formatNumber(5)}
                        icon={CreditCard}
                        title={t("studentModal.sec5Title")}
                      />
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div className="rounded-xl bg-[#F4F9FF] dark:bg-[#13264A] border border-[#90CAF9]/70 dark:border-[#1E3A6D] px-4 py-3 flex items-center justify-between print:bg-white">
                          <span className="text-xs font-bold text-slate-600 dark:text-slate-300">
                            {t("studentModal.totalPaidFees")}
                          </span>
                          <span className="text-base font-black text-emerald-700 dark:text-emerald-400">
                            ৳{formatNumber(Number(activeFinanceHistory.summary?.totalIncome || 0))}
                          </span>
                        </div>
                        <div className="rounded-xl bg-[#F8FBFF] dark:bg-[#13264A] border border-[#90CAF9]/60 dark:border-[#1E3A6D] px-4 py-3 flex items-center justify-between print:bg-white">
                          <span className="text-xs font-bold text-slate-600 dark:text-slate-300">
                            {t("studentModal.totalReceipts")}
                          </span>
                          <span className="text-base font-black text-[#072B66] dark:text-white print:text-[#072B66]">
                            {formatNumber(Number(activeFinanceHistory.summary?.count || 0))}
                          </span>
                        </div>
                      </div>

                      {activeFinanceHistory.transactions.length > 0 ? (
                        <div className="overflow-x-auto rounded-xl border border-[#90CAF9]/50 dark:border-[#1E3A6D]">
                          <table className="w-full text-start text-xs">
                            <thead className="bg-[#E3F2FD] dark:bg-[#162C54] text-[#072B66] dark:text-[#90CAF9] font-bold">
                              <tr>
                                <th className="p-2.5 text-start">{t("studentModal.colVoucherNo")}</th>
                                <th className="p-2.5 text-start">{t("studentModal.colDate")}</th>
                                <th className="p-2.5 text-start">{t("studentModal.colHeadMethod")}</th>
                                <th className="p-2.5 text-end">{t("studentModal.colAmount")}</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100 dark:divide-[#1E3A6D] bg-white dark:bg-[#0F1F3D] print:bg-white">
                              {activeFinanceHistory.transactions.map((tx) => (
                                <tr key={tx._id}>
                                  <td className="p-2.5 font-mono font-bold text-[#0D47A1] dark:text-[#64B5F6]">
                                    {tx.voucherNo || "—"}
                                  </td>
                                  <td className="p-2.5 text-slate-600 dark:text-slate-300">{tx.date || "—"}</td>
                                  <td className="p-2.5 text-slate-700 dark:text-slate-200">
                                    <span className="font-bold block">{tx.categoryName}</span>
                                    <span className="text-[10px] text-slate-400">
                                      {tx.paymentMethod}
                                      {tx.transactionId || tx.reference
                                        ? ` • TxnID: ${tx.transactionId || tx.reference}`
                                        : ""}
                                    </span>
                                  </td>
                                  <td className="p-2.5 text-end font-extrabold text-emerald-700 dark:text-emerald-400">
                                    {tx.currency === "USD" ? "$" : "৳"}
                                    {formatNumber(Number(tx.amount || 0))}
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      ) : (
                        <p className="text-xs text-slate-400 italic bg-[#F8FBFF] dark:bg-[#13264A] border border-[#90CAF9]/35 dark:border-[#1E3A6D] rounded-xl px-3.5 py-2.5">
                          {t("studentModal.noFinanceVouchers")}
                        </p>
                      )}
                    </section>
                  )}
                </>
              )}

              {/* LAST SECTION: Timestamps & Record Metadata */}
              <section className="space-y-3">
                <SectionHeading
                  numberLabel={formatNumber(isAdmissionMode ? 4 : activeFinanceHistory ? 6 : 5)}
                  icon={Clock}
                  title={t("studentModal.secLastTitle")}
                />
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {isAdmissionMode ? (
                    <>
                      <InfoCell icon={Calendar} label={t("studentModal.appliedAt")} value={formatDateValue(admissionDoc?.appliedAt, true)} emptyLabel={emptyFallback} />
                      <InfoCell icon={CheckCircle2} label={t("studentModal.approvedAt")} value={formatDateValue(admissionDoc?.approvedAt, true)} emptyLabel={emptyFallback} />
                      <InfoCell icon={XCircle} label={t("studentModal.rejectedAt")} value={formatDateValue(admissionDoc?.rejectedAt, true)} emptyLabel={emptyFallback} />
                      <InfoCell icon={Clock} label={t("studentModal.updatedAt")} value={formatDateValue(admissionDoc?.updatedAt, true)} emptyLabel={emptyFallback} />
                      <InfoCell icon={FileText} label={t("studentModal.adminRemarks")} value={admissionDoc?.adminFeedback} emptyLabel={emptyFallback} />
                      <InfoCell icon={Hash} label={t("studentModal.appRecordId")} value={admissionDoc?._id} emptyLabel={emptyFallback} mono />
                    </>
                  ) : (
                    <>
                      <InfoCell icon={Calendar} label={t("studentModal.registeredAt")} value={formatDateValue(studentUserDoc?.createdAt, true)} emptyLabel={emptyFallback} />
                      <InfoCell icon={Clock} label={t("studentModal.updatedAt")} value={formatDateValue(studentUserDoc?.updatedAt, true)} emptyLabel={emptyFallback} />
                      <InfoCell icon={Clock3} label={t("studentModal.lastActiveAt")} value={formatDateValue(studentUserDoc?.lastActiveAt, true)} emptyLabel={emptyFallback} />
                      <InfoCell icon={Hash} label={t("studentModal.dbRecordId")} value={studentUserDoc?._id} emptyLabel={emptyFallback} mono />
                    </>
                  )}
                </div>
              </section>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
