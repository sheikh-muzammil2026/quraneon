"use client";
/* eslint-disable @next/next/no-img-element */

import { useState } from "react";
import QRCode from "react-qr-code";
import { BookOpen, Award, ShieldCheck } from "lucide-react";
import { siteConfig } from "@/config/siteConfig";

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
  const [logoError, setLogoError] = useState(false);
  const [sigError, setSigError] = useState(false);

  const isPortrait = orientation === "portrait";
  const chairman = siteConfig.identity.leadership.chairman;
  const serial =
    data.serialNumber ||
    data.certificateId ||
    siteConfig.certificates.fallbackCertificateId;

  const formatDateEn = (dateStr) => {
    if (!dateStr) return "—";
    try {
      const parsed = new Date(`${dateStr}T00:00:00`);
      if (Number.isNaN(parsed.getTime())) return dateStr;
      return parsed.toLocaleDateString("en-US", {
        day: "2-digit",
        month: "long",
        year: "numeric",
      });
    } catch {
      return dateStr;
    }
  };

  const verifyUrl = `${siteConfig.identity.siteUrl}/verify/${encodeURIComponent(serial)}`;

  const parentLine = [
    data.fatherName ? `S/O / D/O: ${data.fatherName}` : "",
    data.motherName ? `Mother: ${data.motherName}` : "",
  ]
    .filter(Boolean)
    .join("  •  ");

  const headingEn = data.certificateHeading || "CERTIFICATE OF COMPLETION";
  const headingAr = data.certificateHeadingAr || "شهادة إتمام وتقدير";
  const courseEn = data.courseName || siteConfig.courses[0]?.titleEn || "Quran & Islamic Studies";
  const courseAr = data.courseNameAr || "برنامج القرآن الكريم والعلوم الإسلامية";
  const gradeEn = data.grade || "Mumtaz (A+ / Distinction)";
  const gradeAr = data.gradeAr || "ممتاز مع مرتبة الشرف";
  const citationEn =
    data.citationText ||
    "has successfully fulfilled all academic requirements, assessments, and discipline standards of the program with distinction.";
  const citationAr =
    data.citationTextAr ||
    "قد أتمّ بنجاح جميع المتطلبات الأكاديمية والاختبارات المقررة في البرنامج المذكور بتفوق والتزام.";

  return (
    <div
      ref={certificateRef}
      dir="ltr"
      className="certificate-print-root bg-white text-[#1E293B] relative select-none"
      style={{
        width: isPortrait ? "210mm" : "297mm",
        height: isPortrait ? "297mm" : "210mm",
        padding: isPortrait ? "10mm" : "8mm",
        boxSizing: "border-box",
        WebkitPrintColorAdjust: "exact",
        printColorAdjust: "exact",
        background: "linear-gradient(135deg, #FFFFFF 0%, #F7FBFF 50%, #FFFFFF 100%)",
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
        {/* Inner Ornate Gold Frame */}
        <div
          className="w-full h-full relative flex flex-col justify-between overflow-hidden"
          style={{
            border: "2.5px solid #B8860B",
            padding: isPortrait ? "12mm 11mm" : "7mm 13mm",
            boxSizing: "border-box",
            background:
              "radial-gradient(circle at 50% 45%, rgba(227, 242, 253, 0.35) 0%, rgba(255, 255, 255, 0.97) 72%)",
          }}
        >
          {/* Decorative Corner Flourishes */}
          <CornerFlourish className="absolute top-2 left-2" />
          <CornerFlourish className="absolute top-2 right-2 rotate-90" />
          <CornerFlourish className="absolute bottom-2 right-2 rotate-180" />
          <CornerFlourish className="absolute bottom-2 left-2 -rotate-90" />

          {/* Subtle Watermark */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 flex items-center justify-center opacity-[0.04]"
          >
            <Award className={isPortrait ? "w-80 h-80 text-[#0D47A1]" : "w-72 h-72 text-[#0D47A1]"} />
          </div>

          {/* 1. BILINGUAL TOP HEADER (ARABIC + ENGLISH) */}
          <header className="relative z-10 text-center space-y-1">
            <div className="flex items-center justify-between text-[10px] font-bold text-[#0D47A1] px-2">
              <span
                className="font-mono tracking-wider bg-[#E3F2FD] border border-[#90CAF9] px-2.5 py-0.5 rounded"
                dir="ltr"
              >
                Serial No: {serial}
              </span>
              <span className="font-arabic text-base text-[#B8860B] font-bold" dir="rtl">
                بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ
              </span>
              <span
                className="font-mono tracking-wider bg-[#E3F2FD] border border-[#90CAF9] px-2.5 py-0.5 rounded"
                dir="ltr"
              >
                Student ID: {data.studentId || "0401"}
              </span>
            </div>

            <div className="flex items-center justify-center gap-5 pt-1">
              <div className="text-right flex-1">
                <h1 className="text-lg sm:text-xl font-black text-[#0D47A1] tracking-tight leading-tight font-ubuntu-sans">
                  {siteConfig.identity.name.en}
                </h1>
                <p className="text-[10px] font-extrabold text-[#1565C0] uppercase tracking-wider">
                  {siteConfig.identity.instituteSubtitle.en}
                </p>
              </div>

              <div className="w-14 h-14 rounded-full bg-white border-2 border-[#B8860B] shadow-xs flex items-center justify-center overflow-hidden shrink-0">
                {!logoError ? (
                  <img
                    src="/aimlogo1.png"
                    alt={siteConfig.identity.name.en}
                    onError={() => setLogoError(true)}
                    className="w-11 h-11 object-contain"
                  />
                ) : (
                  <BookOpen className="w-7 h-7 text-[#0D47A1]" />
                )}
              </div>

              <div className="text-left flex-1" dir="rtl">
                <h1 className="text-lg sm:text-xl font-black text-[#0D47A1] leading-tight font-arabic">
                  {siteConfig.identity.name.ar}
                </h1>
                <p className="text-[11px] font-bold text-[#1565C0] font-arabic">
                  {siteConfig.identity.instituteSubtitle.ar}
                </p>
              </div>
            </div>

            {/* Dual-Language Ornate Title Banner */}
            <div className="flex items-center justify-center gap-3 pt-1">
              <span className="h-[1.5px] w-20 bg-gradient-to-r from-transparent to-[#B8860B]" />
              <div className="px-5 py-1 rounded-full bg-[#0D47A1] text-white shadow-2xs flex items-center gap-3">
                <span className="text-[11px] font-extrabold tracking-[0.18em] uppercase">
                  {headingEn}
                </span>
                <span className="text-[#90CAF9]">•</span>
                <span dir="rtl" className="font-arabic text-xs font-bold text-amber-200">
                  {headingAr}
                </span>
              </div>
              <span className="h-[1.5px] w-20 bg-gradient-to-l from-transparent to-[#B8860B]" />
            </div>
          </header>

          {/* 2. SIMULTANEOUS ARABIC + ENGLISH RECIPIENT BODY */}
          <main
            className={`relative z-10 text-center flex flex-col items-center justify-center ${
              isPortrait ? "space-y-4 my-4" : "space-y-2 my-1"
            }`}
          >
            <div className="flex items-center justify-center gap-3 text-[11px] font-bold text-slate-500">
              <span className="uppercase tracking-[0.18em]">This is proudly presented to</span>
              <span className="text-[#B8860B]">|</span>
              <span dir="rtl" className="font-arabic text-xs text-slate-600">
                يشهد المعهد بأن الطالب / الطالبة
              </span>
            </div>

            <div className="space-y-0.5 max-w-2xl w-full">
              <h2 className="text-2xl sm:text-3xl font-black text-[#0D47A1] tracking-tight pb-1 border-b-2 border-[#B8860B]/70 inline-block px-8">
                {data.studentName || "Student Full Name"}
              </h2>
              {data.studentNameAr && (
                <p dir="rtl" className="font-arabic text-xl font-bold text-[#072B66] pt-0.5">
                  {data.studentNameAr}
                </p>
              )}
              {parentLine && (
                <p className="text-[11px] font-bold text-slate-600 pt-0.5">{parentLine}</p>
              )}
            </div>

            {/* Bilingual Citation Grid (EN Left | AR Right) */}
            <div className="grid grid-cols-2 gap-5 w-full max-w-3xl px-2 text-xs items-center">
              <p className="text-left text-slate-700 leading-relaxed border-r border-[#90CAF9]/60 pr-4">
                {citationEn}
              </p>
              <p dir="rtl" className="text-right font-arabic text-slate-700 leading-relaxed pl-1">
                {citationAr}
              </p>
            </div>

            {/* Bilingual Course Highlight Box */}
            <div className="bg-[#E3F2FD]/85 border border-[#90CAF9] rounded-xl px-6 py-2 shadow-2xs flex flex-wrap items-center justify-center gap-3">
              <span className="text-sm sm:text-base font-black text-[#0D47A1]">{courseEn}</span>
              <span className="text-[#B8860B] font-bold">•</span>
              <span dir="rtl" className="font-arabic text-sm sm:text-base font-bold text-[#072B66]">
                {courseAr}
              </span>
            </div>

            {/* Grade & Date Strip */}
            <div className="flex flex-wrap items-center justify-center gap-4 pt-0.5 text-xs">
              <div className="bg-white border border-[#B8860B]/55 rounded-lg px-4 py-1 shadow-2xs">
                <span className="text-[9px] font-bold uppercase tracking-wider text-slate-500 block">
                  Grade / التقدير
                </span>
                <span className="font-extrabold text-[#B8860B] text-xs">
                  {gradeEn} • <span dir="rtl" className="font-arabic">{gradeAr}</span>
                </span>
              </div>

              <div className="bg-white border border-[#90CAF9] rounded-lg px-4 py-1 shadow-2xs">
                <span className="text-[9px] font-bold uppercase tracking-wider text-slate-500 block">
                  Date Issued / تاريخ الإصدار
                </span>
                <span className="font-extrabold text-[#0D47A1] text-xs">
                  {formatDateEn(data.completionDate)}
                </span>
              </div>
            </div>
          </main>

          {/* 3. BOTTOM SIGNATURES, OFFICIAL SEAL & SCANNABLE /verify/[serial] QR */}
          <footer className="relative z-10 grid grid-cols-3 items-end gap-4 pt-2 border-t border-[#90CAF9]/45">
            <div className="text-center flex flex-col items-center">
              <div className="h-11 flex items-end justify-center pb-1">
                <span className="text-[11px] italic font-semibold text-slate-400">
                  Verified Digitally
                </span>
              </div>
              <div className="w-40 border-t border-[#0D47A1]/70 pt-1">
                <p className="text-xs font-extrabold text-[#0D47A1]">
                  {data.coordinatorName || "Academic Controller"}
                </p>
                <p className="text-[9.5px] font-semibold text-slate-500">
                  Examination Board • هيئة الاختبارات
                </p>
              </div>
            </div>

            <div className="flex flex-col items-center justify-center gap-1">
              <div className="flex items-center gap-3">
                <div className="w-16 h-16 rounded-full border-2 border-dashed border-[#B8860B] bg-gradient-to-br from-[#FEF9E7] to-[#E3F2FD] flex flex-col items-center justify-center text-center p-1 shadow-xs">
                  <ShieldCheck className="w-5 h-5 text-[#B8860B]" />
                  <span className="text-[7px] font-black uppercase tracking-wider text-[#0D47A1] leading-tight mt-0.5">
                    {siteConfig.identity.name.shortEn}
                  </span>
                  <span className="text-[6px] font-bold uppercase text-[#B8860B]">
                    OFFICIAL SEAL
                  </span>
                </div>

                <div className="bg-white p-1.5 rounded-lg border border-[#90CAF9] shadow-2xs">
                  <QRCode value={verifyUrl} size={54} level="M" fgColor="#072B66" />
                </div>
              </div>
              <span className="text-[8.5px] font-mono font-bold text-slate-500" dir="ltr">
                {siteConfig.identity.domain}/verify/{serial}
              </span>
            </div>

            <div className="text-center flex flex-col items-center">
              <div className="h-11 flex items-end justify-center pb-1">
                {!sigError ? (
                  <img
                    src="/principle's_signature.jpg"
                    alt={chairman.roleEn}
                    onError={() => setSigError(true)}
                    className="h-10 max-w-[140px] object-contain mix-blend-multiply"
                  />
                ) : (
                  <span className="text-xs italic font-serif font-bold text-[#0D47A1]">
                    {chairman.nameEn}
                  </span>
                )}
              </div>
              <div className="w-44 border-t border-[#0D47A1]/70 pt-1">
                <p className="text-xs font-extrabold text-[#0D47A1]">
                  {data.signatoryName || chairman.nameEn}
                </p>
                <p className="text-[9.5px] font-semibold text-slate-500">
                  {data.signatoryRole || `${chairman.roleEn} / Principal`}
                </p>
              </div>
            </div>
          </footer>
        </div>
      </div>
    </div>
  );
}
