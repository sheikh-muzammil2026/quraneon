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
} from "lucide-react";
import { toast } from "react-toastify";
import { siteConfig } from "@/config/siteConfig";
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
}) {
  const { lang, t, formatNumber } = useLanguage();
  const certificateRef = useRef(null);
  const seqRef = useRef(101);

  const defaultToday = useMemo(() => getTodayIsoDate(), []);

  const [orientation, setOrientation] = useState("landscape"); // "landscape" | "portrait"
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
    fatherName: "",
    motherName: "",
    studentId: "0401",
    courseName: siteConfig.courses[0]?.titleEn || "",
    completionDate: defaultToday,
    grade: GRADE_PRESETS[0],
    certificateId: `${siteConfig.certificates.idPrefix}-${new Date().getFullYear()}-0401`,
    certificateHeading: "",
    citationText: "",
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
      courseName: found.courseName || prev.courseName,
      certificateId: `${siteConfig.certificates.idPrefix}-${year}-${idToken || "CERT"}`,
    }));

    toast.success(t("certificates.autoFilledToast", { name: found.name }));
  };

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

              <button
                type="button"
                onClick={onTriggerPrint}
                className="btn-primary w-full py-3 text-xs sm:text-sm rounded-xl"
              >
                <Printer className="w-4 h-4" />
                <span>{t("certificates.printFullBtn")}</span>
              </button>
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
    </div>
  );
}
