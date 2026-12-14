"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import {
  UserPlus,
  X,
  Quote,
  BookOpen,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Clock,
  Mail,
  User,
  Sparkles,
  ChevronRight,
  GraduationCap,
  KeyRound,
  RefreshCw,
  ArrowLeft,
  CreditCard,
  Building,
  Copy,
  Check,
  Lock,
  Eye,
  EyeOff,
  Hash,
  Calendar,
} from "lucide-react";
import { toast } from "react-toastify";
import { resolveApiMessage } from "@/lib/toast-utils";
import { initStore, getCurrentUser } from "@/lib/store";
import { siteConfig } from "@/config/siteConfig";
import { validateEmailSyntax } from "@/lib/email-validation";
import { buildApiUrl, buildClientAuthHeaders } from "@/lib/api-client";
import { useLanguage } from "@/context/LanguageContext";
import CountryFlag from "@/components/shared/CountryFlag";
import { resolveCountry, COUNTRIES_LIST } from "@/lib/countries";

const getTodayIso = () => new Date().toISOString().split("T")[0];

const DEFAULT_PAYMENT_STATE = {
  paymentMethod: "The City Bank Limited",
  senderNumber: "",
  transactionId: "",
  paidAmount: "",
  currency: "USD",
  paymentDate: getTodayIso(),
};

const DEFAULT_FORM_STATE = {
  studentName: "",
  studentEmail: "",
  guardianEmail: "",
  guardianEmailRouting: "both",
  password: "",
  confirmPassword: "",
  fatherName: "",
  country: "",
  whatsapp: "",
  nationality: "",
  dateOfBirth: "",
  languagesUnderstood: "",
  preferredSchedule: "",
  preferredDays: "",
  policyAgreed: true,
};

function parseSuggestedAmount(course) {
  const raw = String(
    course?.monthlyFee || course?.fee || course?.hourlyRate || ""
  );
  const match = raw.replace(/,/g, "").match(/(\d+(?:\.\d+)?)/);
  return match ? match[1] : "";
}

export default function CourseApplyModal(props) {
  const { course, isOpen } = props;
  if (!isOpen || !course) return null;
  const modalKey = String(course?._id || course?.id || course?.slug || "course");
  return <CourseApplyModalContent key={modalKey} {...props} />;
}

