"use client";

import { FileText } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";

export default function TermsPage() {
  const { t } = useLanguage();

  return (
    <div className="page-shell max-w-4xl space-y-8">
      <div className="page-header-block">
        <div className="section-pill mb-2">
          <FileText className="w-4 h-4" />
          <span>{t("legal.termsBadge")}</span>
        </div>
        <h1 className="page-title-main">{t("legal.termsTitle")}</h1>
        <p className="page-subtitle-muted">{t("legal.termsUpdated")}</p>
      </div>

      <div className="card-white space-y-6 text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
        <section className="space-y-2">
          <h2 className="text-base font-bold text-[#0D47A1] dark:text-[#90CAF9]">
            {t("legal.t1Title")}
          </h2>
          <p>{t("legal.t1Body", { brand: t("brand.name") })}</p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-[#0D47A1] dark:text-[#90CAF9]">
            {t("legal.t2Title")}
          </h2>
          <p>{t("legal.t2Body")}</p>
        </section>

        <section id="refund" className="space-y-2 card-ice">
          <h2 className="text-base font-bold text-[#0D47A1] dark:text-[#90CAF9]">
            {t("legal.t3Title")}
          </h2>
          <p>{t("legal.t3Body")}</p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-[#0D47A1] dark:text-[#90CAF9]">
            {t("legal.t4Title")}
          </h2>
          <p>{t("legal.t4Body", { brand: t("brand.short") })}</p>
        </section>
      </div>
    </div>
  );
}
