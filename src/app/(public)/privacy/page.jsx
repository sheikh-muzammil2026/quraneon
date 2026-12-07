"use client";

import { Shield } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";

export default function PrivacyPage() {
  const { t } = useLanguage();

  return (
    <div className="page-shell max-w-4xl space-y-8">
      <div className="page-header-block">
        <div className="section-pill mb-2">
          <Shield className="w-4 h-4" />
          <span>{t("legal.privacyBadge")}</span>
        </div>
        <h1 className="page-title-main">{t("legal.privacyTitle")}</h1>
        <p className="page-subtitle-muted">
          {t("legal.privacySubtitle", { brand: t("brand.name") })}
        </p>
      </div>

      <div className="card-white space-y-6 text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
        <section className="space-y-2">
          <h2 className="text-base font-bold text-[#0D47A1] dark:text-[#90CAF9]">
            {t("legal.p1Title")}
          </h2>
          <p>{t("legal.p1Body")}</p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-[#0D47A1] dark:text-[#90CAF9]">
            {t("legal.p2Title")}
          </h2>
          <p>{t("legal.p2Body")}</p>
        </section>

        <section className="space-y-2 card-ice">
          <h2 className="text-base font-bold text-[#0D47A1] dark:text-[#90CAF9]">
            {t("legal.p3Title")}
          </h2>
          <p>{t("legal.p3Body")}</p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-[#0D47A1] dark:text-[#90CAF9]">
            {t("legal.p4Title")}
          </h2>
          <p>{t("legal.p4Body")}</p>
        </section>
      </div>
    </div>
  );
}
