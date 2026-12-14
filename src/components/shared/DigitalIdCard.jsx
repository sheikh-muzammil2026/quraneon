"use client";
/* eslint-disable @next/next/no-img-element */

import { useRef, useState } from "react";
import { useReactToPrint } from "react-to-print";
import QRCode from "react-qr-code";
import {
  Printer,
  ShieldCheck,
  Phone,
  Mail,
  Globe2,
  Droplets,
  User,
  BookOpen,
  ExternalLink,
} from "lucide-react";
import Link from "next/link";
import { siteConfig } from "@/config/siteConfig";
import { useLanguage } from "@/context/LanguageContext";
import CountryFlag from "@/components/shared/CountryFlag";

export function buildClientIdCardSerial(user) {
  if (!user) return "QN-ID-0000";
  if (user.idCardSerial && String(user.idCardSerial).trim()) {
    return String(user.idCardSerial).trim().toUpperCase();
  }
  const role = String(user.role || "student").toLowerCase();
  const rawSuffix = String(user._id || user.id || "000000").slice(-6).toUpperCase();
  const prefix = siteConfig.certificates?.idPrefix || "QN";
  if (role === "student") {
    const code = String(user.studentId || rawSuffix).replace(/[^A-Za-z0-9]/g, "").toUpperCase();
    return `${prefix}-ID-STD-${code}`;
  }
  if (role === "teacher") {
    const code = String(user.teacherId || rawSuffix).replace(/[^A-Za-z0-9]/g, "").toUpperCase();
    return `${prefix}-ID-TCH-${code}`;
  }
  return `${prefix}-ID-ADM-${rawSuffix}`;
}

