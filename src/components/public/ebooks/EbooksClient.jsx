"use client";
/* eslint-disable @next/next/no-img-element */

import { useState, useMemo } from "react";
import {
  Search,
  BookOpen,
  Download,
  Eye,
  Sparkles,
  FileText,
  X,
  CheckCircle2,
  Library,
} from "lucide-react";
import { toast } from "react-toastify";
import { buildApiUrl } from "@/lib/api-client";
import {
  getEbookCategoryKey,
  getEbookCategoryLabel,
  matchesEbookCategory,
} from "@/lib/ebook-categories";
import { getLocalizedText } from "@/lib/localized-content";
import { useLanguage } from "@/context/LanguageContext";

export default function EbooksClient({ initialEbooks = [] }) {
  const { lang, t, formatNumber } = useLanguage();
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("__all__");
  const [activeBook, setActiveBook] = useState(null);

  const padNum = (n) => formatNumber(n < 10 ? `0${n}` : `${n}`);

  const defaultEbooks = useMemo(
    () => [
      {
        id: "book-1",
        numLabel: padNum(1),
        title: t("home.fallbackBook1Title"),
        author: t("brand.chairmanName"),
        pages: t("home.fallbackBook1Pages"),
        price: t("home.freeLabel"),
        category: "Tajweed & Makhraj",
        description: t("home.fallbackBook1Desc"),
        image:
          "https://images.unsplash.com/photo-1609599006353-e629aaabfeae?q=80&w=600&auto=format&fit=crop",
        isSpotlight: true,
      },
      {
        id: "book-2",
        numLabel: padNum(2),
        title: t("home.fallbackBook2Title"),
        author: t("brand.chairmanName"),
        pages: t("home.fallbackBook2Pages"),
        price: t("home.freeLabel"),
        category: "Dua & Dhikr",
        description: t("home.fallbackBook2Desc"),
        image:
          "https://images.unsplash.com/photo-1585036156171-384164a8c675?q=80&w=600&auto=format&fit=crop",
      },
      {
        id: "book-3",
        numLabel: padNum(3),
        title: t("home.fallbackBook3Title"),
        author: t("brand.chairmanName"),
        pages: t("home.fallbackBook3Pages"),
        price: t("home.freeLabel"),
        category: "Quranic Practice",
        description: t("home.fallbackBook3Desc"),
        image:
          "https://images.unsplash.com/photo-1542816417-0983c9c9ad53?q=80&w=600&auto=format&fit=crop",
        isTinted: true,
      },
      {
        id: "book-4",
        numLabel: padNum(4),
        title: t("home.fallbackBook4Title"),
        author: t("brand.chairmanName"),
        pages: t("home.fallbackBook4Pages"),
        price: t("home.freeLabel"),
        category: "Recitation & Etiquette",
        description: t("home.fallbackBook4Desc"),
        image:
          "https://images.unsplash.com/photo-1519817650390-64a93db51149?q=80&w=600&auto=format&fit=crop",
      },
    ],
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [t, formatNumber]
  );

  const handleDownloadBook = (book) => {
    const rawUrl = String(book?.pdfUrl || book?.downloadUrl || "").trim();
    const id = String(book?._id || book?.id || "");
    const targetUrl =
      rawUrl && /^[a-fA-F0-9]{24}$/.test(id)
        ? buildApiUrl(`/api/ebooks/${encodeURIComponent(id)}/download`)
        : rawUrl;
    if (targetUrl) {
      window.open(targetUrl, "_blank", "noopener,noreferrer");
      toast.success(t("ebooks.openedPdfToast", { title: book.title }));
    } else {
      toast.info(t("ebooks.comingSoonToast", { title: book.title }));
    }
  };

  const ebooks = useMemo(() => {
    if (Array.isArray(initialEbooks) && initialEbooks.length > 0) {
      return initialEbooks.map((b, idx) => ({
        ...b,
        id: String(b._id || b.id || `ebook-${idx}`),
        numLabel: padNum(idx + 1),
        title: getLocalizedText(b, "title", lang, t("nav.ebooks")),
        author: getLocalizedText(
          b,
          "author",
          lang,
          `${t("brand.short")} ${t("adminEbooks.defaultAuthor")}`
        ),
        pages:
          getLocalizedText(b, "pages", lang, "") ||
          (b.fileSize ? `PDF • ${b.fileSize}` : "Digital PDF"),
        fileSize: b.fileSize || "",
        pdfUrl: b.pdfUrl || b.downloadUrl || "",
        price: b.price || t("home.freeLabel"),
        category: b.category || "Quran Studies",
        description: getLocalizedText(b, "description", lang, ""),
        image:
          b.coverImage ||
          b.image ||
          "https://images.unsplash.com/photo-1609599006353-e629aaabfeae?q=80&w=600&auto=format&fit=crop",
        isSpotlight: idx === 0,
      }));
    }
    return defaultEbooks;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialEbooks, defaultEbooks, lang, t, formatNumber]);

  const categories = useMemo(() => {
    const seenKeys = new Set();
    const list = [{ key: "__all__", label: t("common.all") }];
    ebooks.forEach((b) => {
      const rawCat = String(b.category || "").trim();
      if (!rawCat) return;
      const dedupeKey = getEbookCategoryKey(rawCat) || rawCat.toLowerCase();
      if (seenKeys.has(dedupeKey)) return;
      seenKeys.add(dedupeKey);
      list.push({ key: rawCat, label: getEbookCategoryLabel(rawCat, t) });
    });
    return list;
  }, [ebooks, t]);

  const filtered = useMemo(() => {
    const q = searchTerm.toLowerCase();
    return ebooks.filter((b) => {
      const displayCategory = getEbookCategoryLabel(b.category, t);
      const matchesSearch =
        b.title.toLowerCase().includes(q) ||
        b.author.toLowerCase().includes(q) ||
        b.category.toLowerCase().includes(q) ||
        displayCategory.toLowerCase().includes(q);
      const matchesCat = matchesEbookCategory(b.category, selectedCategory);
      return matchesSearch && matchesCat;
    });
  }, [ebooks, searchTerm, selectedCategory, t]);

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#F4F9FF] via-white to-[#E3F2FD]/45 dark:from-[#081226] dark:via-[#0B1730] dark:to-[#0F1F3D] font-bornomala transition-colors duration-200">
      {/* UPPER DARK ARCHITECTURAL HERO BAND */}
      <section className="relative overflow-hidden bg-gradient-to-br from-[#072B66] via-[#0D47A1] to-[#1565C0] dark:from-[#04112B] dark:via-[#081D45] dark:to-[#0D3270] text-white pt-12 pb-28 sm:pt-16 sm:pb-32">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-15 bg-lattice"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 end-1/4 h-80 w-80 rounded-full bg-[#2196F3]/30 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute bottom-0 start-10 h-64 w-64 rounded-full bg-[#90CAF9]/15 blur-3xl"
        />

        <div className="relative max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="inline-flex items-center gap-2 rounded-full bg-white/10 backdrop-blur-md border border-white/20 px-4 py-1.5 text-xs font-bold text-[#90CAF9] mb-4">
            <Library className="w-3.5 h-3.5" />
            <span>{t("ebooks.badge")}</span>
          </div>

          <h1 className="text-2xl sm:text-4xl lg:text-[44px] font-extrabold tracking-tight leading-[1.2] text-white">
            {t("brand.short")}{" "}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#90CAF9] to-white">
              {t("ebooks.title")}
            </span>
          </h1>

          <p className="mt-3.5 text-xs sm:text-base text-[#E3F2FD]/90 max-w-2xl mx-auto leading-relaxed">
            {t("ebooks.subtitle")}
          </p>
        </div>
      </section>

      {/* OVERLAPPING FLOATING SEARCH & FILTER DOCK */}
      <div id="ebooks-filter" className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 -mt-16 sm:-mt-20 scroll-mt-28">
        <div className="rounded-3xl bg-white dark:bg-[#0F1F3D] border border-[#90CAF9]/80 dark:border-[#244785] p-5 sm:p-6 shadow-[0_18px_40px_-15px_rgba(13,71,161,0.16)] dark:shadow-black/40 space-y-4">
          <div className="flex flex-col md:flex-row items-stretch md:items-center gap-3.5">
            <div className="relative flex-1">
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder={t("ebooks.searchPlaceholder")}
                className="w-full rounded-2xl border border-[#90CAF9] dark:border-[#244785] bg-[#F4F9FF]/60 dark:bg-[#13264A] focus:bg-white dark:focus:bg-[#162C54] ps-11 pe-4 py-3 text-xs sm:text-sm text-slate-800 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:border-[#2196F3] focus:ring-2 focus:ring-[#2196F3]/20 transition"
              />
              <Search className="w-4 h-4 text-[#2196F3] absolute start-4 top-1/2 -translate-y-1/2" />
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              {categories.map((cat) => {
                const isActive = selectedCategory === cat.key;
                return (
                  <button
                    key={cat.key}
                    type="button"
                    onClick={() => setSelectedCategory(cat.key)}
                    className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all duration-200 cursor-pointer ${
                      isActive
                        ? "bg-[#0D47A1] dark:bg-[#2196F3] text-white shadow-xs"
                        : "bg-[#F4F9FF] dark:bg-[#13264A] text-[#0D47A1] dark:text-[#90CAF9] border border-[#90CAF9]/70 dark:border-[#244785] hover:bg-[#E3F2FD] dark:hover:bg-[#1A3566]"
                    }`}
                  >
                    {cat.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* MAIN CONTENT SECTION */}
      <div id="ebooks-library" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-18 space-y-10 scroll-mt-24">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-6 border-b border-[#90CAF9]/50 dark:border-[#1E3A6D]">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 rounded-full bg-white dark:bg-[#162C54] border border-[#90CAF9]/80 dark:border-[#244785] px-3.5 py-1 text-xs font-bold text-[#0D47A1] dark:text-[#90CAF9] shadow-2xs">
              <Sparkles className="w-3.5 h-3.5 text-[#2196F3]" />
              <span>{t("ebooks.sectionBadge")}</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0D47A1] dark:text-white tracking-tight">
              {t("ebooks.sectionTitleStart")}{" "}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#0D47A1] to-[#2196F3] dark:from-[#64B5F6] dark:to-[#90CAF9]">
                {t("ebooks.sectionTitleHighlight")}
              </span>
            </h2>
          </div>

          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 max-w-md lg:text-end">
            {t("ebooks.sectionSubtitle")}
          </p>
        </div>

        {filtered.length === 0 ? (
          <div className="rounded-3xl bg-white dark:bg-[#0F1F3D] border-2 border-dashed border-[#90CAF9] dark:border-[#244785] p-12 text-center max-w-lg mx-auto space-y-3 shadow-soft">
            <BookOpen className="w-10 h-10 text-[#2196F3] mx-auto" />
            <h3 className="text-lg font-extrabold text-[#0D47A1] dark:text-white">
              {t("ebooks.noMatchTitle")}
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-300">
              {t("ebooks.noMatchDesc")}
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchTerm("");
                setSelectedCategory("__all__");
              }}
              className="btn-outline text-xs mt-2"
            >
              {t("ebooks.viewAllBtn")}
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-stretch">
            {filtered.map((book) => {
              const isFree =
                !book.price ||
                book.price.includes("ফ্রি") ||
                book.price.includes("مجاني") ||
                book.price.toLowerCase().includes("free");

              if (
                book.isSpotlight &&
                selectedCategory === "__all__" &&
                !searchTerm
              ) {
                return (
                  <article
                    key={book.id}
                    className="lg:col-span-12 group relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#072B66] via-[#0D47A1] to-[#1565C0] dark:from-[#0A1E46] dark:via-[#0F2F6B] dark:to-[#15418D] text-white shadow-[0_20px_50px_-15px_rgba(13,71,161,0.3)] dark:border dark:border-[#244785] transition-all duration-300 hover:-translate-y-1"
                  >
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 opacity-15 bg-lattice"
                    />
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute -bottom-20 -end-20 h-72 w-72 rounded-full bg-[#2196F3]/35 blur-3xl"
                    />

                    <div className="relative grid grid-cols-1 lg:grid-cols-12 items-center gap-6 p-6 sm:p-8 lg:p-10">
                      <div className="lg:col-span-4 flex justify-center">
                        <div className="relative w-40 h-56 sm:w-44 sm:h-60 rounded-r-xl rounded-l-xs shadow-[12px_18px_30px_-8px_rgba(0,0,0,0.45)] overflow-hidden border border-white/25 transition-transform duration-300 group-hover:-translate-y-1.5 group-hover:rotate-1">
                          <img
                            src={book.image}
                            alt={book.title}
                            className="w-full h-full object-cover"
                          />
                          <div
                            aria-hidden="true"
                            className="absolute inset-y-0 left-0 w-3.5 bg-gradient-to-r from-black/50 via-white/25 to-transparent pointer-events-none"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-[#072B66]/90 via-transparent to-transparent flex items-end p-3.5">
                            <span className="text-xs font-extrabold text-white leading-snug">
                              {book.title}
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="lg:col-span-8 space-y-5 text-center lg:text-start">
                        <div className="flex flex-wrap items-center justify-center lg:justify-start gap-2.5">
                          <span className="rounded-lg bg-white/15 px-3 py-1 text-xs font-extrabold text-[#90CAF9]">
                            {t("ebooks.featuredLabel", { num: book.numLabel })}
                          </span>
                          <span className="rounded-full bg-[#2196F3] px-3 py-1 text-[11px] font-bold text-white">
                            {getEbookCategoryLabel(book.category, t)}
                          </span>
                          <span className="inline-flex items-center gap-1 rounded-full bg-white/10 border border-white/20 px-3 py-1 text-[11px] font-semibold text-[#E3F2FD]">
                            <FileText className="w-3 h-3 text-[#90CAF9]" />
                            <span>{book.pages}</span>
                          </span>
                        </div>

                        <div className="space-y-2">
                          <h3 className="text-2xl sm:text-3xl font-extrabold text-white leading-snug">
                            {book.title}
                          </h3>
                          <p className="text-xs sm:text-sm font-semibold text-[#90CAF9]">
                            {t("ebooks.authorEditorLabel")}: {book.author}
                          </p>
                          <p className="text-xs sm:text-sm text-[#E3F2FD]/90 max-w-2xl mx-auto lg:mx-0 leading-relaxed pt-1">
                            {book.description}
                          </p>
                        </div>

                        <div className="pt-4 border-t border-white/15 flex flex-wrap items-center justify-center lg:justify-between gap-4">
                          <div>
                            <span className="text-[11px] text-[#90CAF9] block">
                              {t("home.priceLabel")}
                            </span>
                            <span className="text-xl sm:text-2xl font-extrabold text-white">
                              {isFree ? t("home.freeLabel") : book.price}
                            </span>
                          </div>

                          <div className="flex flex-wrap items-center gap-3">
                            <button
                              type="button"
                              onClick={() => setActiveBook(book)}
                              className="inline-flex items-center gap-2 rounded-xl border border-white/30 bg-white/10 backdrop-blur-xs hover:bg-white/20 px-5 py-3 text-xs sm:text-sm font-bold text-white transition cursor-pointer"
                            >
                              <Eye className="w-4 h-4 text-[#90CAF9]" />
                              <span>{t("ebooks.readSampleBtn")}</span>
                            </button>

                            <button
                              type="button"
                              onClick={() => handleDownloadBook(book)}
                              className="inline-flex items-center gap-2 rounded-xl bg-white dark:bg-[#2196F3] hover:bg-[#E3F2FD] dark:hover:bg-[#1976D2] px-6 py-3 text-xs sm:text-sm font-extrabold text-[#0D47A1] dark:text-white shadow-lg transition cursor-pointer"
                            >
                              <Download className="w-4 h-4 text-[#2196F3] dark:text-white" />
                              <span>
                                {book.pdfUrl
                                  ? t("ebooks.downloadBtn")
                                  : t("ebooks.collectBtn")}
                              </span>
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  </article>
                );
              }

              const isTinted = book.isTinted;
              return (
                <article
                  key={book.id}
                  className={`lg:col-span-4 group rounded-3xl overflow-hidden border shadow-[0_18px_40px_-15px_rgba(13,71,161,0.14)] dark:shadow-black/30 hover:border-[#2196F3] transition-all duration-200 hover:-translate-y-1 flex flex-col justify-between ${
                    isTinted
                      ? "bg-[#F4F9FF] dark:bg-[#13264A] border-[#90CAF9]/80 dark:border-[#244785]"
                      : "bg-white dark:bg-[#0F1F3D] border-[#90CAF9]/70 dark:border-[#1E3A6D]"
                  }`}
                >
                  <div>
                    <div
                      className={`relative h-56 p-6 flex items-center justify-center overflow-hidden border-b border-[#90CAF9]/35 dark:border-[#1E3A6D] ${
                        isTinted
                          ? "bg-gradient-to-b from-[#E3F2FD]/80 to-[#F4F9FF] dark:from-[#162C54] dark:to-[#13264A]"
                          : "bg-gradient-to-b from-[#E3F2FD]/65 to-white dark:from-[#162C54] dark:to-[#0F1F3D]"
                      }`}
                    >
                      <span className="absolute top-3.5 start-3.5 rounded-full bg-white/95 dark:bg-[#0F1F3D]/95 border border-[#90CAF9]/70 dark:border-[#244785] px-2.5 py-0.5 text-[10px] font-extrabold text-[#0D47A1] dark:text-[#90CAF9]">
                        {getEbookCategoryLabel(book.category, t)}
                      </span>

                      <span className="absolute top-3.5 end-3.5 rounded-lg bg-[#0D47A1] dark:bg-[#2196F3] px-2 py-0.5 text-[10px] font-extrabold text-white">
                        {book.numLabel}
                      </span>

                      <div
                        onClick={() => setActiveBook(book)}
                        className="relative mt-2 w-32 h-44 rounded-r-lg rounded-l-xs shadow-[10px_14px_24px_-6px_rgba(7,43,102,0.32)] transition-transform duration-300 group-hover:-translate-y-1.5 group-hover:rotate-1 overflow-hidden cursor-pointer bg-[#0D47A1]"
                      >
                        <img
                          src={book.image}
                          alt={book.title}
                          className="w-full h-full object-cover"
                        />
                        <div
                          aria-hidden="true"
                          className="absolute inset-y-0 left-0 w-3 bg-gradient-to-r from-black/45 via-white/25 to-transparent pointer-events-none"
                        />
                      </div>
                    </div>

                    <div className="p-6 pb-4 space-y-2">
                      <div className="flex items-center gap-1.5 text-[11px] font-bold text-[#2196F3] dark:text-[#64B5F6]">
                        <FileText className="w-3.5 h-3.5 shrink-0" />
                        <span>{book.pages}</span>
                      </div>

                      <h3 className="font-extrabold text-base sm:text-lg text-[#0D47A1] dark:text-white line-clamp-1 group-hover:text-[#2196F3] dark:group-hover:text-[#64B5F6] transition-colors">
                        {book.title}
                      </h3>

                      <p className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                        {book.author}
                      </p>

                      <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2 leading-relaxed pt-0.5">
                        {book.description}
                      </p>
                    </div>
                  </div>

                  <div
                    className={`px-6 py-4 border-t border-[#90CAF9]/45 dark:border-[#1E3A6D] flex items-center justify-between gap-2 ${
                      isTinted
                        ? "bg-white dark:bg-[#0F1F3D]"
                        : "bg-[#F4F9FF]/80 dark:bg-[#13264A]"
                    }`}
                  >
                    <div>
                      <span className="text-[10px] font-semibold text-slate-500 dark:text-slate-400 block">
                        {t("home.priceLabel")}
                      </span>
                      <span
                        className={`font-extrabold text-base ${
                          isFree
                            ? "text-emerald-600 dark:text-emerald-400"
                            : "text-[#0D47A1] dark:text-white"
                        }`}
                      >
                        {isFree ? t("home.freeLabel") : book.price}
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setActiveBook(book)}
                        className="p-2 rounded-xl border border-[#90CAF9]/80 dark:border-[#244785] bg-white dark:bg-[#0F1F3D] text-[#0D47A1] dark:text-[#90CAF9] hover:text-[#2196F3] hover:bg-[#E3F2FD] dark:hover:bg-[#162C54] transition cursor-pointer"
                        title={t("ebooks.readSampleBtn")}
                      >
                        <Eye className="w-4 h-4" />
                      </button>

                      <button
                        type="button"
                        onClick={() => handleDownloadBook(book)}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#0D47A1] to-[#2196F3] px-3.5 py-2 text-xs font-bold text-white shadow-xs hover:shadow-md transition cursor-pointer"
                      >
                        <Download className="w-3.5 h-3.5" />
                        <span>
                          {book.pdfUrl
                            ? t("ebooks.downloadBtn")
                            : t("ebooks.collectBtn")}
                        </span>
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>

      {/* Preview Modal */}
      {activeBook && (
        <div
          onClick={() => setActiveBook(null)}
          className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="rounded-3xl bg-white dark:bg-[#0F1F3D] border border-[#90CAF9]/80 dark:border-[#244785] max-w-lg w-full overflow-hidden shadow-2xl"
          >
            <div className="px-6 py-4 bg-gradient-to-r from-[#072B66] via-[#0D47A1] to-[#1565C0] text-white flex items-center justify-between gap-3">
              <div className="min-w-0">
                <span className="text-[10px] font-bold text-[#90CAF9] uppercase tracking-wider block">
                  {t("ebooks.samplePreviewTag")} •{" "}
                  {getEbookCategoryLabel(activeBook.category, t)}
                </span>
                <h3 className="text-base sm:text-lg font-extrabold truncate mt-0.5">
                  {activeBook.title}
                </h3>
              </div>

              <button
                type="button"
                onClick={() => setActiveBook(null)}
                className="p-1.5 rounded-xl bg-white/15 hover:bg-white/25 text-white transition cursor-pointer"
                aria-label={t("common.close")}
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 space-y-4">
              <div className="rounded-2xl bg-[#F4F9FF] dark:bg-[#13264A] border border-[#90CAF9]/70 dark:border-[#244785] p-4 text-xs leading-relaxed space-y-2.5 text-slate-700 dark:text-slate-200">
                <p className="font-extrabold text-[#0D47A1] dark:text-white text-sm">
                  {t("ebooks.bookInfoHeading")}
                </p>
                <div className="flex flex-wrap items-center gap-2 text-[11px]">
                  <span className="rounded-full bg-white dark:bg-[#0F1F3D] border border-[#90CAF9]/70 dark:border-[#244785] px-2.5 py-0.5 font-bold text-[#072B66] dark:text-[#90CAF9]">
                    {t("home.authorLabel")}: {activeBook.author}
                  </span>
                  {activeBook.pages && (
                    <span className="rounded-full bg-white dark:bg-[#0F1F3D] border border-[#90CAF9]/70 dark:border-[#244785] px-2.5 py-0.5 font-bold text-[#0D47A1] dark:text-[#90CAF9]">
                      {activeBook.pages}
                    </span>
                  )}
                  {activeBook.fileSize && (
                    <span className="rounded-full bg-white dark:bg-[#0F1F3D] border border-[#90CAF9]/70 dark:border-[#244785] px-2.5 py-0.5 font-bold text-[#072B66] dark:text-[#90CAF9] font-ubuntu-sans">
                      {activeBook.fileSize}
                    </span>
                  )}
                </div>
                {activeBook.description ? (
                  <p className="text-slate-700 dark:text-slate-300 leading-relaxed pt-1">
                    {activeBook.description}
                  </p>
                ) : (
                  <div className="space-y-1.5">
                    <p className="flex items-center gap-2">
                      <CheckCircle2 className="w-3.5 h-3.5 text-[#2196F3] shrink-0" />
                      <span>{t("ebooks.defaultBullet1")}</span>
                    </p>
                    <p className="flex items-center gap-2">
                      <CheckCircle2 className="w-3.5 h-3.5 text-[#2196F3] shrink-0" />
                      <span>{t("ebooks.defaultBullet2")}</span>
                    </p>
                    <p className="flex items-center gap-2">
                      <CheckCircle2 className="w-3.5 h-3.5 text-[#2196F3] shrink-0" />
                      <span>{t("ebooks.defaultBullet3")}</span>
                    </p>
                  </div>
                )}
                <p className="text-emerald-700 dark:text-emerald-400 font-bold pt-2 border-t border-[#90CAF9]/40 dark:border-[#1E3A6D]">
                  {t("ebooks.modalFooterNote")}
                </p>
              </div>

              <div className="flex justify-end gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => setActiveBook(null)}
                  className="btn-outline"
                >
                  {t("common.close")}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    handleDownloadBook(activeBook);
                    setActiveBook(null);
                  }}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#0D47A1] to-[#2196F3] px-5 py-2.5 text-xs font-bold text-white shadow-md cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>{t("ebooks.readDownload")}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
