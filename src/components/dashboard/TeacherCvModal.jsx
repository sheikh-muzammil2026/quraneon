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
  Calendar,
  CreditCard,
  Languages,
  GraduationCap,
  BookOpen,
  Building2,
  Briefcase,
  Award,
  Laptop,
  Wifi,
  Home,
  Cpu,
  Sparkles,
  FileText,
  Download,
  ExternalLink,
  ShieldCheck,
  AlertCircle,
  Loader2,
  MessageSquare,
  Wallet,
  Landmark,
  Copy,
  Check,
} from "lucide-react";
import { getCurrentUser } from "@/lib/store";
import { buildApiUrl, buildClientAuthHeaders } from "@/lib/api-client";
import { getCachedData, swrFetchJson } from "@/lib/client-cache";
import { useLanguage } from "@/context/LanguageContext";
import CountryFlag from "@/components/shared/CountryFlag";

function formatFileSize(bytes) {
  const n = Number(bytes);
  if (!n || Number.isNaN(n)) return "";
  if (n < 1024) return `${n} B`;
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(1)} KB`;
  return `${(n / (1024 * 1024)).toFixed(2)} MB`;
}

function isLikelyImageUrl(url) {
  if (!url) return false;
  const lower = String(url).toLowerCase();
  return (
    /\.(jpg|jpeg|png|webp|gif)(\?|#|$)/i.test(lower) ||
    (lower.includes("cloudinary.com") && lower.includes("/image/upload/"))
  );
}

function InfoCell({ icon: Icon, label, value, emptyLabel, ltr = false }) {
  const display =
    value !== undefined && value !== null && String(value).trim() !== ""
      ? String(value).trim()
      : emptyLabel;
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

export default function TeacherCvModal({
  application = null,
  teacherUser = null,
  isOpen = false,
  onClose,
  onApprove,
  onReject,
  processingId = null,
}) {
  const { t, locale, formatNumber } = useLanguage();
  const emptyFallback = t("common.notProvided");

  const idTypeLabels = {
    nid: t("teacherModal.idNid"),
    passport: t("teacherModal.idPassport"),
    birth_certificate: t("teacherModal.idBirthCert"),
  };

  const formatDisplayPhone = (rec) => {
    const phone = String(rec?.phone || rec?.phoneNumber || "").trim();
    const rawCode = String(rec?.countryCode || "").trim();
    const code = String(rec?.phoneDialCode || (rawCode.startsWith("+") ? rawCode : "")).trim();
    if (!phone) return emptyFallback;
    if (code && !phone.startsWith(code) && !phone.startsWith("+")) {
      return `${code} ${phone}`;
    }
    return phone;
  };

  const formatDateValue = (dateVal) => {
    if (!dateVal) return emptyFallback;
    const d = new Date(dateVal);
    if (Number.isNaN(d.getTime())) return String(dateVal);
    return d.toLocaleDateString(locale, {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  const cvPrintRef = useRef(null);
  const [fetchedRecord, setFetchedRecord] = useState(null);
  const [loadingFresh, setLoadingFresh] = useState(false);
  const [financeHistory, setFinanceHistory] = useState(null);

  const appId = application?._id || application?.id || null;
  const financeLookupId = teacherUser?._id || teacherUser?.id || "lookup";
  const financeLookupEmail = (teacherUser?.email || application?.email || "").trim().toLowerCase();
  const financeLookupTid = (teacherUser?.teacherId || application?.teacherId || "").trim();
  const financeCacheKey = `${financeLookupId}|${financeLookupEmail}|${financeLookupTid}`;

  useEffect(() => {
    if (!isOpen || (!financeLookupEmail && !financeLookupTid && financeLookupId === "lookup")) {
      return;
    }

    let cancelled = false;
    const params = new URLSearchParams();
    if (financeLookupEmail) params.set("email", financeLookupEmail);
    if (financeLookupTid) params.set("teacherId", financeLookupTid);
    const cacheId = `teacher-finance:${financeCacheKey}`;

    const cached = getCachedData(cacheId, 60000);
    if (cached?.data && cached.isStale) {
      Promise.resolve().then(() => {
        if (!cancelled) {
          setFinanceHistory({
            cacheKey: financeCacheKey,
            user: cached.data.user || null,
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
            `/api/finance/user-history/${encodeURIComponent(financeLookupId)}?${params.toString()}`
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
            user: data.user || null,
            summary: data.summary || { totalIncome: 0, totalExpense: 0, count: 0 },
            transactions: Array.isArray(data.transactions) ? data.transactions : [],
          });
        }
      })
      .catch(() => {});

    return () => {
      cancelled = true;
    };
  }, [isOpen, financeLookupId, financeLookupEmail, financeLookupTid, financeCacheKey]);

  const activeFinance =
    financeHistory && financeHistory.cacheKey === financeCacheKey ? financeHistory : null;
  const [copiedPaymentField, setCopiedPaymentField] = useState(null);
  const isViewerSuperAdmin =
    typeof window !== "undefined" &&
    String(getCurrentUser()?.role || "").toLowerCase() === "super_admin";

  const handleCopyPaymentField = (val, key) => {
    if (!val || typeof navigator === "undefined" || !navigator.clipboard) return;
    navigator.clipboard.writeText(String(val)).catch(() => {});
    setCopiedPaymentField(key);
    setTimeout(() => setCopiedPaymentField(null), 1800);
  };

  useEffect(() => {
    if (!isOpen || !appId) return;

    let cancelled = false;
    const cacheId = `teacher-app:${String(appId)}`;
    const cached = getCachedData(cacheId, 60000);

    const loadFullApplication = async () => {
      if (cached?.data?.application) {
        setFetchedRecord(cached.data.application);
      } else {
        setLoadingFresh(true);
      }
      try {
        const data = await swrFetchJson(
          cacheId,
          async () => {
            const res = await fetch(
              buildApiUrl(`/api/teacher-applications/${encodeURIComponent(appId)}`),
              { headers: buildClientAuthHeaders() }
            );
            const json = await res.json().catch(() => ({}));
            return res.ok && json.success ? json : null;
          },
          { maxAgeMs: 60000 }
        );
        if (!cancelled && data?.application) {
          setFetchedRecord(data.application);
        }
      } catch (err) {
        console.error("Failed to fetch full teacher application:", err);
      } finally {
        if (!cancelled) setLoadingFresh(false);
      }
    };

    loadFullApplication();
    return () => {
      cancelled = true;
    };
  }, [isOpen, appId]);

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

  const activeFetched =
    fetchedRecord && appId && String(fetchedRecord._id || fetchedRecord.id) === String(appId)
      ? fetchedRecord
      : null;

  const record = {
    ...(teacherUser || {}),
    ...(application || {}),
    ...(activeFetched || {}),
  };

  const resolvedPaymentDetails =
    record?.paymentDetails || activeFinance?.user?.paymentDetails || null;

  const fullName = record.name || t("teacherModal.defaultTeacher");
  const handlePrint = useReactToPrint({
    contentRef: cvPrintRef,
    documentTitle: `Teacher_CV_${String(fullName).replace(/\s+/g, "_")}`,
  });

  if (!isOpen || (!application && !teacherUser)) return null;

  const isApplicationRecord = Boolean(appId);
  const status = String(record.status || (isApplicationRecord ? "pending" : "active")).toLowerCase();
  const isPending = status === "pending";
  const isApproved = status === "approved" || status === "active";
  const isRejected = status === "rejected";
  const isProcessing = Boolean(processingId && appId && String(processingId) === String(appId));

  const photoSrc = record.photoUrl || record.image || "";
  const countryDisplay =
    record.countryOfResidence || record.countryOther || record.country || emptyFallback;
  const phoneDisplay = formatDisplayPhone(record);
  const whatsappDisplay = record.whatsapp || phoneDisplay;
  const idTypeLabel = idTypeLabels[record.idType] || record.idType || emptyFallback;

  const q = record.questionnaire || {};
  const hoursAvailable = q.hoursAvailable || record.hoursAvailable || "";
  const internetQuality = q.internetQuality || record.internetQuality || "";
  const environment = q.environment || record.environment || "";
  const multiculturalComfort = q.multiculturalComfort || record.multiculturalComfort || "";
  const devices = Array.isArray(q.devices)
    ? q.devices
    : Array.isArray(record.devices)
      ? record.devices
      : [];
  const techSkills = Array.isArray(q.techSkills)
    ? q.techSkills
    : Array.isArray(record.techSkills)
      ? record.techSkills
      : [];
  const specialSkills = Array.isArray(q.specialSkills)
    ? q.specialSkills
    : Array.isArray(record.specialSkills)
      ? record.specialSkills
      : [];

  const bioStatement = record.bio || record.statement || record.coverLetter || "";
  const rejectionReason = record.rejectionReason || record.rejectReason || "";

  return (
    <div
      className="fixed inset-0 z-50 bg-[#072B66]/70 backdrop-blur-sm flex items-center justify-center p-3 sm:p-5 overflow-y-auto"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose?.();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="teacher-cv-modal-title"
        className="relative w-full max-w-4xl bg-white dark:bg-[#0F1F3D] rounded-3xl shadow-2xl border border-[#90CAF9]/80 dark:border-[#1E3A6D] overflow-hidden my-4 flex flex-col max-h-[92vh]"
      >
        {/* Top Sticky Modal Toolbar (Non-Printable) */}
        <div className="px-5 sm:px-6 py-3.5 bg-[#F4F9FF] dark:bg-[#13264A] border-b border-[#90CAF9]/60 dark:border-[#1E3A6D] flex flex-wrap items-center justify-between gap-3 shrink-0 print:hidden">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-[#0D47A1] text-white flex items-center justify-center shadow-2xs">
              <FileText className="w-4 h-4 text-[#90CAF9]" />
            </div>
            <div>
              <h3
                id="teacher-cv-modal-title"
                className="text-sm font-extrabold text-[#072B66] dark:text-white"
              >
                {t("teacherModal.title")}
              </h3>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                {isApplicationRecord
                  ? t("teacherModal.appSubtitle")
                  : t("teacherModal.teacherSubtitle")}
              </p>
            </div>
            {loadingFresh && (
              <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#2196F3] dark:text-[#64B5F6] bg-white dark:bg-[#0F1F3D] px-2.5 py-0.5 rounded-full border border-[#90CAF9]/60 dark:border-[#244785]">
                <Loader2 className="w-3 h-3 animate-spin" />
                <span>{t("teacherModal.syncing")}</span>
              </span>
            )}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handlePrint}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#90CAF9] dark:border-[#244785] bg-white dark:bg-[#0F1F3D] hover:bg-[#E3F2FD] dark:hover:bg-[#162C54] px-3.5 py-2 text-xs font-extrabold text-[#0D47A1] dark:text-[#90CAF9] transition cursor-pointer shadow-2xs"
            >
              <Printer className="w-3.5 h-3.5 text-[#2196F3]" />
              <span>{t("teacherModal.printProfile")}</span>
            </button>
            <button
              type="button"
              onClick={() => onClose?.()}
              aria-label={t("common.close")}
              className="p-2 rounded-xl bg-white dark:bg-[#0F1F3D] hover:bg-slate-100 dark:hover:bg-[#162C54] border border-slate-200 dark:border-[#244785] text-slate-600 dark:text-slate-300 transition cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Scrollable Printable CV Document Body */}
        <div className="flex-1 overflow-y-auto bg-[#F8FBFF]/60 dark:bg-[#081226] p-4 sm:p-6">
          <div
            ref={cvPrintRef}
            className="bg-white dark:bg-[#0F1F3D] rounded-2xl border border-[#90CAF9]/70 dark:border-[#1E3A6D] shadow-sm overflow-hidden print:bg-white print:border-0 print:shadow-none print:rounded-none"
          >
            {/* CV INSTITUTIONAL HEADER BANNER */}
            <div className="relative bg-gradient-to-br from-[#072B66] via-[#0D47A1] to-[#1565C0] text-white p-6 sm:p-8 overflow-hidden print:bg-[#0D47A1] print:text-white">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 opacity-15 bg-lattice print:hidden"
              />
              <div className="relative flex flex-col sm:flex-row sm:items-center gap-5">
                <div className="shrink-0">
                  {photoSrc ? (
                    <img
                      src={photoSrc}
                      alt={fullName}
                      className="w-24 h-24 sm:w-28 sm:h-28 rounded-2xl object-cover border-3 border-white/80 shadow-lg bg-white"
                    />
                  ) : (
                    <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-2xl bg-white/15 border-2 border-white/30 flex items-center justify-center text-3xl font-black text-white shadow-inner">
                      {fullName.charAt(0).toUpperCase()}
                    </div>
                  )}
                </div>

                <div className="flex-1 min-w-0 space-y-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-white/15 border border-white/25 text-[#E3F2FD]">
                      {t("brand.short")} &bull; {t("teacherModal.academicCvBadge")}
                    </span>

                    {isPending && (
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-extrabold bg-amber-400/20 border border-amber-300/60 text-amber-100">
                        <Clock className="w-3 h-3" />
                        <span>{t("common.pending")}</span>
                      </span>
                    )}
                    {isApproved && (
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-extrabold bg-emerald-400/20 border border-emerald-300/60 text-emerald-100">
                        <CheckCircle2 className="w-3 h-3" />
                        <span>{t("common.approved")}</span>
                      </span>
                    )}
                    {isRejected && (
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-extrabold bg-rose-400/25 border border-rose-300/60 text-rose-100">
                        <XCircle className="w-3 h-3" />
                        <span>{t("common.rejected")}</span>
                      </span>
                    )}

                    {record.teacherId && (
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-extrabold bg-white text-[#0D47A1] font-ubuntu-sans">
                        ID: {record.teacherId}
                      </span>
                    )}
                  </div>

                  <h2 className="text-2xl sm:text-3xl font-black text-white leading-tight">
                    {fullName}
                  </h2>

                  <p className="text-xs sm:text-sm font-bold text-[#90CAF9]">
                    {record.department || t("teacherModal.deptNotProvided")}
                    {record.designation ? ` • ${record.designation}` : ""}
                  </p>

                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 pt-1 text-xs text-[#E3F2FD]">
                    <span className="inline-flex items-center gap-1.5 font-ubuntu-sans" dir="ltr">
                      <Mail className="w-3.5 h-3.5 text-[#90CAF9] shrink-0" />
                      <span>{record.email || emptyFallback}</span>
                    </span>
                    <span className="inline-flex items-center gap-1.5 font-ubuntu-sans" dir="ltr">
                      <Phone className="w-3.5 h-3.5 text-[#90CAF9] shrink-0" />
                      <span>{phoneDisplay}</span>
                    </span>
                    {record.countryOfResidence || record.countryOther || record.country || record.countryCode || record.nationality ? (
                      <CountryFlag
                        country={record.countryOfResidence || record.countryOther || record.country}
                        countryCode={record.countryCode}
                        nationality={record.nationality}
                        phone={phoneDisplay}
                        showName
                        size="sm"
                        className="text-[#E3F2FD]"
                      />
                    ) : (
                      <span className="inline-flex items-center gap-1.5">
                        <Globe2 className="w-3.5 h-3.5 text-[#90CAF9] shrink-0" />
                        <span>{countryDisplay}</span>
                      </span>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* CV CONTENT SECTIONS */}
            <div className="p-6 sm:p-8 space-y-7">
              {isRejected && rejectionReason && (
                <div className="rounded-2xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 p-4 flex items-start gap-3">
                  <AlertCircle className="w-5 h-5 text-rose-600 dark:text-rose-400 shrink-0 mt-0.5" />
                  <div className="space-y-0.5">
                    <p className="text-xs font-extrabold text-rose-800 dark:text-rose-300">
                      {t("teacherModal.rejectionHeading")}
                    </p>
                    <p className="text-xs text-rose-700 dark:text-rose-200 leading-relaxed">
                      {rejectionReason}
                    </p>
                  </div>
                </div>
              )}

              {/* SECTION 01: Personal, Contact & Identity Details */}
              <section className="space-y-3.5">
                <SectionHeading
                  numberLabel={formatNumber(1)}
                  icon={User}
                  title={t("teacherModal.sec1Title")}
                />
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  <InfoCell icon={User} label={t("teacherModal.fullName")} value={record.name} emptyLabel={emptyFallback} />
                  <InfoCell icon={User} label={t("teacherModal.fatherName")} value={record.fatherName} emptyLabel={emptyFallback} />
                  <InfoCell icon={Calendar} label={t("teacherModal.dob")} value={record.dateOfBirth ? formatDateValue(record.dateOfBirth) : ""} emptyLabel={emptyFallback} />
                  <InfoCell icon={Mail} label={t("teacherModal.email")} value={record.email} emptyLabel={emptyFallback} ltr />
                  <InfoCell icon={Phone} label={t("teacherModal.phone")} value={phoneDisplay} emptyLabel={emptyFallback} ltr />
                  <InfoCell icon={MessageSquare} label={t("teacherModal.whatsapp")} value={whatsappDisplay} emptyLabel={emptyFallback} ltr />
                  <InfoCell icon={Globe2} label={t("teacherModal.nationality")} value={record.nationality} emptyLabel={emptyFallback} />
                  <div className="rounded-xl bg-[#F8FBFF] dark:bg-[#13264A] border border-[#90CAF9]/45 dark:border-[#1E3A6D] px-3.5 py-2.5 space-y-0.5 print:border-slate-200 print:bg-white">
                    <p className="text-[11px] font-bold text-slate-500 dark:text-slate-400 flex items-center gap-1.5 print:text-slate-500">
                      <MapPin className="w-3.5 h-3.5 text-[#2196F3] shrink-0" />
                      <span>{t("teacherModal.country")}</span>
                    </p>
                    <div className="text-xs sm:text-[13px] font-bold leading-snug text-[#072B66] dark:text-white print:text-[#072B66]">
                      {record.countryOfResidence || record.countryOther || record.country || record.countryCode || record.nationality ? (
                        <CountryFlag
                          country={record.countryOfResidence || record.countryOther || record.country}
                          countryCode={record.countryCode}
                          nationality={record.nationality}
                          phone={phoneDisplay}
                          showName
                          size="sm"
                        />
                      ) : (
                        <span className="text-slate-400 dark:text-slate-500 italic font-medium">
                          {emptyFallback}
                        </span>
                      )}
                    </div>
                  </div>
                  <InfoCell icon={MapPin} label={t("teacherModal.address")} value={record.address} emptyLabel={emptyFallback} />
                  <InfoCell icon={CreditCard} label={t("teacherModal.idType")} value={record.idNumber || record.idType ? idTypeLabel : ""} emptyLabel={emptyFallback} />
                  <InfoCell icon={ShieldCheck} label={t("teacherModal.idNumber")} value={record.idNumber} emptyLabel={emptyFallback} ltr />
                  <InfoCell icon={Languages} label={t("teacherModal.languages")} value={record.languages} emptyLabel={emptyFallback} />
                </div>
              </section>

              {/* SECTION 02: Academic Qualifications & Teaching Experience */}
              <section className="space-y-3.5">
                <SectionHeading
                  numberLabel={formatNumber(2)}
                  icon={GraduationCap}
                  title={t("teacherModal.sec2Title")}
                />
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <InfoCell icon={GraduationCap} label={t("teacherModal.qualification")} value={record.qualification} emptyLabel={emptyFallback} />
                  <InfoCell icon={BookOpen} label={t("teacherModal.fieldOfStudy")} value={record.fieldOfStudy} emptyLabel={emptyFallback} />
                  <InfoCell icon={Building2} label={t("teacherModal.institution")} value={record.institutionAttended} emptyLabel={emptyFallback} />
                  <InfoCell
                    icon={Briefcase}
                    label={t("teacherModal.appliedDept")}
                    value={
                      record.department
                        ? record.designation
                          ? `${record.department} (${record.designation})`
                          : record.department
                        : record.designation
                    }
                    emptyLabel={emptyFallback}
                  />
                  <InfoCell icon={Award} label={t("teacherModal.experience")} value={record.experience} emptyLabel={emptyFallback} />
                  <InfoCell icon={Clock} label={t("teacherModal.dailyHours")} value={hoursAvailable} emptyLabel={emptyFallback} />
                </div>

                {/* Bio / Statement */}
                <div className="rounded-xl bg-[#F8FBFF] dark:bg-[#13264A] border border-[#90CAF9]/45 dark:border-[#1E3A6D] px-4 py-3 space-y-1 print:border-slate-200 print:bg-white">
                  <p className="text-[11px] font-bold text-slate-500 dark:text-slate-400">
                    {t("teacherModal.bioStatement")}
                  </p>
                  <p
                    className={`text-xs sm:text-[13px] leading-relaxed whitespace-pre-line ${
                      bioStatement
                        ? "text-slate-700 dark:text-slate-200 font-medium print:text-slate-700"
                        : "text-slate-400 dark:text-slate-500 italic"
                    }`}
                  >
                    {bioStatement || emptyFallback}
                  </p>
                </div>
              </section>

              {/* SECTION 03: Online Class & Technical Readiness */}
              <section className="space-y-3.5">
                <SectionHeading
                  numberLabel={formatNumber(3)}
                  icon={Laptop}
                  title={t("teacherModal.sec3Title")}
                />
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <InfoCell icon={Wifi} label={t("teacherModal.internetQuality")} value={internetQuality} emptyLabel={emptyFallback} />
                  <InfoCell icon={Home} label={t("teacherModal.environment")} value={environment} emptyLabel={emptyFallback} />
                  <InfoCell icon={Globe2} label={t("teacherModal.multiculturalComfort")} value={multiculturalComfort} emptyLabel={emptyFallback} />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  <div className="rounded-xl bg-[#F8FBFF] dark:bg-[#13264A] border border-[#90CAF9]/45 dark:border-[#1E3A6D] p-3.5 space-y-2 print:border-slate-200 print:bg-white">
                    <p className="text-[11px] font-bold text-[#0D47A1] dark:text-[#90CAF9] flex items-center gap-1.5">
                      <Laptop className="w-3.5 h-3.5 text-[#2196F3]" />
                      <span>{t("teacherModal.devicesLabel")}</span>
                    </p>
                    {devices.length > 0 ? (
                      <div className="flex flex-wrap gap-1.5">
                        {devices.map((item, idx) => (
                          <span
                            key={idx}
                            className="inline-flex items-center px-2.5 py-1 rounded-lg bg-[#E3F2FD] dark:bg-[#0B1730] border border-[#90CAF9]/70 dark:border-[#244785] text-[11px] font-bold text-[#072B66] dark:text-white"
                          >
                            {item}
                          </span>
                        ))}
                      </div>
                    ) : (
                      <p className="text-xs text-slate-400 italic">{emptyFallback}</p>
                    )}
                  </div>

                  <div className="rounded-xl bg-[#F8FBFF] dark:bg-[#13264A] border border-[#90CAF9]/45 dark:border-[#1E3A6D] p-3.5 space-y-2 print:border-slate-200 print:bg-white">
                    <p className="text-[11px] font-bold text-[#0D47A1] dark:text-[#90CAF9] flex items-center gap-1.5">
                      <Cpu className="w-3.5 h-3.5 text-[#2196F3]" />
                      <span>{t("teacherModal.techSkillsLabel")}</span>
                    </p>
                    {techSkills.length > 0 ? (
                      <div className="flex flex-wrap gap-1.5">
                        {techSkills.map((item, idx) => (
                          <span
                            key={idx}
                            className="inline-flex items-center px-2.5 py-1 rounded-lg bg-[#E3F2FD] dark:bg-[#0B1730] border border-[#90CAF9]/70 dark:border-[#244785] text-[11px] font-bold text-[#072B66] dark:text-white"
                          >
                            {item}
                          </span>
                        ))}
                      </div>
                    ) : (
                      <p className="text-xs text-slate-400 italic">{emptyFallback}</p>
                    )}
                  </div>

                  <div className="rounded-xl bg-[#F8FBFF] dark:bg-[#13264A] border border-[#90CAF9]/45 dark:border-[#1E3A6D] p-3.5 space-y-2 print:border-slate-200 print:bg-white">
                    <p className="text-[11px] font-bold text-[#0D47A1] dark:text-[#90CAF9] flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5 text-[#2196F3]" />
                      <span>{t("teacherModal.specialSkillsLabel")}</span>
                    </p>
                    {specialSkills.length > 0 ? (
                      <div className="flex flex-wrap gap-1.5">
                        {specialSkills.map((item, idx) => (
                          <span
                            key={idx}
                            className="inline-flex items-center px-2.5 py-1 rounded-lg bg-[#E3F2FD] dark:bg-[#0B1730] border border-[#90CAF9]/70 dark:border-[#244785] text-[11px] font-bold text-[#072B66] dark:text-white"
                          >
                            {item}
                          </span>
                        ))}
                      </div>
                    ) : (
                      <p className="text-xs text-slate-400 italic">{emptyFallback}</p>
                    )}
                  </div>
                </div>
              </section>

              {/* SECTION 04: Attached Documents (CV & Certificates) */}
              <section className="space-y-3.5">
                <SectionHeading
                  numberLabel={formatNumber(4)}
                  icon={FileText}
                  title={t("teacherModal.sec4Title")}
                />
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* CV Card */}
                  <div className="rounded-2xl bg-[#F4F9FF] dark:bg-[#13264A] border border-[#90CAF9]/75 dark:border-[#1E3A6D] p-4 flex flex-col justify-between gap-3 print:border-slate-200 print:bg-white">
                    <div className="flex items-start gap-3">
                      <div className="w-10 h-10 rounded-xl bg-[#0D47A1] text-white flex items-center justify-center shrink-0">
                        <FileText className="w-5 h-5 text-[#90CAF9]" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-extrabold text-[#072B66] dark:text-white print:text-[#072B66]">
                          {t("teacherModal.cvCardTitle")}
                        </p>
                        {record.cvUrl ? (
                          <p className="text-[11px] text-slate-600 dark:text-slate-300 mt-0.5 truncate">
                            {record.cvFileName ||
                              (record.cvType === "drive"
                                ? t("teacherModal.cvDriveLink")
                                : t("teacherModal.cvUploadedDoc"))}
                            {record.cvFileSize ? ` • ${formatFileSize(record.cvFileSize)}` : ""}
                          </p>
                        ) : (
                          <p className="text-xs text-slate-400 italic mt-0.5">
                            {t("teacherModal.noCvAttached")}
                          </p>
                        )}
                      </div>
                    </div>

                    {record.cvUrl && (
                      <div className="flex flex-wrap items-center gap-2 print:hidden">
                        <a
                          href={record.cvUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 rounded-xl bg-[#0D47A1] hover:bg-[#2196F3] text-white px-3.5 py-2 text-xs font-bold transition shadow-2xs"
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                          <span>{t("teacherModal.openCvBtn")}</span>
                        </a>
                        <a
                          href={record.cvUrl}
                          download={record.cvFileName || true}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 rounded-xl border border-[#90CAF9] dark:border-[#244785] bg-white dark:bg-[#0F1F3D] hover:bg-[#E3F2FD] dark:hover:bg-[#162C54] text-[#0D47A1] dark:text-[#90CAF9] px-3.5 py-2 text-xs font-bold transition"
                        >
                          <Download className="w-3.5 h-3.5 text-[#2196F3]" />
                          <span>{t("common.download")}</span>
                        </a>
                      </div>
                    )}
                    {record.cvUrl && (
                      <p className="hidden print:block text-[10px] text-slate-500 break-all">
                        {t("teacherModal.linkPrefix")} {record.cvUrl}
                      </p>
                    )}
                  </div>

                  {/* Certificates Card */}
                  <div className="rounded-2xl bg-[#F4F9FF] dark:bg-[#13264A] border border-[#90CAF9]/75 dark:border-[#1E3A6D] p-4 flex flex-col justify-between gap-3 print:border-slate-200 print:bg-white">
                    <div className="flex items-start gap-3">
                      <div className="w-10 h-10 rounded-xl bg-[#0D47A1] text-white flex items-center justify-center shrink-0">
                        <Award className="w-5 h-5 text-[#90CAF9]" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-extrabold text-[#072B66] dark:text-white print:text-[#072B66]">
                          {t("teacherModal.certsCardTitle")}
                        </p>
                        {record.certificatesUrl ? (
                          <p className="text-[11px] text-slate-600 dark:text-slate-300 mt-0.5 truncate">
                            {record.certificatesFileName ||
                              (record.certificatesType === "upload"
                                ? t("teacherModal.certsUploaded")
                                : t("teacherModal.certsLink"))}
                          </p>
                        ) : (
                          <p className="text-xs text-slate-400 italic mt-0.5">
                            {t("teacherModal.noCertsAttached")}
                          </p>
                        )}
                      </div>
                    </div>

                    {record.certificatesUrl && isLikelyImageUrl(record.certificatesUrl) && (
                      <a
                        href={record.certificatesUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="block rounded-xl overflow-hidden border border-[#90CAF9]/60 dark:border-[#244785] bg-white max-h-36"
                      >
                        <img
                          src={record.certificatesUrl}
                          alt={t("teacherModal.certPreviewAlt")}
                          className="w-full h-36 object-cover hover:scale-105 transition-transform duration-300"
                        />
                      </a>
                    )}

                    {record.certificatesUrl && (
                      <div className="flex flex-wrap items-center gap-2 print:hidden">
                        <a
                          href={record.certificatesUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 rounded-xl bg-[#0D47A1] hover:bg-[#2196F3] text-white px-3.5 py-2 text-xs font-bold transition shadow-2xs"
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                          <span>{t("teacherModal.viewCertBtn")}</span>
                        </a>
                        <a
                          href={record.certificatesUrl}
                          download={record.certificatesFileName || true}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 rounded-xl border border-[#90CAF9] dark:border-[#244785] bg-white dark:bg-[#0F1F3D] hover:bg-[#E3F2FD] dark:hover:bg-[#162C54] text-[#0D47A1] dark:text-[#90CAF9] px-3.5 py-2 text-xs font-bold transition"
                        >
                          <Download className="w-3.5 h-3.5 text-[#2196F3]" />
                          <span>{t("common.download")}</span>
                        </a>
                      </div>
                    )}
                    {record.certificatesUrl && (
                      <p className="hidden print:block text-[10px] text-slate-500 break-all">
                        {t("teacherModal.linkPrefix")} {record.certificatesUrl}
                      </p>
                    )}
                  </div>
                </div>
              </section>

              {/* SECTION 05: Application Metadata & Audit Info */}
              <section className="space-y-3.5">
                <SectionHeading
                  numberLabel={formatNumber(5)}
                  icon={ShieldCheck}
                  title={t("teacherModal.sec5Title")}
                />
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <InfoCell icon={Calendar} label={t("teacherModal.appliedDate")} value={formatDateValue(record.createdAt)} emptyLabel={emptyFallback} />
                  <InfoCell
                    icon={ShieldCheck}
                    label={t("teacherModal.currentStatus")}
                    value={
                      isApproved
                        ? t("teacherModal.statusApprovedActive")
                        : isRejected
                          ? t("teacherModal.statusRejected")
                          : t("teacherModal.statusPendingReview")
                    }
                    emptyLabel={emptyFallback}
                  />
                  <InfoCell
                    icon={CreditCard}
                    label={t("teacherModal.dbRefId")}
                    value={String(record._id || record.id || emptyFallback)}
                    emptyLabel={emptyFallback}
                    ltr
                  />
                </div>
              </section>

              {/* SECTION 05B: Payment Receiving Details (Visible to Super Admin Only) */}
              {isViewerSuperAdmin && !isApplicationRecord && (
                <section className="space-y-3.5 print:hidden">
                  <SectionHeading
                    numberLabel={formatNumber(6)}
                    icon={Wallet}
                    title={t("teacherModal.secPaymentTitle")}
                  />
                  {resolvedPaymentDetails &&
                  (resolvedPaymentDetails.bank?.bankName ||
                    resolvedPaymentDetails.bank?.accountNumber ||
                    resolvedPaymentDetails.mfs?.bkash ||
                    resolvedPaymentDetails.mfs?.nagad ||
                    resolvedPaymentDetails.mfs?.rocket ||
                    resolvedPaymentDetails.otherGateway) ? (
                    <div className="rounded-2xl bg-gradient-to-br from-[#F4F9FF] via-white to-[#E3F2FD]/50 dark:from-[#13264A] dark:via-[#0F1F3D] dark:to-[#13264A] border border-[#90CAF9]/80 dark:border-[#1E3A6D] p-4 space-y-3 text-xs">
                      {(resolvedPaymentDetails.bank?.bankName ||
                        resolvedPaymentDetails.bank?.accountNumber) && (
                        <div className="rounded-xl bg-white dark:bg-[#0B1730] border border-[#90CAF9]/60 dark:border-[#1E3A6D] p-3.5 space-y-2">
                          <div className="font-extrabold text-[#072B66] dark:text-white flex items-center gap-1.5">
                            <Landmark className="w-4 h-4 text-[#2196F3]" />
                            <span>{t("teacherModal.bankAccountHeading")}</span>
                          </div>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px]">
                            <div>
                              <span className="text-slate-400 block">{t("teacherModal.bankName")}</span>
                              <span className="font-bold text-[#072B66] dark:text-white">
                                {resolvedPaymentDetails.bank?.bankName || "—"}
                              </span>
                            </div>
                            <div>
                              <span className="text-slate-400 block">{t("teacherModal.branchName")}</span>
                              <span className="font-bold text-[#072B66] dark:text-white">
                                {resolvedPaymentDetails.bank?.branchName || "—"}
                              </span>
                            </div>
                            <div>
                              <span className="text-slate-400 block">{t("teacherModal.accountHolder")}</span>
                              <span className="font-bold text-[#072B66] dark:text-white">
                                {resolvedPaymentDetails.bank?.accountHolderName || "—"}
                              </span>
                            </div>
                            <div className="flex items-center justify-between gap-2">
                              <div>
                                <span className="text-slate-400 block">{t("teacherModal.accountNumber")}</span>
                                <span className="font-mono font-extrabold text-[#0D47A1] dark:text-[#64B5F6]" dir="ltr">
                                  {resolvedPaymentDetails.bank?.accountNumber || "—"}
                                </span>
                              </div>
                              {resolvedPaymentDetails.bank?.accountNumber && (
                                <button
                                  type="button"
                                  onClick={() =>
                                    handleCopyPaymentField(
                                      resolvedPaymentDetails.bank.accountNumber,
                                      "t-bank"
                                    )
                                  }
                                  className="p-1.5 rounded-lg bg-[#E3F2FD] dark:bg-[#13264A] text-[#0D47A1] dark:text-[#90CAF9] hover:bg-[#0D47A1] hover:text-white transition cursor-pointer"
                                  title={t("common.copy")}
                                >
                                  {copiedPaymentField === "t-bank" ? (
                                    <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                                  ) : (
                                    <Copy className="w-3.5 h-3.5" />
                                  )}
                                </button>
                              )}
                            </div>
                            {resolvedPaymentDetails.bank?.routingNumber && (
                              <div className="sm:col-span-2">
                                <span className="text-slate-400 block">{t("teacherModal.routingNumber")}</span>
                                <span className="font-mono font-bold text-[#072B66] dark:text-white" dir="ltr">
                                  {resolvedPaymentDetails.bank.routingNumber}
                                </span>
                              </div>
                            )}
                          </div>
                        </div>
                      )}

                      {(resolvedPaymentDetails.mfs?.bkash ||
                        resolvedPaymentDetails.mfs?.nagad ||
                        resolvedPaymentDetails.mfs?.rocket) && (
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                          {resolvedPaymentDetails.mfs?.bkash && (
                            <div className="rounded-xl bg-white dark:bg-[#0B1730] border border-[#90CAF9]/60 dark:border-[#1E3A6D] p-3 flex items-center justify-between gap-2">
                              <div>
                                <span className="text-[10px] font-bold text-pink-700 dark:text-pink-400 block">
                                  bKash ({resolvedPaymentDetails.mfs?.bkashType || "Personal"})
                                </span>
                                <span className="font-mono font-extrabold text-[#072B66] dark:text-white" dir="ltr">
                                  {resolvedPaymentDetails.mfs.bkash}
                                </span>
                              </div>
                              <button
                                type="button"
                                onClick={() =>
                                  handleCopyPaymentField(resolvedPaymentDetails.mfs.bkash, "t-bkash")
                                }
                                title={t("common.copy")}
                                className="p-1.5 rounded-lg bg-[#E3F2FD] dark:bg-[#13264A] text-[#0D47A1] dark:text-[#90CAF9] cursor-pointer"
                              >
                                {copiedPaymentField === "t-bkash" ? (
                                  <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                                ) : (
                                  <Copy className="w-3.5 h-3.5" />
                                )}
                              </button>
                            </div>
                          )}
                          {resolvedPaymentDetails.mfs?.nagad && (
                            <div className="rounded-xl bg-white dark:bg-[#0B1730] border border-[#90CAF9]/60 dark:border-[#1E3A6D] p-3 flex items-center justify-between gap-2">
                              <div>
                                <span className="text-[10px] font-bold text-orange-700 dark:text-orange-400 block">
                                  Nagad
                                </span>
                                <span className="font-mono font-extrabold text-[#072B66] dark:text-white" dir="ltr">
                                  {resolvedPaymentDetails.mfs.nagad}
                                </span>
                              </div>
                              <button
                                type="button"
                                onClick={() =>
                                  handleCopyPaymentField(resolvedPaymentDetails.mfs.nagad, "t-nagad")
                                }
                                title={t("common.copy")}
                                className="p-1.5 rounded-lg bg-[#E3F2FD] dark:bg-[#13264A] text-[#0D47A1] dark:text-[#90CAF9] cursor-pointer"
                              >
                                {copiedPaymentField === "t-nagad" ? (
                                  <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                                ) : (
                                  <Copy className="w-3.5 h-3.5" />
                                )}
                              </button>
                            </div>
                          )}
                          {resolvedPaymentDetails.mfs?.rocket && (
                            <div className="rounded-xl bg-white dark:bg-[#0B1730] border border-[#90CAF9]/60 dark:border-[#1E3A6D] p-3 flex items-center justify-between gap-2">
                              <div>
                                <span className="text-[10px] font-bold text-purple-700 dark:text-purple-400 block">
                                  Rocket
                                </span>
                                <span className="font-mono font-extrabold text-[#072B66] dark:text-white" dir="ltr">
                                  {resolvedPaymentDetails.mfs.rocket}
                                </span>
                              </div>
                              <button
                                type="button"
                                onClick={() =>
                                  handleCopyPaymentField(resolvedPaymentDetails.mfs.rocket, "t-rocket")
                                }
                                title={t("common.copy")}
                                className="p-1.5 rounded-lg bg-[#E3F2FD] dark:bg-[#13264A] text-[#0D47A1] dark:text-[#90CAF9] cursor-pointer"
                              >
                                {copiedPaymentField === "t-rocket" ? (
                                  <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                                ) : (
                                  <Copy className="w-3.5 h-3.5" />
                                )}
                              </button>
                            </div>
                          )}
                        </div>
                      )}

                      {resolvedPaymentDetails.otherGateway && (
                        <div className="rounded-xl bg-white dark:bg-[#0B1730] border border-[#90CAF9]/60 dark:border-[#1E3A6D] p-3">
                          <span className="text-[10px] font-bold text-[#0D47A1] dark:text-[#90CAF9] block mb-0.5">
                            {t("teacherModal.otherGatewayLabel")}
                          </span>
                          <p className="text-slate-700 dark:text-slate-200 font-medium whitespace-pre-line">
                            {resolvedPaymentDetails.otherGateway}
                          </p>
                        </div>
                      )}
                    </div>
                  ) : (
                    <p className="text-xs text-slate-400 italic bg-[#F8FBFF] dark:bg-[#13264A] border border-[#90CAF9]/40 dark:border-[#1E3A6D] rounded-xl px-4 py-3">
                      {t("teacherModal.noPaymentDetails")}
                    </p>
                  )}
                </section>
              )}

              {/* SECTION 06: Live Teacher Finance & Salary Report History (Admin View) */}
              {activeFinance && (
                <section className="space-y-3.5">
                  <SectionHeading
                    numberLabel={formatNumber(isViewerSuperAdmin && !isApplicationRecord ? 7 : 6)}
                    icon={CreditCard}
                    title={t("teacherModal.secFinanceTitle")}
                  />

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="rounded-xl bg-[#F4F9FF] dark:bg-[#13264A] border border-[#90CAF9]/70 dark:border-[#1E3A6D] px-4 py-3 flex items-center justify-between print:bg-white">
                      <span className="text-xs font-bold text-slate-600 dark:text-slate-300">
                        {t("teacherModal.totalPaidSalary")}
                      </span>
                      <span className="text-base font-black text-[#0D47A1] dark:text-[#90CAF9]">
                        ৳{formatNumber(Number(activeFinance.summary?.totalExpense || 0))}
                      </span>
                    </div>
                    <div className="rounded-xl bg-[#F8FBFF] dark:bg-[#13264A] border border-[#90CAF9]/60 dark:border-[#1E3A6D] px-4 py-3 flex items-center justify-between print:bg-white">
                      <span className="text-xs font-bold text-slate-600 dark:text-slate-300">
                        {t("teacherModal.totalVoucherCount")}
                      </span>
                      <span className="text-base font-black text-[#072B66] dark:text-white print:text-[#072B66]">
                        {formatNumber(Number(activeFinance.summary?.count || 0))}
                      </span>
                    </div>
                  </div>

                  {activeFinance.transactions.length > 0 ? (
                    <div className="overflow-x-auto rounded-xl border border-[#90CAF9]/50 dark:border-[#1E3A6D]">
                      <table className="w-full text-start text-xs">
                        <thead className="bg-[#E3F2FD] dark:bg-[#162C54] text-[#072B66] dark:text-[#90CAF9] font-bold">
                          <tr>
                            <th className="p-2.5 text-start">{t("studentModal.colVoucherNo")}</th>
                            <th className="p-2.5 text-start">{t("teacherModal.colDateMonth")}</th>
                            <th className="p-2.5 text-start">{t("teacherModal.colHeadMedium")}</th>
                            <th className="p-2.5 text-end">{t("studentModal.colAmount")}</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 dark:divide-[#1E3A6D] bg-white dark:bg-[#0F1F3D] print:bg-white">
                          {activeFinance.transactions.map((tx) => (
                            <tr key={tx._id}>
                              <td className="p-2.5 font-mono font-bold text-[#0D47A1] dark:text-[#64B5F6]">
                                {tx.voucherNo || "—"}
                              </td>
                              <td className="p-2.5 text-slate-600 dark:text-slate-300">
                                {tx.date || "—"}
                                {tx.salaryMonth ? ` (${tx.salaryMonth})` : ""}
                              </td>
                              <td className="p-2.5 text-slate-700 dark:text-slate-200">
                                <span className="font-bold block">{tx.categoryName}</span>
                                <span className="text-[10px] text-slate-400">
                                  {tx.paymentMethod}
                                  {tx.reference ? ` • Ref: ${tx.reference}` : ""}
                                </span>
                              </td>
                              <td className="p-2.5 text-end font-extrabold text-rose-700 dark:text-rose-400">
                                ৳{formatNumber(Number(tx.amount || 0))}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  ) : (
                    <p className="text-xs text-slate-400 italic bg-[#F8FBFF] dark:bg-[#13264A] border border-[#90CAF9]/40 dark:border-[#1E3A6D] rounded-xl px-4 py-3">
                      {t("teacherModal.noSalaryVouchers")}
                    </p>
                  )}
                </section>
              )}
            </div>
          </div>
        </div>

        {/* Sticky Bottom Admin Action Bar (Non-Printable) */}
        <div className="px-5 sm:px-6 py-3.5 bg-white dark:bg-[#0F1F3D] border-t border-[#90CAF9]/60 dark:border-[#1E3A6D] flex flex-wrap items-center justify-between gap-3 shrink-0 print:hidden">
          <button
            type="button"
            onClick={() => onClose?.()}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#90CAF9] dark:border-[#244785] bg-white dark:bg-[#13264A] hover:bg-[#E3F2FD] dark:hover:bg-[#162C54] px-4 py-2 text-xs font-bold text-[#0D47A1] dark:text-[#90CAF9] transition cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
            <span>{t("common.close")}</span>
          </button>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handlePrint}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#90CAF9] dark:border-[#244785] bg-[#F4F9FF] dark:bg-[#13264A] hover:bg-[#E3F2FD] dark:hover:bg-[#162C54] px-4 py-2 text-xs font-extrabold text-[#0D47A1] dark:text-[#90CAF9] transition cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5 text-[#2196F3]" />
              <span>{t("teacherModal.printProfile")}</span>
            </button>

            {isApplicationRecord && isPending && typeof onReject === "function" && (
              <button
                type="button"
                disabled={isProcessing}
                onClick={() => onReject(record)}
                className="inline-flex items-center gap-1.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white px-4 py-2 text-xs font-extrabold shadow-xs transition cursor-pointer disabled:opacity-50"
              >
                <XCircle className="w-3.5 h-3.5" />
                <span>{t("teacherModal.rejectBtn")}</span>
              </button>
            )}

            {isApplicationRecord &&
              (isPending || isRejected) &&
              typeof onApprove === "function" && (
                <button
                  type="button"
                  disabled={isProcessing}
                  onClick={() => onApprove(appId)}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#072B66] via-[#0D47A1] to-[#2196F3] hover:opacity-95 text-white px-5 py-2 text-xs font-extrabold shadow-md transition cursor-pointer disabled:opacity-50"
                >
                  {isProcessing ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      <span>{t("teacherModal.processing")}</span>
                    </>
                  ) : (
                    <>
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>{t("teacherModal.approveBtn")}</span>
                    </>
                  )}
                </button>
              )}
          </div>
        </div>
      </div>
    </div>
  );
}
