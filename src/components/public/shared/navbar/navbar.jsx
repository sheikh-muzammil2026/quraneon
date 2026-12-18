"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Menu,
  X,
  LogIn,
  LayoutDashboard,
  LogOut,
  ChevronDown,
  ChevronRight,
  Globe,
  Check,
  Sun,
  Moon,
} from "lucide-react";
import { getCurrentUser, logoutUser, initStore } from "@/lib/store";
import { useLanguage } from "@/context/LanguageContext";
import { useTheme } from "@/context/ThemeContext";
import LinkPendingIndicator from "@/components/shared/LinkPendingIndicator";
import ThemeLangControls from "@/components/shared/ThemeLangControls";
import Image from "next/image";

const LANGUAGES = [
  { code: "en", label: "English", native: "English", short: "EN" },
  { code: "bn", label: "Bengali", native: "বাংলা", short: "বাং" },
  { code: "ar", label: "Arabic", native: "العربية", short: "عربي" },
];

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { lang, setLang, changeLanguage, t } = useLanguage();
  const { theme, toggleTheme } = useTheme();

  const [isOpen, setIsOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [user, setUser] = useState(null);
  const [openDropdownKey, setOpenDropdownKey] = useState(null);
  const [isLangOpen, setIsLangOpen] = useState(false);
  const [mobileExpandedKey, setMobileExpandedKey] = useState(null);

  const navRef = useRef(null);
  const langRef = useRef(null);
  const closeTimeoutRef = useRef(null);

  const currentLangObj =
    LANGUAGES.find((item) => item.code === lang) || LANGUAGES[0];

  const handleSelectLanguage = (code) => {
    if (typeof setLang === "function") {
      setLang(code);
    } else if (typeof changeLanguage === "function") {
      changeLanguage(code);
    }
    setIsLangOpen(false);
  };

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
    const handleClickOutside = (e) => {
      if (navRef.current && !navRef.current.contains(e.target)) {
        setOpenDropdownKey(null);
      }
      if (langRef.current && !langRef.current.contains(e.target)) {
        setIsLangOpen(false);
      }
    };
    const handleKeyDown = (e) => {
      if (e.key === "Escape") {
        setOpenDropdownKey(null);
        setIsLangOpen(false);
        setIsOpen(false);
      }
    };

    window.addEventListener("scroll", handleScroll);
    window.addEventListener("storage", syncUser);
    document.addEventListener("pointerdown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      active = false;
      if (closeTimeoutRef.current) clearTimeout(closeTimeoutRef.current);
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("storage", syncUser);
      document.removeEventListener("pointerdown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);


  // 4-Link Navbar 
  const navLinks = [
    {
      key: "academics",
      name: t("nav.academics"),
      href: "/courses",
      activePaths: ["/courses", "/career"],
      sections: [
        { label: t("navDropdown.coursesAll"), href: "/courses#all-courses" },
        { label: t("navDropdown.coursesQuranHifz"), href: "/courses?dept=quran-hifz#all-courses" },
        { label: t("navDropdown.coursesArabic"), href: "/courses?dept=arabic#all-courses" },
        { label: t("navDropdown.coursesFiqhAqeedah"), href: "/courses?dept=fiqh-aqeedah#all-courses" },
        { label: t("navDropdown.coursesIslamicStudies"), href: "/courses?dept=islamic-studies#all-courses" },
        { label: t("navDropdown.coursesMethodology"), href: "/courses#teaching-methodology" },
        { label: t("navDropdown.coursesAdmissionPolicy"), href: "/policies#admission" },
        { label: t("navDropdown.academicsTeacherApplication"), href: "/career" },
      ],
    },
    {
      key: "about",
      name: t("nav.about"),
      href: "/about",
      sections: [
        { label: t("navDropdown.aboutIntro"), href: "/about#introduction" },
        { label: t("navDropdown.aboutLeadership"), href: "/about#leadership" },
        { label: t("navDropdown.aboutVisionMission"), href: "/about#vision-mission" },
        { label: t("navDropdown.aboutCoreValues"), href: "/about#core-values" },
        { label: t("navDropdown.aboutRoadmap"), href: "/about#roadmap" },
      ],
    },
    {
      key: "donation",
      name: t("nav.donation"),
      href: "/donation",
      sections: [
        { label: t("navDropdown.donationFunds"), href: "/donation#sadaqah-funds" },
        { label: t("navDropdown.donationAccounts"), href: "/donation#payment-accounts" },
        { label: t("navDropdown.donationFaq"), href: "/donation#donation-faq" },
      ],
    },
    {
      key: "contact",
      name: t("nav.contact"),
      href: "/contact",
      sections: [
        { label: t("navDropdown.contactChannels"), href: "/contact#contact-channels" },
        { label: t("navDropdown.contactForm"), href: "/contact#contact-form" },
        { label: t("navDropdown.contactFaq"), href: "/faq" },
      ],
    },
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
    setOpenDropdownKey(null);
    router.push("/login");
  };

  const handleMouseEnter = (key) => {
    if (closeTimeoutRef.current) {
      clearTimeout(closeTimeoutRef.current);
      closeTimeoutRef.current = null;
    }
    setOpenDropdownKey(key);
  };

  const handleMouseLeave = () => {
    if (closeTimeoutRef.current) clearTimeout(closeTimeoutRef.current);
    closeTimeoutRef.current = setTimeout(() => {
      setOpenDropdownKey(null);
    }, 150);
  };

  const handleSectionNavigate = () => {
    setOpenDropdownKey(null);
    setIsLangOpen(false);
    setIsOpen(false);
    setMobileExpandedKey(null);
  };

  return (
    <nav
      ref={navRef}
      className={`sticky top-0 z-50 w-full bg-white/95 dark:bg-[#0B1730]/95 backdrop-blur-md border-b border-[#90CAF9]/50 dark:border-[#90CAF9]/20 transition-all duration-200 ${isScrolled ? "shadow-sm dark:shadow-black/40 py-2" : "py-3"
        }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between gap-4">
          {/* Logo & Brand Name */}
          <Link href="/" className="flex items-center gap-3 group shrink-0">
            <div className="relative w-11 h-11 sm:w-12 sm:h-12 rounded-full overflow-hidden bg-white border-2 border-[#90CAF9] dark:border-[#2196F3]/60 group-hover:border-[#2196F3] dark:group-hover:border-[#90CAF9] group-hover:scale-105 transition-all duration-200 shadow-[0_2px_10px_rgba(13,71,161,0.12)] shrink-0">
              <Image
                src="/logo.png"
                alt={t("brand.short")}
                width={160}
                height={160}
                quality={100}
                unoptimized
                priority
                className="w-full h-full object-cover object-top scale-[1.15]"
              />
            </div>
            <span className="font-extrabold text-lg sm:text-xl text-[#0D47A1] dark:text-[#90CAF9] group-hover:text-[#2196F3] dark:group-hover:text-white tracking-tight transition-colors">
              {t("brand.short")}
            </span>
          </Link>

          {/* Desktop Navigation Links with Accessible Section Dropdowns */}
          <div className="hidden lg:flex items-center gap-5 xl:gap-6">
            {navLinks.map((link) => {
              const isActive =
                pathname === link.href ||
                (link.href !== "/" && pathname?.startsWith(`${link.href}/`)) ||
                (Array.isArray(link.activePaths) &&
                  link.activePaths.some(
                    (p) => pathname === p || pathname?.startsWith(`${p}/`)
                  ));
              const isDropdownOpen = openDropdownKey === link.key;
              const hasSections = Array.isArray(link.sections) && link.sections.length > 0;

              return (
                <div
                  key={link.key}
                  className="relative"
                  onMouseEnter={() => hasSections && handleMouseEnter(link.key)}
                  onMouseLeave={() => hasSections && handleMouseLeave()}
                >
                  <div className="inline-flex items-center">
                    <Link
                      href={link.href}
                      onClick={handleSectionNavigate}
                      className={`inline-flex items-center text-xs sm:text-sm font-bold transition-colors duration-150 relative py-1 whitespace-nowrap ${isActive
                        ? "text-[#2196F3] dark:text-sky-400"
                        : "text-[#0D47A1] dark:text-slate-200 hover:text-[#2196F3] dark:hover:text-sky-300"
                        }`}
                    >
                      <span>{link.name}</span>
                      <LinkPendingIndicator className="w-3 h-3" />
                      {isActive && (
                        <span className="absolute bottom-0 inset-x-0 h-0.5 bg-[#2196F3] dark:bg-sky-400 rounded-full" />
                      )}
                    </Link>

                    {hasSections && (
                      <button
                        type="button"
                        onClick={() =>
                          setOpenDropdownKey((prev) =>
                            prev === link.key ? null : link.key
                          )
                        }
                        aria-label={`${link.name} sections`}
                        aria-expanded={isDropdownOpen}
                        aria-haspopup="menu"
                        className={`p-1 rounded-md transition-colors cursor-pointer ${isActive || isDropdownOpen
                          ? "text-[#2196F3] dark:text-sky-400"
                          : "text-[#0D47A1]/75 dark:text-slate-300 hover:text-[#2196F3] dark:hover:text-sky-300"
                          }`}
                      >
                        <ChevronDown
                          className={`w-3.5 h-3.5 transition-transform duration-200 ${isDropdownOpen ? "rotate-180" : ""
                            }`}
                        />
                      </button>
                    )}
                  </div>

                  {/* Dropdown Panel */}
                  {hasSections && isDropdownOpen && (
                    <div
                      role="menu"
                      className="absolute start-0 top-full pt-2 w-60 z-50"
                    >
                      <div className="rounded-2xl bg-white dark:bg-[#0F1F3D] border border-[#90CAF9]/70 dark:border-[#244785] shadow-[0_18px_40px_-12px_rgba(13,71,161,0.22)] dark:shadow-black/50 p-2 space-y-0.5">
                        {link.sections.map((sec) => (
                          <Link
                            key={`${link.key}-${sec.href}`}
                            href={sec.href}
                            role="menuitem"
                            onClick={handleSectionNavigate}
                            className="group flex items-center justify-between gap-2 px-3 py-2 rounded-xl text-xs font-bold text-[#0D47A1] dark:text-slate-200 hover:bg-[#E3F2FD] dark:hover:bg-[#162C54] hover:text-[#2196F3] dark:hover:text-sky-300 transition-colors"
                          >
                            <span>{sec.label}</span>
                            <ChevronRight className="w-3.5 h-3.5 opacity-0 -translate-x-1 rtl:rotate-180 rtl:translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 transition-all text-[#2196F3] dark:text-sky-400 shrink-0" />
                          </Link>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Right Controls (Desktop) */}
          <div className="hidden lg:flex items-center gap-2.5 shrink-0">
            {/* Language Dropdown */}
            <div ref={langRef} className="relative">
              <button
                type="button"
                onClick={() => setIsLangOpen((prev) => !prev)}
                aria-expanded={isLangOpen}
                aria-haspopup="listbox"
                aria-label="Select Language"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#E3F2FD]/70 dark:bg-[#132544] border border-[#90CAF9]/80 dark:border-[#244785] text-xs font-bold text-[#0D47A1] dark:text-[#90CAF9] hover:border-[#2196F3] hover:bg-[#E3F2FD] dark:hover:bg-[#162C54] transition-colors cursor-pointer"
              >
                <Globe className="w-3.5 h-3.5 text-[#2196F3] dark:text-[#64B5F6]" />
                <span>{currentLangObj.native}</span>
                <ChevronDown
                  className={`w-3.5 h-3.5 transition-transform duration-200 ${isLangOpen ? "rotate-180" : ""
                    }`}
                />
              </button>

              {isLangOpen && (
                <div
                  role="listbox"
                  className="absolute end-0 top-full mt-2 w-40 rounded-2xl bg-white dark:bg-[#0F1F3D] border border-[#90CAF9]/70 dark:border-[#244785] shadow-[0_18px_40px_-12px_rgba(13,71,161,0.22)] dark:shadow-black/50 p-1.5 space-y-0.5 z-50"
                >
                  {LANGUAGES.map((item) => {
                    const isSelected = item.code === lang;
                    return (
                      <button
                        key={item.code}
                        type="button"
                        role="option"
                        aria-selected={isSelected}
                        onClick={() => handleSelectLanguage(item.code)}
                        className={`w-full flex items-center justify-between gap-2 px-3 py-2 rounded-xl text-xs font-bold transition-colors cursor-pointer ${isSelected
                          ? "bg-[#E3F2FD] dark:bg-[#162C54] text-[#0D47A1] dark:text-white"
                          : "text-slate-700 dark:text-slate-300 hover:bg-[#E3F2FD]/60 dark:hover:bg-[#162C54]/70 hover:text-[#0D47A1] dark:hover:text-white"
                          }`}
                      >
                        <span>{item.native}</span>
                        {isSelected && (
                          <Check className="w-3.5 h-3.5 text-[#2196F3] dark:text-[#64B5F6] shrink-0" />
                        )}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Theme Toggle Button */}
            <button
              type="button"
              onClick={toggleTheme}
              aria-label="Toggle theme"
              className="p-2 rounded-xl bg-[#E3F2FD]/70 dark:bg-[#132544] border border-[#90CAF9]/80 dark:border-[#244785] text-[#0D47A1] dark:text-[#90CAF9] hover:border-[#2196F3] transition-colors cursor-pointer"
            >
              {theme === "dark" ? (
                <Sun className="w-4 h-4 text-amber-400" />
              ) : (
                <Moon className="w-4 h-4" />
              )}
            </button>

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
              </div>
            )}
          </div>

          {/* Mobile-Only (< md) Controls: Language Switcher + Light/Dark Toggle ONLY */}
          <div className="flex items-center md:hidden shrink-0">
            <ThemeLangControls compact showGlobeIcon={false} />
          </div>

          {/* Tablet Controls (md to < lg — Desktop & Tablet unchanged) */}
          <div className="hidden md:flex items-center gap-2 lg:hidden">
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

        {/* Tablet Dropdown Menu (md to < lg; mobile < md uses BottomNavbar) */}
        {isOpen && (
          <div className="hidden md:block lg:hidden border-t border-[#90CAF9]/50 dark:border-[#90CAF9]/20 mt-3 pt-3 pb-4 space-y-1.5 max-h-[75vh] overflow-y-auto">
            {navLinks.map((link) => {
              const isExpanded = mobileExpandedKey === link.key;
              const hasSections = Array.isArray(link.sections) && link.sections.length > 0;
              const isActive =
                pathname === link.href ||
                (link.href !== "/" && pathname?.startsWith(`${link.href}/`)) ||
                (Array.isArray(link.activePaths) &&
                  link.activePaths.some(
                    (p) => pathname === p || pathname?.startsWith(`${p}/`)
                  ));

              return (
                <div key={link.key} className="space-y-1">
                  <div className="flex items-center justify-between gap-1">
                    <Link
                      href={link.href}
                      onClick={handleSectionNavigate}
                      className={`flex-1 flex items-center justify-between gap-2 px-3 py-2 rounded-lg text-sm font-bold transition ${isActive
                        ? "bg-[#E3F2FD] dark:bg-[#132544] text-[#2196F3] dark:text-sky-300"
                        : "text-[#0D47A1] dark:text-slate-200 hover:bg-[#E3F2FD]/50 dark:hover:bg-[#132544]/70"
                        }`}
                    >
                      <span>{link.name}</span>
                      <LinkPendingIndicator />
                    </Link>

                    {hasSections && (
                      <button
                        type="button"
                        onClick={() =>
                          setMobileExpandedKey((prev) =>
                            prev === link.key ? null : link.key
                          )
                        }
                        aria-expanded={isExpanded}
                        aria-label={`${link.name} sections`}
                        className="p-2 rounded-lg text-[#0D47A1] dark:text-[#90CAF9] hover:bg-[#E3F2FD]/60 dark:hover:bg-[#132544] transition cursor-pointer"
                      >
                        <ChevronDown
                          className={`w-4 h-4 transition-transform duration-200 ${isExpanded ? "rotate-180" : ""
                            }`}
                        />
                      </button>
                    )}
                  </div>

                  {hasSections && isExpanded && (
                    <div className="ps-4 pe-2 pb-1.5 space-y-1 border-s-2 border-[#90CAF9]/50 dark:border-[#244785] ms-3">
                      {link.sections.map((sec) => (
                        <Link
                          key={`mob-${link.key}-${sec.href}`}
                          href={sec.href}
                          onClick={handleSectionNavigate}
                          className="block px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-[#E3F2FD]/60 dark:hover:bg-[#162C54] hover:text-[#0D47A1] dark:hover:text-sky-300 transition"
                        >
                          {sec.label}
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}

            {/* Mobile Language Dropdown + Theme + Auth */}
            <div className="pt-3 border-t border-[#90CAF9]/50 dark:border-[#90CAF9]/20 flex flex-wrap items-center justify-between gap-3 px-2">
              <div className="flex items-center gap-2">
                <select
                  value={lang}
                  onChange={(e) => handleSelectLanguage(e.target.value)}
                  aria-label="Select Language"
                  className="px-3 py-1.5 rounded-xl bg-[#E3F2FD]/80 dark:bg-[#132544] border border-[#90CAF9]/80 dark:border-[#244785] text-xs font-bold text-[#0D47A1] dark:text-[#90CAF9] focus:outline-hidden cursor-pointer"
                >
                  {LANGUAGES.map((item) => (
                    <option key={item.code} value={item.code}>
                      {item.native}
                    </option>
                  ))}
                </select>

                <button
                  type="button"
                  onClick={toggleTheme}
                  aria-label="Toggle theme"
                  className="p-2 rounded-xl bg-[#E3F2FD]/80 dark:bg-[#132544] border border-[#90CAF9]/80 dark:border-[#244785] text-[#0D47A1] dark:text-[#90CAF9] cursor-pointer"
                >
                  {theme === "dark" ? (
                    <Sun className="w-4 h-4 text-amber-400" />
                  ) : (
                    <Moon className="w-4 h-4" />
                  )}
                </button>
              </div>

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
                  href="/login"
                  onClick={handleSectionNavigate}
                  className="btn-primary py-1.5 px-3 text-xs"
                >
                  <LogIn className="w-3.5 h-3.5" />
                  <span>{t("nav.login")}</span>
                </Link>
              )}
            </div>
          </div>
        )}
      </div>
    </nav>
  );
}