"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { BookOpen, Menu, X, LogIn, LayoutDashboard, LogOut } from "lucide-react";
import { getCurrentUser, logoutUser, initStore } from "@/lib/store";
import { useLanguage } from "@/context/LanguageContext";
import ThemeLangControls from "@/components/shared/ThemeLangControls";

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { t } = useLanguage();
  const [isOpen, setIsOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [user, setUser] = useState(null);

  useEffect(() => {
    let active = true;
    const syncUser = () => {
      if (!active) return;
      initStore();
      setUser(getCurrentUser());
    };
    Promise.resolve().then(syncUser);

    const handleScroll = () => {
      setIsScrolled(window.scrollY > 15);
    };
    window.addEventListener("scroll", handleScroll);
    window.addEventListener("storage", syncUser);
    return () => {
      active = false;
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("storage", syncUser);
    };
  }, []);

  const navLinks = [
    { key: "courses", name: t("nav.courses"), href: "/courses" },
    { key: "ebooks", name: t("nav.ebooks"), href: "/ebooks" },
    { key: "about", name: t("nav.about"), href: "/about" },
    { key: "career", name: t("nav.career"), href: "/career" },
    { key: "donation", name: t("nav.donation"), href: "/donation" },
    { key: "contact", name: t("nav.contact"), href: "/contact" },
  ];

  const userRole = user?.role?.toLowerCase() || "student";

  const getDashboardLink = () => {
    if (userRole === "super_admin") return "/dashboard/super-admin";
    if (userRole === "admin") return "/dashboard/admin";
    if (userRole === "teacher") return "/dashboard/teacher";
    return "/dashboard/student";
  };

  const handleLogout = () => {
    logoutUser();
    setUser(null);
    setIsOpen(false);
    router.push("/login");
  };

  return (
    <nav
      className={`sticky top-0 z-50 w-full bg-white/95 dark:bg-[#0B1730]/95 backdrop-blur-md border-b border-[#90CAF9]/50 dark:border-[#90CAF9]/20 transition-all duration-200 ${
        isScrolled ? "shadow-sm dark:shadow-black/40 py-2" : "py-3"
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between gap-3">
          {/* Logo & Institute Title */}
          <Link href="/" className="flex items-center gap-3 group shrink-0">
            <div className="w-10 h-10 rounded-full bg-[#E3F2FD] dark:bg-[#132544] border border-[#90CAF9] dark:border-[#90CAF9]/30 flex items-center justify-center text-[#2196F3] dark:text-[#64B5F6] group-hover:bg-[#0D47A1] group-hover:text-white transition-all shadow-xs">
              <BookOpen className="w-5 h-5" />
            </div>
            <div className="flex flex-col">
              <span className="font-extrabold text-sm sm:text-base text-[#0D47A1] dark:text-[#90CAF9] tracking-tight leading-tight">
                {t("brand.short")}
              </span>
              <span className="text-[10px] font-semibold text-[#2196F3] dark:text-sky-400 tracking-wide hidden sm:block">
                {t("brand.mode")} • {t("brand.serviceArea")}
              </span>
            </div>
          </Link>

          {/* Desktop Navigation Links */}
          <div className="hidden lg:flex items-center gap-5 xl:gap-6">
            {navLinks.map((link) => {
              const isActive = pathname === link.href;
              return (
                <Link
                  key={link.key}
                  href={link.href}
                  className={`text-xs sm:text-sm font-bold transition-colors duration-150 relative py-1 whitespace-nowrap ${
                    isActive
                      ? "text-[#2196F3] dark:text-sky-400"
                      : "text-[#0D47A1] dark:text-slate-200 hover:text-[#2196F3] dark:hover:text-sky-300"
                  }`}
                >
                  {link.name}
                  {isActive && (
                    <span className="absolute bottom-0 inset-x-0 h-0.5 bg-[#2196F3] dark:bg-sky-400 rounded-full" />
                  )}
                </Link>
              );
            })}
          </div>

          {/* Right Controls (Desktop) */}
          <div className="hidden lg:flex items-center gap-2.5 shrink-0">
            <ThemeLangControls compact />

            {/* Auth Button */}
            {user ? (
              <div className="flex items-center gap-2">
                <Link href={getDashboardLink()} className="btn-primary py-2 px-3.5">
                  {user?.image ? (
                    <img
                      src={user.image}
                      alt={user.name || "User"}
                      className="w-4 h-4 rounded-full object-cover border border-white/60 shrink-0"
                    />
                  ) : (
                    <LayoutDashboard className="w-3.5 h-3.5" />
                  )}
                  <span>{t("nav.dashboard")}</span>
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  title={t("nav.logout")}
                  aria-label={t("nav.logout")}
                  className="p-2 border border-[#90CAF9] dark:border-[#90CAF9]/30 text-slate-500 dark:text-slate-300 hover:text-red-600 dark:hover:text-rose-400 hover:border-red-300 rounded-lg transition cursor-pointer"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Link href="/login" className="btn-primary py-2 px-3.5">
                  <LogIn className="w-3.5 h-3.5" />
                  <span>{t("nav.login")}</span>
                </Link>
                <Link href="/register" className="btn-outline py-2 px-3.5">
                  {t("nav.register")}
                </Link>
              </div>
            )}
          </div>

          {/* Mobile / Tablet Controls */}
          <div className="flex items-center gap-2 lg:hidden">
            <ThemeLangControls compact className="hidden sm:inline-flex" />

            {user ? (
              <Link
                href={getDashboardLink()}
                className="bg-[#0D47A1] dark:bg-[#1976D2] text-white text-xs font-bold px-3 py-1.5 rounded-lg flex items-center gap-1.5"
              >
                {user?.image && (
                  <img
                    src={user.image}
                    alt={user.name || "User"}
                    className="w-4 h-4 rounded-full object-cover border border-white/60 shrink-0"
                  />
                )}
                <span>{t("nav.dashboard")}</span>
              </Link>
            ) : (
              <Link
                href="/login"
                className="bg-[#0D47A1] dark:bg-[#1976D2] text-white text-xs font-bold px-3 py-1.5 rounded-lg"
              >
                {t("nav.login")}
              </Link>
            )}

            <button
              type="button"
              onClick={() => setIsOpen(!isOpen)}
              className="p-2 text-[#0D47A1] dark:text-[#90CAF9] hover:text-[#2196F3] focus:outline-hidden cursor-pointer"
              aria-label={t("nav.menu")}
            >
              {isOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>

        {/* Mobile Dropdown Menu */}
        {isOpen && (
          <div className="lg:hidden border-t border-[#90CAF9]/50 dark:border-[#90CAF9]/20 mt-3 pt-3 pb-4 space-y-2">
            {navLinks.map((link) => (
              <Link
                key={link.key}
                href={link.href}
                onClick={() => setIsOpen(false)}
                className={`block px-3 py-2 rounded-lg text-sm font-bold transition ${
                  pathname === link.href
                    ? "bg-[#E3F2FD] dark:bg-[#132544] text-[#2196F3] dark:text-sky-300"
                    : "text-[#0D47A1] dark:text-slate-200 hover:bg-[#E3F2FD]/50 dark:hover:bg-[#132544]/70"
                }`}
              >
                {link.name}
              </Link>
            ))}

            <div className="pt-3 border-t border-[#90CAF9]/50 dark:border-[#90CAF9]/20 flex flex-wrap items-center justify-between gap-3 px-2">
              <ThemeLangControls compact />

              {user ? (
                <button
                  type="button"
                  onClick={handleLogout}
                  className="text-xs font-bold text-red-600 dark:text-rose-400 flex items-center gap-1 cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>{t("nav.logout")}</span>
                </button>
              ) : (
                <Link
                  href="/register"
                  onClick={() => setIsOpen(false)}
                  className="btn-outline py-1.5 px-3 text-xs"
                >
                  {t("nav.register")}
                </Link>
              )}
            </div>
          </div>
        )}
      </div>
    </nav>
  );
}
