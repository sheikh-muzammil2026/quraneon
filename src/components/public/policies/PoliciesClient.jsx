"use client";

import Link from "next/link";
import { BookOpen, ShieldCheck, Briefcase, Quote, ArrowRight } from "lucide-react";
import { siteConfig } from "@/config/siteConfig";
import { useLanguage } from "@/context/LanguageContext";

export default function PoliciesClient() {
  const { lang, t, formatNumber } = useLanguage();
  const { admissionPolicy, studentCodeOfConduct } = siteConfig;

  return (
    <div className="page-shell-wide space-y-14">
      {/* Page Header */}
      <div className="page-header-block">
        <div className="section-pill mb-3">
          <ShieldCheck className="w-3.5 h-3.5 text-[#2196F3]" />
          <span>{t("policies.badge")}</span>
        </div>
        <h1 className="page-title-main">
          {t("policies.title", { brand: t("brand.short") })}
        </h1>
        <p className="page-subtitle-muted">{t("policies.subtitle")}</p>

        <div className="flex flex-wrap items-center justify-center gap-2.5 pt-5">
          <a
            href="#admission"
            className="px-4 py-2 bg-white dark:bg-[#0F1F3D] hover:bg-[#E3F2FD] dark:hover:bg-[#162C54] text-[#0D47A1] dark:text-[#90CAF9] border border-[#90CAF9] dark:border-[#244785] rounded-xl text-xs font-bold transition-all shadow-2xs flex items-center gap-1.5 font-bornomala"
          >
            <BookOpen className="w-3.5 h-3.5 text-[#2196F3]" />
            <span>{t("policies.jumpAdmission")}</span>
          </a>
          <a
            href="#conduct"
            className="px-4 py-2 bg-white dark:bg-[#0F1F3D] hover:bg-[#E3F2FD] dark:hover:bg-[#162C54] text-[#0D47A1] dark:text-[#90CAF9] border border-[#90CAF9] dark:border-[#244785] rounded-xl text-xs font-bold transition-all shadow-2xs flex items-center gap-1.5 font-bornomala"
          >
            <ShieldCheck className="w-3.5 h-3.5 text-[#2196F3]" />
            <span>{t("policies.jumpConduct")}</span>
          </a>
          <Link
            href="/career"
            className="px-4 py-2 bg-white dark:bg-[#0F1F3D] hover:bg-[#E3F2FD] dark:hover:bg-[#162C54] text-[#0D47A1] dark:text-[#90CAF9] border border-[#90CAF9] dark:border-[#244785] rounded-xl text-xs font-bold transition-all shadow-2xs flex items-center gap-1.5 font-bornomala"
          >
            <Briefcase className="w-3.5 h-3.5 text-[#2196F3]" />
            <span>{t("policies.jumpRecruitment")}</span>
          </Link>
        </div>
      </div>

      {/* POLICY 1: Admission Policy */}
      <section id="admission" className="policy-card space-y-6 scroll-mt-24">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#90CAF9]/40 dark:border-[#1E3A6D] pb-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="policy-badge font-bornomala text-xs">
                <BookOpen className="w-3.5 h-3.5 text-[#2196F3]" />
                <span>{t("policies.jumpAdmission")}</span>
              </span>
            </div>
            <h2 className="text-2xl font-extrabold text-[#0D47A1] dark:text-white font-bornomala tracking-tight">
              {lang === "bn"
                ? admissionPolicy.headingBn
                : t("policies.jumpAdmission")}
            </h2>
          </div>
          <span className="text-xs font-bold text-[#2196F3] dark:text-[#64B5F6] bg-[#E3F2FD] dark:bg-[#162C54] px-3 py-1 rounded-full self-start sm:self-auto font-ubuntu-sans">
            {t("policies.clausesCount", {
              count: formatNumber(admissionPolicy.points.length),
            })}
          </span>
        </div>

        <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-200 font-bornomala leading-relaxed bg-[#E3F2FD]/30 dark:bg-[#13264A] p-4 rounded-xl border border-[#90CAF9]/40 dark:border-[#244785]">
          {admissionPolicy.intro}
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 pt-1">
          {admissionPolicy.points.map((pt, idx) => (
            <div key={pt.id || idx} className="policy-item font-bornomala">
              <span className="policy-num-badge font-bornomala">
                {formatNumber(idx + 1)}
              </span>
              <span className="text-xs sm:text-sm text-slate-700 dark:text-slate-200 font-bornomala leading-relaxed flex-1">
                {pt.text}
              </span>
            </div>
          ))}
        </div>

        <div className="pt-2 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-500 dark:text-slate-400 font-bornomala border-t border-[#90CAF9]/30 dark:border-[#1E3A6D]">
          <span>{t("policies.admissionFooterNote")}</span>
          <Link
            href="/courses"
            className="text-[#2196F3] dark:text-[#64B5F6] hover:text-[#0D47A1] dark:hover:text-white font-bold flex items-center gap-1 hover:underline"
          >
            <span>{t("policies.viewCoursesLink")}</span>
            <ArrowRight className="w-3.5 h-3.5 rtl:rotate-180" />
          </Link>
        </div>
      </section>

      {/* POLICY 2: Student Code of Conduct */}
      <section id="conduct" className="policy-card space-y-6 scroll-mt-24">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#90CAF9]/40 dark:border-[#1E3A6D] pb-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="policy-badge font-ubuntu-sans text-xs">
                <ShieldCheck className="w-3.5 h-3.5 text-[#2196F3]" />
                <span>{t("policies.jumpConduct")}</span>
              </span>
            </div>
            <h2 className="text-2xl font-extrabold text-[#0D47A1] dark:text-white font-bornomala tracking-tight">
              {lang === "bn"
                ? studentCodeOfConduct.headingBn
                : t("policies.jumpConduct")}
            </h2>
          </div>
          <span className="text-xs font-bold text-[#2196F3] dark:text-[#64B5F6] bg-[#E3F2FD] dark:bg-[#162C54] px-3 py-1 rounded-full self-start sm:self-auto font-ubuntu-sans">
            {t("policies.rulesCount", {
              count: formatNumber(studentCodeOfConduct.rules.length),
            })}
          </span>
        </div>

        <div className="policy-quote font-bornomala flex items-start gap-3">
          <Quote className="w-5 h-5 text-[#2196F3] shrink-0 mt-0.5" />
          <p className="text-xs sm:text-sm font-medium text-[#0D47A1] dark:text-slate-200 leading-relaxed">
            {studentCodeOfConduct.intro}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 pt-1">
          {studentCodeOfConduct.rules.map((rule, idx) => (
            <div key={rule.id || idx} className="policy-item font-bornomala">
              <span className="policy-num-badge font-bornomala">
                {formatNumber(idx + 1)}
              </span>
              <span className="text-xs sm:text-sm text-slate-700 dark:text-slate-200 font-bornomala leading-relaxed flex-1">
                {rule.text}
              </span>
            </div>
          ))}
        </div>

        <div className="pt-2 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-500 dark:text-slate-400 font-bornomala border-t border-[#90CAF9]/30 dark:border-[#1E3A6D]">
          <span>{t("policies.conductFooterNote")}</span>
          <Link
            href="/dashboard/student"
            className="text-[#2196F3] dark:text-[#64B5F6] hover:text-[#0D47A1] dark:hover:text-white font-bold flex items-center gap-1 hover:underline"
          >
            <span>{t("policies.goStudentPortal")}</span>
            <ArrowRight className="w-3.5 h-3.5 rtl:rotate-180" />
          </Link>
        </div>
      </section>

      {/* Auxiliary Policy Links */}
      <div className="card-white flex flex-col sm:flex-row items-center justify-between gap-4 p-6 bg-gradient-to-r from-[#E3F2FD]/60 via-white to-[#E3F2FD]/60 dark:from-[#13264A] dark:via-[#0F1F3D] dark:to-[#162C54] border border-[#90CAF9]/60 dark:border-[#244785]">
        <div className="space-y-1 text-center sm:text-start">
          <h3 className="font-bold text-sm text-[#0D47A1] dark:text-white font-bornomala">
            {t("policies.auxTitle")}
          </h3>
          <p className="text-xs text-slate-600 dark:text-slate-300 font-bornomala">
            {t("policies.auxDesc")}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5 shrink-0 font-bornomala">
          <Link href="/terms" className="btn-outline text-xs py-2 px-3.5">
            {t("footer.termsOfUse")}
          </Link>
          <Link href="/privacy" className="btn-outline text-xs py-2 px-3.5">
            {t("footer.privacyPolicy")}
          </Link>
        </div>
      </div>
    </div>
  );
}
