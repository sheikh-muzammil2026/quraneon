"use client";

import { useState, useRef, useMemo } from "react";
import Link from "next/link";
import { useReactToPrint } from "react-to-print";
import {
  Award,
  Printer,
  UserCheck,
  RefreshCw,
  RotateCcw,
  Sparkles,
  FileText,
  RectangleHorizontal,
  RectangleVertical,
  Search,
  CheckCircle2,
  Save,
  Trash2,
  ExternalLink,
  Loader2,
  ShieldCheck,
} from "lucide-react";
import { toast } from "react-toastify";
import { resolveApiMessage } from "@/lib/toast-utils";
import { siteConfig } from "@/config/siteConfig";
import { buildApiUrl, buildClientAuthHeaders } from "@/lib/api-client";
import { useLanguage } from "@/context/LanguageContext";
import CertificateTemplate from "@/components/dashboard/CertificateTemplate";

const GRADE_PRESETS = [
  "Mumtaz (A+ / Distinction)",
  "Jayyid Jiddan (A / Very Good)",
  "Jayyid (B+ / Good)",
  "Maqbul (Pass)",
  "Completed with Excellence",
];

function getTodayIsoDate() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export default function AdminCertificatesClient({
  initialEnrollments = [],
  initialStudents = [],
  initialCertificates = [],
  initialNextSerial = "",
}) {
  const { lang, t, formatNumber } = useLanguage();
  const certificateRef = useRef(null);
  const seqRef = useRef(101);

  const defaultToday = useMemo(() => getTodayIsoDate(), []);

  const [orientation, setOrientation] = useState("landscape"); // "landscape" | "portrait"
  const [issuedCertificates, setIssuedCertificates] = useState(
    Array.isArray(initialCertificates) ? initialCertificates : []
  );
  const [nextSerialPreview, setNextSerialPreview] = useState(
    initialNextSerial || `${siteConfig.certificates.idPrefix}-CERT-${new Date().getFullYear()}-0001`
  );
  const [issuing, setIssuing] = useState(false);
  const [deletingCertId, setDeletingCertId] = useState(null);
  const [registrySearch, setRegistrySearch] = useState("");
  const students = useMemo(() => {
    const merged = [];
    const seenKeys = new Set();

    if (Array.isArray(initialEnrollments)) {
      initialEnrollments.forEach((enr, idx) => {
        const key = `enr-${enr._id || idx}`;
        if (!seenKeys.has(key)) {
          seenKeys.add(key);
          merged.push({
            key,
            source: "enrollment",
            name: enr.userName || "",
            fatherName: enr.fatherName || "",
            motherName: enr.motherName || "",
            studentId: enr.studentId || "",
            email: enr.userEmail || "",
            courseName: enr.courseTitle || "",
            status: enr.status || "pending",
          });
        }
      });
    }

    if (Array.isArray(initialStudents)) {
      initialStudents.forEach((u, idx) => {
        const emailLower = (u.email || "").toLowerCase();
        const alreadyInEnrollments = merged.some(
          (m) => m.email && m.email.toLowerCase() === emailLower
        );
        if (!alreadyInEnrollments) {
          const key = `usr-${u._id || u.id || idx}`;
          merged.push({
            key,
            source: "user",
            name: u.name || "",
            fatherName: u.fatherName || "",
            motherName: u.motherName || "",
            studentId: u.studentId || "",
            email: u.email || "",
            courseName: "",
            status: u.status || "active",
          });
        }
      });
    }

    return merged;
  }, [initialEnrollments, initialStudents]);

  const loadingStudents = false;
  const [studentSearch, setStudentSearch] = useState("");
  const [selectedStudentKey, setSelectedStudentKey] = useState("");

  const defaultCourseTitle = useMemo(() => {
    const first = siteConfig.courses[0];
    if (!first) return "";
    if (lang === "bn") return `${first.titleEn} (${first.titleBn})`;
    return first.titleEn;
  }, [lang]);

  const [formData, setFormData] = useState(() => ({
    studentName: "",
    studentNameAr: "",
    fatherName: "",
    motherName: "",
    studentId: "0401",
    studentEmail: "",
    courseName: siteConfig.courses[0]?.titleEn || "",
    courseNameAr: "برنامج القرآن الكريم والعلوم الإسلامية",
    completionDate: defaultToday,
    grade: GRADE_PRESETS[0],
    gradeAr: "ممتاز مع مرتبة الشرف",
    certificateId:
      initialNextSerial ||
      `${siteConfig.certificates.idPrefix}-CERT-${new Date().getFullYear()}-0001`,
    certificateHeading: "CERTIFICATE OF COMPLETION",
    certificateHeadingAr: "شهادة إتمام وتقدير",
    citationText: "",
    citationTextAr: "",
    signatoryName: siteConfig.identity.leadership.chairman.nameEn,
    signatoryRole: `${siteConfig.identity.leadership.chairman.roleEn} / Principal`,
    coordinatorName: "Academic Controller",
  }));

  const filteredStudents = useMemo(() => {
    const q = studentSearch.trim().toLowerCase();
    if (!q) return students;
    return students.filter(
      (s) =>
        (s.name || "").toLowerCase().includes(q) ||
        (s.studentId || "").toLowerCase().includes(q) ||
        (s.email || "").toLowerCase().includes(q) ||
        (s.courseName || "").toLowerCase().includes(q)
    );
  }, [students, studentSearch]);

  const handleSelectStudent = (studentKey) => {
    setSelectedStudentKey(studentKey);
    const found = students.find((s) => s.key === studentKey);
    if (!found) return;

    const year = new Date().getFullYear();
    const idToken = (found.studentId || String(seqRef.current++)).replace(/[^A-Za-z0-9]/g, "");

    setFormData((prev) => ({
      ...prev,
      studentName: found.name || prev.studentName,
      fatherName: found.fatherName || "",
      motherName: found.motherName || "",
      studentId: found.studentId || prev.studentId,
      studentEmail: found.email || "",
      courseName: found.courseName || prev.courseName,
      certificateId: nextSerialPreview || `${siteConfig.certificates.idPrefix}-CERT-${year}-${idToken || "0001"}`,
    }));

    toast.success(t("certificates.autoFilledToast", { name: found.name }));
  };

  const handleIssueAndPersist = async () => {
    if (!formData.studentName.trim()) {
      toast.error(t("certificates.errStudentNameReq"));
      return;
    }
    setIssuing(true);
    try {
      const res = await fetch(buildApiUrl("/api/certificates"), {
        method: "POST",
        headers: buildClientAuthHeaders(),
        body: JSON.stringify({ ...formData, orientation }),
      });
      const json = await res.json().catch(() => ({}));
      if (res.ok && json.success && json.certificate) {
        const saved = json.certificate;
        setIssuedCertificates((prev) => [saved, ...prev]);
        if (json.nextSerialPreview) setNextSerialPreview(json.nextSerialPreview);
        setFormData((prev) => ({
          ...prev,
          certificateId: saved.serialNumber,
          serialNumber: saved.serialNumber,
        }));
        toast.success(
          t("certificates.issuedSavedToast", { serial: saved.serialNumber })
        );
      } else {
        toast.error(resolveApiMessage(json.message, t("finance.serverError"), t));
      }
    } catch {
      toast.error(t("finance.serverError"));
    } finally {
      setIssuing(false);
    }
  };

  const handleDeleteIssued = async (certId) => {
    setDeletingCertId(certId);
    try {
      const res = await fetch(buildApiUrl(`/api/certificates/${certId}`), {
        method: "DELETE",
        headers: buildClientAuthHeaders(),
      });
      const json = await res.json().catch(() => ({}));
      if (res.ok && json.success) {
        setIssuedCertificates((prev) => prev.filter((c) => c._id !== certId));
        toast.success(t("certificates.deletedToast"));
      } else {
        toast.error(resolveApiMessage(json.message, t("finance.serverError"), t));
      }
    } catch {
      toast.error(t("finance.serverError"));
    } finally {
      setDeletingCertId(null);
    }
  };

  const handleLoadIssuedToPreview = (cert) => {
    setOrientation(cert.orientation === "portrait" ? "portrait" : "landscape");
    setFormData({
      studentName: cert.studentName || "",
      studentNameAr: cert.studentNameAr || "",
      fatherName: cert.fatherName || "",
      motherName: cert.motherName || "",
      studentId: cert.studentId || "",
      studentEmail: cert.studentEmail || "",
      courseName: cert.courseName || "",
      courseNameAr: cert.courseNameAr || "",
      completionDate: cert.completionDate || defaultToday,
      grade: cert.grade || GRADE_PRESETS[0],
      gradeAr: cert.gradeAr || "ممتاز مع مرتبة الشرف",
      certificateId: cert.serialNumber || cert.certificateId || "",
      serialNumber: cert.serialNumber || cert.certificateId || "",
      certificateHeading: cert.certificateHeading || "CERTIFICATE OF COMPLETION",
      certificateHeadingAr: cert.certificateHeadingAr || "شهادة إتمام وتقدير",
      citationText: cert.citationText || "",
      citationTextAr: cert.citationTextAr || "",
      signatoryName: cert.signatoryName || siteConfig.identity.leadership.chairman.nameEn,
      signatoryRole: cert.signatoryRole || `${siteConfig.identity.leadership.chairman.roleEn} / Principal`,
      coordinatorName: cert.coordinatorName || "Academic Controller",
    });
    toast.info(t("certificates.loadedForReprint", { serial: cert.serialNumber }));
  };

  const filteredRegistry = useMemo(() => {
    const q = registrySearch.trim().toLowerCase();
    if (!q) return issuedCertificates;
    return issuedCertificates.filter(
      (c) =>
        String(c.serialNumber || "").toLowerCase().includes(q) ||
        String(c.studentName || "").toLowerCase().includes(q) ||
        String(c.studentId || "").toLowerCase().includes(q) ||
        String(c.courseName || "").toLowerCase().includes(q)
    );
  }, [issuedCertificates, registrySearch]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleGenerateCertId = () => {
    seqRef.current += 1;
    const year = new Date().getFullYear();
    const rollPart = (formData.studentId || "0401").replace(/[^A-Za-z0-9]/g, "");
    setFormData((prev) => ({
      ...prev,
      certificateId: `${siteConfig.certificates.idPrefix}-${year}-${rollPart}-${seqRef.current}`,
    }));
  };

  const handleReset = () => {
    setSelectedStudentKey("");
    setFormData({
      studentName: "",
      fatherName: "",
      motherName: "",
      studentId: "0401",
      courseName: defaultCourseTitle,
      completionDate: defaultToday,
      grade: GRADE_PRESETS[0],
      certificateId: `${siteConfig.certificates.idPrefix}-${new Date().getFullYear()}-0401`,
      certificateHeading: "",
      citationText: "",
      signatoryName: siteConfig.identity.leadership.chairman.nameEn,
      signatoryRole: `${siteConfig.identity.leadership.chairman.roleEn} / Principal`,
      coordinatorName: "Academic Controller",
    });
  };

  const pageStyle = useMemo(() => {
    return `
      @page {
        size: A4 ${orientation};
        margin: 0mm !important;
      }
      @media print {
        html, body {
          margin: 0 !important;
          padding: 0 !important;
          width: ${orientation === "landscape" ? "297mm" : "210mm"} !important;
          height: ${orientation === "landscape" ? "210mm" : "297mm"} !important;
          background: #FFFFFF !important;
          -webkit-print-color-adjust: exact !important;
          print-color-adjust: exact !important;
        }
        .certificate-print-root {
          margin: 0 !important;
          transform: none !important;
          box-shadow: none !important;
          page-break-after: avoid !important;
          page-break-inside: avoid !important;
        }
      }
    `;
  }, [orientation]);

  const handlePrint = useReactToPrint({
    contentRef: certificateRef,
    documentTitle: `Certificate-${formData.certificateId || siteConfig.certificates.documentTitleFallback}`,
    pageStyle,
    onAfterPrint: () => {
      toast.success(t("certificates.printDoneToast"));
    },
  });

  const onTriggerPrint = () => {
    if (!formData.studentName.trim()) {
      toast.error(t("certificates.errStudentNameReq"));
      return;
    }
    handlePrint();
  };

  const courseOptions = useMemo(() => {
    const list = siteConfig.courses.map((c) =>
      lang === "bn" ? `${c.titleEn} (${c.titleBn})` : c.titleEn
    );
    siteConfig.programs.forEach((p) => {
      list.push(lang === "bn" ? p.titleBn : p.titleEn || p.titleBn);
    });
    return list;
  }, [lang]);

  const previewFormatLabel =
    orientation === "landscape"
      ? `${t("certificates.landscapeBtn")} — 297×210 mm`
      : `${t("certificates.portraitBtn")} — 210×297 mm`;

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 print:hidden">
        <div>
          <div className="flex items-center gap-2">
            <Link
              href="/dashboard/admin"
              className="text-xs font-bold text-[#2196F3] dark:text-[#64B5F6] hover:underline"
            >
              {t("sidebar.adminDashboard")}
            </Link>
            <span className="text-slate-400 dark:text-slate-500">/</span>
            <span className="text-xs font-bold text-[#0D47A1] dark:text-[#90CAF9]">
              {t("certificates.breadcrumb")}
            </span>
          </div>
          <h1 className="text-2xl font-extrabold text-[#0D47A1] dark:text-white mt-1 flex items-center gap-2">
            <Award className="w-6 h-6 text-[#2196F3] dark:text-[#64B5F6]" />
            <span>{t("certificates.title")}</span>
          </h1>
          <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
            {t("certificates.subtitle")}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex bg-white dark:bg-[#0F1F3D] p-1 rounded-xl border border-[#90CAF9]/70 dark:border-[#1E3A6D] shadow-2xs">
            <button
              type="button"
              onClick={() => setOrientation("landscape")}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                orientation === "landscape"
                  ? "bg-[#0D47A1] dark:bg-[#2196F3] text-white"
                  : "text-[#0D47A1] dark:text-[#90CAF9] hover:bg-[#E3F2FD] dark:hover:bg-[#162C54]"
              }`}
            >
              <RectangleHorizontal className="w-3.5 h-3.5" />
              <span>{t("certificates.landscapeBtn")}</span>
            </button>
            <button
              type="button"
              onClick={() => setOrientation("portrait")}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                orientation === "portrait"
                  ? "bg-[#0D47A1] dark:bg-[#2196F3] text-white"
                  : "text-[#0D47A1] dark:text-[#90CAF9] hover:bg-[#E3F2FD] dark:hover:bg-[#162C54]"
              }`}
            >
              <RectangleVertical className="w-3.5 h-3.5" />
              <span>{t("certificates.portraitBtn")}</span>
            </button>
          </div>

          <button
            type="button"
            onClick={onTriggerPrint}
            className="btn-primary py-2.5 px-5 text-xs shadow-sm"
          >
            <Printer className="w-4 h-4" />
            <span>{t("certificates.printSaveBtn")}</span>
          </button>
        </div>
      </div>

      {/* Main Split: Left Form + Right Live A4 Preview */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Left: Recipient Form & Student Auto-Fill */}
        <div className="xl:col-span-5 space-y-5 print:hidden">
          {/* Auto-Fill from Existing Student Records */}
          <div className="card-white space-y-3 p-5!">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-sm font-extrabold text-[#0D47A1] dark:text-white flex items-center gap-1.5">
                <UserCheck className="w-4 h-4 text-[#2196F3] dark:text-[#64B5F6]" />
                <span>{t("certificates.autoFillHeading")}</span>
              </h2>
              <span className="text-[11px] font-bold text-[#2196F3] dark:text-[#90CAF9] bg-[#E3F2FD] dark:bg-[#162C54] px-2 py-0.5 rounded-full">
                {loadingStudents
                  ? t("common.loading")
                  : t("certificates.studentsCount", { count: formatNumber(students.length) })}
              </span>
            </div>

            {students.length > 0 ? (
              <div className="space-y-2.5">
                <div className="relative">
                  <Search className="w-3.5 h-3.5 text-slate-400 absolute start-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={studentSearch}
                    onChange={(e) => setStudentSearch(e.target.value)}
                    placeholder={t("certificates.searchStudentPlaceholder")}
                    className="form-input ps-8 py-2"
                  />
                </div>
                <select
                  value={selectedStudentKey}
                  onChange={(e) => handleSelectStudent(e.target.value)}
                  className="form-select font-semibold text-[#0D47A1] dark:text-slate-100"
                >
                  <option value="">{t("certificates.selectStudentOption")}</option>
                  {filteredStudents.map((s) => (
                    <option key={s.key} value={s.key}>
                      {s.name}
                      {s.studentId ? ` (ID: ${s.studentId})` : ""}
                      {s.courseName ? ` — ${s.courseName}` : ""}
                    </option>
                  ))}
                </select>
              </div>
            ) : (
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {loadingStudents
                  ? t("certificates.loadingStudents")
                  : t("certificates.noStudentsFound")}
              </p>
            )}
          </div>

          {/* Certificate Details Form */}
          <div className="card-white space-y-4 p-5!">
            <div className="flex items-center justify-between border-b border-[#90CAF9]/40 dark:border-[#1E3A6D] pb-3">
              <h2 className="text-sm font-extrabold text-[#0D47A1] dark:text-white flex items-center gap-1.5">
                <FileText className="w-4 h-4 text-[#2196F3] dark:text-[#64B5F6]" />
                <span>{t("certificates.formHeading")}</span>
              </h2>
              <button
                type="button"
                onClick={handleReset}
                className="text-[11px] font-bold text-slate-500 dark:text-slate-400 hover:text-[#0D47A1] dark:hover:text-[#90CAF9] inline-flex items-center gap-1 cursor-pointer"
              >
                <RotateCcw className="w-3 h-3" />
                <span>{t("common.reset")}</span>
              </button>
            </div>

            <div className="space-y-3.5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="form-label">{t("certificates.studentFullNameLabel")}</label>
                  <input
                    name="studentName"
                    type="text"
                    value={formData.studentName}
                    onChange={handleChange}
                    placeholder={t("certificates.studentNamePlaceholder")}
                    className="form-input"
                  />
                </div>
                <div>
                  <label className="form-label">{t("certificates.studentNameArLabel")}</label>
                  <input
                    name="studentNameAr"
                    type="text"
                    dir="rtl"
                    value={formData.studentNameAr || ""}
                    onChange={handleChange}
                    placeholder={t("certificates.studentNameArPh")}
                    className="form-input font-arabic"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="form-label">{t("certificates.fatherNameLabel")}</label>
                  <input
                    name="fatherName"
                    type="text"
                    value={formData.fatherName}
                    onChange={handleChange}
                    placeholder={t("certificates.fatherNamePlaceholder")}
                    className="form-input"
                  />
                </div>
                <div>
                  <label className="form-label">{t("certificates.motherNameLabel")}</label>
                  <input
                    name="motherName"
                    type="text"
                    value={formData.motherName}
                    onChange={handleChange}
                    placeholder={t("certificates.motherNamePlaceholder")}
                    className="form-input"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="form-label">{t("certificates.rollIdLabel")}</label>
                  <input
                    name="studentId"
                    type="text"
                    dir="ltr"
                    value={formData.studentId}
                    onChange={handleChange}
                    placeholder={t("certificates.rollIdPlaceholder")}
                    className="form-input font-mono font-bold"
                  />
                </div>
                <div>
                  <label className="form-label">{t("certificates.certIdLabel")}</label>
                  <div className="flex gap-1.5">
                    <input
                      name="certificateId"
                      type="text"
                      dir="ltr"
                      value={formData.certificateId}
                      onChange={handleChange}
                      placeholder={siteConfig.certificates.placeholderCertificateId}
                      className="form-input font-mono font-bold"
                    />
                    <button
                      type="button"
                      onClick={handleGenerateCertId}
                      title={t("certificates.generateIdTitle")}
                      className="px-2.5 rounded-lg border border-[#90CAF9] dark:border-[#1E3A6D] bg-[#E3F2FD] dark:bg-[#162C54] text-[#0D47A1] dark:text-[#90CAF9] hover:bg-[#0D47A1] dark:hover:bg-[#2196F3] hover:text-white transition cursor-pointer shrink-0"
                    >
                      <RefreshCw className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="form-label">{t("certificates.courseClassLabel")}</label>
                  <input
                    name="courseName"
                    list="qk-course-presets"
                    type="text"
                    value={formData.courseName}
                    onChange={handleChange}
                    placeholder={t("certificates.courseClassPlaceholder")}
                    className="form-input"
                  />
                  <datalist id="qk-course-presets">
                    {courseOptions.map((c) => (
                      <option key={c} value={c} />
                    ))}
                  </datalist>
                </div>
                <div>
                  <label className="form-label">{t("certificates.courseNameArLabel")}</label>
                  <input
                    name="courseNameAr"
                    type="text"
                    dir="rtl"
                    value={formData.courseNameAr || ""}
                    onChange={handleChange}
                    placeholder={t("certificates.courseNameArPh")}
                    className="form-input font-arabic"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="form-label">{t("certificates.gradeLabel")}</label>
                  <input
                    name="grade"
                    list="qk-grade-presets"
                    type="text"
                    value={formData.grade}
                    onChange={handleChange}
                    placeholder={t("certificates.gradePlaceholder")}
                    className="form-input"
                  />
                  <datalist id="qk-grade-presets">
                    {GRADE_PRESETS.map((g) => (
                      <option key={g} value={g} />
                    ))}
                  </datalist>
                </div>
                <div>
                  <label className="form-label">{t("certificates.gradeArLabel")}</label>
                  <input
                    name="gradeAr"
                    type="text"
                    dir="rtl"
                    value={formData.gradeAr || ""}
                    onChange={handleChange}
                    placeholder={t("certificates.gradeArPh")}
                    className="form-input font-arabic"
                  />
                </div>
              </div>

              <div>
                <label className="form-label">{t("certificates.completionDateLabel")}</label>
                <input
                  name="completionDate"
                  type="date"
                  value={formData.completionDate}
                  onChange={handleChange}
                  className="form-input"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="form-label">{t("certificates.signatoryLabel")}</label>
                  <input
                    name="signatoryName"
                    type="text"
                    value={formData.signatoryName}
                    onChange={handleChange}
                    className="form-input"
                  />
                </div>
                <div>
                  <label className="form-label">{t("certificates.designationLabel")}</label>
                  <input
                    name="signatoryRole"
                    type="text"
                    value={formData.signatoryRole}
                    onChange={handleChange}
                    className="form-input"
                  />
                </div>
              </div>

              <div>
                <label className="form-label">{t("certificates.citationLabel")}</label>
                <textarea
                  name="citationText"
                  rows={2}
                  value={formData.citationText}
                  onChange={handleChange}
                  placeholder={t("certificates.tplDefaultCitation")}
                  className="form-textarea"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <button
                  type="button"
                  disabled={issuing}
                  onClick={handleIssueAndPersist}
                  className="bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold w-full py-3 px-4 text-xs rounded-xl inline-flex items-center justify-center gap-1.5 transition cursor-pointer disabled:opacity-60"
                >
                  {issuing ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Save className="w-4 h-4" />
                  )}
                  <span>{t("certificates.issuePersistBtn")}</span>
                </button>
                <button
                  type="button"
                  onClick={onTriggerPrint}
                  className="btn-primary w-full py-3 text-xs rounded-xl"
                >
                  <Printer className="w-4 h-4" />
                  <span>{t("certificates.printFullBtn")}</span>
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Right: Live Scaled A4 Preview */}
        <div className="xl:col-span-7 space-y-3">
          <div className="card-white p-4! space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#90CAF9]/40 dark:border-[#1E3A6D] pb-3 print:hidden">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-[#2196F3] dark:text-[#64B5F6]" />
                <span className="text-xs font-extrabold text-[#0D47A1] dark:text-white">
                  {t("certificates.livePreviewLabel", { format: previewFormatLabel })}
                </span>
              </div>
              <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800/60 px-2.5 py-0.5 rounded-full">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>{t("certificates.printReadyBadge")}</span>
              </span>
            </div>

            {/* Responsive Scrollable & Crisp Preview Container (Paper stays white) */}
            <div className="w-full overflow-x-auto bg-[#E3F2FD]/50 dark:bg-[#0B1730] rounded-2xl p-4 border border-[#90CAF9]/50 dark:border-[#1E3A6D] flex justify-center">
              <div
                className="shadow-xl rounded-sm overflow-hidden shrink-0 origin-top bg-white"
                style={{
                  zoom: orientation === "landscape" ? 0.56 : 0.62,
                }}
              >
                <CertificateTemplate
                  certificateRef={certificateRef}
                  data={formData}
                  orientation={orientation}
                />
              </div>
            </div>

            <p className="text-[11px] text-slate-500 dark:text-slate-400 text-center print:hidden">
              {t("certificates.printTip")}
            </p>
          </div>
        </div>
      </div>

      {/* Persisted Issued Certificates Registry */}
      <div className="card-white p-5! space-y-4 print:hidden">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-sm font-extrabold text-[#0D47A1] dark:text-white flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-emerald-600" />
              <span>
                {t("certificates.registryTitle")} ({formatNumber(issuedCertificates.length)})
              </span>
            </h2>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              {t("certificates.registrySubtitle")}
            </p>
          </div>
          <div className="relative w-full sm:w-64">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute start-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={registrySearch}
              onChange={(e) => setRegistrySearch(e.target.value)}
              placeholder={t("certificates.registrySearchPh")}
              className="form-input ps-8 py-2 text-xs"
            />
          </div>
        </div>

        {filteredRegistry.length === 0 ? (
          <p className="text-xs text-center text-slate-500 dark:text-slate-400 py-8">
            {t("certificates.registryEmpty")}
          </p>
        ) : (
          <div className="overflow-x-auto border border-[#90CAF9]/45 dark:border-[#1E3A6D] rounded-xl">
            <table className="w-full text-start text-xs">
              <thead className="bg-[#E3F2FD] dark:bg-[#13264A] text-[#0D47A1] dark:text-[#90CAF9] font-bold">
                <tr>
                  <th className="p-3 text-start">{t("certificates.colSerial")}</th>
                  <th className="p-3 text-start">{t("certificates.colStudent")}</th>
                  <th className="p-3 text-start">{t("certificates.colCourse")}</th>
                  <th className="p-3 text-start">{t("certificates.colDate")}</th>
                  <th className="p-3 text-end">{t("common.actions")}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-[#1E3A6D]/70">
                {filteredRegistry.map((cert) => (
                  <tr key={cert._id} className="hover:bg-[#F8FBFF] dark:hover:bg-[#13264A]/60">
                    <td className="p-3 font-mono font-extrabold text-[#0D47A1] dark:text-[#90CAF9]" dir="ltr">
                      {cert.serialNumber}
                    </td>
                    <td className="p-3">
                      <span className="font-bold text-[#072B66] dark:text-white block">
                        {cert.studentName}
                      </span>
                      {cert.studentId && (
                        <span dir="ltr" className="text-[10px] font-mono text-slate-500">
                          ID: {cert.studentId}
                        </span>
                      )}
                    </td>
                    <td className="p-3 text-slate-700 dark:text-slate-300">
                      {cert.courseName || "—"}
                    </td>
                    <td className="p-3 font-mono text-[11px] text-slate-500" dir="ltr">
                      {cert.completionDate || cert.issuedAt}
                    </td>
                    <td className="p-3 text-end">
                      <div className="inline-flex items-center justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleLoadIssuedToPreview(cert)}
                          className="px-2.5 py-1 rounded-lg bg-[#E3F2FD] dark:bg-[#162C54] text-[#0D47A1] dark:text-[#90CAF9] hover:bg-[#0D47A1] hover:text-white text-[11px] font-bold transition cursor-pointer"
                        >
                          {t("certificates.loadPrintBtn")}
                        </button>
                        <Link
                          href={`/verify/${encodeURIComponent(cert.serialNumber)}`}
                          target="_blank"
                          className="p-1.5 rounded-lg text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-950/50 transition"
                          title={t("idCard.openVerifyLink")}
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                        </Link>
                        <button
                          type="button"
                          disabled={deletingCertId === cert._id}
                          onClick={() => handleDeleteIssued(cert._id)}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/50 transition cursor-pointer"
                          title={t("common.delete")}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
