"use client";

import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { toast } from "react-toastify";
import { resolveApiMessage } from "@/lib/toast-utils";
import { Loader2, ShieldCheck, AlertCircle } from "lucide-react";
import Link from "next/link";
import { initStore, setCurrentUser } from "@/lib/store";
import { useLanguage } from "@/context/LanguageContext";

function AuthCallbackInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const callbackUrl = searchParams.get("callbackUrl");
  const preferredRole = searchParams.get("role") || "student";
  const { t } = useLanguage();
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    let cancelled = false;

    async function syncBetterAuthSession() {
      try {
        initStore();
        const res = await fetch("/api/auth/sync-session", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ role: preferredRole }),
        });

        const data = await res.json().catch(() => ({}));
        if (cancelled) return;

        if (!res.ok || !data.success || !data.user) {
          const msg = resolveApiMessage(data.message, t("auth.errCallbackFailed"), t);
          setErrorMsg(msg);
          toast.error(msg);
          return;
        }

        setCurrentUser(data.user);
        toast.success(
          t("auth.welcomeLoginSuccess", { name: data.user?.name || "" })
        );

        if (callbackUrl && callbackUrl.startsWith("/")) {
          router.replace(callbackUrl);
          return;
        }

        const role = String(data.user.role || "student").toLowerCase();
        if (role === "super_admin") {
          router.replace("/dashboard/super-admin");
        } else if (role === "admin") {
          router.replace("/dashboard/admin");
        } else if (role === "teacher") {
          router.replace("/dashboard/teacher");
        } else {
          router.replace("/dashboard/student");
        }
      } catch (err) {
        if (cancelled) return;
        console.error("OAuth callback sync error:", err);
        setErrorMsg(t("toasts.networkError"));
      }
    }

    syncBetterAuthSession();
    return () => {
      cancelled = true;
    };
  }, [callbackUrl, preferredRole, router, t]);

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#E3F2FD] via-[#F8FBFF] to-white dark:from-[#081226] dark:via-[#0B1730] dark:to-[#081226] flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white dark:bg-[#0F1F3D] rounded-3xl border border-[#90CAF9]/80 dark:border-[#1E3A6D] shadow-xl p-8 text-center space-y-4">
        {errorMsg ? (
          <>
            <div className="w-14 h-14 mx-auto rounded-2xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800 flex items-center justify-center text-rose-600 dark:text-rose-400">
              <AlertCircle className="w-7 h-7" />
            </div>
            <h1 className="text-lg font-extrabold text-[#072B66] dark:text-white">
              {t("auth.callbackFailedTitle")}
            </h1>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              {errorMsg}
            </p>
            <div className="pt-2">
              <Link
                href="/login"
                className="inline-flex items-center justify-center px-5 py-2.5 rounded-xl bg-[#0D47A1] hover:bg-[#072B66] text-white text-xs sm:text-sm font-bold transition"
              >
                {t("auth.callbackReturnLogin")}
              </Link>
            </div>
          </>
        ) : (
          <>
            <div className="w-14 h-14 mx-auto rounded-2xl bg-[#E3F2FD] dark:bg-[#13264A] border border-[#90CAF9] dark:border-[#244785] flex items-center justify-center text-[#0D47A1] dark:text-[#90CAF9]">
              <Loader2 className="w-7 h-7 animate-spin text-[#2196F3]" />
            </div>
            <div className="inline-flex items-center gap-1.5 text-[11px] font-bold text-[#0D47A1] dark:text-[#90CAF9] bg-[#E3F2FD] dark:bg-[#13264A] px-3 py-1 rounded-full">
              <ShieldCheck className="w-3.5 h-3.5 text-[#2196F3]" />
              <span>{t("auth.callbackSecureBadge")}</span>
            </div>
            <h1 className="text-lg font-extrabold text-[#072B66] dark:text-white">
              {t("auth.callbackPreparingTitle")}
            </h1>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300">
              {t("auth.callbackPreparingDesc")}
            </p>
          </>
        )}
      </div>
    </div>
  );
}

export default function AuthCallbackPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#E3F2FD] dark:bg-[#081226] flex items-center justify-center">
          <Loader2 className="w-8 h-8 animate-spin text-[#2196F3]" />
        </div>
      }
    >
      <AuthCallbackInner />
    </Suspense>
  );
}
