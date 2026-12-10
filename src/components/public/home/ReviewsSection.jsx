"use client";
/* eslint-disable @next/next/no-img-element */

import { useMemo } from "react";
import { Star, Quote, Globe2, CheckCircle2, MessageSquareQuote } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";

function resolveLocalizedReviewText(review, lang) {
  if (!review) return "";
  if (lang === "ar") {
    return review.textAr || review.textEn || review.textBn || review.text || "";
  }
  if (lang === "bn") {
    return review.textBn || review.textEn || review.textAr || review.text || "";
  }
  return review.textEn || review.textBn || review.textAr || review.text || "";
}

function getInitials(name) {
  const parts = String(name || "")
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return "Q";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export default function ReviewsSection({ initialReviews = [] }) {
  const { lang, t, formatNumber } = useLanguage();

  const reviews = useMemo(
    () =>
      (Array.isArray(initialReviews) ? initialReviews : []).filter(
        (item) => item && item.isVisible !== false
      ),
    [initialReviews]
  );

  return (
    <section
      id="reviews"
      className="relative overflow-hidden py-16 sm:py-22 bg-gradient-to-b from-[#E3F2FD]/65 via-white to-[#F4F9FF] dark:from-[#0F1F3D] dark:via-[#081226] dark:to-[#0B1730] border-t border-[#90CAF9]/40 dark:border-[#1E3A6D] scroll-mt-20 transition-colors duration-200"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-20 end-10 h-72 w-72 rounded-full bg-[#2196F3]/10 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-10 start-10 h-72 w-72 rounded-full bg-[#0D47A1]/10 blur-3xl"
      />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        {/* Section Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-8 border-b border-[#90CAF9]/50 dark:border-[#1E3A6D]">
          <div className="space-y-2.5 max-w-2xl">
            <div className="inline-flex items-center gap-2 rounded-full bg-white dark:bg-[#162C54] border border-[#90CAF9]/80 dark:border-[#244785] px-3.5 py-1 text-xs font-bold text-[#0D47A1] dark:text-[#90CAF9] shadow-2xs">
              <MessageSquareQuote className="w-3.5 h-3.5 text-[#2196F3] dark:text-[#64B5F6]" />
              <span>{t("reviews.badge")}</span>
            </div>

            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-[#0D47A1] dark:text-white tracking-tight leading-tight">
              {t("reviews.headingStart")}{" "}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#0D47A1] to-[#2196F3] dark:from-[#64B5F6] dark:to-[#90CAF9]">
                {t("reviews.headingHighlight")}
              </span>
            </h2>
          </div>

          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 max-w-md lg:text-end leading-relaxed">
            {t("reviews.subtitle")}
          </p>
        </div>

        {/* Reviews Grid or Empty State */}
        {reviews.length === 0 ? (
          <div className="rounded-3xl bg-white dark:bg-[#0F1F3D] border-2 border-dashed border-[#90CAF9] dark:border-[#244785] p-10 text-center max-w-lg mx-auto space-y-3 shadow-soft">
            <div className="w-12 h-12 mx-auto rounded-2xl bg-[#E3F2FD] dark:bg-[#162C54] border border-[#90CAF9]/70 dark:border-[#244785] flex items-center justify-center">
              <MessageSquareQuote className="w-6 h-6 text-[#2196F3]" />
            </div>
            <h3 className="text-base sm:text-lg font-extrabold text-[#0D47A1] dark:text-white">
              {t("reviews.emptyTitle")}
            </h3>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              {t("reviews.emptyDesc")}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {reviews.map((review, idx) => {
              const rating = Math.min(5, Math.max(1, Math.round(Number(review.rating) || 5)));
              const reviewText = resolveLocalizedReviewText(review, lang);
              const reviewerName = review.reviewerName || review.name || "";
              const isTinted = idx % 2 === 1;

              return (
                <article
                  key={review._id || idx}
                  className={`group relative rounded-3xl border p-6 shadow-[0_18px_40px_-15px_rgba(13,71,161,0.14)] dark:shadow-black/30 transition-all duration-200 hover:border-[#2196F3] hover:-translate-y-1 flex flex-col justify-between gap-5 ${
                    isTinted
                      ? "bg-[#F4F9FF] dark:bg-[#13264A] border-[#90CAF9]/80 dark:border-[#244785]"
                      : "bg-white dark:bg-[#0F1F3D] border-[#90CAF9]/70 dark:border-[#1E3A6D]"
                  }`}
                >
                  {/* Top Row: Stars & Quote Mark */}
                  <div className="space-y-4">
                    <div className="flex items-center justify-between gap-3">
                      <div
                        className="inline-flex items-center gap-1"
                        aria-label={t("reviews.ratingOutOf", { rating: formatNumber(rating) })}
                      >
                        {Array.from({ length: 5 }).map((_, starIdx) => (
                          <Star
                            key={starIdx}
                            className={`w-4 h-4 ${
                              starIdx < rating
                                ? "text-amber-400 fill-amber-400"
                                : "text-slate-300 dark:text-slate-600"
                            }`}
                          />
                        ))}
                        <span className="ms-1.5 text-[11px] font-extrabold text-[#0D47A1] dark:text-[#90CAF9]">
                          {formatNumber(rating)}.{formatNumber(0)}
                        </span>
                      </div>

                      <div className="w-9 h-9 rounded-xl bg-[#E3F2FD] dark:bg-[#162C54] border border-[#90CAF9]/60 dark:border-[#244785] flex items-center justify-center text-[#2196F3] dark:text-[#64B5F6] shrink-0">
                        <Quote className="w-4 h-4" />
                      </div>
                    </div>

                    {/* Review Text */}
                    <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                      &ldquo;{reviewText}&rdquo;
                    </p>
                  </div>

                  {/* Reviewer Profile Footer */}
                  <div className="pt-4 border-t border-[#90CAF9]/40 dark:border-[#1E3A6D] flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      {review.avatarUrl ? (
                        <img
                          src={review.avatarUrl}
                          alt={reviewerName}
                          className="w-11 h-11 rounded-full object-cover border-2 border-[#90CAF9] dark:border-[#244785] shrink-0 shadow-xs"
                        />
                      ) : (
                        <div className="w-11 h-11 rounded-full bg-gradient-to-br from-[#072B66] via-[#0D47A1] to-[#2196F3] text-white font-extrabold text-xs flex items-center justify-center border-2 border-[#90CAF9]/70 shrink-0 shadow-xs">
                          {getInitials(reviewerName)}
                        </div>
                      )}

                      <div className="min-w-0">
                        <h3 className="text-sm font-extrabold text-[#0D47A1] dark:text-white truncate">
                          {reviewerName}
                        </h3>
                        <div className="flex flex-wrap items-center gap-1.5 mt-0.5">
                          {review.role && (
                            <span className="text-[11px] font-semibold text-slate-600 dark:text-slate-300 truncate max-w-[160px]">
                              {review.role}
                            </span>
                          )}
                          {review.country && (
                            <span className="inline-flex items-center gap-1 rounded-full bg-[#E3F2FD] dark:bg-[#162C54] border border-[#90CAF9]/60 dark:border-[#244785] px-2 py-0.5 text-[10px] font-bold text-[#0D47A1] dark:text-[#90CAF9]">
                              <Globe2 className="w-3 h-3 text-[#2196F3]" />
                              <span>{review.country}</span>
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    <span
                      title={t("reviews.verifiedBadge")}
                      className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-700 dark:text-emerald-400 shrink-0"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                    </span>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