export default function DigitalIdCard({ user, showControls = true }) {
  const { lang, t } = useLanguage();
  const cardRef = useRef(null);
  const [logoError, setLogoError] = useState(false);

  const role = String(user?.role || "student").toLowerCase();
  const serial = buildClientIdCardSerial(user);
  const displayId =
    role === "student"
      ? user?.studentId || serial
      : role === "teacher"
      ? user?.teacherId || serial
      : serial;

  const verifyUrl = `${siteConfig.identity.siteUrl}/verify/${encodeURIComponent(serial)}`;

  const roleLabel =
    role === "super_admin"
      ? t("idCard.roleSuperAdmin")
      : role === "admin"
      ? t("idCard.roleAdmin")
      : role === "teacher"
      ? t("idCard.roleTeacher")
      : t("idCard.roleStudent");

  const deptOrBatch =
    user?.department ||
    user?.teacherCategory ||
    user?.courseTitle ||
    user?.designation ||
    (role === "student" ? t("idCard.defaultStudentDept") : t("idCard.defaultStaffDept"));

  const handlePrint = useReactToPrint({
    contentRef: cardRef,
    documentTitle: `Digital-ID-${serial}`,
  });

  const initials = String(user?.name || "U")
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() || "")
    .join("");

  return (
    <div className="space-y-4">
      {showControls && (
        <div className="flex flex-wrap items-center justify-between gap-2 print:hidden">
          <div className="text-xs text-slate-600 dark:text-slate-300">
            <span className="font-bold text-[#0D47A1] dark:text-[#90CAF9]">
              {t("idCard.serialLabel")}:
            </span>{" "}
            <span dir="ltr" className="font-mono font-extrabold">
              {serial}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <Link
              href={`/verify/${encodeURIComponent(serial)}`}
              target="_blank"
              className="btn-outline py-1.5 px-3 text-xs inline-flex items-center gap-1.5"
            >
              <ExternalLink className="w-3.5 h-3.5 text-[#2196F3]" />
              <span>{t("idCard.openVerifyLink")}</span>
            </Link>
            <button
              type="button"
              onClick={handlePrint}
              className="btn-primary py-1.5 px-4 text-xs inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>{t("idCard.printCardBtn")}</span>
            </button>
          </div>
        </div>
      )}

      {/* Printable Front & Back Dual Digital ID Card Sheet */}
      <div
        ref={cardRef}
        className="flex flex-col lg:flex-row items-center justify-center gap-6 p-4 sm:p-6 rounded-3xl bg-[#F4F9FF] dark:bg-[#0B1730] border border-[#90CAF9]/60 dark:border-[#1E3A6D] print:bg-white print:border-none print:p-6 print:flex-row print:gap-8"
        style={{ WebkitPrintColorAdjust: "exact", printColorAdjust: "exact" }}
      >
        {/* FRONT CARD */}
        <div className="w-[330px] h-[510px] rounded-[24px] bg-white text-slate-900 shadow-xl border-2 border-[#0D47A1] overflow-hidden flex flex-col justify-between relative shrink-0">
          {/* Header Banner */}
          <div className="relative bg-gradient-to-br from-[#072B66] via-[#0D47A1] to-[#1565C0] text-white px-5 pt-5 pb-12 text-center">
            <div className="flex items-center justify-center gap-2 mb-1.5">
              <div className="w-9 h-9 rounded-full bg-white flex items-center justify-center overflow-hidden border border-[#90CAF9] shrink-0">
                {!logoError ? (
                  <img
                    src="/aimlogo1.png"
                    alt={siteConfig.identity.name.en}
                    onError={() => setLogoError(true)}
                    className="w-7 h-7 object-contain"
                  />
                ) : (
                  <BookOpen className="w-4 h-4 text-[#0D47A1]" />
                )}
              </div>
              <div className="text-start leading-tight">
                <h3 className="text-sm font-black tracking-tight text-white">
                  {lang === "bn"
                    ? siteConfig.identity.name.bn
                    : lang === "ar"
                    ? siteConfig.identity.name.ar
                    : siteConfig.identity.name.en}
                </h3>
                <p className="text-[9px] font-bold text-[#90CAF9] uppercase tracking-wider">
                  {siteConfig.identity.instituteSubtitle.en}
                </p>
              </div>
            </div>
            <span className="inline-block mt-1 px-3 py-0.5 rounded-full bg-white/15 border border-white/25 text-[10px] font-extrabold uppercase tracking-wider text-[#E3F2FD]">
              {roleLabel}
            </span>
          </div>

          {/* Floating Photo Avatar */}
          <div className="-mt-10 flex justify-center relative z-10">
            <div className="w-24 h-24 rounded-2xl border-4 border-white shadow-lg bg-[#E3F2FD] overflow-hidden flex items-center justify-center">
              {user?.image ? (
                <img
                  src={user.image}
                  alt={user.name || "Member"}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="flex flex-col items-center justify-center text-[#0D47A1]">
                  {initials ? (
                    <span className="text-2xl font-black">{initials}</span>
                  ) : (
                    <User className="w-9 h-9" />
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Identity Body */}
          <div className="px-5 pt-2 pb-4 text-center space-y-2.5 flex-1 flex flex-col justify-between">
            <div>
              <h4 className="text-base font-black text-[#072B66] leading-snug">
                {user?.name || t("idCard.memberFallback")}
              </h4>
              <p className="text-[11px] font-bold text-[#2196F3] mt-0.5">{deptOrBatch}</p>
            </div>

            <div className="rounded-xl bg-[#F4F9FF] border border-[#90CAF9]/70 p-3 text-start text-[11px] space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-slate-500 font-semibold">{t("idCard.idNumberLabel")}:</span>
                <span dir="ltr" className="font-mono font-black text-[#0D47A1]">
                  {displayId}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-slate-500 font-semibold">{t("idCard.bloodGroupLabel")}:</span>
                <span className="inline-flex items-center gap-1 font-extrabold text-rose-700">
                  <Droplets className="w-3 h-3" />
                  <span dir="ltr">{user?.bloodGroup || "—"}</span>
                </span>
              </div>
              {user?.phone && (
                <div className="flex items-center justify-between gap-2">
                  <span className="text-slate-500 font-semibold">{t("idCard.phoneLabel")}:</span>
                  <span dir="ltr" className="font-semibold text-slate-700 truncate">
                    {user.phone}
                  </span>
                </div>
              )}
              {(user?.country || user?.countryCode || user?.nationality) && (
                <div className="flex items-center justify-between gap-2">
                  <span className="text-slate-500 font-semibold">{t("idCard.countryLabel")}:</span>
                  <CountryFlag
                    country={user?.country}
                    countryCode={user?.countryCode}
                    nationality={user?.nationality}
                    phone={user?.phone}
                    showName
                    size="xs"
                    className="font-semibold text-slate-700 truncate"
                  />
                </div>
              )}
            </div>

            <div className="pt-1 flex items-center justify-between border-t border-slate-200 text-[9px] text-slate-500">
              <span className="font-mono font-bold text-[#0D47A1]" dir="ltr">
                {serial}
              </span>
              <span className="inline-flex items-center gap-1 font-bold text-emerald-700">
                <ShieldCheck className="w-3 h-3" />
                {t("idCard.activeVerified")}
              </span>
            </div>
          </div>

          <div className="h-2.5 bg-gradient-to-r from-[#072B66] via-[#2196F3] to-[#0D47A1]" />
        </div>

        {/* BACK CARD */}
        <div className="w-[330px] h-[510px] rounded-[24px] bg-white text-slate-900 shadow-xl border-2 border-[#0D47A1] overflow-hidden flex flex-col justify-between relative shrink-0">
          <div className="h-3 bg-gradient-to-r from-[#0D47A1] via-[#2196F3] to-[#072B66]" />

          <div className="px-5 py-5 flex-1 flex flex-col justify-between text-center">
            <div className="space-y-1">
              <p className="font-arabic text-sm font-bold text-[#0D47A1]">
                {siteConfig.identity.name.ar}
              </p>
              <p className="text-[11px] font-black text-[#072B66] uppercase tracking-wider">
                {t("idCard.backHeading")}
              </p>
              <p className="text-[10px] text-slate-500 leading-relaxed">
                {t("idCard.backInstructions")}
              </p>
            </div>

            {/* Scannable Verification QR */}
            <div className="flex flex-col items-center gap-2 py-2">
              <div className="p-3 rounded-2xl bg-white border-2 border-[#90CAF9] shadow-xs">
                <QRCode value={verifyUrl} size={126} fgColor="#072B66" bgColor="#FFFFFF" />
              </div>
              <p className="text-[10px] font-extrabold text-[#0D47A1]">
                {t("idCard.scanToVerify")}
              </p>
              <p dir="ltr" className="text-[9px] font-mono text-slate-500 break-all px-2">
                {serial}
              </p>
            </div>

            {/* Official Seal & Signature */}
            <div className="grid grid-cols-2 gap-3 items-end pt-2 border-t border-slate-200 text-[9px]">
              <div className="flex flex-col items-center">
                <div className="w-14 h-14 rounded-full border-2 border-dashed border-[#0D47A1]/60 flex flex-col items-center justify-center text-[#0D47A1] bg-[#E3F2FD]/40">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span className="text-[7px] font-black uppercase leading-none mt-0.5">
                    {siteConfig.identity.name.shortEn}
                  </span>
                  <span className="text-[6px] font-bold uppercase">SEAL</span>
                </div>
                <span className="font-bold text-slate-600 mt-1">{t("payroll.officialSeal")}</span>
              </div>
              <div className="space-y-1">
                <p className="font-heading italic text-xs font-bold text-[#072B66]">
                  {siteConfig.identity.leadership.chairman.nameEn}
                </p>
                <div className="border-t border-slate-400 pt-1 font-bold text-slate-600">
                  {t("payroll.authorizedSignature")}
                </div>
              </div>
            </div>

            {/* Institutional Contact Footer */}
            <div className="rounded-xl bg-[#072B66] text-white p-2.5 text-[9.5px] space-y-1 text-start">
              <p className="flex items-center gap-1.5" dir="ltr">
                <Globe2 className="w-3 h-3 text-[#90CAF9] shrink-0" />
                <span>{siteConfig.identity.domain}</span>
              </p>
              <p className="flex items-center gap-1.5" dir="ltr">
                <Mail className="w-3 h-3 text-[#90CAF9] shrink-0" />
                <span className="truncate">{siteConfig.contact.email}</span>
              </p>
              <p className="flex items-center gap-1.5" dir="ltr">
                <Phone className="w-3 h-3 text-[#90CAF9] shrink-0" />
                <span>{siteConfig.contact.phoneDisplay}</span>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
