"use client";

import Link from "next/link";
import {
  Languages,
  Video,
  UserCheck,
  GraduationCap,
  ChevronRight,
  ArrowRight,
  Globe2,
  Sparkles,
  ShieldCheck,
  CheckCircle2,
} from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";

export default function InstitutionalTeaser() {
  const { t, formatNumber } = useLanguage();

  const padNum = (n) => formatNumber(n < 10 ? `0${n}` : `${n}`);

  const institutionalStrengths = [
    {
      id: "lang",
      number: padNum(1),
      title: t("home.pillar1Title"),
      subtitle: t("home.pillar1Sub"),
      desc: t("home.pillar1Desc"),
      icon: Languages,
      badge: t("home.pillar1Badge"),
      tag: t("home.pillar1Tag"),
    },
    {
      id: "one-to-one",
      number: padNum(2),
      title: t("home.pillar2Title"),
      subtitle: t("home.pillar2Sub"),
      desc: t("home.pillar2Desc"),
      icon: Video,
      badge: t("home.pillar2Badge"),
      tag: t("home.pillar2Tag"),
    },
    {
      id: "female-faculty",
      number: padNum(3),
      title: t("home.pillar3Title"),
      subtitle: t("home.pillar3Sub"),
      desc: t("home.pillar3Desc"),
      icon: UserCheck,
      badge: t("home.pillar3Badge"),
      tag: t("home.pillar3Tag"),
      isSpecial: true,
    },
    {
      id: "programs",
      number: padNum(4),
      title: t("home.pillar4Title"),
      subtitle: t("home.pillar4Sub"),
      desc: t("home.pillar4Desc"),
      icon: GraduationCap,
      badge: t("home.pillar4Badge"),
      tag: t("home.pillar4Tag"),
    },
  ];

  const featuredStrength = institutionalStrengths.find((item) => item.isSpecial);
  const standardStrengths = institutionalStrengths.filter((item) => !item.isSpecial);

  return (
    <section className="relative overflow-hidden py-16 sm:py-24 bg-gradient-to-b from-[#F4F8FD] via-white to-[#E3F2FD]/50 dark:from-[#081226] dark:via-[#0B1730] dark:to-[#0F1F3D] border-t border-[#90CAF9]/40 dark:border-[#1E3A6D] font-bornomala transition-colors duration-200">
      {/* Subtle Ambient Accent Glows */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-20 -start-24 h-80 w-80 rounded-full bg-[#2196F3]/10 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-16 -end-24 h-80 w-80 rounded-full bg-[#0D47A1]/10 blur-3xl"
      />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        {/* Editorial Asymmetric Section Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-8 border-b border-[#90CAF9]/50 dark:border-[#1E3A6D]">
          <div className="space-y-3 max-w-2xl">
            <div className="inline-flex items-center gap-2 rounded-full bg-[#E3F2FD] dark:bg-[#162C54] border border-[#90CAF9]/80 dark:border-[#244785] px-3.5 py-1 text-xs font-bold text-[#0D47A1] dark:text-[#90CAF9]">
              <Globe2 className="w-3.5 h-3.5 text-[#2196F3] dark:text-[#64B5F6]" />
              <span>{t("home.teaserBadge")}</span>
            </div>

            <h2 className="text-2xl sm:text-4xl lg:text-[40px] font-extrabold text-[#0D47A1] dark:text-white tracking-tight leading-[1.2]">
              {t("home.teaserTitleStart")}{" "}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#0D47A1] to-[#2196F3] dark:from-[#64B5F6] dark:to-[#90CAF9]">
                {t("home.teaserTitleHighlight")}
              </span>
            </h2>
          </div>

          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed max-w-md lg:text-end">
            {t("home.teaserSubtitle")}
          </p>
        </div>

        {/* Asymmetric 12-Column Bento Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* LEFT SPOTLIGHT CARD: Dedicated Female Faculty (5 Columns) */}
          {featuredStrength && (
            <div className="lg:col-span-5 relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#072B66] via-[#0D47A1] to-[#1565C0] dark:from-[#0B224D] dark:via-[#0F3170] dark:to-[#15428F] text-white p-7 sm:p-8 shadow-[0_20px_50px_-15px_rgba(13,71,161,0.28)] dark:border dark:border-[#244785] flex flex-col justify-between">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 opacity-15 bg-lattice"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -bottom-16 -end-16 h-56 w-56 rounded-full bg-[#2196F3]/30 blur-2xl"
              />

              <div className="relative space-y-6">
                <div className="flex items-center justify-between gap-3">
                  <div className="w-13 h-13 rounded-2xl bg-white/15 backdrop-blur-md border border-white/25 flex items-center justify-center shadow-inner">
                    <featuredStrength.icon className="w-6 h-6 text-[#90CAF9]" />
                  </div>

                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[#2196F3] px-3.5 py-1 text-[11px] font-bold text-white shadow-sm">
                    <ShieldCheck className="w-3.5 h-3.5" />
                    <span>{featuredStrength.badge}</span>
                  </span>
                </div>

                <div className="space-y-2">
                  <span className="text-xs font-bold tracking-widest text-[#90CAF9] uppercase font-ubuntu-sans block">
                    {t("home.pillarPrefix")} {featuredStrength.number} •{" "}
                    {featuredStrength.subtitle}
                  </span>
                  <h3 className="text-xl sm:text-2xl font-extrabold leading-snug text-white">
                    {featuredStrength.title}
                  </h3>
                </div>

                <p className="text-xs sm:text-sm text-[#E3F2FD]/90 leading-relaxed">
                  {featuredStrength.desc}
                </p>

                <div className="rounded-2xl bg-white/10 backdrop-blur-xs border border-white/15 p-4 space-y-2.5">
                  <div className="flex items-center gap-2 text-xs font-semibold text-white">
                    <CheckCircle2 className="w-4 h-4 text-[#90CAF9] shrink-0" />
                    <span>{t("home.pillar3Bullet1")}</span>
                  </div>
                  <div className="flex items-center gap-2 text-xs font-semibold text-white">
                    <CheckCircle2 className="w-4 h-4 text-[#90CAF9] shrink-0" />
                    <span>{t("home.pillar3Bullet2")}</span>
                  </div>
                </div>
              </div>

              <div className="relative mt-8 pt-4 border-t border-white/15 flex items-center justify-between text-xs">
                <span className="inline-flex items-center gap-1.5 font-semibold text-[#90CAF9]">
                  <Sparkles className="w-4 h-4" />
                  <span>{featuredStrength.tag}</span>
                </span>
                <Link
                  href="/courses"
                  className="inline-flex items-center gap-1 font-bold text-white hover:text-[#90CAF9] transition-colors"
                >
                  <span>{t("home.viewBatches")}</span>
                  <ChevronRight className="w-4 h-4 rtl:rotate-180" />
                </Link>
              </div>
            </div>
          )}

          {/* RIGHT 3 PILLARS STACK / BENTO GRID (7 Columns) */}
          <div className="lg:col-span-7 grid grid-cols-1 md:grid-cols-2 gap-5">
            {standardStrengths.map((item, idx) => {
              const IconComp = item.icon;
              const isWide = idx === 2;

              return (
                <div
                  key={item.id}
                  className={`${
                    isWide ? "md:col-span-2" : ""
                  } group relative rounded-3xl bg-white dark:bg-[#0F1F3D] border border-[#90CAF9]/70 dark:border-[#1E3A6D] p-6 sm:p-7 shadow-[0_14px_35px_-15px_rgba(13,71,161,0.1)] dark:shadow-black/25 transition-all duration-300 hover:border-[#2196F3] dark:hover:border-[#42A5F5] hover:shadow-[0_20px_40px_-15px_rgba(33,150,243,0.2)] hover:-translate-y-1 flex flex-col justify-between`}
                >
                  <span
                    aria-hidden="true"
                    className="pointer-events-none select-none absolute top-5 end-6 text-4xl font-extrabold text-[#E3F2FD] dark:text-[#162C54] group-hover:text-[#90CAF9]/40 dark:group-hover:text-[#244785] transition-colors"
                  >
                    {item.number}
                  </span>

                  <div className="space-y-4">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-2xl bg-[#E3F2FD] dark:bg-[#162C54] text-[#0D47A1] dark:text-[#90CAF9] flex items-center justify-center transition-colors duration-300 group-hover:bg-[#0D47A1] dark:group-hover:bg-[#2196F3] group-hover:text-white">
                        <IconComp className="w-5 h-5 text-[#2196F3] dark:text-[#64B5F6] group-hover:text-white transition-colors" />
                      </div>
                      <span className="text-[11px] font-bold px-3 py-1 rounded-full bg-[#F4F8FD] dark:bg-[#13264A] text-[#0D47A1] dark:text-[#90CAF9] border border-[#90CAF9]/60 dark:border-[#244785]">
                        {item.badge}
                      </span>
                    </div>

                    <div>
                      <h3 className="text-lg font-extrabold text-[#0D47A1] dark:text-white leading-snug group-hover:text-[#2196F3] dark:group-hover:text-[#64B5F6] transition-colors">
                        {item.title}
                      </h3>
                      <span className="text-[11px] font-medium text-slate-400 dark:text-slate-400 font-ubuntu-sans block mt-0.5">
                        {item.subtitle}
                      </span>
                    </div>

                    <p className="text-xs sm:text-[13px] text-slate-600 dark:text-slate-300 leading-relaxed">
                      {item.desc}
                    </p>
                  </div>

                  <div className="mt-5 pt-3.5 border-t border-slate-100 dark:border-[#1E3A6D] flex items-center justify-between text-[11px] font-bold text-[#0D47A1] dark:text-[#90CAF9]">
                    <span className="inline-flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5 text-[#2196F3] dark:text-[#64B5F6]" />
                      <span>{t("home.authenticStandard")}</span>
                    </span>
                    <span className="text-slate-400 dark:text-slate-400 font-medium group-hover:text-[#2196F3] dark:group-hover:text-[#64B5F6] transition-colors">
                      {item.tag}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Architectural Dark-Blue Bottom CTA Banner */}
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-[#072B66] via-[#0D47A1] to-[#1565C0] dark:from-[#0B224D] dark:via-[#0F3170] dark:to-[#15428F] p-7 sm:p-9 lg:p-10 text-white shadow-[0_20px_50px_-15px_rgba(13,71,161,0.3)] dark:border dark:border-[#244785]">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 opacity-15 bg-lattice"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -end-12 -top-12 h-64 w-64 rounded-full bg-[#2196F3]/30 blur-3xl"
          />

          <div className="relative flex flex-col lg:flex-row items-center justify-between gap-7">
            <div className="space-y-2 text-center lg:text-start max-w-2xl">
              <span className="inline-block text-xs font-bold text-[#90CAF9] uppercase tracking-widest font-ubuntu-sans">
                {t("brand.name")}
              </span>
              <h3 className="text-xl sm:text-2xl lg:text-[28px] font-extrabold text-white leading-snug">
                {t("home.teaserCtaHeading")}
              </h3>
              <p className="text-xs sm:text-sm text-[#E3F2FD]/90 leading-relaxed">
                {t("home.teaserCtaDesc")}
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-3.5 shrink-0">
              <Link
                href="/about"
                className="inline-flex items-center gap-2 rounded-xl border border-white/30 bg-white/10 backdrop-blur-md px-5 py-3 text-xs sm:text-sm font-bold text-white transition-all duration-200 hover:bg-white/20 hover:border-white/50"
              >
                <span>{t("home.profileAndVision")}</span>
                <ArrowRight className="w-4 h-4 rtl:rotate-180" />
              </Link>

              <Link
                href="/courses"
                className="group inline-flex items-center gap-2 rounded-xl bg-white dark:bg-[#2196F3] px-6 py-3 text-xs sm:text-sm font-extrabold text-[#0D47A1] dark:text-white shadow-lg shadow-black/20 transition-all duration-200 hover:bg-[#E3F2FD] dark:hover:bg-[#1976D2] hover:-translate-y-0.5"
              >
                <span>{t("home.coursesAndMethod")}</span>
                <ChevronRight className="w-4 h-4 rtl:rotate-180 transition-transform duration-200 group-hover:translate-x-1 rtl:group-hover:-translate-x-1" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
