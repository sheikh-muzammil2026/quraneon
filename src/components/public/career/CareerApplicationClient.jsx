"use client";
/* eslint-disable @next/next/no-img-element */

import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import {
  GraduationCap,
  Briefcase,
  CheckCircle2,
  Clock,
  Send,
  Award,
  FileText,
  Upload,
  ShieldCheck,
  Quote,
  X,
  Link2,
  Loader2,
  ExternalLink,
  Trash2,
  KeyRound,
  Lock,
  Eye,
  EyeOff,
  Mail,
  RefreshCw,
  AlertCircle,
} from "lucide-react";
import { toast } from "react-toastify";
import { siteConfig } from "@/config/siteConfig";
import { buildApiUrl } from "@/lib/api-client";
import { validateEmailSyntax } from "@/lib/email-validation";
import { useLanguage } from "@/context/LanguageContext";

export const COUNTRY_DIAL_CODES = [
  { code: "+61", label: "AU +61 (Australia)" },
  { code: "+973", label: "BH +973 (Bahrain)" },
  { code: "+880", label: "BD +880 (Bangladesh)" },
  { code: "+20", label: "EG +20 (Egypt)" },
  { code: "+33", label: "FR +33 (France)" },
  { code: "+49", label: "DE +49 (Germany)" },
  { code: "+91", label: "IN +91 (India)" },
  { code: "+353", label: "IE +353 (Ireland)" },
  { code: "+39", label: "IT +39 (Italy)" },
  { code: "+81", label: "JP +81 (Japan)" },
  { code: "+965", label: "KW +965 (Kuwait)" },
  { code: "+60", label: "MY +60 (Malaysia)" },
  { code: "+31", label: "NL +31 (Netherlands)" },
  { code: "+64", label: "NZ +64 (New Zealand)" },
  { code: "+968", label: "OM +968 (Oman)" },
  { code: "+92", label: "PK +92 (Pakistan)" },
  { code: "+974", label: "QA +974 (Qatar)" },
  { code: "+966", label: "SA +966 (Saudi Arabia)" },
  { code: "+65", label: "SG +65 (Singapore)" },
  { code: "+27", label: "ZA +27 (South Africa)" },
  { code: "+82", label: "KR +82 (South Korea)" },
  { code: "+34", label: "ES +34 (Spain)" },
  { code: "+46", label: "SE +46 (Sweden)" },
  { code: "+41", label: "CH +41 (Switzerland)" },
  { code: "+90", label: "TR +90 (Turkey)" },
  { code: "+971", label: "AE +971 (UAE)" },
  { code: "+44", label: "GB +44 (UK)" },
  { code: "+1", label: "US/CA +1 (USA / Canada)" },
];

export const COUNTRIES_LIST = [
  { id: "afghanistan", name: "Afghanistan" },
  { id: "albania", name: "Albania" },
  { id: "algeria", name: "Algeria" },
  { id: "argentina", name: "Argentina" },
  { id: "australia", name: "Australia" },
  { id: "austria", name: "Austria" },
  { id: "azerbaijan", name: "Azerbaijan" },
  { id: "bahrain", name: "Bahrain" },
  { id: "bangladesh", name: "Bangladesh" },
  { id: "belgium", name: "Belgium" },
  { id: "bhutan", name: "Bhutan" },
  { id: "brazil", name: "Brazil" },
  { id: "brunei", name: "Brunei" },
  { id: "canada", name: "Canada" },
  { id: "china", name: "China" },
  { id: "cyprus", name: "Cyprus" },
  { id: "denmark", name: "Denmark" },
  { id: "egypt", name: "Egypt" },
  { id: "finland", name: "Finland" },
  { id: "france", name: "France" },
  { id: "germany", name: "Germany" },
  { id: "greece", name: "Greece" },
  { id: "india", name: "India" },
  { id: "indonesia", name: "Indonesia" },
  { id: "iran", name: "Iran" },
  { id: "iraq", name: "Iraq" },
  { id: "ireland", name: "Ireland" },
  { id: "italy", name: "Italy" },
  { id: "japan", name: "Japan" },
  { id: "jordan", name: "Jordan" },
  { id: "kenya", name: "Kenya" },
  { id: "kuwait", name: "Kuwait" },
  { id: "lebanon", name: "Lebanon" },
  { id: "libya", name: "Libya" },
  { id: "malaysia", name: "Malaysia" },
  { id: "maldives", name: "Maldives" },
  { id: "morocco", name: "Morocco" },
  { id: "netherlands", name: "Netherlands" },
  { id: "new_zealand", name: "New Zealand" },
  { id: "nigeria", name: "Nigeria" },
  { id: "norway", name: "Norway" },
  { id: "oman", name: "Oman" },
  { id: "pakistan", name: "Pakistan" },
  { id: "palestine", name: "Palestine" },
  { id: "philippines", name: "Philippines" },
  { id: "poland", name: "Poland" },
  { id: "portugal", name: "Portugal" },
  { id: "qatar", name: "Qatar" },
  { id: "saudi_arabia", name: "Saudi Arabia" },
  { id: "singapore", name: "Singapore" },
  { id: "south_africa", name: "South Africa" },
  { id: "south_korea", name: "South Korea" },
  { id: "spain", name: "Spain" },
  { id: "sri_lanka", name: "Sri Lanka" },
  { id: "sweden", name: "Sweden" },
  { id: "switzerland", name: "Switzerland" },
  { id: "syria", name: "Syria" },
  { id: "thailand", name: "Thailand" },
  { id: "turkey", name: "Turkey" },
  { id: "uae", name: "United Arab Emirates" },
  { id: "uk", name: "United Kingdom" },
  { id: "usa", name: "United States" },
  { id: "yemen", name: "Yemen" },
  { id: "other", name: "Other" },
];

