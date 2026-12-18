"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  X,
  BadgeCheck,
  Landmark,
  GraduationCap,
  BookOpen,
  Languages,
  Briefcase,
  ShieldCheck,
  ChevronRight,
  Layers,
} from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import CountryFlag from "@/components/shared/CountryFlag";
import {
  resolveHighlightedInstitution,
  normalizeTagList,
} from "@/components/public/shared/TeacherCard";

export default function TeacherProfileModal({ teacher, isOpen, onClose }) {
  const { t } = useLanguage();
  const [failedImageSrc, setFailedImageSrc] = useState("");

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e) => {
      if (e.key === "Escape") onClose?.();
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen || !teacher) return null;

  const highlightedInstitution = resolveHighlightedInstitution(teacher);
  const subjects = normalizeTagList(teacher.subjects);
  const languages = normalizeTagList(teacher.languages);
  const bio = String(teacher.bio || "").trim();
  const qualification = String(teacher.qualification || "").trim();
  const fieldOfStudy = String(teacher.fieldOfStudy || "").trim();
  const department = String(teacher.department || "").trim();
  const experience = String(teacher.experience || "").trim();
  const secondaryInstitution =
    teacher.institutionAttended &&
    String(teacher.institutionAttended).trim() !== highlightedInstitution
      ? String(teacher.institutionAttended).trim()
      : "";
  const hasLocation = Boolean(
    teacher.country || teacher.countryCode || teacher.nationality
  );
  const rawPhotoUrl = teacher.image ? String(teacher.image).trim() : "";
  const photoUrl = rawPhotoUrl && rawPhotoUrl !== failedImageSrc ? rawPhotoUrl : "";
  const isFemale = String(teacher.gender || "").toLowerCase() === "female";

  return (
    <div
      className="fixed inset-0 z-[70] bg-[#072B66]/70 dark:bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose?.();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="public-teacher-profile-title"
        className="relative w-full max-w-xl rounded-3xl bg-white dark:bg-[#0F1F3D] border border-[#90CAF9]/80 dark:border-[#1E3A6D] shadow-2xl overflow-hidden my-6"
      >
        {/* Top Banner */}
        <div className="relative bg-gradient-to-br from-[#072B66] via-[#0D47A1] to-[#1565C0] text-white px-6 pt-6 pb-8 overflow-hidden">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 opacity-15 bg-lattice"
          />

          <button
            type="button"
            onClick={onClose}
            aria-label={t("common.close")}
            className="absolute top-4 end-4 z-10 p-2 rounded-xl bg-white/15 hover:bg-white/25 border border-white/20 text-white transition cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>

          <div className="relative flex flex-col sm:flex-row items-center sm:items-start gap-4 text-center sm:text-start">
            <div className="relative w-24 h-24 shrink-0">
              {photoUrl ? (
                <div className="relative w-24 h-24 rounded-2xl overflow-hidden border-3 border-white/85 shadow-lg bg-white">
                  <Image
                    src={photoUrl}
                    alt={teacher.name}
                    fill
                    sizes="96px"
                    onError={() => setFailedImageSrc(rawPhotoUrl)}
                    className="object-cover"
                  />
                </div>
              ) : (
                <div className="w-24 h-24 rounded-2xl bg-white/15 border-2 border-white/30 flex items-center justify-center text-3xl font-black text-white">
                  {teacher.name.trim().charAt(0).toUpperCase()}
                </div>
              )}
              <span
                className={`absolute -bottom-1.5 -end-1.5 p-1.5 rounded-xl shadow-md ring-2 ring-[#0D47A1] text-white ${
                  isFemale ? "bg-pink-600" : "bg-[#2196F3]"
                }`}
              >
                {isFemale ? (
                  <ShieldCheck className="w-3.5 h-3.5" />
                ) : (
                  <BadgeCheck className="w-3.5 h-3.5" />
                )}
              </span>
            </div>

            <div className="flex-1 min-w-0 space-y-1.5 pt-1">
              <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
                <span className="inline-flex items-center gap-1 rounded-full bg-white/15 border border-white/25 px-2.5 py-0.5 text-[10px] font-bold text-[#E3F2FD]">
                  <BadgeCheck className="w-3 h-3 text-[#90CAF9]" />
                  <span>{t("home.facultyVerifiedBadge")}</span>
                </span>
                {hasLocation && (
                  <CountryFlag
                    country={teacher.country}
                    countryCode={teacher.countryCode}
                    nationality={teacher.nationality}
                    showName
                    size="xs"
                    variant="pill"
                    className="bg-white/95 dark:bg-[#0B1730]/90 border-white/30"
                  />
                )}
              </div>

              <h3
                id="public-teacher-profile-title"
                className="text-xl sm:text-2xl font-extrabold text-white leading-tight"
              >
                {teacher.name}
              </h3>

              {highlightedInstitution && (
                <p className="inline-flex items-center justify-center sm:justify-start gap-1.5 text-xs sm:text-sm font-bold text-[#90CAF9]">
                  <Landmark className="w-4 h-4 shrink-0" />
                  <span>{highlightedInstitution}</span>
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Body */}
        <div className="p-6 space-y-5 max-h-[65vh] overflow-y-auto">
          {bio && (
            <div className="rounded-2xl bg-[#F4F9FF] dark:bg-[#13264A] border border-[#90CAF9]/55 dark:border-[#244785] p-4 space-y-1">
              <p className="text-[11px] font-bold text-[#2196F3] dark:text-[#64B5F6] uppercase tracking-wide">
                {t("home.facultyBioLabel")}
              </p>
              <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-200 leading-relaxed whitespace-pre-line">
                {bio}
              </p>
            </div>
          )}

          {/* Dynamic Metadata Grid (only shows fields actually present in DB) */}
          {(qualification || fieldOfStudy || department || experience || secondaryInstitution) && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {qualification && (
                <div className="rounded-xl bg-[#F8FBFF] dark:bg-[#13264A] border border-[#90CAF9]/45 dark:border-[#1E3A6D] p-3 flex items-start gap-2.5">
                  <GraduationCap className="w-4 h-4 text-[#2196F3] shrink-0 mt-0.5" />
                  <div>
                    <p className="text-[10px] font-bold text-slate-500 dark:text-slate-400">
                      {t("home.facultyQualificationLabel")}
                    </p>
                    <p className="text-xs font-bold text-[#072B66] dark:text-white mt-0.5">
                      {qualification}
                    </p>
                  </div>
                </div>
              )}

              {fieldOfStudy && (
                <div className="rounded-xl bg-[#F8FBFF] dark:bg-[#13264A] border border-[#90CAF9]/45 dark:border-[#1E3A6D] p-3 flex items-start gap-2.5">
                  <BookOpen className="w-4 h-4 text-[#2196F3] shrink-0 mt-0.5" />
                  <div>
                    <p className="text-[10px] font-bold text-slate-500 dark:text-slate-400">
                      {t("home.facultyFieldLabel")}
                    </p>
                    <p className="text-xs font-bold text-[#072B66] dark:text-white mt-0.5">
                      {fieldOfStudy}
                    </p>
                  </div>
                </div>
              )}

              {department && (
                <div className="rounded-xl bg-[#F8FBFF] dark:bg-[#13264A] border border-[#90CAF9]/45 dark:border-[#1E3A6D] p-3 flex items-start gap-2.5">
                  <Layers className="w-4 h-4 text-[#2196F3] shrink-0 mt-0.5" />
                  <div>
                    <p className="text-[10px] font-bold text-slate-500 dark:text-slate-400">
                      {t("home.facultyDepartmentLabel")}
                    </p>
                    <p className="text-xs font-bold text-[#072B66] dark:text-white mt-0.5">
                      {department}
                    </p>
                  </div>
                </div>
              )}

              {experience && (
                <div className="rounded-xl bg-[#F8FBFF] dark:bg-[#13264A] border border-[#90CAF9]/45 dark:border-[#1E3A6D] p-3 flex items-start gap-2.5">
                  <Briefcase className="w-4 h-4 text-[#2196F3] shrink-0 mt-0.5" />
                  <div>
                    <p className="text-[10px] font-bold text-slate-500 dark:text-slate-400">
                      {t("home.facultyExperienceLabel")}
                    </p>
                    <p className="text-xs font-bold text-[#072B66] dark:text-white mt-0.5">
                      {experience}
                    </p>
                  </div>
                </div>
              )}

              {secondaryInstitution && (
                <div className="sm:col-span-2 rounded-xl bg-[#F8FBFF] dark:bg-[#13264A] border border-[#90CAF9]/45 dark:border-[#1E3A6D] p-3 flex items-start gap-2.5">
                  <Landmark className="w-4 h-4 text-[#2196F3] shrink-0 mt-0.5" />
                  <div>
                    <p className="text-[10px] font-bold text-slate-500 dark:text-slate-400">
                      {t("home.facultyInstitutionLabel")}
                    </p>
                    <p className="text-xs font-bold text-[#072B66] dark:text-white mt-0.5">
                      {secondaryInstitution}
                    </p>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Subjects */}
          {subjects.length > 0 && (
            <div className="space-y-2">
              <p className="text-xs font-extrabold text-[#0D47A1] dark:text-[#90CAF9]">
                {t("home.facultySubjectsLabel")}
              </p>
              <div className="flex flex-wrap gap-2">
                {subjects.map((subj) => (
                  <span
                    key={subj}
                    className="inline-flex items-center px-3 py-1 rounded-full text-xs font-bold bg-[#E3F2FD] dark:bg-[#162C54] text-[#0D47A1] dark:text-[#90CAF9] border border-[#90CAF9]/70 dark:border-[#244785]"
                  >
                    {subj}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Languages */}
          {languages.length > 0 && (
            <div className="space-y-2">
              <p className="text-xs font-extrabold text-[#0D47A1] dark:text-[#90CAF9] flex items-center gap-1.5">
                <Languages className="w-3.5 h-3.5 text-[#2196F3]" />
                <span>{t("home.facultyLanguagesLabel")}</span>
              </p>
              <div className="flex flex-wrap gap-2">
                {languages.map((langItem) => (
                  <span
                    key={langItem}
                    className="inline-flex items-center px-3 py-1 rounded-xl text-xs font-semibold bg-[#F4F9FF] dark:bg-[#13264A] text-slate-700 dark:text-slate-200 border border-[#90CAF9]/50 dark:border-[#244785]"
                  >
                    {langItem}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-4 bg-[#F8FBFF] dark:bg-[#13264A] border-t border-[#90CAF9]/50 dark:border-[#1E3A6D] flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={onClose}
            className="btn-outline py-2 px-4 text-xs"
          >
            {t("common.close")}
          </button>
          <Link
            href="/courses"
            onClick={onClose}
            className="btn-primary py-2.5 px-5 text-xs"
          >
            <span>{t("home.facultyEnrollWithTeacher")}</span>
            <ChevronRight className="w-3.5 h-3.5 rtl:rotate-180" />
          </Link>
        </div>
      </div>
    </div>
  );
}
