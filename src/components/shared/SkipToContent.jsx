"use client";

import { useLanguage } from "@/context/LanguageContext";

export default function SkipToContent({ targetId = "main-content" }) {
  const { t } = useLanguage();

  return (
    <a
      href={`#${targetId}`}
      className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:start-3 focus:z-[100] focus:px-4 focus:py-2 focus:rounded-xl focus:bg-[#0D47A1] focus:text-white focus:text-xs focus:font-bold focus:shadow-lg"
    >
      {t("common.skipToContent")}
    </a>
  );
}