export default function CareerPage() {
  const { lang, t, formatNumber } = useLanguage();
  const policy = siteConfig.teacherRecruitmentPolicy;

  const [formData, setFormData] = useState({
    name: "",
    fatherName: "",
    dateOfBirth: "",
    countryCode: "",
    phone: "",
    email: "",
    password: "",
    confirmPassword: "",
    nationality: "",
    countryOfResidence: "",
    countryOther: "",
    idType: "nid",
    idNumber: "",
    qualification: siteConfig.teacherQualifications?.[6] || "Master's / Equivalent",
    fieldOfStudy: siteConfig.fieldsOfStudy?.[0] || "Quran & Qira'at",
    institutionAttended: "",
    languages: "",
    department: siteConfig.departments?.[0]?.nameBn || "Quran Education",
    experience: "3-5 years",
    photoType: "upload",
    photoUrl: "",
    photoPublicId: "",
    cvType: "upload",
    cvUrl: "",
    cvPublicId: "",
    cvFileName: "",
    cvFileSize: null,
    certificatesType: "upload",
    certificatesUrl: "",
    certificatesPublicId: "",
    certificatesFileName: "",
    hoursAvailable: siteConfig.teacherQuestionnaire?.hoursAvailable?.[1] || "2-4 hours",
    devices: siteConfig.teacherQuestionnaire?.devices?.slice(0, 2) || [],
    internetQuality: siteConfig.teacherQuestionnaire?.internetQuality?.[0] || "Good",
    environment: siteConfig.teacherQuestionnaire?.environment?.[0] || "Yes",
    techSkills: siteConfig.teacherQuestionnaire?.techSkills?.slice(0, 2) || [],
    specialSkills: siteConfig.teacherQuestionnaire?.specialSkills?.slice(0, 2) || [],
    multiculturalComfort:
      siteConfig.teacherQuestionnaire?.multiculturalComfort?.[0] || "Yes",
    policyAgreed: true,
  });

  const [driveCvUrl, setDriveCvUrl] = useState("");
  const [uploadedCv, setUploadedCv] = useState(null);
  const [uploadingCv, setUploadingCv] = useState(false);
  const cvFileInputRef = useRef(null);

  const [drivePhotoUrl, setDrivePhotoUrl] = useState("");
  const [uploadedPhoto, setUploadedPhoto] = useState(null);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const photoFileInputRef = useRef(null);

  const [driveCertUrl, setDriveCertUrl] = useState("");
  const [uploadedCert, setUploadedCert] = useState(null);
  const [uploadingCert, setUploadingCert] = useState(false);
  const certFileInputRef = useRef(null);

  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [showPolicyModal, setShowPolicyModal] = useState(false);

  const [showPassword, setShowPassword] = useState(false);
  const [otpCode, setOtpCode] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [otpSentEmail, setOtpSentEmail] = useState("");
  const [sendingOtp, setSendingOtp] = useState(false);
  const [resendSeconds, setResendSeconds] = useState(0);

  useEffect(() => {
    if (resendSeconds <= 0) return;
    const timer = setInterval(() => {
      setResendSeconds((prev) => (prev > 1 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [resendSeconds]);

  const emailSyntax = validateEmailSyntax(formData.email);

  const handleSendTeacherOtp = async () => {
    const check = validateEmailSyntax(formData.email);
    if (!check.isValid) {
      toast.error(check.message || t("admission.invalidEmailFallback"));
      return;
    }

    setSendingOtp(true);
    try {
      const res = await fetch(buildApiUrl("/api/teacher-applications/send-otp"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: check.normalized,
          name: formData.name.trim(),
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.success) {
        setOtpSent(true);
        setOtpSentEmail(check.normalized);
        setOtpCode("");
        setResendSeconds(60);
        toast.success(data.message || t("admission.otpSentToast"));
      } else {
        if (data.retryAfterSeconds) setResendSeconds(data.retryAfterSeconds);
        toast.error(data.message || t("admission.errOtpSendFailed"));
      }
    } catch {
      toast.error(t("toasts.networkError"));
    } finally {
      setSendingOtp(false);
    }
  };

  const MAX_CV_FILE_BYTES = 5 * 1024 * 1024;

  const handleCvModeSwitch = (mode) => {
    setFormData((prev) => ({ ...prev, cvType: mode }));
  };

  const handleCvFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const fileNameLower = (file.name || "").toLowerCase();
    const isPdf =
      file.type === "application/pdf" || fileNameLower.endsWith(".pdf");
    const isDoc =
      file.type === "application/msword" ||
      file.type ===
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document" ||
      /\.(docx?)$/i.test(fileNameLower);

    if (!isPdf && !isDoc) {
      toast.error(t("career.errFileTypeCv"));
      e.target.value = "";
      return;
    }

    if (file.size > MAX_CV_FILE_BYTES) {
      toast.error(t("career.errFileSize5"));
      e.target.value = "";
      return;
    }

    setUploadingCv(true);
    const reader = new FileReader();
    reader.onload = async () => {
      try {
        const rawResult =
          typeof reader.result === "string" ? reader.result : "";
        const res = await fetch(
          buildApiUrl("/api/teacher-applications/upload-cv"),
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              fileData: rawResult,
              fileName: file.name,
              fileSize: file.size,
            }),
          }
        );

        const data = await res.json().catch(() => ({}));
        if (res.ok && data.success && data.url) {
          const uploadedMeta = {
            url: data.url,
            publicId: data.publicId || "",
            fileName: data.fileName || file.name,
            fileSize: data.fileSize || file.size,
            isDoc,
          };
          setUploadedCv(uploadedMeta);
          setFormData((prev) => ({
            ...prev,
            cvType: "upload",
            cvUrl: uploadedMeta.url,
            cvPublicId: uploadedMeta.publicId,
            cvFileName: uploadedMeta.fileName,
            cvFileSize: uploadedMeta.fileSize,
          }));
          toast.success(t("career.uploadedSuccess"));
        } else {
          toast.error(data.message || t("career.uploadFailed"));
          if (cvFileInputRef.current) cvFileInputRef.current.value = "";
        }
      } catch {
        toast.error(t("toasts.networkError"));
        if (cvFileInputRef.current) cvFileInputRef.current.value = "";
      } finally {
        setUploadingCv(false);
      }
    };
    reader.onerror = () => {
      setUploadingCv(false);
      toast.error(t("career.uploadFailed"));
    };
    reader.readAsDataURL(file);
  };

  const handleRemoveUploadedCv = () => {
    setUploadedCv(null);
    setFormData((prev) => ({
      ...prev,
      cvUrl: "",
      cvPublicId: "",
      cvFileName: "",
      cvFileSize: null,
    }));
    if (cvFileInputRef.current) cvFileInputRef.current.value = "";
  };

  const handlePhotoModeSwitch = (mode) => {
    setFormData((prev) => ({ ...prev, photoType: mode }));
  };

  const handlePhotoFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const allowedMimes = ["image/jpeg", "image/png", "image/webp"];
    const isAllowedExt = /\.(jpe?g|png|webp)$/i.test(file.name);
    if (!allowedMimes.includes(file.type) && !isAllowedExt) {
      toast.error(t("career.errFileTypeImg"));
      e.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      toast.error(t("career.errFileSize5"));
      e.target.value = "";
      return;
    }

    setUploadingPhoto(true);
    const reader = new FileReader();
    reader.onload = async () => {
      try {
        const fileData = typeof reader.result === "string" ? reader.result : "";
        const res = await fetch(
          buildApiUrl("/api/teacher-applications/upload-photo"),
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              fileData,
              fileName: file.name,
              fileSize: file.size,
            }),
          }
        );

        const data = await res.json().catch(() => ({}));
        if (res.ok && data.success && data.url) {
          const meta = {
            url: data.url,
            publicId: data.publicId || "",
            fileName: data.fileName || file.name,
          };
          setUploadedPhoto(meta);
          setFormData((prev) => ({
            ...prev,
            photoType: "upload",
            photoUrl: meta.url,
            photoPublicId: meta.publicId,
          }));
          toast.success(t("career.uploadedSuccess"));
        } else {
          toast.error(data.message || t("career.uploadFailed"));
          if (photoFileInputRef.current) photoFileInputRef.current.value = "";
        }
      } catch {
        toast.error(t("toasts.networkError"));
        if (photoFileInputRef.current) photoFileInputRef.current.value = "";
      } finally {
        setUploadingPhoto(false);
      }
    };
    reader.onerror = () => {
      setUploadingPhoto(false);
      toast.error(t("career.uploadFailed"));
    };
    reader.readAsDataURL(file);
  };

  const handleRemoveUploadedPhoto = () => {
    setUploadedPhoto(null);
    setFormData((prev) => ({ ...prev, photoUrl: "", photoPublicId: "" }));
    if (photoFileInputRef.current) photoFileInputRef.current.value = "";
  };

  const handleCertModeSwitch = (mode) => {
    setFormData((prev) => ({ ...prev, certificatesType: mode }));
  };

  const handleCertFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const isPdf =
      file.type === "application/pdf" ||
      file.name.toLowerCase().endsWith(".pdf");
    const isImage =
      ["image/jpeg", "image/png", "image/webp"].includes(file.type) ||
      /\.(jpe?g|png|webp)$/i.test(file.name);

    if (!isPdf && !isImage) {
      toast.error(t("career.errFileTypeCert"));
      e.target.value = "";
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      toast.error(t("career.errFileSize10"));
      e.target.value = "";
      return;
    }

    setUploadingCert(true);
    const reader = new FileReader();
    reader.onload = async () => {
      try {
        const fileData = typeof reader.result === "string" ? reader.result : "";
        const res = await fetch(
          buildApiUrl("/api/teacher-applications/upload-certificate"),
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              fileData,
              fileName: file.name,
              fileSize: file.size,
            }),
          }
        );

        const data = await res.json().catch(() => ({}));
        if (res.ok && data.success && data.url) {
          const meta = {
            url: data.url,
            publicId: data.publicId || "",
            fileName: data.fileName || file.name,
            resourceType: data.resourceType || (isPdf ? "raw" : "image"),
          };
          setUploadedCert(meta);
          setFormData((prev) => ({
            ...prev,
            certificatesType: "upload",
            certificatesUrl: meta.url,
            certificatesPublicId: meta.publicId,
            certificatesFileName: meta.fileName,
          }));
          toast.success(t("career.uploadedSuccess"));
        } else {
          toast.error(data.message || t("career.uploadFailed"));
          if (certFileInputRef.current) certFileInputRef.current.value = "";
        }
      } catch {
        toast.error(t("toasts.networkError"));
        if (certFileInputRef.current) certFileInputRef.current.value = "";
      } finally {
        setUploadingCert(false);
      }
    };
    reader.onerror = () => {
      setUploadingCert(false);
      toast.error(t("career.uploadFailed"));
    };
    reader.readAsDataURL(file);
  };

  const handleRemoveUploadedCert = () => {
    setUploadedCert(null);
    setFormData((prev) => ({
      ...prev,
      certificatesUrl: "",
      certificatesPublicId: "",
      certificatesFileName: "",
    }));
    if (certFileInputRef.current) certFileInputRef.current.value = "";
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    if (name === "email") {
      const normalizedNext = String(value || "").trim().toLowerCase();
      if (otpSent && normalizedNext !== otpSentEmail) {
        setOtpSent(false);
        setOtpCode("");
      }
    }
    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleMultiSelectToggle = (field, item) => {
    setFormData((prev) => {
      const currentList = Array.isArray(prev[field]) ? prev[field] : [];
      if (currentList.includes(item)) {
        return { ...prev, [field]: currentList.filter((x) => x !== item) };
      } else {
        return { ...prev, [field]: [...currentList, item] };
      }
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.name.trim() || !formData.email.trim()) {
      toast.error(t("career.errNameEmail"));
      return;
    }

    const emailCheck = validateEmailSyntax(formData.email);
    if (!emailCheck.isValid) {
      toast.error(emailCheck.message || t("admission.invalidEmailFallback"));
      return;
    }

    if (!formData.password || formData.password.length < 6) {
      toast.error(t("career.errPasswordLen"));
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      toast.error(t("career.passwordMismatch"));
      return;
    }

    const cleanOtp = otpCode.replace(/\D/g, "").slice(0, 6);
    if (
      !otpSent ||
      emailCheck.normalized !== otpSentEmail ||
      cleanOtp.length !== 6
    ) {
      toast.error(t("career.errOtpRequired"));
      return;
    }

    if (!formData.countryCode || !formData.phone.trim()) {
      toast.error(t("career.errPhoneRequired"));
      return;
    }

    if (!formData.countryOfResidence) {
      toast.error(t("career.errCountryRequired"));
      return;
    }

    if (formData.countryOfResidence === "Other" && !formData.countryOther.trim()) {
      toast.error(t("career.errCountryOther"));
      return;
    }

    if (uploadingCv || uploadingPhoto || uploadingCert) {
      toast.info(t("career.waitUpload"));
      return;
    }

    const activeCvType =
      formData.cvType === "upload" || formData.cvType === "pdf"
        ? "upload"
        : "drive";
    const resolvedCvUrl =
      activeCvType === "upload" ? uploadedCv?.url || "" : driveCvUrl.trim();

    if (!resolvedCvUrl) {
      toast.error(t("career.errCvRequired"));
      return;
    }

    if (activeCvType === "drive") {
      try {
        const parsed = new URL(resolvedCvUrl);
        if (!["http:", "https:"].includes(parsed.protocol)) {
          throw new Error("invalid");
        }
      } catch {
        toast.error(t("career.errCvUrlInvalid"));
        return;
      }
    }

    const activePhotoType = formData.photoType === "upload" ? "upload" : "url";
    const resolvedPhotoUrl =
      activePhotoType === "upload"
        ? uploadedPhoto?.url || ""
        : drivePhotoUrl.trim();

    const activeCertType =
      formData.certificatesType === "upload" ? "upload" : "url";
    const resolvedCertUrl =
      activeCertType === "upload"
        ? uploadedCert?.url || ""
        : driveCertUrl.trim();

    if (!formData.policyAgreed) {
      toast.error(t("career.errPolicyAgree"));
      return;
    }

    const fullPhone = `${formData.countryCode} ${formData.phone.trim()}`;
    const resolvedCountry =
      formData.countryOfResidence === "Other"
        ? formData.countryOther.trim()
        : formData.countryOfResidence;

    const { confirmPassword: _omitConfirmPassword, ...safeFormData } = formData;
    const payload = {
      ...safeFormData,
      email: emailCheck.normalized,
      otpCode: cleanOtp,
      countryCode: formData.countryCode,
      phoneNumber: formData.phone.trim(),
      phone: fullPhone,
      countryOfResidence: resolvedCountry,
      countryOther: formData.countryOther ? formData.countryOther.trim() : null,
      photoType: activePhotoType,
      photoUrl: resolvedPhotoUrl,
      photoPublicId:
        activePhotoType === "upload" ? uploadedPhoto?.publicId || "" : "",
      cvType: activeCvType,
      cvUrl: resolvedCvUrl,
      cvPublicId: activeCvType === "upload" ? uploadedCv?.publicId || "" : "",
      cvFileName: activeCvType === "upload" ? uploadedCv?.fileName || "" : "",
      cvFileSize:
        activeCvType === "upload" ? uploadedCv?.fileSize || null : null,
      certificatesType: activeCertType,
      certificatesUrl: resolvedCertUrl,
      certificatesPublicId:
        activeCertType === "upload" ? uploadedCert?.publicId || "" : "",
      certificatesFileName:
        activeCertType === "upload" ? uploadedCert?.fileName || "" : "",
    };

    setSubmitting(true);
    try {
      const res = await fetch(buildApiUrl("/api/teacher-applications"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();

      if (res.ok && data.success) {
        setSubmitted(true);
        toast.success(data.message || t("career.appSuccessToast"));
      } else {
        toast.error(data.message || t("career.appFailedToast"));
      }
    } catch {
      toast.error(t("toasts.networkError"));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#F4F9FF] via-white to-[#E3F2FD]/40 dark:from-[#081226] dark:via-[#0B1730] dark:to-[#0F1F3D] font-bornomala transition-colors duration-200">
      {/* UPPER ARCHITECTURAL HERO HEADER */}
      <section className="relative overflow-hidden bg-gradient-to-br from-[#072B66] via-[#0D47A1] to-[#1565C0] dark:from-[#04112B] dark:via-[#081D45] dark:to-[#0D3270] text-white pt-12 pb-28 sm:pt-16 sm:pb-32">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-15 bg-lattice"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 end-1/4 h-80 w-80 rounded-full bg-[#2196F3]/30 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute bottom-0 start-10 h-64 w-64 rounded-full bg-[#90CAF9]/15 blur-3xl"
        />

        <div className="relative max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="inline-flex items-center gap-2 rounded-full bg-white/10 backdrop-blur-md border border-white/20 px-4 py-1.5 text-xs font-bold text-[#90CAF9] mb-4">
            <Briefcase className="w-3.5 h-3.5" />
            <span>{t("career.heroBadge")}</span>
          </div>

          <h1 className="text-2xl sm:text-4xl lg:text-[42px] font-extrabold tracking-tight leading-[1.2] text-white">
            {t("career.heroTitlePrefix")} {t("brand.short")}{" "}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#90CAF9] to-white">
              {t("career.heroTitleHighlight")}
            </span>{" "}
            {t("career.heroTitleSuffix")}
          </h1>

          <p className="mt-4 text-xs sm:text-base text-[#E3F2FD]/90 max-w-2xl mx-auto leading-relaxed">
            {t("career.subtitle")}
          </p>
        </div>
      </section>

      {/* OVERLAPPING 3 BENEFIT FEATURE CARDS */}
      <div id="teacher-benefits" className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 -mt-16 sm:-mt-20 scroll-mt-28">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="rounded-3xl bg-white dark:bg-[#0F1F3D] border border-[#90CAF9]/70 dark:border-[#1E3A6D] p-6 shadow-[0_18px_40px_-15px_rgba(13,71,161,0.14)] dark:shadow-black/30 flex items-start gap-4 transition-transform duration-200 hover:-translate-y-1">
            <div className="w-12 h-12 rounded-2xl bg-[#E3F2FD] dark:bg-[#162C54] text-[#0D47A1] dark:text-[#90CAF9] flex items-center justify-center shrink-0">
              <Award className="w-6 h-6 text-[#2196F3]" />
            </div>
            <div>
              <h3 className="text-base font-extrabold text-[#0D47A1] dark:text-white">
                {t("career.benefit1Title")}
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-300 mt-1 leading-relaxed">
                {t("career.benefit1Desc")}
              </p>
            </div>
          </div>

          <div className="rounded-3xl bg-white dark:bg-[#0F1F3D] border border-[#90CAF9]/70 dark:border-[#1E3A6D] p-6 shadow-[0_18px_40px_-15px_rgba(13,71,161,0.14)] dark:shadow-black/30 flex items-start gap-4 transition-transform duration-200 hover:-translate-y-1">
            <div className="w-12 h-12 rounded-2xl bg-[#E3F2FD] dark:bg-[#162C54] text-[#0D47A1] dark:text-[#90CAF9] flex items-center justify-center shrink-0">
              <Clock className="w-6 h-6 text-[#2196F3]" />
            </div>
            <div>
              <h3 className="text-base font-extrabold text-[#0D47A1] dark:text-white">
                {t("career.benefit2Title")}
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-300 mt-1 leading-relaxed">
                {t("career.benefit2Desc")}
              </p>
            </div>
          </div>

          <div className="rounded-3xl bg-white dark:bg-[#0F1F3D] border border-[#90CAF9]/70 dark:border-[#1E3A6D] p-6 shadow-[0_18px_40px_-15px_rgba(13,71,161,0.14)] dark:shadow-black/30 flex items-start gap-4 transition-transform duration-200 hover:-translate-y-1">
            <div className="w-12 h-12 rounded-2xl bg-[#0D47A1] dark:bg-[#2196F3] text-white flex items-center justify-center shrink-0">
              <ShieldCheck className="w-6 h-6 text-[#90CAF9] dark:text-white" />
            </div>
            <div>
              <h3 className="text-base font-extrabold text-[#0D47A1] dark:text-white">
                {t("career.benefit3Title")}
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-300 mt-1 leading-relaxed">
                {t("career.benefit3Desc")}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* CENTERED FULL-FEATURED APPLICATION FORM */}
      <main id="teacher-application" className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 scroll-mt-24">
        <div className="rounded-3xl bg-white dark:bg-[#0F1F3D] border border-[#90CAF9]/80 dark:border-[#244785] overflow-hidden shadow-[0_22px_55px_-15px_rgba(13,71,161,0.14)] dark:shadow-black/40">
          <div className="h-2 bg-gradient-to-r from-[#072B66] via-[#2196F3] to-[#0D47A1]" />

          <div className="p-6 sm:p-10">
            {submitted ? (
              <div className="text-center py-12 space-y-4 max-w-lg mx-auto">
                <div className="w-16 h-16 bg-emerald-100 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 border border-emerald-300 dark:border-emerald-800 rounded-full flex items-center justify-center mx-auto shadow-xs">
                  <CheckCircle2 className="w-9 h-9" />
                </div>
                <h2 className="text-2xl font-extrabold text-[#0D47A1] dark:text-white">
                  {t("career.submittedTitle")}
                </h2>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  {t("career.submittedDesc")}
                </p>
                <div className="pt-4 flex flex-wrap items-center justify-center gap-3">
                  <button
                    onClick={() => setSubmitted(false)}
                    className="btn-outline"
                  >
                    {t("career.submitAnother")}
                  </button>
                  <Link href="/" className="btn-primary">
                    {t("common.returnHome")}
                  </Link>
                </div>
              </div>
            ) : (
              <div className="space-y-8">
                {/* Form Header */}
                <div className="border-b border-[#90CAF9]/50 dark:border-[#1E3A6D] pb-6 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                  <div>
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E3F2FD] dark:bg-[#162C54] border border-[#90CAF9]/70 dark:border-[#244785] px-3 py-1 text-[11px] font-bold text-[#0D47A1] dark:text-[#90CAF9]">
                      <GraduationCap className="w-3.5 h-3.5 text-[#2196F3]" />
                      <span>{t("career.portalBadge")}</span>
                    </span>
                    <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0D47A1] dark:text-white mt-2.5">
                      {t("career.formHeading")}
                    </h2>
                    <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mt-1">
                      {t("career.formSubheading")}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => setShowPolicyModal(true)}
                    className="self-start sm:self-auto inline-flex items-center gap-1.5 rounded-xl bg-[#F4F9FF] dark:bg-[#13264A] hover:bg-[#E3F2FD] dark:hover:bg-[#1A3566] border border-[#90CAF9] dark:border-[#244785] px-4 py-2.5 text-xs font-bold text-[#0D47A1] dark:text-[#90CAF9] transition cursor-pointer shrink-0"
                  >
                    <FileText className="w-4 h-4 text-[#2196F3]" />
                    <span>{t("career.readPolicyBtn")}</span>
                  </button>
                </div>

                <form onSubmit={handleSubmit} className="space-y-9">
                  {/* SECTION A: Personal Identity */}
                  <div className="space-y-4">
                    <div className="flex items-center gap-2.5 border-b border-[#90CAF9]/40 dark:border-[#1E3A6D] pb-2.5">
                      <span className="w-7 h-7 rounded-lg bg-[#0D47A1] dark:bg-[#2196F3] text-white text-xs font-extrabold flex items-center justify-center">
                        {formatNumber("01")}
                      </span>
                      <h3 className="text-base sm:text-lg font-extrabold text-[#0D47A1] dark:text-white">
                        {t("career.sec1Title")}
                      </h3>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                      <div className="form-group">
                        <label className="form-label">
                          {t("career.fullNameCert")} *
                        </label>
                        <input
                          name="name"
                          type="text"
                          required
                          value={formData.name}
                          onChange={handleChange}
                          placeholder={t("placeholders.fullName")}
                          className="form-input"
                        />
                      </div>

                      <div className="form-group">
                        <label className="form-label">
                          {t("career.fatherName")}
                        </label>
                        <input
                          name="fatherName"
                          type="text"
                          value={formData.fatherName}
                          onChange={handleChange}
                          placeholder={t("placeholders.fatherName")}
                          className="form-input"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                      <div className="form-group">
                        <label className="form-label">
                          {t("career.dateOfBirth")} *
                        </label>
                        <input
                          name="dateOfBirth"
                          type="date"
                          required
                          value={formData.dateOfBirth}
                          onChange={handleChange}
                          className="form-input"
                        />
                      </div>

                      <div className="form-group">
                        <label className="form-label">
                          {t("career.emailVerifyLabel")} *
                        </label>
                        <div className="flex flex-col sm:flex-row gap-2">
                          <input
                            name="email"
                            type="email"
                            required
                            value={formData.email}
                            onChange={handleChange}
                            placeholder={t("placeholders.email")}
                            className="form-input flex-1"
                          />
                          <button
                            type="button"
                            disabled={
                              !emailSyntax.isValid ||
                              sendingOtp ||
                              resendSeconds > 0
                            }
                            onClick={handleSendTeacherOtp}
                            className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#0D47A1] dark:bg-[#2196F3] hover:bg-[#2196F3] dark:hover:bg-[#1976D2] text-white px-4 py-2.5 text-xs font-bold transition cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed shrink-0"
                          >
                            {sendingOtp ? (
                              <>
                                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                                <span>{t("career.sendingLabel")}</span>
                              </>
                            ) : resendSeconds > 0 ? (
                              <>
                                <RefreshCw className="w-3.5 h-3.5" />
                                <span>
                                  {t("career.secondsLeft", {
                                    seconds: formatNumber(resendSeconds),
                                  })}
                                </span>
                              </>
                            ) : (
                              <>
                                <Mail className="w-3.5 h-3.5" />
                                <span>
                                  {otpSent
                                    ? t("career.resendOtpBtn")
                                    : t("career.sendOtpBtn")}
                                </span>
                              </>
                            )}
                          </button>
                        </div>

                        {formData.email.trim() && !emailSyntax.isValid && (
                          <p className="mt-1.5 flex items-center gap-1 text-[11px] font-bold text-rose-600 dark:text-rose-400">
                            <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                            <span>{emailSyntax.message}</span>
                          </p>
                        )}
                        {emailSyntax.isValid && !otpSent && (
                          <p className="mt-1.5 text-[11px] font-semibold text-[#0D47A1] dark:text-[#90CAF9]">
                            {t("career.otpPromptHint")}
                          </p>
                        )}
                      </div>
                    </div>

                    {otpSent && (
                      <div className="rounded-2xl bg-[#F4F9FF] dark:bg-[#13264A] border border-[#2196F3]/60 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                        <div className="space-y-0.5">
                          <div className="flex items-center gap-1.5 text-xs font-extrabold text-[#072B66] dark:text-white">
                            <KeyRound className="w-4 h-4 text-[#2196F3]" />
                            <span>{t("career.otpFieldTitle")} *</span>
                          </div>
                          <p className="text-[11px] text-slate-600 dark:text-slate-300">
                            {t("career.otpFieldHint")}{" "}
                            <strong className="font-ubuntu-sans text-[#0D47A1] dark:text-[#90CAF9]">
                              {otpSentEmail}
                            </strong>
                          </p>
                        </div>
                        <input
                          type="text"
                          inputMode="numeric"
                          maxLength={6}
                          required
                          dir="ltr"
                          value={otpCode}
                          onChange={(e) =>
                            setOtpCode(
                              e.target.value.replace(/\D/g, "").slice(0, 6)
                            )
                          }
                          placeholder="000000"
                          className="w-full sm:w-44 text-center tracking-[0.4em] text-lg font-black py-2 px-3 rounded-xl border-2 border-[#90CAF9] dark:border-[#244785] bg-white dark:bg-[#0F1F3D] text-[#072B66] dark:text-white focus:outline-none focus:border-[#2196F3] font-ubuntu-sans"
                        />
                      </div>
                    )}

                    {/* Teacher Account Password Setup */}
                    <div className="rounded-2xl bg-[#F8FBFF] dark:bg-[#13264A]/80 border border-[#90CAF9]/70 dark:border-[#244785] p-4 space-y-3">
                      <div className="flex items-center gap-2">
                        <Lock className="w-4 h-4 text-[#2196F3]" />
                        <span className="text-xs sm:text-sm font-extrabold text-[#072B66] dark:text-white">
                          {t("career.passwordBoxTitle")}
                        </span>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="form-group">
                          <label className="form-label">
                            {t("career.passwordMinLabel")} *
                          </label>
                          <div className="relative">
                            <input
                              name="password"
                              type={showPassword ? "text" : "password"}
                              required
                              minLength={6}
                              autoComplete="new-password"
                              value={formData.password}
                              onChange={handleChange}
                              placeholder={t("placeholders.password")}
                              className="form-input pe-10"
                            />
                            <button
                              type="button"
                              onClick={() => setShowPassword((prev) => !prev)}
                              className="absolute end-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-[#0D47A1] dark:hover:text-white cursor-pointer"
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

                        <div className="form-group">
                          <label className="form-label">
                            {t("career.confirmPassword")} *
                          </label>
                          <input
                            name="confirmPassword"
                            type={showPassword ? "text" : "password"}
                            required
                            minLength={6}
                            autoComplete="new-password"
                            value={formData.confirmPassword}
                            onChange={handleChange}
                            placeholder={t("placeholders.password")}
                            className={`form-input ${
                              formData.confirmPassword &&
                              formData.password !== formData.confirmPassword
                                ? "border-rose-400"
                                : ""
                            }`}
                          />
                          {formData.confirmPassword &&
                            formData.password !== formData.confirmPassword && (
                              <span className="text-[11px] font-bold text-rose-600 dark:text-rose-400 mt-1 block">
                                {t("career.passwordMismatch")}
                              </span>
                            )}
                        </div>
                      </div>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400">
                        {t("career.passwordHint")}
                      </p>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                      <div className="form-group">
                        <label className="form-label">
                          {t("career.phoneLabel")} *
                        </label>
                        <div className="flex rounded-xl overflow-hidden border border-[#90CAF9] dark:border-[#244785] focus-within:border-[#2196F3] focus-within:ring-2 focus-within:ring-[#2196F3]/20 bg-white dark:bg-[#13264A] transition shadow-2xs">
                          <select
                            name="countryCode"
                            required
                            value={formData.countryCode}
                            onChange={handleChange}
                            className="bg-[#F4F9FF] dark:bg-[#162C54] border-e border-[#90CAF9] dark:border-[#244785] px-2.5 sm:px-3 py-2.5 text-xs sm:text-sm font-semibold text-[#0D47A1] dark:text-[#90CAF9] focus:outline-none shrink-0 max-w-[145px] sm:max-w-[175px] cursor-pointer"
                          >
                            <option value="" disabled>
                              {t("career.selectCode")}
                            </option>
                            {COUNTRY_DIAL_CODES.map((item) => (
                              <option key={item.code} value={item.code}>
                                {item.label}
                              </option>
                            ))}
                          </select>
                          <input
                            name="phone"
                            type="tel"
                            required
                            dir="ltr"
                            value={formData.phone}
                            onChange={handleChange}
                            placeholder={t("career.localNumberPlaceholder")}
                            className="flex-1 min-w-0 px-3 py-2.5 text-xs sm:text-sm text-slate-800 dark:text-slate-100 placeholder-slate-400 focus:outline-none bg-transparent"
                          />
                        </div>
                        <span className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 block">
                          {t("career.phoneHint")}
                        </span>
                      </div>

                      <div className="form-group">
                        <label className="form-label">
                          {t("career.countryLabel")} *
                        </label>
                        <select
                          name="countryOfResidence"
                          required
                          value={formData.countryOfResidence}
                          onChange={handleChange}
                          className="form-select cursor-pointer"
                        >
                          <option value="" disabled>
                            {t("career.selectCountry")}
                          </option>
                          {COUNTRIES_LIST.map((c) => (
                            <option key={c.id} value={c.name}>
                              {c.name === "Other"
                                ? t("contact.otherCountryOption")
                                : c.name}
                            </option>
                          ))}
                        </select>
                        {formData.countryOfResidence === "Other" && (
                          <div className="mt-2.5">
                            <input
                              type="text"
                              name="countryOther"
                              required
                              value={formData.countryOther}
                              onChange={handleChange}
                              placeholder={t("career.otherCountryPlaceholder")}
                              className="form-input text-xs"
                            />
                          </div>
                        )}
                        <span className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 block">
                          {t("career.otherCountryHint")}
                        </span>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
                      <div className="form-group">
                        <label className="form-label">
                          {t("career.nationality")} *
                        </label>
                        <input
                          name="nationality"
                          type="text"
                          required
                          value={formData.nationality}
                          onChange={handleChange}
                          placeholder={t("placeholders.nationality")}
                          className="form-input"
                        />
                      </div>

                      <div className="form-group">
                        <label className="form-label">
                          {t("career.idTypeLabel")} *
                        </label>
                        <select
                          name="idType"
                          value={formData.idType}
                          onChange={handleChange}
                          className="form-select"
                        >
                          <option value="nid">{t("career.idNid")}</option>
                          <option value="passport">
                            {t("career.idPassport")}
                          </option>
                        </select>
                      </div>

                      <div className="form-group">
                        <label className="form-label">
                          {formData.idType === "nid"
                            ? `${t("career.idNumberNid")} *`
                            : `${t("career.idNumberPassport")} *`}
                        </label>
                        <input
                          name="idNumber"
                          type="text"
                          required
                          value={formData.idNumber}
                          onChange={handleChange}
                          placeholder={
                            formData.idType === "nid"
                              ? t("career.idPlaceholderNid")
                              : t("career.idPlaceholderPassport")
                          }
                          className="form-input"
                        />
                      </div>
                    </div>
                  </div>

                  {/* SECTION B: Academic Qualification & Department */}
                  <div className="space-y-4 pt-2">
                    <div className="flex items-center gap-2.5 border-b border-[#90CAF9]/40 dark:border-[#1E3A6D] pb-2.5">
                      <span className="w-7 h-7 rounded-lg bg-[#0D47A1] dark:bg-[#2196F3] text-white text-xs font-extrabold flex items-center justify-center">
                        {formatNumber("02")}
                      </span>
                      <h3 className="text-base sm:text-lg font-extrabold text-[#0D47A1] dark:text-white">
                        {t("career.sec2Title")}
                      </h3>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                      <div className="form-group">
                        <label className="form-label">
                          {t("career.highestQual")} *
                        </label>
                        <select
                          name="qualification"
                          value={formData.qualification}
                          onChange={handleChange}
                          className="form-select"
                        >
                          {siteConfig.teacherQualifications.map((q, idx) => (
                            <option key={idx} value={q}>
                              {q}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="form-group">
                        <label className="form-label">
                          {t("career.fieldOfStudy")} *
                        </label>
                        <select
                          name="fieldOfStudy"
                          value={formData.fieldOfStudy}
                          onChange={handleChange}
                          className="form-select"
                        >
                          {siteConfig.fieldsOfStudy.map((f, idx) => (
                            <option key={idx} value={f}>
                              {f}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
                      <div className="form-group">
                        <label className="form-label">
                          {t("career.institutionLabel")}
                        </label>
                        <input
                          name="institutionAttended"
                          type="text"
                          value={formData.institutionAttended}
                          onChange={handleChange}
                          placeholder={t("career.institutionPlaceholder")}
                          className="form-input"
                        />
                      </div>

                      <div className="form-group">
                        <label className="form-label">
                          {t("career.departmentLabel")} *
                        </label>
                        <select
                          name="department"
                          value={formData.department}
                          onChange={handleChange}
                          className="form-select font-bold text-[#0D47A1] dark:text-slate-100"
                        >
                          {siteConfig.departments.map((d) => (
                            <option key={d.id} value={d.nameBn}>
                              {lang === "bn"
                                ? d.nameBn
                                : d.nameEn || d.nameBn}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="form-group">
                        <label className="form-label">
                          {t("career.languagesLabel")} *
                        </label>
                        <input
                          name="languages"
                          type="text"
                          required
                          value={formData.languages}
                          onChange={handleChange}
                          placeholder={t("placeholders.languages")}
                          className="form-input"
                        />
                      </div>
                    </div>

                    {/* Dual-Mode CV / Resume Submission */}
                    <div className="p-4 sm:p-5 rounded-2xl bg-[#F4F9FF] dark:bg-[#13264A] border border-[#90CAF9]/80 dark:border-[#244785] space-y-3.5">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                        <div>
                          <label className="form-label mb-0 text-xs sm:text-sm font-extrabold text-[#0D47A1] dark:text-white">
                            {t("career.cvSectionTitle")} *
                          </label>
                          <p className="text-[11px] text-slate-500 dark:text-slate-400">
                            {t("career.cvSectionHint")}
                          </p>
                        </div>

                        <div className="inline-flex bg-white dark:bg-[#0F1F3D] p-1 rounded-xl border border-[#90CAF9]/80 dark:border-[#244785] self-start sm:self-auto shrink-0">
                          <button
                            type="button"
                            onClick={() => handleCvModeSwitch("upload")}
                            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                              formData.cvType === "upload" ||
                              formData.cvType === "pdf"
                                ? "bg-[#0D47A1] dark:bg-[#2196F3] text-white shadow-2xs"
                                : "text-[#0D47A1] dark:text-[#90CAF9] hover:bg-[#E3F2FD] dark:hover:bg-[#162C54]"
                            }`}
                          >
                            <Upload className="w-3.5 h-3.5" />
                            <span>{t("career.uploadFileTab")}</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleCvModeSwitch("drive")}
                            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                              formData.cvType === "drive"
                                ? "bg-[#0D47A1] dark:bg-[#2196F3] text-white shadow-2xs"
                                : "text-[#0D47A1] dark:text-[#90CAF9] hover:bg-[#E3F2FD] dark:hover:bg-[#162C54]"
                            }`}
                          >
                            <Link2 className="w-3.5 h-3.5" />
                            <span>{t("career.driveLinkTab")}</span>
                          </button>
                        </div>
                      </div>

                      {formData.cvType === "upload" ||
                      formData.cvType === "pdf" ? (
                        <div>
                          {uploadedCv ? (
                            <div className="bg-white dark:bg-[#0F1F3D] rounded-xl border border-emerald-300 dark:border-emerald-700 p-3.5 flex flex-wrap items-center justify-between gap-3 shadow-2xs">
                              <div className="flex items-center gap-2.5 min-w-0">
                                <div className="w-9 h-9 rounded-lg bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300 flex items-center justify-center shrink-0">
                                  <FileText className="w-4 h-4" />
                                </div>
                                <div className="min-w-0">
                                  <div className="flex items-center gap-2">
                                    <p className="text-xs font-bold text-[#0D47A1] dark:text-white truncate">
                                      {uploadedCv.fileName}
                                    </p>
                                    <span className="text-[10px] uppercase font-extrabold px-1.5 py-0.5 rounded bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
                                      {uploadedCv.isDoc ? "Word DOC" : "PDF"}
                                    </span>
                                  </div>
                                  <p className="text-[11px] text-emerald-700 dark:text-emerald-400 font-semibold flex items-center gap-1">
                                    <CheckCircle2 className="w-3 h-3" />
                                    <span>
                                      {t("career.cvUploadedLabel")}
                                      {uploadedCv.fileSize
                                        ? ` (${(
                                            uploadedCv.fileSize /
                                            1024 /
                                            1024
                                          ).toFixed(2)} MB)`
                                        : ""}
                                    </span>
                                  </p>
                                </div>
                              </div>

                              <div className="flex items-center gap-2">
                                <a
                                  href={uploadedCv.url}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="btn-outline py-1 px-2.5 text-[11px]"
                                >
                                  <span>{t("career.previewDownload")}</span>
                                  <ExternalLink className="w-3 h-3" />
                                </a>
                                <button
                                  type="button"
                                  onClick={handleRemoveUploadedCv}
                                  className="btn-danger py-1 px-2.5 text-[11px]"
                                  title={t("career.replaceBtn")}
                                >
                                  <Trash2 className="w-3 h-3" />
                                  <span>{t("career.replaceBtn")}</span>
                                </button>
                              </div>
                            </div>
                          ) : (
                            <label
                              className={`block rounded-xl border-2 border-dashed border-[#90CAF9] dark:border-[#244785] bg-white dark:bg-[#0F1F3D] hover:bg-[#E3F2FD]/30 dark:hover:bg-[#162C54] p-5 text-center transition ${
                                uploadingCv
                                  ? "opacity-75 cursor-wait"
                                  : "cursor-pointer"
                              }`}
                            >
                              <input
                                ref={cvFileInputRef}
                                type="file"
                                accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                                disabled={uploadingCv}
                                onChange={handleCvFileChange}
                                className="hidden"
                              />
                              <div className="flex flex-col items-center gap-1.5">
                                {uploadingCv ? (
                                  <>
                                    <Loader2 className="w-7 h-7 text-[#2196F3] animate-spin" />
                                    <span className="text-xs font-bold text-[#0D47A1] dark:text-[#90CAF9]">
                                      {t("career.uploadingCv")}
                                    </span>
                                  </>
                                ) : (
                                  <>
                                    <div className="w-10 h-10 rounded-xl bg-[#E3F2FD] dark:bg-[#162C54] border border-[#90CAF9] dark:border-[#244785] text-[#2196F3] flex items-center justify-center">
                                      <Upload className="w-5 h-5" />
                                    </div>
                                    <span className="text-xs font-bold text-[#0D47A1] dark:text-white">
                                      {t("career.clickSelectCv")}
                                    </span>
                                    <span className="text-[11px] text-slate-500 dark:text-slate-400">
                                      {t("career.cvFormatHint")}
                                    </span>
                                  </>
                                )}
                              </div>
                            </label>
                          )}
                        </div>
                      ) : (
                        <div className="form-group mb-0">
                          <input
                            name="driveCvUrl"
                            type="url"
                            required={formData.cvType === "drive"}
                            value={driveCvUrl}
                            onChange={(e) => setDriveCvUrl(e.target.value)}
                            placeholder={t("career.driveCvPlaceholder")}
                            className="form-input bg-white dark:bg-[#0F1F3D]"
                          />
                          <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
                            {t("career.drivePublicHint")}
                          </p>
                        </div>
                      )}
                    </div>

                    {/* Photo & Certificates */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                      <div className="p-4 sm:p-5 rounded-2xl bg-[#F4F9FF] dark:bg-[#13264A] border border-[#90CAF9]/80 dark:border-[#244785] space-y-3.5 flex flex-col justify-between">
                        <div className="space-y-2.5">
                          <div>
                            <label className="form-label mb-0 text-xs sm:text-sm font-extrabold text-[#0D47A1] dark:text-white">
                              {t("career.photoTitle")}
                            </label>
                            <p className="text-[11px] text-slate-500 dark:text-slate-400">
                              {t("career.photoHint")}
                            </p>
                          </div>

                          <div className="inline-flex bg-white dark:bg-[#0F1F3D] p-1 rounded-xl border border-[#90CAF9]/80 dark:border-[#244785]">
                            <button
                              type="button"
                              onClick={() => handlePhotoModeSwitch("upload")}
                              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                                formData.photoType === "upload"
                                  ? "bg-[#0D47A1] dark:bg-[#2196F3] text-white shadow-2xs"
                                  : "text-[#0D47A1] dark:text-[#90CAF9] hover:bg-[#E3F2FD] dark:hover:bg-[#162C54]"
                              }`}
                            >
                              <Upload className="w-3.5 h-3.5" />
                              <span>{t("career.uploadPhotoTab")}</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => handlePhotoModeSwitch("url")}
                              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                                formData.photoType === "url"
                                  ? "bg-[#0D47A1] dark:bg-[#2196F3] text-white shadow-2xs"
                                  : "text-[#0D47A1] dark:text-[#90CAF9] hover:bg-[#E3F2FD] dark:hover:bg-[#162C54]"
                              }`}
                            >
                              <Link2 className="w-3.5 h-3.5" />
                              <span>{t("career.driveUrlTab")}</span>
                            </button>
                          </div>
                        </div>

                        {formData.photoType === "upload" ? (
                          <div>
                            {uploadedPhoto ? (
                              <div className="bg-white dark:bg-[#0F1F3D] rounded-xl border border-emerald-300 dark:border-emerald-700 p-3 flex items-center justify-between gap-2">
                                <div className="flex items-center gap-2.5 min-w-0">
                                  <img
                                    src={uploadedPhoto.url}
                                    alt="Uploaded Teacher Photo"
                                    className="w-11 h-11 rounded-lg object-cover border border-emerald-300 shrink-0"
                                  />
                                  <div className="min-w-0">
                                    <p className="text-xs font-bold text-[#0D47A1] dark:text-white truncate">
                                      {uploadedPhoto.fileName}
                                    </p>
                                    <p className="text-[11px] text-emerald-700 dark:text-emerald-400 font-semibold flex items-center gap-1">
                                      <CheckCircle2 className="w-3 h-3" />
                                      <span>{t("career.uploadDone")}</span>
                                    </p>
                                  </div>
                                </div>

                                <button
                                  type="button"
                                  onClick={handleRemoveUploadedPhoto}
                                  className="btn-danger py-1 px-2 text-[11px] shrink-0"
                                  title={t("career.replaceBtn")}
                                >
                                  <Trash2 className="w-3 h-3" />
                                </button>
                              </div>
                            ) : (
                              <label
                                className={`block rounded-xl border-2 border-dashed border-[#90CAF9] dark:border-[#244785] bg-white dark:bg-[#0F1F3D] hover:bg-[#E3F2FD]/30 dark:hover:bg-[#162C54] p-4 text-center transition ${
                                  uploadingPhoto
                                    ? "opacity-75 cursor-wait"
                                    : "cursor-pointer"
                                }`}
                              >
                                <input
                                  ref={photoFileInputRef}
                                  type="file"
                                  accept="image/jpeg,image/png,image/webp"
                                  disabled={uploadingPhoto}
                                  onChange={handlePhotoFileChange}
                                  className="hidden"
                                />
                                <div className="flex flex-col items-center gap-1">
                                  {uploadingPhoto ? (
                                    <>
                                      <Loader2 className="w-6 h-6 text-[#2196F3] animate-spin" />
                                      <span className="text-xs font-bold text-[#0D47A1] dark:text-[#90CAF9]">
                                        {t("career.uploadingPhoto")}
                                      </span>
                                    </>
                                  ) : (
                                    <>
                                      <Upload className="w-5 h-5 text-[#2196F3]" />
                                      <span className="text-xs font-bold text-[#0D47A1] dark:text-white">
                                        {t("career.selectPhotoHint")}
                                      </span>
                                      <span className="text-[10px] text-slate-500 dark:text-slate-400">
                                        {t("career.max5Mb")}
                                      </span>
                                    </>
                                  )}
                                </div>
                              </label>
                            )}
                          </div>
                        ) : (
                          <div className="form-group mb-0">
                            <input
                              name="drivePhotoUrl"
                              type="url"
                              value={drivePhotoUrl}
                              onChange={(e) => setDrivePhotoUrl(e.target.value)}
                              placeholder={t("career.photoUrlPlaceholder")}
                              className="form-input bg-white dark:bg-[#0F1F3D] text-xs"
                            />
                          </div>
                        )}
                      </div>

                      <div className="p-4 sm:p-5 rounded-2xl bg-[#F4F9FF] dark:bg-[#13264A] border border-[#90CAF9]/80 dark:border-[#244785] space-y-3.5 flex flex-col justify-between">
                        <div className="space-y-2.5">
                          <div>
                            <label className="form-label mb-0 text-xs sm:text-sm font-extrabold text-[#0D47A1] dark:text-white">
                              {t("career.certTitle")}
                            </label>
                            <p className="text-[11px] text-slate-500 dark:text-slate-400">
                              {t("career.certHint")}
                            </p>
                          </div>

                          <div className="inline-flex bg-white dark:bg-[#0F1F3D] p-1 rounded-xl border border-[#90CAF9]/80 dark:border-[#244785]">
                            <button
                              type="button"
                              onClick={() => handleCertModeSwitch("upload")}
                              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                                formData.certificatesType === "upload"
                                  ? "bg-[#0D47A1] dark:bg-[#2196F3] text-white shadow-2xs"
                                  : "text-[#0D47A1] dark:text-[#90CAF9] hover:bg-[#E3F2FD] dark:hover:bg-[#162C54]"
                              }`}
                            >
                              <Upload className="w-3.5 h-3.5" />
                              <span>{t("career.uploadCertTab")}</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => handleCertModeSwitch("url")}
                              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                                formData.certificatesType === "url"
                                  ? "bg-[#0D47A1] dark:bg-[#2196F3] text-white shadow-2xs"
                                  : "text-[#0D47A1] dark:text-[#90CAF9] hover:bg-[#E3F2FD] dark:hover:bg-[#162C54]"
                              }`}
                            >
                              <Link2 className="w-3.5 h-3.5" />
                              <span>{t("career.driveUrlTab")}</span>
                            </button>
                          </div>
                        </div>

                        {formData.certificatesType === "upload" ? (
                          <div>
                            {uploadedCert ? (
                              <div className="bg-white dark:bg-[#0F1F3D] rounded-xl border border-emerald-300 dark:border-emerald-700 p-3 flex items-center justify-between gap-2">
                                <div className="flex items-center gap-2.5 min-w-0">
                                  <div className="w-9 h-9 rounded-lg bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300 flex items-center justify-center shrink-0">
                                    <Award className="w-4 h-4" />
                                  </div>
                                  <div className="min-w-0">
                                    <p className="text-xs font-bold text-[#0D47A1] dark:text-white truncate">
                                      {uploadedCert.fileName}
                                    </p>
                                    <p className="text-[11px] text-emerald-700 dark:text-emerald-400 font-semibold flex items-center gap-1">
                                      <CheckCircle2 className="w-3 h-3" />
                                      <span>{t("career.uploadDone")}</span>
                                    </p>
                                  </div>
                                </div>

                                <button
                                  type="button"
                                  onClick={handleRemoveUploadedCert}
                                  className="btn-danger py-1 px-2 text-[11px] shrink-0"
                                  title={t("career.replaceBtn")}
                                >
                                  <Trash2 className="w-3 h-3" />
                                </button>
                              </div>
                            ) : (
                              <label
                                className={`block rounded-xl border-2 border-dashed border-[#90CAF9] dark:border-[#244785] bg-white dark:bg-[#0F1F3D] hover:bg-[#E3F2FD]/30 dark:hover:bg-[#162C54] p-4 text-center transition ${
                                  uploadingCert
                                    ? "opacity-75 cursor-wait"
                                    : "cursor-pointer"
                                }`}
                              >
                                <input
                                  ref={certFileInputRef}
                                  type="file"
                                  accept="application/pdf,.pdf,image/jpeg,image/png,image/webp"
                                  disabled={uploadingCert}
                                  onChange={handleCertFileChange}
                                  className="hidden"
                                />
                                <div className="flex flex-col items-center gap-1">
                                  {uploadingCert ? (
                                    <>
                                      <Loader2 className="w-6 h-6 text-[#2196F3] animate-spin" />
                                      <span className="text-xs font-bold text-[#0D47A1] dark:text-[#90CAF9]">
                                        {t("career.uploadingCert")}
                                      </span>
                                    </>
                                  ) : (
                                    <>
                                      <Award className="w-5 h-5 text-[#2196F3]" />
                                      <span className="text-xs font-bold text-[#0D47A1] dark:text-white">
                                        {t("career.selectCertHint")}
                                      </span>
                                      <span className="text-[10px] text-slate-500 dark:text-slate-400">
                                        {t("career.max10Mb")}
                                      </span>
                                    </>
                                  )}
                                </div>
                              </label>
                            )}
                          </div>
                        ) : (
                          <div className="form-group mb-0">
                            <input
                              name="driveCertUrl"
                              type="url"
                              value={driveCertUrl}
                              onChange={(e) => setDriveCertUrl(e.target.value)}
                              placeholder={t("career.certUrlPlaceholder")}
                              className="form-input bg-white dark:bg-[#0F1F3D] text-xs"
                            />
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* SECTION C: Teacher Readiness Questionnaire */}
                  <div className="space-y-5 pt-2">
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#90CAF9]/40 dark:border-[#1E3A6D] pb-2.5">
                      <div className="flex items-center gap-2.5">
                        <span className="w-7 h-7 rounded-lg bg-[#0D47A1] dark:bg-[#2196F3] text-white text-xs font-extrabold flex items-center justify-center">
                          {formatNumber("03")}
                        </span>
                        <h3 className="text-base sm:text-lg font-extrabold text-[#0D47A1] dark:text-white">
                          {t("career.sec3Title")}
                        </h3>
                      </div>
                      <span className="text-[11px] text-[#0D47A1] dark:text-[#90CAF9] bg-[#E3F2FD] dark:bg-[#162C54] border border-[#90CAF9]/70 dark:border-[#244785] px-3 py-0.5 rounded-full font-bold">
                        {t("career.sec3Badge")}
                      </span>
                    </div>

                    <div className="form-group">
                      <label className="form-label">
                        {t("career.q1Hours")} *
                      </label>
                      <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5 pt-1">
                        {siteConfig.teacherQuestionnaire.hoursAvailable.map(
                          (opt) => (
                            <button
                              type="button"
                              key={opt}
                              onClick={() =>
                                setFormData({
                                  ...formData,
                                  hoursAvailable: opt,
                                })
                              }
                              className={`p-2.5 rounded-xl text-xs font-bold border transition text-center cursor-pointer ${
                                formData.hoursAvailable === opt
                                  ? "bg-[#0D47A1] dark:bg-[#2196F3] text-white border-[#0D47A1] dark:border-[#2196F3] shadow-2xs"
                                  : "bg-[#F4F9FF] dark:bg-[#13264A] border-[#90CAF9]/70 dark:border-[#244785] text-slate-700 dark:text-slate-200 hover:bg-[#E3F2FD] dark:hover:bg-[#1A3566]"
                              }`}
                            >
                              {opt}
                            </button>
                          )
                        )}
                      </div>
                    </div>

                    <div className="form-group">
                      <label className="form-label">
                        {t("career.q2Devices")} *
                      </label>
                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 pt-1">
                        {siteConfig.teacherQuestionnaire.devices.map((dev) => {
                          const selected = formData.devices.includes(dev);
                          return (
                            <button
                              type="button"
                              key={dev}
                              onClick={() =>
                                handleMultiSelectToggle("devices", dev)
                              }
                              className={`p-2.5 rounded-xl text-xs font-semibold border flex items-center justify-between transition cursor-pointer ${
                                selected
                                  ? "bg-[#E3F2FD] dark:bg-[#162C54] text-[#0D47A1] dark:text-[#90CAF9] border-[#2196F3] font-bold"
                                  : "bg-white dark:bg-[#0F1F3D] border-[#90CAF9]/70 dark:border-[#244785] text-slate-600 dark:text-slate-300 hover:bg-[#F8FBFF] dark:hover:bg-[#13264A]"
                              }`}
                            >
                              <span>{dev}</span>
                              {selected ? (
                                <CheckCircle2 className="w-3.5 h-3.5 text-[#2196F3]" />
                              ) : null}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                      <div className="form-group">
                        <label className="form-label">
                          {t("career.q3Internet")} *
                        </label>
                        <select
                          name="internetQuality"
                          value={formData.internetQuality}
                          onChange={handleChange}
                          className="form-select"
                        >
                          {siteConfig.teacherQuestionnaire.internetQuality.map(
                            (iq) => (
                              <option key={iq} value={iq}>
                                {iq}
                              </option>
                            )
                          )}
                        </select>
                      </div>

                      <div className="form-group">
                        <label className="form-label">
                          {t("career.q4Environment")} *
                        </label>
                        <select
                          name="environment"
                          value={formData.environment}
                          onChange={handleChange}
                          className="form-select"
                        >
                          {siteConfig.teacherQuestionnaire.environment.map(
                            (env) => (
                              <option key={env} value={env}>
                                {env}
                              </option>
                            )
                          )}
                        </select>
                      </div>
                    </div>

                    <div className="form-group">
                      <label className="form-label">
                        {t("career.q5TechSkills")}
                      </label>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                        {siteConfig.teacherQuestionnaire.techSkills.map(
                          (skill) => {
                            const selected =
                              formData.techSkills.includes(skill);
                            return (
                              <button
                                type="button"
                                key={skill}
                                onClick={() =>
                                  handleMultiSelectToggle("techSkills", skill)
                                }
                                className={`p-2.5 rounded-xl text-xs font-medium border flex items-center justify-between text-start transition cursor-pointer ${
                                  selected
                                    ? "bg-[#E3F2FD] dark:bg-[#162C54] text-[#0D47A1] dark:text-[#90CAF9] border-[#2196F3] font-bold"
                                    : "bg-white dark:bg-[#0F1F3D] border-[#90CAF9]/70 dark:border-[#244785] text-slate-600 dark:text-slate-300 hover:bg-[#F8FBFF] dark:hover:bg-[#13264A]"
                                }`}
                              >
                                <span>{skill}</span>
                                {selected && (
                                  <CheckCircle2 className="w-3.5 h-3.5 text-[#2196F3] shrink-0" />
                                )}
                              </button>
                            );
                          }
                        )}
                      </div>
                    </div>

                    <div className="form-group">
                      <label className="form-label">
                        {t("career.q6SpecialSkills")}
                      </label>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                        {siteConfig.teacherQuestionnaire.specialSkills.map(
                          (skill) => {
                            const selected =
                              formData.specialSkills.includes(skill);
                            return (
                              <button
                                type="button"
                                key={skill}
                                onClick={() =>
                                  handleMultiSelectToggle(
                                    "specialSkills",
                                    skill
                                  )
                                }
                                className={`p-2.5 rounded-xl text-xs font-medium border flex items-center justify-between text-start transition cursor-pointer ${
                                  selected
                                    ? "bg-[#E3F2FD] dark:bg-[#162C54] text-[#0D47A1] dark:text-[#90CAF9] border-[#2196F3] font-bold"
                                    : "bg-white dark:bg-[#0F1F3D] border-[#90CAF9]/70 dark:border-[#244785] text-slate-600 dark:text-slate-300 hover:bg-[#F8FBFF] dark:hover:bg-[#13264A]"
                                }`}
                              >
                                <span>{skill}</span>
                                {selected && (
                                  <CheckCircle2 className="w-3.5 h-3.5 text-[#2196F3] shrink-0" />
                                )}
                              </button>
                            );
                          }
                        )}
                      </div>
                    </div>

                    <div className="form-group">
                      <label className="form-label">
                        {t("career.q7Multicultural")} *
                      </label>
                      <div className="flex flex-wrap gap-2.5 pt-1">
                        {siteConfig.teacherQuestionnaire.multiculturalComfort.map(
                          (ans) => (
                            <button
                              type="button"
                              key={ans}
                              onClick={() =>
                                setFormData({
                                  ...formData,
                                  multiculturalComfort: ans,
                                })
                              }
                              className={`px-5 py-2.5 rounded-xl text-xs font-bold border transition cursor-pointer ${
                                formData.multiculturalComfort === ans
                                  ? "bg-[#0D47A1] dark:bg-[#2196F3] text-white border-[#0D47A1] dark:border-[#2196F3]"
                                  : "bg-white dark:bg-[#0F1F3D] border-[#90CAF9]/70 dark:border-[#244785] text-slate-700 dark:text-slate-200 hover:bg-[#E3F2FD] dark:hover:bg-[#162C54]"
                              }`}
                            >
                              {ans}
                            </button>
                          )
                        )}
                      </div>
                    </div>
                  </div>

                  {/* SECTION D: Policy Agreement & Submit Area */}
                  <div className="pt-5 border-t border-[#90CAF9]/50 dark:border-[#1E3A6D] space-y-5">
                    <div className="p-4 sm:p-5 bg-[#F4F9FF] dark:bg-[#13264A] border border-[#90CAF9]/80 dark:border-[#244785] rounded-2xl space-y-2">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                        <label className="flex items-start gap-2.5 cursor-pointer text-xs sm:text-sm font-bold text-[#0D47A1] dark:text-[#90CAF9]">
                          <input
                            name="policyAgreed"
                            type="checkbox"
                            checked={formData.policyAgreed}
                            onChange={handleChange}
                            className="w-4 h-4 rounded text-[#2196F3] focus:ring-[#90CAF9] mt-0.5 cursor-pointer"
                          />
                          <span>
                            {t("career.policyAgreeText", {
                              brand: t("brand.short"),
                            })}{" "}
                            *
                          </span>
                        </label>

                        <button
                          type="button"
                          onClick={() => setShowPolicyModal(true)}
                          className="inline-flex items-center gap-1.5 rounded-lg bg-white dark:bg-[#0F1F3D] border border-[#90CAF9] dark:border-[#244785] px-3 py-1.5 text-xs font-bold text-[#0D47A1] dark:text-[#90CAF9] hover:bg-[#E3F2FD] dark:hover:bg-[#1A3566] self-start sm:self-auto shrink-0 cursor-pointer transition"
                        >
                          <FileText className="w-3.5 h-3.5 text-[#2196F3]" />
                          <span>{t("career.readPolicyBtn")}</span>
                        </button>
                      </div>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 ps-6">
                        {t("career.policyNote")}
                      </p>
                    </div>

                    <div className="flex justify-end">
                      <button
                        type="submit"
                        disabled={submitting}
                        className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#0D47A1] to-[#2196F3] px-9 py-3.5 text-sm font-bold text-white shadow-lg shadow-[#0D47A1]/20 transition-all duration-200 hover:shadow-xl hover:-translate-y-0.5 cursor-pointer disabled:opacity-60"
                      >
                        <Send className="w-4 h-4 rtl:rotate-180" />
                        <span>
                          {submitting
                            ? t("common.submitting")
                            : t("career.submitApp")}
                        </span>
                      </button>
                    </div>
                  </div>
                </form>
              </div>
            )}
          </div>
        </div>
      </main>

      {/* Interactive Modal Teacher Recruitment Policy Review */}
      {showPolicyModal && policy && (
        <div className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-200">
          <div className="bg-white dark:bg-[#0F1F3D] rounded-3xl border border-[#90CAF9]/80 dark:border-[#244785] max-w-3xl w-full space-y-5 p-6 sm:p-8 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-[#90CAF9]/50 dark:border-[#1E3A6D]">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E3F2FD] dark:bg-[#162C54] px-3 py-0.5 text-xs font-bold text-[#0D47A1] dark:text-[#90CAF9]">
                    <ShieldCheck className="w-3.5 h-3.5 text-[#2196F3]" />
                    <span>{t("career.readPolicyBtn")}</span>
                  </span>
                </div>
                <h3 className="text-lg sm:text-xl font-extrabold text-[#0D47A1] dark:text-white">
                  {lang === "bn" ? policy.titleBn : t("career.readPolicyBtn")}
                </h3>
              </div>
              <button
                onClick={() => setShowPolicyModal(false)}
                className="text-slate-400 hover:text-slate-700 dark:hover:text-white p-1.5 rounded-xl hover:bg-slate-100 dark:hover:bg-[#162C54] transition-colors cursor-pointer"
                aria-label={t("common.close")}
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="rounded-2xl bg-[#F4F9FF] dark:bg-[#13264A] border border-[#90CAF9]/70 dark:border-[#244785] p-4 flex items-start gap-3">
              <Quote className="w-5 h-5 text-[#2196F3] shrink-0 mt-0.5" />
              <p className="text-xs sm:text-sm font-medium text-[#0D47A1] dark:text-slate-200 leading-relaxed">
                {policy.leadStatement}
              </p>
            </div>

            <p className="text-xs sm:text-sm font-bold text-[#0D47A1] dark:text-[#90CAF9]">
              {policy.leadIn}
            </p>

            <div className="space-y-2.5 max-h-[48vh] overflow-y-auto pe-1">
              {policy.points.map((pt, idx) => (
                <div
                  key={pt.id || idx}
                  className="flex items-start gap-3 rounded-xl bg-white dark:bg-[#13264A] border border-[#90CAF9]/50 dark:border-[#244785] p-3"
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

            <div className="pt-3 border-t border-[#90CAF9]/40 dark:border-[#1E3A6D] flex flex-wrap items-center justify-between gap-3">
              <span className="text-[11px] text-slate-500 dark:text-slate-400">
                {t("career.policyModalHint")}
              </span>
              <button
                type="button"
                onClick={() => {
                  setFormData((prev) => ({ ...prev, policyAgreed: true }));
                  setShowPolicyModal(false);
                }}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#0D47A1] dark:bg-[#2196F3] hover:bg-[#2196F3] dark:hover:bg-[#1976D2] text-white text-xs py-2.5 px-6 font-bold transition cursor-pointer"
              >
                {t("career.agreePolicyBtn")}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
