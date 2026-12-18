"use client";

import { useState } from "react";
import Image from "next/image";
import {
  BadgeCheck,
  Landmark,
  Languages,
  ArrowUpRight,
  ShieldCheck,
  Briefcase,
} from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import CountryFlag from "@/components/shared/CountryFlag";

/**
 * Resolves the primary institution to highlight on a public Teacher Card.
 * Strictly dynamic from DB — never falls back to hardcoded text or Qawmi defaults.
 */
export function resolveHighlightedInstitution(teacher) {
  if (!teacher || typeof teacher !== "object") return "";
  return String(
    teacher.displayInstitution ||
      teacher.university ||
      teacher.currentUniversity ||
      teacher.institutionAttended ||
      ""
  ).trim();
}

export function normalizeTagList(raw) {
  if (Array.isArray(raw)) {
    return Array.from(
      new Set(raw.map((item) => String(item || "").trim()).filter(Boolean))
    );
  }
  if (typeof raw === "string") {
    return Array.from(
      new Set(
        raw
          .split(/[,;\n]+/)
          .map((item) => item.trim())
          .filter(Boolean)
      )
    );
  }
  return [];
}

export default function TeacherCard({
  teacher,
  onViewProfile,
  className = "",
}) {
  const { t } = useLanguage();
  const [failedImageSrc, setFailedImageSrc] = useState("");

  if (!teacher || !teacher.name) return null;

  const highlightedInstitution = resolveHighlightedInstitution(teacher);
  const subjects = normalizeTagList(teacher.subjects);
  const languages = normalizeTagList(teacher.languages);
  const bio = String(teacher.bio || "").trim();
  const experience = String(teacher.experience || "").trim();
  const hasLocation = Boolean(
    teacher.country || teacher.countryCode || teacher.nationality
  );
  const rawPhotoUrl = teacher.image ? String(teacher.image).trim() : "";
  const photoUrl = rawPhotoUrl && rawPhotoUrl !== failedImageSrc ? rawPhotoUrl : "";
  const isFemale = String(teacher.gender || "").toLowerCase() === "female";

  return (
    <article
      className={`rounded-3xl bg-white dark:bg-[#0F1F3D] border border-[#90CAF9]/75 dark:border-[#1E3A6D] overflow-hidden shadow-[0_14px_34px_-14px_rgba(13,71,161,0.14)] dark:shadow-black/35 hover:border-[#2196F3] dark:hover:border-[#42A5F5] hover:shadow-[0_22px_44px_-14px_rgba(33,150,243,0.24)] transition-all duration-300 flex flex-col justify-between group hover:-translate-y-1.5 ${className}`}
    >
      {/* Top Institutional Header Band */}
      <div>
        <div className="h-14 bg-gradient-to-r from-[#072B66] via-[#0D47A1] to-[#1976D2] relative overflow-hidden">
          <div
            aria-hidden="true"
            className="absolute inset-0 opacity-20 bg-lattice"
          />

          {/* Subtle Country Flag / Location Badge (only if present in DB) */}
          {hasLocation && (
            <div className="absolute top-2.5 start-3 z-10">
              <CountryFlag
                country={teacher.country}
                countryCode={teacher.countryCode}
                nationality={teacher.nationality}
                showName
                size="xs"
                variant="pill"
                className="bg-white/95 dark:bg-[#0B1730]/90 border-white/40 dark:border-[#244785] shadow-2xs max-w-[130px]"
              />
            </div>
          )}

          {/* Experience pill (only if present in DB) */}
          {experience && (
            <span className="absolute top-2.5 end-3 z-10 inline-flex items-center gap-1 text-[10px] font-bold text-white/95 bg-white/15 backdrop-blur-xs border border-white/20 px-2.5 py-0.5 rounded-full max-w-[125px] truncate">
              <Briefcase className="w-2.5 h-2.5 shrink-0" />
              <span className="truncate">{experience}</span>
            </span>
          )}
        </div>

        {/* Avatar + Identity */}
        <div className="px-5 pt-0 pb-4 -mt-10 relative flex flex-col items-center text-center">
          <div className="relative w-20 h-20 mb-3">
            {photoUrl ? (
              <div className="relative w-20 h-20 rounded-2xl overflow-hidden bg-[#E3F2FD] dark:bg-[#162C54] ring-4 ring-white dark:ring-[#0F1F3D] border-2 border-[#2196F3] shadow-md group-hover:scale-105 transition-transform duration-300">
                <Image
                  src={photoUrl}
                  alt={teacher.name}
                  fill
                  sizes="80px"
                  onError={() => setFailedImageSrc(rawPhotoUrl)}
                  className="object-cover"
                />
              </div>
            ) : (
              <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-[#0D47A1] to-[#2196F3] text-white ring-4 ring-white dark:ring-[#0F1F3D] border-2 border-[#90CAF9] shadow-md flex items-center justify-center text-2xl font-black">
                {teacher.name.trim().charAt(0).toUpperCase()}
              </div>
            )}

            <span
              className={`absolute -bottom-1.5 -end-1.5 p-1 rounded-xl shadow-sm ring-2 ring-white dark:ring-[#0F1F3D] text-white ${
                isFemale ? "bg-pink-600" : "bg-[#0D47A1] dark:bg-[#2196F3]"
              }`}
              title={
                isFemale ? t("home.femaleTeacherTitle") : t("home.maleTeacherTitle")
              }
            >
              {isFemale ? (
                <ShieldCheck className="w-3.5 h-3.5" />
              ) : (
                <BadgeCheck className="w-3.5 h-3.5" />
              )}
            </span>
          </div>

          {/* Name + Verified Indicator */}
          <div className="flex items-center justify-center gap-1.5 max-w-full">
            <h3 className="text-[16px] sm:text-[17px] font-extrabold text-[#0D47A1] dark:text-white group-hover:text-[#2196F3] dark:group-hover:text-[#64B5F6] transition-colors leading-snug line-clamp-1">
              {teacher.name}
            </h3>
            <BadgeCheck
              className="w-4 h-4 text-[#2196F3] dark:text-[#64B5F6] shrink-0"
              aria-label={t("home.facultyVerifiedBadge")}
            />
          </div>

          {teacher.nameEn && teacher.nameEn !== teacher.name && (
            <p className="text-[11px] text-slate-400 font-ubuntu-sans mt-0.5 line-clamp-1">
              {teacher.nameEn}
            </p>
          )}

          {/* Primary / Highlighted Institution (Prominent — Zero Hardcoded Fallback) */}
          {highlightedInstitution && (
            <div className="mt-3 w-full rounded-2xl bg-gradient-to-r from-[#E3F2FD] via-[#F4F9FF] to-[#E3F2FD] dark:from-[#13264A] dark:via-[#162C54] dark:to-[#13264A] border border-[#90CAF9]/80 dark:border-[#244785] px-3 py-2.5 flex items-center justify-center gap-2 text-start">
              <Landmark className="w-4 h-4 text-[#0D47A1] dark:text-[#64B5F6] shrink-0" />
              <span className="text-xs font-extrabold text-[#072B66] dark:text-white leading-snug line-clamp-2">
                {highlightedInstitution}
              </span>
            </div>
          )}

          {/* Dynamic Subjects / Skills Tags (Renders nothing if empty) */}
          {subjects.length > 0 && (
            <div className="mt-3 flex flex-wrap items-center justify-center gap-1.5 w-full">
              {subjects.slice(0, 3).map((subj) => (
                <span
                  key={subj}
                  className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-[#F4F9FF] dark:bg-[#13264A] text-[#0D47A1] dark:text-[#90CAF9] border border-[#90CAF9]/65 dark:border-[#244785] max-w-[140px] truncate"
                >
                  {subj}
                </span>
              ))}
              {subjects.length > 3 && (
                <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-[#E3F2FD] dark:bg-[#162C54] text-[#2196F3] dark:text-[#64B5F6]">
                  +{subjects.length - 3}
                </span>
              )}
            </div>
          )}

          {/* Short 1-2 line Bio / Headline (only if present) */}
          {bio && (
            <p className="mt-3 text-xs text-slate-600 dark:text-slate-300 leading-relaxed line-clamp-2 text-center w-full">
              {bio}
            </p>
          )}

          {/* Languages Taught (only if present) */}
          {languages.length > 0 && (
            <div className="mt-3 inline-flex items-center justify-center gap-1.5 text-[11px] font-semibold text-slate-500 dark:text-slate-300 max-w-full">
              <Languages className="w-3.5 h-3.5 text-[#2196F3] dark:text-[#64B5F6] shrink-0" />
              <span className="truncate">{languages.join(" • ")}</span>
            </div>
          )}
        </div>
      </div>

      {/* Footer Action Button */}
      <div className="px-5 pb-4 pt-2">
        <button
          type="button"
          onClick={() => onViewProfile?.(teacher)}
          className="w-full inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#0D47A1] hover:bg-[#1565C0] dark:bg-[#1976D2] dark:hover:bg-[#2196F3] text-white text-xs font-extrabold py-2.5 px-4 shadow-xs transition-all duration-200 cursor-pointer"
        >
          <span>{t("home.facultyViewProfile")}</span>
          <ArrowUpRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </article>
  );
}
