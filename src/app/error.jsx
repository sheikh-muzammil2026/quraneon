"use client";

import { useEffect } from "react";
import { AlertTriangle, RotateCcw } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";

export default function Error({ error, reset }) {
  const { t } = useLanguage();

  useEffect(() => {
    console.error("System Error Log:", error);
  }, [error]);

  return (
    <div className="min-h-screen bg-[#F5FAFD] dark:bg-[#081226] text-slate-800 dark:text-slate-100 flex flex-col justify-center items-center px-6 transition-colors duration-300 font-bornomala">
      <div className="text-center max-w-md w-full bg-white dark:bg-[#0F1F3D] p-8 rounded-3xl shadow-xl border border-[#90CAF9]/60 dark:border-[#1E3A6D] border-t-4 border-t-rose-500 transition-colors duration-300">
        <div className="w-16 h-16 rounded-2xl bg-rose-50 dark:bg-rose-950/50 text-rose-600 dark:text-rose-400 flex items-center justify-center mx-auto mb-4">
          <AlertTriangle className="w-8 h-8" />
        </div>

        <h2 className="text-xl font-black text-[#072B66] dark:text-white mb-3">
          {t("systemStates.errorTitle")}
        </h2>

        <p className="text-sm text-slate-500 dark:text-slate-300 leading-relaxed mb-7">
          {t("systemStates.errorDesc")}
        </p>

        <button
          type="button"
          onClick={() => reset()}
          className="inline-flex items-center justify-center gap-2 bg-[#0D47A1] hover:bg-[#1565C0] dark:bg-[#2196F3] dark:hover:bg-[#1976D2] text-white font-bold px-6 py-2.5 rounded-xl shadow transition text-sm cursor-pointer"
        >
          <RotateCcw className="w-4 h-4" />
          <span>{t("systemStates.retryBtn")}</span>
        </button>
      </div>
    </div>
  );
}
