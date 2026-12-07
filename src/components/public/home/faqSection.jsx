"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import {
  ChevronDown,
  HelpCircle,
  Phone,
  MessageSquare,
  Sparkles,
  ArrowUpRight,
  Clock,
  CheckCircle2,
} from "lucide-react";
import { siteConfig } from "@/config/siteConfig";
import { useLanguage } from "@/context/LanguageContext";

export default function FaqSection() {
  const { lang, t, formatNumber } = useLanguage();
  const [openIdx, setOpenIdx] = useState(0);
  const [activeCategory, setActiveCategory] = useState("__all__");

  const faqs = useMemo(() => {
    return (siteConfig.faqs || []).map((item) => ({
      q:
        lang === "ar"
          ? item.qAr || item.qEn || item.q
          : lang === "bn"
          ? item.q || item.qEn
          : item.qEn || item.q,
      a:
        lang === "ar"
          ? item.aAr || item.aEn || item.a
          : lang === "bn"
          ? item.a || item.aEn
          : item.aEn || item.a,
      categoryKey: item.categoryEn || item.category || "",
      categoryLabel:
        lang === "ar"
          ? item.categoryAr || item.categoryEn || item.category
          : lang === "bn"
          ? item.category || item.categoryEn
          : item.categoryEn || item.category,
    }));
  }, [lang]);

  const categories = useMemo(() => {
    const map = new Map();
    faqs.forEach((item) => {
      if (item.categoryKey && !map.has(item.categoryKey)) {
        map.set(item.categoryKey, item.categoryLabel);
      }
    });
    return [
      { key: "__all__", label: t("common.all") },
      ...Array.from(map.entries()).map(([key, label]) => ({ key, label })),
    ];
  }, [faqs, t]);

  const filteredFaqs = useMemo(() => {
    if (activeCategory === "__all__") return faqs;
    return faqs.filter((item) => item.categoryKey === activeCategory);
  }, [faqs, activeCategory]);

  const handleCategoryChange = (catKey) => {
    setActiveCategory(catKey);
    setOpenIdx(0);
  };

  return (
    <section
      id="faq"
      className="relative overflow-hidden py-16 sm:py-24 bg-gradient-to-b from-[#F4F9FF] via-[#E3F2FD]/45 to-white dark:from-[#0B1730] dark:via-[#0F1F3D] dark:to-[#081226] border-t border-[#90CAF9]/40 dark:border-[#1E3A6D] scroll-mt-20 font-bornomala transition-colors duration-200"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 start-10 h-80 w-80 rounded-full bg-[#2196F3]/10 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-10 end-10 h-72 w-72 rounded-full bg-[#0D47A1]/10 blur-3xl"
      />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* LEFT COLUMN: Editorial Header & Sticky Support Desk Card */}
          <div className="lg:col-span-4 lg:sticky lg:top-24 space-y-6">
            <div className="space-y-3">
              <div className="inline-flex items-center gap-2 bg-white dark:bg-[#162C54] text-[#0D47A1] dark:text-[#90CAF9] border border-[#90CAF9]/80 dark:border-[#244785] px-3.5 py-1 rounded-full text-xs font-bold shadow-2xs">
                <HelpCircle className="w-3.5 h-3.5 text-[#2196F3] dark:text-[#64B5F6]" />
                <span>{t("home.faqBadge")}</span>
              </div>

              <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-[#0D47A1] dark:text-white tracking-tight leading-[1.2]">
                {t("home.faqHeadingStart")}{" "}
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#0D47A1] to-[#2196F3] dark:from-[#64B5F6] dark:to-[#90CAF9]">
                  {t("home.faqHeadingHighlight")}
                </span>
              </h2>

              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                {t("home.faqSubtitle", { brand: t("brand.name") })}
              </p>
            </div>

            {/* Dark Navy Support Card */}
            <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#072B66] via-[#0D47A1] to-[#1565C0] dark:from-[#0A1E46] dark:via-[#0F2F6B] dark:to-[#15418D] p-6 sm:p-7 text-white shadow-[0_20px_45px_-15px_rgba(13,71,161,0.28)] dark:border dark:border-[#244785]">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 opacity-15 bg-lattice"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -bottom-12 -end-12 h-40 w-40 rounded-full bg-[#2196F3]/35 blur-2xl"
              />

              <div className="relative space-y-4">
                <div className="w-11 h-11 rounded-2xl bg-white/15 backdrop-blur-md border border-white/25 flex items-center justify-center">
                  <MessageSquare className="w-5 h-5 text-[#90CAF9]" />
                </div>

                <div>
                  <h3 className="text-lg font-extrabold text-white leading-snug">
                    {t("home.faqSupportTitle")}
                  </h3>
                  <p className="mt-1.5 text-xs text-[#E3F2FD]/90 leading-relaxed">
                    {t("home.faqSupportDesc")}
                  </p>
                </div>

                <div className="pt-1 space-y-2 text-[11px] font-medium text-[#E3F2FD]">
                  <div className="flex items-center gap-2">
                    <Clock className="w-3.5 h-3.5 text-[#90CAF9] shrink-0" />
                    <span>{t("home.faqSupportHours")}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#90CAF9] shrink-0" />
                    <span>{t("home.faqTrialInfo")}</span>
                  </div>
                </div>

                <div className="pt-3 flex flex-col sm:flex-row lg:flex-col gap-2.5">
                  <Link
                    href="/contact"
                    className="group w-full inline-flex items-center justify-center gap-2 rounded-xl bg-white dark:bg-[#2196F3] px-4 py-3 text-xs font-extrabold text-[#0D47A1] dark:text-white shadow-md transition-all duration-200 hover:bg-[#E3F2FD] dark:hover:bg-[#1976D2]"
                  >
                    <span>{t("home.faqContactBtn")}</span>
                    <ArrowUpRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </Link>

                  <a
                    href={`tel:${siteConfig.contact.phone.replace(/\s+/g, "")}`}
                    className="w-full inline-flex items-center justify-center gap-2 rounded-xl border border-white/30 bg-white/10 backdrop-blur-xs px-4 py-3 text-xs font-bold text-white transition-all duration-200 hover:bg-white/20"
                  >
                    <Phone className="w-3.5 h-3.5 text-[#90CAF9]" />
                    <span>{t("home.faqCallBtn")}</span>
                  </a>
                </div>
              </div>
            </div>
          </div>

          {/* RIGHT COLUMN: Category Filter Bar + Interactive Accordions */}
          <div className="lg:col-span-8 space-y-5">
            {categories.length > 2 && (
              <div className="flex flex-wrap items-center gap-2 pb-2">
                {categories.map((cat) => {
                  const isActive = activeCategory === cat.key;
                  return (
                    <button
                      key={cat.key}
                      type="button"
                      onClick={() => handleCategoryChange(cat.key)}
                      className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-all duration-200 cursor-pointer ${
                        isActive
                          ? "bg-[#0D47A1] dark:bg-[#2196F3] text-white shadow-sm"
                          : "bg-white dark:bg-[#0F1F3D] text-[#0D47A1] dark:text-[#90CAF9] border border-[#90CAF9]/70 dark:border-[#244785] hover:bg-[#E3F2FD] dark:hover:bg-[#162C54]"
                      }`}
                    >
                      {cat.label}
                    </button>
                  );
                })}
              </div>
            )}

            <div className="space-y-3.5">
              {filteredFaqs.map((faq, idx) => {
                const isOpen = openIdx === idx;
                const formattedNum = formatNumber(
                  idx + 1 < 10 ? `0${idx + 1}` : `${idx + 1}`
                );

                return (
                  <div
                    key={idx}
                    className={`rounded-2xl bg-white dark:bg-[#0F1F3D] transition-all duration-300 overflow-hidden ${
                      isOpen
                        ? "border-2 border-[#2196F3] dark:border-[#42A5F5] shadow-[0_16px_35px_-15px_rgba(33,150,243,0.22)]"
                        : "border border-[#90CAF9]/70 dark:border-[#1E3A6D] shadow-[0_8px_25px_-15px_rgba(13,71,161,0.08)] hover:border-[#2196F3]/80"
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => setOpenIdx(isOpen ? -1 : idx)}
                      aria-expanded={isOpen}
                      className="w-full p-5 sm:p-6 text-start flex items-center justify-between gap-4 cursor-pointer hover:bg-[#F8FBFF] dark:hover:bg-[#13264A] transition-colors"
                    >
                      <div className="flex items-start sm:items-center gap-3.5">
                        <span
                          className={`w-8 h-8 rounded-xl text-xs font-extrabold flex items-center justify-center shrink-0 transition-colors ${
                            isOpen
                              ? "bg-[#0D47A1] dark:bg-[#2196F3] text-white shadow-xs"
                              : "bg-[#E3F2FD] dark:bg-[#162C54] text-[#0D47A1] dark:text-[#90CAF9] border border-[#90CAF9]/60 dark:border-[#244785]"
                          }`}
                        >
                          {formattedNum}
                        </span>
                        <span
                          className={`font-bold text-sm sm:text-base leading-snug transition-colors ${
                            isOpen
                              ? "text-[#0D47A1] dark:text-[#90CAF9]"
                              : "text-slate-800 dark:text-slate-100"
                          }`}
                        >
                          {faq.q}
                        </span>
                      </div>

                      <div
                        className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 transition-all duration-200 ${
                          isOpen
                            ? "bg-[#2196F3] text-white rotate-180"
                            : "bg-[#F4F9FF] dark:bg-[#162C54] text-[#2196F3] dark:text-[#64B5F6] border border-[#90CAF9]/50 dark:border-[#244785]"
                        }`}
                      >
                        <ChevronDown className="w-4 h-4" />
                      </div>
                    </button>

                    {isOpen && (
                      <div className="px-5 sm:px-6 pb-6 pt-3 text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed border-t border-[#90CAF9]/40 dark:border-[#1E3A6D] bg-gradient-to-b from-[#F4F9FF]/80 to-white dark:from-[#13264A]/70 dark:to-[#0F1F3D]">
                        <p className="ps-0 sm:ps-11">{faq.a}</p>

                        {faq.categoryLabel && (
                          <div className="mt-4 ps-0 sm:ps-11 flex items-center gap-2">
                            <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-[#0D47A1] dark:text-[#90CAF9] bg-[#E3F2FD] dark:bg-[#162C54] border border-[#90CAF9]/60 dark:border-[#244785] px-3 py-0.5 rounded-full">
                              <Sparkles className="w-3 h-3 text-[#2196F3] dark:text-[#64B5F6]" />
                              <span>
                                {t("home.faqCategoryLabel")}:{" "}
                                {faq.categoryLabel}
                              </span>
                            </span>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
