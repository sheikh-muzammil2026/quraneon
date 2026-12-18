"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Home,
  BookOpen,
  HeartHandshake,
  LayoutDashboard,
  LogIn,
  LogOut,
  Menu,
  X,
  ChevronRight,
  Info,
  GraduationCap,
  Library,
  PhoneCall,
} from "lucide-react";
import { authClient } from "@/lib/auth-client";
import { getCurrentUser, logoutUser, initStore } from "@/lib/store";
import { useLanguage } from "@/context/LanguageContext";
import { siteConfig } from "@/config/siteConfig";
import LinkPendingIndicator from "@/components/shared/LinkPendingIndicator";

const FIRST_SECTION_HASHES = new Set([
  "introduction",
  "all-courses",
  "sadaqah-funds",
  "contact-channels",
]);

function getRoleDashboardPath(role) {
  const normalized = String(role || "").toLowerCase().trim();
  if (normalized === siteConfig.roles.SUPER_ADMIN) return "/dashboard/super-admin";
  if (normalized === siteConfig.roles.ADMIN) return "/dashboard/admin";
  if (normalized === siteConfig.roles.TEACHER) return "/dashboard/teacher";
  return "/dashboard/student";
}

export default function BottomNavbar() {
  const { lang, t } = useLanguage();
  const pathname = usePathname();
  const router = useRouter();

  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [activeDropdown, setActiveDropdown] = useState(null);
  const [storedUser, setStoredUser] = useState(null);

  const { data: betterAuthSession } = authClient.useSession();

  useEffect(() => {
    let active = true;
    const syncUser = () => {
      if (!active) return;
      initStore();
      setStoredUser(getCurrentUser());
    };
    Promise.resolve().then(syncUser);

    const handleKeyDown = (e) => {
      if (e.key === "Escape") {
        setIsMenuOpen(false);
      }
    };

    window.addEventListener("storage", syncUser);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      active = false;
      window.removeEventListener("storage", syncUser);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  const activeUser = storedUser || betterAuthSession?.user || null;
  const isLoggedIn = Boolean(activeUser);
  const userRole = String(activeUser?.role || "student").toLowerCase();
  const userName = activeUser?.name || "";

  const roleMeta = siteConfig.roleLabels?.[userRole] || {
    en: "Member",
    bn: "সদস্য",
    ar: "عضو",
  };
  const roleLabel =
    lang === "ar"
      ? roleMeta.ar || roleMeta.en
      : lang === "bn"
        ? roleMeta.bn || roleMeta.en
        : roleMeta.en || roleMeta.bn;

  const handleLogout = () => {
    setIsMenuOpen(false);
    setActiveDropdown(null);
    logoutUser();
    setStoredUser(null);
    router.push("/login");
  };

  const handleSubmenuClick = useCallback(
    (e, href) => {
      setIsMenuOpen(false);
      setActiveDropdown(null);

      if (!href) return;

      const currentPath =
        typeof window !== "undefined" ? window.location.pathname : pathname;

      if (!href.includes("#")) {
        if (currentPath === href) {
          e.preventDefault();
          window.scrollTo({ top: 0, behavior: "smooth" });
        }
        return;
      }

      const [targetPath, hash] = href.split("#");
      const normalizedTarget = targetPath || "/";

      if (currentPath === normalizedTarget) {
        if (FIRST_SECTION_HASHES.has(hash)) {
          e.preventDefault();
          window.scrollTo({ top: 0, behavior: "smooth" });
          window.history.pushState(null, "", href);
          return;
        }

        const element = document.getElementById(hash);
        if (element) {
          e.preventDefault();
          const navEl = document.querySelector("nav");
          const headerHeight = navEl ? navEl.offsetHeight : 68;
          const top =
            element.getBoundingClientRect().top + window.scrollY - headerHeight - 16;
          window.scrollTo({ top: Math.max(0, top), behavior: "smooth" });
          window.history.pushState(null, "", href);
        }
      }
    },
    [pathname]
  );

  const menuItems = [
    {
      name: t("nav.home"),
      href: "/",
      icon: <Home className="w-4 h-4" />,
    },
    {
      name: t("nav.academics"),
      icon: <GraduationCap className="w-4 h-4" />,
      dropdown: [
        { name: t("navDropdown.coursesAll"), href: "/courses#all-courses" },
        { name: t("navDropdown.coursesQuranHifz"), href: "/courses?dept=quran-hifz#all-courses" },
        { name: t("navDropdown.coursesArabic"), href: "/courses?dept=arabic#all-courses" },
        { name: t("navDropdown.coursesFiqhAqeedah"), href: "/courses?dept=fiqh-aqeedah#all-courses" },
        { name: t("navDropdown.coursesIslamicStudies"), href: "/courses?dept=islamic-studies#all-courses" },
        { name: t("navDropdown.coursesMethodology"), href: "/courses#teaching-methodology" },
        { name: t("navDropdown.coursesAdmissionPolicy"), href: "/policies#admission" },
        { name: t("navDropdown.academicsTeacherApplication"), href: "/career" },
      ],
    },
    {
      name: t("nav.about"),
      icon: <Info className="w-4 h-4" />,
      dropdown: [
        { name: t("navDropdown.aboutIntro"), href: "/about#introduction" },
        { name: t("navDropdown.aboutLeadership"), href: "/about#leadership" },
        { name: t("navDropdown.aboutVisionMission"), href: "/about#vision-mission" },
        { name: t("navDropdown.aboutCoreValues"), href: "/about#core-values" },
        { name: t("navDropdown.aboutRoadmap"), href: "/about#roadmap" },
      ],
    },
    {
      name: t("nav.ebooks"),
      href: "/ebooks",
      icon: <Library className="w-4 h-4" />,
    },
    {
      name: t("nav.donation"),
      icon: <HeartHandshake className="w-4 h-4" />,
      dropdown: [
        { name: t("navDropdown.donationFunds"), href: "/donation#sadaqah-funds" },
        { name: t("navDropdown.donationAccounts"), href: "/donation#payment-accounts" },
        { name: t("navDropdown.donationFaq"), href: "/donation#donation-faq" },
      ],
    },
    {
      name: t("nav.contact"),
      icon: <PhoneCall className="w-4 h-4" />,
      dropdown: [
        { name: t("navDropdown.contactChannels"), href: "/contact#contact-channels" },
        { name: t("navDropdown.contactForm"), href: "/contact#contact-form" },
        { name: t("navDropdown.contactFaq"), href: "/faq" },
      ],
    },
  ];

  const primaryItems = [
    {
      name: t("nav.home"),
      href: "/",
      icon: <Home className="w-[20px] h-[20px]" />,
    },
    {
      name: t("nav.courses"),
      href: "/courses",
      icon: <BookOpen className="w-[20px] h-[20px]" />,
    },
    {
      name: t("nav.donation"),
      href: "/donation",
      icon: <HeartHandshake className="w-[20px] h-[20px]" />,
    },
    isLoggedIn
      ? {
          name: t("nav.dashboard"),
          href: getRoleDashboardPath(userRole),
          icon: <LayoutDashboard className="w-[20px] h-[20px]" />,
        }
      : {
          name: t("nav.login"),
          href: "/login",
          icon: <LogIn className="w-[20px] h-[20px]" />,
        },
  ];

  const toggleDropdown = (index) => {
    setActiveDropdown((prev) => (prev === index ? null : index));
  };

  return (
    <>
      {/* 1. Mobile-Only Fixed Bottom Navigation Bar */}
      <nav
        aria-label="Mobile Bottom Navigation"
        className="fixed bottom-0 left-0 right-0 z-[70] bg-[#0D47A1] dark:bg-[#071633] border-t border-[#90CAF9]/40 dark:border-[#244785] shadow-[0_-8px_24px_rgba(7,43,102,0.22)] rounded-t-2xl md:hidden print:hidden transition-colors duration-200 text-white"
      >
        <div className="flex justify-around items-center h-16 px-1.5">
          {primaryItems.map((item, idx) => {
            const isActive =
              item.href === "/"
                ? pathname === "/"
                : pathname === item.href || pathname?.startsWith(`${item.href}/`);
            const isDashboardHref = item.href?.startsWith("/dashboard");

            return (
              <Link
                key={idx}
                href={item.href}
                prefetch={isDashboardHref ? false : true}
                onClick={(e) => handleSubmenuClick(e, item.href)}
                className={`flex flex-col items-center justify-center flex-1 h-full transition-all duration-200 relative group ${
                  isActive
                    ? "text-white font-bold"
                    : "text-[#E3F2FD]/75 hover:text-white"
                }`}
              >
                {isActive && (
                  <span className="absolute top-0 w-8 h-1 bg-[#2196F3] dark:bg-[#64B5F6] rounded-b-full shadow-[0_2px_10px_rgba(33,150,243,0.6)]" />
                )}
                <div
                  className={`transition-transform duration-200 ${
                    isActive
                      ? "text-[#90CAF9] scale-110"
                      : "group-hover:scale-105"
                  }`}
                >
                  {item.icon}
                </div>
                <span className="text-[10.5px] mt-1 leading-none text-center tracking-tight font-semibold inline-flex items-center gap-0.5 max-w-[74px] truncate">
                  <span className="truncate">{item.name}</span>
                  <LinkPendingIndicator inverse className="w-2.5 h-2.5" />
                </span>
              </Link>
            );
          })}

          <button
            type="button"
            onClick={() => setIsMenuOpen((prev) => !prev)}
            aria-expanded={isMenuOpen}
            aria-label={t("nav.more")}
            className={`flex flex-col items-center justify-center flex-1 h-full transition-all duration-200 relative group cursor-pointer ${
              isMenuOpen
                ? "text-white font-bold"
                : "text-[#E3F2FD]/75 hover:text-white"
            }`}
          >
            {isMenuOpen && (
              <span className="absolute top-0 w-8 h-1 bg-[#2196F3] dark:bg-[#64B5F6] rounded-b-full" />
            )}
            <div
              className={`p-1.5 rounded-xl transition-all duration-200 ${
                isMenuOpen
                  ? "bg-[#2196F3] text-white"
                  : "bg-white/10 text-white border border-white/20 hover:bg-white/20"
              }`}
            >
              {isMenuOpen ? (
                <X className="w-4 h-4" />
              ) : (
                <Menu className="w-4 h-4" />
              )}
            </div>
            <span className="text-[10.5px] mt-0.5 leading-none font-semibold">
              {t("nav.more")}
            </span>
          </button>
        </div>
      </nav>

      {/* 2. Mobile-Only "More" Bottom-Sheet Drawer */}
      {isMenuOpen && (
        <div
          className="fixed inset-0 z-[60] bg-black/50 backdrop-blur-xs md:hidden print:hidden transition-opacity duration-200"
          onClick={() => setIsMenuOpen(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label={t("nav.menuTitle")}
            className="fixed bottom-16 left-0 right-0 z-[65] max-h-[75vh] overflow-y-auto rounded-t-2xl bg-[#F4F9FF] dark:bg-[#0B1730] border-t border-[#90CAF9]/80 dark:border-[#244785] p-4 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Drag Handle */}
            <div className="w-12 h-1.5 bg-[#90CAF9]/80 dark:bg-[#244785] rounded-full mx-auto mb-4" />

            {/* Logged-in User Card & Logout Action */}
            {isLoggedIn && (
              <div className="bg-gradient-to-r from-[#072B66] via-[#0D47A1] to-[#1565C0] dark:from-[#0F244F] dark:to-[#163675] border border-[#90CAF9]/35 text-white p-3.5 rounded-2xl mb-4 flex items-center justify-between gap-2 shadow-md">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-9 h-9 rounded-full bg-[#2196F3] text-white font-extrabold flex items-center justify-center text-sm shadow-xs shrink-0">
                    {(userName || userRole || "U").trim().charAt(0).toUpperCase()}
                  </div>
                  <div className="min-w-0">
                    <p className="text-[10px] text-[#90CAF9] font-bold uppercase tracking-wide">
                      {roleLabel}
                    </p>
                    <p className="text-xs font-extrabold truncate max-w-[155px]">
                      {userName || activeUser?.email || t("nav.dashboard")}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="inline-flex items-center gap-1.5 bg-rose-500/20 hover:bg-rose-600 text-rose-100 px-3 py-1.5 rounded-xl text-xs font-bold border border-rose-400/35 transition-all active:scale-95 cursor-pointer shrink-0"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>{t("nav.logout")}</span>
                </button>
              </div>
            )}

            {/* Drawer Title */}
            <div className="flex items-center justify-center gap-2 mb-3.5 border-b border-[#90CAF9]/45 dark:border-[#1E3A6D] pb-2.5">
              <GraduationCap className="w-4 h-4 text-[#2196F3] dark:text-[#64B5F6]" />
              <h3 className="text-center font-extrabold text-[#0D47A1] dark:text-white text-sm">
                {t("nav.menuTitle")}
              </h3>
            </div>

            {/* Menu Accordion List */}
            <div className="space-y-2 pb-4">
              {menuItems.map((item, idx) => {
                const hasDropdown = Array.isArray(item.dropdown) && item.dropdown.length > 0;
                const isDropdownOpen = activeDropdown === idx;

                return (
                  <div
                    key={idx}
                    className="bg-white dark:bg-[#0F1F3D] rounded-xl border border-[#90CAF9]/65 dark:border-[#1E3A6D] shadow-2xs overflow-hidden transition-all"
                  >
                    {hasDropdown ? (
                      <div>
                        <button
                          type="button"
                          onClick={() => toggleDropdown(idx)}
                          aria-expanded={isDropdownOpen}
                          className={`w-full flex justify-between items-center p-3 text-start font-bold transition-colors cursor-pointer ${
                            isDropdownOpen
                              ? "bg-[#E3F2FD] dark:bg-[#162C54] text-[#0D47A1] dark:text-white"
                              : "text-slate-700 dark:text-slate-200 hover:bg-[#E3F2FD]/50 dark:hover:bg-[#13264A]"
                          }`}
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <div
                              className={`p-1.5 rounded-lg shrink-0 ${
                                isDropdownOpen
                                  ? "bg-[#2196F3] text-white"
                                  : "bg-[#E3F2FD] dark:bg-[#13264A] text-[#0D47A1] dark:text-[#90CAF9] border border-[#90CAF9]/50 dark:border-[#244785]"
                              }`}
                            >
                              {item.icon}
                            </div>
                            <span className="text-xs font-extrabold truncate">
                              {item.name}
                            </span>
                          </div>
                          <ChevronRight
                            className={`w-4 h-4 text-slate-400 rtl:rotate-180 transition-transform duration-200 shrink-0 ${
                              isDropdownOpen ? "rotate-90 rtl:rotate-90 text-[#2196F3]" : ""
                            }`}
                          />
                        </button>

                        {isDropdownOpen && (
                          <div className="bg-[#F8FBFF] dark:bg-[#0B1730]/80 border-t border-[#90CAF9]/40 dark:border-[#1E3A6D] divide-y divide-[#90CAF9]/25 dark:divide-[#1E3A6D]/70">
                            {item.dropdown.map((subItem, subIdx) => (
                              <Link
                                key={subIdx}
                                href={subItem.href}
                                onClick={(e) => handleSubmenuClick(e, subItem.href)}
                                className="flex items-center gap-2.5 py-2.5 ps-11 pe-3.5 text-xs font-bold text-slate-700 dark:text-slate-200 hover:text-[#0D47A1] dark:hover:text-[#64B5F6] hover:bg-[#E3F2FD]/60 dark:hover:bg-[#13264A] transition-colors"
                              >
                                <span className="w-1.5 h-1.5 rotate-45 bg-[#2196F3] shrink-0" />
                                <span className="truncate">{subItem.name}</span>
                              </Link>
                            ))}
                          </div>
                        )}
                      </div>
                    ) : (
                      <Link
                        href={item.href || "/"}
                        onClick={(e) => handleSubmenuClick(e, item.href)}
                        className="flex items-center gap-3 p-3 text-xs font-extrabold text-slate-700 dark:text-slate-200 hover:bg-[#E3F2FD]/60 dark:hover:bg-[#13264A] hover:text-[#0D47A1] dark:hover:text-white transition-colors"
                      >
                        <div className="p-1.5 rounded-lg bg-[#E3F2FD] dark:bg-[#13264A] text-[#0D47A1] dark:text-[#90CAF9] border border-[#90CAF9]/50 dark:border-[#244785] shrink-0">
                          {item.icon}
                        </div>
                        <span className="truncate">{item.name}</span>
                      </Link>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
