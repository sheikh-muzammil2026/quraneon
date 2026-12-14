"use client";
/* eslint-disable @next/next/no-img-element */

import { useMemo, useState, useEffect, useRef, useCallback } from "react";
import {
  Star,
  Quote,
  Globe2,
  CheckCircle2,
  MessageSquareQuote,
  Sparkles,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import { getLocalizedText } from "@/lib/localized-content";

function resolveLocalizedReviewText(review, lang) {
  if (!review) return "";
  return (
    getLocalizedText(review, "text", lang, "") ||
    review.textEn ||
    review.textBn ||
    review.textAr ||
    review.text ||
    ""
  );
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
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  const reviews = useMemo(
    () =>
      (Array.isArray(initialReviews) ? initialReviews : []).filter(
        (item) => item && item.isVisible !== false
      ),
    [initialReviews]
  );

  const safeIndex = reviews.length > 0 ? selectedIndex % reviews.length : 0;
  const activeReview = reviews[safeIndex] || null;

  // 3D Fibonacci Sphere (Cloud) Coordinates & Rotation State
  const nodeRefs = useRef([]);
  const rotationRef = useRef({ x: 0.25, y: 0 });
  const velocityRef = useRef({ vx: 0.002, vy: 0.005 });
  const isDraggingRef = useRef(false);
  const lastMouseRef = useRef({ x: 0, y: 0 });

  // প্রতিটি রিভিউয়ারের জন্য 3D গোলকের (Cloud) উপর সুষম পয়েন্ট তৈরি
  const spherePoints = useMemo(() => {
    const count = reviews.length;
    if (count === 0) return [];
    const goldenRatio = (1 + Math.sqrt(5)) / 2;

    return reviews.map((_, i) => {
      const y = count === 1 ? 0 : 1 - (i / (count - 1)) * 2;
      const radiusAtY = Math.sqrt(Math.max(0, 1 - y * y));
      const theta = (2 * Math.PI * i) / goldenRatio;

      return {
        x: Math.cos(theta) * radiusAtY,
        y,
        z: Math.sin(theta) * radiusAtY,
      };
    });
  }, [reviews]);

  // 60fps 3D Cloud Rotation Animation Loop
  useEffect(() => {
    if (spherePoints.length === 0) return;
    let animationFrameId;

    const animate = () => {
      if (!isPaused && !isDraggingRef.current) {
        rotationRef.current.x += velocityRef.current.vx;
        rotationRef.current.y += velocityRef.current.vy;
      }

      const { x: rotX, y: rotY } = rotationRef.current;
      const cosX = Math.cos(rotX);
      const sinX = Math.sin(rotX);
      const cosY = Math.cos(rotY);
      const sinY = Math.sin(rotY);
      const radius = 150; // সম্পূর্ণ নামের জন্য ক্লাউডের ব্যাসার্ধ কিছুটা বাড়ানো হয়েছে (px)

      spherePoints.forEach((pt, idx) => {
        const el = nodeRefs.current[idx];
        if (!el) return;

        // Y-axis rotation
        const x1 = pt.x * cosY - pt.z * sinY;
        const z1 = pt.z * cosY + pt.x * sinY;

        // X-axis rotation
        const y2 = pt.y * cosX - z1 * sinX;
        const z2 = z1 * cosX + pt.y * sinX;

        const translateX = x1 * radius;
        const translateY = y2 * radius;
        // সামনে আসলে বড় ও উজ্জ্বল, পেছনে গেলে ছোট ও হালকা ঝাপসা
        const depthRatio = (z2 + 1) / 2; // 0 (back) to 1 (front)
        const scale = 0.7 + depthRatio * 0.42;
        const opacity = 0.35 + depthRatio * 0.65;
        const zIndex = Math.round(depthRatio * 50);

        el.style.transform = `translate3d(${translateX}px, ${translateY}px, 0) scale(${scale})`;
        el.style.opacity = `${opacity}`;
        el.style.zIndex = `${zIndex}`;
      });

      animationFrameId = requestAnimationFrame(animate);
    };

    animationFrameId = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(animationFrameId);
  }, [spherePoints, isPaused]);

  const handlePointerDown = useCallback((e) => {
    isDraggingRef.current = true;
    lastMouseRef.current = { x: e.clientX, y: e.clientY };
  }, []);

  const handlePointerMove = useCallback((e) => {
    if (!isDraggingRef.current) return;
    const dx = e.clientX - lastMouseRef.current.x;
    const dy = e.clientY - lastMouseRef.current.y;
    lastMouseRef.current = { x: e.clientX, y: e.clientY };

    rotationRef.current.y += dx * 0.008;
    rotationRef.current.x -= dy * 0.008;
    velocityRef.current = {
      vx: Math.max(-0.02, Math.min(0.02, -dy * 0.0008)),
      vy: Math.max(-0.02, Math.min(0.02, dx * 0.0008)),
    };
  }, []);

  const handlePointerUp = useCallback(() => {
    isDraggingRef.current = false;
  }, []);

  const handlePrev = () => {
    if (reviews.length === 0) return;
    setSelectedIndex((prev) => (prev - 1 + reviews.length) % reviews.length);
  };

  const handleNext = () => {
    if (reviews.length === 0) return;
    setSelectedIndex((prev) => (prev + 1) % reviews.length);
  };

  return (
    <section
      id="reviews"
      className="relative overflow-hidden py-16 sm:py-24 bg-gradient-to-b from-[#E3F2FD]/65 via-white to-[#F4F9FF] dark:from-[#0F1F3D] dark:via-[#081226] dark:to-[#0B1730] border-t border-[#90CAF9]/40 dark:border-[#1E3A6D] scroll-mt-20 transition-colors duration-200"
    >
      {/* Ambient Background Glows */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-20 start-10 h-80 w-80 rounded-full bg-[#2196F3]/12 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-10 end-10 h-80 w-80 rounded-full bg-[#0D47A1]/12 blur-3xl"
      />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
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

        {/* Empty State vs 3D Cloud + Active Card Split Layout */}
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
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
            {/* LEFT SIDE: 3D Rotating Full-Name Cloud */}
            <div className="lg:col-span-5 flex flex-col items-center justify-center">
              <div
                onMouseEnter={() => setIsPaused(true)}
                onMouseLeave={() => {
                  setIsPaused(false);
                  handlePointerUp();
                }}
                onPointerDown={handlePointerDown}
                onPointerMove={handlePointerMove}
                onPointerUp={handlePointerUp}
                className="relative w-[340px] h-[340px] sm:w-[390px] sm:h-[390px] flex items-center justify-center select-none cursor-grab active:cursor-grabbing"
              >
                {/* কক্ষপথ বা অরবিট রিং (Decorative Orbit Rings) */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-6 rounded-full border border-dashed border-[#2196F3]/30 dark:border-[#64B5F6]/20 animate-[spin_45s_linear_infinite]"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-16 rounded-full border border-[#90CAF9]/40 dark:border-[#1E3A6D]/70"
                />
                {/* Center Star Core Glow */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute w-28 h-28 rounded-full bg-gradient-to-tr from-[#2196F3]/20 to-[#64B5F6]/10 blur-xl"
                />

                {/* ঘূর্ণায়মান নামের ট্যাগ বক্সগুলো (Reviewer Full Name Nodes) */}
                {reviews.map((review, idx) => {
                  const reviewerName = String(
                    getLocalizedText(review, "reviewerName", lang, review.name || "Reviewer")
                  ).trim();
                  const isSelected = idx === safeIndex;

                  return (
                    <button
                      key={review._id || idx}
                      type="button"
                      ref={(el) => {
                        nodeRefs.current[idx] = el;
                      }}
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedIndex(idx);
                      }}
                      title={reviewerName}
                      aria-label={reviewerName}
                      className={`absolute inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full font-bold text-xs sm:text-[13px] whitespace-nowrap max-w-[155px] transition-colors duration-200 cursor-pointer will-change-transform ${isSelected
                          ? "bg-gradient-to-r from-[#0D47A1] via-[#1976D2] to-[#2196F3] text-white border-2 border-white dark:border-[#90CAF9] shadow-[0_0_24px_rgba(33,150,243,0.75)] ring-4 ring-[#2196F3]/25"
                          : "bg-white/95 dark:bg-[#13264A]/95 text-[#0D47A1] dark:text-[#90CAF9] border border-[#90CAF9] dark:border-[#244785] shadow-md hover:border-[#2196F3] hover:text-[#2196F3] dark:hover:text-white"
                        }`}
                    >
                      <Sparkles
                        className={`w-3 h-3 shrink-0 ${isSelected
                            ? "text-amber-300"
                            : "text-[#2196F3]/70 dark:text-[#64B5F6]/70"
                          }`}
                      />
                      <span className="truncate">{reviewerName}</span>
                    </button>
                  );
                })}
              </div>

              {/* নিচে ছোট নির্দেশক ও নেভিগেশন বাটন */}
              <div className="flex items-center gap-3 mt-2">
                <button
                  type="button"
                  onClick={handlePrev}
                  aria-label="Previous review"
                  className="w-8 h-8 rounded-full bg-white dark:bg-[#162C54] border border-[#90CAF9]/80 dark:border-[#244785] flex items-center justify-center text-[#0D47A1] dark:text-[#90CAF9] hover:border-[#2196F3] transition-colors cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400">
                  {formatNumber(safeIndex + 1)} / {formatNumber(reviews.length)}
                </span>
                <button
                  type="button"
                  onClick={handleNext}
                  aria-label="Next review"
                  className="w-8 h-8 rounded-full bg-white dark:bg-[#162C54] border border-[#90CAF9]/80 dark:border-[#244785] flex items-center justify-center text-[#0D47A1] dark:text-[#90CAF9] hover:border-[#2196F3] transition-colors cursor-pointer"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* RIGHT SIDE: Selected Reviewer's Detail Card */}
            {activeReview && (
              <div className="lg:col-span-7">
                {(() => {
                  const rating = Math.min(
                    5,
                    Math.max(1, Math.round(Number(activeReview.rating) || 5))
                  );
                  const reviewText = resolveLocalizedReviewText(activeReview, lang);
                  const reviewerName = getLocalizedText(
                    activeReview,
                    "reviewerName",
                    lang,
                    activeReview.name || ""
                  );
                  const reviewerRole = getLocalizedText(activeReview, "role", lang, "");
                  const reviewerCountry = getLocalizedText(activeReview, "country", lang, "");

                  return (
                    <article
                      key={activeReview._id || safeIndex}
                      className="relative rounded-3xl bg-white/95 dark:bg-[#0F1F3D]/95 backdrop-blur-xl border border-[#90CAF9]/80 dark:border-[#244785] p-7 sm:p-9 shadow-[0_20px_50px_-15px_rgba(13,71,161,0.18)] dark:shadow-[0_20px_50px_-15px_rgba(33,150,243,0.15)] flex flex-col justify-between gap-7 transition-all duration-300"
                    >
                      {/* Top Row: Stars & Quote Icon */}
                      <div className="flex items-center justify-between gap-4">
                        <div
                          className="inline-flex items-center gap-1.5 bg-[#E3F2FD]/80 dark:bg-[#162C54] border border-[#90CAF9]/60 dark:border-[#244785] px-3.5 py-1.5 rounded-full"
                          aria-label={t("reviews.ratingOutOf", {
                            rating: formatNumber(rating),
                          })}
                        >
                          {Array.from({ length: 5 }).map((_, starIdx) => (
                            <Star
                              key={starIdx}
                              className={`w-4 h-4 ${starIdx < rating
                                  ? "text-amber-400 fill-amber-400"
                                  : "text-slate-300 dark:text-slate-600"
                                }`}
                            />
                          ))}
                          <span className="ms-1.5 text-xs font-extrabold text-[#0D47A1] dark:text-[#90CAF9]">
                            {formatNumber(rating)}.{formatNumber(0)}
                          </span>
                        </div>

                        <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-[#E3F2FD] to-[#BBDEFB] dark:from-[#162C54] dark:to-[#1E3A6D] border border-[#90CAF9]/60 dark:border-[#244785] flex items-center justify-center text-[#2196F3] dark:text-[#64B5F6] shrink-0">
                          <Quote className="w-5 h-5" />
                        </div>
                      </div>

                      {/* Review Comment Body */}
                      <p className="text-sm sm:text-base lg:text-lg text-slate-700 dark:text-slate-200 leading-relaxed font-medium">
                        &ldquo;{reviewText}&rdquo;
                      </p>

                      {/* Reviewer Profile Footer */}
                      <div className="pt-5 border-t border-[#90CAF9]/40 dark:border-[#1E3A6D] flex flex-wrap items-center justify-between gap-4">
                        <div className="flex items-center gap-3.5 min-w-0">
                          {activeReview.avatarUrl ? (
                            <img
                              src={activeReview.avatarUrl}
                              alt={reviewerName}
                              className="w-13 h-13 rounded-full object-cover border-2 border-[#2196F3] shrink-0 shadow-sm"
                            />
                          ) : (
                            <div className="w-13 h-13 rounded-full bg-gradient-to-br from-[#072B66] via-[#0D47A1] to-[#2196F3] text-white font-extrabold text-sm flex items-center justify-center border-2 border-[#90CAF9]/80 shrink-0 shadow-sm">
                              {getInitials(reviewerName)}
                            </div>
                          )}

                          <div className="min-w-0">
                            <h3 className="text-base sm:text-lg font-extrabold text-[#0D47A1] dark:text-white truncate">
                              {reviewerName}
                            </h3>
                            <div className="flex flex-wrap items-center gap-2 mt-1">
                              {reviewerRole && (
                                <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                                  {reviewerRole}
                                </span>
                              )}
                              {reviewerCountry && (
                                <span className="inline-flex items-center gap-1 rounded-full bg-[#E3F2FD] dark:bg-[#162C54] border border-[#90CAF9]/60 dark:border-[#244785] px-2.5 py-0.5 text-[11px] font-bold text-[#0D47A1] dark:text-[#90CAF9]">
                                  <Globe2 className="w-3 h-3 text-[#2196F3]" />
                                  <span>{reviewerCountry}</span>
                                </span>
                              )}
                            </div>
                          </div>
                        </div>

                        <span
                          title={t("reviews.verifiedBadge")}
                          className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800/60 px-3 py-1 text-xs font-bold text-emerald-700 dark:text-emerald-400 shrink-0"
                        >
                          <CheckCircle2 className="w-4 h-4" />
                          <span>{t("reviews.verifiedBadge")}</span>
                        </span>
                      </div>
                    </article>
                  );
                })()}
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}