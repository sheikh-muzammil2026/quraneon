"use client";

import Link from "next/link";
import { BookOpen, Globe2, Mail, Phone } from "lucide-react";
import { FaFacebookF, FaYoutube, FaWhatsapp, FaTiktok } from "react-icons/fa";
import { siteConfig } from "@/config/siteConfig";
import { useLanguage } from "@/context/LanguageContext";

export default function Footer({ initialCourses = [] }) {
  const { lang, t, formatNumber } = useLanguage();
  const currentYear = formatNumber(new Date().getFullYear());
  const liveCourses = Array.isArray(initialCourses) ? initialCourses.slice(0, 4) : [];

  const socialItems = [
    {
      name: "Facebook",
      Icon: FaFacebookF,
      href: siteConfig.contact.socialLinks?.facebook,
    },
    {
      name: "YouTube",
      Icon: FaYoutube,
      href: siteConfig.contact.socialLinks?.youtube,
    },
    {
      name: "WhatsApp",
      Icon: FaWhatsapp,
      href: siteConfig.contact.socialLinks?.whatsapp,
    },
    {
      name: "TikTok",
      Icon: FaTiktok,
      href: siteConfig.contact.socialLinks?.tiktok,
    },
  ].filter((item) => Boolean(item.href && item.href !== "#"));

  return (
    <footer className="bg-[#0D47A1] dark:bg-[#061024] text-white pt-14 border-t-4 border-[#2196F3] dark:border-[#1E3A6D]">
      {/* 4-Column Grid Container */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          {/* Column 1: Brand Info & Institutional Presence */}
          <div className="space-y-4">
            <Link href="/" className="inline-block">
              <div className="bg-white dark:bg-[#0F1F3D] dark:border dark:border-[#244785] rounded-xl px-4 py-2.5 inline-flex items-center gap-2.5 shadow-sm hover:shadow-md transition">
                <div className="w-8 h-8 rounded-full bg-[#E3F2FD] dark:bg-[#162C54] flex items-center justify-center text-[#2196F3] dark:text-[#64B5F6]">
                  <BookOpen className="w-4 h-4" />
                </div>
                <div className="flex flex-col">
                  <span className="font-extrabold text-xs sm:text-sm text-[#0D47A1] dark:text-white leading-none">
                    {t("brand.short")}
                  </span>
                  <span className="text-[10px] text-slate-600 dark:text-slate-300 font-semibold mt-0.5">
                    {t("brand.tagline")}
                  </span>
                </div>
              </div>
            </Link>

            <p className="text-xs text-[#E3F2FD]/90 leading-relaxed">
              {t("brand.pledge")}
            </p>

            {/* Institutional Presence Badge (100% Online Worldwide) */}
            <div className="bg-white/10 dark:bg-[#0F1F3D]/80 rounded-xl p-3 border border-white/15 dark:border-[#1E3A6D] space-y-1 text-xs">
              <div className="flex items-center gap-1.5 font-bold text-white">
                <Globe2 className="w-4 h-4 text-[#90CAF9]" />
                <span>{t("footer.presenceTitle")}</span>
              </div>
              <p className="text-[11px] text-[#E3F2FD]/80">
                {t("footer.modeLabel")}: {t("brand.mode")} •{" "}
                {t("footer.serviceAreaLabel")}: {t("brand.serviceArea")}
              </p>
            </div>
          </div>

          {/* Column 2: Courses & Departments */}
          <div>
            <h3 className="text-base font-bold text-white mb-2">
              {t("footer.programs")}
            </h3>
            <div className="w-8 h-0.5 bg-[#90CAF9] mb-4 rounded-full" />
            <ul className="space-y-2.5 text-xs sm:text-sm text-[#E3F2FD]">
              <li>
                <Link
                  href="/courses"
                  className="hover:text-white hover:underline transition duration-150 block truncate"
                >
                  • {t("nav.courses")}
                </Link>
              </li>
              {liveCourses.map((course) => {
                const courseTitle =
                  lang === "bn"
                    ? course.titleBn || course.titleEn || course.title
                    : course.titleEn || course.titleBn || course.title;
                const courseHref = `/courses/${encodeURIComponent(
                  course.slug || course._id || course.id
                )}`;
                return (
                  <li key={course._id || course.id || course.slug}>
                    <Link
                      href={courseHref}
                      className="hover:text-white hover:underline transition duration-150 block truncate"
                      title={courseTitle}
                    >
                      • {courseTitle}
                    </Link>
                  </li>
                );
              })}
              <li>
                <Link
                  href="/ebooks"
                  className="hover:text-white hover:underline transition duration-150"
                >
                  • {t("footer.ebooksLibrary")}
                </Link>
              </li>
              <li>
                <Link
                  href="/donation"
                  className="hover:text-white hover:underline transition duration-150"
                >
                  • {t("footer.sadaqahLink")}
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 3: Support & Institutional Policies */}
          <div>
            <h3 className="text-base font-bold text-white mb-2">
              {t("footer.supportPolicies")}
            </h3>
            <div className="w-8 h-0.5 bg-[#90CAF9] mb-4 rounded-full" />
            <ul className="space-y-2 text-xs sm:text-sm text-[#E3F2FD]">
              <li>
                <Link
                  href="/about"
                  className="hover:text-white hover:underline transition duration-150"
                >
                  {t("footer.aboutPhilosophy")}
                </Link>
              </li>
              <li>
                <Link
                  href="/policies#admission"
                  className="hover:text-white hover:underline transition duration-150"
                >
                  {t("footer.admissionRules")}
                </Link>
              </li>
              <li>
                <Link
                  href="/policies#conduct"
                  className="hover:text-white hover:underline transition duration-150"
                >
                  {t("footer.studentConduct")}
                </Link>
              </li>
              <li>
                <Link
                  href="/career"
                  className="hover:text-white hover:underline transition duration-150"
                >
                  {t("footer.teacherCareer")}
                </Link>
              </li>
              <li>
                <Link
                  href="/faq"
                  className="hover:text-white hover:underline transition duration-150"
                >
                  {t("footer.helpCenterFaq")}
                </Link>
              </li>
              <li>
                <Link
                  href="/contact"
                  className="hover:text-white hover:underline transition duration-150"
                >
                  {t("nav.contact")}
                </Link>
              </li>
              <li>
                <Link
                  href="/terms"
                  className="hover:text-white hover:underline transition duration-150"
                >
                  {t("footer.termsAndRefund")}
                </Link>
              </li>
              <li>
                <Link
                  href="/privacy"
                  className="hover:text-white hover:underline transition duration-150"
                >
                  {t("footer.privacyProtection")}
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 4: Official Contact */}
          <div>
            <h3 className="text-base font-bold text-white mb-2">
              {t("footer.contactTitle")}
            </h3>
            <div className="w-8 h-0.5 bg-[#90CAF9] mb-4 rounded-full" />
            <ul className="space-y-3 text-xs sm:text-sm text-[#E3F2FD]">
              <li className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-[#90CAF9] shrink-0" />
                <a
                  href={`mailto:${siteConfig.contact.email}`}
                  className="hover:text-white transition break-all"
                  dir="ltr"
                >
                  {siteConfig.contact.email}
                </a>
              </li>
              <li className="flex items-center gap-2">
                <Phone className="w-4 h-4 text-[#90CAF9] shrink-0" />
                <a
                  href={`tel:${siteConfig.contact.phone.replace(/\s+/g, "")}`}
                  className="hover:text-white transition"
                  dir="ltr"
                >
                  {siteConfig.contact.phone}
                </a>
              </li>
              <li className="flex items-start gap-2">
                <Globe2 className="w-4 h-4 text-[#90CAF9] shrink-0 mt-0.5" />
                <span className="leading-relaxed">
                  {t("footer.onlinePresence")}
                </span>
              </li>
            </ul>

            {/* Social Icons */}
            <div className="flex items-center gap-2.5 mt-5">
              {socialItems.map(({ name, Icon, href }) => (
                <a
                  key={name}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={name}
                  className="w-8 h-8 rounded-full border border-[#90CAF9]/60 hover:border-white hover:bg-[#2196F3] text-white flex items-center justify-center transition duration-150"
                  title={name}
                >
                  <Icon className="w-3.5 h-3.5" />
                </a>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Copyright Bar */}
      <div className="bg-[#09357A] dark:bg-[#040B1A] py-4 text-center text-xs text-[#E3F2FD]/80 border-t border-white/10">
        <p>{t("footer.rights", { year: currentYear })}</p>
      </div>
    </footer>
  );
}
