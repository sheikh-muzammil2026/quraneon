"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter, usePathname } from "next/navigation";
import Sidebar from "@/components/dashboard/sidebar";
import { Menu, LogOut, User, GraduationCap, Shield, MessageSquare, Bell } from "lucide-react";
import { getCurrentUser, logoutUser, initStore } from "@/lib/store";
import { siteConfig } from "@/config/siteConfig";
import { buildApiUrl, buildClientAuthHeaders } from "@/lib/api-client";
import { playIncomingMessageSound, unlockChatAudio } from "@/lib/chat-sound";
import { useLanguage } from "@/context/LanguageContext";
import ThemeLangControls from "@/components/shared/ThemeLangControls";
import Link from "next/link";

export default function DashboardLayout({ children }) {
  const router = useRouter();
  const pathname = usePathname();
  const { lang, t, formatNumber } = useLanguage();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [currentUser, setCurrUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [unreadCount, setUnreadCount] = useState(0);
  const [unreadNoticeCount, setUnreadNoticeCount] = useState(0);
  const prevUnreadMsgRef = useRef(null);

  useEffect(() => {
    const handleUnlock = () => unlockChatAudio();
    window.addEventListener("pointerdown", handleUnlock, { once: true });
    window.addEventListener("keydown", handleUnlock, { once: true });
    return () => {
      window.removeEventListener("pointerdown", handleUnlock);
      window.removeEventListener("keydown", handleUnlock);
    };
  }, []);

  useEffect(() => {
    let cancelled = false;

    const loadUnreadCounts = async () => {
      try {
        const [msgRes, noticeRes] = await Promise.all([
          fetch(buildApiUrl("/api/messages/conversations"), {
            headers: buildClientAuthHeaders(),
          }),
          fetch(buildApiUrl("/api/notices/unread-count"), {
            headers: buildClientAuthHeaders(),
            cache: "no-store",
          }),
        ]);

        const [msgData, noticeData] = await Promise.all([
          msgRes.json().catch(() => ({})),
          noticeRes.json().catch(() => ({})),
        ]);

        if (!cancelled) {
          if (msgRes.ok && msgData.success && typeof msgData.totalUnread === "number") {
            const nextUnread = msgData.totalUnread;
            if (
              prevUnreadMsgRef.current !== null &&
              nextUnread > prevUnreadMsgRef.current &&
              pathname !== "/dashboard/messages"
            ) {
              playIncomingMessageSound();
            }
            prevUnreadMsgRef.current = nextUnread;
            setUnreadCount(nextUnread);
          }
          if (noticeRes.ok && noticeData.success && typeof noticeData.unreadCount === "number") {
            setUnreadNoticeCount(noticeData.unreadCount);
          }
        }
      } catch {
        // ignore background poll errors
      }
    };

    const handleNoticeRefresh = () => {
      loadUnreadCounts();
    };

    loadUnreadCounts();
    if (typeof window !== "undefined") {
      window.addEventListener("qn:notices-updated", handleNoticeRefresh);
    }

    const interval = setInterval(() => {
      if (typeof document !== "undefined" && document.visibilityState === "visible") {
        loadUnreadCounts();
      }
    }, 12000);

    return () => {
      cancelled = true;
      clearInterval(interval);
      if (typeof window !== "undefined") {
        window.removeEventListener("qn:notices-updated", handleNoticeRefresh);
      }
    };
  }, [pathname]);

  useEffect(() => {
    let active = true;
    Promise.resolve().then(() => {
      if (!active) return;
      initStore();
      const user = getCurrentUser();
      if (!user) {
        router.push("/login");
        return;
      }

      // Role-based protection from centralized siteConfig.routePermissions
      const role = user.role?.toLowerCase() || "student";
      if (pathname.startsWith("/dashboard/super-admin") && role !== "super_admin") {
        if (role === "admin") router.push("/dashboard/admin");
        else if (role === "teacher") router.push("/dashboard/teacher");
        else router.push("/dashboard/student");
        return;
      }
      if (pathname.startsWith("/dashboard/admin/finance")) {
        if (!["admin", "super_admin", "accountant"].includes(role)) {
          if (role === "teacher") router.push("/dashboard/teacher/overview");
          else router.push("/dashboard/student/overview");
          return;
        }
      } else if (pathname.startsWith("/dashboard/admin") && !["admin", "super_admin"].includes(role)) {
        if (role === "teacher") router.push("/dashboard/teacher/overview");
        else router.push("/dashboard/student/overview");
        return;
      }
      if (pathname.startsWith("/dashboard/teacher") && !["teacher", "admin", "super_admin"].includes(role)) {
        router.push("/dashboard/student");
        return;
      }

      setCurrUser(user);
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, [pathname, router]);

  const handleLogout = () => {
    logoutUser();
    router.push("/login");
  };

  if (loading) {
    return (
      <div className="h-screen flex items-center justify-center bg-[#F5FAFD] dark:bg-[#081226] text-[#0D47A1] dark:text-[#90CAF9]">
        <div className="text-center space-y-3">
          <div className="w-10 h-10 border-3 border-[#2196F3] border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-xs font-bold">{t("dashboard.loadingDashboard")}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-dvh sm:h-screen bg-[#F5FAFD] dark:bg-[#081226] antialiased overflow-hidden transition-colors duration-200">
      {/* Responsive Sidebar */}
      <Sidebar
        isOpen={sidebarOpen}
        setIsOpen={setSidebarOpen}
        user={currentUser}
        unreadNoticeCount={unreadNoticeCount}
        unreadMessageCount={unreadCount}
      />

      {/* Main Container */}
      <div className="flex-1 flex flex-col min-w-0 h-dvh sm:h-screen overflow-hidden">
        {/* Top Header */}
        <header className="h-14 sm:h-16 bg-white dark:bg-[#0B1730] border-b border-[#90CAF9]/60 dark:border-[#90CAF9]/20 px-2.5 sm:px-6 flex items-center justify-between gap-2 shrink-0 shadow-2xs z-30 transition-colors duration-200">
          <div className="flex items-center gap-1.5 sm:gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="min-h-[40px] min-w-[40px] sm:min-h-[44px] sm:min-w-[44px] flex items-center justify-center rounded-xl text-[#0D47A1] dark:text-[#90CAF9] hover:text-[#2196F3] hover:bg-[#E3F2FD] dark:hover:bg-[#132544] transition lg:hidden cursor-pointer shrink-0"
              aria-label="Toggle Sidebar"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2 min-w-0">
              <span className="font-extrabold text-xs sm:text-base text-[#0D47A1] dark:text-[#90CAF9] tracking-tight truncate">
                {t("common.appTitle")}
              </span>
            </div>
          </div>

          {/* User Profile & Controls */}
          <div className="flex items-center gap-1.5 sm:gap-2.5 md:gap-3 shrink-0">
            {/* Compact 3-Language & Light/Dark Toggle */}
            <ThemeLangControls compact className="hidden md:inline-flex" />

            {/* Role Badge */}
            {(() => {
              const roleMeta = siteConfig.roleLabels?.[currentUser?.role] || {
                bn: "শিক্ষার্থী",
                en: "Student",
                ar: "طالب",
                badgeClass: "badge-success",
              };
              const roleLabel = roleMeta[lang] || roleMeta.en || roleMeta.bn;
              return (
                <span
                  className={`hidden sm:inline-flex items-center gap-1 sm:gap-1.5 px-2 sm:px-3 py-1 rounded-full text-[10px] sm:text-xs font-bold uppercase tracking-wider shrink-0 ${roleMeta.badgeClass}`}
                >
                  {currentUser?.role === "super_admin" ? (
                    <Shield className="w-3 h-3 sm:w-3.5 sm:h-3.5 shrink-0" />
                  ) : currentUser?.role === "admin" ? (
                    <Shield className="w-3 h-3 sm:w-3.5 sm:h-3.5 shrink-0" />
                  ) : currentUser?.role === "teacher" ? (
                    <User className="w-3 h-3 sm:w-3.5 sm:h-3.5 shrink-0" />
                  ) : (
                    <GraduationCap className="w-3 h-3 sm:w-3.5 sm:h-3.5 shrink-0" />
                  )}
                  <span className="max-w-[75px] sm:max-w-none truncate">{roleLabel}</span>
                </span>
              );
            })()}

            {/* Notice Board Icon with Live Unread Counter */}
            {(() => {
              const role = currentUser?.role?.toLowerCase() || "student";
              const noticeHref =
                role === "admin" || role === "super_admin"
                  ? "/dashboard/admin/notices"
                  : role === "teacher"
                  ? "/dashboard/teacher/notices"
                  : "/dashboard/student/notices";
              return (
                <Link
                  href={noticeHref}
                  className="relative p-2 rounded-xl text-[#0D47A1] dark:text-[#90CAF9] hover:text-[#2196F3] hover:bg-[#E3F2FD] dark:hover:bg-[#132544] transition cursor-pointer border border-[#90CAF9]/60 dark:border-[#90CAF9]/25 shrink-0"
                  title={t("dashboard.noticesTooltip")}
                >
                  <Bell className="w-4 h-4" />
                  {unreadNoticeCount > 0 && (
                    <span className="absolute -top-1 -end-1 bg-red-600 text-white font-black text-[9px] min-w-4 h-4 px-1 rounded-full flex items-center justify-center shadow-xs animate-pulse">
                      {unreadNoticeCount > 9 ? `${formatNumber(9)}+` : formatNumber(unreadNoticeCount)}
                    </span>
                  )}
                </Link>
              );
            })()}

            {/* Messages Icon with Live Unread Counter */}
            <Link
              href="/dashboard/messages"
              className="relative p-2 rounded-xl text-[#0D47A1] dark:text-[#90CAF9] hover:text-[#2196F3] hover:bg-[#E3F2FD] dark:hover:bg-[#132544] transition cursor-pointer border border-[#90CAF9]/60 dark:border-[#90CAF9]/25 shrink-0"
              title={t("dashboard.messagesTooltip")}
            >
              <MessageSquare className="w-4 h-4" />
              {unreadCount > 0 && (
                <span className="absolute -top-1 -end-1 bg-red-600 text-white font-black text-[9px] min-w-4 h-4 px-1 rounded-full flex items-center justify-center shadow-xs animate-pulse">
                  {unreadCount > 9 ? `${formatNumber(9)}+` : formatNumber(unreadCount)}
                </span>
              )}
            </Link>

            {/* User Avatar & Name -> Link to Profile */}
            <Link
              href="/dashboard/profile"
              className="flex items-center gap-2 sm:gap-2.5 p-1 sm:px-2 sm:py-1 rounded-xl hover:bg-[#E3F2FD] dark:hover:bg-[#132544] transition group shrink-0"
              title={t("dashboard.profileTooltip")}
            >
              {currentUser?.image ? (
                <img
                  src={currentUser.image}
                  alt={currentUser.name || "User"}
                  className="w-7 h-7 sm:w-8 sm:h-8 rounded-full object-cover border border-[#90CAF9] shadow-xs shrink-0 group-hover:border-[#2196F3]"
                />
              ) : (
                <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-[#E3F2FD] dark:bg-[#132544] border border-[#90CAF9] dark:border-[#90CAF9]/30 flex items-center justify-center text-[#0D47A1] dark:text-[#90CAF9] font-bold text-xs shrink-0 group-hover:border-[#2196F3]">
                  {currentUser?.name ? (
                    currentUser.name.charAt(0).toUpperCase()
                  ) : (
                    <User className="w-4 h-4" />
                  )}
                </div>
              )}
              <div className="hidden xl:block text-end max-w-[150px] lg:max-w-[200px]">
                <p className="text-xs font-bold text-[#0D47A1] dark:text-slate-100 leading-tight truncate group-hover:text-[#2196F3] transition-colors">
                  {currentUser?.name}
                </p>
                <p className="text-[10px] text-gray-400 dark:text-slate-400 leading-none mt-0.5 truncate">
                  {currentUser?.email}
                </p>
              </div>
            </Link>

            {/* Logout Button */}
            <button
              onClick={handleLogout}
              className="btn-danger py-1.5 px-2 sm:px-2.5 text-xs flex items-center gap-1 shrink-0 cursor-pointer"
              title={t("dashboard.logoutTooltip")}
            >
              <LogOut className="w-3.5 h-3.5 shrink-0" />
              <span className="hidden sm:inline">{t("nav.logout")}</span>
            </button>
          </div>
        </header>

        {/* Scrollable Content */}
        <main className="flex-1 min-h-0 overflow-y-auto p-2.5 sm:p-5 lg:p-8 overscroll-contain">
          <div className="max-w-7xl mx-auto min-w-0">{children}</div>
        </main>
      </div>
    </div>
  );
}
