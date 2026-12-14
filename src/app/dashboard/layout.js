"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter, usePathname } from "next/navigation";
import Sidebar from "@/components/dashboard/sidebar";
import {
  Menu,
  LogOut,
  User,
  GraduationCap,
  Shield,
  MessageSquare,
  Bell,
  ChevronDown,
  Lock,
} from "lucide-react";
import { getCurrentUser, logoutUser, initStore } from "@/lib/store";
import { siteConfig } from "@/config/siteConfig";
import { buildApiUrl, buildClientAuthHeaders } from "@/lib/api-client";
import { playIncomingMessageSound, unlockChatAudio } from "@/lib/chat-sound";
import { useLanguage } from "@/context/LanguageContext";
import ThemeLangControls from "@/components/shared/ThemeLangControls";
import OnlineStatusDot from "@/components/shared/OnlineStatusDot";
import CountryFlag from "@/components/shared/CountryFlag";
import Link from "next/link";

export default function DashboardLayout({ children }) {
  const router = useRouter();
  const pathname = usePathname();
  const { lang, t, formatNumber } = useLanguage();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [openMenuPath, setOpenMenuPath] = useState(null);
  const [currentUser, setCurrUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [unreadCount, setUnreadCount] = useState(0);
  const [unreadNoticeCount, setUnreadNoticeCount] = useState(0);
  const prevUnreadMsgRef = useRef(null);
  const profileMenuRef = useRef(null);
  const pathnameRef = useRef(pathname);

  useEffect(() => {
    pathnameRef.current = pathname;
  }, [pathname]);

  const profileMenuOpen = openMenuPath === pathname;

  useEffect(() => {
    if (!profileMenuOpen) return;
    const handleClickOutside = (e) => {
      if (profileMenuRef.current && !profileMenuRef.current.contains(e.target)) {
        setOpenMenuPath(null);
      }
    };
    const handleEscape = (e) => {
      if (e.key === "Escape") setOpenMenuPath(null);
    };
    document.addEventListener("pointerdown", handleClickOutside);
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("pointerdown", handleClickOutside);
      document.removeEventListener("keydown", handleEscape);
    };
  }, [profileMenuOpen]);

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
        const headers = buildClientAuthHeaders();
        const [msgRes, noticeRes] = await Promise.all([
          fetch(buildApiUrl("/api/messages/unread-count"), { headers }),
          fetch(buildApiUrl("/api/notices/unread-count"), {
            headers,
            cache: "no-store",
          }),
        ]);

        let resolvedMsgRes = msgRes;
        if (msgRes.status === 404) {
          resolvedMsgRes = await fetch(buildApiUrl("/api/messages/conversations"), { headers });
        }

        const [msgData, noticeData] = await Promise.all([
          resolvedMsgRes.json().catch(() => ({})),
          noticeRes.json().catch(() => ({})),
        ]);

        if (!cancelled) {
          const unreadVal =
            typeof msgData.unreadCount === "number"
              ? msgData.unreadCount
              : typeof msgData.totalUnread === "number"
                ? msgData.totalUnread
                : null;
          if (resolvedMsgRes.ok && msgData.success && unreadVal !== null) {
            if (
              prevUnreadMsgRef.current !== null &&
              unreadVal > prevUnreadMsgRef.current &&
              pathnameRef.current !== "/dashboard/messages"
            ) {
              playIncomingMessageSound();
            }
            prevUnreadMsgRef.current = unreadVal;
            setUnreadCount(unreadVal);
          }
          if (noticeRes.ok && noticeData.success && typeof noticeData.unreadCount === "number") {
            setUnreadNoticeCount(noticeData.unreadCount);
          }
        }
      } catch {
        // ignore background poll errors
      }
    };

    const handleCountsRefresh = () => {
      loadUnreadCounts();
    };

    loadUnreadCounts();
    if (typeof window !== "undefined") {
      window.addEventListener("qn:notices-updated", handleCountsRefresh);
      window.addEventListener("qn:messages-updated", handleCountsRefresh);
    }

    const interval = setInterval(() => {
      if (typeof document !== "undefined" && document.visibilityState === "visible") {
        loadUnreadCounts();
      }
    }, 20000);

    return () => {
      cancelled = true;
      clearInterval(interval);
      if (typeof window !== "undefined") {
        window.removeEventListener("qn:notices-updated", handleCountsRefresh);
        window.removeEventListener("qn:messages-updated", handleCountsRefresh);
      }
    };
  }, []);

  // Global presence heartbeat for every logged-in Student, Teacher, and Admin across all dashboards
  useEffect(() => {
    if (!currentUser) return;

    const sendHeartbeat = () => {
      if (typeof document !== "undefined" && document.visibilityState !== "visible") {
        return;
      }
      fetch(buildApiUrl("/api/messages/heartbeat"), {
        method: "POST",
        headers: buildClientAuthHeaders(),
      }).catch(() => {});
    };

    sendHeartbeat();
    const hbInterval = setInterval(sendHeartbeat, 30000);
    window.addEventListener("focus", sendHeartbeat);
    document.addEventListener("visibilitychange", sendHeartbeat);
    return () => {
      clearInterval(hbInterval);
      window.removeEventListener("focus", sendHeartbeat);
      document.removeEventListener("visibilitychange", sendHeartbeat);
    };
  }, [currentUser]);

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
    setOpenMenuPath(null);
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
        <header className="relative overflow-visible z-30 h-14 sm:h-16 bg-white dark:bg-[#0B1730] border-b border-[#90CAF9]/60 dark:border-[#90CAF9]/20 px-2 sm:px-6 flex items-center justify-between gap-1.5 sm:gap-2 shrink-0 shadow-2xs transition-colors duration-200 w-full max-w-full">
          {/* Left: Sidebar Toggle + App Title */}
          <div className="flex items-center gap-2 shrink-0 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen((prev) => !prev)}
              className="h-9 w-9 sm:min-h-[44px] sm:min-w-[44px] flex items-center justify-center rounded-xl border border-[#90CAF9]/60 dark:border-[#90CAF9]/25 text-[#0D47A1] dark:text-[#90CAF9] hover:text-[#2196F3] hover:bg-[#E3F2FD] dark:hover:bg-[#132544] transition lg:hidden cursor-pointer shrink-0"
              aria-label={t("dashboard.toggleSidebar")}
              title={t("dashboard.toggleSidebar")}
              aria-expanded={sidebarOpen}
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="hidden sm:flex items-center gap-2 min-w-0">
              <span className="font-extrabold text-sm md:text-base text-[#0D47A1] dark:text-[#90CAF9] tracking-tight truncate">
                {t("common.appTitle")}
              </span>
            </div>
          </div>

          {/* Right: Desktop Theme/Lang + Notifications + Messages + User Avatar Popover */}
          <div className="flex items-center justify-end gap-1.5 sm:gap-2.5 shrink-0">
            {/* Desktop-only Language & Light/Dark Controls (mobile/tablet uses Sidebar footer) */}
            <ThemeLangControls compact className="hidden lg:inline-flex" />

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
                  className="relative h-9 w-9 sm:h-10 sm:w-10 flex items-center justify-center rounded-xl text-[#0D47A1] dark:text-[#90CAF9] hover:text-[#2196F3] hover:bg-[#E3F2FD] dark:hover:bg-[#132544] transition cursor-pointer border border-[#90CAF9]/60 dark:border-[#90CAF9]/25 shrink-0"
                  title={t("dashboard.noticesTooltip")}
                  aria-label={t("dashboard.noticesTooltip")}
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
              className="relative h-9 w-9 sm:h-10 sm:w-10 flex items-center justify-center rounded-xl text-[#0D47A1] dark:text-[#90CAF9] hover:text-[#2196F3] hover:bg-[#E3F2FD] dark:hover:bg-[#132544] transition cursor-pointer border border-[#90CAF9]/60 dark:border-[#90CAF9]/25 shrink-0"
              title={t("dashboard.messagesTooltip")}
              aria-label={t("dashboard.messagesTooltip")}
            >
              <MessageSquare className="w-4 h-4" />
              {unreadCount > 0 && (
                <span className="absolute -top-1 -end-1 bg-red-600 text-white font-black text-[9px] min-w-4 h-4 px-1 rounded-full flex items-center justify-center shadow-xs animate-pulse">
                  {unreadCount > 9 ? `${formatNumber(9)}+` : formatNumber(unreadCount)}
                </span>
              )}
            </Link>

            {/* Unified User Avatar Popover Menu */}
            {(() => {
              const roleMeta = siteConfig.roleLabels?.[currentUser?.role] || {
                badgeClass: "badge-success",
              };
              const roleLabel =
                roleMeta[lang] || roleMeta.en || roleMeta.bn || t("common.student");
              const RoleIcon =
                currentUser?.role === "super_admin" || currentUser?.role === "admin"
                  ? Shield
                  : currentUser?.role === "teacher"
                    ? User
                    : GraduationCap;

              return (
                <div className="relative" ref={profileMenuRef}>
                  <button
                    type="button"
                    onClick={() =>
                      setOpenMenuPath((prev) => (prev === pathname ? null : pathname))
                    }
                    aria-haspopup="menu"
                    aria-expanded={profileMenuOpen}
                    aria-label={t("dashboard.profileTooltip")}
                    title={t("dashboard.profileTooltip")}
                    className="flex items-center gap-1.5 sm:gap-2 p-1 pe-1.5 sm:pe-2 rounded-xl border border-[#90CAF9]/60 dark:border-[#90CAF9]/25 bg-[#F5FAFD]/70 dark:bg-[#132544]/60 hover:bg-[#E3F2FD] dark:hover:bg-[#132544] transition cursor-pointer shrink-0"
                  >
                    <div className="relative shrink-0">
                      {currentUser?.image ? (
                        <img
                          src={currentUser.image}
                          alt={currentUser.name || t("dashboard.userFallback")}
                          className="w-7 h-7 sm:w-8 sm:h-8 rounded-full object-cover border border-[#90CAF9] shadow-xs shrink-0"
                        />
                      ) : (
                        <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-[#E3F2FD] dark:bg-[#0B1730] border border-[#90CAF9] dark:border-[#90CAF9]/30 flex items-center justify-center text-[#0D47A1] dark:text-[#90CAF9] font-bold text-xs shrink-0">
                          {currentUser?.name ? (
                            currentUser.name.charAt(0).toUpperCase()
                          ) : (
                            <User className="w-4 h-4" />
                          )}
                        </div>
                      )}
                      <OnlineStatusDot
                        isOnline
                        size="sm"
                        className="absolute -bottom-0.5 -end-0.5"
                      />
                    </div>

                    <div className="hidden xl:flex flex-col text-start max-w-[155px]">
                      <span className="text-xs font-bold text-[#0D47A1] dark:text-slate-100 leading-tight inline-flex items-center gap-1.5">
                        <span className="truncate">{currentUser?.name}</span>
                        <CountryFlag
                          country={currentUser?.country}
                          countryCode={currentUser?.countryCode}
                          nationality={currentUser?.nationality}
                          phone={currentUser?.phone}
                          size="xs"
                        />
                      </span>
                      <span className="text-[10px] font-semibold text-slate-500 dark:text-[#90CAF9]/80 leading-tight truncate">
                        {roleLabel}
                      </span>
                    </div>

                    <ChevronDown
                      className={`w-3.5 h-3.5 text-[#0D47A1]/70 dark:text-[#90CAF9] shrink-0 transition-transform duration-150 ${profileMenuOpen ? "rotate-180" : ""
                        }`}
                    />
                  </button>

                  {profileMenuOpen && (
                    <div
                      role="menu"
                      aria-label={t("dashboard.profileTooltip")}
                      className="absolute end-0 top-full mt-2 w-60 max-w-[calc(100vw-1.5rem)] rounded-2xl border border-[#90CAF9]/70 dark:border-[#90CAF9]/25 bg-white dark:bg-[#0B1730] shadow-xl p-2 z-50 space-y-2"
                    >
                      {/* User Info Header */}
                      <div className="px-2.5 py-2 rounded-xl bg-[#F5FAFD] dark:bg-[#132544]/70 border border-[#90CAF9]/40 dark:border-[#90CAF9]/15 space-y-1.5">
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5">
                            <p className="text-xs font-extrabold text-[#0D47A1] dark:text-slate-100 truncate">
                              {currentUser?.name}
                            </p>
                            <CountryFlag
                              country={currentUser?.country}
                              countryCode={currentUser?.countryCode}
                              nationality={currentUser?.nationality}
                              phone={currentUser?.phone}
                              size="xs"
                            />
                          </div>
                          <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate font-ubuntu-sans">
                            {currentUser?.email}
                          </p>
                        </div>
                        <span
                          className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${roleMeta.badgeClass}`}
                        >
                          <RoleIcon className="w-3 h-3 shrink-0" />
                          <span className="truncate">{roleLabel}</span>
                        </span>
                      </div>

                      {/* Navigation Links */}
                      <div className="space-y-1">
                        <Link
                          href="/dashboard/profile"
                          role="menuitem"
                          onClick={() => setOpenMenuPath(null)}
                          className="min-h-[40px] flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-bold text-[#0D47A1] dark:text-slate-200 hover:bg-[#E3F2FD] dark:hover:bg-[#132544] transition"
                        >
                          <User className="w-4 h-4 text-[#2196F3] dark:text-[#90CAF9] shrink-0" />
                          <span className="truncate">
                            {t("dashboard.myProfile", t("sidebar.myProfile"))}
                          </span>
                        </Link>
                        <Link
                          href="/dashboard/profile/security"
                          role="menuitem"
                          onClick={() => setOpenMenuPath(null)}
                          className="min-h-[40px] flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-bold text-[#0D47A1] dark:text-slate-200 hover:bg-[#E3F2FD] dark:hover:bg-[#132544] transition"
                        >
                          <Lock className="w-4 h-4 text-[#2196F3] dark:text-[#90CAF9] shrink-0" />
                          <span className="truncate">
                            {t("dashboard.passwordSecurity", t("sidebar.passwordSecurity"))}
                          </span>
                        </Link>
                      </div>

                      {/* Footer Logout Action */}
                      <div className="pt-1.5 border-t border-[#90CAF9]/40 dark:border-[#90CAF9]/15">
                        <button
                          type="button"
                          role="menuitem"
                          onClick={handleLogout}
                          className="btn-danger w-full justify-center py-2 text-xs flex items-center gap-1.5 cursor-pointer"
                          title={t("dashboard.logoutTooltip")}
                        >
                          <LogOut className="w-3.5 h-3.5 shrink-0" />
                          <span>{t("nav.logout")}</span>
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              );
            })()}
          </div>
        </header>

        {/* Scrollable Content */}
        <main
          id="dashboard-main-content"
          aria-label={t("dashboard.mainContent")}
          className="min-w-0 flex-1 min-h-0 overflow-y-auto p-2.5 sm:p-5 lg:p-8 overscroll-contain"
        >
          <div className="max-w-7xl mx-auto min-w-0">{children}</div>
        </main>
      </div>
    </div>
  );
}