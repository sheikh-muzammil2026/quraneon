"use client";

import Link from "next/link";
import {
  Globe2,
  BookOpen,
  Award,
  ShieldCheck,
  Scale,
  Heart,
  Users,
  CheckCircle2,
  Target,
  ChevronRight,
  Eye,
  Languages,
  UserCheck,
  Sparkles,
  Library,
  GraduationCap,
  Building2,
  Check,
  ArrowUpRight,
  Briefcase,
  UserCircle2,
} from "lucide-react";
import { siteConfig } from "@/config/siteConfig";
import { useLanguage } from "@/context/LanguageContext";

const CORE_VALUES_CONFIG = [
  {
    id: "authenticity",
    icon: ShieldCheck,
    tagKey: "about.val1Tag",
    titleKey: "about.val1Title",
    descKey: "about.val1Desc",
  },
  {
    id: "excellence",
    icon: Award,
    tagKey: "about.val2Tag",
    titleKey: "about.val2Title",
    descKey: "about.val2Desc",
  },
  {
    id: "integrity",
    icon: Scale,
    tagKey: "about.val3Tag",
    titleKey: "about.val3Title",
    descKey: "about.val3Desc",
  },
  {
    id: "knowledge",
    icon: BookOpen,
    tagKey: "about.val4Tag",
    titleKey: "about.val4Title",
    descKey: "about.val4Desc",
  },
  {
    id: "character",
    icon: Heart,
    tagKey: "about.val5Tag",
    titleKey: "about.val5Title",
    descKey: "about.val5Desc",
  },
  {
    id: "respect",
    icon: Users,
    tagKey: "about.val6Tag",
    titleKey: "about.val6Title",
    descKey: "about.val6Desc",
  },
  {
    id: "accessibility",
    icon: Globe2,
    tagKey: "about.val7Tag",
    titleKey: "about.val7Title",
    descKey: "about.val7Desc",
  },
  {
    id: "responsibility",
    icon: CheckCircle2,
    tagKey: "about.val8Tag",
    titleKey: "about.val8Title",
    descKey: "about.val8Desc",
  },
];

