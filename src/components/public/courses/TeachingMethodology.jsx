"use client";

import Link from "next/link";
import {
  Sparkles,
  UserCheck,
  Heart,
  Video,
  Languages,
  MessageSquare,
  CheckCircle2,
  GraduationCap,
  ChevronRight,
  Award,
} from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";

export default function TeachingMethodology() {
  const { t, formatNumber } = useLanguage();
  const padNum = (n) => formatNumber(n < 10 ? `0${n}` : `${n}`);

  const philosophyPillars = [
    {
      id: padNum(1),
      title: t("courses.phil1Title"),
      subtitle: t("courses.phil1Sub"),
      tagline: t("courses.phil1Tag"),
      desc: t("courses.phil1Desc"),
      icon: Sparkles,
      highlight: t("courses.phil1Highlight"),
      isSpotlight: true,
    },
    {
      id: padNum(2),
      title: t("courses.phil2Title"),
      subtitle: t("courses.phil2Sub"),
      tagline: t("courses.phil2Tag"),
      desc: t("courses.phil2Desc"),
      icon: UserCheck,
      highlight: t("courses.phil2Highlight"),
    },
    {
      id: padNum(3),
      title: t("courses.phil3Title"),
      subtitle: t("courses.phil3Sub"),
      tagline: t("courses.phil3Tag"),
      desc: t("courses.phil3Desc"),
      icon: Heart,
      highlight: t("courses.phil3Highlight"),
      isTinted: true,
    },
  ];

  const methodologyCards = [
    {
      step: padNum(1),
      title: t("courses.meth1Title"),
      subtitle: t("courses.meth1Sub"),
      desc: t("courses.meth1Desc"),
      icon: Video,
      points: [
        t("courses.meth1Pt1"),
        t("courses.meth1Pt2"),
        t("courses.meth1Pt3"),
      ],
      variant: "navy",
    },
    {
      step: padNum(2),
      title: t("courses.meth2Title"),
      subtitle: t("courses.meth2Sub"),
      desc: t("courses.meth2Desc"),
      icon: Languages,
      points: [
        t("courses.meth2Pt1"),
        t("courses.meth2Pt2"),
        t("courses.meth2Pt3"),
      ],
      variant: "white",
    },
    {
      step: padNum(3),
      title: t("courses.meth3Title"),
      subtitle: t("courses.meth3Sub"),
      desc: t("courses.meth3Desc"),
      icon: MessageSquare,
      points: [
        t("courses.meth3Pt1"),
        t("courses.meth3Pt2"),
        t("courses.meth3Pt3"),
      ],
      variant: "tinted",
    },
    {
      step: padNum(4),
      title: t("courses.meth4Title"),
      subtitle: t("courses.meth4Sub"),
      desc: t("courses.meth4Desc"),
      icon: CheckCircle2,
      points: [
        t("courses.meth4Pt1"),
        t("courses.meth4Pt2"),
        t("courses.meth4Pt3"),
      ],
      variant: "white",
    },
  ];

  const spotlightPillar = philosophyPillars.find((p) => p.isSpotlight);
  const secondaryPillars = philosophyPillars.filter((p) => !p.isSpotlight);

  return (
    <section id="teaching-methodology" className="relative overflow-hidden py-16 sm:py-20 bg-gradient-to-b from-[#F4F9FF] via-white to-[#E3F2FD]/50 dark:from-[#0B1730] dark:via-[#081226] dark:to-[#0F1F3D] border-t border-[#90CAF9]/40 dark:border-[#1E3A6D] font-bornomala transition-colors duration-200 scroll-mt-24">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 end-12 h-80 w-80 rounded-full bg-[#2196F3]/10 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-16 -start-20 h-72 w-72 rounded-full bg-[#0D47A1]/10 blur-3xl"
      />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16 sm:space-y-20">
        {/* PART 1: EDUCATIONAL PHILOSOPHY */}
        <div className="space-y-8">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-8 border-b border-[#90CAF9]/50 dark:border-[#1E3A6D]">
            <div className="space-y-2.5 max-w-2xl">
              <div className="inline-flex items-center gap-2 rounded-full bg-white dark:bg-[#162C54] border border-[#90CAF9]/80 dark:border-[#244785] px-3.5 py-1 text-xs font-bold text-[#0D47A1] dark:text-[#90CAF9] shadow-2xs">
                <GraduationCap className="w-3.5 h-3.5 text-[#2196F3]" />
                <span>{t("courses.philBadge")}</span>
              </div>

              <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-[#0D47A1] dark:text-white tracking-tight leading-tight">
                {t("courses.philTitleStart")}{" "}
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#0D47A1] to-[#2196F3] dark:from-[#64B5F6] dark:to-[#90CAF9]">
                  {t("courses.philTitleHighlight")}
                </span>
              </h2>
            </div>

            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 max-w-md lg:text-end leading-relaxed">
              {t("courses.philSubtitle")}
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            {spotlightPillar && (
              <div className="lg:col-span-5 relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#072B66] via-[#0D47A1] to-[#1565C0] dark:from-[#0A1E46] dark:via-[#0F2F6B] dark:to-[#15418D] text-white p-7 sm:p-8 shadow-[0_18px_40px_-15px_rgba(13,71,161,0.28)] dark:border dark:border-[#244785] flex flex-col justify-between transition-transform duration-200 hover:-translate-y-1">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 opacity-15 bg-lattice"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -bottom-16 -end-16 h-48 w-48 rounded-full bg-[#2196F3]/35 blur-2xl"
                />

                <div className="relative space-y-5">
                  <div className="flex items-center justify-between">
                    <div className="w-12 h-12 rounded-2xl bg-white/15 backdrop-blur-md border border-white/25 flex items-center justify-center">
                      <spotlightPillar.icon className="w-6 h-6 text-[#90CAF9]" />
                    </div>
                    <span className="rounded-lg bg-white/15 px-3 py-1 text-xs font-extrabold text-[#90CAF9]">
                      {t("courses.pillarLabel", { num: spotlightPillar.id })}
                    </span>
                  </div>

                  <div>
                    <span className="text-[11px] font-medium text-[#90CAF9] font-ubuntu-sans block">
                      {spotlightPillar.subtitle}
                    </span>
                    <h3 className="text-xl sm:text-2xl font-extrabold text-white leading-snug mt-1">
                      {spotlightPillar.title}
                    </h3>
                  </div>

                  <p className="text-xs sm:text-sm text-[#E3F2FD]/90 leading-relaxed">
                    {spotlightPillar.desc}
                  </p>
                </div>

                <div className="relative mt-8 pt-4 border-t border-white/15 flex items-center justify-between gap-2 text-xs font-bold text-[#90CAF9]">
                  <span>{spotlightPillar.highlight}</span>
                  <span className="text-end">{spotlightPillar.tagline}</span>
                </div>
              </div>
            )}

            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-6">
              {secondaryPillars.map((pillar) => {
                const IconComp = pillar.icon;
                return (
                  <div
                    key={pillar.id}
                    className={`group rounded-3xl overflow-hidden border transition-all duration-200 hover:border-[#2196F3] hover:-translate-y-1 shadow-[0_18px_40px_-15px_rgba(13,71,161,0.14)] dark:shadow-black/30 flex flex-col justify-between ${
                      pillar.isTinted
                        ? "bg-[#F4F9FF] dark:bg-[#13264A] border-[#90CAF9]/80 dark:border-[#244785]"
                        : "bg-white dark:bg-[#0F1F3D] border-[#90CAF9]/70 dark:border-[#1E3A6D]"
                    }`}
                  >
                    <div className="p-6 sm:p-7 space-y-4">
                      <div className="flex items-center justify-between">
                        <div
                          className={`w-11 h-11 rounded-2xl flex items-center justify-center transition-colors ${
                            pillar.isTinted
                              ? "bg-white dark:bg-[#0F1F3D] border border-[#90CAF9]/70 dark:border-[#244785] text-[#0D47A1] group-hover:bg-[#0D47A1] group-hover:text-white"
                              : "bg-[#E3F2FD] dark:bg-[#162C54] text-[#0D47A1] group-hover:bg-[#0D47A1] group-hover:text-white"
                          }`}
                        >
                          <IconComp className="w-5 h-5 text-[#2196F3] group-hover:text-white transition-colors" />
                        </div>
                        <span className="rounded-lg bg-white dark:bg-[#0F1F3D] border border-[#90CAF9]/60 dark:border-[#244785] px-2.5 py-1 text-xs font-extrabold text-[#2196F3] dark:text-[#64B5F6]">
                          {t("courses.pillarLabel", { num: pillar.id })}
                        </span>
                      </div>

                      <div>
                        <span className="text-[11px] font-medium text-slate-400 font-ubuntu-sans block">
                          {pillar.subtitle}
                        </span>
                        <h3 className="text-lg font-extrabold text-[#0D47A1] dark:text-white leading-snug mt-0.5 group-hover:text-[#2196F3] dark:group-hover:text-[#64B5F6] transition-colors">
                          {pillar.title}
                        </h3>
                      </div>

                      <p className="text-xs sm:text-[13px] text-slate-600 dark:text-slate-300 leading-relaxed">
                        {pillar.desc}
                      </p>
                    </div>

                    <div
                      className={`px-6 sm:px-7 py-3.5 border-t border-[#90CAF9]/40 dark:border-[#1E3A6D] flex items-center gap-2 text-xs font-bold text-[#0D47A1] dark:text-[#90CAF9] ${
                        pillar.isTinted
                          ? "bg-white dark:bg-[#0F1F3D]"
                          : "bg-[#F4F9FF]/80 dark:bg-[#13264A]"
                      }`}
                    >
                      <span className="w-2 h-2 rounded-full bg-[#2196F3]" />
                      <span>{pillar.highlight}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* PART 2: TEACHING METHODOLOGY */}
        <div className="space-y-8">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-8 border-b border-[#90CAF9]/50 dark:border-[#1E3A6D]">
            <div className="space-y-2.5 max-w-2xl">
              <div className="inline-flex items-center gap-2 rounded-full bg-white dark:bg-[#162C54] border border-[#90CAF9]/80 dark:border-[#244785] px-3.5 py-1 text-xs font-bold text-[#0D47A1] dark:text-[#90CAF9] shadow-2xs">
                <Award className="w-3.5 h-3.5 text-[#2196F3]" />
                <span>{t("courses.methBadge")}</span>
              </div>

              <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-[#0D47A1] dark:text-white tracking-tight leading-tight">
                {t("courses.methTitleStart")}{" "}
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#0D47A1] to-[#2196F3] dark:from-[#64B5F6] dark:to-[#90CAF9]">
                  {t("courses.methTitleHighlight")}
                </span>
              </h2>
            </div>

            <div className="space-y-2 max-w-md lg:text-end">
              <span className="inline-block text-xs font-bold text-[#0D47A1] dark:text-[#90CAF9] bg-[#E3F2FD] dark:bg-[#162C54] border border-[#90CAF9]/70 dark:border-[#244785] px-3 py-1 rounded-full">
                {t("courses.methTag")}
              </span>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                {t("courses.methSubtitle")}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            {methodologyCards.map((card, idx) => {
              const IconComponent = card.icon;
              const colSpan =
                idx === 0
                  ? "lg:col-span-7"
                  : idx === 1
                  ? "lg:col-span-5"
                  : idx === 2
                  ? "lg:col-span-5"
                  : "lg:col-span-7";

              if (card.variant === "navy") {
                return (
                  <article
                    key={card.step}
                    className={`${colSpan} relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#072B66] via-[#0D47A1] to-[#1565C0] dark:from-[#0A1E46] dark:via-[#0F2F6B] dark:to-[#15418D] text-white p-6 sm:p-8 shadow-[0_18px_40px_-15px_rgba(13,71,161,0.28)] dark:border dark:border-[#244785] flex flex-col justify-between transition-transform duration-200 hover:-translate-y-1`}
                  >
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 opacity-15 bg-lattice"
                    />
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute -bottom-16 -end-16 h-48 w-48 rounded-full bg-[#2196F3]/35 blur-2xl"
                    />

                    <div className="relative space-y-4">
                      <div className="flex items-center justify-between">
                        <span className="px-3 py-1 rounded-xl bg-white/15 backdrop-blur-xs text-xs font-extrabold text-[#90CAF9]">
                          {t("courses.stepLabel", { num: card.step })}
                        </span>
                        <div className="w-11 h-11 rounded-2xl bg-white/15 border border-white/25 flex items-center justify-center">
                          <IconComponent className="w-5 h-5 text-[#90CAF9]" />
                        </div>
                      </div>

                      <div>
                        <span className="text-[11px] font-medium text-[#90CAF9] font-ubuntu-sans block">
                          {card.subtitle}
                        </span>
                        <h3 className="text-xl sm:text-2xl font-extrabold text-white leading-snug mt-0.5">
                          {card.title}
                        </h3>
                      </div>

                      <p className="text-xs sm:text-sm text-[#E3F2FD]/90 leading-relaxed">
                        {card.desc}
                      </p>
                    </div>

                    <div className="relative mt-6 pt-4 border-t border-white/15 space-y-2">
                      {card.points.map((pt, pIdx) => (
                        <div
                          key={pIdx}
                          className="flex items-start gap-2 text-xs text-white/95"
                        >
                          <CheckCircle2 className="w-4 h-4 text-[#90CAF9] shrink-0 mt-0.5" />
                          <span>{pt}</span>
                        </div>
                      ))}
                    </div>
                  </article>
                );
              }

              const isTinted = card.variant === "tinted";
              return (
                <article
                  key={card.step}
                  className={`${colSpan} group rounded-3xl overflow-hidden border transition-all duration-200 hover:border-[#2196F3] hover:-translate-y-1 shadow-[0_18px_40px_-15px_rgba(13,71,161,0.14)] dark:shadow-black/30 flex flex-col justify-between ${
                    isTinted
                      ? "bg-[#F4F9FF] dark:bg-[#13264A] border-[#90CAF9]/80 dark:border-[#244785]"
                      : "bg-white dark:bg-[#0F1F3D] border-[#90CAF9]/70 dark:border-[#1E3A6D]"
                  }`}
                >
                  <div className="p-6 sm:p-8 space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="px-3 py-1 rounded-xl bg-[#0D47A1] dark:bg-[#2196F3] text-white text-xs font-extrabold shadow-2xs">
                        {t("courses.stepLabel", { num: card.step })}
                      </span>
                      <div
                        className={`w-11 h-11 rounded-2xl flex items-center justify-center transition-colors ${
                          isTinted
                            ? "bg-white dark:bg-[#0F1F3D] border border-[#90CAF9]/70 dark:border-[#244785] text-[#2196F3] group-hover:bg-[#0D47A1] group-hover:text-white"
                            : "bg-[#E3F2FD] dark:bg-[#162C54] text-[#2196F3] group-hover:bg-[#0D47A1] group-hover:text-white"
                        }`}
                      >
                        <IconComponent className="w-5 h-5" />
                      </div>
                    </div>

                    <div>
                      <span className="text-[11px] font-medium text-slate-400 font-ubuntu-sans block">
                        {card.subtitle}
                      </span>
                      <h3 className="text-lg sm:text-xl font-extrabold text-[#0D47A1] dark:text-white leading-snug mt-0.5 group-hover:text-[#2196F3] dark:group-hover:text-[#64B5F6] transition-colors">
                        {card.title}
                      </h3>
                    </div>

                    <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                      {card.desc}
                    </p>
                  </div>

                  <div
                    className={`px-6 sm:px-8 py-4 border-t border-[#90CAF9]/40 dark:border-[#1E3A6D] space-y-2 ${
                      isTinted
                        ? "bg-white dark:bg-[#0F1F3D]"
                        : "bg-[#F4F9FF]/80 dark:bg-[#13264A]"
                    }`}
                  >
                    {card.points.map((pt, pIdx) => (
                      <div
                        key={pIdx}
                        className="flex items-start gap-2 text-xs text-slate-700 dark:text-slate-200 font-medium"
                      >
                        <CheckCircle2 className="w-4 h-4 text-[#2196F3] shrink-0 mt-0.5" />
                        <span>{pt}</span>
                      </div>
                    ))}
                  </div>
                </article>
              );
            })}
          </div>

          {/* Bottom Architectural CTA & Guidance Banner */}
          <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#072B66] via-[#0D47A1] to-[#1565C0] dark:from-[#0A1E46] dark:via-[#0F2F6B] dark:to-[#15418D] p-6 sm:p-8 text-white shadow-[0_18px_40px_-15px_rgba(13,71,161,0.3)] dark:border dark:border-[#244785] flex flex-col lg:flex-row items-center justify-between gap-6">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 opacity-15 bg-lattice"
            />
            <div className="relative space-y-1.5 text-center lg:text-start">
              <span className="text-xs font-bold text-[#90CAF9] block">
                {t("courses.methCtaBadge")}
              </span>
              <p className="text-xs sm:text-sm text-[#E3F2FD]/95 max-w-2xl leading-relaxed">
                {t("courses.methCtaDesc")}
              </p>
            </div>
            <div className="relative flex flex-wrap items-center justify-center gap-3 shrink-0">
              <Link
                href="/policies#admission"
                className="px-5 py-3 rounded-xl border border-white/35 bg-white/10 backdrop-blur-xs text-white hover:bg-white/20 text-xs sm:text-sm font-bold transition"
              >
                {t("courses.methCtaPolicy")}
              </Link>
              <Link
                href="/contact"
                className="group inline-flex items-center gap-1.5 rounded-xl bg-white dark:bg-[#2196F3] hover:bg-[#E3F2FD] dark:hover:bg-[#1976D2] text-[#0D47A1] dark:text-white px-5 py-3 text-xs sm:text-sm font-extrabold shadow-md transition"
              >
                <span>{t("courses.methCtaConsult")}</span>
                <ChevronRight className="w-4 h-4 rtl:rotate-180 transition-transform group-hover:translate-x-0.5 rtl:group-hover:-translate-x-0.5" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
