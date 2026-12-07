"use client";
/* eslint-disable @next/next/no-img-element */

import { useMemo } from "react";
import Link from "next/link";
import {
  GraduationCap,
  Award,
  ChevronRight,
  Briefcase,
  Users,
  Sparkles,
  BookOpen,
  ShieldCheck,
  ArrowUpRight,
} from "lucide-react";
import { siteConfig } from "@/config/siteConfig";
import { useLanguage } from "@/context/LanguageContext";

export default function FacultySection({ initialFaculty = [] }) {
  const { t } = useLanguage();

  const facultyList = useMemo(() => {
    if (Array.isArray(initialFaculty) && initialFaculty.length > 0) {
      return initialFaculty.map((teacher, idx) => {
        const fallback =
          siteConfig.faculty?.[idx % (siteConfig.faculty?.length || 1)] || {};
        return {
          id: teacher.id || teacher._id || `teacher-${idx}`,
          name: teacher.name || fallback.name || t("home.facultyDefaultName"),
          nameEn: teacher.nameEn || fallback.nameEn,
          designation:
            teacher.designation ||
            fallback.designation ||
            t("home.facultyDefaultDesignation"),
          department:
            teacher.department ||
            fallback.department ||
            t("home.facultyDefaultDept"),
          qualification:
            teacher.qualification ||
            fallback.qualification ||
            t("home.facultyDefaultQual"),
          experience:
            teacher.experience ||
            fallback.experience ||
            t("home.facultyDefaultExp"),
          specialty:
            teacher.specialty ||
            fallback.specialty ||
            t("home.facultyDefaultSpec"),
          gender: teacher.gender || fallback.gender || "male",
          image: teacher.image || teacher.avatar || fallback.image,
        };
      });
    }
    return siteConfig.faculty || [];
  }, [initialFaculty, t]);

  const loopTrack = useMemo(() => {
    if (!facultyList || facultyList.length === 0) return [];
    let base = [...facultyList];
    while (base.length < 6) {
      base = [...base, ...facultyList];
    }
    return [...base, ...base];
  }, [facultyList]);

  const animationDuration = useMemo(() => {
    const count = Math.max(loopTrack.length / 2, 4);
    return `${count * 5.5}s`;
  }, [loopTrack.length]);

  return (
    <section className="relative overflow-hidden py-16 sm:py-20 bg-gradient-to-b from-white via-[#F4F9FF] to-white dark:from-[#081226] dark:via-[#0B1730] dark:to-[#081226] border-t border-[#90CAF9]/40 dark:border-[#1E3A6D] font-bornomala transition-colors duration-200">
      <style jsx>{`
        @keyframes facultyMarqueeRTL {
          0% {
            transform: translate3d(0%, 0, 0);
          }
          100% {
            transform: translate3d(-50%, 0, 0);
          }
        }
        .animate-faculty-marquee {
          display: flex;
          width: max-content;
          animation: facultyMarqueeRTL var(--marquee-duration, 32s) linear infinite;
          will-change: transform;
        }
        .faculty-marquee-wrapper:hover .animate-faculty-marquee {
          animation-play-state: paused;
        }
      `}</style>

      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-12 left-1/2 -translate-x-1/2 h-72 w-[620px] rounded-full bg-[#2196F3]/8 blur-3xl"
      />

      {/* Top Editorial Header */}
      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-8 border-b border-[#90CAF9]/50 dark:border-[#1E3A6D]">
          <div className="space-y-2.5 max-w-2xl">
            <div className="inline-flex items-center gap-2 text-xs font-bold text-[#0D47A1] dark:text-[#90CAF9] bg-[#E3F2FD] dark:bg-[#162C54] px-3.5 py-1 rounded-full border border-[#90CAF9]/70 dark:border-[#244785] shadow-2xs">
              <GraduationCap className="w-3.5 h-3.5 text-[#2196F3] dark:text-[#64B5F6]" />
              <span>{t("home.facultyBadge")}</span>
            </div>

            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-[#0D47A1] dark:text-white tracking-tight leading-tight">
              {t("home.facultyHeadingStart")}{" "}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#0D47A1] to-[#2196F3] dark:from-[#64B5F6] dark:to-[#90CAF9]">
                {t("home.facultyHeadingHighlight")}
              </span>
            </h2>

            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              {t("home.facultySubtitle")}
            </p>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <Link
              href="/career"
              className="group inline-flex items-center gap-2 px-4 py-2.5 text-xs sm:text-sm font-bold text-[#0D47A1] dark:text-[#90CAF9] bg-white dark:bg-[#0F1F3D] hover:bg-[#E3F2FD] dark:hover:bg-[#162C54] border border-[#90CAF9] dark:border-[#244785] rounded-xl transition-all duration-200 shadow-2xs"
            >
              <Briefcase className="w-4 h-4 text-[#2196F3] dark:text-[#64B5F6]" />
              <span>{t("home.becomeTeacher")}</span>
              <ArrowUpRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-[#0D47A1] dark:group-hover:text-white transition-colors" />
            </Link>
          </div>
        </div>
      </div>

      {/* INFINITE MARQUEE TRACK (dir="ltr" keeps horizontal marquee math stable in Arabic RTL too) */}
      <div
        dir="ltr"
        className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 my-10"
      >
        <div className="faculty-marquee-wrapper relative overflow-hidden py-3">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 left-0 z-10 w-10 sm:w-20 bg-gradient-to-r from-[#F8FBFF] via-[#F8FBFF]/80 dark:from-[#0B1730] dark:via-[#0B1730]/80 to-transparent"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 right-0 z-10 w-10 sm:w-20 bg-gradient-to-l from-[#F8FBFF] via-[#F8FBFF]/80 dark:from-[#0B1730] dark:via-[#0B1730]/80 to-transparent"
          />

          <div
            className="animate-faculty-marquee gap-6"
            style={{ "--marquee-duration": animationDuration }}
          >
            {loopTrack.map((faculty, idx) => (
              <article
                key={`${faculty.id}-${idx}`}
                className="w-[275px] sm:w-[300px] shrink-0 rounded-3xl bg-white dark:bg-[#0F1F3D] border border-[#90CAF9]/70 dark:border-[#1E3A6D] overflow-hidden shadow-[0_14px_32px_-14px_rgba(13,71,161,0.12)] dark:shadow-black/30 hover:border-[#2196F3] dark:hover:border-[#42A5F5] hover:shadow-[0_20px_40px_-14px_rgba(33,150,243,0.24)] transition-all duration-300 flex flex-col justify-between group hover:-translate-y-1.5"
              >
                <div>
                  <div className="h-14 bg-gradient-to-r from-[#0D47A1] via-[#1565C0] to-[#2196F3] relative overflow-hidden">
                    <div
                      aria-hidden="true"
                      className="absolute inset-0 opacity-20 bg-lattice"
                    />
                    <span className="absolute top-2.5 right-3 text-[10px] font-bold text-white/90 bg-white/15 backdrop-blur-xs px-2.5 py-0.5 rounded-full">
                      {faculty.experience}
                    </span>
                  </div>

                  <div className="px-5 pb-5 text-center -mt-11 relative">
                    <div className="relative w-22 h-22 mx-auto mb-3">
                      <img
                        src={faculty.image}
                        alt={faculty.name}
                        className="w-22 h-22 rounded-2xl object-cover bg-[#E3F2FD] dark:bg-[#162C54] ring-4 ring-white dark:ring-[#0F1F3D] border-2 border-[#2196F3] shadow-md group-hover:scale-105 transition duration-300"
                      />
                      {faculty.gender === "female" ? (
                        <span
                          className="absolute -bottom-1.5 -right-1.5 bg-pink-600 text-white p-1.5 rounded-xl shadow-sm ring-2 ring-white dark:ring-[#0F1F3D]"
                          title={t("home.femaleTeacherTitle")}
                        >
                          <ShieldCheck className="w-3.5 h-3.5" />
                        </span>
                      ) : (
                        <span
                          className="absolute -bottom-1.5 -right-1.5 bg-[#0D47A1] text-white p-1.5 rounded-xl shadow-sm ring-2 ring-white dark:ring-[#0F1F3D]"
                          title={t("home.maleTeacherTitle")}
                        >
                          <Award className="w-3.5 h-3.5" />
                        </span>
                      )}
                    </div>

                    <h3 className="text-base sm:text-[17px] font-extrabold text-[#0D47A1] dark:text-white group-hover:text-[#2196F3] dark:group-hover:text-[#64B5F6] transition-colors leading-snug line-clamp-1">
                      {faculty.name}
                    </h3>
                    {faculty.nameEn && (
                      <p className="text-[11px] text-slate-400 font-ubuntu-sans mt-0.5 line-clamp-1">
                        {faculty.nameEn}
                      </p>
                    )}

                    <div className="mt-2.5 space-y-1">
                      <span className="text-[10px] font-bold text-[#0D47A1] dark:text-[#90CAF9] bg-[#E3F2FD] dark:bg-[#162C54] border border-[#90CAF9]/70 dark:border-[#244785] px-3 py-0.5 rounded-full inline-block">
                        {faculty.designation}
                      </span>
                      <p className="text-[11px] font-semibold text-[#2196F3] dark:text-[#64B5F6]">
                        {faculty.department}
                      </p>
                    </div>

                    <div className="bg-[#F4F9FF] dark:bg-[#13264A] border border-[#90CAF9]/40 dark:border-[#1E3A6D] rounded-xl p-3 text-left mt-3.5">
                      <div className="flex items-start gap-2 text-[11px] text-slate-600 dark:text-slate-300 leading-relaxed">
                        <BookOpen className="w-3.5 h-3.5 text-[#2196F3] dark:text-[#64B5F6] shrink-0 mt-0.5" />
                        <span className="line-clamp-2">
                          {faculty.qualification}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="px-5 py-3 bg-[#F8FBFF] dark:bg-[#13264A] border-t border-slate-100 dark:border-[#1E3A6D] flex items-center justify-center gap-1.5 text-[11px] font-bold text-[#0D47A1] dark:text-[#90CAF9]">
                  <Sparkles className="w-3.5 h-3.5 text-[#2196F3] dark:text-[#64B5F6] shrink-0" />
                  <span className="truncate">{faculty.specialty}</span>
                </div>
              </article>
            ))}
          </div>
        </div>
      </div>

      {/* Bottom Architectural CTA Banner */}
      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-[#072B66] via-[#0D47A1] to-[#1565C0] dark:from-[#0A1E46] dark:via-[#0F2F6B] dark:to-[#15418D] p-6 sm:p-8 text-white shadow-[0_18px_40px_-15px_rgba(13,71,161,0.28)] dark:border dark:border-[#244785] flex flex-col md:flex-row items-center justify-between gap-5">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 opacity-15 bg-lattice"
          />

          <div className="relative flex flex-col sm:flex-row items-center gap-4 text-center sm:text-start">
            <div className="w-12 h-12 rounded-2xl bg-white/15 backdrop-blur-md border border-white/25 text-white flex items-center justify-center shrink-0">
              <Users className="w-6 h-6 text-[#90CAF9]" />
            </div>
            <div>
              <h4 className="text-base sm:text-lg font-extrabold text-white">
                {t("home.facultyCtaTitle")}
              </h4>
              <p className="text-xs sm:text-sm text-[#E3F2FD]/90 mt-0.5">
                {t("home.facultyCtaDesc")}
              </p>
            </div>
          </div>

          <div className="relative flex items-center gap-3 shrink-0">
            <Link
              href="/courses"
              className="group inline-flex items-center gap-2 rounded-xl bg-white dark:bg-[#2196F3] px-6 py-3 text-xs sm:text-sm font-extrabold text-[#0D47A1] dark:text-white shadow-lg shadow-black/20 transition-all duration-200 hover:bg-[#E3F2FD] dark:hover:bg-[#1976D2] hover:-translate-y-0.5"
            >
              <span>{t("home.facultyCtaBtn")}</span>
              <ChevronRight className="w-4 h-4 rtl:rotate-180 transition-transform duration-200 group-hover:translate-x-1 rtl:group-hover:-translate-x-1" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
