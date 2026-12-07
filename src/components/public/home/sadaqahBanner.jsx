"use client";

import Link from "next/link";
import {
  ChevronRight,
  HeartHandshake,
  Sparkles,
  BookOpen,
  GraduationCap,
  ShieldCheck,
} from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";

export default function SadaqahBanner() {
  const { t } = useLanguage();

  return (
    <section className="relative overflow-hidden py-12 sm:py-16 bg-gradient-to-b from-[#E3F2FD]/60 via-[#F4F9FF] to-white dark:from-[#0F1F3D] dark:via-[#0B1730] dark:to-[#081226] transition-colors duration-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#072B66] via-[#0D47A1] to-[#1565C0] dark:from-[#0A1E46] dark:via-[#0F2F6B] dark:to-[#15418D] border border-[#2196F3]/40 dark:border-[#244785] p-7 sm:p-10 lg:p-12 shadow-[0_22px_50px_-15px_rgba(13,71,161,0.32)]">
          {/* Subtle Geometric Lattice & Radial Glows */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 opacity-15 bg-lattice"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-24 end-1/4 h-72 w-72 rounded-full bg-[#2196F3]/35 blur-3xl"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-24 -start-16 h-64 w-64 rounded-full bg-[#90CAF9]/20 blur-3xl"
          />

          <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 items-center gap-8 lg:gap-10">
            {/* LEFT CONTENT & IMPACT PILLARS (8 Columns) */}
            <div className="lg:col-span-8 space-y-4 text-center lg:text-start">
              <div className="inline-flex items-center gap-2 rounded-full bg-white/10 backdrop-blur-md border border-white/20 px-3.5 py-1 text-xs font-bold text-[#90CAF9]">
                <Sparkles className="w-3.5 h-3.5" />
                <span>{t("home.sadaqahBadge")}</span>
              </div>

              <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-white tracking-tight leading-tight">
                {t("home.sadaqahTitleStart")}{" "}
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#90CAF9] to-white">
                  {t("home.sadaqahTitleHighlight")}
                </span>
              </h2>

              <p className="text-xs sm:text-base text-[#E3F2FD]/90 max-w-2xl mx-auto lg:mx-0 leading-relaxed">
                {t("home.sadaqahSubtitle", { brand: t("brand.name") })}
              </p>

              {/* Impact Category Chips */}
              <div className="pt-1 flex flex-wrap items-center justify-center lg:justify-start gap-2.5">
                <span className="inline-flex items-center gap-1.5 rounded-xl bg-white/10 border border-white/15 px-3 py-1.5 text-[11px] font-semibold text-white">
                  <GraduationCap className="w-3.5 h-3.5 text-[#90CAF9]" />
                  <span>{t("home.sadaqahChip1")}</span>
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-xl bg-white/10 border border-white/15 px-3 py-1.5 text-[11px] font-semibold text-white">
                  <BookOpen className="w-3.5 h-3.5 text-[#90CAF9]" />
                  <span>{t("home.sadaqahChip2")}</span>
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-xl bg-white/10 border border-white/15 px-3 py-1.5 text-[11px] font-semibold text-white">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#90CAF9]" />
                  <span>{t("home.sadaqahChip3")}</span>
                </span>
              </div>

              {/* Action Buttons */}
              <div className="pt-3 flex flex-wrap items-center justify-center lg:justify-start gap-3.5">
                <Link
                  href="/donation"
                  className="group inline-flex items-center gap-2 rounded-xl bg-white dark:bg-[#2196F3] hover:bg-[#E3F2FD] dark:hover:bg-[#1976D2] text-[#0D47A1] dark:text-white text-xs sm:text-sm font-extrabold px-7 py-3.5 shadow-lg shadow-black/20 transition-all duration-200 hover:-translate-y-0.5"
                >
                  <HeartHandshake className="w-4 h-4 text-[#2196F3] dark:text-white" />
                  <span>{t("home.donateNow")}</span>
                  <ChevronRight className="w-4 h-4 rtl:rotate-180 transition-transform duration-200 group-hover:translate-x-1 rtl:group-hover:-translate-x-1" />
                </Link>
              </div>
            </div>

            {/* RIGHT FLOATING GLASS FUND CARD (4 Columns) */}
            <div className="lg:col-span-4 flex justify-center lg:justify-end">
              <div className="w-full max-w-xs rounded-2xl bg-white/12 backdrop-blur-md border border-white/25 p-6 text-center text-white shadow-xl space-y-3">
                <div className="relative mx-auto w-16 h-16 rounded-2xl bg-gradient-to-br from-[#2196F3] to-[#0D47A1] border border-white/30 flex items-center justify-center shadow-lg">
                  <HeartHandshake className="w-8 h-8 text-white" />
                </div>

                <div>
                  <span className="text-[10px] font-bold uppercase tracking-widest text-[#90CAF9] block">
                    {t("home.sadaqahCardTag")}
                  </span>
                  <h3 className="text-base sm:text-lg font-extrabold text-white mt-0.5">
                    {t("home.sadaqahCardTitle")}
                  </h3>
                </div>

                <p className="text-[11px] text-[#E3F2FD]/85 leading-relaxed">
                  {t("home.sadaqahCardDesc")}
                </p>

                <div className="pt-2 border-t border-white/15 flex items-center justify-center gap-1.5 text-[11px] font-bold text-[#90CAF9]">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span>{t("home.sadaqahCardTrust")}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
