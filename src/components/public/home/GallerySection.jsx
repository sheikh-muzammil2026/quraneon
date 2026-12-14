"use client";
/* eslint-disable @next/next/no-img-element */

import { useState, useEffect, useMemo } from "react";
import {
  Images,
  Video,
  Play,
  Eye,
  X,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Sparkles,
  Loader2,
  Maximize2,
  Film,
} from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import {
  getGalleryCategoryKey,
  getGalleryCategoryLabel,
  getGalleryTitleLabel,
  matchesGalleryCategory,
} from "@/lib/gallery-categories";
import { getLocalizedText } from "@/lib/localized-content";

export default function GallerySection({ initialGallery = [] }) {
  const { lang, t, formatNumber } = useLanguage();
  const items = useMemo(
    () => (Array.isArray(initialGallery) ? initialGallery : []),
    [initialGallery]
  );
  const loading = false;
  const [activeTab, setActiveTab] = useState("all");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [lightboxIndex, setLightboxIndex] = useState(null);

  const categories = useMemo(() => {
    const seenKeys = new Set();
    const list = [{ key: "all", label: t("home.galleryAllCats") }];
    items.forEach((item) => {
      const rawCat = String(item.category || "").trim();
      if (!rawCat) return;
      const dedupeKey = getGalleryCategoryKey(rawCat) || rawCat.toLowerCase();
      if (seenKeys.has(dedupeKey)) return;
      seenKeys.add(dedupeKey);
      list.push({ key: rawCat, label: getGalleryCategoryLabel(rawCat, t) });
    });
    return list;
  }, [items, t]);

  const filteredItems = useMemo(() => {
    return items.filter((item) => {
      const matchesTab = activeTab === "all" || item.type === activeTab;
      const matchesCat = matchesGalleryCategory(item.category, selectedCategory);
      return matchesTab && matchesCat;
    });
  }, [items, activeTab, selectedCategory]);

  const activeLightboxItem =
    lightboxIndex !== null && filteredItems[lightboxIndex]
      ? filteredItems[lightboxIndex]
      : null;

  useEffect(() => {
    if (lightboxIndex === null) return;
    const handleKey = (e) => {
      if (e.key === "Escape") setLightboxIndex(null);
      if (e.key === "ArrowRight") {
        setLightboxIndex((idx) =>
          idx === null ? null : (idx + 1) % filteredItems.length
        );
      }
      if (e.key === "ArrowLeft") {
        setLightboxIndex((idx) =>
          idx === null
            ? null
            : (idx - 1 + filteredItems.length) % filteredItems.length
        );
      }
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [lightboxIndex, filteredItems.length]);

  const imageCount = items.filter((i) => i.type === "image").length;
  const videoCount = items.filter((i) => i.type === "video").length;

  return (
    <section
      id="gallery"
      className="relative overflow-hidden py-16 sm:py-22 bg-gradient-to-b from-white via-[#F4F9FF] to-[#E3F2FD]/65 dark:from-[#081226] dark:via-[#0B1730] dark:to-[#0F1F3D] border-t border-[#90CAF9]/40 dark:border-[#1E3A6D] scroll-mt-20 transition-colors duration-200"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 start-12 h-80 w-80 rounded-full bg-[#2196F3]/10 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-12 end-12 h-80 w-80 rounded-full bg-[#0D47A1]/10 blur-3xl"
      />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-9">
        {/* Editorial Split Header + Media Type Switcher */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-8 border-b border-[#90CAF9]/50 dark:border-[#1E3A6D]">
          <div className="space-y-2.5 max-w-2xl">
            <div className="inline-flex items-center gap-2 rounded-full bg-white dark:bg-[#162C54] border border-[#90CAF9]/80 dark:border-[#244785] px-3.5 py-1 text-xs font-bold text-[#0D47A1] dark:text-[#90CAF9] shadow-2xs">
              <Sparkles className="w-3.5 h-3.5 text-[#2196F3] dark:text-[#64B5F6]" />
              <span>{t("home.galleryBadge")}</span>
            </div>

            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-[#0D47A1] dark:text-white tracking-tight leading-tight">
              {t("brand.short")}{" "}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#0D47A1] to-[#2196F3] dark:from-[#64B5F6] dark:to-[#90CAF9]">
                {t("home.galleryHeadingHighlight")}
              </span>
            </h2>

            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              {t("home.gallerySubtitle")}
            </p>
          </div>

          {!loading && items.length > 0 && (
            <div className="inline-flex flex-wrap gap-1.5 bg-white dark:bg-[#0F1F3D] p-1.5 rounded-2xl border border-[#90CAF9]/80 dark:border-[#244785] shadow-xs self-start lg:self-auto">
              {[
                {
                  id: "all",
                  label: t("home.galleryAllTab", {
                    count: formatNumber(items.length),
                  }),
                  icon: Sparkles,
                },
                {
                  id: "image",
                  label: t("home.galleryPhotosTab", {
                    count: formatNumber(imageCount),
                  }),
                  icon: Images,
                },
                {
                  id: "video",
                  label: t("home.galleryVideosTab", {
                    count: formatNumber(videoCount),
                  }),
                  icon: Video,
                },
              ].map((tab) => {
                const Icon = tab.icon;
                const active = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => {
                      setActiveTab(tab.id);
                      setLightboxIndex(null);
                    }}
                    className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold transition-all duration-200 cursor-pointer ${
                      active
                        ? "bg-gradient-to-r from-[#0D47A1] to-[#2196F3] text-white shadow-sm"
                        : "text-[#0D47A1] dark:text-[#90CAF9] hover:bg-[#E3F2FD]/70 dark:hover:bg-[#162C54]"
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Category Filter Strip */}
        {!loading && items.length > 0 && categories.length > 2 && (
          <div className="flex flex-wrap items-center gap-2">
            {categories.map((cat) => {
              const isSelected = selectedCategory === cat.key;
              return (
                <button
                  key={cat.key}
                  type="button"
                  onClick={() => {
                    setSelectedCategory(cat.key);
                    setLightboxIndex(null);
                  }}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-bold border transition-all duration-200 cursor-pointer ${
                    isSelected
                      ? "bg-[#0D47A1] dark:bg-[#2196F3] text-white border-[#0D47A1] dark:border-[#2196F3] shadow-2xs"
                      : "bg-white dark:bg-[#0F1F3D] text-[#0D47A1] dark:text-[#90CAF9] border-[#90CAF9]/70 dark:border-[#244785] hover:bg-[#E3F2FD] dark:hover:bg-[#162C54]"
                  }`}
                >
                  {cat.label}
                </button>
              );
            })}
          </div>
        )}

        {/* Content Grid */}
        {loading ? (
          <div className="py-16 flex flex-col items-center justify-center gap-3 text-xs font-semibold text-slate-500 dark:text-slate-400">
            <div className="w-11 h-11 rounded-2xl bg-white dark:bg-[#0F1F3D] border border-[#90CAF9]/70 dark:border-[#244785] flex items-center justify-center shadow-xs">
              <Loader2 className="w-5 h-5 animate-spin text-[#2196F3]" />
            </div>
            <span>{t("home.galleryLoading")}</span>
          </div>
        ) : filteredItems.length === 0 ? (
          <div className="rounded-3xl bg-white dark:bg-[#0F1F3D] border-2 border-dashed border-[#90CAF9] dark:border-[#244785] text-center py-14 px-6 max-w-xl mx-auto space-y-3 shadow-soft">
            <div className="w-14 h-14 rounded-2xl bg-[#E3F2FD] dark:bg-[#162C54] text-[#2196F3] dark:text-[#64B5F6] border border-[#90CAF9] dark:border-[#244785] flex items-center justify-center mx-auto">
              <Images className="w-7 h-7" />
            </div>
            <h3 className="text-lg font-extrabold text-[#0D47A1] dark:text-white">
              {t("home.galleryEmptyTitle")}
            </h3>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              {t("home.galleryEmptyDesc", { brand: t("brand.short") })}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-6 items-stretch">
            {filteredItems.map((item, idx) => {
              const patternPos = idx % 5;
              const isHeroFeature = patternPos === 0;
              const isNavySpotlight = patternPos === 1;

              const colSpanClass = isHeroFeature
                ? "md:col-span-2 lg:col-span-7"
                : isNavySpotlight
                ? "md:col-span-2 lg:col-span-5"
                : "md:col-span-1 lg:col-span-4";

              const displayTitle = getGalleryTitleLabel(
                getLocalizedText(item, "title", lang, ""),
                item,
                t
              );
              const displayDescription = getLocalizedText(item, "description", lang, "");
              const displayCategory = item.category
                ? getGalleryCategoryLabel(item.category, t)
                : "";

              if (isHeroFeature) {
                return (
                  <article
                    key={item._id || item.id || idx}
                    onClick={() => setLightboxIndex(idx)}
                    className={`${colSpanClass} group relative min-h-[300px] sm:min-h-[360px] rounded-3xl overflow-hidden border border-[#90CAF9]/80 dark:border-[#244785] shadow-[0_18px_45px_-15px_rgba(13,71,161,0.18)] cursor-pointer bg-[#072B66]`}
                  >
                    {item.type === "image" ? (
                      <img
                        src={item.url}
                        alt={displayTitle || t("home.galleryPhotoTag")}
                        loading="lazy"
                        className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                      />
                    ) : item.thumbnailUrl ? (
                      <img
                        src={item.thumbnailUrl}
                        alt={displayTitle || t("adminGallery.badgeYtVideo")}
                        loading="lazy"
                        className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                      />
                    ) : (
                      <div className="absolute inset-0 bg-gradient-to-br from-[#072B66] via-[#0D47A1] to-[#2196F3] flex items-center justify-center">
                        <Film className="w-16 h-16 text-white/25" />
                      </div>
                    )}

                    <div
                      aria-hidden="true"
                      className="absolute inset-0 bg-gradient-to-t from-[#072B66]/95 via-[#072B66]/35 to-black/15 transition-opacity duration-300"
                    />

                    <div className="relative z-10 p-5 sm:p-6 flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="px-3 py-1 rounded-full text-[11px] font-extrabold bg-[#2196F3] text-white shadow-sm">
                          {item.type === "image"
                            ? t("home.galleryFeaturedPhoto")
                            : item.provider === "facebook"
                            ? t("adminGallery.badgeFbVideo")
                            : t("adminGallery.badgeYtVideo")}
                        </span>
                        {displayCategory && (
                          <span className="px-3 py-1 rounded-full text-[11px] font-bold bg-white/95 dark:bg-[#0F1F3D]/95 text-[#0D47A1] dark:text-[#90CAF9] backdrop-blur-md">
                            {displayCategory}
                          </span>
                        )}
                      </div>

                      <span className="w-10 h-10 rounded-full bg-white/20 backdrop-blur-md border border-white/30 text-white flex items-center justify-center transition-transform duration-300 group-hover:scale-110 group-hover:bg-white group-hover:text-[#0D47A1]">
                        {item.type === "video" ? (
                          <Play className="w-4 h-4 fill-current ms-0.5" />
                        ) : (
                          <Maximize2 className="w-4 h-4" />
                        )}
                      </span>
                    </div>

                    <div className="absolute bottom-0 inset-x-0 z-10 p-5 sm:p-7 space-y-1.5">
                      <h3 className="text-lg sm:text-2xl font-extrabold text-white leading-snug group-hover:text-[#90CAF9] transition-colors line-clamp-1">
                        {displayTitle}
                      </h3>
                      {displayDescription && (
                        <p className="text-xs sm:text-sm text-[#E3F2FD]/85 line-clamp-2 max-w-2xl leading-relaxed">
                          {displayDescription}
                        </p>
                      )}
                    </div>
                  </article>
                );
              }

              if (isNavySpotlight) {
                return (
                  <article
                    key={item._id || item.id || idx}
                    onClick={() => setLightboxIndex(idx)}
                    className={`${colSpanClass} group relative rounded-3xl bg-gradient-to-br from-[#072B66] via-[#0D47A1] to-[#1565C0] dark:from-[#0A1E46] dark:via-[#0F2F6B] dark:to-[#15418D] text-white p-5 sm:p-6 shadow-[0_18px_45px_-15px_rgba(13,71,161,0.28)] dark:border dark:border-[#244785] cursor-pointer flex flex-col justify-between overflow-hidden transition-all duration-300 hover:-translate-y-1`}
                  >
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 opacity-15 bg-lattice"
                    />

                    <div className="relative space-y-4">
                      <div className="relative aspect-video rounded-2xl overflow-hidden border border-white/20 bg-[#072B66] shadow-md">
                        {item.type === "image" ? (
                          <img
                            src={item.url}
                            alt={displayTitle || t("home.galleryPhotoTag")}
                            loading="lazy"
                            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                          />
                        ) : item.thumbnailUrl ? (
                          <img
                            src={item.thumbnailUrl}
                            alt={displayTitle || t("adminGallery.badgeYtVideo")}
                            loading="lazy"
                            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                          />
                        ) : (
                          <div className="w-full h-full flex flex-col items-center justify-center text-white p-4 text-center">
                            <Video className="w-9 h-9 text-[#90CAF9] mb-1.5" />
                            <span className="text-xs font-extrabold uppercase tracking-wider">
                              {item.provider === "facebook"
                                ? t("adminGallery.badgeFbVideo")
                                : t("adminGallery.badgeYtVideo")}
                            </span>
                          </div>
                        )}

                        <div className="absolute inset-0 bg-slate-950/20 group-hover:bg-slate-950/40 transition flex items-center justify-center">
                          <span
                            className={`w-11 h-11 rounded-full bg-white text-[#0D47A1] flex items-center justify-center shadow-lg transition-transform duration-300 ${
                              item.type === "video"
                                ? "scale-100 group-hover:scale-110"
                                : "opacity-0 scale-90 group-hover:opacity-100 group-hover:scale-100"
                            }`}
                          >
                            {item.type === "video" ? (
                              <Play className="w-4 h-4 fill-[#0D47A1] ms-0.5" />
                            ) : (
                              <Eye className="w-4 h-4" />
                            )}
                          </span>
                        </div>
                      </div>

                      <div className="space-y-2">
                        <div className="flex items-center gap-2">
                          <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-[#2196F3] text-white">
                            {item.type === "image"
                              ? t("home.galleryPhotoTag")
                              : item.provider === "facebook"
                              ? "Facebook"
                              : "YouTube"}
                          </span>
                          {displayCategory && (
                            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-semibold bg-white/15 text-[#E3F2FD] border border-white/15">
                              {displayCategory}
                            </span>
                          )}
                        </div>

                        <h3 className="text-base sm:text-lg font-extrabold text-white leading-snug line-clamp-1 group-hover:text-[#90CAF9] transition-colors">
                          {displayTitle}
                        </h3>
                        {displayDescription && (
                          <p className="text-xs text-[#E3F2FD]/85 line-clamp-2 leading-relaxed">
                            {displayDescription}
                          </p>
                        )}
                      </div>
                    </div>
                  </article>
                );
              }

              return (
                <article
                  key={item._id || item.id || idx}
                  onClick={() => setLightboxIndex(idx)}
                  className={`${colSpanClass} group bg-white dark:bg-[#0F1F3D] rounded-3xl border border-[#90CAF9]/70 dark:border-[#1E3A6D] p-4 shadow-[0_14px_32px_-15px_rgba(13,71,161,0.12)] dark:shadow-black/30 hover:border-[#2196F3] dark:hover:border-[#42A5F5] hover:shadow-[0_20px_40px_-15px_rgba(33,150,243,0.2)] transition-all duration-300 hover:-translate-y-1 cursor-pointer flex flex-col justify-between`}
                >
                  <div>
                    <div className="relative aspect-video rounded-2xl bg-[#E3F2FD]/60 dark:bg-[#13264A] overflow-hidden border border-[#90CAF9]/40 dark:border-[#244785]">
                      {item.type === "image" ? (
                        <img
                          src={item.url}
                          alt={displayTitle || t("home.galleryPhotoTag")}
                          loading="lazy"
                          className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                        />
                      ) : item.thumbnailUrl ? (
                        <img
                          src={item.thumbnailUrl}
                          alt={displayTitle || t("adminGallery.badgeYtVideo")}
                          loading="lazy"
                          className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                        />
                      ) : (
                        <div className="w-full h-full bg-gradient-to-br from-[#0D47A1] via-[#1355BD] to-[#2196F3] flex flex-col items-center justify-center text-white p-4 text-center">
                          <Video className="w-9 h-9 text-[#E3F2FD] mb-1.5" />
                          <span className="text-[11px] font-extrabold tracking-wide uppercase">
                            {item.provider === "facebook"
                              ? t("adminGallery.badgeFbVideo")
                              : t("adminGallery.badgeYtVideo")}
                          </span>
                        </div>
                      )}

                      <div className="absolute top-2.5 start-2.5 flex items-center gap-1.5">
                        <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-[#0D47A1]/90 text-white backdrop-blur-xs">
                          {item.type === "image"
                            ? t("home.galleryPhotoTag")
                            : item.provider === "facebook"
                            ? "Facebook"
                            : "YouTube"}
                        </span>
                        {displayCategory && (
                          <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-white/95 dark:bg-[#0F1F3D]/95 text-[#0D47A1] dark:text-[#90CAF9] backdrop-blur-xs">
                            {displayCategory}
                          </span>
                        )}
                      </div>

                      <div
                        className={`absolute inset-0 flex items-center justify-center transition ${
                          item.type === "video"
                            ? "bg-slate-950/25 group-hover:bg-[#0D47A1]/45"
                            : "bg-[#0D47A1]/0 group-hover:bg-[#0D47A1]/35"
                        }`}
                      >
                        <span
                          className={`w-11 h-11 rounded-full bg-white text-[#0D47A1] flex items-center justify-center shadow-lg transition transform ${
                            item.type === "video"
                              ? "scale-100 group-hover:scale-110"
                              : "opacity-0 scale-90 group-hover:opacity-100 group-hover:scale-100"
                          }`}
                        >
                          {item.type === "video" ? (
                            <Play className="w-4 h-4 fill-[#0D47A1] ms-0.5" />
                          ) : (
                            <Eye className="w-4 h-4" />
                          )}
                        </span>
                      </div>
                    </div>

                    <div className="pt-4 px-1 space-y-1.5">
                      <h3 className="text-sm sm:text-base font-extrabold text-[#0D47A1] dark:text-white line-clamp-1 group-hover:text-[#2196F3] dark:group-hover:text-[#64B5F6] transition-colors">
                        {displayTitle}
                      </h3>
                      {displayDescription && (
                        <p className="text-xs text-slate-600 dark:text-slate-300 line-clamp-2 leading-relaxed">
                          {displayDescription}
                        </p>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>

      {/* Lightbox Modal */}
      {activeLightboxItem && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={
            getGalleryTitleLabel(
              getLocalizedText(activeLightboxItem, "title", lang, ""),
              activeLightboxItem,
              t
            ) || t("home.galleryPreviewAria")
          }
          className="fixed inset-0 z-[70] bg-slate-950/85 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6 print:hidden"
          onClick={() => setLightboxIndex(null)}
        >
          <div
            className="bg-white dark:bg-[#0F1F3D] rounded-3xl border border-[#90CAF9]/80 dark:border-[#244785] max-w-4xl w-full overflow-hidden shadow-2xl relative"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-4 bg-gradient-to-r from-[#F4F9FF] to-white dark:from-[#13264A] dark:to-[#0F1F3D] border-b border-[#90CAF9]/40 dark:border-[#1E3A6D] flex items-center justify-between gap-3">
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-bold text-[#0D47A1] dark:text-[#90CAF9] bg-[#E3F2FD] dark:bg-[#162C54] border border-[#90CAF9]/70 dark:border-[#244785] px-2.5 py-0.5 rounded-full">
                    {getGalleryCategoryLabel(activeLightboxItem.category, t)}
                  </span>
                  <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                    {formatNumber(lightboxIndex + 1)} /{" "}
                    {formatNumber(filteredItems.length)}
                  </span>
                </div>
                <h3 className="text-sm sm:text-base font-extrabold text-[#0D47A1] dark:text-white truncate mt-1">
                  {getGalleryTitleLabel(
                    getLocalizedText(activeLightboxItem, "title", lang, ""),
                    activeLightboxItem,
                    t
                  )}
                </h3>
              </div>

              <button
                type="button"
                onClick={() => setLightboxIndex(null)}
                aria-label={t("common.close")}
                className="p-2 rounded-xl text-slate-500 dark:text-slate-300 hover:text-[#0D47A1] dark:hover:text-white hover:bg-[#E3F2FD] dark:hover:bg-[#162C54] transition cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="relative bg-slate-950 flex items-center justify-center">
              {activeLightboxItem.type === "image" ? (
                <img
                  src={activeLightboxItem.url}
                  alt={activeLightboxItem.title}
                  className="max-h-[68vh] w-auto object-contain"
                />
              ) : (
                <div className="w-full aspect-video">
                  <iframe
                    src={activeLightboxItem.embedUrl}
                    title={activeLightboxItem.title}
                    className="w-full h-full border-0"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                    allowFullScreen
                  />
                </div>
              )}

              {filteredItems.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={() =>
                      setLightboxIndex(
                        (lightboxIndex - 1 + filteredItems.length) %
                          filteredItems.length
                      )
                    }
                    aria-label={t("home.galleryPrev")}
                    className="absolute start-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/95 hover:bg-white text-[#0D47A1] flex items-center justify-center shadow-lg transition cursor-pointer"
                  >
                    <ChevronLeft className="w-5 h-5 rtl:rotate-180" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setLightboxIndex(
                        (lightboxIndex + 1) % filteredItems.length
                      )
                    }
                    aria-label={t("home.galleryNext")}
                    className="absolute end-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/95 hover:bg-white text-[#0D47A1] flex items-center justify-center shadow-lg transition cursor-pointer"
                  >
                    <ChevronRight className="w-5 h-5 rtl:rotate-180" />
                  </button>
                </>
              )}
            </div>

            <div className="px-5 py-3.5 bg-white dark:bg-[#0F1F3D] flex flex-wrap items-center justify-between gap-3">
              <p className="text-xs text-slate-600 dark:text-slate-300">
                {getLocalizedText(activeLightboxItem, "description", lang, "") ||
                  t("home.galleryFallbackDesc", { brand: t("brand.name") })}
              </p>
              <a
                href={activeLightboxItem.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#90CAF9] dark:border-[#244785] bg-[#F4F9FF] dark:bg-[#13264A] hover:bg-[#E3F2FD] dark:hover:bg-[#1A3566] text-[#0D47A1] dark:text-[#90CAF9] font-bold py-1.5 px-3.5 text-[11px] transition"
              >
                <span>{t("home.galleryOpenOriginal")}</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
