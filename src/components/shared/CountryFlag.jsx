"use client";
/* eslint-disable @next/next/no-img-element */

import { useState } from "react";
import { Globe2 } from "lucide-react";
import { resolveCountry, getFlagCdnUrl } from "@/lib/countries";

const SIZE_CLASSES = {
  xs: "w-3.5 h-2.5",
  sm: "w-4 h-3",
  md: "w-5 h-3.5",
  lg: "w-6 h-4",
};

/**
 * Cross-platform SVG Country Flag badge component.
 * Renders crisp SVG flags (identical on Windows 10/11, macOS, Android, iOS)
 * with an automatic ISO-2 fallback badge and accessible tooltip.
 */
export default function CountryFlag({
  country = "",
  countryCode = "",
  nationality = "",
  phone = "",
  showName = false,
  showCode = false,
  size = "sm",
  variant = "inline", // "inline" | "pill"
  className = "",
}) {
  const [failedUrl, setFailedUrl] = useState("");

  const resolved = resolveCountry({
    country,
    countryCode,
    nationality,
    phone,
  });

  const displayName = resolved.country || String(country || nationality || "").trim();
  const isoCode = resolved.countryCode;

  if (!isoCode && !displayName) return null;

  const flagUrl = isoCode ? getFlagCdnUrl(isoCode) : "";
  const imgFailed = Boolean(flagUrl && failedUrl === flagUrl);
  const imgSize = SIZE_CLASSES[size] || SIZE_CLASSES.sm;
  const tooltip = displayName
    ? isoCode
      ? `${displayName} (${isoCode})`
      : displayName
    : isoCode;

  const flagVisual =
    flagUrl && !imgFailed ? (
      <img
        src={flagUrl}
        alt={tooltip}
        loading="lazy"
        decoding="async"
        onError={() => setFailedUrl(flagUrl)}
        className={`${imgSize} rounded-[2px] object-cover ring-1 ring-slate-900/15 dark:ring-white/20 shrink-0 inline-block`}
      />
    ) : isoCode ? (
      <span className="inline-flex items-center justify-center rounded bg-[#0D47A1]/10 dark:bg-[#2196F3]/20 text-[#0D47A1] dark:text-[#90CAF9] px-1 py-0.5 text-[9px] font-mono font-extrabold leading-none shrink-0">
        {isoCode}
      </span>
    ) : (
      <Globe2 className="w-3.5 h-3.5 text-[#2196F3] shrink-0" />
    );

  if (variant === "pill") {
    return (
      <span
        title={tooltip}
        aria-label={tooltip}
        className={`inline-flex items-center gap-1.5 rounded-full bg-[#F4F9FF] dark:bg-[#13264A] border border-[#90CAF9]/70 dark:border-[#244785] px-2 py-0.5 text-[10px] font-bold text-[#072B66] dark:text-[#E3F2FD] leading-tight max-w-full ${className}`}
      >
        {flagVisual}
        {showName && displayName && <span className="truncate">{displayName}</span>}
        {showCode && isoCode && (
          <span className="font-mono text-[9px] text-slate-500 dark:text-slate-400">
            {isoCode}
          </span>
        )}
      </span>
    );
  }

  return (
    <span
      title={tooltip}
      aria-label={tooltip}
      className={`inline-flex items-center gap-1.5 align-middle ${className}`}
    >
      {flagVisual}
      {showName && displayName && <span className="truncate">{displayName}</span>}
      {showCode && isoCode && (
        <span className="font-mono text-[10px] opacity-75">({isoCode})</span>
      )}
    </span>
  );
}