function CourseApplyModalContent({
  course,
  isOpen,
  onClose,
  currentUser: propUser = null,
  onSuccess = null,
  skipExistingCheck = false,
}) {
  const router = useRouter();
  const { lang, t, formatNumber } = useLanguage();

  const paymentMethodOptions = [
    { id: "The City Bank Limited", label: t("admission.methodBank") },
    { id: "International / Card", label: t("admission.methodInternational") },
  ];

  const [activeUser] = useState(() => {
    if (propUser) return propUser;
    if (typeof window !== "undefined") {
      initStore();
      return getCurrentUser() || null;
    }
    return null;
  });

  const suggestedAmount = parseSuggestedAmount(course);
  const [paymentForm, setPaymentForm] = useState(() => ({
    ...DEFAULT_PAYMENT_STATE,
    paidAmount: "",
    currency:
      String(course?.currency || "").toUpperCase() === "BDT" ? "BDT" : "USD",
    paymentDate: getTodayIso(),
  }));

  const [studentForm, setStudentForm] = useState(() => ({
    ...DEFAULT_FORM_STATE,
    studentName: activeUser?.name || "",
    studentEmail: activeUser?.email || "",
    guardianEmail: activeUser?.guardianEmail || "",
    guardianEmailRouting: activeUser?.guardianEmailRouting || "both",
    whatsapp: activeUser?.phone || "",
  }));

  const [submitting, setSubmitting] = useState(false);
  const [copiedKey, setCopiedKey] = useState(null);
  const [showPassword, setShowPassword] = useState(false);

  const [step, setStep] = useState("payment");
  const [otpCode, setOtpCode] = useState("");
  const [sendingOtp, setSendingOtp] = useState(false);
  const [resendSeconds, setResendSeconds] = useState(0);
  const [otpError, setOtpError] = useState("");

  const courseIdentifier = String(
    course?._id || course?.id || course?.slug || ""
  );
  const courseSlug = String(course?.slug || course?._id || course?.id || "");
  const shouldCheckExisting = Boolean(
    activeUser?.email && !skipExistingCheck && courseSlug
  );
  const [checkingExisting, setCheckingExisting] = useState(shouldCheckExisting);
  const [existingEnrollment, setExistingEnrollment] = useState(null);
  const [mxResult, setMxResult] = useState(null);
  const [showPolicyModal, setShowPolicyModal] = useState(false);
  const [showConductModal, setShowConductModal] = useState(false);

  const verifyAbortRef = useRef(null);
  const bankAccount = siteConfig.paymentAccounts?.bank || {};

  const isLoggedInUser = Boolean(activeUser?.id || activeUser?._id);
  const isPreVerifiedUser = Boolean(
    activeUser?.email &&
      activeUser?.emailVerified === true &&
      (studentForm.studentEmail || "").trim().toLowerCase() ===
        activeUser.email.toLowerCase().trim()
  );

  useEffect(() => {
    if (resendSeconds <= 0) return;
    const interval = setInterval(() => {
      setResendSeconds((prev) => (prev > 1 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(interval);
  }, [resendSeconds]);

  useEffect(() => {
    if (!shouldCheckExisting || !activeUser?.email) return;

    let cancelled = false;
    const params = new URLSearchParams({
      userEmail: activeUser.email,
      courseSlug,
    });
    if (courseIdentifier) params.set("courseId", courseIdentifier);

    fetch(buildApiUrl(`/api/course-enrollments?${params.toString()}`), {
      headers: buildClientAuthHeaders(),
    })
      .then((res) => res.json())
      .then((data) => {
        if (cancelled) return;
        if (
          data?.success &&
          Array.isArray(data.enrollments) &&
          data.enrollments.length > 0
        ) {
          const approved = data.enrollments.find(
            (e) => e.status === "approved"
          );
          const pending = data.enrollments.find((e) => e.status === "pending");
          setExistingEnrollment(approved || pending || null);
        }
      })
      .catch(() => {})
      .finally(() => {
        if (!cancelled) setCheckingExisting(false);
      });

    return () => {
      cancelled = true;
    };
  }, [shouldCheckExisting, activeUser?.email, courseIdentifier, courseSlug]);

  const emailSyntax = validateEmailSyntax(studentForm.studentEmail);
  const targetNormalizedEmail = emailSyntax.isValid
    ? emailSyntax.normalized
    : "";
  const fallbackValidMessage = emailSyntax.message;

  useEffect(() => {
    if (verifyAbortRef.current) {
      verifyAbortRef.current.abort();
      verifyAbortRef.current = null;
    }

    if (!targetNormalizedEmail) return;

    const controller = new AbortController();
    verifyAbortRef.current = controller;

    const timer = setTimeout(async () => {
      try {
        const res = await fetch(buildApiUrl("/api/verify-email"), {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email: targetNormalizedEmail }),
          signal: controller.signal,
        });
        const data = await res.json().catch(() => ({}));

        if (controller.signal.aborted) return;

        if (res.ok && (data.isValid || data.valid || data.success)) {
          setMxResult({
            email: targetNormalizedEmail,
            state: "valid",
            message: data.message || fallbackValidMessage,
            suggestion: null,
            normalized: data.normalized || targetNormalizedEmail,
          });
        } else {
          setMxResult({
            email: targetNormalizedEmail,
            state: "invalid",
            message: data.message || t("admission.invalidEmailFallback"),
            suggestion: data.suggestion || null,
            normalized: targetNormalizedEmail,
          });
        }
      } catch (err) {
        if (err?.name === "AbortError") return;
        setMxResult({
          email: targetNormalizedEmail,
          state: "valid",
          message: fallbackValidMessage,
          suggestion: null,
          normalized: targetNormalizedEmail,
        });
      }
    }, 350);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [targetNormalizedEmail, fallbackValidMessage, t]);

  const emailStatus = emailSyntax.isEmpty
    ? { state: "idle", message: "", suggestion: null, normalized: "" }
    : !emailSyntax.isValid
    ? {
        state: "invalid",
        message: emailSyntax.message,
        suggestion: emailSyntax.suggestion || null,
        normalized: emailSyntax.normalized,
      }
    : mxResult && mxResult.email === targetNormalizedEmail
    ? mxResult
    : {
        state: "checking",
        message: t("admission.checkingEmail"),
        suggestion: null,
        normalized: targetNormalizedEmail,
      };

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e) => {
      if (e.key === "Escape") {
        if (showConductModal) setShowConductModal(false);
        else if (showPolicyModal) setShowPolicyModal(false);
        else onClose?.();
      }
    };

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, showPolicyModal, showConductModal, onClose]);

  if (!isOpen || !course) return null;

  const courseDisplayTitle =
    lang === "bn"
      ? course.titleBn || course.titleEn
      : course.titleEn || course.titleBn;

  const handleCopy = (text, keyName) => {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(text);
      setCopiedKey(keyName);
      toast.success(t("toasts.copied"));
      setTimeout(() => setCopiedKey(null), 2200);
    }
  };

  const hasPaymentDetails = Boolean(
    paymentForm.senderNumber.trim() ||
      paymentForm.transactionId.trim() ||
      Number(paymentForm.paidAmount) > 0
  );

  const isPartialPaymentIncomplete =
    hasPaymentDetails &&
    (!paymentForm.transactionId.trim() ||
      !Number(paymentForm.paidAmount) ||
      Number(paymentForm.paidAmount) <= 0);

  const passwordMismatch =
    !isLoggedInUser &&
    studentForm.confirmPassword &&
    studentForm.password !== studentForm.confirmPassword;

  const isPasswordInvalid =
    !isLoggedInUser &&
    (studentForm.password.length < 6 ||
      studentForm.password !== studentForm.confirmPassword);

  const isFormIncomplete =
    emailStatus.state !== "valid" ||
    !studentForm.studentName.trim() ||
    isPasswordInvalid ||
    !studentForm.fatherName.trim() ||
    !studentForm.country.trim() ||
    !studentForm.whatsapp.trim() ||
    !studentForm.nationality.trim() ||
    !studentForm.dateOfBirth ||
    !studentForm.languagesUnderstood.trim() ||
    !studentForm.preferredSchedule.trim() ||
    !studentForm.preferredDays.trim() ||
    !studentForm.policyAgreed;

  const isFormSubmitDisabled =
    submitting || sendingOtp || checkingExisting || isFormIncomplete;

  const handlePaymentNext = (e) => {
    e.preventDefault();
    if (isPartialPaymentIncomplete) {
      toast.error(t("admission.errPaymentIncomplete"));
      return;
    }
    setStep("form");
  };

  const handleSkipPayment = () => {
    setPaymentForm((prev) => ({
      ...prev,
      senderNumber: "",
      transactionId: "",
      paidAmount: "",
    }));
    setStep("form");
  };

  const requestEnrollmentOtp = async () => {
    if (emailStatus.state !== "valid") {
      toast.error(emailStatus.message || t("admission.invalidEmailFallback"));
      return false;
    }

    setSendingOtp(true);
    setOtpError("");
    try {
      const normalizedEmail =
        emailStatus.normalized || studentForm.studentEmail.trim().toLowerCase();
      const res = await fetch(buildApiUrl("/api/course-enrollments/send-otp"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: normalizedEmail,
          userEmail: normalizedEmail,
          userName: studentForm.studentName.trim(),
          courseId: courseIdentifier,
          courseSlug,
          courseTitle: course.titleBn || course.titleEn || "Course",
        }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.success) {
        if (data.status === "approved" || data.status === "pending") {
          setExistingEnrollment(data.enrollment || { status: data.status });
        }
        if (data.retryAfterSeconds) {
          setResendSeconds(data.retryAfterSeconds);
        }
        toast.error(
          resolveApiMessage(data.message, t("admission.errOtpSendFailed"), t)
        );
        return false;
      }

      setStep("otp");
      setOtpCode("");
      setResendSeconds(60);
      toast.success(t("admission.otpSentToast"));
      return true;
    } catch {
      toast.error(t("toasts.networkError"));
      return false;
    } finally {
      setSendingOtp(false);
    }
  };

  const submitEnrollmentToServer = async (verifiedOtpCode = "") => {
    setSubmitting(true);
    setOtpError("");
    try {
      const normalizedEmail =
        emailStatus.normalized || studentForm.studentEmail.trim().toLowerCase();
      const countryMeta = resolveCountry({
        country: studentForm.country,
        nationality: studentForm.nationality,
        phone: studentForm.whatsapp,
      });
      const res = await fetch(buildApiUrl("/api/course-enrollments"), {
        method: "POST",
        headers: buildClientAuthHeaders(),
        body: JSON.stringify({
          userId: activeUser?.id || activeUser?._id || "",
          userName: studentForm.studentName.trim(),
          userEmail: normalizedEmail,
          studentEmail: normalizedEmail,
          guardianEmail: (studentForm.guardianEmail || "").trim().toLowerCase(),
          guardianEmailRouting: studentForm.guardianEmailRouting || "both",
          password: !isLoggedInUser ? studentForm.password : undefined,
          phone: studentForm.whatsapp.trim(),
          courseId: courseIdentifier,
          courseSlug,
          courseTitle: course.titleBn || course.titleEn || "Course",
          fatherName: studentForm.fatherName.trim(),
          country: countryMeta.country || studentForm.country.trim(),
          countryCode: countryMeta.countryCode,
          whatsapp: studentForm.whatsapp.trim(),
          nationality: studentForm.nationality.trim(),
          dateOfBirth: studentForm.dateOfBirth,
          languagesUnderstood: studentForm.languagesUnderstood.trim(),
          preferredSchedule: studentForm.preferredSchedule.trim(),
          preferredDays: studentForm.preferredDays.trim(),
          policyAgreed: studentForm.policyAgreed,
          paymentStatus: hasPaymentDetails ? "pending" : "unpaid",
          paymentMethod: hasPaymentDetails ? paymentForm.paymentMethod : "",
          senderNumber: hasPaymentDetails ? paymentForm.senderNumber.trim() : "",
          transactionId: hasPaymentDetails ? paymentForm.transactionId.trim() : "",
          paidAmount: hasPaymentDetails ? Number(paymentForm.paidAmount) : 0,
          currency: paymentForm.currency || "USD",
          paymentDate: hasPaymentDetails
            ? paymentForm.paymentDate || getTodayIso()
            : "",
          fee:
            course.fee ||
            course.hourlyRate ||
            (hasPaymentDetails
              ? `${paymentForm.currency} ${paymentForm.paidAmount}`
              : ""),
          otpCode: verifiedOtpCode || undefined,
        }),
      });

      const data = await res.json().catch(() => ({}));

      if (res.ok && data.success) {
        toast.success(t("admission.submitSuccessToast"));
        if (typeof onSuccess === "function") {
          onSuccess(data.enrollment || null);
        }
        onClose?.();
        return;
      }

      if (data.requiresOtp && step === "form") {
        setSubmitting(false);
        await requestEnrollmentOtp();
        return;
      }

      if (data.status === "approved" || data.status === "pending") {
        setExistingEnrollment(data.enrollment || { status: data.status });
      }
      const errMsg = resolveApiMessage(
        data.message,
        t("admission.errSubmitFailed"),
        t
      );
      if (step === "otp") setOtpError(errMsg);
      toast.error(errMsg);
    } catch {
      const msg = t("toasts.networkError");
      if (step === "otp") setOtpError(msg);
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    if (isFormSubmitDisabled) return;

    if (!isLoggedInUser) {
      if (studentForm.password.length < 6) {
        toast.error(t("admission.errPasswordLength"));
        return;
      }
      if (studentForm.password !== studentForm.confirmPassword) {
        toast.error(t("admission.passwordMismatch"));
        return;
      }
    }

    if (!studentForm.policyAgreed) {
      toast.error(t("admission.errPolicyRequired"));
      return;
    }

    if (isPreVerifiedUser) {
      await submitEnrollmentToServer("");
    } else {
      await requestEnrollmentOtp();
    }
  };

  const handleOtpSubmit = async (e) => {
    e.preventDefault();
    const cleanOtp = otpCode.replace(/\D/g, "").slice(0, 6);
    if (cleanOtp.length !== 6) {
      const msg = t("admission.errOtpInvalid");
      setOtpError(msg);
      toast.error(msg);
      return;
    }
    await submitEnrollmentToServer(cleanOtp);
  };

  const displayRate = course.hourlyRate || course.fee || "";
  const primaryMode =
    Array.isArray(course.courseModes) && course.courseModes.length > 0
      ? course.courseModes[0]
      : null;

  const stepBadgeLabel =
    step === "payment"
      ? t("admission.step1Badge")
      : step === "form"
      ? t("admission.step2Badge")
      : t("admission.step3Badge");

  const inputBaseClass =
    "w-full px-3.5 py-2.5 rounded-xl border border-[#90CAF9] dark:border-[#244785] bg-white dark:bg-[#13264A] text-sm text-[#072B66] dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#2196F3]";

  return (
    <>
      <div
        className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#072B66]/70 backdrop-blur-sm overflow-y-auto"
        onClick={(e) => {
          if (e.target === e.currentTarget) onClose?.();
        }}
      >
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="course-apply-modal-title"
          className="relative w-full max-w-2xl bg-white dark:bg-[#0F1F3D] rounded-3xl shadow-2xl border border-[#90CAF9]/70 dark:border-[#244785] overflow-hidden my-6 animate-in fade-in zoom-in-95 duration-200 font-bornomala"
        >
          {/* Modal Header */}
          <div className="relative overflow-hidden bg-gradient-to-r from-[#072B66] via-[#0D47A1] to-[#1565C0] px-6 py-5 text-white flex items-start justify-between gap-4">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-lattice-dark opacity-75"
            />
            <div className="relative z-10 min-w-0">
              <div className="flex flex-wrap items-center gap-2 mb-2">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white/15 border border-white/25 text-[11px] font-bold text-[#E3F2FD]">
                  <UserPlus className="w-3.5 h-3.5" />
                  <span>{t("admission.modalTitle")}</span>
                </span>
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#2196F3]/40 border border-[#90CAF9]/50 text-[10px] font-bold text-white">
                  {step === "payment" ? (
                    <CreditCard className="w-3 h-3 text-[#E3F2FD]" />
                  ) : (
                    <KeyRound className="w-3 h-3 text-[#E3F2FD]" />
                  )}
                  <span>{stepBadgeLabel}</span>
                </span>
              </div>
              <h3
                id="course-apply-modal-title"
                className="text-lg sm:text-xl font-black text-white leading-snug font-bornomala"
              >
                {courseDisplayTitle}
              </h3>
              <div className="flex flex-wrap items-center gap-2 mt-1.5 text-[11px] text-[#E3F2FD]">
                {displayRate && (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-white/12 border border-white/15 font-bold">
                    <Clock className="w-3 h-3 text-[#90CAF9]" />
                    {t("admission.courseFeePrefix")}: {displayRate}
                  </span>
                )}
                {primaryMode && (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-white/12 border border-white/15 font-semibold">
                    <GraduationCap className="w-3 h-3 text-[#90CAF9]" />
                    {primaryMode}
                  </span>
                )}
              </div>
            </div>

            <button
              type="button"
              onClick={() => onClose?.()}
              aria-label={t("common.close")}
              className="relative z-10 p-2 rounded-full bg-white/15 hover:bg-white/25 text-white transition-colors shrink-0 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Step Indicator Bar */}
          {!checkingExisting && !existingEnrollment && (
            <div className="bg-[#F4F9FF] dark:bg-[#13264A] border-b border-[#90CAF9]/50 dark:border-[#1E3A6D] px-6 py-2.5 flex items-center justify-between gap-2 text-[11px] font-bold">
              <div
                className={`flex items-center gap-1.5 ${
                  step === "payment"
                    ? "text-[#0D47A1] dark:text-[#90CAF9]"
                    : "text-emerald-700 dark:text-emerald-400"
                }`}
              >
                <span
                  className={`w-5 h-5 rounded-full text-[10px] font-extrabold flex items-center justify-center ${
                    step === "payment"
                      ? "bg-[#0D47A1] dark:bg-[#2196F3] text-white"
                      : "bg-emerald-600 text-white"
                  }`}
                >
                  {step === "payment" ? (
                    formatNumber("01")
                  ) : (
                    <Check className="w-3 h-3" />
                  )}
                </span>
                <span>{t("admission.step1Short")}</span>
              </div>
              <div className="flex-1 h-0.5 bg-[#90CAF9]/50 dark:bg-[#244785] mx-2 rounded-full" />
              <div
                className={`flex items-center gap-1.5 ${
                  step === "form"
                    ? "text-[#0D47A1] dark:text-[#90CAF9]"
                    : step === "otp"
                    ? "text-emerald-700 dark:text-emerald-400"
                    : "text-slate-400"
                }`}
              >
                <span
                  className={`w-5 h-5 rounded-full text-[10px] font-extrabold flex items-center justify-center ${
                    step === "form"
                      ? "bg-[#0D47A1] dark:bg-[#2196F3] text-white"
                      : step === "otp"
                      ? "bg-emerald-600 text-white"
                      : "bg-slate-200 dark:bg-[#1B3360] text-slate-500 dark:text-slate-400"
                  }`}
                >
                  {step === "otp" ? (
                    <Check className="w-3 h-3" />
                  ) : (
                    formatNumber("02")
                  )}
                </span>
                <span>{t("admission.step2Short")}</span>
              </div>
            </div>
          )}

          {/* Modal Body */}
          <div className="p-6 max-h-[75vh] overflow-y-auto">
            {checkingExisting ? (
              <div className="py-12 flex flex-col items-center justify-center gap-3 text-[#0D47A1] dark:text-[#90CAF9]">
                <Loader2 className="w-7 h-7 animate-spin text-[#2196F3]" />
                <p className="text-sm font-semibold">
                  {t("admission.checkingExisting")}
                </p>
              </div>
            ) : existingEnrollment ? (
              <div className="py-6 text-center space-y-4">
                <div
                  className={`w-14 h-14 mx-auto rounded-2xl flex items-center justify-center ${
                    existingEnrollment.status === "approved"
                      ? "bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800"
                      : "bg-amber-50 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400 border border-amber-200 dark:border-amber-800"
                  }`}
                >
                  {existingEnrollment.status === "approved" ? (
                    <CheckCircle2 className="w-7 h-7" />
                  ) : (
                    <Clock className="w-7 h-7" />
                  )}
                </div>

                <div className="space-y-1.5">
                  <h4 className="text-lg font-extrabold text-[#072B66] dark:text-white">
                    {existingEnrollment.status === "approved"
                      ? t("admission.alreadyEnrolledTitle")
                      : t("admission.pendingEnrolledTitle")}
                  </h4>
                  <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 max-w-md mx-auto leading-relaxed">
                    {existingEnrollment.status === "approved"
                      ? t("admission.alreadyEnrolledDesc")
                      : t("admission.pendingEnrolledDesc")}
                  </p>
                </div>

                <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                  {existingEnrollment.status === "approved" && (
                    <button
                      type="button"
                      onClick={() => {
                        onClose?.();
                        router.push("/dashboard/student#my-courses");
                      }}
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#0D47A1] to-[#2196F3] text-white text-xs sm:text-sm font-bold shadow-md hover:opacity-95 transition-all cursor-pointer"
                    >
                      <span>{t("admission.openDashboardBtn")}</span>
                      <ChevronRight className="w-4 h-4 rtl:rotate-180" />
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => onClose?.()}
                    className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl border border-[#90CAF9] dark:border-[#244785] bg-[#E3F2FD]/60 dark:bg-[#162C54] text-[#0D47A1] dark:text-[#90CAF9] text-xs sm:text-sm font-bold hover:bg-[#E3F2FD] dark:hover:bg-[#1E3A6D] transition-colors cursor-pointer"
                  >
                    {t("common.close")}
                  </button>
                </div>
              </div>
            ) : step === "payment" ? (
              /* STEP 01: PAYMENT ACCOUNTS + PROOF FORM */
              <form onSubmit={handlePaymentNext} className="space-y-5">
                <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#072B66] via-[#0D47A1] to-[#1565C0] text-white p-4 sm:p-5 border border-[#2196F3]/40 shadow-md">
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 bg-lattice-dark opacity-75"
                  />
                  <div className="relative z-10 space-y-3">
                    <div className="flex items-center justify-between gap-2 border-b border-white/15 pb-2.5">
                      <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-xl bg-white/15 flex items-center justify-center">
                          <Building className="w-4 h-4 text-[#90CAF9]" />
                        </div>
                        <div>
                          <p className="text-xs font-extrabold text-white">
                            {t("admission.bankDetails")}
                          </p>
                          <p className="text-[10px] text-[#90CAF9] font-ubuntu-sans">
                            {bankAccount.bankName || "The City Bank Limited"}
                          </p>
                        </div>
                      </div>
                      <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-white/15 border border-white/20 text-[#E3F2FD]">
                        {bankAccount.branchName || "Main Branch"}
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
                      <div className="rounded-xl bg-white/10 px-3 py-2">
                        <span className="text-[10px] text-[#90CAF9] block">
                          {t("admission.accountNameLabel")}
                        </span>
                        <span className="font-bold font-ubuntu-sans text-white">
                          {bankAccount.accountName || t("brand.chairmanName")}
                        </span>
                      </div>
                      <div className="rounded-xl bg-white/10 px-3 py-2">
                        <span className="text-[10px] text-[#90CAF9] block">
                          {t("admission.districtLabel")}
                        </span>
                        <span className="font-bold font-ubuntu-sans text-white">
                          {bankAccount.district || "International"}
                        </span>
                      </div>
                    </div>

                    <div className="rounded-xl bg-white/15 border border-white/20 px-3.5 py-2.5 flex items-center justify-between gap-2">
                      <div className="min-w-0">
                        <span className="text-[10px] text-[#90CAF9] block">
                          {t("admission.accountNumberLabel")}
                        </span>
                        <span
                          dir="ltr"
                          className="font-mono font-extrabold text-sm sm:text-base tracking-wider text-white inline-block"
                        >
                          {bankAccount.accountNumber || "2104064602001"}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          handleCopy(
                            String(
                              bankAccount.accountNumber || "2104064602001"
                            ).replace(/\s+/g, ""),
                            "modal-bank"
                          )
                        }
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-white/15 hover:bg-[#2196F3] text-white text-[11px] font-bold transition cursor-pointer shrink-0"
                      >
                        {copiedKey === "modal-bank" ? (
                          <>
                            <Check className="w-3.5 h-3.5 text-emerald-300" />
                            <span>{t("common.copied")}</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3.5 h-3.5 text-[#90CAF9]" />
                            <span>{t("common.copy")}</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                </div>

                {/* Manual Payment Proof Fields (Optional) */}
                <div className="rounded-2xl bg-[#F8FBFF] dark:bg-[#13264A]/70 border border-[#90CAF9]/70 dark:border-[#244785] p-4 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#90CAF9]/40 dark:border-[#1E3A6D] pb-2">
                    <div className="flex items-center gap-2">
                      <CreditCard className="w-4 h-4 text-[#2196F3]" />
                      <h4 className="text-xs sm:text-sm font-extrabold text-[#072B66] dark:text-white">
                        {t("admission.paymentProofHeading")}
                      </h4>
                    </div>
                    <span className="inline-flex items-center rounded-full bg-[#E3F2FD] dark:bg-[#162C54] border border-[#90CAF9]/70 dark:border-[#244785] px-2.5 py-0.5 text-[10px] font-extrabold text-[#0D47A1] dark:text-[#90CAF9]">
                      {t("admission.paymentOptionalBadge")}
                    </span>
                  </div>

                  <p className="text-[11px] sm:text-xs text-slate-600 dark:text-slate-300 leading-relaxed bg-white/80 dark:bg-[#0F1F3D]/80 border border-[#90CAF9]/50 dark:border-[#244785] rounded-xl px-3.5 py-2.5">
                    {t("admission.paymentOptionalHint")}
                  </p>

                  <div>
                    <label className="block text-xs font-bold text-[#0D47A1] dark:text-[#90CAF9] mb-1.5">
                      {t("admission.selectPaymentMethod")}
                    </label>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {paymentMethodOptions.map((opt) => {
                        const selected = paymentForm.paymentMethod === opt.id;
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() =>
                              setPaymentForm((prev) => ({
                                ...prev,
                                paymentMethod: opt.id,
                              }))
                            }
                            className={`px-3 py-2 rounded-xl text-xs font-bold border text-start transition cursor-pointer ${
                              selected
                                ? "bg-[#0D47A1] dark:bg-[#2196F3] text-white border-[#0D47A1] dark:border-[#2196F3] shadow-xs"
                                : "bg-white dark:bg-[#0F1F3D] text-[#072B66] dark:text-slate-200 border-[#90CAF9]/80 dark:border-[#244785] hover:bg-[#E3F2FD] dark:hover:bg-[#162C54]"
                            }`}
                          >
                            {opt.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    <div>
                      <label className="block text-xs font-bold text-[#0D47A1] dark:text-[#90CAF9] mb-1">
                        {t("admission.senderNumber")}
                      </label>
                      <input
                        type="text"
                        value={paymentForm.senderNumber}
                        onChange={(e) =>
                          setPaymentForm((prev) => ({
                            ...prev,
                            senderNumber: e.target.value,
                          }))
                        }
                        placeholder={t("placeholders.senderAccount")}
                        className={inputBaseClass}
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-[#0D47A1] dark:text-[#90CAF9] mb-1">
                        {t("admission.transactionId")}
                      </label>
                      <div className="relative">
                        <Hash className="w-4 h-4 text-[#2196F3] absolute start-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                        <input
                          type="text"
                          value={paymentForm.transactionId}
                          onChange={(e) =>
                            setPaymentForm((prev) => ({
                              ...prev,
                              transactionId: e.target.value,
                            }))
                          }
                          placeholder={t("placeholders.transactionId")}
                          className="w-full ps-9 pe-3.5 py-2.5 rounded-xl border border-[#90CAF9] dark:border-[#244785] bg-white dark:bg-[#13264A] text-sm font-mono font-bold text-[#072B66] dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#2196F3]"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-[#0D47A1] dark:text-[#90CAF9] mb-1">
                        {t("admission.paidAmount")}
                      </label>
                      <div className="flex rounded-xl overflow-hidden border border-[#90CAF9] dark:border-[#244785] bg-white dark:bg-[#13264A] focus-within:ring-2 focus-within:ring-[#2196F3]">
                        <select
                          value={paymentForm.currency}
                          onChange={(e) =>
                            setPaymentForm((prev) => ({
                              ...prev,
                              currency: e.target.value,
                            }))
                          }
                          className="bg-[#E3F2FD] dark:bg-[#162C54] px-2.5 py-2.5 text-xs font-extrabold text-[#0D47A1] dark:text-[#90CAF9] border-e border-[#90CAF9]/70 dark:border-[#244785] focus:outline-none cursor-pointer"
                        >
                          <option value="USD">{t("finance.currencyUSD")}</option>
                          <option value="GBP">{t("finance.currencyGBP")}</option>
                          <option value="EUR">{t("finance.currencyEUR")}</option>
                          <option value="BDT">{t("finance.currencyBDT")}</option>
                        </select>
                        <input
                          type="number"
                          min="0"
                          step="any"
                          value={paymentForm.paidAmount}
                          onChange={(e) =>
                            setPaymentForm((prev) => ({
                              ...prev,
                              paidAmount: e.target.value,
                            }))
                          }
                          placeholder={suggestedAmount || t("placeholders.amount")}
                          className="flex-1 min-w-0 px-3 py-2.5 text-sm font-bold bg-transparent text-[#072B66] dark:text-slate-100 placeholder:text-slate-400 focus:outline-none"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-[#0D47A1] dark:text-[#90CAF9] mb-1">
                        {t("admission.paymentDate")}
                      </label>
                      <div className="relative">
                        <Calendar className="w-4 h-4 text-[#2196F3] absolute start-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                        <input
                          type="date"
                          value={paymentForm.paymentDate}
                          onChange={(e) =>
                            setPaymentForm((prev) => ({
                              ...prev,
                              paymentDate: e.target.value,
                            }))
                          }
                          className="w-full ps-9 pe-3.5 py-2.5 rounded-xl border border-[#90CAF9] dark:border-[#244785] bg-white dark:bg-[#13264A] text-sm text-[#072B66] dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#2196F3]"
                        />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Step 1 Actions */}
                <div className="flex flex-col-reverse sm:flex-row sm:items-center justify-between gap-3 pt-2 border-t border-[#E3F2FD] dark:border-[#1E3A6D]">
                  <button
                    type="button"
                    onClick={() => onClose?.()}
                    className="px-5 py-2.5 rounded-xl border border-[#90CAF9] dark:border-[#244785] bg-white dark:bg-[#13264A] text-[#0D47A1] dark:text-[#90CAF9] hover:bg-[#E3F2FD] dark:hover:bg-[#1A3566] text-xs sm:text-sm font-bold transition-colors cursor-pointer"
                  >
                    {t("common.cancel")}
                  </button>

                  <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
                    <button
                      type="button"
                      onClick={handleSkipPayment}
                      className="inline-flex items-center justify-center gap-1.5 px-5 py-2.5 rounded-xl border border-[#90CAF9] dark:border-[#244785] bg-[#E3F2FD]/70 dark:bg-[#162C54] text-[#0D47A1] dark:text-[#90CAF9] hover:bg-[#E3F2FD] dark:hover:bg-[#1E3A6D] text-xs sm:text-sm font-bold transition-colors cursor-pointer"
                    >
                      <span>{t("admission.skipPaymentBtn")}</span>
                      <ChevronRight className="w-4 h-4 rtl:rotate-180" />
                    </button>

                    <button
                      type="submit"
                      disabled={isPartialPaymentIncomplete}
                      className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-[#072B66] via-[#0D47A1] to-[#2196F3] text-white text-xs sm:text-sm font-extrabold shadow-md hover:shadow-lg transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <span>{t("admission.proceedToForm")}</span>
                      <ChevronRight className="w-4 h-4 rtl:rotate-180" />
                    </button>
                  </div>
                </div>
              </form>
            ) : step === "otp" ? (
              /* GUEST EMAIL OTP VERIFICATION STEP */
              <form onSubmit={handleOtpSubmit} className="space-y-5 py-2">
                <div className="rounded-2xl bg-[#F4F9FF] dark:bg-[#13264A] border border-[#90CAF9]/80 dark:border-[#244785] p-5 text-center space-y-3">
                  <div className="w-12 h-12 mx-auto rounded-2xl bg-[#E3F2FD] dark:bg-[#162C54] border border-[#90CAF9] dark:border-[#244785] flex items-center justify-center text-[#0D47A1] dark:text-[#90CAF9]">
                    <KeyRound className="w-6 h-6 text-[#2196F3]" />
                  </div>
                  <div className="space-y-1">
                    <h4 className="text-base sm:text-lg font-extrabold text-[#072B66] dark:text-white">
                      {t("admission.otpHeading")}
                    </h4>
                    <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed max-w-md mx-auto">
                      {t("admission.otpSentDescPrefix")}{" "}
                      <strong className="text-[#0D47A1] dark:text-[#90CAF9] font-ubuntu-sans">
                        {emailStatus.normalized || studentForm.studentEmail}
                      </strong>{" "}
                      {t("admission.otpSentDescSuffix")}
                    </p>
                  </div>

                  {otpError && (
                    <div
                      role="alert"
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-800 text-xs font-bold text-rose-700 dark:text-rose-200"
                    >
                      <AlertCircle className="w-4 h-4 shrink-0" />
                      <span>{otpError}</span>
                    </div>
                  )}

                  <div className="max-w-xs mx-auto pt-1">
                    <input
                      type="text"
                      inputMode="numeric"
                      autoComplete="one-time-code"
                      maxLength={6}
                      required
                      autoFocus
                      dir="ltr"
                      value={otpCode}
                      onChange={(e) => {
                        if (otpError) setOtpError("");
                        setOtpCode(
                          e.target.value.replace(/\D/g, "").slice(0, 6)
                        );
                      }}
                      placeholder="000000"
                      className="w-full text-center tracking-[0.65em] text-2xl font-black py-3.5 px-4 rounded-2xl border-2 border-[#90CAF9] dark:border-[#244785] bg-white dark:bg-[#0F1F3D] text-[#072B66] dark:text-white focus:outline-none focus:border-[#2196F3] shadow-2xs font-ubuntu-sans"
                    />
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 pt-2 text-xs">
                    <button
                      type="button"
                      onClick={() => {
                        setStep("form");
                        setOtpError("");
                      }}
                      className="inline-flex items-center gap-1 font-bold text-slate-600 dark:text-slate-300 hover:text-[#0D47A1] dark:hover:text-white cursor-pointer"
                    >
                      <ArrowLeft className="w-3.5 h-3.5 rtl:rotate-180" />
                      <span>{t("admission.editInfoBtn")}</span>
                    </button>

                    <button
                      type="button"
                      disabled={resendSeconds > 0 || sendingOtp}
                      onClick={requestEnrollmentOtp}
                      className="inline-flex items-center gap-1.5 font-bold text-[#0D47A1] dark:text-[#90CAF9] hover:text-[#2196F3] disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                    >
                      <RefreshCw
                        className={`w-3.5 h-3.5 ${
                          sendingOtp ? "animate-spin" : ""
                        }`}
                      />
                      <span>
                        {resendSeconds > 0
                          ? t("admission.resendCountdown", {
                              seconds: formatNumber(resendSeconds),
                            })
                          : t("admission.resendOtpBtn")}
                      </span>
                    </button>
                  </div>
                </div>

                <div className="rounded-xl bg-[#E3F2FD]/50 dark:bg-[#162C54]/80 border border-[#90CAF9]/60 dark:border-[#244785] px-4 py-3 flex items-start gap-2.5 text-[11px] text-[#072B66] dark:text-slate-200">
                  <ShieldCheck className="w-4 h-4 text-[#2196F3] shrink-0 mt-0.5" />
                  <span>{t("admission.otpValidityHint")}</span>
                </div>

                <div className="flex flex-col-reverse sm:flex-row sm:items-center justify-between gap-3 pt-2 border-t border-[#E3F2FD] dark:border-[#1E3A6D]">
                  <button
                    type="button"
                    onClick={() => {
                      setStep("form");
                      setOtpError("");
                    }}
                    className="px-5 py-2.5 rounded-xl border border-[#90CAF9] dark:border-[#244785] bg-white dark:bg-[#13264A] text-[#0D47A1] dark:text-[#90CAF9] hover:bg-[#E3F2FD] dark:hover:bg-[#1A3566] text-xs sm:text-sm font-bold transition-colors cursor-pointer"
                  >
                    {t("common.back")}
                  </button>

                  <button
                    type="submit"
                    disabled={submitting || otpCode.length !== 6}
                    className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-[#072B66] via-[#0D47A1] to-[#2196F3] text-white text-xs sm:text-sm font-extrabold shadow-md hover:shadow-lg transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed disabled:shadow-none"
                  >
                    {submitting ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>{t("admission.verifyingOtp")}</span>
                      </>
                    ) : (
                      <>
                        <ShieldCheck className="w-4 h-4" />
                        <span>{t("admission.verifyAndSubmit")}</span>
                      </>
                    )}
                  </button>
                </div>
              </form>
            ) : (
              /* STEP 02: ADMISSION APPLICATION FORM + ACCOUNT PASSWORD */
              <form onSubmit={handleFormSubmit} className="space-y-4">
                <div className="rounded-2xl bg-[#E3F2FD]/65 dark:bg-[#162C54] border border-[#90CAF9] dark:border-[#244785] px-4 py-3 flex flex-wrap items-center justify-between gap-2 text-xs">
                  {hasPaymentDetails ? (
                    <div className="flex flex-wrap items-center gap-2 text-[#072B66] dark:text-slate-100">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                      <span className="font-extrabold">
                        {paymentForm.paymentMethod}
                      </span>
                      <span className="text-slate-400">|</span>
                      <span className="font-bold text-[#0D47A1] dark:text-[#90CAF9]">
                        {paymentForm.currency} {paymentForm.paidAmount}
                      </span>
                      <span className="text-slate-400">|</span>
                      <span className="font-mono font-bold text-slate-700 dark:text-slate-200">
                        TxnID: {paymentForm.transactionId}
                      </span>
                    </div>
                  ) : (
                    <div className="flex items-center gap-2 text-[#072B66] dark:text-slate-200">
                      <Clock className="w-4 h-4 text-[#2196F3] shrink-0" />
                      <span className="font-bold">
                        {t("admission.paymentSkippedSummary")}
                      </span>
                    </div>
                  )}
                  <button
                    type="button"
                    onClick={() => setStep("payment")}
                    className="text-[11px] font-bold text-[#0D47A1] dark:text-[#64B5F6] underline hover:text-[#2196F3] cursor-pointer"
                  >
                    {hasPaymentDetails
                      ? t("admission.editPayment")
                      : t("admission.addPaymentLink")}
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-[#0D47A1] dark:text-[#90CAF9] mb-1">
                      {t("admission.studentName")}{" "}
                      <span className="text-rose-500">*</span>
                    </label>
                    <div className="relative">
                      <User className="w-4 h-4 text-[#2196F3] absolute start-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        type="text"
                        required
                        value={studentForm.studentName}
                        onChange={(e) =>
                          setStudentForm((prev) => ({
                            ...prev,
                            studentName: e.target.value,
                          }))
                        }
                        placeholder={t("placeholders.fullName")}
                        className="w-full ps-9 pe-3.5 py-2.5 rounded-xl border border-[#90CAF9] dark:border-[#244785] bg-white dark:bg-[#13264A] text-sm font-medium text-[#072B66] dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#2196F3]"
                      />
                    </div>
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label className="block text-xs font-bold text-[#0D47A1] dark:text-[#90CAF9]">
                        {t("admission.studentEmail")}{" "}
                        <span className="text-rose-500">*</span>
                      </label>
                      {isPreVerifiedUser && (
                        <span className="inline-flex items-center gap-1 text-[10px] font-extrabold text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 px-2 py-0.5 rounded-full">
                          <CheckCircle2 className="w-3 h-3" />
                          <span>{t("common.verified")}</span>
                        </span>
                      )}
                    </div>
                    <div className="relative">
                      <Mail className="w-4 h-4 text-[#2196F3] absolute start-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        type="email"
                        required
                        autoComplete="email"
                        value={studentForm.studentEmail}
                        onChange={(e) =>
                          setStudentForm((prev) => ({
                            ...prev,
                            studentEmail: e.target.value,
                          }))
                        }
                        placeholder={t("placeholders.email")}
                        className={`w-full ps-9 pe-9 py-2.5 rounded-xl border bg-white dark:bg-[#13264A] text-sm font-medium text-[#072B66] dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 transition-colors ${
                          emailStatus.state === "valid"
                            ? "border-emerald-400 focus:ring-emerald-400/40 focus:border-emerald-500"
                            : emailStatus.state === "invalid"
                            ? "border-rose-400 focus:ring-rose-400/40 focus:border-rose-500"
                            : "border-[#90CAF9] dark:border-[#244785] focus:ring-[#2196F3] focus:border-[#2196F3]"
                        }`}
                      />
                      <div className="absolute end-3 top-1/2 -translate-y-1/2 pointer-events-none">
                        {emailStatus.state === "checking" && (
                          <Loader2 className="w-4 h-4 text-[#2196F3] animate-spin" />
                        )}
                        {emailStatus.state === "valid" && (
                          <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                        )}
                        {emailStatus.state === "invalid" && (
                          <AlertCircle className="w-4 h-4 text-rose-600 dark:text-rose-400" />
                        )}
                      </div>
                    </div>

                    {emailStatus.state === "valid" && (
                      <p className="mt-1.5 flex items-center gap-1.5 text-[11px] font-bold text-emerald-600 dark:text-emerald-400">
                        <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                        <span>{emailStatus.message}</span>
                      </p>
                    )}
                    {emailStatus.state === "checking" && (
                      <p className="mt-1.5 flex items-center gap-1.5 text-[11px] font-semibold text-[#0D47A1] dark:text-[#90CAF9]">
                        <Loader2 className="w-3.5 h-3.5 animate-spin shrink-0 text-[#2196F3]" />
                        <span>{emailStatus.message}</span>
                      </p>
                    )}
                    {emailStatus.state === "invalid" && (
                      <div className="mt-1.5 space-y-1">
                        <p className="flex items-start gap-1.5 text-[11px] font-bold text-rose-600 dark:text-rose-400 leading-snug">
                          <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                          <span>{emailStatus.message}</span>
                        </p>
                        {emailStatus.suggestion && (
                          <button
                            type="button"
                            onClick={() =>
                              setStudentForm((prev) => ({
                                ...prev,
                                studentEmail: emailStatus.suggestion,
                              }))
                            }
                            className="inline-flex items-center gap-1 text-[11px] font-bold text-[#0D47A1] dark:text-[#90CAF9] bg-[#E3F2FD] dark:bg-[#162C54] hover:bg-[#90CAF9]/40 px-2.5 py-0.5 rounded-full border border-[#90CAF9] dark:border-[#244785] transition-colors cursor-pointer"
                          >
                            <Sparkles className="w-3 h-3 text-[#2196F3]" />
                            <span>
                              {t("admission.emailFixSuggestion", {
                                email: emailStatus.suggestion,
                              })}
                            </span>
                          </button>
                        )}
                      </div>
                    )}
                  </div>

                  {!isLoggedInUser && (
                    <div className="sm:col-span-2 rounded-2xl bg-[#F4F9FF] dark:bg-[#13264A]/80 border border-[#90CAF9]/80 dark:border-[#244785] p-3.5 space-y-3">
                      <div className="flex items-center gap-2">
                        <Lock className="w-4 h-4 text-[#2196F3]" />
                        <span className="text-xs font-extrabold text-[#072B66] dark:text-white">
                          {t("admission.setAccountPasswordTitle")}
                        </span>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <label className="block text-xs font-bold text-[#0D47A1] dark:text-[#90CAF9] mb-1">
                            {t("admission.passwordMinLabel")}{" "}
                            <span className="text-rose-500">*</span>
                          </label>
                          <div className="relative">
                            <input
                              type={showPassword ? "text" : "password"}
                              required
                              minLength={6}
                              autoComplete="new-password"
                              value={studentForm.password}
                              onChange={(e) =>
                                setStudentForm((prev) => ({
                                  ...prev,
                                  password: e.target.value,
                                }))
                              }
                              placeholder={t("placeholders.password")}
                              className="w-full ps-3.5 pe-9 py-2.5 rounded-xl border border-[#90CAF9] dark:border-[#244785] bg-white dark:bg-[#0F1F3D] text-sm text-[#072B66] dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#2196F3]"
                            />
                            <button
                              type="button"
                              onClick={() => setShowPassword((prev) => !prev)}
                              className="absolute end-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-[#0D47A1] dark:hover:text-white cursor-pointer"
                              aria-label={t("admission.togglePasswordAria")}
                            >
                              {showPassword ? (
                                <EyeOff className="w-4 h-4" />
                              ) : (
                                <Eye className="w-4 h-4" />
                              )}
                            </button>
                          </div>
                        </div>

                        <div>
                          <label className="block text-xs font-bold text-[#0D47A1] dark:text-[#90CAF9] mb-1">
                            {t("admission.confirmPassword")}{" "}
                            <span className="text-rose-500">*</span>
                          </label>
                          <input
                            type={showPassword ? "text" : "password"}
                            required
                            minLength={6}
                            autoComplete="new-password"
                            value={studentForm.confirmPassword}
                            onChange={(e) =>
                              setStudentForm((prev) => ({
                                ...prev,
                                confirmPassword: e.target.value,
                              }))
                            }
                            placeholder={t("placeholders.password")}
                            className={`w-full px-3.5 py-2.5 rounded-xl border bg-white dark:bg-[#0F1F3D] text-sm text-[#072B66] dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 ${
                              passwordMismatch
                                ? "border-rose-400 focus:ring-rose-400/40"
                                : "border-[#90CAF9] dark:border-[#244785] focus:ring-[#2196F3]"
                            }`}
                          />
                          {passwordMismatch && (
                            <p className="mt-1 text-[11px] font-bold text-rose-600 dark:text-rose-400">
                              {t("admission.passwordMismatch")}
                            </p>
                          )}
                        </div>
                      </div>
                      <p className="text-[11px] text-slate-600 dark:text-slate-300 leading-relaxed">
                        {t("admission.passwordAccountHint")}
                      </p>
                    </div>
                  )}

                  <div>
                    <label className="block text-xs font-bold text-[#0D47A1] dark:text-[#90CAF9] mb-1">
                      {t("admission.fatherName")}{" "}
                      <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={studentForm.fatherName}
                      onChange={(e) =>
                        setStudentForm((prev) => ({
                          ...prev,
                          fatherName: e.target.value,
                        }))
                      }
                      placeholder={t("placeholders.fatherName")}
                      className={inputBaseClass}
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-[#0D47A1] dark:text-[#90CAF9] mb-1">
                      {t("admission.guardianEmail")}
                    </label>
                    <input
                      type="email"
                      value={studentForm.guardianEmail}
                      onChange={(e) =>
                        setStudentForm((prev) => ({
                          ...prev,
                          guardianEmail: e.target.value,
                        }))
                      }
                      placeholder={t("placeholders.guardianEmail")}
                      className={`${inputBaseClass} font-ubuntu-sans`}
                    />
                    <p className="text-[10px] text-slate-500 dark:text-slate-400 mt-1">
                      {t("admission.guardianEmailHint")}
                    </p>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-[#0D47A1] dark:text-[#90CAF9] mb-1">
                      {t("admission.emailRouting")}
                    </label>
                    <select
                      value={studentForm.guardianEmailRouting}
                      onChange={(e) =>
                        setStudentForm((prev) => ({
                          ...prev,
                          guardianEmailRouting: e.target.value,
                        }))
                      }
                      className={inputBaseClass}
                    >
                      <option value="both">{t("admission.routingBoth")}</option>
                      <option value="guardian_only">
                        {t("admission.routingGuardianOnly")}
                      </option>
                      <option value="student_only">
                        {t("admission.routingStudentOnly")}
                      </option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-[#0D47A1] dark:text-[#90CAF9] mb-1">
                      {t("admission.whatsapp")}{" "}
                      <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="tel"
                      required
                      dir="ltr"
                      value={studentForm.whatsapp}
                      onChange={(e) =>
                        setStudentForm((prev) => ({
                          ...prev,
                          whatsapp: e.target.value,
                        }))
                      }
                      placeholder={t("placeholders.whatsapp")}
                      className={inputBaseClass}
                    />
                  </div>

                  <div>
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <label className="block text-xs font-bold text-[#0D47A1] dark:text-[#90CAF9]">
                        {t("admission.country")}{" "}
                        <span className="text-rose-500">*</span>
                      </label>
                      <CountryFlag
                        country={studentForm.country}
                        nationality={studentForm.nationality}
                        size="sm"
                        showCode
                      />
                    </div>
                    <input
                      type="text"
                      list="admission-country-list"
                      required
                      value={studentForm.country}
                      onChange={(e) =>
                        setStudentForm((prev) => ({
                          ...prev,
                          country: e.target.value,
                        }))
                      }
                      placeholder={t("placeholders.country")}
                      className={inputBaseClass}
                    />
                    <datalist id="admission-country-list">
                      {COUNTRIES_LIST.map((c) => (
                        <option key={c.code} value={c.name} />
                      ))}
                    </datalist>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-[#0D47A1] dark:text-[#90CAF9] mb-1">
                      {t("admission.nationality")}{" "}
                      <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={studentForm.nationality}
                      onChange={(e) =>
                        setStudentForm((prev) => ({
                          ...prev,
                          nationality: e.target.value,
                        }))
                      }
                      placeholder={t("placeholders.nationality")}
                      className={inputBaseClass}
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-[#0D47A1] dark:text-[#90CAF9] mb-1">
                      {t("admission.dateOfBirth")}{" "}
                      <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="date"
                      required
                      value={studentForm.dateOfBirth}
                      onChange={(e) =>
                        setStudentForm((prev) => ({
                          ...prev,
                          dateOfBirth: e.target.value,
                        }))
                      }
                      className={inputBaseClass}
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-[#0D47A1] dark:text-[#90CAF9] mb-1">
                      {t("admission.languagesUnderstood")}{" "}
                      <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={studentForm.languagesUnderstood}
                      onChange={(e) =>
                        setStudentForm((prev) => ({
                          ...prev,
                          languagesUnderstood: e.target.value,
                        }))
                      }
                      placeholder={t("placeholders.languages")}
                      className={inputBaseClass}
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-[#0D47A1] dark:text-[#90CAF9] mb-1">
                      {t("admission.preferredSchedule")}{" "}
                      <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={studentForm.preferredSchedule}
                      onChange={(e) =>
                        setStudentForm((prev) => ({
                          ...prev,
                          preferredSchedule: e.target.value,
                        }))
                      }
                      placeholder={t("placeholders.schedule")}
                      className={inputBaseClass}
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-[#0D47A1] dark:text-[#90CAF9] mb-1">
                      {t("admission.preferredDays")}{" "}
                      <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={studentForm.preferredDays}
                      onChange={(e) =>
                        setStudentForm((prev) => ({
                          ...prev,
                          preferredDays: e.target.value,
                        }))
                      }
                      placeholder={t("placeholders.days")}
                      className={inputBaseClass}
                    />
                  </div>
                </div>

                {/* Policy Agreement Checkbox */}
                <div className="p-3.5 rounded-2xl bg-[#E3F2FD]/65 dark:bg-[#162C54] border border-[#90CAF9]/70 dark:border-[#244785] space-y-2.5">
                  <label className="flex items-start gap-2.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={studentForm.policyAgreed}
                      onChange={(e) =>
                        setStudentForm((prev) => ({
                          ...prev,
                          policyAgreed: e.target.checked,
                        }))
                      }
                      className="mt-0.5 w-4 h-4 rounded border-[#90CAF9] text-[#0D47A1] focus:ring-[#2196F3]"
                    />
                    <span className="text-xs text-[#072B66] dark:text-slate-200 leading-relaxed font-medium">
                      {t("admission.policyAgreePrefix")}{" "}
                      <button
                        type="button"
                        onClick={() => setShowPolicyModal(true)}
                        className="font-extrabold text-[#0D47A1] dark:text-[#64B5F6] underline hover:text-[#2196F3] cursor-pointer"
                      >
                        {t("admission.policyLinkAdmission")}
                      </button>{" "}
                      {t("admission.policyAnd")}{" "}
                      <button
                        type="button"
                        onClick={() => setShowConductModal(true)}
                        className="font-extrabold text-[#0D47A1] dark:text-[#64B5F6] underline hover:text-[#2196F3] cursor-pointer"
                      >
                        {t("admission.policyLinkConduct")}
                      </button>{" "}
                      {t("admission.policyAgreeSuffix")}
                    </span>
                  </label>
                </div>

                {/* Form Actions */}
                <div className="flex flex-col-reverse sm:flex-row sm:items-center justify-between gap-3 pt-2 border-t border-[#E3F2FD] dark:border-[#1E3A6D]">
                  <button
                    type="button"
                    onClick={() => setStep("payment")}
                    className="inline-flex items-center justify-center gap-1.5 px-5 py-2.5 rounded-xl border border-[#90CAF9] dark:border-[#244785] bg-white dark:bg-[#13264A] text-[#0D47A1] dark:text-[#90CAF9] hover:bg-[#E3F2FD] dark:hover:bg-[#1A3566] text-xs sm:text-sm font-bold transition-colors cursor-pointer"
                  >
                    <ArrowLeft className="w-4 h-4 rtl:rotate-180" />
                    <span>{t("admission.backToPayment")}</span>
                  </button>

                  <button
                    type="submit"
                    disabled={isFormSubmitDisabled}
                    className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-[#072B66] via-[#0D47A1] to-[#2196F3] text-white text-xs sm:text-sm font-extrabold shadow-md hover:shadow-lg transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed disabled:shadow-none"
                  >
                    {sendingOtp ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>{t("admission.sendingOtp")}</span>
                      </>
                    ) : submitting ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>{t("common.submitting")}</span>
                      </>
                    ) : isPreVerifiedUser ? (
                      <>
                        <ShieldCheck className="w-4 h-4" />
                        <span>{t("admission.submitApplication")}</span>
                      </>
                    ) : (
                      <>
                        <KeyRound className="w-4 h-4" />
                        <span>{t("admission.sendOtp")}</span>
                      </>
                    )}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>

      {/* Admission Policy Preview Modal */}
      {showPolicyModal && siteConfig.admissionPolicy && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-[#072B66]/75 backdrop-blur-sm overflow-y-auto"
          onClick={(e) => {
            if (e.target === e.currentTarget) setShowPolicyModal(false);
          }}
        >
          <div className="relative w-full max-w-3xl bg-white dark:bg-[#0F1F3D] rounded-3xl shadow-2xl border border-[#90CAF9]/80 dark:border-[#244785] space-y-5 p-6 sm:p-8 my-8 animate-in fade-in duration-200">
            <div className="flex items-center justify-between pb-3 border-b border-[#90CAF9]/50 dark:border-[#1E3A6D]">
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E3F2FD] dark:bg-[#162C54] px-3 py-0.5 text-xs font-bold text-[#0D47A1] dark:text-[#90CAF9]">
                    <BookOpen className="w-3.5 h-3.5 text-[#2196F3]" />
                    <span>{t("admission.policyLinkAdmission")}</span>
                  </span>
                </div>
                <h4 className="text-lg sm:text-xl font-extrabold text-[#0D47A1] dark:text-white">
                  {lang === "bn"
                    ? siteConfig.admissionPolicy.headingBn
                    : t("admission.policyLinkAdmission")}
                </h4>
              </div>
              <button
                type="button"
                onClick={() => setShowPolicyModal(false)}
                aria-label={t("common.close")}
                className="text-slate-400 hover:text-slate-700 dark:hover:text-white p-1.5 rounded-xl hover:bg-slate-100 dark:hover:bg-[#162C54] transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {siteConfig.admissionPolicy.intro && (
              <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                {siteConfig.admissionPolicy.intro}
              </p>
            )}

            <div className="space-y-2.5 max-h-[50vh] overflow-y-auto pe-1">
              {(siteConfig.admissionPolicy.points || []).map((pt, idx) => (
                <div
                  key={pt.id || idx}
                  className="flex items-start gap-3 rounded-2xl bg-[#F4F9FF] dark:bg-[#13264A] border border-[#90CAF9]/60 dark:border-[#244785] p-3.5"
                >
                  <span className="w-6 h-6 rounded-lg bg-[#0D47A1] dark:bg-[#2196F3] text-white text-xs font-extrabold flex items-center justify-center shrink-0">
                    {formatNumber(idx + 1)}
                  </span>
                  <span className="text-xs sm:text-sm text-slate-700 dark:text-slate-200 leading-relaxed flex-1">
                    {pt.text}
                  </span>
                </div>
              ))}
            </div>

            <div className="pt-3 border-t border-[#90CAF9]/40 dark:border-[#1E3A6D] flex justify-end">
              <button
                type="button"
                onClick={() => {
                  setStudentForm((prev) => ({ ...prev, policyAgreed: true }));
                  setShowPolicyModal(false);
                }}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#0D47A1] dark:bg-[#2196F3] hover:bg-[#2196F3] dark:hover:bg-[#1976D2] text-white text-xs py-2.5 px-6 font-bold transition cursor-pointer"
              >
                {t("admission.understoodAndAgree")}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Student Code of Conduct Preview Modal */}
      {showConductModal && siteConfig.studentCodeOfConduct && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-[#072B66]/75 backdrop-blur-sm overflow-y-auto"
          onClick={(e) => {
            if (e.target === e.currentTarget) setShowConductModal(false);
          }}
        >
          <div className="relative w-full max-w-3xl bg-white dark:bg-[#0F1F3D] rounded-3xl shadow-2xl border border-[#90CAF9]/80 dark:border-[#244785] space-y-5 p-6 sm:p-8 my-8 animate-in fade-in duration-200">
            <div className="flex items-center justify-between pb-3 border-b border-[#90CAF9]/50 dark:border-[#1E3A6D]">
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E3F2FD] dark:bg-[#162C54] px-3 py-0.5 text-xs font-bold text-[#0D47A1] dark:text-[#90CAF9] font-ubuntu-sans">
                    <ShieldCheck className="w-3.5 h-3.5 text-[#2196F3]" />
                    <span>{t("admission.policyLinkConduct")}</span>
                  </span>
                </div>
                <h4 className="text-lg sm:text-xl font-extrabold text-[#0D47A1] dark:text-white">
                  {lang === "bn"
                    ? siteConfig.studentCodeOfConduct.headingBn
                    : t("admission.policyLinkConduct")}
                </h4>
              </div>
              <button
                type="button"
                onClick={() => setShowConductModal(false)}
                aria-label={t("common.close")}
                className="text-slate-400 hover:text-slate-700 dark:hover:text-white p-1.5 rounded-xl hover:bg-slate-100 dark:hover:bg-[#162C54] transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {siteConfig.studentCodeOfConduct.intro && (
              <div className="rounded-2xl bg-[#F4F9FF] dark:bg-[#13264A] border border-[#90CAF9]/70 dark:border-[#244785] p-4 flex items-start gap-2.5">
                <Quote className="w-5 h-5 text-[#2196F3] shrink-0 mt-0.5" />
                <p className="text-xs sm:text-sm font-medium text-[#0D47A1] dark:text-slate-200 leading-relaxed">
                  {siteConfig.studentCodeOfConduct.intro}
                </p>
              </div>
            )}

            <div className="space-y-2.5 max-h-[50vh] overflow-y-auto pe-1">
              {(siteConfig.studentCodeOfConduct.rules || []).map(
                (rule, idx) => (
                  <div
                    key={rule.id || idx}
                    className="flex items-start gap-3 rounded-2xl bg-[#F4F9FF] dark:bg-[#13264A] border border-[#90CAF9]/60 dark:border-[#244785] p-3.5"
                  >
                    <span className="w-6 h-6 rounded-lg bg-[#0D47A1] dark:bg-[#2196F3] text-white text-xs font-extrabold flex items-center justify-center shrink-0">
                      {formatNumber(idx + 1)}
                    </span>
                    <span className="text-xs sm:text-sm text-slate-700 dark:text-slate-200 leading-relaxed flex-1">
                      {rule.text}
                    </span>
                  </div>
                )
              )}
            </div>

            <div className="pt-3 border-t border-[#90CAF9]/40 dark:border-[#1E3A6D] flex justify-end">
              <button
                type="button"
                onClick={() => {
                  setStudentForm((prev) => ({ ...prev, policyAgreed: true }));
                  setShowConductModal(false);
                }}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#0D47A1] dark:bg-[#2196F3] hover:bg-[#2196F3] dark:hover:bg-[#1976D2] text-white text-xs py-2.5 px-6 font-bold transition cursor-pointer"
              >
                {t("admission.understoodAndAgree")}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
