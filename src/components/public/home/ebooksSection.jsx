"use client";
/* eslint-disable @next/next/no-img-element */

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  ChevronRight,
  BookOpen,
  Eye,
  Sparkles,
  ArrowUpRight,
  Download,
  FileText,
  X,
  ExternalLink,
} from "lucide-react";
import { buildApiUrl } from "@/lib/api-client";
import { getEbookCategoryLabel } from "@/lib/ebook-categories";
import { getLocalizedText } from "@/lib/localized-content";
import { useLanguage } from "@/context/LanguageContext";

const DEFAULT_COVER =
  "https://images.unsplash.com/photo-1609599006353-e629aaabfeae?q=80&w=600&auto=format&fit=crop";

function resolveEbookDownloadHref(book) {
  if (!book?.pdfUrl) return "";
  const id = String(book.id || book._id || "");
  if (/^[a-fA-F0-9]{24}$/.test(id)) {
    return buildApiUrl(`/api/ebooks/${encodeURIComponent(id)}/download`);
  }
  return book.pdfUrl;
}

export default function EbooksSection({ initialEbooks = [] }) {
  const { lang, t } = useLanguage();
  const [previewBook, setPreviewBook] = useState(null);

  const authorName = t("brand.chairmanName");

  const fallbackEbooks = useMemo(
    () => [
      {
        id: "book-1",
        title: t("home.fallbackBook1Title"),
        category: "Tajweed & Makhraj",
        pages: t("home.fallbackBook1Pages"),
        author: authorName,
        price: t("home.freeLabel"),
        description: t("home.fallbackBook1Desc"),
        image:
          "https://images.unsplash.com/photo-1609599006353-e629aaabfeae?q=80&w=600&auto=format&fit=crop",
        pdfUrl: "",
      },
      {
        id: "book-2",
        title: t("home.fallbackBook2Title"),
        category: "Dua & Dhikr",
        pages: t("home.fallbackBook2Pages"),
        author: authorName,
        price: t("home.freeLabel"),
        description: t("home.fallbackBook2Desc"),
        image:
          "https://images.unsplash.com/photo-1585036156171-384164a8c675?q=80&w=600&auto=format&fit=crop",
        pdfUrl: "",
      },
      {
        id: "book-3",
        title: t("home.fallbackBook3Title"),
        category: "Quranic Practice",
        pages: t("home.fallbackBook3Pages"),
        author: authorName,
        price: t("home.freeLabel"),
        description: t("home.fallbackBook3Desc"),
        image:
          "https://images.unsplash.com/photo-1542816417-0983c9c9ad53?q=80&w=600&auto=format&fit=crop",
        pdfUrl: "",
      },
      {
        id: "book-4",
        title: t("home.fallbackBook4Title"),
        category: "Recitation & Etiquette",
        pages: t("home.fallbackBook4Pages"),
        author: authorName,
        price: t("home.freeLabel"),
        description: t("home.fallbackBook4Desc"),
        image:
          "https://images.unsplash.com/photo-1519817650390-64a93db51149?q=80&w=600&auto=format&fit=crop",
        pdfUrl: "",
      },
    ],
    [authorName, t]
  );

  const ebooks = useMemo(() => {
    if (Array.isArray(initialEbooks) && initialEbooks.length > 0) {
      return initialEbooks.slice(0, 4).map((b, idx) => ({
        id: String(b._id || b.id || `ebook-${idx}`),
        title: getLocalizedText(b, "title", lang, t("nav.ebooks")),
        category: b.category || "Quran Studies",
        pages:
          getLocalizedText(b, "pages", lang, "") ||
          (b.fileSize ? `PDF • ${b.fileSize}` : "Digital PDF"),
        fileSize: b.fileSize || "",
        author: getLocalizedText(
          b,
          "author",
          lang,
          `${t("brand.short")} ${t("adminEbooks.defaultAuthor")}`
        ),
        price: b.price || t("home.freeLabel"),
        description: getLocalizedText(b, "description", lang, ""),
        image: b.coverImage || b.image || DEFAULT_COVER,
        pdfUrl: b.pdfUrl || b.downloadUrl || "",
      }));
    }
    return fallbackEbooks;
  }, [initialEbooks, fallbackEbooks, lang, t]);

  return (
    <section className="relative overflow-hidden py-16 sm:py-20 bg-gradient-to-b from-white via-[#F4F9FF] to-[#E3F2FD]/60 dark:from-[#081226] dark:via-[#0B1730] dark:to-[#0F1F3D] border-t border-[#90CAF9]/40 dark:border-[#1E3A6D] transition-colors duration-200">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 start-12 h-72 w-72 rounded-full bg-[#2196F3]/10 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-10 end-12 h-72 w-72 rounded-full bg-[#0D47A1]/10 blur-3xl"
      />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Editorial Header Bar */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-8 mb-10 border-b border-[#90CAF9]/50 dark:border-[#1E3A6D]">
          <div className="space-y-2.5 max-w-2xl">
            <div className="inline-flex items-center gap-2 rounded-full bg-white dark:bg-[#162C54] border border-[#90CAF9]/80 dark:border-[#244785] px-3.5 py-1 text-xs font-bold text-[#0D47A1] dark:text-[#90CAF9] shadow-2xs">
              <Sparkles className="w-3.5 h-3.5 text-[#2196F3] dark:text-[#64B5F6]" />
              <span>{t("home.ebooksBadge")}</span>
            </div>

            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-[#0D47A1] dark:text-white tracking-tight leading-tight">
              {t("home.ebooksHeadingStart")}{" "}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#0D47A1] to-[#2196F3] dark:from-[#64B5F6] dark:to-[#90CAF9]">
                {t("home.ebooksHeadingHighlight")}
              </span>
            </h2>

            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              {t("home.ebooksSubtitle")}
            </p>
          </div>

          <Link
            href="/ebooks"
            className="group self-start lg:self-auto inline-flex items-center gap-2 rounded-xl bg-[#0D47A1] dark:bg-[#2196F3] px-5 py-3 text-xs sm:text-sm font-bold text-white shadow-md shadow-[#0D47A1]/15 transition-all duration-200 hover:bg-[#2196F3] dark:hover:bg-[#1976D2] hover:-translate-y-0.5"
          >
            <BookOpen className="w-4 h-4" />
            <span>{t("home.viewAllBooks")}</span>
            <ArrowUpRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </Link>
        </div>

        {/* 4-Column 3D Book Showcase Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-7">
          {ebooks.map((book) => {
            const isFree =
              !book.price ||
              book.price.includes("ফ্রি") ||
              book.price.includes("مجاني") ||
              book.price.toLowerCase().includes("free");

            return (
              <article
                key={book.id}
                className="group relative rounded-3xl bg-white dark:bg-[#0F1F3D] border border-[#90CAF9]/70 dark:border-[#1E3A6D] overflow-hidden shadow-[0_18px_40px_-15px_rgba(13,71,161,0.14)] dark:shadow-black/30 transition-all duration-300 hover:border-[#2196F3] dark:hover:border-[#42A5F5] hover:shadow-[0_22px_45px_-15px_rgba(33,150,243,0.22)] hover:-translate-y-1 flex flex-col justify-between"
              >
                <div>
                  <div className="relative h-60 bg-gradient-to-b from-[#E3F2FD]/80 via-[#F4F9FF] to-white dark:from-[#162C54] dark:via-[#13264A] dark:to-[#0F1F3D] p-6 flex items-center justify-center overflow-hidden border-b border-[#90CAF9]/30 dark:border-[#1E3A6D]">
                    <div
                      aria-hidden="true"
                      className="absolute h-36 w-36 rounded-full bg-[#2196F3]/15 blur-2xl transition-transform duration-300 group-hover:scale-125"
                    />

                    <span className="absolute top-3.5 start-3.5 z-10 rounded-full bg-white/95 dark:bg-[#0F1F3D]/95 backdrop-blur-md border border-[#90CAF9]/70 dark:border-[#244785] px-2.5 py-0.5 text-[10px] font-bold text-[#0D47A1] dark:text-[#90CAF9] shadow-2xs max-w-[62%] truncate">
                      {getEbookCategoryLabel(book.category, t)}
                    </span>

                    <button
                      type="button"
                      onClick={() => setPreviewBook(book)}
                      className={`absolute top-3.5 end-3.5 z-10 inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-extrabold shadow-2xs cursor-pointer transition ${
                        isFree
                          ? "bg-emerald-600 hover:bg-emerald-700 text-white"
                          : "bg-[#0D47A1] hover:bg-[#2196F3] text-white"
                      }`}
                    >
                      <Eye className="w-3 h-3" />
                      <span>{t("home.previewBtn")}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setPreviewBook(book)}
                      className="relative z-10 mt-3 block w-34 h-46 rounded-r-lg rounded-l-xs shadow-[10px_14px_24px_-6px_rgba(7,43,102,0.35)] transition-all duration-300 group-hover:-translate-y-1.5 group-hover:rotate-1 overflow-hidden bg-[#0D47A1] text-start cursor-pointer"
                    >
                      <img
                        src={book.image}
                        alt={book.title}
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                      <div
                        aria-hidden="true"
                        className="absolute inset-y-0 left-0 w-3 bg-gradient-to-r from-black/45 via-white/25 to-transparent pointer-events-none"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#072B66]/90 via-[#072B66]/25 to-transparent flex flex-col justify-end p-3">
                        <span className="text-[11px] text-white font-extrabold leading-snug drop-shadow-xs line-clamp-2">
                          {book.title}
                        </span>
                      </div>
                    </button>
                  </div>

                  <div className="p-5 pb-4 space-y-2">
                    <div className="flex items-center justify-between gap-2 text-[11px] font-semibold text-[#2196F3] dark:text-[#64B5F6]">
                      <span className="inline-flex items-center gap-1.5 truncate">
                        <FileText className="w-3.5 h-3.5 shrink-0" />
                        <span className="truncate">{book.pages}</span>
                      </span>
                      {book.fileSize && (
                        <span className="text-[10px] font-bold text-[#072B66] dark:text-[#90CAF9] bg-[#E3F2FD] dark:bg-[#162C54] px-2 py-0.5 rounded-full font-ubuntu-sans shrink-0">
                          {book.fileSize}
                        </span>
                      )}
                    </div>

                    <h3 className="font-extrabold text-base sm:text-lg text-[#0D47A1] dark:text-white leading-snug line-clamp-1 group-hover:text-[#2196F3] dark:group-hover:text-[#64B5F6] transition-colors">
                      <button
                        type="button"
                        onClick={() => setPreviewBook(book)}
                        className="text-start hover:underline cursor-pointer"
                      >
                        {book.title}
                      </button>
                    </h3>

                    <p className="text-xs text-slate-600 dark:text-slate-300 line-clamp-1">
                      {t("home.authorLabel")}:{" "}
                      <span className="font-medium">{book.author}</span>
                    </p>
                  </div>
                </div>

                <div className="px-5 py-3.5 bg-gradient-to-r from-[#F4F9FF] to-[#E3F2FD]/60 dark:from-[#13264A] dark:to-[#162C54] border-t border-[#90CAF9]/50 dark:border-[#1E3A6D] flex items-center justify-between gap-2">
                  <div>
                    <span className="text-[10px] font-semibold text-slate-500 dark:text-slate-400 block">
                      {t("home.priceLabel")}
                    </span>
                    <span
                      className={`font-extrabold text-base sm:text-lg tracking-tight ${
                        isFree
                          ? "text-emerald-600 dark:text-emerald-400"
                          : "text-[#0D47A1] dark:text-white"
                      }`}
                    >
                      {isFree ? t("home.freeLabel") : book.price}
                    </span>
                  </div>

                  {book.pdfUrl ? (
                    <a
                      href={resolveEbookDownloadHref(book)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`group/btn inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold text-white shadow-xs transition-all duration-200 ${
                        isFree
                          ? "bg-emerald-600 hover:bg-emerald-700"
                          : "bg-gradient-to-r from-[#0D47A1] to-[#2196F3] hover:shadow-md hover:shadow-[#2196F3]/30"
                      }`}
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>{t("common.download")}</span>
                    </a>
                  ) : (
                    <Link
                      href="/ebooks"
                      className="group/btn inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold text-white bg-gradient-to-r from-[#0D47A1] to-[#2196F3] shadow-xs hover:shadow-md transition-all duration-200"
                    >
                      <span>{t("home.readBtn")}</span>
                      <ChevronRight className="w-3.5 h-3.5 rtl:rotate-180 transition-transform duration-200 group-hover/btn:translate-x-0.5 rtl:group-hover/btn:-translate-x-0.5" />
                    </Link>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      </div>

      {/* Home E-Book Quick Preview Modal */}
      {previewBook && (
        <div
          onClick={() => setPreviewBook(null)}
          className="fixed inset-0 z-50 bg-[#072B66]/70 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="rounded-3xl bg-white dark:bg-[#0F1F3D] border border-[#90CAF9]/80 dark:border-[#244785] max-w-lg w-full overflow-hidden shadow-2xl"
          >
            <div className="px-6 py-4 bg-gradient-to-r from-[#072B66] via-[#0D47A1] to-[#1565C0] text-white flex items-center justify-between gap-3">
              <div className="min-w-0">
                <span className="text-[10px] font-bold text-[#90CAF9] uppercase tracking-wider block">
                  {t("home.ebookPreviewLabel")} •{" "}
                  {getEbookCategoryLabel(previewBook.category, t)}
                </span>
                <h3 className="text-base sm:text-lg font-extrabold truncate mt-0.5">
                  {previewBook.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setPreviewBook(null)}
                className="p-1.5 rounded-xl bg-white/15 hover:bg-white/25 text-white transition cursor-pointer"
                aria-label={t("common.close")}
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 space-y-4 text-xs">
              <div className="rounded-2xl bg-[#F4F9FF] dark:bg-[#13264A] border border-[#90CAF9]/70 dark:border-[#244785] p-4 space-y-2 text-slate-700 dark:text-slate-200">
                <p className="font-bold text-[#072B66] dark:text-white">
                  {t("home.authorLabel")}: {previewBook.author}
                </p>
                <div className="flex flex-wrap gap-2 text-[11px]">
                  <span className="rounded-full bg-white dark:bg-[#0F1F3D] border border-[#90CAF9]/70 dark:border-[#244785] px-2.5 py-0.5 font-bold text-[#0D47A1] dark:text-[#90CAF9]">
                    {previewBook.pages}
                  </span>
                  {previewBook.fileSize && (
                    <span className="rounded-full bg-white dark:bg-[#0F1F3D] border border-[#90CAF9]/70 dark:border-[#244785] px-2.5 py-0.5 font-bold text-[#072B66] dark:text-[#90CAF9] font-ubuntu-sans">
                      {previewBook.fileSize}
                    </span>
                  )}
                </div>
                {previewBook.description && (
                  <p className="pt-2 border-t border-[#90CAF9]/40 dark:border-[#1E3A6D] leading-relaxed text-slate-600 dark:text-slate-300">
                    {previewBook.description}
                  </p>
                )}
              </div>

              <div className="flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setPreviewBook(null)}
                  className="btn-outline py-2 px-4 text-xs cursor-pointer"
                >
                  {t("common.close")}
                </button>
                {previewBook.pdfUrl ? (
                  <a
                    href={resolveEbookDownloadHref(previewBook)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#0D47A1] to-[#2196F3] px-5 py-2.5 text-xs font-extrabold text-white shadow-md hover:opacity-95 transition"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>{t("home.readDownloadPdf")}</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                ) : (
                  <Link
                    href="/ebooks"
                    onClick={() => setPreviewBook(null)}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#0D47A1] to-[#2196F3] px-5 py-2.5 text-xs font-extrabold text-white shadow-md"
                  >
                    <BookOpen className="w-3.5 h-3.5" />
                    <span>{t("home.viewInLibrary")}</span>
                  </Link>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
