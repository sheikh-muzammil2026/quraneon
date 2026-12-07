"use client";

import Link from "next/link";
import { BookOpen, ArrowLeft } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";

export default function NotFound() {
  const { t, formatNumber } = useLanguage();

  return (
    <div className="min-h-screen bg-[#F5FAFD] dark:bg-[#081226] text-slate-600 dark:text-slate-300 flex flex-col justify-center items-center px-6 transition-colors duration-300 font-bornomala">
      <div className="text-center max-w-md w-full bg-white dark:bg-[#0F1F3D] p-8 rounded-3xl shadow-xl border border-[#90CAF9]/60 dark:border-[#1E3A6D]">
        <div className="w-16 h-16 rounded-2xl bg-[#E3F2FD] dark:bg-[#13264A] text-[#0D47A1] dark:text-[#64B5F6] flex items-center justify-center mx-auto mb-4">
          <BookOpen className="w-8 h-8" />
        </div>

        <h1 className="text-4xl font-black text-[#0D47A1] dark:text-[#90CAF9] mb-1">
          {formatNumber(404)}
        </h1>
        <h2 className="text-lg font-extrabold text-[#072B66] dark:text-white mb-3">
          {t("systemStates.notFoundTitle")}
        </h2>

        <p className="text-xs text-slate-500 dark:text-slate-300 leading-relaxed mb-6">
          {t("systemStates.notFoundDesc")}
        </p>

        <Link
          href="/"
          className="inline-flex items-center justify-center gap-2 bg-[#0D47A1] hover:bg-[#1565C0] dark:bg-[#2196F3] dark:hover:bg-[#1976D2] text-white font-bold px-6 py-2.5 rounded-xl text-xs shadow-xs transition"
        >
          <ArrowLeft className="w-4 h-4 rtl:rotate-180" />
          <span>{t("systemStates.backHomeBtn")}</span>
        </Link>
      </div>
    </div>
  );
}