export default function AboutSection({ isFullPage = true }) {
  const { lang, t, formatNumber } = useLanguage();

  const chairman = siteConfig.identity?.leadership?.chairman || {};
  const chairmanName =
    lang === "ar"
      ? chairman.nameAr || chairman.nameEn || chairman.name
      : lang === "bn"
      ? chairman.name || chairman.nameEn
      : chairman.nameEn || chairman.name;
  const chairmanRole =
    lang === "ar"
      ? chairman.roleAr || chairman.roleEn
      : lang === "bn"
      ? chairman.roleBn || chairman.roleEn
      : chairman.roleEn || chairman.roleBn;
  const chairmanBio =
    lang === "ar"
      ? chairman.bioAr || chairman.bioEn
      : lang === "bn"
      ? chairman.bioBn || chairman.bioEn
      : chairman.bioEn || chairman.bioBn;
  const facultyOverviewText =
    lang === "bn"
      ? siteConfig.identity?.leadership?.facultyOverview?.bn
      : siteConfig.identity?.leadership?.facultyOverview?.en ||
        siteConfig.identity?.leadership?.facultyOverview?.bn;

  const padNum = (n) => formatNumber(n < 10 ? `0${n}` : `${n}`);

  const futureRoadmap = [
    {
      step: padNum(1),
      title: t("about.rm1Title"),
      titleEn: "Multilingual Expansion",
      desc: t("about.rm1Desc"),
      icon: Languages,
    },
    {
      step: padNum(2),
      title: t("about.rm2Title"),
      titleEn: "Smart LMS & Digital Library",
      desc: t("about.rm2Desc"),
      icon: Library,
    },
    {
      step: padNum(3),
      title: t("about.rm3Title"),
      titleEn: "Faculty Excellence & Training",
      desc: t("about.rm3Desc"),
      icon: GraduationCap,
    },
    {
      step: padNum(4),
      title: t("about.rm4Title"),
      titleEn: "Global Institutional Collaboration",
      desc: t("about.rm4Desc"),
      icon: Building2,
    },
    {
      step: padNum(5),
      title: t("about.rm5Title"),
      titleEn: "Official Accreditation",
      desc: t("about.rm5Desc"),
      icon: Award,
    },
  ];

  const academicDisciplines = [
    { label: t("about.discQuran"), code: "Quran" },
    { label: t("about.discHadith"), code: "Hadith" },
    { label: t("about.discTafsir"), code: "Tafsir" },
    { label: t("about.discFiqh"), code: "Fiqh" },
    { label: t("about.discAqeedah"), code: "Aqeedah" },
    { label: t("about.discSeerah"), code: "Seerah" },
    { label: t("about.discArabic"), code: "Arabic" },
  ];

  // VIEW MODE A: COMPACT HOME PAGE SUMMARY HOOK
  if (!isFullPage) {
    return (
      <section className="relative overflow-hidden py-16 sm:py-20 bg-gradient-to-b from-[#F4F9FF] via-white to-[#E3F2FD]/60 dark:from-[#0B1730] dark:via-[#081226] dark:to-[#0F1F3D] border-t border-[#90CAF9]/40 dark:border-[#1E3A6D] font-bornomala transition-colors duration-200">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 end-12 h-72 w-72 rounded-full bg-[#2196F3]/10 blur-3xl"
        />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-8 border-b border-[#90CAF9]/50 dark:border-[#1E3A6D]">
            <div className="space-y-2.5 max-w-2xl">
              <div className="inline-flex items-center gap-2 rounded-full bg-white dark:bg-[#162C54] border border-[#90CAF9]/80 dark:border-[#244785] px-3.5 py-1 text-xs font-bold text-[#0D47A1] dark:text-[#90CAF9] shadow-2xs">
                <Globe2 className="w-3.5 h-3.5 text-[#2196F3]" />
                <span>{t("about.compactBadge")}</span>
              </div>

              <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-[#0D47A1] dark:text-white tracking-tight leading-tight">
                {t("brand.short")} —{" "}
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#0D47A1] to-[#2196F3] dark:from-[#64B5F6] dark:to-[#90CAF9]">
                  {t("about.compactHeadingHighlight")}
                </span>
              </h2>
            </div>

            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 max-w-md lg:text-end leading-relaxed">
              {t("about.compactSubtitle")}
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            <div className="lg:col-span-5 relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#072B66] via-[#0D47A1] to-[#1565C0] dark:from-[#0A1E46] dark:via-[#0F2F6B] dark:to-[#15418D] text-white p-7 shadow-[0_18px_40px_-15px_rgba(13,71,161,0.28)] dark:border dark:border-[#244785] flex flex-col justify-between transition-transform duration-200 hover:-translate-y-1">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 opacity-15 bg-lattice"
              />
              <div className="relative space-y-4">
                <div className="flex items-center justify-between">
                  <div className="w-11 h-11 rounded-2xl bg-white/15 backdrop-blur-md border border-white/25 flex items-center justify-center">
                    <UserCheck className="w-5 h-5 text-[#90CAF9]" />
                  </div>
                  <span className="rounded-lg bg-white/15 px-2.5 py-1 text-xs font-extrabold text-[#90CAF9]">
                    {padNum(1)}
                  </span>
                </div>

                <h3 className="text-xl font-extrabold text-white leading-snug">
                  {t("about.compactCard1Title")}
                </h3>

                <p className="text-xs sm:text-sm text-[#E3F2FD]/90 leading-relaxed">
                  {t("about.compactCard1Desc")}
                </p>
              </div>

              <div className="relative mt-6 pt-3.5 border-t border-white/15 flex items-center justify-between text-[11px] font-bold text-[#90CAF9]">
                <span>{t("about.compactCard1Footer")}</span>
                <span className="font-ubuntu-sans uppercase tracking-wider">
                  ONE-TO-ONE LIVE
                </span>
              </div>
            </div>

            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div className="group rounded-3xl bg-white dark:bg-[#0F1F3D] border border-[#90CAF9]/70 dark:border-[#1E3A6D] p-6 shadow-[0_18px_40px_-15px_rgba(13,71,161,0.14)] dark:shadow-black/30 hover:border-[#2196F3] transition-all duration-200 hover:-translate-y-1 flex flex-col justify-between">
                <div className="space-y-3.5">
                  <div className="flex items-center justify-between">
                    <div className="w-11 h-11 rounded-2xl bg-[#E3F2FD] dark:bg-[#162C54] text-[#0D47A1] flex items-center justify-center group-hover:bg-[#0D47A1] group-hover:text-white transition-colors">
                      <Languages className="w-5 h-5 text-[#2196F3] group-hover:text-white transition-colors" />
                    </div>
                    <span className="rounded-lg bg-[#F4F9FF] dark:bg-[#13264A] border border-[#90CAF9]/60 dark:border-[#244785] px-2.5 py-1 text-xs font-extrabold text-[#2196F3] dark:text-[#64B5F6]">
                      {padNum(2)}
                    </span>
                  </div>

                  <h3 className="text-lg font-extrabold text-[#0D47A1] dark:text-white">
                    {t("about.compactCard2Title")}
                  </h3>

                  <p className="text-xs sm:text-[13px] text-slate-600 dark:text-slate-300 leading-relaxed">
                    {t("about.compactCard2Desc")}
                  </p>
                </div>

                <div className="mt-5 pt-3 border-t border-slate-100 dark:border-[#1E3A6D] text-[11px] font-bold text-[#0D47A1] dark:text-[#90CAF9] font-ubuntu-sans">
                  English • العربية • বাংলা
                </div>
              </div>

              <div className="group rounded-3xl bg-[#F4F9FF] dark:bg-[#13264A] border border-[#90CAF9]/80 dark:border-[#244785] p-6 shadow-[0_18px_40px_-15px_rgba(13,71,161,0.14)] dark:shadow-black/30 hover:border-[#2196F3] transition-all duration-200 hover:-translate-y-1 flex flex-col justify-between">
                <div className="space-y-3.5">
                  <div className="flex items-center justify-between">
                    <div className="w-11 h-11 rounded-2xl bg-white dark:bg-[#0F1F3D] border border-[#90CAF9]/70 dark:border-[#244785] text-[#0D47A1] flex items-center justify-center group-hover:bg-[#0D47A1] group-hover:text-white transition-colors">
                      <BookOpen className="w-5 h-5 text-[#2196F3] group-hover:text-white transition-colors" />
                    </div>
                    <span className="rounded-lg bg-white dark:bg-[#0F1F3D] border border-[#90CAF9]/60 dark:border-[#244785] px-2.5 py-1 text-xs font-extrabold text-[#2196F3] dark:text-[#64B5F6]">
                      {padNum(3)}
                    </span>
                  </div>

                  <h3 className="text-lg font-extrabold text-[#0D47A1] dark:text-white">
                    {t("about.compactCard3Title")}
                  </h3>

                  <p className="text-xs sm:text-[13px] text-slate-600 dark:text-slate-300 leading-relaxed">
                    {t("about.compactCard3Desc")}
                  </p>
                </div>

                <div className="mt-5 pt-3 border-t border-[#90CAF9]/40 dark:border-[#1E3A6D] text-[11px] font-bold text-[#0D47A1] dark:text-[#90CAF9]">
                  {t("about.compactCard3Footer")}
                </div>
              </div>
            </div>
          </div>

          <div className="rounded-3xl bg-gradient-to-r from-[#F4F9FF] via-white to-[#E3F2FD]/70 dark:from-[#13264A] dark:via-[#0F1F3D] dark:to-[#162C54] border border-[#90CAF9]/80 dark:border-[#244785] p-5 sm:p-6 shadow-[0_18px_40px_-15px_rgba(13,71,161,0.12)] flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="text-center sm:text-start space-y-1">
              <span className="text-xs font-extrabold text-[#0D47A1] dark:text-[#90CAF9] font-ubuntu-sans block">
                {t("brand.name")}
              </span>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300">
                {t("about.compactCtaDesc")}
              </p>
            </div>
            <Link
              href="/about"
              className="group inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#0D47A1] to-[#2196F3] px-5 py-3 text-xs sm:text-sm font-bold text-white shadow-md shadow-[#0D47A1]/20 transition-all hover:shadow-lg hover:-translate-y-0.5 shrink-0"
            >
              <span>{t("about.fullProfileBtn")}</span>
              <ArrowUpRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </Link>
          </div>
        </div>
      </section>
    );
  }

  // VIEW MODE B: FULL ABOUT PAGE (/about)
  return (
    <div className="min-h-screen bg-gradient-to-b from-[#F4F9FF] via-white to-[#E3F2FD]/40 dark:from-[#081226] dark:via-[#0B1730] dark:to-[#0F1F3D] font-bornomala transition-colors duration-200">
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

        <div className="relative max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="inline-flex items-center gap-2 rounded-full bg-white/10 backdrop-blur-md border border-white/20 px-4 py-1.5 text-xs font-bold text-[#90CAF9] mb-4">
            <Globe2 className="w-3.5 h-3.5" />
            <span>{t("about.badge")}</span>
          </div>

          <h1 className="text-2xl sm:text-4xl lg:text-[44px] font-extrabold tracking-tight leading-[1.2] text-white">
            {t("brand.name")}
          </h1>

          <p className="mt-3 text-xs sm:text-base text-[#E3F2FD]/90 font-ubuntu-sans tracking-wide">
            {t("brand.tagline")}
          </p>
        </div>
      </section>

      {/* OVERLAPPING FLOATING HIGHLIGHTS */}
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-16 sm:-mt-20">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="rounded-3xl bg-white dark:bg-[#0F1F3D] border border-[#90CAF9]/70 dark:border-[#1E3A6D] p-6 shadow-[0_18px_40px_-15px_rgba(13,71,161,0.14)] dark:shadow-black/30 flex items-start gap-4 transition-transform duration-200 hover:-translate-y-1">
            <div className="w-12 h-12 rounded-2xl bg-[#E3F2FD] dark:bg-[#162C54] text-[#0D47A1] flex items-center justify-center shrink-0">
              <Globe2 className="w-6 h-6 text-[#2196F3]" />
            </div>
            <div>
              <span className="text-[11px] font-bold text-[#2196F3] dark:text-[#64B5F6] uppercase tracking-wider block">
                {t("about.hl1Tag")}
              </span>
              <h3 className="text-base font-extrabold text-[#0D47A1] dark:text-white mt-0.5">
                {t("brand.serviceArea")}
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-300 mt-1">
                {t("brand.mode")}
              </p>
            </div>
          </div>

          <div className="rounded-3xl bg-white dark:bg-[#0F1F3D] border border-[#90CAF9]/70 dark:border-[#1E3A6D] p-6 shadow-[0_18px_40px_-15px_rgba(13,71,161,0.14)] dark:shadow-black/30 flex items-start gap-4 transition-transform duration-200 hover:-translate-y-1">
            <div className="w-12 h-12 rounded-2xl bg-[#E3F2FD] dark:bg-[#162C54] text-[#0D47A1] flex items-center justify-center shrink-0">
              <Languages className="w-6 h-6 text-[#2196F3]" />
            </div>
            <div>
              <span className="text-[11px] font-bold text-[#2196F3] dark:text-[#64B5F6] uppercase tracking-wider block">
                {t("about.hl2Tag")}
              </span>
              <h3 className="text-base font-extrabold text-[#0D47A1] dark:text-white mt-0.5">
                {t("about.hl2Title")}
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-300 mt-1 font-ubuntu-sans">
                English • العربية • বাংলা
              </p>
            </div>
          </div>

          <div className="rounded-3xl bg-white dark:bg-[#0F1F3D] border border-[#90CAF9]/70 dark:border-[#1E3A6D] p-6 shadow-[0_18px_40px_-15px_rgba(13,71,161,0.14)] dark:shadow-black/30 flex items-start gap-4 transition-transform duration-200 hover:-translate-y-1">
            <div className="w-12 h-12 rounded-2xl bg-[#0D47A1] dark:bg-[#2196F3] text-white flex items-center justify-center shrink-0">
              <BookOpen className="w-6 h-6 text-[#90CAF9] dark:text-white" />
            </div>
            <div>
              <span className="text-[11px] font-bold text-[#2196F3] dark:text-[#64B5F6] uppercase tracking-wider block">
                {t("about.hl3Tag")}
              </span>
              <h3 className="text-base font-extrabold text-[#0D47A1] dark:text-white mt-0.5">
                {t("about.hl3Title")}
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-300 mt-1">
                {t("about.hl3Sub")}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* MAIN CONTENT SECTIONS */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20 space-y-16 sm:space-y-20">
        {/* SECTION 1: INTRODUCTION */}
        <section id="introduction" className="space-y-8 scroll-mt-24">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-8 border-b border-[#90CAF9]/50 dark:border-[#1E3A6D]">
            <div className="space-y-2.5 max-w-2xl">
              <div className="inline-flex items-center gap-2 rounded-full bg-white dark:bg-[#162C54] border border-[#90CAF9]/80 dark:border-[#244785] px-3.5 py-1 text-xs font-bold text-[#0D47A1] dark:text-[#90CAF9] shadow-2xs">
                <Sparkles className="w-3.5 h-3.5 text-[#2196F3]" />
                <span>{t("about.sec1Badge")}</span>
              </div>

              <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-[#0D47A1] dark:text-white tracking-tight leading-tight">
                {t("about.sec1TitleStart")}{" "}
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#0D47A1] to-[#2196F3] dark:from-[#64B5F6] dark:to-[#90CAF9]">
                  {t("about.sec1TitleHighlight")}
                </span>
              </h2>
            </div>

            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 max-w-md lg:text-end leading-relaxed">
              {t("about.sec1Subtitle")}
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            <div className="lg:col-span-5 relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#072B66] via-[#0D47A1] to-[#1565C0] dark:from-[#0A1E46] dark:via-[#0F2F6B] dark:to-[#15418D] text-white p-7 sm:p-8 shadow-[0_18px_40px_-15px_rgba(13,71,161,0.28)] dark:border dark:border-[#244785] flex flex-col justify-between transition-transform duration-200 hover:-translate-y-1">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 opacity-15 bg-lattice"
              />
              <div className="relative space-y-5">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 backdrop-blur-md border border-white/25 px-3 py-1 text-[11px] font-bold text-[#90CAF9]">
                  <span className="w-2 h-2 rounded-full bg-[#90CAF9] animate-pulse" />
                  <span>{t("about.philosophyTag")}</span>
                </span>

                <h3 className="text-xl sm:text-2xl font-extrabold text-white leading-snug">
                  {t("about.philosophyHeading")}
                </h3>

                <p className="text-xs sm:text-sm text-[#E3F2FD]/90 leading-relaxed">
                  {t("about.philosophyDesc", { brand: t("brand.name") })}
                </p>
              </div>

              <div className="relative mt-8 pt-4 border-t border-white/15 flex items-center justify-between text-xs font-bold text-[#90CAF9]">
                <span>{t("brand.serviceArea")}</span>
                <span>{t("brand.mode")}</span>
              </div>
            </div>

            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div className="rounded-3xl bg-white dark:bg-[#0F1F3D] border border-[#90CAF9]/70 dark:border-[#1E3A6D] p-6 shadow-[0_18px_40px_-15px_rgba(13,71,161,0.14)] dark:shadow-black/30 space-y-3 transition-transform duration-200 hover:-translate-y-1">
                <div className="flex items-center gap-2 text-xs font-extrabold text-[#0D47A1] dark:text-white">
                  <div className="w-9 h-9 rounded-xl bg-[#E3F2FD] dark:bg-[#162C54] flex items-center justify-center">
                    <Languages className="w-4 h-4 text-[#2196F3]" />
                  </div>
                  <span>{t("about.threeLanguagesTitle")}</span>
                </div>
                <div className="flex flex-wrap gap-2 pt-1">
                  <span className="px-3 py-1.5 bg-[#F4F9FF] dark:bg-[#13264A] border border-[#90CAF9]/70 dark:border-[#244785] rounded-xl text-xs font-bold text-[#0D47A1] dark:text-[#90CAF9]">
                    {t("about.langEnChip")}
                  </span>
                  <span className="px-3 py-1.5 bg-[#F4F9FF] dark:bg-[#13264A] border border-[#90CAF9]/70 dark:border-[#244785] rounded-xl text-xs font-bold text-[#0D47A1] dark:text-[#90CAF9]">
                    {t("about.langArChip")}
                  </span>
                  <span className="px-3 py-1.5 bg-[#F4F9FF] dark:bg-[#13264A] border border-[#90CAF9]/70 dark:border-[#244785] rounded-xl text-xs font-bold text-[#0D47A1] dark:text-[#90CAF9]">
                    {t("about.langBnChip")}
                  </span>
                </div>
              </div>

              <div className="rounded-3xl bg-[#F4F9FF] dark:bg-[#13264A] border border-[#90CAF9]/80 dark:border-[#244785] p-6 shadow-[0_18px_40px_-15px_rgba(13,71,161,0.14)] dark:shadow-black/30 space-y-3 transition-transform duration-200 hover:-translate-y-1">
                <div className="flex items-center gap-2 text-xs font-extrabold text-[#0D47A1] dark:text-white">
                  <div className="w-9 h-9 rounded-xl bg-white dark:bg-[#0F1F3D] border border-[#90CAF9]/70 dark:border-[#244785] flex items-center justify-center">
                    <Users className="w-4 h-4 text-[#2196F3]" />
                  </div>
                  <span>{t("about.allAgesTitle")}</span>
                </div>
                <div className="flex flex-wrap gap-2 pt-1">
                  <span className="px-3 py-1.5 bg-white dark:bg-[#0F1F3D] border border-[#90CAF9]/70 dark:border-[#244785] rounded-xl text-xs font-bold text-[#0D47A1] dark:text-[#90CAF9]">
                    {t("about.ageKids")}
                  </span>
                  <span className="px-3 py-1.5 bg-white dark:bg-[#0F1F3D] border border-[#90CAF9]/70 dark:border-[#244785] rounded-xl text-xs font-bold text-[#0D47A1] dark:text-[#90CAF9]">
                    {t("about.ageYouth")}
                  </span>
                  <span className="px-3 py-1.5 bg-white dark:bg-[#0F1F3D] border border-[#90CAF9]/70 dark:border-[#244785] rounded-xl text-xs font-bold text-[#0D47A1] dark:text-[#90CAF9]">
                    {t("about.ageAdults")}
                  </span>
                </div>
              </div>

              <div className="sm:col-span-2 rounded-3xl bg-white dark:bg-[#0F1F3D] border border-[#90CAF9]/70 dark:border-[#1E3A6D] p-6 shadow-[0_18px_40px_-15px_rgba(13,71,161,0.14)] dark:shadow-black/30 space-y-3.5 transition-transform duration-200 hover:-translate-y-1">
                <span className="text-xs sm:text-sm font-extrabold text-[#0D47A1] dark:text-white block">
                  {t("about.disciplinesHeading")}
                </span>
                <div className="flex flex-wrap gap-2">
                  {academicDisciplines.map((item) => (
                    <span
                      key={item.code}
                      className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-[#F4F9FF] dark:bg-[#13264A] border border-[#90CAF9]/80 dark:border-[#244785] text-xs font-bold text-[#0D47A1] dark:text-[#90CAF9] hover:border-[#2196F3] transition"
                    >
                      <span className="w-1.5 h-1.5 rounded-full bg-[#2196F3]" />
                      <span>{item.label}</span>
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 1B: MANAGEMENT & LEADERSHIP */}
        <section id="leadership" className="space-y-8 scroll-mt-24">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-8 border-b border-[#90CAF9]/50 dark:border-[#1E3A6D]">
            <div className="space-y-2.5 max-w-2xl">
              <div className="inline-flex items-center gap-2 rounded-full bg-white dark:bg-[#162C54] border border-[#90CAF9]/80 dark:border-[#244785] px-3.5 py-1 text-xs font-bold text-[#0D47A1] dark:text-[#90CAF9] shadow-2xs">
                <ShieldCheck className="w-3.5 h-3.5 text-[#2196F3]" />
                <span>{t("about.leadershipBadge")}</span>
              </div>

              <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-[#0D47A1] dark:text-white tracking-tight leading-tight">
                {t("about.leadershipTitleStart")}{" "}
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#0D47A1] to-[#2196F3] dark:from-[#64B5F6] dark:to-[#90CAF9]">
                  {t("about.leadershipTitleHighlight")}
                </span>
              </h2>
            </div>

            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 max-w-md lg:text-end leading-relaxed">
              {t("about.leadershipSubtitle")}
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            <div className="lg:col-span-5 relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#072B66] via-[#0D47A1] to-[#1565C0] dark:from-[#0A1E46] dark:via-[#0F2F6B] dark:to-[#15418D] text-white p-7 shadow-[0_18px_40px_-15px_rgba(13,71,161,0.28)] dark:border dark:border-[#244785] flex flex-col justify-between gap-6">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 opacity-15 bg-lattice"
              />
              <div className="relative space-y-4">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 backdrop-blur-md border border-white/25 px-3 py-1 text-[11px] font-bold text-[#90CAF9]">
                  <Award className="w-3.5 h-3.5" />
                  <span>{t("about.leadershipPatronLabel")}</span>
                </span>
                <div className="flex items-center gap-4 pt-1">
                  <div className="w-14 h-14 rounded-2xl bg-white/15 border border-white/25 flex items-center justify-center shrink-0">
                    <UserCircle2 className="w-8 h-8 text-[#90CAF9]" />
                  </div>
                  <div>
                    <h3 className="text-xl font-extrabold text-white leading-snug">
                      {chairmanName}
                    </h3>
                    <p className="text-xs font-bold text-[#90CAF9] mt-0.5">
                      {chairmanRole}
                    </p>
                  </div>
                </div>
                <p className="text-xs sm:text-sm text-[#E3F2FD]/90 leading-relaxed">
                  {chairmanBio}
                </p>
              </div>
              <div className="relative pt-4 border-t border-white/15 flex items-center justify-between text-[11px] font-bold text-[#90CAF9]">
                <span>{t("brand.short")}</span>
                <span>{t("brand.mode")}</span>
              </div>
            </div>

            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div className="rounded-3xl bg-white dark:bg-[#0F1F3D] border border-[#90CAF9]/70 dark:border-[#1E3A6D] p-6 shadow-[0_18px_40px_-15px_rgba(13,71,161,0.14)] dark:shadow-black/30 flex flex-col justify-between gap-4">
                <div className="space-y-3">
                  <div className="w-11 h-11 rounded-2xl bg-[#E3F2FD] dark:bg-[#162C54] text-[#2196F3] flex items-center justify-center">
                    <GraduationCap className="w-5 h-5" />
                  </div>
                  <h3 className="text-lg font-extrabold text-[#0D47A1] dark:text-white">
                    {t("about.leadershipFacultyPanelTitle")}
                  </h3>
                  <p className="text-xs sm:text-[13px] text-slate-600 dark:text-slate-300 leading-relaxed">
                    {facultyOverviewText}
                  </p>
                </div>
                <Link
                  href="/career"
                  className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#0D47A1] dark:text-[#64B5F6] hover:text-[#2196F3] transition-colors"
                >
                  <Briefcase className="w-3.5 h-3.5" />
                  <span>{t("about.leadershipJoinFacultyBtn")}</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </Link>
              </div>

              <div className="rounded-3xl bg-[#F4F9FF] dark:bg-[#13264A] border border-[#90CAF9]/80 dark:border-[#244785] p-6 shadow-[0_18px_40px_-15px_rgba(13,71,161,0.14)] dark:shadow-black/30 flex flex-col justify-between gap-4">
                <div className="space-y-3">
                  <div className="w-11 h-11 rounded-2xl bg-white dark:bg-[#0F1F3D] border border-[#90CAF9]/70 dark:border-[#244785] text-[#2196F3] flex items-center justify-center">
                    <ShieldCheck className="w-5 h-5" />
                  </div>
                  <h3 className="text-lg font-extrabold text-[#0D47A1] dark:text-white">
                    {t("about.leadershipQualityTitle")}
                  </h3>
                  <p className="text-xs sm:text-[13px] text-slate-600 dark:text-slate-300 leading-relaxed">
                    {t("about.leadershipQualityDesc")}
                  </p>
                </div>
                <div className="pt-3 border-t border-[#90CAF9]/40 dark:border-[#1E3A6D] text-[11px] font-bold text-[#0D47A1] dark:text-[#90CAF9]">
                  {t("home.academicMonitoring")}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 2: VISION & MISSION */}
        <section id="vision-mission" className="space-y-8 scroll-mt-24">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-8 border-b border-[#90CAF9]/50 dark:border-[#1E3A6D]">
            <div className="space-y-2.5">
              <div className="inline-flex items-center gap-2 rounded-full bg-white dark:bg-[#162C54] border border-[#90CAF9]/80 dark:border-[#244785] px-3.5 py-1 text-xs font-bold text-[#0D47A1] dark:text-[#90CAF9] shadow-2xs">
                <Target className="w-3.5 h-3.5 text-[#2196F3]" />
                <span>{t("about.vmBadge")}</span>
              </div>
              <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-[#0D47A1] dark:text-white tracking-tight">
                {t("about.vmTitleStart")}{" "}
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#0D47A1] to-[#2196F3] dark:from-[#64B5F6] dark:to-[#90CAF9]">
                  {t("about.vmTitleHighlight")}
                </span>
              </h2>
            </div>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 max-w-md lg:text-end leading-relaxed">
              {t("about.vmSubtitle")}
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-7 items-stretch">
            {/* Vision Card */}
            <div className="rounded-3xl bg-white dark:bg-[#0F1F3D] border border-[#90CAF9]/70 dark:border-[#1E3A6D] overflow-hidden shadow-[0_18px_40px_-15px_rgba(13,71,161,0.14)] dark:shadow-black/30 flex flex-col justify-between transition-all duration-200 hover:border-[#2196F3] hover:-translate-y-1">
              <div className="p-6 sm:p-8 space-y-5">
                <div className="flex items-center justify-between border-b border-[#90CAF9]/40 dark:border-[#1E3A6D] pb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-11 h-11 rounded-2xl bg-[#E3F2FD] dark:bg-[#162C54] text-[#0D47A1] flex items-center justify-center shrink-0 border border-[#90CAF9]/60 dark:border-[#244785]">
                      <Eye className="w-5 h-5 text-[#2196F3]" />
                    </div>
                    <div>
                      <span className="text-[11px] font-bold text-[#2196F3] dark:text-[#64B5F6] uppercase tracking-wider font-ubuntu-sans block">
                        {t("about.visionLabel")}
                      </span>
                      <h3 className="text-xl font-extrabold text-[#0D47A1] dark:text-white">
                        {t("about.visionTitle")}
                      </h3>
                    </div>
                  </div>
                  <span className="rounded-lg bg-[#F4F9FF] dark:bg-[#13264A] border border-[#90CAF9]/60 dark:border-[#244785] px-2.5 py-1 text-xs font-extrabold text-[#2196F3] dark:text-[#64B5F6]">
                    {padNum(1)}
                  </span>
                </div>

                <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-200 leading-relaxed bg-[#F4F9FF] dark:bg-[#13264A] p-4 rounded-2xl border border-[#90CAF9]/50 dark:border-[#244785]">
                  {t("about.visionLead")}
                </p>

                <div className="space-y-3 pt-1">
                  <div className="flex items-start gap-2.5 p-3 rounded-2xl bg-slate-50 dark:bg-[#13264A]/70 border border-slate-100 dark:border-[#1E3A6D] text-xs">
                    <Check className="w-4 h-4 text-[#2196F3] shrink-0 mt-0.5" />
                    <div className="text-slate-700 dark:text-slate-300">
                      <strong className="text-[#0D47A1] dark:text-white font-bold block mb-0.5">
                        {t("about.visionPt1Title")}
                      </strong>
                      {t("about.visionPt1Desc")}
                    </div>
                  </div>

                  <div className="flex items-start gap-2.5 p-3 rounded-2xl bg-slate-50 dark:bg-[#13264A]/70 border border-slate-100 dark:border-[#1E3A6D] text-xs">
                    <Check className="w-4 h-4 text-[#2196F3] shrink-0 mt-0.5" />
                    <div className="text-slate-700 dark:text-slate-300">
                      <strong className="text-[#0D47A1] dark:text-white font-bold block mb-0.5">
                        {t("about.visionPt2Title")}
                      </strong>
                      {t("about.visionPt2Desc")}
                    </div>
                  </div>

                  <div className="flex items-start gap-2.5 p-3 rounded-2xl bg-[#E3F2FD]/45 dark:bg-[#162C54] border border-[#90CAF9]/60 dark:border-[#244785] text-xs">
                    <Check className="w-4 h-4 text-[#2196F3] shrink-0 mt-0.5" />
                    <div className="text-slate-700 dark:text-slate-200">
                      <strong className="text-[#0D47A1] dark:text-white font-bold block mb-0.5">
                        {t("about.visionPt3Title")}
                      </strong>
                      {t("about.visionPt3Desc")}
                    </div>
                  </div>
                </div>
              </div>

              <div className="px-6 sm:px-8 py-3.5 bg-gradient-to-r from-[#F4F9FF] to-[#E3F2FD]/60 dark:from-[#13264A] dark:to-[#162C54] border-t border-[#90CAF9]/50 dark:border-[#1E3A6D] text-[11px] font-bold text-[#0D47A1] dark:text-[#90CAF9]">
                {t("about.visionFooter")}
              </div>
            </div>

            {/* Mission Card */}
            <div className="rounded-3xl bg-[#F4F9FF] dark:bg-[#13264A] border border-[#90CAF9]/80 dark:border-[#244785] overflow-hidden shadow-[0_18px_40px_-15px_rgba(13,71,161,0.14)] dark:shadow-black/30 flex flex-col justify-between transition-all duration-200 hover:border-[#2196F3] hover:-translate-y-1">
              <div className="p-6 sm:p-8 space-y-5">
                <div className="flex items-center justify-between border-b border-[#90CAF9]/40 dark:border-[#1E3A6D] pb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-11 h-11 rounded-2xl bg-white dark:bg-[#0F1F3D] text-[#0D47A1] flex items-center justify-center shrink-0 border border-[#90CAF9]/70 dark:border-[#244785]">
                      <Target className="w-5 h-5 text-[#2196F3]" />
                    </div>
                    <div>
                      <span className="text-[11px] font-bold text-[#2196F3] dark:text-[#64B5F6] uppercase tracking-wider font-ubuntu-sans block">
                        {t("about.missionLabel")}
                      </span>
                      <h3 className="text-xl font-extrabold text-[#0D47A1] dark:text-white">
                        {t("about.missionTitle")}
                      </h3>
                    </div>
                  </div>
                  <span className="rounded-lg bg-white dark:bg-[#0F1F3D] border border-[#90CAF9]/60 dark:border-[#244785] px-2.5 py-1 text-xs font-extrabold text-[#2196F3] dark:text-[#64B5F6]">
                    {padNum(2)}
                  </span>
                </div>

                <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-200 leading-relaxed bg-white dark:bg-[#0F1F3D] p-4 rounded-2xl border border-[#90CAF9]/50 dark:border-[#244785]">
                  {t("about.missionLead")}
                </p>

                <div className="space-y-3 pt-1">
                  <div className="flex items-start gap-2.5 p-3 rounded-2xl bg-white dark:bg-[#0F1F3D] border border-[#90CAF9]/40 dark:border-[#1E3A6D] text-xs">
                    <Check className="w-4 h-4 text-[#2196F3] shrink-0 mt-0.5" />
                    <div className="text-slate-700 dark:text-slate-300">
                      <strong className="text-[#0D47A1] dark:text-white font-bold block mb-0.5">
                        {t("about.missionPt1Title")}
                      </strong>
                      {t("about.missionPt1Desc")}
                    </div>
                  </div>

                  <div className="flex items-start gap-2.5 p-3.5 rounded-2xl bg-gradient-to-r from-[#E3F2FD] to-white dark:from-[#162C54] dark:to-[#0F1F3D] border border-[#2196F3] shadow-2xs text-xs">
                    <UserCheck className="w-4 h-4 text-[#2196F3] shrink-0 mt-0.5" />
                    <div className="text-slate-700 dark:text-slate-200">
                      <strong className="text-[#0D47A1] dark:text-white font-bold flex flex-wrap items-center gap-1.5 mb-0.5">
                        <span>{t("about.missionPt2Title")}</span>
                        <span className="px-2 py-0.5 bg-[#0D47A1] dark:bg-[#2196F3] text-white rounded-full text-[10px]">
                          {t("about.missionPt2Badge")}
                        </span>
                      </strong>
                      {t("about.missionPt2Desc")}
                    </div>
                  </div>

                  <div className="flex items-start gap-2.5 p-3 rounded-2xl bg-white dark:bg-[#0F1F3D] border border-[#90CAF9]/40 dark:border-[#1E3A6D] text-xs">
                    <Check className="w-4 h-4 text-[#2196F3] shrink-0 mt-0.5" />
                    <div className="text-slate-700 dark:text-slate-300">
                      <strong className="text-[#0D47A1] dark:text-white font-bold block mb-0.5">
                        {t("about.missionPt3Title")}
                      </strong>
                      {t("about.missionPt3Desc")}
                    </div>
                  </div>
                </div>
              </div>

              <div className="px-6 sm:px-8 py-3.5 bg-white dark:bg-[#0F1F3D] border-t border-[#90CAF9]/50 dark:border-[#1E3A6D] text-[11px] font-bold text-[#0D47A1] dark:text-[#90CAF9]">
                {t("about.missionFooter")}
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 3: CORE VALUES */}
        <section id="core-values" className="rounded-3xl bg-white dark:bg-[#0F1F3D] border border-[#90CAF9]/70 dark:border-[#1E3A6D] p-6 sm:p-8 lg:p-10 shadow-[0_18px_40px_-15px_rgba(13,71,161,0.14)] dark:shadow-black/30 space-y-8 scroll-mt-24">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-6 border-b border-[#90CAF9]/50 dark:border-[#1E3A6D]">
            <div className="space-y-2">
              <div className="inline-flex items-center gap-2 rounded-full bg-[#F4F9FF] dark:bg-[#162C54] border border-[#90CAF9]/80 dark:border-[#244785] px-3.5 py-1 text-xs font-bold text-[#0D47A1] dark:text-[#90CAF9]">
                <Award className="w-3.5 h-3.5 text-[#2196F3]" />
                <span>{t("about.valuesBadge")}</span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0D47A1] dark:text-white tracking-tight">
                {t("about.valuesTitleStart") ? `${t("about.valuesTitleStart")} ` : ""}
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#0D47A1] to-[#2196F3] dark:from-[#64B5F6] dark:to-[#90CAF9]">
                  {t("about.valuesTitleHighlight")}
                </span>
              </h2>
            </div>

            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 max-w-md lg:text-end">
              {t("about.valuesSubtitle")}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {CORE_VALUES_CONFIG.map((val, idx) => {
              const IconComponent = val.icon || ShieldCheck;
              return (
                <div
                  key={val.id}
                  className="p-4 rounded-2xl bg-[#F4F9FF] dark:bg-[#13264A] border border-[#90CAF9]/60 dark:border-[#244785] hover:border-[#2196F3] hover:bg-white dark:hover:bg-[#162C54] transition-all duration-200 hover:-translate-y-1 space-y-2.5 flex flex-col justify-between group shadow-2xs"
                >
                  <div className="flex items-center justify-between">
                    <div className="w-9 h-9 rounded-xl bg-white dark:bg-[#0F1F3D] border border-[#90CAF9]/60 dark:border-[#244785] text-[#0D47A1] flex items-center justify-center group-hover:bg-[#0D47A1] group-hover:text-white transition">
                      <IconComponent className="w-4 h-4 text-[#2196F3] group-hover:text-white" />
                    </div>
                    <div className="flex items-center gap-1.5">
                      <span className="text-[10px] font-bold text-slate-400">
                        {t(val.tagKey)}
                      </span>
                      <span className="text-[10px] font-extrabold text-[#0D47A1] dark:text-[#90CAF9] bg-white dark:bg-[#0F1F3D] px-1.5 py-0.5 rounded-md border border-[#90CAF9]/50 dark:border-[#244785]">
                        {padNum(idx + 1)}
                      </span>
                    </div>
                  </div>
                  <div>
                    <h4 className="font-extrabold text-sm text-[#0D47A1] dark:text-white">
                      {t(val.titleKey)}
                    </h4>
                    <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed line-clamp-2 mt-1">
                      {t(val.descKey)}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* SECTION 4: FUTURE ROADMAP */}
        <section id="roadmap" className="rounded-3xl bg-white dark:bg-[#0F1F3D] border border-[#90CAF9]/70 dark:border-[#1E3A6D] p-6 sm:p-8 lg:p-10 shadow-[0_18px_40px_-15px_rgba(13,71,161,0.14)] dark:shadow-black/30 space-y-8 scroll-mt-24">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-6 border-b border-[#90CAF9]/50 dark:border-[#1E3A6D]">
            <div className="space-y-2">
              <div className="inline-flex items-center gap-2 rounded-full bg-[#F4F9FF] dark:bg-[#162C54] border border-[#90CAF9]/80 dark:border-[#244785] px-3.5 py-1 text-xs font-bold text-[#0D47A1] dark:text-[#90CAF9]">
                <Sparkles className="w-3.5 h-3.5 text-[#2196F3]" />
                <span>{t("about.roadmapBadge")}</span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0D47A1] dark:text-white tracking-tight">
                {t("about.roadmapTitleStart")}{" "}
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#0D47A1] to-[#2196F3] dark:from-[#64B5F6] dark:to-[#90CAF9]">
                  {t("about.roadmapTitleHighlight")}
                </span>
              </h2>
            </div>

            <span className="text-xs font-bold text-[#0D47A1] dark:text-[#90CAF9] bg-[#E3F2FD] dark:bg-[#162C54] border border-[#90CAF9]/70 dark:border-[#244785] px-3.5 py-1.5 rounded-full self-start lg:self-auto">
              {t("about.roadmapCount")}
            </span>
          </div>

          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            {t("about.roadmapIntro", { brand: t("brand.short") })}
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {futureRoadmap.map((item, idx) => {
              const IconComp = item.icon;
              const isFirst = idx === 0;
              return (
                <div
                  key={item.step}
                  className={`p-5 rounded-3xl border transition-all duration-200 hover:-translate-y-1 flex flex-col justify-between space-y-4 ${
                    isFirst
                      ? "bg-gradient-to-br from-[#F4F9FF] via-white to-[#E3F2FD]/70 dark:from-[#162C54] dark:via-[#13264A] dark:to-[#0F1F3D] border-2 border-[#2196F3] shadow-soft"
                      : "bg-white dark:bg-[#13264A] border-[#90CAF9]/70 dark:border-[#244785] hover:border-[#2196F3] shadow-2xs"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="w-8 h-8 rounded-xl bg-[#0D47A1] dark:bg-[#2196F3] text-white text-xs font-extrabold flex items-center justify-center shadow-2xs">
                      {item.step}
                    </span>
                    <div className="w-9 h-9 rounded-xl bg-[#E3F2FD] dark:bg-[#162C54] text-[#2196F3] flex items-center justify-center">
                      <IconComp className="w-4 h-4" />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <h4 className="font-extrabold text-base text-[#0D47A1] dark:text-white">
                      {item.title}
                    </h4>
                    <span className="text-[11px] font-medium text-slate-400 font-ubuntu-sans block">
                      {item.titleEn}
                    </span>
                    <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed pt-1">
                      {item.desc}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#072B66] via-[#0D47A1] to-[#1565C0] dark:from-[#0A1E46] dark:via-[#0F2F6B] dark:to-[#15418D] p-6 sm:p-8 text-white text-center sm:text-start flex flex-col lg:flex-row items-center justify-between gap-6 shadow-[0_18px_40px_-15px_rgba(13,71,161,0.3)] dark:border dark:border-[#244785]">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 opacity-15 bg-lattice"
            />
            <div className="relative space-y-1.5">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#90CAF9]">
                <ShieldCheck className="w-4 h-4" />
                <span>{t("about.pledgeLabel")}</span>
              </span>
              <p className="text-xs sm:text-sm text-[#E3F2FD]/95 font-semibold max-w-2xl leading-relaxed">
                {t("brand.pledge")}
              </p>
            </div>
            <div className="relative flex flex-wrap items-center justify-center gap-3 shrink-0">
              <Link
                href="/courses"
                className="group px-5 py-3 bg-white dark:bg-[#2196F3] text-[#0D47A1] dark:text-white hover:bg-[#E3F2FD] dark:hover:bg-[#1976D2] font-extrabold text-xs sm:text-sm rounded-xl transition shadow-md flex items-center gap-1.5"
              >
                <span>{t("home.exploreCourses")}</span>
                <ChevronRight className="w-4 h-4 rtl:rotate-180 transition-transform group-hover:translate-x-0.5 rtl:group-hover:-translate-x-0.5" />
              </Link>
              <Link
                href="/contact"
                className="px-5 py-3 border border-white/35 bg-white/10 backdrop-blur-xs text-white hover:bg-white/20 font-bold text-xs sm:text-sm rounded-xl transition"
              >
                {t("nav.contact")}
              </Link>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
