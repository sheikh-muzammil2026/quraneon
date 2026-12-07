"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import { ChevronDown, HelpCircle } from "lucide-react";
import { siteConfig } from "@/config/siteConfig";
import { useLanguage } from "@/context/LanguageContext";

export default function FAQPage() {
  const { lang, t, formatNumber } = useLanguage();
  const [openIdx, setOpenIdx] = useState(0);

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
      category:
        lang === "ar"
          ? item.categoryAr || item.categoryEn || item.category
          : lang === "bn"
          ? item.category || item.categoryEn
          : item.categoryEn || item.category,
    }));
  }, [lang]);

  return (
    <div className="page-shell max-w-4xl space-y-8">
      {/* Header */}
      <div className="page-header-block">
        <div className="section-pill mb-2">
          <HelpCircle className="w-4 h-4" />
          <span>{t("faq.badge")}</span>
        </div>
        <h1 className="page-title-main">{t("faq.title")}</h1>
        <p className="page-subtitle-muted">
          {t("faq.subtitle", { brand: t("brand.short") })}
        </p>
      </div>

      {/* Accordion FAQ Items */}
      <div className="space-y-3">
        {faqs.map((faq, idx) => {
          const isOpen = openIdx === idx;
          return (
            <div key={idx} className="card-white p-0! overflow-hidden">
              <button
                type="button"
                onClick={() => setOpenIdx(isOpen ? -1 : idx)}
                className="w-full p-4 sm:p-5 text-start flex items-center justify-between gap-4 cursor-pointer hover:bg-[#E3F2FD]/40 dark:hover:bg-[#13264A] transition"
              >
                <div className="flex items-center gap-3">
                  <span className="w-6 h-6 rounded-full bg-[#E3F2FD] dark:bg-[#162C54] text-[#2196F3] dark:text-[#64B5F6] border border-[#90CAF9]/50 dark:border-[#244785] text-xs font-bold flex items-center justify-center shrink-0">
                    {formatNumber(idx + 1)}
                  </span>
                  <span className="font-bold text-sm text-[#0D47A1] dark:text-white">
                    {faq.q}
                  </span>
                </div>
                <ChevronDown
                  className={`w-4 h-4 text-[#2196F3] shrink-0 transition-transform duration-200 ${
                    isOpen ? "rotate-180" : ""
                  }`}
                />
              </button>

              {isOpen && (
                <div className="px-5 pb-5 pt-2 text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed border-t border-[#90CAF9]/40 dark:border-[#1E3A6D] bg-[#E3F2FD]/30 dark:bg-[#13264A]/60">
                  <p>{faq.a}</p>
                  {faq.category && (
                    <span className="inline-block mt-3 text-[10px] font-bold text-[#0D47A1] dark:text-[#90CAF9] bg-[#E3F2FD] dark:bg-[#162C54] border border-[#90CAF9]/50 dark:border-[#244785] px-2.5 py-0.5 rounded-full">
                      {t("home.faqCategoryLabel")}: {faq.category}
                    </span>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Still need help? */}
      <div className="card-white text-center space-y-3">
        <h3 className="font-bold text-base sm:text-lg text-[#0D47A1] dark:text-white">
          {t("faq.notFoundTitle")}
        </h3>
        <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300">
          {t("faq.notFoundDesc")}
        </p>
        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <Link href="/contact" className="btn-primary">
            {t("home.faqContactBtn")}
          </Link>
          <a
            href={`mailto:${siteConfig.contact.email}`}
            className="btn-outline"
          >
            {t("donation.sendEmailBtn")}
          </a>
        </div>
      </div>
    </div>
  );
}
