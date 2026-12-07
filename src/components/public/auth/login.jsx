"use client";

import { useState, useEffect, useMemo, useRef } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { toast } from "react-toastify";
import { FcGoogle } from "react-icons/fc";
import {
  BookOpen,
  LogIn,
  Lock,
  Mail,
  Eye,
  EyeOff,
  ArrowLeft,
  Globe2,
  ShieldCheck,
  Sparkles,
  AlertCircle,
  CheckCircle2,
  Loader2,
  KeyRound,
  RefreshCw,
} from "lucide-react";
import { loginUser, initStore } from "@/lib/store";
import { authClient } from "@/lib/auth-client";
import { siteConfig } from "@/config/siteConfig";
import { validateEmailSyntax } from "@/lib/email-validation";
import { buildApiUrl } from "@/lib/api-client";
import { useLanguage } from "@/context/LanguageContext";
import ThemeLangControls from "@/components/shared/ThemeLangControls";

export default function LoginComponent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const callbackUrl = searchParams.get("callbackUrl");
  const { t, formatNumber } = useLanguage();

  // "login" | "forgot"
  const [viewMode, setViewMode] = useState("login");

  // Standard Email + Password Login State
  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  // Forgot Password 2-Step State
  const [forgotStep, setForgotStep] = useState(1); // 1 = request OTP, 2 = verify OTP & set new password
  const [forgotEmail, setForgotEmail] = useState("");
  const [resetOtp, setResetOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmNewPassword, setConfirmNewPassword] = useState("");
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [isResetLoading, setIsResetLoading] = useState(false);
  const [resendSeconds, setResendSeconds] = useState(0);

  // Async MX verification result keyed by normalized email (avoids sync setState in useEffect)
  const [mxResult, setMxResult] = useState(null);
  const verifyAbortRef = useRef(null);

  const activeEmailValue = viewMode === "forgot" ? forgotEmail : formData.email;

  // Synchronous syntax + Gmail rules validation
  const emailSyntax = useMemo(
    () => validateEmailSyntax(activeEmailValue),
    [activeEmailValue]
  );

  // Derived live email status combining sync syntax + async MX lookup
  const emailStatus = useMemo(() => {
    if (emailSyntax.isEmpty) {
      return {
        state: "idle",
        message: "",
        suggestion: null,
        normalized: "",
      };
    }

    if (!emailSyntax.isValid) {
      let localizedMsg = t("auth.emailErrFormat");
      if (emailSyntax.reason === "typo" && emailSyntax.suggestion) {
        localizedMsg = t("auth.emailErrTypo", { suggestion: emailSyntax.suggestion });
      } else if (emailSyntax.reason === "disposable") {
        localizedMsg = t("auth.emailErrDisposable");
      }
      return {
        state: "invalid",
        message: localizedMsg,
        suggestion: emailSyntax.suggestion || null,
        normalized: emailSyntax.normalized,
      };
    }

    if (mxResult && mxResult.email === emailSyntax.normalized) {
      return {
        ...mxResult,
        message:
          mxResult.state === "valid"
            ? t("auth.emailValid")
            : mxResult.reason === "network"
              ? t("auth.emailErrNetwork")
              : mxResult.suggestion
                ? t("auth.emailErrTypo", { suggestion: mxResult.suggestion })
                : t("auth.emailErrFormat"),
      };
    }

    return {
      state: "checking",
      message: t("auth.emailChecking"),
      suggestion: null,
      normalized: emailSyntax.normalized,
    };
  }, [emailSyntax, mxResult, t]);

  useEffect(() => {
    initStore();
  }, []);

  // Countdown timer for Forgot Password OTP resend
  useEffect(() => {
    if (resendSeconds <= 0) return;
    const interval = setInterval(() => {
      setResendSeconds((prev) => (prev > 1 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(interval);
  }, [resendSeconds]);

  // Debounced server DNS MX check whenever syntax is valid
  useEffect(() => {
    if (verifyAbortRef.current) {
      verifyAbortRef.current.abort();
      verifyAbortRef.current = null;
    }

    if (emailSyntax.isEmpty || !emailSyntax.isValid) {
      return;
    }

    const targetEmail = emailSyntax.normalized;
    const controller = new AbortController();
    verifyAbortRef.current = controller;

    const timer = setTimeout(async () => {
      try {
        const res = await fetch(buildApiUrl("/api/verify-email"), {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email: targetEmail }),
          signal: controller.signal,
        });
        const data = await res.json().catch(() => ({}));
        if (controller.signal.aborted) return;

        if (res.ok && data.isValid) {
          setMxResult({
            email: targetEmail,
            state: "valid",
            reason: "valid",
            suggestion: null,
            normalized: data.normalized || targetEmail,
          });
        } else {
          setMxResult({
            email: targetEmail,
            state: "invalid",
            reason: "domain",
            suggestion: data.suggestion || null,
            normalized: targetEmail,
          });
        }
      } catch (err) {
        if (err?.name === "AbortError") return;
        setMxResult({
          email: targetEmail,
          state: "invalid",
          reason: "network",
          suggestion: null,
          normalized: targetEmail,
        });
      }
    }, 380);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [emailSyntax]);

  const handleChange = (e) => {
    if (errorMessage) setErrorMessage("");
    if (successMessage) setSuccessMessage("");
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const redirectAfterLogin = (user) => {
    if (callbackUrl && callbackUrl.startsWith("/")) {
      router.push(callbackUrl);
      return;
    }
    const role = user.role?.toLowerCase();
    if (role === "super_admin") {
      router.push("/dashboard/super-admin");
    } else if (role === "admin") {
      router.push("/dashboard/admin");
    } else if (role === "teacher") {
      router.push("/dashboard/teacher");
    } else {
      router.push("/dashboard/student");
    }
  };

  const handleGoogleSignIn = async () => {
    setIsGoogleLoading(true);
    setErrorMessage("");
    setSuccessMessage("");
    try {
      const cbParams = new URLSearchParams();
      if (callbackUrl && callbackUrl.startsWith("/")) {
        cbParams.set("callbackUrl", callbackUrl);
      }
      const bridgeUrl = cbParams.toString()
        ? `/auth/callback?${cbParams.toString()}`
        : "/auth/callback";

      const result = await authClient.signIn.social({
        provider: "google",
        callbackURL: bridgeUrl,
      });

      if (result?.error) {
        const msg = result.error.message || t("auth.errGoogleStart");
        setErrorMessage(msg);
        toast.error(msg);
        setIsGoogleLoading(false);
      }
    } catch (err) {
      console.error("Google OAuth error:", err);
      const msg = t("auth.errGoogleNetwork");
      setErrorMessage(msg);
      toast.error(msg);
      setIsGoogleLoading(false);
    }
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    if (!formData.email.trim() || !formData.password) {
      const msg = t("auth.errEmailPassRequired");
      setErrorMessage(msg);
      toast.error(msg);
      return;
    }
    if (emailStatus.state !== "valid") {
      const msg = emailStatus.message || t("auth.errValidEmailRequired");
      setErrorMessage(msg);
      toast.error(msg);
      return;
    }

    setIsSubmitting(true);
    setErrorMessage("");
    setSuccessMessage("");
    initStore();

    const res = await loginUser(
      emailStatus.normalized || formData.email.trim(),
      formData.password
    );
    setIsSubmitting(false);

    if (res.success) {
      toast.success(
        t("auth.welcomeLoginSuccess", { name: res.user?.name || "" })
      );
      redirectAfterLogin(res.user);
    } else {
      const msg = res.message || t("auth.errInvalidCredentials");
      setErrorMessage(msg);
      toast.error(msg);
    }
  };

  const openForgotPasswordView = () => {
    setErrorMessage("");
    setSuccessMessage("");
    setForgotEmail(formData.email.trim());
    setForgotStep(1);
    setResetOtp("");
    setNewPassword("");
    setConfirmNewPassword("");
    setResendSeconds(0);
    setViewMode("forgot");
  };

  const returnToLoginView = (prefillEmail = null) => {
    setErrorMessage("");
    if (typeof prefillEmail === "string" && prefillEmail.trim()) {
      setFormData((prev) => ({ ...prev, email: prefillEmail.trim(), password: "" }));
    }
    setViewMode("login");
  };

  const handleRequestResetOtp = async (e) => {
    if (e) e.preventDefault();
    if (emailStatus.state !== "valid") {
      const msg = emailStatus.message || t("auth.errRegisteredEmailRequired");
      setErrorMessage(msg);
      toast.error(msg);
      return;
    }

    setIsResetLoading(true);
    setErrorMessage("");
    setSuccessMessage("");

    try {
      const targetEmail = emailStatus.normalized || forgotEmail.trim().toLowerCase();
      const res = await fetch(buildApiUrl("/api/users/forgot-password"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: targetEmail }),
      });
      const data = await res.json().catch(() => ({}));

      if (!res.ok || !data.success) {
        const msg = data.message || t("auth.errResetCodeSend");
        setErrorMessage(msg);
        toast.error(msg);
        return;
      }

      setForgotEmail(targetEmail);
      setForgotStep(2);
      setResetOtp("");
      setResendSeconds(60);
      const okMsg = t("auth.resetCodeSentToast", { email: targetEmail });
      setSuccessMessage(okMsg);
      toast.success(okMsg);
    } catch {
      const msg = t("toasts.networkError");
      setErrorMessage(msg);
      toast.error(msg);
    } finally {
      setIsResetLoading(false);
    }
  };

  const handleCompletePasswordReset = async (e) => {
    e.preventDefault();
    const cleanOtp = resetOtp.replace(/\D/g, "").slice(0, 6);

    if (cleanOtp.length !== 6) {
      const msg = t("auth.errResetOtpLen");
      setErrorMessage(msg);
      toast.error(msg);
      return;
    }

    if (newPassword.length < 6) {
      const msg = t("auth.errPassMinLen");
      setErrorMessage(msg);
      toast.error(msg);
      return;
    }

    if (newPassword !== confirmNewPassword) {
      const msg = t("auth.errPassMismatch");
      setErrorMessage(msg);
      toast.error(msg);
      return;
    }

    setIsResetLoading(true);
    setErrorMessage("");
    setSuccessMessage("");

    try {
      const targetEmail = emailStatus.normalized || forgotEmail.trim().toLowerCase();
      const res = await fetch(buildApiUrl("/api/users/reset-password-otp"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: targetEmail,
          otp: cleanOtp,
          newPassword,
        }),
      });
      const data = await res.json().catch(() => ({}));

      if (!res.ok || !data.success) {
        const msg = data.message || t("auth.errResetInvalidOtp");
        setErrorMessage(msg);
        toast.error(msg);
        return;
      }

      const okMsg = t("auth.resetSuccessToast");
      setSuccessMessage(okMsg);
      toast.success(okMsg);
      returnToLoginView(targetEmail);
    } catch {
      const msg = t("toasts.networkError");
      setErrorMessage(msg);
      toast.error(msg);
    } finally {
      setIsResetLoading(false);
    }
  };

  const applyEmailSuggestion = () => {
    if (!emailStatus.suggestion) return;
    if (viewMode === "forgot") {
      setForgotEmail(emailStatus.suggestion);
    } else {
      setFormData((prev) => ({ ...prev, email: emailStatus.suggestion }));
    }
  };

  return (
    <div className="min-h-screen bg-lattice dark:bg-[#081226] flex flex-col justify-center items-center px-4 py-8 sm:py-12 relative overflow-hidden">
      {/* Subtle Ambient Background Accents */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 -start-24 w-72 h-72 rounded-full bg-[var(--color-accent)]/10 dark:bg-[#2196F3]/15 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-24 -end-24 w-80 h-80 rounded-full bg-[var(--color-primary)]/10 dark:bg-[#0D47A1]/20 blur-3xl"
      />

      {/* Top Return Navigation + Theme/Lang Controls */}
      <div className="w-full max-w-md lg:max-w-4xl mb-4 flex flex-wrap items-center justify-between gap-2 relative z-10">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs font-bold text-[var(--color-primary)] dark:text-[#90CAF9] hover:text-[var(--color-accent)] bg-white/90 dark:bg-[#0F1F3D]/95 hover:bg-white dark:hover:bg-[#13264A] px-3.5 py-2 rounded-full border border-[var(--color-secondary)]/70 dark:border-[#1E3A6D] shadow-2xs transition-all"
        >
          <ArrowLeft className="w-3.5 h-3.5 rtl:rotate-180" />
          <span>{t("common.returnHome")}</span>
        </Link>

        <div className="flex items-center gap-2">
          <span className="hidden lg:inline-flex items-center gap-1.5 text-[11px] font-bold text-[var(--color-primary)] dark:text-[#90CAF9] bg-white/85 dark:bg-[#0F1F3D]/90 px-3 py-1.5 rounded-full border border-[var(--color-secondary)]/60 dark:border-[#1E3A6D]">
            <Globe2 className="w-3.5 h-3.5 text-[var(--color-accent)]" />
            <span>
              {t("brand.mode")} &bull; {t("brand.serviceArea")}
            </span>
          </span>
          <ThemeLangControls compact />
        </div>
      </div>

      {/* Main Split Institutional Card */}
      <div className="w-full max-w-md lg:max-w-4xl bg-white dark:bg-[#0F1F3D] rounded-3xl shadow-soft border border-[var(--color-secondary)]/70 dark:border-[#1E3A6D] overflow-hidden grid grid-cols-1 lg:grid-cols-12 relative z-10">
        {/* Left Institutional Branding Panel — Hidden on mobile & small tablets, visible on lg+ */}
        <aside className="hidden lg:flex lg:col-span-5 bg-gradient-to-br from-[#072B66] via-[#0D47A1] to-[#1565C0] text-white p-8 sm:p-10 flex-col justify-between relative overflow-hidden">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-16 -end-16 w-48 h-48 rounded-full border border-white/10 bg-white/5"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-20 -start-16 w-56 h-56 rounded-full border border-[#90CAF9]/15 bg-[#2196F3]/10"
          />

          <div className="space-y-6 relative z-10">
            <Link href="/" className="inline-flex items-center gap-3 group">
              <div className="w-12 h-12 rounded-2xl bg-white/15 backdrop-blur-xs border border-white/25 flex items-center justify-center text-[#90CAF9] group-hover:bg-white group-hover:text-[var(--color-primary)] transition-all shadow-xs">
                <BookOpen className="w-6 h-6" />
              </div>
              <div>
                <p className="text-sm font-extrabold tracking-tight text-white leading-snug">
                  {t("brand.short")}
                </p>
                <p className="text-[11px] font-medium text-[#90CAF9]">
                  {t("brand.mode")}
                </p>
              </div>
            </Link>

            <div className="space-y-3 pt-2">
              <span className="inline-flex items-center gap-1.5 text-[11px] font-bold bg-white/10 border border-white/20 text-[#E3F2FD] px-3 py-1 rounded-full">
                <span>{t("brand.secondaryTagline")}</span>
              </span>

              <h1 className="text-2xl sm:text-3xl font-black leading-snug tracking-tight text-white">
                {t("brand.name")}
              </h1>

              <p className="text-xs sm:text-sm text-[#E3F2FD]/90 leading-relaxed">
                {t("brand.tagline")}
              </p>
            </div>

            <div className="bg-white/10 backdrop-blur-xs border border-white/15 rounded-2xl p-4 space-y-2.5">
              <p className="text-xs text-[#E3F2FD] leading-relaxed">
                {t("brand.pledge")}
              </p>
              <div className="flex flex-wrap gap-1.5 pt-1">
                {siteConfig.identity.languages.map((langLabel) => (
                  <span
                    key={langLabel}
                    className="text-[10px] font-bold bg-white/15 text-white px-2.5 py-0.5 rounded-full border border-white/15"
                  >
                    {langLabel}
                  </span>
                ))}
              </div>
            </div>
          </div>

          <div className="mt-8 pt-5 border-t border-white/15 flex items-center gap-2.5 text-[11px] text-[#E3F2FD]/85 relative z-10">
            <ShieldCheck className="w-4 h-4 text-[#90CAF9] shrink-0" />
            <span>{t("auth.portalSecurityFooter")}</span>
          </div>
        </aside>

        {/* Right Form Panel */}
        <div className="lg:col-span-7 p-6 sm:p-10 lg:p-11 flex flex-col justify-center bg-white dark:bg-[#0F1F3D]">
          <div className="max-w-md w-full mx-auto space-y-5">
            {viewMode === "login" ? (
              <>
                {/* Login Header */}
                <div className="space-y-2">
                  <div className="inline-flex items-center gap-2 section-pill">
                    <LogIn className="w-3.5 h-3.5" />
                    <span>{t("auth.portalSignInBadge")}</span>
                  </div>

                  <h2 className="text-2xl sm:text-3xl font-black text-[var(--color-primary)] dark:text-white tracking-tight">
                    {t("auth.loginTitle")}
                  </h2>

                  <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                    {callbackUrl
                      ? t("auth.loginCallbackSubtitle")
                      : t("auth.loginSubtitle")}
                  </p>
                </div>

                {/* Google OAuth Button */}
                <button
                  type="button"
                  onClick={handleGoogleSignIn}
                  disabled={isGoogleLoading || isSubmitting}
                  className="w-full inline-flex items-center justify-center gap-3 py-3 px-4 rounded-xl border-2 border-[var(--color-secondary)]/80 dark:border-[#244785] bg-white dark:bg-[#13264A] hover:bg-[var(--color-surface)]/50 dark:hover:bg-[#162C54] hover:border-[var(--color-accent)] text-[#072B66] dark:text-white text-xs sm:text-sm font-extrabold shadow-2xs transition-all cursor-pointer disabled:opacity-60"
                >
                  {isGoogleLoading ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin text-[var(--color-accent)]" />
                      <span>{t("auth.connectingGoogle")}</span>
                    </>
                  ) : (
                    <>
                      <FcGoogle className="w-5 h-5 shrink-0" />
                      <span>{t("auth.signInGoogle")}</span>
                    </>
                  )}
                </button>

                {/* Divider */}
                <div className="relative flex items-center py-0.5">
                  <div className="flex-grow border-t border-[var(--color-secondary)]/50 dark:border-[#1E3A6D]" />
                  <span className="shrink-0 mx-3 text-[11px] font-bold text-slate-500 dark:text-slate-400">
                    {t("auth.orEmailPassword")}
                  </span>
                  <div className="flex-grow border-t border-[var(--color-secondary)]/50 dark:border-[#1E3A6D]" />
                </div>

                {/* Inline Success Alert */}
                {successMessage && (
                  <div
                    role="status"
                    className="flex items-start gap-2.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 px-3.5 py-3 text-xs font-semibold text-emerald-700 dark:text-emerald-300"
                  >
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                    <span>{successMessage}</span>
                  </div>
                )}

                {/* Inline Error Alert */}
                {errorMessage && (
                  <div
                    role="alert"
                    className="flex items-start gap-2.5 rounded-xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800 px-3.5 py-3 text-xs font-semibold text-rose-700 dark:text-rose-300"
                  >
                    <AlertCircle className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0 mt-0.5" />
                    <span>{errorMessage}</span>
                  </div>
                )}

                {/* Email & Password Form */}
                <form className="space-y-4" onSubmit={handlePasswordSubmit} noValidate>
                  <div>
                    <label
                      htmlFor="login-email"
                      className="form-label text-xs sm:text-sm mb-1.5"
                    >
                      {t("auth.emailLabel")}
                    </label>
                    <div className="relative">
                      <Mail className="w-4 h-4 text-[var(--color-accent)] absolute start-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        id="login-email"
                        name="email"
                        type="email"
                        dir="ltr"
                        autoComplete="email"
                        required
                        value={formData.email}
                        onChange={handleChange}
                        placeholder={t("placeholders.email")}
                        className={`form-input !ps-10 !pe-10 py-3 text-xs sm:text-sm bg-[var(--color-surface)]/30 dark:bg-[#13264A] transition-colors ${
                          emailStatus.state === "valid"
                            ? "!border-emerald-400 focus:!border-emerald-500"
                            : emailStatus.state === "invalid"
                              ? "!border-rose-400 focus:!border-rose-500"
                              : ""
                        }`}
                      />
                      <div className="absolute end-3.5 top-1/2 -translate-y-1/2 pointer-events-none">
                        {emailStatus.state === "checking" && (
                          <Loader2 className="w-4 h-4 text-[var(--color-accent)] animate-spin" />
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
                      <p className="mt-1.5 flex items-center gap-1.5 text-[11px] font-semibold text-[var(--color-primary)] dark:text-[#90CAF9]">
                        <Loader2 className="w-3.5 h-3.5 animate-spin shrink-0 text-[var(--color-accent)]" />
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
                            onClick={applyEmailSuggestion}
                            className="inline-flex items-center gap-1 text-[11px] font-bold text-[var(--color-primary)] dark:text-[#90CAF9] bg-[var(--color-surface)] dark:bg-[#13264A] hover:bg-[var(--color-secondary)]/40 px-2.5 py-0.5 rounded-full border border-[var(--color-secondary)] dark:border-[#244785] transition-colors cursor-pointer"
                          >
                            <Sparkles className="w-3 h-3 text-[var(--color-accent)]" />
                            <span>
                              {t("auth.fixSuggestion", { suggestion: emailStatus.suggestion })}
                            </span>
                          </button>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Password Input with Forgot Password Link */}
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-1.5">
                      <label
                        htmlFor="login-password"
                        className="form-label text-xs sm:text-sm mb-0"
                      >
                        {t("auth.passwordLabel")}
                      </label>
                      <button
                        type="button"
                        onClick={openForgotPasswordView}
                        className="text-xs font-bold text-[var(--color-accent)] dark:text-[#64B5F6] hover:text-[var(--color-primary)] dark:hover:text-[#90CAF9] hover:underline transition-colors cursor-pointer"
                      >
                        {t("auth.forgotPassword")}
                      </button>
                    </div>

                    <div className="relative">
                      <Lock className="w-4 h-4 text-[var(--color-accent)] absolute start-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        id="login-password"
                        name="password"
                        type={showPassword ? "text" : "password"}
                        autoComplete="current-password"
                        required
                        value={formData.password}
                        onChange={handleChange}
                        placeholder={t("placeholders.password")}
                        className="form-input !ps-10 !pe-11 py-3 text-xs sm:text-sm bg-[var(--color-surface)]/30 dark:bg-[#13264A]"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((prev) => !prev)}
                        aria-label={showPassword ? t("auth.hidePassword") : t("auth.showPassword")}
                        aria-pressed={showPassword}
                        className="absolute end-2.5 top-1/2 -translate-y-1/2 p-1.5 rounded-lg text-slate-500 dark:text-slate-400 hover:text-[var(--color-primary)] dark:hover:text-white hover:bg-[var(--color-surface)] dark:hover:bg-[#162C54] transition-colors cursor-pointer"
                      >
                        {showPassword ? (
                          <EyeOff className="w-4 h-4" />
                        ) : (
                          <Eye className="w-4 h-4" />
                        )}
                      </button>
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={
                      isSubmitting ||
                      emailStatus.state !== "valid" ||
                      !formData.password
                    }
                    className="btn-primary w-full py-3 text-xs sm:text-sm rounded-xl shadow-sm mt-2 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>{t("auth.signingIn")}</span>
                      </>
                    ) : (
                      <>
                        <LogIn className="w-4 h-4" />
                        <span>{t("auth.signIn")}</span>
                      </>
                    )}
                  </button>
                </form>
              </>
            ) : (
              /* PROFESSIONAL INLINE FORGOT PASSWORD FLOW */
              <div className="space-y-5">
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <div className="inline-flex items-center gap-2 section-pill">
                      <KeyRound className="w-3.5 h-3.5" />
                      <span>{t("auth.recoveryBadge")}</span>
                    </div>
                    <span className="text-[11px] font-extrabold text-[var(--color-primary)] dark:text-[#90CAF9] bg-[var(--color-surface)] dark:bg-[#13264A] border border-[var(--color-secondary)]/70 dark:border-[#244785] px-2.5 py-0.5 rounded-full">
                      {t("auth.stepBadge", {
                        current: formatNumber(forgotStep),
                        total: formatNumber(2),
                      })}
                    </span>
                  </div>

                  <h2 className="text-2xl sm:text-3xl font-black text-[var(--color-primary)] dark:text-white tracking-tight">
                    {forgotStep === 1
                      ? t("auth.forgotTitleStep1")
                      : t("auth.forgotTitleStep2")}
                  </h2>

                  <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                    {forgotStep === 1
                      ? t("auth.forgotDescStep1")
                      : t("auth.forgotDescStep2")}
                  </p>
                </div>

                {/* Inline Success Alert */}
                {successMessage && (
                  <div
                    role="status"
                    className="flex items-start gap-2.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 px-3.5 py-3 text-xs font-semibold text-emerald-700 dark:text-emerald-300"
                  >
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                    <span>{successMessage}</span>
                  </div>
                )}

                {/* Inline Error Alert */}
                {errorMessage && (
                  <div
                    role="alert"
                    className="flex items-start gap-2.5 rounded-xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800 px-3.5 py-3 text-xs font-semibold text-rose-700 dark:text-rose-300"
                  >
                    <AlertCircle className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0 mt-0.5" />
                    <span>{errorMessage}</span>
                  </div>
                )}

                {forgotStep === 1 ? (
                  <form className="space-y-4" onSubmit={handleRequestResetOtp} noValidate>
                    <div>
                      <label
                        htmlFor="forgot-email"
                        className="form-label text-xs sm:text-sm mb-1.5"
                      >
                        {t("auth.registeredEmailLabel")}
                      </label>
                      <div className="relative">
                        <Mail className="w-4 h-4 text-[var(--color-accent)] absolute start-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                        <input
                          id="forgot-email"
                          type="email"
                          dir="ltr"
                          autoComplete="email"
                          required
                          autoFocus
                          value={forgotEmail}
                          onChange={(e) => {
                            if (errorMessage) setErrorMessage("");
                            if (successMessage) setSuccessMessage("");
                            setForgotEmail(e.target.value);
                          }}
                          placeholder={t("placeholders.email")}
                          className={`form-input !ps-10 !pe-10 py-3 text-xs sm:text-sm bg-[var(--color-surface)]/30 dark:bg-[#13264A] transition-colors ${
                            emailStatus.state === "valid"
                              ? "!border-emerald-400 focus:!border-emerald-500"
                              : emailStatus.state === "invalid"
                                ? "!border-rose-400 focus:!border-rose-500"
                                : ""
                          }`}
                        />
                        <div className="absolute end-3.5 top-1/2 -translate-y-1/2 pointer-events-none">
                          {emailStatus.state === "checking" && (
                            <Loader2 className="w-4 h-4 text-[var(--color-accent)] animate-spin" />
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
                        <p className="mt-1.5 flex items-center gap-1.5 text-[11px] font-semibold text-[var(--color-primary)] dark:text-[#90CAF9]">
                          <Loader2 className="w-3.5 h-3.5 animate-spin shrink-0 text-[var(--color-accent)]" />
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
                              onClick={applyEmailSuggestion}
                              className="inline-flex items-center gap-1 text-[11px] font-bold text-[var(--color-primary)] dark:text-[#90CAF9] bg-[var(--color-surface)] dark:bg-[#13264A] hover:bg-[var(--color-secondary)]/40 px-2.5 py-0.5 rounded-full border border-[var(--color-secondary)] dark:border-[#244785] transition-colors cursor-pointer"
                            >
                              <Sparkles className="w-3 h-3 text-[var(--color-accent)]" />
                              <span>
                                {t("auth.fixSuggestion", { suggestion: emailStatus.suggestion })}
                              </span>
                            </button>
                          )}
                        </div>
                      )}
                    </div>

                    <button
                      type="submit"
                      disabled={isResetLoading || emailStatus.state !== "valid"}
                      className="btn-primary w-full py-3 text-xs sm:text-sm rounded-xl shadow-sm disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {isResetLoading ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin" />
                          <span>{t("auth.sendingResetCode")}</span>
                        </>
                      ) : (
                        <>
                          <KeyRound className="w-4 h-4" />
                          <span>{t("auth.sendResetCodeBtn")}</span>
                        </>
                      )}
                    </button>
                  </form>
                ) : (
                  <form className="space-y-4" onSubmit={handleCompletePasswordReset} noValidate>
                    {/* 6-Digit Reset OTP Box */}
                    <div className="p-4 rounded-2xl bg-[#F4F9FF] dark:bg-[#13264A] border border-[var(--color-secondary)]/80 dark:border-[#244785] space-y-3">
                      <div className="flex items-center justify-between gap-2">
                        <label
                          htmlFor="reset-otp"
                          className="text-xs font-extrabold text-[var(--color-primary)] dark:text-[#90CAF9]"
                        >
                          {t("auth.resetOtpLabel")}
                        </label>
                        <button
                          type="button"
                          disabled={resendSeconds > 0 || isResetLoading}
                          onClick={() => handleRequestResetOtp()}
                          className="inline-flex items-center gap-1 text-[11px] font-bold text-[var(--color-primary)] dark:text-[#64B5F6] hover:text-[var(--color-accent)] disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                        >
                          <RefreshCw
                            className={`w-3 h-3 ${isResetLoading ? "animate-spin" : ""}`}
                          />
                          <span>
                            {resendSeconds > 0
                              ? t("auth.resendCountdown", {
                                  seconds: formatNumber(resendSeconds),
                                })
                              : t("auth.resendOtp")}
                          </span>
                        </button>
                      </div>

                      <input
                        id="reset-otp"
                        type="text"
                        dir="ltr"
                        inputMode="numeric"
                        autoComplete="one-time-code"
                        maxLength={6}
                        required
                        autoFocus
                        value={resetOtp}
                        onChange={(e) => {
                          if (errorMessage) setErrorMessage("");
                          setResetOtp(e.target.value.replace(/\D/g, "").slice(0, 6));
                        }}
                        placeholder="000000"
                        className="w-full text-center tracking-[0.6em] text-xl font-black py-3 px-4 rounded-xl border-2 border-[var(--color-secondary)] dark:border-[#244785] bg-white dark:bg-[#0B1730] text-[#072B66] dark:text-white focus:outline-none focus:border-[var(--color-accent)] font-ubuntu-sans"
                      />

                      <div className="flex items-center justify-between text-[11px] text-slate-600 dark:text-slate-300">
                        <span className="truncate font-ubuntu-sans" dir="ltr">
                          {forgotEmail}
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            setForgotStep(1);
                            setErrorMessage("");
                            setSuccessMessage("");
                          }}
                          className="shrink-0 font-bold text-[var(--color-accent)] dark:text-[#64B5F6] hover:underline cursor-pointer ms-2"
                        >
                          {t("auth.changeEmail")}
                        </button>
                      </div>
                    </div>

                    {/* New Password */}
                    <div>
                      <label
                        htmlFor="new-password"
                        className="form-label text-xs sm:text-sm mb-1.5"
                      >
                        {t("auth.newPasswordMinLabel")}
                      </label>
                      <div className="relative">
                        <Lock className="w-4 h-4 text-[var(--color-accent)] absolute start-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                        <input
                          id="new-password"
                          type={showNewPassword ? "text" : "password"}
                          autoComplete="new-password"
                          required
                          value={newPassword}
                          onChange={(e) => {
                            if (errorMessage) setErrorMessage("");
                            setNewPassword(e.target.value);
                          }}
                          placeholder={t("auth.newPasswordPlaceholder")}
                          className="form-input !ps-10 !pe-11 py-3 text-xs sm:text-sm bg-[var(--color-surface)]/30 dark:bg-[#13264A]"
                        />
                        <button
                          type="button"
                          onClick={() => setShowNewPassword((prev) => !prev)}
                          aria-label={
                            showNewPassword ? t("auth.hidePassword") : t("auth.showPassword")
                          }
                          className="absolute end-2.5 top-1/2 -translate-y-1/2 p-1.5 rounded-lg text-slate-500 dark:text-slate-400 hover:text-[var(--color-primary)] dark:hover:text-white hover:bg-[var(--color-surface)] dark:hover:bg-[#162C54] transition-colors cursor-pointer"
                        >
                          {showNewPassword ? (
                            <EyeOff className="w-4 h-4" />
                          ) : (
                            <Eye className="w-4 h-4" />
                          )}
                        </button>
                      </div>
                    </div>

                    {/* Confirm New Password */}
                    <div>
                      <label
                        htmlFor="confirm-new-password"
                        className="form-label text-xs sm:text-sm mb-1.5"
                      >
                        {t("auth.confirmNewPasswordLabel")}
                      </label>
                      <div className="relative">
                        <ShieldCheck className="w-4 h-4 text-[var(--color-accent)] absolute start-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                        <input
                          id="confirm-new-password"
                          type={showNewPassword ? "text" : "password"}
                          autoComplete="new-password"
                          required
                          value={confirmNewPassword}
                          onChange={(e) => {
                            if (errorMessage) setErrorMessage("");
                            setConfirmNewPassword(e.target.value);
                          }}
                          placeholder={t("auth.confirmNewPasswordPlaceholder")}
                          className="form-input !ps-10 !pe-3.5 py-3 text-xs sm:text-sm bg-[var(--color-surface)]/30 dark:bg-[#13264A]"
                        />
                      </div>
                    </div>

                    <button
                      type="submit"
                      disabled={
                        isResetLoading ||
                        resetOtp.length !== 6 ||
                        newPassword.length < 6 ||
                        newPassword !== confirmNewPassword
                      }
                      className="btn-primary w-full py-3 text-xs sm:text-sm rounded-xl shadow-sm disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {isResetLoading ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin" />
                          <span>{t("auth.updatingPassword")}</span>
                        </>
                      ) : (
                        <>
                          <ShieldCheck className="w-4 h-4" />
                          <span>{t("auth.setNewPasswordBtn")}</span>
                        </>
                      )}
                    </button>
                  </form>
                )}

                {/* Back to Login Button */}
                <button
                  type="button"
                  onClick={() => returnToLoginView()}
                  className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl border border-[var(--color-secondary)] dark:border-[#244785] bg-[var(--color-surface)]/50 dark:bg-[#13264A] hover:bg-[var(--color-surface)] dark:hover:bg-[#162C54] text-xs sm:text-sm font-bold text-[var(--color-primary)] dark:text-[#90CAF9] transition-colors cursor-pointer"
                >
                  <ArrowLeft className="w-4 h-4 rtl:rotate-180" />
                  <span>{t("auth.backToLogin")}</span>
                </button>
              </div>
            )}

            {/* Footer Links */}
            <div className="pt-4 border-t border-[var(--color-secondary)]/40 dark:border-[#1E3A6D] space-y-2.5 text-center">
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300">
                {t("auth.noAccount")}{" "}
                <Link
                  href="/register"
                  className="font-bold text-[var(--color-accent)] dark:text-[#64B5F6] hover:text-[var(--color-primary)] dark:hover:text-[#90CAF9] hover:underline transition-colors"
                >
                  {t("auth.createNewAccount")}
                </Link>
              </p>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                {t("auth.loginSupportPrefix")}{" "}
                <a
                  href={`mailto:${siteConfig.contact.email}`}
                  dir="ltr"
                  className="font-semibold text-[var(--color-primary)] dark:text-[#90CAF9] hover:underline"
                >
                  {siteConfig.contact.email}
                </a>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
