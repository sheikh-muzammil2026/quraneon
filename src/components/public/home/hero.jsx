"use client";

import Link from "next/link";
import {
  BookOpen,
  Clock,
  User,
  ChevronRight,
  Award,
  Globe,
  Video,
  ShieldCheck,
  CalendarCheck,
  GraduationCap,
} from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";

export default function HeroSection() {
  const { t } = useLanguage();

  return (
    <section className="relative overflow-hidden bg-[#F4F8FD] dark:bg-[#081226] transition-colors duration-200">
      {/* UPPER DARK ARCHITECTURAL HERO BAND */}
      <div className="relative bg-gradient-to-br from-[#072B66] via-[#0D47A1] to-[#1565C0] dark:from-[#04112B] dark:via-[#081D45] dark:to-[#0D3270] text-white pt-10 pb-28 sm:pt-14 sm:pb-36 lg:pt-16 lg:pb-40 overflow-hidden">
        {/* Subtle Geometric Lattice & Radial Light Accents */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-15 bg-lattice"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 end-1/4 h-[420px] w-[420px] rounded-full bg-[#2196F3]/30 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute bottom-0 start-10 h-[300px] w-[300px] rounded-full bg-[#90CAF9]/15 blur-3xl"
        />

        {/* Decorative Arabic Watermark */}
        <div
          aria-hidden="true"
          dir="rtl"
          className="pointer-events-none select-none hidden xl:block absolute end-10 top-12 font-arabic text-[120px] text-white/[0.04] leading-none"
        >
          اقْرَأْ
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Top Metadata Bar */}
          <div className="flex flex-col md:flex-row items-center justify-between gap-4 pb-8 border-b border-white/15">
            <div className="inline-flex items-center gap-2.5 rounded-full bg-white/10 backdrop-blur-md border border-white/20 px-4 py-1.5 text-xs sm:text-[13px] font-medium text-[#E3F2FD]">
              <Globe className="w-4 h-4 text-[#90CAF9]" />
              <span>
                {t("brand.serviceArea")} • {t("brand.mode")}
              </span>
            </div>

            <p
              dir="rtl"
              className="font-arabic text-2xl sm:text-3xl text-[#90CAF9] tracking-wide"
            >
              بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ
            </p>
          </div>

          {/* Center-Aligned Editorial Hero Statement */}
          <div className="mt-10 sm:mt-12 max-w-4xl mx-auto text-center">
            <div className="inline-flex items-center gap-2 rounded-lg bg-[#2196F3]/25 border border-[#90CAF9]/30 px-3.5 py-1 text-xs font-semibold text-[#E3F2FD] mb-5">
              <span>{t("home.heroBadge")}</span>
            </div>

            <h1 className="text-3xl sm:text-5xl lg:text-[56px] font-extrabold tracking-tight leading-[1.16] text-white">
              {t("brand.short")}
            </h1>

            <p className="mt-3 text-lg sm:text-2xl font-bold text-[#90CAF9]">
              {t("brand.tagline")}
            </p>

            <p className="mt-4 text-sm sm:text-base text-[#E3F2FD]/90 max-w-2xl mx-auto leading-relaxed">
              {t("home.heroSubtitlePrefix")}{" "}
              <span className="text-white font-semibold underline decoration-[#2196F3] decoration-2 underline-offset-4">
                {t("home.heroSubtitleHighlight")}
              </span>{" "}
              {t("home.heroSubtitleSuffix")}
            </p>

            {/* High-Contrast Action Buttons */}
            <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
              <Link
                href="/courses"
                className="group inline-flex items-center gap-2.5 rounded-xl bg-white dark:bg-[#2196F3] px-7 py-3.5 text-sm sm:text-[15px] font-extrabold text-[#0D47A1] dark:text-white shadow-xl shadow-black/20 transition-all duration-200 hover:bg-[#E3F2FD] dark:hover:bg-[#1976D2] hover:-translate-y-0.5"
              >
                <BookOpen className="w-4 h-4 text-[#2196F3] dark:text-white" />
                <span>{t("home.exploreCourses")}</span>
                <ChevronRight className="w-4 h-4 rtl:rotate-180 transition-transform duration-200 group-hover:translate-x-1 rtl:group-hover:-translate-x-1" />
              </Link>

              <Link
                href="/about"
                className="inline-flex items-center gap-2 rounded-xl border border-white/30 bg-white/10 backdrop-blur-md px-7 py-3.5 text-sm sm:text-[15px] font-bold text-white transition-all duration-200 hover:bg-white/20 hover:border-white/50"
              >
                <span>{t("home.knowUs")}</span>
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* LOWER OVERLAPPING BENTO SHOWCASE GRID */}
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-20 sm:-mt-24 pb-14 md:pb-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* BENTO CARD 1: Chairman & Supervision Spotlight (6 Cols) */}
          <div className="lg:col-span-6 rounded-2xl bg-white dark:bg-[#0F1F3D] border border-[#90CAF9]/70 dark:border-[#1E3A6D] p-6 sm:p-7 shadow-[0_18px_40px_-15px_rgba(13,71,161,0.14)] dark:shadow-black/30 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between gap-2 mb-5">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E3F2FD] dark:bg-[#162C54] px-3 py-1 text-[11px] font-bold text-[#0D47A1] dark:text-[#90CAF9]">
                  <GraduationCap className="w-3.5 h-3.5 text-[#2196F3] dark:text-[#64B5F6]" />
                  <span>{t("home.supervisionBadge")}</span>
                </span>
                <span className="text-[11px] font-semibold text-[#2196F3] dark:text-[#64B5F6]">
                  {t("brand.chairmanRole")}
                </span>
              </div>

              <div className="flex flex-col sm:flex-row items-center sm:items-start gap-5 text-center sm:text-start">
                <div className="w-20 h-20 sm:w-24 sm:h-24 shrink-0 rounded-2xl bg-gradient-to-br from-[#0D47A1] to-[#2196F3] p-0.5 shadow-md">
                  <div className="w-full h-full rounded-[14px] bg-[#E3F2FD] dark:bg-[#13264A] flex flex-col items-center justify-center text-[#0D47A1] dark:text-[#90CAF9]">
                    <User className="w-10 h-10 text-[#0D47A1] dark:text-[#90CAF9]" />
                    <span className="text-[9px] font-extrabold uppercase tracking-wider mt-0.5 text-[#2196F3] dark:text-[#64B5F6]">
                      {t("brand.chairmanRole")}
                    </span>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <h2 className="text-xl sm:text-2xl font-extrabold text-[#0D47A1] dark:text-white">
                    {t("brand.chairmanName")}
                  </h2>
                  <p className="text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-200">
                    {t("brand.chairmanRole")}, {t("brand.short")}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed pt-1">
                    {t("home.facultyOverview")}
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-6 pt-4 border-t border-slate-100 dark:border-[#1E3A6D] flex items-center justify-between gap-4">
              <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                {t("home.academicMonitoring")}
              </span>
              <Link
                href="/courses"
                className="inline-flex items-center gap-1 text-xs sm:text-sm font-bold text-[#0D47A1] dark:text-[#64B5F6] hover:text-[#2196F3] dark:hover:text-[#90CAF9] transition-colors shrink-0"
              >
                <span>{t("home.bookAdmission")}</span>
                <ChevronRight className="w-4 h-4 rtl:rotate-180" />
              </Link>
            </div>
          </div>

          {/* BENTO CARD 2: Live 1-to-1 Class Structure (3 Cols) */}
          <div className="lg:col-span-3 rounded-2xl bg-white dark:bg-[#0F1F3D] border border-[#90CAF9]/70 dark:border-[#1E3A6D] p-6 shadow-[0_18px_40px_-15px_rgba(13,71,161,0.12)] dark:shadow-black/30 flex flex-col justify-between">
            <div>
              <div className="w-11 h-11 rounded-xl bg-[#E3F2FD] dark:bg-[#162C54] text-[#0D47A1] dark:text-[#90CAF9] flex items-center justify-center mb-4">
                <Video className="w-5 h-5 text-[#2196F3] dark:text-[#64B5F6]" />
              </div>
              <h3 className="text-base sm:text-lg font-extrabold text-[#0D47A1] dark:text-white">
                {t("home.liveSystemTitle")}
              </h3>
              <p className="mt-2 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                {t("home.liveSystemDesc")}
              </p>
            </div>

            <div className="mt-5 pt-4 border-t border-slate-100 dark:border-[#1E3A6D] space-y-2 text-xs font-semibold text-[#0D47A1] dark:text-[#90CAF9]">
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-[#2196F3] dark:text-[#64B5F6] shrink-0" />
                <span>{t("home.classDurationLabel")}</span>
              </div>
              <div className="flex items-center gap-2">
                <CalendarCheck className="w-4 h-4 text-[#2196F3] dark:text-[#64B5F6] shrink-0" />
                <span>{t("home.flexibleScheduleLabel")}</span>
              </div>
            </div>
          </div>

          {/* BENTO CARD 3: International Verification & Admission CTA (3 Cols) */}
          <div className="lg:col-span-3 rounded-2xl bg-gradient-to-br from-[#E3F2FD] via-white to-[#E3F2FD]/60 dark:from-[#132952] dark:via-[#0F1F3D] dark:to-[#0C1933] border border-[#90CAF9] dark:border-[#244785] p-6 shadow-[0_18px_40px_-15px_rgba(13,71,161,0.12)] dark:shadow-black/30 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-4">
                <div className="w-11 h-11 rounded-xl bg-[#0D47A1] dark:bg-[#2196F3] text-white flex items-center justify-center">
                  <Award className="w-5 h-5" />
                </div>
                <span className="inline-flex items-center gap-1 rounded-full bg-white dark:bg-[#162C54] px-2.5 py-1 text-[11px] font-bold text-[#0D47A1] dark:text-[#90CAF9] border border-[#90CAF9] dark:border-[#2A4F8F]">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#2196F3] dark:text-[#64B5F6]" />
                  <span>{t("home.qrVerified")}</span>
                </span>
              </div>

              <h3 className="text-base sm:text-lg font-extrabold text-[#0D47A1] dark:text-white">
                {t("home.certTitle")}
              </h3>
              <p className="mt-2 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                {t("home.certDesc")}
              </p>
            </div>

            <Link
              href="/courses"
              className="mt-5 w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#0D47A1] dark:bg-[#2196F3] px-4 py-3 text-xs sm:text-sm font-bold text-white shadow-sm transition-colors hover:bg-[#2196F3] dark:hover:bg-[#1976D2]"
            >
              <span>{t("home.enrollNowCta")}</span>
              <ChevronRight className="w-4 h-4 rtl:rotate-180" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
