"use client";

import { BookOpen } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";

export default function Loading() {
  const { t } = useLanguage();

  return (
    <div
      role="status"
      aria-busy="true"
      className="app-loading-shell flex flex-col justify-center items-center px-6 transition-colors duration-300 font-bornomala"
    >
      <div className="relative flex flex-col items-center">
        <div className="app-loading-ring w-16 h-16 rounded-full animate-spin" />

        <div className="app-loading-badge absolute top-3 w-10 h-10 rounded-full flex items-center justify-center shadow-md animate-pulse">
          <BookOpen className="w-5 h-5" />
        </div>

        <p className="mt-5 text-sm font-bold tracking-wide animate-pulse">
          {t("systemStates.loadingText")}
        </p>
        <span className="text-[10px] opacity-70 mt-1 uppercase tracking-widest">
          {t("systemStates.loadingSub")}
        </span>
      </div>
    </div>
  );
}
