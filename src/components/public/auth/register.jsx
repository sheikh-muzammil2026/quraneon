"use client";

import { useState, useEffect, useMemo, useRef } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "react-toastify";
import { resolveApiMessage } from "@/lib/toast-utils";
import { FcGoogle } from "react-icons/fc";
import {
  BookOpen,
  User,
  Mail,
  Lock,
  GraduationCap,
  CheckCircle,
  CheckCircle2,
  AlertCircle,
  Camera,
  X,
  Loader2,
  Sparkles,
  KeyRound,
  ShieldCheck,
  RefreshCw,
  ArrowLeft,
} from "lucide-react";
import { registerUser, initStore } from "@/lib/store";
import { authClient } from "@/lib/auth-client";
import { validateEmailSyntax } from "@/lib/email-validation";
import { buildApiUrl } from "@/lib/api-client";
import { useLanguage } from "@/context/LanguageContext";
import ThemeLangControls from "@/components/shared/ThemeLangControls";

export default function RegisterComponent() {
  const router = useRouter();
  const { t, formatNumber } = useLanguage();
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
    role: "student",
  });

  const [step, setStep] = useState(1); // 1: details, 2: 6-digit OTP verification
  const [otpCode, setOtpCode] = useState("");
  const [sendingOtp, setSendingOtp] = useState(false);
  const [resendSeconds, setResendSeconds] = useState(0);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);
  const [loading, setLoading] = useState(false);
  const [avatarPreview, setAvatarPreview] = useState(null);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [avatarUrl, setAvatarUrl] = useState("");

  // Async MX verification result keyed by normalized email (avoids sync setState in useEffect)
  const [mxResult, setMxResult] = useState(null);
  const verifyAbortRef = useRef(null);

  const emailSyntax = useMemo(
    () => validateEmailSyntax(formData.email),
    [formData.email]
  );

  const emailStatus = useMemo(() => {
    if (emailSyntax.isEmpty) {
      return { state: "idle", message: "", suggestion: null, normalized: "" };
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
    if (resendSeconds <= 0) return;
    const interval = setInterval(() => {
      setResendSeconds((prev) => (prev > 1 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(interval);
  }, [resendSeconds]);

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
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleRoleSelect = (role) => {
    setFormData({ ...formData, role });
  };

  const handleGoogleContinue = async () => {
    setIsGoogleLoading(true);
    try {
      const result = await authClient.signIn.social({
        provider: "google",
        callbackURL: `/auth/callback?role=${encodeURIComponent(formData.role || "student")}`,
      });
      if (result?.error) {
        toast.error(resolveApiMessage(result.error.message, t("auth.errGoogleRegister"), t));
        setIsGoogleLoading(false);
      }
    } catch (err) {
      console.error("Google register error:", err);
      toast.error(t("auth.errGoogleRegister"));
      setIsGoogleLoading(false);
    }
  };

  const handleAvatarFileSelect = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const allowedTypes = ["image/jpeg", "image/png", "image/webp", "image/jpg"];
    if (!allowedTypes.includes(file.type)) {
      toast.error(t("auth.errAvatarType"));
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      toast.error(t("auth.errAvatarSize"));
      return;
    }

    const previewUrl = URL.createObjectURL(file);
    setAvatarPreview(previewUrl);
    setUploadingAvatar(true);

    try {
      const fileData = await new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(typeof reader.result === "string" ? reader.result : "");
        reader.onerror = () => reject(new Error(t("auth.errAvatarRead")));
        reader.readAsDataURL(file);
      });

      const res = await fetch(buildApiUrl("/api/users/upload-avatar"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fileData,
          fileName: file.name,
          fileSize: file.size,
        }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.success) {
        throw new Error(data.message || t("auth.errAvatarUpload"));
      }

      setAvatarUrl(data.url);
      toast.success(t("auth.avatarUploadSuccess"));
    } catch (err) {
      console.error("Avatar upload error:", err);
      toast.error(resolveApiMessage(err.message, t("auth.errAvatarUpload"), t));
      setAvatarPreview(null);
      setAvatarUrl("");
    } finally {
      setUploadingAvatar(false);
    }
  };

  const handleRemoveAvatar = () => {
    setAvatarPreview(null);
    setAvatarUrl("");
    const fileInput = document.getElementById("avatar-upload");
    if (fileInput) fileInput.value = "";
  };

  const handleSendRegistrationOtp = async (e) => {
    if (e) e.preventDefault();

    if (!formData.name.trim() || !formData.email.trim() || !formData.password) {
      toast.error(t("toasts.requiredFields"));
      return;
    }

    if (emailStatus.state !== "valid") {
      toast.error(emailStatus.message || t("auth.errValidEmailRequired"));
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      toast.error(t("auth.errPassMismatch"));
      return;
    }

    if (formData.password.length < 6) {
      toast.error(t("auth.errPassMinLen"));
      return;
    }

    if (uploadingAvatar) {
      toast.warning(t("auth.errWaitAvatar"));
      return;
    }

    setSendingOtp(true);
    try {
      const res = await fetch(buildApiUrl("/api/auth/send-register-otp"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: formData.name.trim(),
          email: emailStatus.normalized || formData.email.trim().toLowerCase(),
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.success) {
        if (data.retryAfterSeconds) setResendSeconds(data.retryAfterSeconds);
        toast.error(resolveApiMessage(data.message, t("auth.errRegisterOtpSend"), t));
        return;
      }

      setStep(2);
      setOtpCode("");
      setResendSeconds(60);
      toast.success(t("auth.registerOtpSentToast"));
    } catch {
      toast.error(t("toasts.networkError"));
    } finally {
      setSendingOtp(false);
    }
  };

  const handleCompleteRegistration = async (e) => {
    e.preventDefault();
    const cleanOtp = otpCode.replace(/\D/g, "").slice(0, 6);
    if (cleanOtp.length !== 6) {
      toast.error(t("auth.errRegisterOtpLen"));
      return;
    }

    setLoading(true);
    initStore();

    const res = await registerUser({
      name: formData.name.trim(),
      email: emailStatus.normalized || formData.email.trim().toLowerCase(),
      password: formData.password,
      role: formData.role,
      image: avatarUrl || null,
      otpCode: cleanOtp,
    });

    setLoading(false);

    if (res.success) {
      toast.success(t("auth.registerSuccessToast"));
      router.push("/login");
    } else {
      toast.error(resolveApiMessage(res.message, t("auth.registerFailedToast"), t));
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-[#E3F2FD] dark:bg-[#081226] px-4 py-10">
      {/* Top Bar: Return Home + Theme/Lang Controls */}
      <div className="w-full max-w-md mb-4 flex items-center justify-between gap-2">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0D47A1] dark:text-[#90CAF9] hover:text-[#2196F3] bg-white/90 dark:bg-[#0F1F3D] px-3 py-1.5 rounded-full border border-[#90CAF9]/70 dark:border-[#1E3A6D] shadow-2xs transition"
        >
          <ArrowLeft className="w-3.5 h-3.5 rtl:rotate-180" />
          <span>{t("common.returnHome")}</span>
        </Link>
        <ThemeLangControls compact />
      </div>

      <div className="max-w-md w-full space-y-5 bg-white dark:bg-[#0F1F3D] p-7 sm:p-8 rounded-3xl shadow-soft border border-[#90CAF9]/70 dark:border-[#1E3A6D]">
        {/* Header */}
        <div className="text-center space-y-2">
          <Link href="/" className="inline-block">
            <div className="mx-auto w-12 h-12 rounded-full bg-[#E3F2FD] dark:bg-[#13264A] text-[#2196F3] dark:text-[#64B5F6] border border-[#90CAF9] dark:border-[#244785] flex items-center justify-center shadow-xs hover:bg-[#0D47A1] hover:text-white transition">
              <BookOpen className="w-6 h-6" />
            </div>
          </Link>
          <h2 className="text-2xl font-black text-[#072B66] dark:text-white">
            {t("auth.registerTitle")}
          </h2>
          <p className="text-xs text-slate-600 dark:text-slate-300">
            {t("auth.registerSubtitle")}
          </p>
        </div>

        {/* Role Toggle Switcher */}
        <div className="grid grid-cols-2 gap-3 p-1 bg-[#E3F2FD]/60 dark:bg-[#13264A] border border-[#90CAF9]/60 dark:border-[#1E3A6D] rounded-xl">
          <button
            type="button"
            disabled={step === 2}
            onClick={() => handleRoleSelect("student")}
            className={`flex items-center justify-center gap-2 py-2 rounded-lg text-xs font-bold transition duration-150 cursor-pointer disabled:opacity-60 ${
              formData.role === "student"
                ? "bg-white dark:bg-[#0D47A1] text-[#0D47A1] dark:text-white shadow-xs border border-[#90CAF9] dark:border-[#2196F3]"
                : "text-slate-600 dark:text-slate-300 hover:text-[#0D47A1] dark:hover:text-white"
            }`}
          >
            <GraduationCap className="w-4 h-4" />
            <span>{t("auth.iamStudent")}</span>
          </button>
          <button
            type="button"
            disabled={step === 2}
            onClick={() => handleRoleSelect("teacher")}
            className={`flex items-center justify-center gap-2 py-2 rounded-lg text-xs font-bold transition duration-150 cursor-pointer disabled:opacity-60 ${
              formData.role === "teacher"
                ? "bg-white dark:bg-[#0D47A1] text-[#0D47A1] dark:text-white shadow-xs border border-[#90CAF9] dark:border-[#2196F3]"
                : "text-slate-600 dark:text-slate-300 hover:text-[#0D47A1] dark:hover:text-white"
            }`}
          >
            <User className="w-4 h-4" />
            <span>{t("auth.iamTeacher")}</span>
          </button>
        </div>

        {step === 1 && (
          <>
            {/* Google OAuth Sign-Up */}
            <button
              type="button"
              onClick={handleGoogleContinue}
              disabled={isGoogleLoading || sendingOtp}
              className="w-full inline-flex items-center justify-center gap-3 py-2.5 px-4 rounded-xl border-2 border-[#90CAF9]/80 dark:border-[#244785] bg-white dark:bg-[#13264A] hover:bg-[#E3F2FD]/50 dark:hover:bg-[#162C54] hover:border-[#2196F3] text-[#072B66] dark:text-white text-xs sm:text-sm font-extrabold shadow-2xs transition-all cursor-pointer disabled:opacity-60"
            >
              {isGoogleLoading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin text-[#2196F3]" />
                  <span>{t("auth.connectingGoogle")}</span>
                </>
              ) : (
                <>
                  <FcGoogle className="w-5 h-5 shrink-0" />
                  <span>{t("auth.continueGoogle")}</span>
                </>
              )}
            </button>

            <div className="relative flex items-center">
              <div className="flex-grow border-t border-[#90CAF9]/50 dark:border-[#1E3A6D]" />
              <span className="shrink-0 mx-3 text-[11px] font-bold text-slate-500 dark:text-slate-400">
                {t("auth.orEmailOtp")}
              </span>
              <div className="flex-grow border-t border-[#90CAF9]/50 dark:border-[#1E3A6D]" />
            </div>
          </>
        )}

        {/* Step 1: Account Details Form */}
        {step === 1 ? (
          <form className="space-y-4" onSubmit={handleSendRegistrationOtp}>
            {/* Profile Photo Upload (Optional) */}
            <div className="flex items-center gap-4 p-3 rounded-xl border border-dashed border-[#90CAF9] dark:border-[#244785] bg-[#F8FAFC] dark:bg-[#13264A]">
              <div className="relative shrink-0">
                {avatarPreview ? (
                  <div className="relative">
                    <img
                      src={avatarPreview}
                      alt={t("auth.profilePhotoTitle")}
                      className="w-16 h-16 rounded-full object-cover border-2 border-[#2196F3] shadow-xs"
                    />
                    {uploadingAvatar ? (
                      <div className="absolute inset-0 bg-black/40 rounded-full flex items-center justify-center">
                        <Loader2 className="w-5 h-5 text-white animate-spin" />
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={handleRemoveAvatar}
                        className="absolute -top-1 -end-1 bg-red-600 hover:bg-red-700 text-white rounded-full p-1 shadow-sm transition cursor-pointer"
                        title={t("auth.removePhotoTitle")}
                      >
                        <X className="w-3 h-3" />
                      </button>
                    )}
                  </div>
                ) : (
                  <label
                    htmlFor="avatar-upload"
                    className="w-16 h-16 rounded-full bg-[#E3F2FD] dark:bg-[#0B1730] border-2 border-dashed border-[#90CAF9] dark:border-[#244785] flex flex-col items-center justify-center text-[#2196F3] hover:bg-[#90CAF9]/20 hover:border-[#2196F3] transition cursor-pointer"
                    title={t("auth.uploadPhotoTitle")}
                  >
                    <Camera className="w-5 h-5 text-[#2196F3]" />
                  </label>
                )}
                <input
                  id="avatar-upload"
                  type="file"
                  accept="image/png, image/jpeg, image/jpg, image/webp"
                  onChange={handleAvatarFileSelect}
                  className="hidden"
                  disabled={uploadingAvatar}
                />
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-[#0D47A1] dark:text-[#90CAF9]">
                    {t("auth.profilePhotoTitle")}
                  </span>
                  <span className="text-[10px] text-slate-500 dark:text-slate-400 font-medium">
                    {t("common.optional")}
                  </span>
                </div>
                <p className="text-[10px] text-slate-500 dark:text-slate-400 mt-0.5 leading-snug">
                  {uploadingAvatar
                    ? t("auth.profilePhotoUploading")
                    : avatarUrl
                      ? t("auth.profilePhotoUploaded")
                      : t("auth.profilePhotoHint")}
                </p>
                {!avatarPreview && (
                  <label
                    htmlFor="avatar-upload"
                    className="inline-block mt-1 text-[11px] font-bold text-[#2196F3] dark:text-[#64B5F6] hover:underline cursor-pointer"
                  >
                    {t("auth.choosePhotoBtn")}
                  </label>
                )}
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#0D47A1] dark:text-[#90CAF9] mb-1">
                {t("auth.fullNameLabel")} *
              </label>
              <div className="relative">
                <input
                  name="name"
                  type="text"
                  required
                  value={formData.name}
                  onChange={handleChange}
                  placeholder={t("placeholders.fullName")}
                  className="w-full ps-9 pe-3 py-2.5 border border-[#90CAF9]/70 dark:border-[#244785] rounded-xl bg-[#E3F2FD]/25 dark:bg-[#13264A] text-xs text-slate-800 dark:text-white focus:outline-hidden focus:border-[#2196F3] focus:ring-1 focus:ring-[#90CAF9]"
                />
                <User className="w-4 h-4 text-[#2196F3] absolute start-3 top-2.5" />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#0D47A1] dark:text-[#90CAF9] mb-1">
                {t("auth.emailLabel")} *
              </label>
              <div className="relative">
                <input
                  name="email"
                  type="email"
                  dir="ltr"
                  required
                  value={formData.email}
                  onChange={handleChange}
                  placeholder={t("placeholders.email")}
                  className={`w-full ps-9 pe-9 py-2.5 border rounded-xl bg-[#E3F2FD]/25 dark:bg-[#13264A] text-xs text-slate-800 dark:text-white focus:outline-hidden transition-colors ${
                    emailStatus.state === "valid"
                      ? "border-emerald-400 focus:border-emerald-500"
                      : emailStatus.state === "invalid"
                        ? "border-rose-400 focus:border-rose-500"
                        : "border-[#90CAF9]/70 dark:border-[#244785] focus:border-[#2196F3]"
                  }`}
                />
                <Mail className="w-4 h-4 text-[#2196F3] absolute start-3 top-2.5" />
                <div className="absolute end-3 top-2.5 pointer-events-none">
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
                        setFormData((prev) => ({
                          ...prev,
                          email: emailStatus.suggestion,
                        }))
                      }
                      className="inline-flex items-center gap-1 text-[11px] font-bold text-[#0D47A1] dark:text-[#90CAF9] bg-[#E3F2FD] dark:bg-[#13264A] hover:bg-[#90CAF9]/40 px-2.5 py-0.5 rounded-full border border-[#90CAF9] dark:border-[#244785] transition-colors cursor-pointer"
                    >
                      <Sparkles className="w-3 h-3 text-[#2196F3]" />
                      <span>
                        {t("auth.fixSuggestion", { suggestion: emailStatus.suggestion })}
                      </span>
                    </button>
                  )}
                </div>
              )}
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#0D47A1] dark:text-[#90CAF9] mb-1">
                {t("auth.passwordMinLabel")} *
              </label>
              <div className="relative">
                <input
                  name="password"
                  type="password"
                  required
                  value={formData.password}
                  onChange={handleChange}
                  placeholder="••••••••"
                  className="w-full ps-9 pe-3 py-2.5 border border-[#90CAF9]/70 dark:border-[#244785] rounded-xl bg-[#E3F2FD]/25 dark:bg-[#13264A] text-xs text-slate-800 dark:text-white focus:outline-hidden focus:border-[#2196F3] focus:ring-1 focus:ring-[#90CAF9]"
                />
                <Lock className="w-4 h-4 text-[#2196F3] absolute start-3 top-2.5" />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#0D47A1] dark:text-[#90CAF9] mb-1">
                {t("auth.confirmPasswordLabel")} *
              </label>
              <div className="relative">
                <input
                  name="confirmPassword"
                  type="password"
                  required
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  placeholder="••••••••"
                  className="w-full ps-9 pe-3 py-2.5 border border-[#90CAF9]/70 dark:border-[#244785] rounded-xl bg-[#E3F2FD]/25 dark:bg-[#13264A] text-xs text-slate-800 dark:text-white focus:outline-hidden focus:border-[#2196F3] focus:ring-1 focus:ring-[#90CAF9]"
                />
                <CheckCircle className="w-4 h-4 text-[#2196F3] absolute start-3 top-2.5" />
              </div>
            </div>

            <button
              type="submit"
              disabled={
                sendingOtp ||
                uploadingAvatar ||
                emailStatus.state !== "valid" ||
                !formData.name.trim() ||
                formData.password.length < 6 ||
                formData.password !== formData.confirmPassword
              }
              className="w-full inline-flex items-center justify-center gap-2 py-3 bg-gradient-to-r from-[#072B66] via-[#0D47A1] to-[#2196F3] hover:opacity-95 text-white text-xs sm:text-sm font-extrabold rounded-xl shadow-md transition duration-150 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {sendingOtp ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>{t("auth.sendingVerifyOtp")}</span>
                </>
              ) : (
                <>
                  <KeyRound className="w-4 h-4" />
                  <span>{t("auth.sendVerifyOtpBtn")}</span>
                </>
              )}
            </button>
          </form>
        ) : (
          /* Step 2: 6-Digit OTP Verification Before Final Account Creation */
          <form className="space-y-4" onSubmit={handleCompleteRegistration}>
            <div className="p-4 rounded-2xl bg-[#F4F9FF] dark:bg-[#13264A] border border-[#90CAF9]/80 dark:border-[#244785] space-y-3 text-center">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#E3F2FD] dark:bg-[#0B1730] text-[#0D47A1] dark:text-[#90CAF9] text-[11px] font-extrabold">
                <ShieldCheck className="w-3.5 h-3.5 text-[#2196F3]" />
                <span>{t("auth.otpStep2Badge")}</span>
              </div>
              <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                {t("auth.otpStep2Desc", {
                  email: emailStatus.normalized || formData.email,
                })}
              </p>

              <input
                type="text"
                dir="ltr"
                inputMode="numeric"
                autoComplete="one-time-code"
                maxLength={6}
                required
                value={otpCode}
                onChange={(e) =>
                  setOtpCode(e.target.value.replace(/\D/g, "").slice(0, 6))
                }
                placeholder="000000"
                className="w-full text-center tracking-[0.6em] text-2xl font-black py-3 px-4 rounded-xl border-2 border-[#90CAF9] dark:border-[#244785] bg-white dark:bg-[#0B1730] text-[#072B66] dark:text-white focus:outline-none focus:border-[#2196F3] font-ubuntu-sans"
              />

              <div className="flex items-center justify-between pt-1 text-[11px]">
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="inline-flex items-center gap-1 font-bold text-slate-600 dark:text-slate-300 hover:text-[#0D47A1] dark:hover:text-white cursor-pointer"
                >
                  <ArrowLeft className="w-3.5 h-3.5 rtl:rotate-180" />
                  <span>{t("auth.editInfoBtn")}</span>
                </button>
                <button
                  type="button"
                  disabled={resendSeconds > 0 || sendingOtp}
                  onClick={() => handleSendRegistrationOtp()}
                  className="inline-flex items-center gap-1 font-bold text-[#0D47A1] dark:text-[#64B5F6] hover:text-[#2196F3] disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                >
                  <RefreshCw className="w-3 h-3" />
                  <span>
                    {resendSeconds > 0
                      ? t("auth.resendCountdown", {
                          seconds: formatNumber(resendSeconds),
                        })
                      : t("auth.resendOtp")}
                  </span>
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading || otpCode.length !== 6}
              className="w-full inline-flex items-center justify-center gap-2 py-3 bg-gradient-to-r from-[#072B66] via-[#0D47A1] to-[#2196F3] hover:opacity-95 text-white text-xs sm:text-sm font-extrabold rounded-xl shadow-md transition duration-150 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>{t("auth.verifyingRegister")}</span>
                </>
              ) : (
                <>
                  <ShieldCheck className="w-4 h-4" />
                  <span>{t("auth.verifyAndCreateBtn")}</span>
                </>
              )}
            </button>
          </form>
        )}

        {/* Login CTA */}
        <div className="text-center pt-2 border-t border-[#90CAF9]/40 dark:border-[#1E3A6D]">
          <p className="text-xs text-slate-600 dark:text-slate-300">
            {t("auth.haveAccount")}{" "}
            <Link
              href="/login"
              className="font-bold text-[#2196F3] dark:text-[#64B5F6] hover:underline"
            >
              {t("auth.signIn")}
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
