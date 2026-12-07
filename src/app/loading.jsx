"use client";

import { BookOpen } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";

export default function Loading() {
  const { t } = useLanguage();

  return (
    <div className="min-h-screen bg-[#F5FAFD]/90 dark:bg-[#081226]/90 flex flex-col justify-center items-center px-6 transition-colors duration-300 backdrop-blur-sm font-bornomala">
      <div className="relative flex flex-col items-center">
        <div className="w-16 h-16 rounded-full border-4 border-t-[#2196F3] border-r-transparent border-b-[#0D47A1] dark:border-b-[#90CAF9] border-l-transparent animate-spin" />

        <div className="absolute top-3 bg-white dark:bg-[#0F1F3D] text-[#0D47A1] dark:text-[#90CAF9] w-10 h-10 rounded-full flex items-center justify-center shadow-md animate-pulse border border-[#90CAF9]/60 dark:border-[#1E3A6D]">
          <BookOpen className="w-5 h-5" />
        </div>

        <p className="mt-5 text-sm font-bold text-[#072B66] dark:text-white tracking-wide animate-pulse">
          {t("systemStates.loadingText")}
        </p>
        <span className="text-[10px] text-slate-500 dark:text-slate-400 mt-1 uppercase tracking-widest">
          {t("systemStates.loadingSub")}
        </span>
      </div>
    </div>
  );
}
