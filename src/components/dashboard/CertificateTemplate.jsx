"use client";
/* eslint-disable @next/next/no-img-element */

import { useState } from "react";
import QRCode from "react-qr-code";
import { BookOpen, Award } from "lucide-react";
import { siteConfig } from "@/config/siteConfig";
import { useLanguage } from "@/context/LanguageContext";

function CornerFlourish({ className = "" }) {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      aria-hidden="true"
      className={`w-12 h-12 text-[#B8860B] ${className}`}
    >
      <path
        d="M4 4H40C28 4 20 12 20 24V40C20 28 12 20 4 20V4Z"
        stroke="currentColor"
        strokeWidth="2"
        fill="rgba(184, 134, 11, 0.08)"
      />
      <path
        d="M10 10H30M10 10V30"
        stroke="#0D47A1"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <circle cx="14" cy="14" r="2.5" fill="#B8860B" />
    </svg>
  );
}

export default function CertificateTemplate({
  data,
  orientation = "landscape",
  certificateRef,
}) {
  const { t, locale } = useLanguage();
  const [logoError, setLogoError] = useState(false);
  const [sigError, setSigError] = useState(false);

  const isPortrait = orientation === "portrait";
  const chairman = siteConfig.identity.leadership.chairman;

  const formatDateDisplay = (dateStr) => {
    if (!dateStr) return "—";
    try {
      const parsed = new Date(`${dateStr}T00:00:00`);
      if (Number.isNaN(parsed.getTime())) return dateStr;
      return parsed.toLocaleDateString(locale, {
        day: "2-digit",
        month: "long",
        year: "numeric",
      });
    } catch {
      return dateStr;
    }
  };

  const qrPayload = JSON.stringify({
    institute: siteConfig.identity.name.shortEn,
    certificateId: data.certificateId || siteConfig.certificates.fallbackCertificateId,
    studentName: data.studentName || "",
    studentId: data.studentId || "",
    course: data.courseName || "",
    grade: data.grade || "",
    completionDate: data.completionDate || "",
  });

  const parentLine = [
    data.fatherName ? `${t("certificates.tplParentPrefix")}: ${data.fatherName}` : "",
    data.motherName ? `${t("certificates.tplMotherPrefix")}: ${data.motherName}` : "",
  ]
    .filter(Boolean)
    .join("  •  ");

  return (
    <div
      ref={certificateRef}
      className="certificate-print-root bg-white text-[#1E293B] relative select-none"
      style={{
        width: isPortrait ? "210mm" : "297mm",
        height: isPortrait ? "297mm" : "210mm",
        padding: isPortrait ? "12mm" : "10mm",
        boxSizing: "border-box",
        WebkitPrintColorAdjust: "exact",
        printColorAdjust: "exact",
        background:
          "linear-gradient(135deg, #FFFFFF 0%, #F7FBFF 50%, #FFFFFF 100%)",
      }}
    >
      {/* Outer Navy Double Border */}
      <div
        className="w-full h-full relative flex flex-col justify-between"
        style={{
          border: "4px solid #0D47A1",
          padding: "5px",
          boxSizing: "border-box",
        }}
      >
        {/* Inner Gold Ornate Frame */}
        <div
          className="w-full h-full relative flex flex-col justify-between overflow-hidden"
          style={{
            border: "2px solid #B8860B",
            padding: isPortrait ? "14mm 12mm" : "9mm 14mm",
            boxSizing: "border-box",
            background:
              "radial-gradient(circle at 50% 45%, rgba(227, 242, 253, 0.35) 0%, rgba(255, 255, 255, 0.96) 72%)",
          }}
        >
          {/* Decorative Corner Flourishes */}
          <CornerFlourish className="absolute top-2 left-2" />
          <CornerFlourish className="absolute top-2 right-2 rotate-90" />
          <CornerFlourish className="absolute bottom-2 right-2 rotate-180" />
          <CornerFlourish className="absolute bottom-2 left-2 -rotate-90" />

          {/* Subtle Center Watermark */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 flex items-center justify-center opacity-[0.045]"
          >
            <Award className={isPortrait ? "w-80 h-80 text-[#0D47A1]" : "w-72 h-72 text-[#0D47A1]"} />
          </div>

          {/* 1. TOP INSTITUTIONAL HEADER */}
          <header className="relative z-10 text-center space-y-1.5">
            <div className="flex items-center justify-between text-[10px] font-bold text-[#0D47A1] px-2">
              <span className="font-mono tracking-wider bg-[#E3F2FD] border border-[#90CAF9] px-2.5 py-0.5 rounded" dir="ltr">
                {t("certificates.tplCertId")}: {data.certificateId || siteConfig.certificates.sampleCertificateId}
              </span>
              <span className="font-arabic text-base text-[#B8860B] font-bold">
                بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ
              </span>
              <span className="font-mono tracking-wider bg-[#E3F2FD] border border-[#90CAF9] px-2.5 py-0.5 rounded" dir="ltr">
                {t("certificates.tplRollId")}: {data.studentId || "0401"}
              </span>
            </div>

            <div className="flex flex-col items-center justify-center pt-1">
              <div className="w-14 h-14 rounded-full bg-white border-2 border-[#B8860B] shadow-xs flex items-center justify-center overflow-hidden mb-1.5">
                {!logoError ? (
                  <img
                    src="/aimlogo1.png"
                    alt={t("brand.name")}
                    onError={() => setLogoError(true)}
                    className="w-12 h-12 object-contain"
                  />
                ) : (
                  <BookOpen className="w-7 h-7 text-[#0D47A1]" />
                )}
              </div>

              <h1 className="text-xl sm:text-2xl font-black text-[#0D47A1] tracking-tight leading-tight">
                {t("brand.name")}
              </h1>
              <p className="text-sm font-extrabold text-[#1565C0] leading-snug font-ubuntu-sans">
                {siteConfig.identity.name.en}
              </p>
              <p className="text-[10px] font-semibold text-slate-600 tracking-wide mt-0.5">
                {t("brand.mode")} ({t("brand.serviceArea")}) &bull; {siteConfig.contact.email} &bull; {siteConfig.contact.phone}
              </p>
            </div>

            {/* Decorative Divider */}
            <div className="flex items-center justify-center gap-3 pt-1">
              <span className="h-[1.5px] w-24 bg-gradient-to-r from-transparent to-[#B8860B]" />
              <span className="px-4 py-1 rounded-full bg-[#0D47A1] text-white text-[11px] font-extrabold tracking-[0.22em] uppercase shadow-2xs">
                {data.certificateHeading || t("certificates.tplDefaultHeading")}
              </span>
              <span className="h-[1.5px] w-24 bg-gradient-to-l from-transparent to-[#B8860B]" />
            </div>
          </header>

          {/* 2. MAIN RECIPIENT BODY */}
          <main
            className={`relative z-10 text-center flex flex-col items-center justify-center ${
              isPortrait ? "space-y-5 my-6" : "space-y-2.5 my-2"
            }`}
          >
            <p className="text-xs uppercase tracking-[0.2em] font-bold text-slate-500">
              {t("certificates.tplPresentedTo")}
            </p>

            <div className="space-y-1 max-w-2xl w-full">
              <h2 className="text-3xl font-black text-[#0D47A1] tracking-tight pb-1.5 border-b-2 border-[#B8860B]/70 inline-block px-8">
                {data.studentName || t("certificates.tplDefaultStudentName")}
              </h2>

              {parentLine && (
                <p className="text-xs font-bold text-slate-600 pt-1">{parentLine}</p>
              )}
            </div>

            <p className="text-xs sm:text-sm text-slate-700 max-w-2xl leading-relaxed px-4">
              {data.citationText || t("certificates.tplDefaultCitation")}
            </p>

            {/* Course Highlight Box */}
            <div className="bg-[#E3F2FD]/85 border border-[#90CAF9] rounded-xl px-7 py-2.5 shadow-2xs">
              <p className="text-base sm:text-lg font-black text-[#0D47A1] leading-snug">
                {data.courseName || siteConfig.courses[0]?.titleEn}
              </p>
            </div>

            {/* Achievement & Completion Metadata Strip */}
            <div className="flex flex-wrap items-center justify-center gap-4 pt-1 text-xs">
              <div className="bg-white border border-[#B8860B]/50 rounded-lg px-4 py-1.5 shadow-2xs">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 block">
                  {t("certificates.tplGradeHeading")}
                </span>
                <span className="font-extrabold text-[#B8860B] text-sm">
                  {data.grade || t("certificates.gradePlaceholder")}
                </span>
              </div>

              <div className="bg-white border border-[#90CAF9] rounded-lg px-4 py-1.5 shadow-2xs">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 block">
                  {t("certificates.tplDateHeading")}
                </span>
                <span className="font-extrabold text-[#0D47A1] text-sm">
                  {formatDateDisplay(data.completionDate)}
                </span>
              </div>
            </div>
          </main>

          {/* 3. BOTTOM SIGNATURES, SEAL & VERIFICATION QR */}
          <footer className="relative z-10 grid grid-cols-3 items-end gap-4 pt-3 border-t border-[#90CAF9]/45">
            <div className="text-center flex flex-col items-center">
              <div className="h-12 flex items-end justify-center pb-1">
                <span className="text-xs italic font-semibold text-slate-400">
                  {t("certificates.tplVerifiedDigitally")}
                </span>
              </div>
              <div className="w-40 border-t border-[#0D47A1]/70 pt-1">
                <p className="text-xs font-extrabold text-[#0D47A1]">
                  {data.coordinatorName || "Academic Controller"}
                </p>
                <p className="text-[10px] font-semibold text-slate-500">
                  {t("certificates.tplExamBoard")}
                </p>
              </div>
            </div>

            <div className="flex flex-col items-center justify-center gap-1">
              <div className="flex items-center gap-3">
                <div className="w-16 h-16 rounded-full border-2 border-dashed border-[#B8860B] bg-gradient-to-br from-[#FEF9E7] to-[#E3F2FD] flex flex-col items-center justify-center text-center p-1 shadow-xs">
                  <Award className="w-5 h-5 text-[#B8860B]" />
                  <span className="text-[7px] font-black uppercase tracking-wider text-[#0D47A1] leading-tight mt-0.5">
                    {t("certificates.tplOfficialSeal")}
                  </span>
                </div>

                <div className="bg-white p-1.5 rounded-lg border border-[#90CAF9] shadow-2xs">
                  <QRCode value={qrPayload} size={52} level="M" />
                </div>
              </div>
              <span className="text-[9px] font-semibold text-slate-500">
                {t("certificates.tplScanQr")}
              </span>
            </div>

            <div className="text-center flex flex-col items-center">
              <div className="h-12 flex items-end justify-center pb-1">
                {!sigError ? (
                  <img
                    src="/principle's_signature.jpg"
                    alt={t("brand.chairmanRole")}
                    onError={() => setSigError(true)}
                    className="h-11 max-w-[140px] object-contain mix-blend-multiply"
                  />
                ) : (
                  <span className="text-xs italic font-serif text-[#0D47A1]">
                    {t("brand.chairmanName")}
                  </span>
                )}
              </div>
              <div className="w-44 border-t border-[#0D47A1]/70 pt-1">
                <p className="text-xs font-extrabold text-[#0D47A1]">
                  {data.signatoryName || chairman.nameEn}
                </p>
                <p className="text-[10px] font-semibold text-slate-500">
                  {data.signatoryRole || `${chairman.roleEn} / Director`}
                </p>
              </div>
            </div>
          </footer>
        </div>
      </div>
    </div>
  );
}
