"use client";

import { useState } from "react";
import { toast } from "react-toastify";
import { resolveApiMessage } from "@/lib/toast-utils";
import {
  User,
  Mail,
  Lock,
  Camera,
  CheckCircle2,
  Shield,
  KeyRound,
  Loader2,
  Phone,
  MapPin,
  Sparkles,
  Briefcase,
  X,
  Send,
  Eye,
  EyeOff,
  Landmark,
  Wallet,
  CreditCard,
  CalendarX2,
  CalendarCheck2,
  AlertCircle,
  Globe2,
  GraduationCap,
  Tag,
  Languages,
  BookOpen,
} from "lucide-react";
import { setCurrentUser } from "@/lib/store";
import { siteConfig } from "@/config/siteConfig";
import { buildApiUrl, buildClientAuthHeaders } from "@/lib/api-client";
import { triggerClientTagRevalidation } from "@/lib/client-cache";
import { useLanguage } from "@/context/LanguageContext";
import OnlineStatusDot from "@/components/shared/OnlineStatusDot";
import CountryFlag from "@/components/shared/CountryFlag";
import { COUNTRIES_LIST, resolveCountry } from "@/lib/countries";

export default function ProfileSettingsView({
  section = "general",
  sessionUser = null,
  initialProfile = null,
}) {
  const { lang, t, formatNumber, formatDate } = useLanguage();
  const seedUser = initialProfile || sessionUser || null;
  const [currentUserData, setCurrentUserData] = useState(seedUser);
  const loadingProfile = false;

  const activeTab = section;

  // 1. General Profile State
  const [formData, setFormData] = useState({
    name: seedUser?.name || "",
    phone: seedUser?.phone || "",
    bio: seedUser?.bio || "",
    designation: seedUser?.designation || "",
    bloodGroup: seedUser?.bloodGroup || "",
    country: seedUser?.country || seedUser?.nationality || "",
    address: seedUser?.address || "",
    gender: seedUser?.gender || "",
    guardianEmail: seedUser?.guardianEmail || "",
    guardianEmailRouting: seedUser?.guardianEmailRouting || "both",
  });
  const [savingProfile, setSavingProfile] = useState(false);

  // 1a. Teacher Academic & Public Card Self-Edit State
  const isTeacherRole =
    String(seedUser?.role || currentUserData?.role || "").toLowerCase() === "teacher";
  const [teacherCardForm, setTeacherCardForm] = useState(() => ({
    currentUniversity: seedUser?.currentUniversity || seedUser?.university || "",
    institutionAttended: seedUser?.institutionAttended || "",
    qualification: seedUser?.qualification || "",
    fieldOfStudy: seedUser?.fieldOfStudy || "",
    experience: seedUser?.experience || "",
    subjectsText: Array.isArray(seedUser?.subjects)
      ? seedUser.subjects.join(", ")
      : typeof seedUser?.subjects === "string"
        ? seedUser.subjects
        : "",
    languagesText: Array.isArray(seedUser?.languages)
      ? seedUser.languages.join(", ")
      : typeof seedUser?.languages === "string"
        ? seedUser.languages
        : "",
    bio: seedUser?.bio || "",
  }));
  const [savingTeacherCard, setSavingTeacherCard] = useState(false);

  // 1b. Payment Receiving Details State (Teacher / Admin / Super Admin)
  const isStaffPaymentRole = ["teacher", "admin", "super_admin"].includes(
    String(seedUser?.role || currentUserData?.role || "").toLowerCase()
  );
  const [paymentDetails, setPaymentDetails] = useState(() => ({
    bank: {
      bankName: seedUser?.paymentDetails?.bank?.bankName || "",
      branchName: seedUser?.paymentDetails?.bank?.branchName || "",
      accountHolderName: seedUser?.paymentDetails?.bank?.accountHolderName || "",
      accountNumber: seedUser?.paymentDetails?.bank?.accountNumber || "",
      routingNumber: seedUser?.paymentDetails?.bank?.routingNumber || "",
    },
    mfs: {
      bkash: seedUser?.paymentDetails?.mfs?.bkash || "",
      bkashType: seedUser?.paymentDetails?.mfs?.bkashType || "Personal",
      nagad: seedUser?.paymentDetails?.mfs?.nagad || "",
      rocket: seedUser?.paymentDetails?.mfs?.rocket || "",
    },
    otherGateway: seedUser?.paymentDetails?.otherGateway || "",
  }));
  const [savingPaymentDetails, setSavingPaymentDetails] = useState(false);

  // 2. Avatar Upload State
  const [avatarPreview, setAvatarPreview] = useState(seedUser?.image || null);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);

  // 3. Password Change State
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });
  const [showCurrentPass, setShowCurrentPass] = useState(false);
  const [showNewPass, setShowNewPass] = useState(false);
  const [showConfirmPass, setShowConfirmPass] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);

  // 4. Forgot Password Modal / Step State
  const [forgotModalOpen, setForgotModalOpen] = useState(false);
  const [forgotStep, setForgotStep] = useState(1); // 1: send otp, 2: verify otp & new pass
  const [forgotOtp, setForgotOtp] = useState("");
  const [forgotNewPass, setForgotNewPass] = useState("");
  const [forgotLoading, setForgotLoading] = useState(false);

  // 5. Email Change State (OTP Flow)
  const [emailForm, setEmailForm] = useState({
    newEmail: "",
    currentPassword: "",
  });
  const [emailStep, setEmailStep] = useState(1); // 1: request otp, 2: verify otp
  const [emailOtp, setEmailOtp] = useState("");
  const [sendingEmailOtp, setSendingEmailOtp] = useState(false);
  const [verifyingEmailOtp, setVerifyingEmailOtp] = useState(false);

  // Handler: Avatar Upload to Cloudinary & Update DB
  const handleAvatarSelect = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const allowed = ["image/jpeg", "image/png", "image/webp", "image/jpg"];
    if (!allowed.includes(file.type)) {
      toast.error(t("profile.errAvatarType"));
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error(t("profile.errAvatarSize"));
      return;
    }

    const localPreview = URL.createObjectURL(file);
    setAvatarPreview(localPreview);
    setUploadingAvatar(true);

    try {
      const fileData = await new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(typeof reader.result === "string" ? reader.result : "");
        reader.onerror = () => reject(new Error(t("profile.errAvatarRead")));
        reader.readAsDataURL(file);
      });

      const res = await fetch(buildApiUrl("/api/users/upload-avatar"), {
        method: "POST",
        headers: buildClientAuthHeaders(),
        body: JSON.stringify({
          fileData,
          fileName: file.name,
          fileSize: file.size,
        }),
      });
      const data = await res.json().catch(() => ({}));

      if (!res.ok || !data.success) {
        throw new Error(data.message || t("profile.errAvatarUpload"));
      }

      const imageUrl = data.url;

      const updateRes = await fetch(buildApiUrl("/api/users/profile"), {
        method: "PUT",
        headers: buildClientAuthHeaders(),
        body: JSON.stringify({
          email: currentUserData.email,
          image: imageUrl,
        }),
      });
      const updateData = await updateRes.json().catch(() => ({}));

      if (!updateRes.ok || !updateData.success) {
        throw new Error(updateData.message || t("profile.errAvatarSaveDb"));
      }

      setAvatarPreview(imageUrl);
      setCurrentUserData(updateData.user);
      setCurrentUser(updateData.user);
      if (isTeacherRole) triggerClientTagRevalidation(["faculty"]);
      toast.success(t("profile.avatarUpdatedToast"));
    } catch (err) {
      console.error("Avatar update error:", err);
      toast.error(resolveApiMessage(err.message, t("profile.errAvatarUpload"), t));
      setAvatarPreview(currentUserData?.image || null);
    } finally {
      setUploadingAvatar(false);
    }
  };

  // Handler: Save General Profile Details
  const handleSaveGeneral = async (e) => {
    e.preventDefault();
    if (!formData.name.trim()) {
      toast.error(t("profile.errNameRequired"));
      return;
    }

    setSavingProfile(true);
    try {
      const resolvedCountry = resolveCountry({
        country: formData.country.trim(),
        phone: formData.phone.trim(),
      });
      const res = await fetch(buildApiUrl("/api/users/profile"), {
        method: "PUT",
        headers: buildClientAuthHeaders(),
        body: JSON.stringify({
          email: currentUserData.email,
          name: formData.name.trim(),
          phone: formData.phone.trim(),
          bio: formData.bio.trim(),
          designation: formData.designation.trim(),
          bloodGroup: formData.bloodGroup.trim(),
          country: resolvedCountry?.name || formData.country.trim(),
          countryCode: resolvedCountry?.code || "",
          address: formData.address.trim(),
          gender: formData.gender,
          guardianEmail: formData.guardianEmail.trim().toLowerCase(),
          guardianEmailRouting: formData.guardianEmailRouting || "both",
        }),
      });

      const data = await res.json().catch(() => ({}));

      if (res.ok && data.success) {
        setCurrentUserData(data.user);
        setCurrentUser(data.user);
        if (isTeacherRole) triggerClientTagRevalidation(["faculty"]);
        toast.success(t("profile.profileUpdatedToast"));
      } else {
        toast.error(resolveApiMessage(data.message, t("profile.errProfileUpdate"), t));
      }
    } catch (err) {
      console.error("Save profile error:", err);
      toast.error(t("toasts.networkError"));
    } finally {
      setSavingProfile(false);
    }
  };

  // Handler: Save Teacher Academic & Public Card Profile (Authenticated Teacher Self-Edit)
  const handleSaveTeacherCard = async (e) => {
    e.preventDefault();
    setSavingTeacherCard(true);
    try {
      const subjects = Array.from(
        new Set(
          String(teacherCardForm.subjectsText || "")
            .split(/[,;\n]+/)
            .map((s) => s.trim())
            .filter(Boolean)
        )
      );
      const languages = Array.from(
        new Set(
          String(teacherCardForm.languagesText || "")
            .split(/[,;\n]+/)
            .map((s) => s.trim())
            .filter(Boolean)
        )
      );

      const res = await fetch(buildApiUrl("/api/teacher/profile"), {
        method: "PATCH",
        headers: buildClientAuthHeaders(),
        body: JSON.stringify({
          currentUniversity: teacherCardForm.currentUniversity.trim(),
          institutionAttended: teacherCardForm.institutionAttended.trim(),
          qualification: teacherCardForm.qualification.trim(),
          fieldOfStudy: teacherCardForm.fieldOfStudy.trim(),
          experience: teacherCardForm.experience.trim(),
          subjects,
          languages,
          bio: teacherCardForm.bio.trim(),
        }),
      });
      const data = await res.json().catch(() => ({}));

      if (res.ok && data.success) {
        triggerClientTagRevalidation(["faculty"]);
        setCurrentUserData((prev) => ({
          ...prev,
          ...(data.user || {}),
        }));
        setFormData((prev) => ({
          ...prev,
          bio: teacherCardForm.bio.trim(),
        }));
        if (data.user) {
          setCurrentUser({
            ...currentUserData,
            ...data.user,
          });
        }
        toast.success(t("profile.teacherCardSavedToast"));
      } else {
        toast.error(resolveApiMessage(data.message, t("profile.errProfileUpdate"), t));
      }
    } catch (err) {
      console.error("Save teacher card profile error:", err);
      toast.error(t("toasts.networkError"));
    } finally {
      setSavingTeacherCard(false);
    }
  };

  // Handler: Save Payment Receiving Details (Teacher / Admin / Super Admin)
  const handleSavePaymentDetails = async (e) => {
    e.preventDefault();
    if (!currentUserData?.email) {
      toast.error(t("profile.errUserEmailMissing"));
      return;
    }

    setSavingPaymentDetails(true);
    try {
      const res = await fetch(buildApiUrl("/api/users/profile"), {
        method: "PUT",
        headers: buildClientAuthHeaders(),
        body: JSON.stringify({
          email: currentUserData.email,
          paymentDetails,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.success) {
        setCurrentUserData((prev) => ({
          ...prev,
          ...(data.user || {}),
          paymentDetails: data.user?.paymentDetails || paymentDetails,
        }));
        toast.success(t("profile.paymentSavedToast"));
      } else {
        toast.error(resolveApiMessage(data.message, t("profile.errPaymentSave"), t));
      }
    } catch (err) {
      console.error("Save payment details error:", err);
      toast.error(t("toasts.networkError"));
    } finally {
      setSavingPaymentDetails(false);
    }
  };

  // Handler: Change Password
  const handleChangePassword = async (e) => {
    e.preventDefault();
    if (!passwordForm.currentPassword || !passwordForm.newPassword) {
      toast.error(t("profile.errCurrNewPassReq"));
      return;
    }
    if (passwordForm.newPassword.length < 6) {
      toast.error(t("profile.errPassMinLen"));
      return;
    }
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      toast.error(t("profile.errPassMismatch"));
      return;
    }

    setSavingPassword(true);
    try {
      const res = await fetch(buildApiUrl("/api/users/change-password"), {
        method: "POST",
        headers: buildClientAuthHeaders(),
        body: JSON.stringify({
          email: currentUserData.email,
          currentPassword: passwordForm.currentPassword,
          newPassword: passwordForm.newPassword,
        }),
      });

      const data = await res.json().catch(() => ({}));

      if (res.ok && data.success) {
        toast.success(t("profile.passwordChangedToast"));
        setPasswordForm({ currentPassword: "", newPassword: "", confirmPassword: "" });
      } else {
        toast.error(resolveApiMessage(data.message, t("profile.errPasswordChange"), t));
      }
    } catch (err) {
      console.error("Password update error:", err);
      toast.error(t("toasts.networkError"));
    } finally {
      setSavingPassword(false);
    }
  };

  // Handler: Step 1 Email Change - Request OTP
  const handleRequestEmailOtp = async (e) => {
    e.preventDefault();
    if (!emailForm.newEmail.trim() || !emailForm.currentPassword) {
      toast.error(t("profile.errNewEmailPassReq"));
      return;
    }

    setSendingEmailOtp(true);
    try {
      const res = await fetch(buildApiUrl("/api/users/request-email-change"), {
        method: "POST",
        headers: buildClientAuthHeaders(),
        body: JSON.stringify({
          currentEmail: currentUserData.email,
          newEmail: emailForm.newEmail.trim(),
          currentPassword: emailForm.currentPassword,
        }),
      });

      const data = await res.json().catch(() => ({}));

      if (res.ok && data.success) {
        toast.success(t("profile.emailOtpSentToast"));
        setEmailStep(2);
      } else {
        toast.error(resolveApiMessage(data.message, t("profile.errOtpSend"), t));
      }
    } catch (err) {
      console.error("Email OTP request error:", err);
      toast.error(t("toasts.networkError"));
    } finally {
      setSendingEmailOtp(false);
    }
  };

  // Handler: Step 2 Email Change - Verify OTP
  const handleVerifyEmailOtp = async (e) => {
    e.preventDefault();
    if (!emailOtp.trim() || emailOtp.trim().length !== 6) {
      toast.error(t("profile.errOtpSixDigits"));
      return;
    }

    setVerifyingEmailOtp(true);
    try {
      const res = await fetch(buildApiUrl("/api/users/verify-email-change"), {
        method: "POST",
        headers: buildClientAuthHeaders(),
        body: JSON.stringify({
          currentEmail: currentUserData.email,
          newEmail: emailForm.newEmail.trim(),
          otp: emailOtp.trim(),
        }),
      });

      const data = await res.json().catch(() => ({}));

      if (res.ok && data.success) {
        toast.success(t("profile.emailChangedToast"));
        setCurrentUserData(data.user);
        setCurrentUser(data.user);
        setEmailStep(1);
        setEmailForm({ newEmail: "", currentPassword: "" });
        setEmailOtp("");
      } else {
        toast.error(resolveApiMessage(data.message, t("profile.errVerifyFailed"), t));
      }
    } catch (err) {
      console.error("Email OTP verification error:", err);
      toast.error(t("toasts.networkError"));
    } finally {
      setVerifyingEmailOtp(false);
    }
  };

  // Handler: Forgot / Reset via Email Trigger
  const handleSendForgotOtp = async () => {
    setForgotLoading(true);
    try {
      const res = await fetch(buildApiUrl("/api/users/forgot-password"), {
        method: "POST",
        headers: buildClientAuthHeaders(),
        body: JSON.stringify({ email: currentUserData.email }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.success) {
        toast.success(t("profile.resetOtpSentToast"));
        setForgotStep(2);
      } else {
        toast.error(resolveApiMessage(data.message, t("profile.errOtpSend"), t));
      }
    } catch (err) {
      console.error("Forgot OTP error:", err);
      toast.error(t("toasts.networkError"));
    } finally {
      setForgotLoading(false);
    }
  };

  const handleResetPasswordWithOtp = async (e) => {
    e.preventDefault();
    if (!forgotOtp.trim() || forgotOtp.trim().length !== 6) {
      toast.error(t("profile.errOtpSixDigits"));
      return;
    }
    if (!forgotNewPass || forgotNewPass.length < 6) {
      toast.error(t("profile.errPassMinLen"));
      return;
    }

    setForgotLoading(true);
    try {
      const res = await fetch(buildApiUrl("/api/users/reset-password-otp"), {
        method: "POST",
        headers: buildClientAuthHeaders(),
        body: JSON.stringify({
          email: currentUserData.email,
          otp: forgotOtp.trim(),
          newPassword: forgotNewPass,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.success) {
        toast.success(t("profile.passwordResetToast"));
        setForgotModalOpen(false);
        setForgotStep(1);
        setForgotOtp("");
        setForgotNewPass("");
      } else {
        toast.error(resolveApiMessage(data.message, t("profile.errPasswordReset"), t));
      }
    } catch (err) {
      console.error("Reset pass with OTP error:", err);
      toast.error(t("toasts.networkError"));
    } finally {
      setForgotLoading(false);
    }
  };

  if (loadingProfile) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-3">
        <Loader2 className="w-8 h-8 text-[#0D47A1] dark:text-[#64B5F6] animate-spin" />
        <p className="text-xs text-slate-600 dark:text-slate-300 font-medium">
          {t("profile.loadingProfile")}
        </p>
      </div>
    );
  }

  const roleMeta = siteConfig.roleLabels?.[currentUserData?.role] || {
    bn: t("common.student"),
    en: "Student",
    ar: "طالب",
    badgeClass: "badge-success",
  };
  const roleLabel =
    lang === "ar"
      ? roleMeta.ar || roleMeta.en
      : lang === "bn"
        ? roleMeta.bn || roleMeta.en
        : roleMeta.en || roleMeta.bn;

  return (
    <div className="space-y-6 pb-12">
      {/* 1. Header Hero Card with Profile Picture */}
      <div className="bg-white dark:bg-[#0F1F3D] rounded-2xl border border-[#90CAF9]/60 dark:border-[#1E3A6D] shadow-soft p-6 sm:p-8 relative overflow-hidden">
        <div className="absolute top-0 end-0 w-64 h-64 bg-gradient-to-bl from-[#E3F2FD] dark:from-[#162C54] to-transparent rounded-es-full pointer-events-none opacity-60" />

        <div className="flex flex-col sm:flex-row items-center sm:items-start gap-6 relative z-10">
          {/* Avatar Manager */}
          <div className="relative group shrink-0">
            <div className="relative w-24 h-24 sm:w-28 sm:h-28 rounded-full overflow-hidden border-4 border-white dark:border-[#1E3A6D] shadow-md bg-[#E3F2FD] dark:bg-[#13264A] flex items-center justify-center">
              {avatarPreview ? (
                <img
                  src={avatarPreview}
                  alt={currentUserData?.name || t("profile.defaultUserName")}
                  className="w-full h-full object-cover"
                />
              ) : (
                <span className="text-3xl font-black text-[#0D47A1] dark:text-[#90CAF9]">
                  {currentUserData?.name ? currentUserData.name.charAt(0).toUpperCase() : "U"}
                </span>
              )}

              {uploadingAvatar && (
                <div className="absolute inset-0 bg-black/50 flex flex-col items-center justify-center text-white">
                  <Loader2 className="w-6 h-6 animate-spin mb-1" />
                  <span className="text-[10px] font-bold">{t("profile.uploadingAvatar")}</span>
                </div>
              )}
            </div>

            <label
              htmlFor="profile-avatar-upload"
              className="absolute bottom-0 end-0 p-2 bg-[#0D47A1] hover:bg-[#2196F3] text-white rounded-full shadow-md cursor-pointer transition transform hover:scale-110"
              title={t("profile.uploadNewPhotoTitle")}
            >
              <Camera className="w-4 h-4" />
            </label>
            <OnlineStatusDot
              isOnline
              size="lg"
              className="absolute top-1 end-1"
            />
            <input
              id="profile-avatar-upload"
              type="file"
              accept="image/png, image/jpeg, image/jpg, image/webp"
              onChange={handleAvatarSelect}
              className="hidden"
              disabled={uploadingAvatar}
            />
          </div>

          {/* User Details & Badges */}
          <div className="flex-1 text-center sm:text-start space-y-2">
            <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
              <h1 className="text-xl sm:text-2xl font-black text-[#0D47A1] dark:text-white">
                {currentUserData?.name || t("profile.defaultUserName")}
              </h1>
              <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${roleMeta.badgeClass}`}>
                {roleLabel}
              </span>
              {currentUserData?.studentId && (
                <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-[#E3F2FD] dark:bg-[#13264A] text-[#0D47A1] dark:text-[#90CAF9] border border-[#90CAF9] dark:border-[#244785]">
                  {t("profile.studentIdBadge", { id: currentUserData.studentId })}
                </span>
              )}
              {currentUserData?.teacherId && (
                <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-[#E3F2FD] dark:bg-[#13264A] text-[#0D47A1] dark:text-[#90CAF9] border border-[#90CAF9] dark:border-[#244785]">
                  {t("profile.teacherIdBadge", { id: currentUserData.teacherId })}
                </span>
              )}
              <CountryFlag
                country={currentUserData?.country}
                countryCode={currentUserData?.countryCode}
                nationality={currentUserData?.nationality}
                phone={currentUserData?.phone}
                showName
                size="xs"
                variant="pill"
              />
            </div>

            <p className="text-xs text-slate-600 dark:text-slate-300 flex items-center justify-center sm:justify-start gap-1.5 flex-wrap">
              <Mail className="w-3.5 h-3.5 text-[#2196F3]" />
              <span dir="ltr">{currentUserData?.email}</span>
              <span className="text-[10px] text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 px-1.5 py-0.5 rounded font-bold">
                {t("common.verified")}
              </span>
            </p>

            {currentUserData?.bio && (
              <p className="text-xs text-slate-700 dark:text-slate-200 bg-[#E3F2FD]/40 dark:bg-[#13264A] p-2.5 rounded-xl border border-[#90CAF9]/40 dark:border-[#1E3A6D] max-w-2xl leading-relaxed">
                {currentUserData.bio}
              </p>
            )}

            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              {t("brand.name")} &bull; {t("profile.memberSince")}:{" "}
              {currentUserData?.createdAt
                ? formatDate(currentUserData.createdAt)
                : t("profile.recentlyJoined")}
            </p>

            {/* Dynamic Leave & Missed Class Counters (Students & Teachers) */}
            {["student", "teacher"].includes(String(currentUserData?.role || "").toLowerCase()) && (
              <div className="pt-2 grid grid-cols-1 sm:grid-cols-3 gap-2.5 max-w-2xl">
                <div className="rounded-xl bg-[#F4F9FF] dark:bg-[#13264A] border border-[#90CAF9]/60 dark:border-[#244785] px-3.5 py-2.5 flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-lg bg-amber-100 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 flex items-center justify-center shrink-0">
                    <CalendarX2 className="w-4 h-4" />
                  </div>
                  <div className="text-start">
                    <p className="text-[10px] font-bold text-slate-500 dark:text-slate-400">
                      {t("attendanceCounters.approvedLeaveDays")}
                    </p>
                    <p className="text-sm font-black text-[#0D47A1] dark:text-white">
                      {formatNumber(currentUserData?.attendanceMetrics?.approvedLeaveDays || 0)}{" "}
                      <span className="text-[10px] font-semibold text-slate-500 dark:text-slate-400">
                        {t("attendanceCounters.daysUnit")}
                      </span>
                    </p>
                  </div>
                </div>

                <div className="rounded-xl bg-[#F4F9FF] dark:bg-[#13264A] border border-[#90CAF9]/60 dark:border-[#244785] px-3.5 py-2.5 flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-lg bg-rose-100 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300 flex items-center justify-center shrink-0">
                    <AlertCircle className="w-4 h-4" />
                  </div>
                  <div className="text-start">
                    <p className="text-[10px] font-bold text-slate-500 dark:text-slate-400">
                      {t("attendanceCounters.missedClasses")}
                    </p>
                    <p className="text-sm font-black text-rose-700 dark:text-rose-400">
                      {formatNumber(currentUserData?.attendanceMetrics?.missedClasses || 0)}{" "}
                      <span className="text-[10px] font-semibold text-slate-500 dark:text-slate-400">
                        {t("attendanceCounters.classesUnit")}
                      </span>
                    </p>
                  </div>
                </div>

                <div className="rounded-xl bg-[#F4F9FF] dark:bg-[#13264A] border border-[#90CAF9]/60 dark:border-[#244785] px-3.5 py-2.5 flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-lg bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 flex items-center justify-center shrink-0">
                    <CalendarCheck2 className="w-4 h-4" />
                  </div>
                  <div className="text-start">
                    <p className="text-[10px] font-bold text-slate-500 dark:text-slate-400">
                      {t("attendanceCounters.presentClasses")}
                    </p>
                    <p className="text-sm font-black text-emerald-700 dark:text-emerald-400">
                      {formatNumber(currentUserData?.attendanceMetrics?.presentClasses || 0)}{" "}
                      <span className="text-[10px] font-semibold text-slate-500 dark:text-slate-400">
                        {t("attendanceCounters.classesUnit")}
                      </span>
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* TAB 1: General Information */}
      {activeTab === "general" && (
        <div className="bg-white dark:bg-[#0F1F3D] rounded-2xl border border-[#90CAF9]/60 dark:border-[#1E3A6D] shadow-soft p-6 sm:p-8">
          <div className="border-b border-[#90CAF9]/40 dark:border-[#1E3A6D] pb-4 mb-6">
            <h2 className="text-base font-bold text-[#0D47A1] dark:text-white flex items-center gap-2">
              <User className="w-4 h-4 text-[#2196F3]" />
              <span>{t("profile.updateInfoHeading")}</span>
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              {t("profile.updateInfoSub")}
            </p>
          </div>

          <form onSubmit={handleSaveGeneral} className="space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <label className="block text-xs font-bold text-[#0D47A1] dark:text-[#90CAF9] mb-1.5">
                  {t("profile.fullName")} *
                </label>
                <div className="relative">
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder={t("placeholders.fullName")}
                    className="w-full ps-9 pe-3 py-2.5 border border-[#90CAF9]/60 dark:border-[#244785] rounded-xl bg-[#E3F2FD]/20 dark:bg-[#13264A] text-xs text-slate-800 dark:text-white focus:outline-hidden focus:border-[#2196F3] focus:ring-1 focus:ring-[#90CAF9]"
                  />
                  <User className="w-4 h-4 text-slate-400 absolute start-3 top-3" />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#0D47A1] dark:text-[#90CAF9] mb-1.5">
                  {t("profile.phone")}
                </label>
                <div className="relative">
                  <input
                    type="tel"
                    dir="ltr"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    placeholder={t("placeholders.phone")}
                    className="w-full ps-9 pe-3 py-2.5 border border-[#90CAF9]/60 dark:border-[#244785] rounded-xl bg-[#E3F2FD]/20 dark:bg-[#13264A] text-xs text-slate-800 dark:text-white focus:outline-hidden focus:border-[#2196F3] focus:ring-1 focus:ring-[#90CAF9]"
                  />
                  <Phone className="w-4 h-4 text-slate-400 absolute start-3 top-3" />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#0D47A1] dark:text-[#90CAF9] mb-1.5">
                  {t("profile.designation")}
                </label>
                <div className="relative">
                  <input
                    type="text"
                    value={formData.designation}
                    onChange={(e) => setFormData({ ...formData, designation: e.target.value })}
                    placeholder={t("profile.designationPlaceholder")}
                    className="w-full ps-9 pe-3 py-2.5 border border-[#90CAF9]/60 dark:border-[#244785] rounded-xl bg-[#E3F2FD]/20 dark:bg-[#13264A] text-xs text-slate-800 dark:text-white focus:outline-hidden focus:border-[#2196F3] focus:ring-1 focus:ring-[#90CAF9]"
                  />
                  <Briefcase className="w-4 h-4 text-slate-400 absolute start-3 top-3" />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#0D47A1] dark:text-[#90CAF9] mb-1.5">
                  {t("profile.gender")}
                </label>
                <select
                  value={formData.gender}
                  onChange={(e) => setFormData({ ...formData, gender: e.target.value })}
                  className="w-full px-3 py-2.5 border border-[#90CAF9]/60 dark:border-[#244785] rounded-xl bg-[#E3F2FD]/20 dark:bg-[#13264A] text-xs text-slate-800 dark:text-white focus:outline-hidden focus:border-[#2196F3] focus:ring-1 focus:ring-[#90CAF9]"
                >
                  <option value="">{t("profile.selectGender")}</option>
                  <option value="male">{t("profile.genderMale")}</option>
                  <option value="female">{t("profile.genderFemale")}</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-bold text-[#0D47A1] dark:text-[#90CAF9] mb-1.5">
                  {t("idCard.bloodGroupLabel")}
                </label>
                <select
                  value={formData.bloodGroup}
                  onChange={(e) => setFormData({ ...formData, bloodGroup: e.target.value })}
                  className="w-full px-3 py-2.5 border border-[#90CAF9]/60 dark:border-[#244785] rounded-xl bg-[#E3F2FD]/20 dark:bg-[#13264A] text-xs text-slate-800 dark:text-white focus:outline-hidden focus:border-[#2196F3] focus:ring-1 focus:ring-[#90CAF9]"
                >
                  <option value="">{t("idCard.selectBloodGroup")}</option>
                  {["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"].map((bg) => (
                    <option key={bg} value={bg}>
                      {bg}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="flex items-center justify-between gap-2 text-xs font-bold text-[#0D47A1] dark:text-[#90CAF9] mb-1.5">
                  <span>{t("idCard.countryLabel")}</span>
                  <CountryFlag
                    country={formData.country}
                    phone={formData.phone}
                    size="xs"
                    showCode
                  />
                </label>
                <div className="relative">
                  <input
                    type="text"
                    list="profile-country-list"
                    value={formData.country}
                    onChange={(e) => setFormData({ ...formData, country: e.target.value })}
                    placeholder={t("placeholders.country")}
                    className="w-full ps-9 pe-3 py-2.5 border border-[#90CAF9]/60 dark:border-[#244785] rounded-xl bg-[#E3F2FD]/20 dark:bg-[#13264A] text-xs text-slate-800 dark:text-white focus:outline-hidden focus:border-[#2196F3] focus:ring-1 focus:ring-[#90CAF9]"
                  />
                  <Globe2 className="w-4 h-4 text-slate-400 absolute start-3 top-3" />
                  <datalist id="profile-country-list">
                    {COUNTRIES_LIST.map((c) => (
                      <option key={c.code} value={c.name} />
                    ))}
                  </datalist>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#0D47A1] dark:text-[#90CAF9] mb-1.5">
                  {t("profile.address")}
                </label>
                <div className="relative">
                  <input
                    type="text"
                    value={formData.address}
                    onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                    placeholder={t("placeholders.address")}
                    className="w-full ps-9 pe-3 py-2.5 border border-[#90CAF9]/60 dark:border-[#244785] rounded-xl bg-[#E3F2FD]/20 dark:bg-[#13264A] text-xs text-slate-800 dark:text-white focus:outline-hidden focus:border-[#2196F3] focus:ring-1 focus:ring-[#90CAF9]"
                  />
                  <MapPin className="w-4 h-4 text-slate-400 absolute start-3 top-3" />
                </div>
              </div>
            </div>

            {/* Guardian Email & Financial Notification Routing (Students) */}
            {String(currentUserData?.role || "student").toLowerCase() === "student" && (
              <div className="p-4 rounded-2xl bg-[#E3F2FD]/40 dark:bg-[#13264A] border border-[#90CAF9]/70 dark:border-[#244785] grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-[#0D47A1] dark:text-[#90CAF9] mb-1.5">
                    {t("profile.guardianEmail")}
                  </label>
                  <div className="relative">
                    <input
                      type="email"
                      dir="ltr"
                      value={formData.guardianEmail}
                      onChange={(e) =>
                        setFormData({ ...formData, guardianEmail: e.target.value })
                      }
                      placeholder={t("placeholders.guardianEmail")}
                      className="w-full ps-9 pe-3 py-2.5 border border-[#90CAF9]/70 dark:border-[#244785] rounded-xl bg-white dark:bg-[#0B1730] text-xs text-slate-800 dark:text-white font-ubuntu-sans focus:outline-hidden focus:border-[#2196F3] focus:ring-1 focus:ring-[#90CAF9]"
                    />
                    <Mail className="w-4 h-4 text-[#2196F3] absolute start-3 top-3" />
                  </div>
                  <p className="text-[10px] text-slate-500 dark:text-slate-400 mt-1">
                    {t("profile.guardianEmailHint")}
                  </p>
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#0D47A1] dark:text-[#90CAF9] mb-1.5">
                    {t("profile.emailRouting")}
                  </label>
                  <select
                    value={formData.guardianEmailRouting}
                    onChange={(e) =>
                      setFormData({ ...formData, guardianEmailRouting: e.target.value })
                    }
                    className="w-full px-3 py-2.5 border border-[#90CAF9]/70 dark:border-[#244785] rounded-xl bg-white dark:bg-[#0B1730] text-xs text-slate-800 dark:text-white focus:outline-hidden focus:border-[#2196F3] focus:ring-1 focus:ring-[#90CAF9]"
                  >
                    <option value="both">{t("profile.routingBoth")}</option>
                    <option value="guardian_only">{t("profile.routingGuardianOnly")}</option>
                    <option value="student_only">{t("profile.routingStudentOnly")}</option>
                  </select>
                </div>
              </div>
            )}

            <div>
              <label className="block text-xs font-bold text-[#0D47A1] dark:text-[#90CAF9] mb-1.5">
                {t("profile.bio")}
              </label>
              <textarea
                rows={3}
                value={formData.bio}
                onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
                placeholder={t("placeholders.bio")}
                className="w-full p-3 border border-[#90CAF9]/60 dark:border-[#244785] rounded-xl bg-[#E3F2FD]/20 dark:bg-[#13264A] text-xs text-slate-800 dark:text-white focus:outline-hidden focus:border-[#2196F3] focus:ring-1 focus:ring-[#90CAF9]"
              />
            </div>

            <div className="pt-2 flex justify-end">
              <button
                type="submit"
                disabled={savingProfile}
                className="btn-primary py-2.5 px-6 text-xs font-bold"
              >
                {savingProfile ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>{t("common.saving")}</span>
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="w-4 h-4" />
                    <span>{t("profile.saveInfoBtn")}</span>
                  </>
                )}
              </button>
            </div>
          </form>

          {/* Teacher Academic & Public Card Self-Edit Section — Approved Teachers Only */}
          {isTeacherRole && (
            <form
              onSubmit={handleSaveTeacherCard}
              className="mt-6 rounded-3xl bg-white dark:bg-[#0F1F3D] border border-[#90CAF9]/80 dark:border-[#1E3A6D] shadow-[0_18px_40px_-15px_rgba(13,71,161,0.14)] overflow-hidden"
            >
              <div className="relative overflow-hidden bg-gradient-to-br from-[#072B66] via-[#0D47A1] to-[#1976D2] px-6 py-5 text-white">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-lattice-dark opacity-70"
                />
                <div className="relative z-10 space-y-1">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 border border-white/20 px-3 py-0.5 text-[10px] font-bold text-[#E3F2FD]">
                    <GraduationCap className="w-3 h-3 text-[#90CAF9]" />
                    <span>{t("profile.teacherCardBadge")}</span>
                  </span>
                  <h3 className="text-base sm:text-lg font-extrabold text-white flex items-center gap-2">
                    <Landmark className="w-5 h-5 text-[#90CAF9]" />
                    <span>{t("profile.teacherCardHeading")}</span>
                  </h3>
                  <p className="text-xs text-[#E3F2FD]/85">
                    {t("profile.teacherCardSub")}
                  </p>
                </div>
              </div>

              <div className="p-6 space-y-5 text-xs">
                {currentUserData?.displayInstitution && (
                  <div className="rounded-2xl bg-[#E3F2FD]/65 dark:bg-[#162C54] border border-[#2196F3]/40 dark:border-[#244785] px-4 py-3 flex items-start gap-2.5">
                    <Landmark className="w-4 h-4 text-[#0D47A1] dark:text-[#64B5F6] shrink-0 mt-0.5" />
                    <div className="space-y-0.5">
                      <p className="text-[11px] font-bold text-[#0D47A1] dark:text-[#90CAF9]">
                        {t("profile.teacherPinnedInstNotice")}{" "}
                        <span className="text-[#072B66] dark:text-white font-extrabold">
                          {currentUserData.displayInstitution}
                        </span>
                      </p>
                      <p className="text-[10px] text-slate-600 dark:text-slate-300">
                        {t("profile.teacherPinnedInstNote")}
                      </p>
                    </div>
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block font-bold text-[#0D47A1] dark:text-[#90CAF9] mb-1.5">
                      {t("teachersMgmt.currentUniversityLabel")}
                    </label>
                    <input
                      type="text"
                      value={teacherCardForm.currentUniversity}
                      onChange={(e) =>
                        setTeacherCardForm({
                          ...teacherCardForm,
                          currentUniversity: e.target.value,
                        })
                      }
                      placeholder={t("teachersMgmt.currentUniversityPlaceholder")}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[#90CAF9]/70 dark:border-[#244785] bg-[#E3F2FD]/20 dark:bg-[#13264A] text-slate-800 dark:text-white focus:outline-hidden focus:border-[#2196F3]"
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-[#0D47A1] dark:text-[#90CAF9] mb-1.5">
                      {t("teachersMgmt.institutionAttendedLabel")}
                    </label>
                    <input
                      type="text"
                      value={teacherCardForm.institutionAttended}
                      onChange={(e) =>
                        setTeacherCardForm({
                          ...teacherCardForm,
                          institutionAttended: e.target.value,
                        })
                      }
                      placeholder={t("teachersMgmt.institutionAttendedPlaceholder")}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[#90CAF9]/70 dark:border-[#244785] bg-[#E3F2FD]/20 dark:bg-[#13264A] text-slate-800 dark:text-white focus:outline-hidden focus:border-[#2196F3]"
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-[#0D47A1] dark:text-[#90CAF9] mb-1.5">
                      {t("teachersMgmt.qualificationLabel")}
                    </label>
                    <input
                      type="text"
                      value={teacherCardForm.qualification}
                      onChange={(e) =>
                        setTeacherCardForm({
                          ...teacherCardForm,
                          qualification: e.target.value,
                        })
                      }
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[#90CAF9]/70 dark:border-[#244785] bg-[#E3F2FD]/20 dark:bg-[#13264A] text-slate-800 dark:text-white focus:outline-hidden focus:border-[#2196F3]"
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-[#0D47A1] dark:text-[#90CAF9] mb-1.5">
                      {t("teachersMgmt.experienceLabel")}
                    </label>
                    <input
                      type="text"
                      value={teacherCardForm.experience}
                      onChange={(e) =>
                        setTeacherCardForm({
                          ...teacherCardForm,
                          experience: e.target.value,
                        })
                      }
                      placeholder={t("teachersMgmt.experiencePlaceholder")}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[#90CAF9]/70 dark:border-[#244785] bg-[#E3F2FD]/20 dark:bg-[#13264A] text-slate-800 dark:text-white focus:outline-hidden focus:border-[#2196F3]"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="block font-bold text-[#0D47A1] dark:text-[#90CAF9] flex items-center gap-1.5">
                    <Tag className="w-3.5 h-3.5 text-[#2196F3]" />
                    <span>{t("teachersMgmt.subjectsLabel")}</span>
                  </label>
                  <input
                    type="text"
                    value={teacherCardForm.subjectsText}
                    onChange={(e) =>
                      setTeacherCardForm({
                        ...teacherCardForm,
                        subjectsText: e.target.value,
                      })
                    }
                    placeholder={t("teachersMgmt.subjectsPlaceholder")}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#90CAF9]/70 dark:border-[#244785] bg-[#E3F2FD]/20 dark:bg-[#13264A] text-slate-800 dark:text-white focus:outline-hidden focus:border-[#2196F3]"
                  />
                  {teacherCardForm.subjectsText.trim() && (
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {Array.from(
                        new Set(
                          teacherCardForm.subjectsText
                            .split(/[,;\n]+/)
                            .map((s) => s.trim())
                            .filter(Boolean)
                        )
                      ).map((tag) => (
                        <span
                          key={tag}
                          className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-[#E3F2FD] dark:bg-[#162C54] text-[#0D47A1] dark:text-[#90CAF9] border border-[#90CAF9]/60 dark:border-[#244785]"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                <div className="space-y-1.5">
                  <label className="block font-bold text-[#0D47A1] dark:text-[#90CAF9] flex items-center gap-1.5">
                    <Languages className="w-3.5 h-3.5 text-[#2196F3]" />
                    <span>{t("teachersMgmt.languagesLabel")}</span>
                  </label>
                  <input
                    type="text"
                    value={teacherCardForm.languagesText}
                    onChange={(e) =>
                      setTeacherCardForm({
                        ...teacherCardForm,
                        languagesText: e.target.value,
                      })
                    }
                    placeholder={t("teachersMgmt.languagesPlaceholder")}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#90CAF9]/70 dark:border-[#244785] bg-[#E3F2FD]/20 dark:bg-[#13264A] text-slate-800 dark:text-white focus:outline-hidden focus:border-[#2196F3]"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="block font-bold text-[#0D47A1] dark:text-[#90CAF9] flex items-center gap-1.5">
                    <BookOpen className="w-3.5 h-3.5 text-[#2196F3]" />
                    <span>{t("teachersMgmt.bioLabel")}</span>
                  </label>
                  <textarea
                    rows={3}
                    value={teacherCardForm.bio}
                    onChange={(e) =>
                      setTeacherCardForm({ ...teacherCardForm, bio: e.target.value })
                    }
                    placeholder={t("teachersMgmt.bioPlaceholder")}
                    className="w-full p-3 rounded-xl border border-[#90CAF9]/70 dark:border-[#244785] bg-[#E3F2FD]/20 dark:bg-[#13264A] text-slate-800 dark:text-white focus:outline-hidden focus:border-[#2196F3]"
                  />
                </div>

                <div className="flex justify-end pt-1">
                  <button
                    type="submit"
                    disabled={savingTeacherCard}
                    className="btn-primary py-2.5 px-6 text-xs font-bold"
                  >
                    {savingTeacherCard ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>{t("common.saving")}</span>
                      </>
                    ) : (
                      <>
                        <CheckCircle2 className="w-4 h-4" />
                        <span>{t("profile.saveTeacherCardBtn")}</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            </form>
          )}

          {/* Payment Receiving Details Section — Teacher & Admin Profiles Only */}
          {isStaffPaymentRole && (
            <form
              onSubmit={handleSavePaymentDetails}
              className="mt-6 rounded-3xl bg-white dark:bg-[#0F1F3D] border border-[#90CAF9]/80 dark:border-[#1E3A6D] shadow-[0_18px_40px_-15px_rgba(13,71,161,0.14)] overflow-hidden"
            >
              <div className="relative overflow-hidden bg-gradient-to-br from-[#072B66] via-[#0D47A1] to-[#1565C0] px-6 py-5 text-white">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-lattice-dark opacity-70"
                />
                <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 border border-white/20 px-3 py-0.5 text-[10px] font-bold text-[#E3F2FD]">
                      <Wallet className="w-3 h-3 text-[#90CAF9]" />
                      <span>{t("profile.paymentBadge")}</span>
                    </span>
                    <h3 className="text-base sm:text-lg font-extrabold text-white mt-1 flex items-center gap-2">
                      <Landmark className="w-5 h-5 text-[#90CAF9]" />
                      <span>{t("profile.paymentDetailsHeading")}</span>
                    </h3>
                  </div>
                  <span className="text-[11px] font-semibold text-[#E3F2FD]/85">
                    {t("profile.paymentVisibilityNote")}
                  </span>
                </div>
              </div>

              <div className="p-6 space-y-5 text-xs">
                {/* 01. Bank Account Details */}
                <div className="rounded-2xl bg-[#F4F9FF] dark:bg-[#13264A] border border-[#90CAF9]/70 dark:border-[#1E3A6D] p-4 space-y-3.5">
                  <h4 className="font-extrabold text-[#072B66] dark:text-white flex items-center gap-2 text-xs sm:text-sm">
                    <span className="inline-flex h-6 w-6 items-center justify-center rounded-lg bg-[#0D47A1] text-[11px] font-extrabold text-white">
                      {formatNumber(1)}
                    </span>
                    <span>{t("profile.bankSectionTitle")}</span>
                  </h4>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    <div>
                      <label className="block font-bold text-[#0D47A1] dark:text-[#90CAF9] mb-1">
                        {t("profile.bankNameLabel")}
                      </label>
                      <input
                        type="text"
                        value={paymentDetails.bank.bankName}
                        onChange={(e) =>
                          setPaymentDetails((prev) => ({
                            ...prev,
                            bank: { ...prev.bank, bankName: e.target.value },
                          }))
                        }
                        placeholder={t("profile.bankNamePlaceholder")}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-[#90CAF9]/80 dark:border-[#244785] bg-white dark:bg-[#0B1730] text-slate-800 dark:text-white focus:outline-none focus:border-[#2196F3]"
                      />
                    </div>
                    <div>
                      <label className="block font-bold text-[#0D47A1] dark:text-[#90CAF9] mb-1">
                        {t("profile.branchNameLabel")}
                      </label>
                      <input
                        type="text"
                        value={paymentDetails.bank.branchName}
                        onChange={(e) =>
                          setPaymentDetails((prev) => ({
                            ...prev,
                            bank: { ...prev.bank, branchName: e.target.value },
                          }))
                        }
                        placeholder={t("profile.branchNamePlaceholder")}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-[#90CAF9]/80 dark:border-[#244785] bg-white dark:bg-[#0B1730] text-slate-800 dark:text-white focus:outline-none focus:border-[#2196F3]"
                      />
                    </div>
                    <div>
                      <label className="block font-bold text-[#0D47A1] dark:text-[#90CAF9] mb-1">
                        {t("profile.accountHolderLabel")}
                      </label>
                      <input
                        type="text"
                        value={paymentDetails.bank.accountHolderName}
                        onChange={(e) =>
                          setPaymentDetails((prev) => ({
                            ...prev,
                            bank: { ...prev.bank, accountHolderName: e.target.value },
                          }))
                        }
                        placeholder={t("profile.accountHolderPlaceholder")}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-[#90CAF9]/80 dark:border-[#244785] bg-white dark:bg-[#0B1730] text-slate-800 dark:text-white focus:outline-none focus:border-[#2196F3]"
                      />
                    </div>
                    <div>
                      <label className="block font-bold text-[#0D47A1] dark:text-[#90CAF9] mb-1">
                        {t("profile.accountNumberLabel")}
                      </label>
                      <input
                        type="text"
                        dir="ltr"
                        value={paymentDetails.bank.accountNumber}
                        onChange={(e) =>
                          setPaymentDetails((prev) => ({
                            ...prev,
                            bank: { ...prev.bank, accountNumber: e.target.value },
                          }))
                        }
                        placeholder={t("profile.accountNumberPlaceholder")}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-[#90CAF9]/80 dark:border-[#244785] bg-white dark:bg-[#0B1730] font-mono text-slate-800 dark:text-white focus:outline-none focus:border-[#2196F3]"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="block font-bold text-[#0D47A1] dark:text-[#90CAF9] mb-1">
                        {t("profile.routingNumberLabel")}
                      </label>
                      <input
                        type="text"
                        dir="ltr"
                        value={paymentDetails.bank.routingNumber}
                        onChange={(e) =>
                          setPaymentDetails((prev) => ({
                            ...prev,
                            bank: { ...prev.bank, routingNumber: e.target.value },
                          }))
                        }
                        placeholder={t("profile.routingNumberPlaceholder")}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-[#90CAF9]/80 dark:border-[#244785] bg-white dark:bg-[#0B1730] font-mono text-slate-800 dark:text-white focus:outline-none focus:border-[#2196F3]"
                      />
                    </div>
                  </div>
                </div>

                {/* 02. Mobile Wallet / MFS */}
                <div className="rounded-2xl bg-[#F4F9FF] dark:bg-[#13264A] border border-[#90CAF9]/70 dark:border-[#1E3A6D] p-4 space-y-3.5">
                  <h4 className="font-extrabold text-[#072B66] dark:text-white flex items-center gap-2 text-xs sm:text-sm">
                    <span className="inline-flex h-6 w-6 items-center justify-center rounded-lg bg-[#0D47A1] text-[11px] font-extrabold text-white">
                      {formatNumber(2)}
                    </span>
                    <span>{t("profile.mfsSectionTitle")}</span>
                  </h4>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    <div>
                      <label className="block font-bold text-[#0D47A1] dark:text-[#90CAF9] mb-1">
                        {t("profile.bkashLabel")}
                      </label>
                      <div className="flex gap-2">
                        <input
                          type="text"
                          dir="ltr"
                          value={paymentDetails.mfs.bkash}
                          onChange={(e) =>
                            setPaymentDetails((prev) => ({
                              ...prev,
                              mfs: { ...prev.mfs, bkash: e.target.value },
                            }))
                          }
                          placeholder={t("profile.walletPlaceholder")}
                          className="flex-1 px-3.5 py-2.5 rounded-xl border border-[#90CAF9]/80 dark:border-[#244785] bg-white dark:bg-[#0B1730] font-mono text-slate-800 dark:text-white focus:outline-none focus:border-[#2196F3]"
                        />
                        <select
                          value={paymentDetails.mfs.bkashType}
                          onChange={(e) =>
                            setPaymentDetails((prev) => ({
                              ...prev,
                              mfs: { ...prev.mfs, bkashType: e.target.value },
                            }))
                          }
                          className="px-2.5 py-2.5 rounded-xl border border-[#90CAF9]/80 dark:border-[#244785] bg-white dark:bg-[#0B1730] font-bold text-[#072B66] dark:text-white focus:outline-none focus:border-[#2196F3]"
                        >
                          <option value="Personal">{t("profile.walletTypePersonal")}</option>
                          <option value="Agent">{t("profile.walletTypeAgent")}</option>
                        </select>
                      </div>
                    </div>

                    <div>
                      <label className="block font-bold text-[#0D47A1] dark:text-[#90CAF9] mb-1">
                        {t("profile.nagadLabel")}
                      </label>
                      <input
                        type="text"
                        dir="ltr"
                        value={paymentDetails.mfs.nagad}
                        onChange={(e) =>
                          setPaymentDetails((prev) => ({
                            ...prev,
                            mfs: { ...prev.mfs, nagad: e.target.value },
                          }))
                        }
                        placeholder={t("profile.walletPlaceholder")}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-[#90CAF9]/80 dark:border-[#244785] bg-white dark:bg-[#0B1730] font-mono text-slate-800 dark:text-white focus:outline-none focus:border-[#2196F3]"
                      />
                    </div>

                    <div className="sm:col-span-2">
                      <label className="block font-bold text-[#0D47A1] dark:text-[#90CAF9] mb-1">
                        {t("profile.rocketLabel")}
                      </label>
                      <input
                        type="text"
                        dir="ltr"
                        value={paymentDetails.mfs.rocket}
                        onChange={(e) =>
                          setPaymentDetails((prev) => ({
                            ...prev,
                            mfs: { ...prev.mfs, rocket: e.target.value },
                          }))
                        }
                        placeholder={t("profile.walletPlaceholder")}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-[#90CAF9]/80 dark:border-[#244785] bg-white dark:bg-[#0B1730] font-mono text-slate-800 dark:text-white focus:outline-none focus:border-[#2196F3]"
                      />
                    </div>
                  </div>
                </div>

                {/* 03. Other Payment Gateway / International Details */}
                <div className="rounded-2xl bg-[#F4F9FF] dark:bg-[#13264A] border border-[#90CAF9]/70 dark:border-[#1E3A6D] p-4 space-y-2.5">
                  <h4 className="font-extrabold text-[#072B66] dark:text-white flex items-center gap-2 text-xs sm:text-sm">
                    <span className="inline-flex h-6 w-6 items-center justify-center rounded-lg bg-[#0D47A1] text-[11px] font-extrabold text-white">
                      {formatNumber(3)}
                    </span>
                    <CreditCard className="w-4 h-4 text-[#2196F3]" />
                    <span>{t("profile.otherGatewayTitle")}</span>
                  </h4>
                  <textarea
                    rows={2}
                    value={paymentDetails.otherGateway}
                    onChange={(e) =>
                      setPaymentDetails((prev) => ({
                        ...prev,
                        otherGateway: e.target.value,
                      }))
                    }
                    placeholder={t("profile.otherGatewayPlaceholder")}
                    className="w-full p-3 rounded-xl border border-[#90CAF9]/80 dark:border-[#244785] bg-white dark:bg-[#0B1730] text-slate-800 dark:text-white focus:outline-none focus:border-[#2196F3]"
                  />
                </div>

                <div className="pt-1 flex justify-end">
                  <button
                    type="submit"
                    disabled={savingPaymentDetails}
                    className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#0D47A1] to-[#2196F3] hover:opacity-95 text-white px-6 py-2.5 text-xs font-extrabold shadow-md transition cursor-pointer disabled:opacity-60"
                  >
                    {savingPaymentDetails ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>{t("common.saving")}</span>
                      </>
                    ) : (
                      <>
                        <CheckCircle2 className="w-4 h-4" />
                        <span>{t("profile.savePaymentBtn")}</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            </form>
          )}
        </div>
      )}

      {/* TAB 2: Change Password */}
      {activeTab === "security" && (
        <div className="bg-white dark:bg-[#0F1F3D] rounded-2xl border border-[#90CAF9]/60 dark:border-[#1E3A6D] shadow-soft p-6 sm:p-8">
          <div className="border-b border-[#90CAF9]/40 dark:border-[#1E3A6D] pb-4 mb-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div>
              <h2 className="text-base font-bold text-[#0D47A1] dark:text-white flex items-center gap-2">
                <Lock className="w-4 h-4 text-[#2196F3]" />
                <span>{t("profile.securityHeading")}</span>
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                {t("profile.securitySub")}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setForgotModalOpen(true)}
              className="text-xs font-bold text-[#2196F3] dark:text-[#64B5F6] hover:underline self-start sm:self-auto cursor-pointer"
            >
              {t("profile.forgotResetLink")}
            </button>
          </div>

          <form onSubmit={handleChangePassword} className="max-w-xl space-y-4">
            <div>
              <label className="block text-xs font-bold text-[#0D47A1] dark:text-[#90CAF9] mb-1.5">
                {t("profile.currentPassword")} *
              </label>
              <div className="relative">
                <input
                  type={showCurrentPass ? "text" : "password"}
                  required
                  value={passwordForm.currentPassword}
                  onChange={(e) =>
                    setPasswordForm({ ...passwordForm, currentPassword: e.target.value })
                  }
                  placeholder="••••••••"
                  className="w-full ps-9 pe-10 py-2.5 border border-[#90CAF9]/60 dark:border-[#244785] rounded-xl bg-[#E3F2FD]/20 dark:bg-[#13264A] text-xs text-slate-800 dark:text-white focus:outline-hidden focus:border-[#2196F3] focus:ring-1 focus:ring-[#90CAF9]"
                />
                <Lock className="w-4 h-4 text-slate-400 absolute start-3 top-3" />
                <button
                  type="button"
                  onClick={() => setShowCurrentPass(!showCurrentPass)}
                  aria-label={showCurrentPass ? t("auth.hidePassword") : t("auth.showPassword")}
                  className="absolute end-3 top-3 text-slate-400 hover:text-slate-600 dark:hover:text-white cursor-pointer"
                >
                  {showCurrentPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#0D47A1] dark:text-[#90CAF9] mb-1.5">
                {t("profile.newPasswordMin")} *
              </label>
              <div className="relative">
                <input
                  type={showNewPass ? "text" : "password"}
                  required
                  value={passwordForm.newPassword}
                  onChange={(e) =>
                    setPasswordForm({ ...passwordForm, newPassword: e.target.value })
                  }
                  placeholder="••••••••"
                  className="w-full ps-9 pe-10 py-2.5 border border-[#90CAF9]/60 dark:border-[#244785] rounded-xl bg-[#E3F2FD]/20 dark:bg-[#13264A] text-xs text-slate-800 dark:text-white focus:outline-hidden focus:border-[#2196F3] focus:ring-1 focus:ring-[#90CAF9]"
                />
                <KeyRound className="w-4 h-4 text-slate-400 absolute start-3 top-3" />
                <button
                  type="button"
                  onClick={() => setShowNewPass(!showNewPass)}
                  aria-label={showNewPass ? t("auth.hidePassword") : t("auth.showPassword")}
                  className="absolute end-3 top-3 text-slate-400 hover:text-slate-600 dark:hover:text-white cursor-pointer"
                >
                  {showNewPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#0D47A1] dark:text-[#90CAF9] mb-1.5">
                {t("profile.confirmNewPassword")} *
              </label>
              <div className="relative">
                <input
                  type={showConfirmPass ? "text" : "password"}
                  required
                  value={passwordForm.confirmPassword}
                  onChange={(e) =>
                    setPasswordForm({ ...passwordForm, confirmPassword: e.target.value })
                  }
                  placeholder="••••••••"
                  className="w-full ps-9 pe-10 py-2.5 border border-[#90CAF9]/60 dark:border-[#244785] rounded-xl bg-[#E3F2FD]/20 dark:bg-[#13264A] text-xs text-slate-800 dark:text-white focus:outline-hidden focus:border-[#2196F3] focus:ring-1 focus:ring-[#90CAF9]"
                />
                <CheckCircle2 className="w-4 h-4 text-slate-400 absolute start-3 top-3" />
                <button
                  type="button"
                  onClick={() => setShowConfirmPass(!showConfirmPass)}
                  aria-label={showConfirmPass ? t("auth.hidePassword") : t("auth.showPassword")}
                  className="absolute end-3 top-3 text-slate-400 hover:text-slate-600 dark:hover:text-white cursor-pointer"
                >
                  {showConfirmPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div className="pt-2">
              <button
                type="submit"
                disabled={savingPassword}
                className="btn-primary py-2.5 px-6 text-xs font-bold"
              >
                {savingPassword ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>{t("profile.updating")}</span>
                  </>
                ) : (
                  <>
                    <Shield className="w-4 h-4" />
                    <span>{t("profile.changePasswordBtn")}</span>
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* TAB 3: Email Change (OTP System via Nodemailer) */}
      {activeTab === "email" && (
        <div className="bg-white dark:bg-[#0F1F3D] rounded-2xl border border-[#90CAF9]/60 dark:border-[#1E3A6D] shadow-soft p-6 sm:p-8">
          <div className="border-b border-[#90CAF9]/40 dark:border-[#1E3A6D] pb-4 mb-6">
            <h2 className="text-base font-bold text-[#0D47A1] dark:text-white flex items-center gap-2">
              <Mail className="w-4 h-4 text-[#2196F3]" />
              <span>{t("profile.emailHeading")}</span>
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              {t("profile.emailSub")}
            </p>
          </div>

          <div className="max-w-xl space-y-6">
            {/* Current Email Display */}
            <div className="p-4 rounded-xl bg-[#E3F2FD]/40 dark:bg-[#13264A] border border-[#90CAF9]/60 dark:border-[#244785] flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="text-[11px] font-semibold text-[#0D47A1] dark:text-[#90CAF9]">
                  {t("profile.activeEmailLabel")}
                </p>
                <p className="text-sm font-bold text-slate-800 dark:text-white" dir="ltr">
                  {currentUserData?.email}
                </p>
              </div>
              <span className="text-xs font-bold text-emerald-700 dark:text-emerald-300 bg-emerald-100 dark:bg-emerald-950/60 border border-emerald-300 dark:border-emerald-800 px-2.5 py-1 rounded-full">
                {t("profile.activeVerifiedBadge")}
              </span>
            </div>

            {/* Step 1: Request OTP */}
            {emailStep === 1 && (
              <form onSubmit={handleRequestEmailOtp} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-[#0D47A1] dark:text-[#90CAF9] mb-1.5">
                    {t("profile.newEmailAddress")} *
                  </label>
                  <div className="relative">
                    <input
                      type="email"
                      dir="ltr"
                      required
                      value={emailForm.newEmail}
                      onChange={(e) => setEmailForm({ ...emailForm, newEmail: e.target.value })}
                      placeholder={t("profile.newEmailPlaceholder")}
                      className="w-full ps-9 pe-3 py-2.5 border border-[#90CAF9]/60 dark:border-[#244785] rounded-xl bg-[#E3F2FD]/20 dark:bg-[#13264A] text-xs text-slate-800 dark:text-white focus:outline-hidden focus:border-[#2196F3] focus:ring-1 focus:ring-[#90CAF9]"
                    />
                    <Mail className="w-4 h-4 text-slate-400 absolute start-3 top-3" />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#0D47A1] dark:text-[#90CAF9] mb-1.5">
                    {t("profile.currentPassSecurityLabel")} *
                  </label>
                  <div className="relative">
                    <input
                      type="password"
                      required
                      value={emailForm.currentPassword}
                      onChange={(e) =>
                        setEmailForm({ ...emailForm, currentPassword: e.target.value })
                      }
                      placeholder="••••••••"
                      className="w-full ps-9 pe-3 py-2.5 border border-[#90CAF9]/60 dark:border-[#244785] rounded-xl bg-[#E3F2FD]/20 dark:bg-[#13264A] text-xs text-slate-800 dark:text-white focus:outline-hidden focus:border-[#2196F3] focus:ring-1 focus:ring-[#90CAF9]"
                    />
                    <Lock className="w-4 h-4 text-slate-400 absolute start-3 top-3" />
                  </div>
                </div>

                <div className="pt-2">
                  <button
                    type="submit"
                    disabled={sendingEmailOtp}
                    className="btn-primary py-2.5 px-6 text-xs font-bold"
                  >
                    {sendingEmailOtp ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>{t("profile.sendingOtp")}</span>
                      </>
                    ) : (
                      <>
                        <Send className="w-4 h-4 rtl:rotate-180" />
                        <span>{t("profile.requestOtpBtn")}</span>
                      </>
                    )}
                  </button>
                </div>
              </form>
            )}

            {/* Step 2: Enter & Verify OTP */}
            {emailStep === 2 && (
              <form onSubmit={handleVerifyEmailOtp} className="space-y-4">
                <div className="p-3 bg-blue-50 dark:bg-[#13264A] border border-blue-200 dark:border-[#244785] rounded-xl text-xs text-[#0D47A1] dark:text-[#90CAF9] space-y-1">
                  <p className="font-bold">
                    {t("profile.otpSentTo", { email: emailForm.newEmail })}
                  </p>
                  <p className="text-[11px] text-slate-600 dark:text-slate-300">
                    {t("profile.otpInboxHint")}
                  </p>
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#0D47A1] dark:text-[#90CAF9] mb-1.5">
                    {t("profile.otpCodeLabel")} *
                  </label>
                  <input
                    type="text"
                    dir="ltr"
                    inputMode="numeric"
                    maxLength={6}
                    required
                    value={emailOtp}
                    onChange={(e) => setEmailOtp(e.target.value.replace(/\D/g, ""))}
                    placeholder="123456"
                    className="w-full tracking-widest text-center text-lg font-black py-3 border-2 border-[#2196F3] rounded-xl bg-[#E3F2FD]/30 dark:bg-[#0B1730] text-[#0D47A1] dark:text-white focus:outline-hidden focus:ring-2 focus:ring-[#90CAF9]"
                  />
                </div>

                <div className="flex items-center gap-3 pt-2">
                  <button
                    type="submit"
                    disabled={verifyingEmailOtp}
                    className="btn-primary py-2.5 px-6 text-xs font-bold"
                  >
                    {verifyingEmailOtp ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>{t("profile.verifying")}</span>
                      </>
                    ) : (
                      <>
                        <CheckCircle2 className="w-4 h-4" />
                        <span>{t("profile.confirmEmailChangeBtn")}</span>
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => setEmailStep(1)}
                    className="btn-outline py-2.5 px-4 text-xs font-bold"
                  >
                    {t("profile.goBack")}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      {/* 4. Forgot Password Modal via Mailer */}
      {forgotModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-[#0F1F3D] rounded-2xl max-w-md w-full border border-[#90CAF9] dark:border-[#244785] shadow-2xl p-6 space-y-5 animate-in fade-in duration-200">
            <div className="flex items-center justify-between border-b border-[#90CAF9]/40 dark:border-[#1E3A6D] pb-3">
              <h3 className="text-base font-bold text-[#0D47A1] dark:text-white flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-[#2196F3]" />
                <span>{t("profile.forgotModalTitle")}</span>
              </h3>
              <button
                type="button"
                onClick={() => setForgotModalOpen(false)}
                aria-label={t("common.close")}
                className="text-slate-400 hover:text-slate-600 dark:hover:text-white p-1 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {forgotStep === 1 && (
              <div className="space-y-4">
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                  {t("profile.forgotModalDesc", { email: currentUserData?.email || "" })}
                </p>

                <div className="pt-2 flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setForgotModalOpen(false)}
                    className="btn-outline text-xs"
                  >
                    {t("common.cancel")}
                  </button>
                  <button
                    type="button"
                    onClick={handleSendForgotOtp}
                    disabled={forgotLoading}
                    className="btn-primary text-xs"
                  >
                    {forgotLoading ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>{t("profile.sendingOtp")}</span>
                      </>
                    ) : (
                      <>
                        <Send className="w-4 h-4 rtl:rotate-180" />
                        <span>{t("profile.sendOtpBtn")}</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            )}

            {forgotStep === 2 && (
              <form onSubmit={handleResetPasswordWithOtp} className="space-y-4">
                <div className="p-3 bg-blue-50 dark:bg-[#13264A] border border-blue-200 dark:border-[#244785] rounded-xl text-xs text-[#0D47A1] dark:text-[#90CAF9]">
                  <p className="font-bold">{t("profile.otpSentTitle")}</p>
                  <p className="text-[11px] text-slate-600 dark:text-slate-300 mt-0.5">
                    {t("profile.otpSentDesc")}
                  </p>
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#0D47A1] dark:text-[#90CAF9] mb-1">
                    {t("profile.otpCodeLabel")} *
                  </label>
                  <input
                    type="text"
                    dir="ltr"
                    inputMode="numeric"
                    maxLength={6}
                    required
                    value={forgotOtp}
                    onChange={(e) => setForgotOtp(e.target.value.replace(/\D/g, ""))}
                    placeholder="123456"
                    className="w-full tracking-widest text-center text-base font-black py-2.5 border-2 border-[#2196F3] rounded-xl bg-[#E3F2FD]/30 dark:bg-[#0B1730] text-[#0D47A1] dark:text-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#0D47A1] dark:text-[#90CAF9] mb-1">
                    {t("profile.newPasswordMin")} *
                  </label>
                  <input
                    type="password"
                    required
                    value={forgotNewPass}
                    onChange={(e) => setForgotNewPass(e.target.value)}
                    placeholder="••••••••"
                    className="w-full px-3 py-2 border border-[#90CAF9]/60 dark:border-[#244785] rounded-xl bg-[#E3F2FD]/20 dark:bg-[#13264A] text-xs text-slate-800 dark:text-white"
                  />
                </div>

                <div className="pt-2 flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setForgotStep(1)}
                    className="btn-outline text-xs"
                  >
                    {t("profile.resendBtn")}
                  </button>
                  <button
                    type="submit"
                    disabled={forgotLoading}
                    className="btn-primary text-xs"
                  >
                    {forgotLoading ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>{t("profile.resetting")}</span>
                      </>
                    ) : (
                      <>
                        <CheckCircle2 className="w-4 h-4" />
                        <span>{t("profile.setPasswordBtn")}</span>
                      </>
                    )}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
