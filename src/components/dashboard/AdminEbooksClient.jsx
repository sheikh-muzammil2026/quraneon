"use client";
/* eslint-disable @next/next/no-img-element */

import { useState, useMemo, useRef } from "react";
import Link from "next/link";
import {
  Library,
  Plus,
  Search,
  FileText,
  UploadCloud,
  Link2,
  Image as ImageIcon,
  Pencil,
  Trash2,
  ExternalLink,
  X,
  Loader2,
  BookOpen,
  Sparkles,
  CheckCircle2,
  Download,
} from "lucide-react";
import { toast } from "react-toastify";
import { resolveApiMessage } from "@/lib/toast-utils";
import { siteConfig } from "@/config/siteConfig";
import { buildApiUrl, buildClientAuthHeaders } from "@/lib/api-client";
import { triggerClientTagRevalidation } from "@/lib/client-cache";
import {
  EBOOK_CATEGORY_OPTIONS,
  getEbookCategoryKey,
  getEbookCategoryLabel,
  matchesEbookCategory,
} from "@/lib/ebook-categories";
import { getEditableField, getLocalizedText } from "@/lib/localized-content";
import TrilingualField from "@/components/shared/TrilingualField";
import { useLanguage } from "@/context/LanguageContext";

const DEFAULT_COVER =
  "https://images.unsplash.com/photo-1609599006353-e629aaabfeae?q=80&w=600&auto=format&fit=crop";

export default function AdminEbooksClient({ initialEbooks = [] }) {
  const { lang, t, formatNumber } = useLanguage();

  const defaultAuthorEn = `${siteConfig.identity.name.en} Education Panel`;

  const makeEmptyForm = () => ({
    title: "",
    titleBn: "",
    titleAr: "",
    author: defaultAuthorEn,
    authorBn: "",
    authorAr: "",
    category: EBOOK_CATEGORY_OPTIONS[0].value,
    description: "",
    descriptionBn: "",
    descriptionAr: "",
    coverImage: "",
    coverPublicId: null,
    pdfUrl: "",
    pdfPublicId: null,
    fileSize: "",
    pages: "",
    pagesBn: "",
    pagesAr: "",
    price: "Free",
  });

  const translateCategory = (cat) => getEbookCategoryLabel(cat, t);

  const [ebooks, setEbooks] = useState(Array.isArray(initialEbooks) ? initialEbooks : []);
  const [searchTerm, setSearchTerm] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");

  // Modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [editingBook, setEditingBook] = useState(null);
  const [pdfMode, setPdfMode] = useState("upload"); // "upload" | "link"
  const [formData, setFormData] = useState(() => ({
    title: "",
    titleBn: "",
    titleAr: "",
    author: defaultAuthorEn,
    authorBn: "",
    authorAr: "",
    category: EBOOK_CATEGORY_OPTIONS[0].value,
    description: "",
    descriptionBn: "",
    descriptionAr: "",
    coverImage: "",
    coverPublicId: null,
    pdfUrl: "",
    pdfPublicId: null,
    fileSize: "",
    pages: "",
    pagesBn: "",
    pagesAr: "",
    price: "Free",
  }));
  const [uploadingPdf, setUploadingPdf] = useState(false);
  const [uploadingCover, setUploadingCover] = useState(false);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const pdfInputRef = useRef(null);
  const coverInputRef = useRef(null);

  const fetchEbooks = async () => {
    try {
      const res = await fetch(buildApiUrl("/api/ebooks"), {
        headers: buildClientAuthHeaders(),
        cache: "no-store",
      });
      const data = await res.json().catch(() => []);
      if (Array.isArray(data)) {
        setEbooks(data);
      }
    } catch (err) {
      console.error("Failed to reload ebooks:", err);
    }
  };

  const categoriesInUse = useMemo(() => {
    const seenKeys = new Set();
    const list = [];
    EBOOK_CATEGORY_OPTIONS.forEach((c) => {
      seenKeys.add(c.key);
      list.push(c.value);
    });
    ebooks.forEach((b) => {
      const rawCat = String(b?.category || "").trim();
      if (!rawCat) return;
      const dedupeKey = getEbookCategoryKey(rawCat) || rawCat.toLowerCase();
      if (!seenKeys.has(dedupeKey)) {
        seenKeys.add(dedupeKey);
        list.push(rawCat);
      }
    });
    return list;
  }, [ebooks]);

  const filteredEbooks = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return ebooks.filter((b) => {
      const matchesCat = matchesEbookCategory(b.category, categoryFilter);
      const displayCategory = getEbookCategoryLabel(b.category, t);
      const displayTitle = getLocalizedText(b, "title", lang, "");
      const displayAuthor = getLocalizedText(b, "author", lang, "");
      const displayDesc = getLocalizedText(b, "description", lang, "");
      const matchesQ =
        !q ||
        displayTitle.toLowerCase().includes(q) ||
        (b.title || "").toLowerCase().includes(q) ||
        (b.titleBn || "").toLowerCase().includes(q) ||
        (b.titleAr || "").toLowerCase().includes(q) ||
        displayAuthor.toLowerCase().includes(q) ||
        (b.author || "").toLowerCase().includes(q) ||
        (b.category || "").toLowerCase().includes(q) ||
        displayCategory.toLowerCase().includes(q) ||
        displayDesc.toLowerCase().includes(q) ||
        (b.description || "").toLowerCase().includes(q);
      return matchesCat && matchesQ;
    });
  }, [ebooks, searchTerm, categoryFilter, lang, t]);

  const openCreateModal = () => {
    setEditingBook(null);
    setFormData(makeEmptyForm());
    setPdfMode("upload");
    setModalOpen(true);
  };

  const openEditModal = (book) => {
    setEditingBook(book);
    const matchedOpt = EBOOK_CATEGORY_OPTIONS.find(
      (opt) => opt.key === getEbookCategoryKey(book.category)
    );
    setFormData({
      title: getEditableField(book, "title", "en"),
      titleBn: getEditableField(book, "title", "bn"),
      titleAr: getEditableField(book, "title", "ar"),
      author: getEditableField(book, "author", "en") || defaultAuthorEn,
      authorBn: getEditableField(book, "author", "bn"),
      authorAr: getEditableField(book, "author", "ar"),
      category: matchedOpt
        ? matchedOpt.value
        : book.category || EBOOK_CATEGORY_OPTIONS[0].value,
      description: getEditableField(book, "description", "en"),
      descriptionBn: getEditableField(book, "description", "bn"),
      descriptionAr: getEditableField(book, "description", "ar"),
      coverImage: book.coverImage || book.image || "",
      coverPublicId: book.coverPublicId || null,
      pdfUrl: book.pdfUrl || "",
      pdfPublicId: book.pdfPublicId || null,
      fileSize: book.fileSize || "",
      pages: getEditableField(book, "pages", "en"),
      pagesBn: getEditableField(book, "pages", "bn"),
      pagesAr: getEditableField(book, "pages", "ar"),
      price: book.price || "Free",
    });
    setPdfMode(book.pdfPublicId ? "upload" : "link");
    setModalOpen(true);
  };

  const handlePdfFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!/\.pdf$/i.test(file.name) && file.type !== "application/pdf") {
      toast.error(t("adminEbooks.errPdfType"));
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      toast.error(t("adminEbooks.errPdfSize"));
      return;
    }

    setUploadingPdf(true);
    try {
      const fileData = await new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.onerror = () => reject(new Error(t("adminEbooks.errFileRead")));
        reader.readAsDataURL(file);
      });

      const res = await fetch(buildApiUrl("/api/ebooks/upload-pdf"), {
        method: "POST",
        headers: buildClientAuthHeaders(),
        body: JSON.stringify({
          fileData,
          fileName: file.name,
          fileSize: file.size,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.success && data.url) {
        setFormData((prev) => ({
          ...prev,
          pdfUrl: data.url,
          pdfPublicId: data.publicId || null,
          fileSize: data.fileSize || prev.fileSize,
        }));
        toast.success(t("adminEbooks.pdfUploadedToast"));
      } else {
        toast.error(resolveApiMessage(data.message, t("adminEbooks.errPdfUpload"), t));
      }
    } catch (err) {
      console.error("PDF upload error:", err);
      toast.error(t("adminEbooks.errPdfUpload"));
    } finally {
      setUploadingPdf(false);
      if (pdfInputRef.current) pdfInputRef.current.value = "";
    }
  };

  const handleCoverFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const allowed = ["image/jpeg", "image/jpg", "image/png", "image/webp"];
    if (!allowed.includes(file.type)) {
      toast.error(t("adminEbooks.errCoverType"));
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error(t("adminEbooks.errCoverSize"));
      return;
    }

    setUploadingCover(true);
    try {
      const fileData = await new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.onerror = () => reject(new Error(t("adminEbooks.errFileRead")));
        reader.readAsDataURL(file);
      });

      const res = await fetch(buildApiUrl("/api/ebooks/upload-cover"), {
        method: "POST",
        headers: buildClientAuthHeaders(),
        body: JSON.stringify({ fileData, fileSize: file.size }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.success && data.url) {
        setFormData((prev) => ({
          ...prev,
          coverImage: data.url,
          coverPublicId: data.publicId || null,
        }));
        toast.success(t("adminEbooks.coverUploadedToast"));
      } else {
        toast.error(resolveApiMessage(data.message, t("adminEbooks.errCoverUpload"), t));
      }
    } catch (err) {
      console.error("Cover upload error:", err);
      toast.error(t("adminEbooks.errCoverUpload"));
    } finally {
      setUploadingCover(false);
      if (coverInputRef.current) coverInputRef.current.value = "";
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.title.trim()) {
      toast.error(t("adminEbooks.errTitleReq"));
      return;
    }
    if (!formData.pdfUrl.trim()) {
      toast.error(t("adminEbooks.errPdfReq"));
      return;
    }
    if (!formData.coverImage.trim()) {
      toast.error(t("adminEbooks.errCoverReq"));
      return;
    }

    setSaving(true);
    try {
      const isEdit = Boolean(editingBook?._id);
      const endpoint = isEdit ? `/api/ebooks/${editingBook._id}` : "/api/ebooks";
      const titleEn = formData.title.trim();
      const titleBn = formData.titleBn.trim();
      const titleAr = formData.titleAr.trim();
      const authorEn = formData.author.trim() || defaultAuthorEn;
      const authorBn = formData.authorBn.trim();
      const authorAr = formData.authorAr.trim();
      const pagesEn = formData.pages.trim();
      const pagesBn = formData.pagesBn.trim();
      const pagesAr = formData.pagesAr.trim();
      const descEn = formData.description.trim();
      const descBn = formData.descriptionBn.trim();
      const descAr = formData.descriptionAr.trim();

      const res = await fetch(buildApiUrl(endpoint), {
        method: isEdit ? "PATCH" : "POST",
        headers: buildClientAuthHeaders(),
        body: JSON.stringify({
          title: titleEn,
          titleEn,
          titleBn,
          titleAr,
          author: authorEn,
          category: formData.category,
          description: descEn,
          coverImage: formData.coverImage.trim(),
          coverPublicId: formData.coverPublicId,
          pdfUrl: formData.pdfUrl.trim(),
          pdfPublicId: formData.pdfPublicId,
          fileSize: formData.fileSize.trim(),
          pages: pagesEn,
          price: formData.price.trim() || "Free",
          translations: {
            en: { title: titleEn, author: authorEn, pages: pagesEn, description: descEn },
            bn: { title: titleBn, author: authorBn, pages: pagesBn, description: descBn },
            ar: { title: titleAr, author: authorAr, pages: pagesAr, description: descAr },
          },
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.success) {
        toast.success(resolveApiMessage(data.message, (isEdit ? t("adminEbooks.updatedToast") : t("adminEbooks.publishedToast")), t));
        setModalOpen(false);
        setEditingBook(null);
        triggerClientTagRevalidation("ebooks");
        await fetchEbooks();
      } else {
        toast.error(resolveApiMessage(data.message, t("adminEbooks.errSave"), t));
      }
    } catch (err) {
      console.error("Save ebook error:", err);
      toast.error(t("toasts.networkError"));
    } finally {
      setSaving(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget?._id) return;
    setDeleting(true);
    try {
      const res = await fetch(buildApiUrl(`/api/ebooks/${deleteTarget._id}`), {
        method: "DELETE",
        headers: buildClientAuthHeaders(),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.success) {
        toast.success(resolveApiMessage(data.message, t("adminEbooks.deletedToast"), t));
        setDeleteTarget(null);
        triggerClientTagRevalidation("ebooks");
        await fetchEbooks();
      } else {
        toast.error(resolveApiMessage(data.message, t("adminEbooks.errDelete"), t));
      }
    } catch (err) {
      console.error("Delete ebook error:", err);
      toast.error(t("toasts.networkError"));
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6 pb-10">
      {/* Dark Navy Editorial Header Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#072B66] via-[#0D47A1] to-[#1565C0] p-6 sm:p-8 text-white shadow-[0_18px_40px_-15px_rgba(13,71,161,0.28)]">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-lattice-dark opacity-70"
        />
        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div className="space-y-2 max-w-2xl">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 border border-white/20 px-3.5 py-1 text-[11px] font-bold text-[#E3F2FD]">
              <Sparkles className="w-3.5 h-3.5 text-[#90CAF9]" />
              <span>{t("adminEbooks.badge")}</span>
            </span>
            <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-white flex items-center gap-2.5">
              <Library className="w-7 h-7 text-[#90CAF9] shrink-0" />
              <span>{t("adminEbooks.title")}</span>
            </h1>
            <p className="text-xs sm:text-sm text-[#E3F2FD]/85 leading-relaxed">
              {t("adminEbooks.subtitle")}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <Link
              href="/ebooks"
              target="_blank"
              className="inline-flex items-center gap-1.5 rounded-xl bg-white/15 hover:bg-white/25 border border-white/25 px-4 py-2.5 text-xs font-bold text-white transition"
            >
              <ExternalLink className="w-4 h-4 text-[#90CAF9]" />
              <span>{t("adminEbooks.viewPublicBtn")}</span>
            </Link>
            <button
              type="button"
              onClick={openCreateModal}
              className="inline-flex items-center gap-2 rounded-xl bg-white text-[#072B66] hover:bg-[#E3F2FD] px-5 py-2.5 text-xs sm:text-sm font-extrabold shadow-md transition cursor-pointer"
            >
              <Plus className="w-4 h-4 text-[#2196F3]" />
              <span>{t("adminEbooks.addNewBtn")}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="rounded-3xl bg-white dark:bg-[#0F1F3D] border border-[#90CAF9]/75 dark:border-[#1E3A6D] p-4 sm:p-5 shadow-[0_18px_40px_-15px_rgba(13,71,161,0.12)] flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3.5">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-xl bg-[#E3F2FD] dark:bg-[#162C54] border border-[#90CAF9]/70 dark:border-[#244785] px-3 py-1.5 text-xs font-extrabold text-[#0D47A1] dark:text-[#90CAF9]">
            <BookOpen className="w-3.5 h-3.5 text-[#2196F3] dark:text-[#64B5F6]" />
            <span>{t("adminEbooks.totalBooksLabel", { count: formatNumber(ebooks.length) })}</span>
          </span>
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="rounded-xl border border-[#90CAF9] dark:border-[#1E3A6D] bg-[#F4F9FF] dark:bg-[#0B1730] px-3.5 py-2 text-xs font-bold text-[#072B66] dark:text-slate-100 focus:outline-none focus:border-[#2196F3] cursor-pointer"
          >
            <option value="all">{t("adminEbooks.allCategoriesOption")}</option>
            {categoriesInUse.map((cat) => (
              <option key={cat} value={cat}>
                {translateCategory(cat)}
              </option>
            ))}
          </select>
        </div>

        <div className="relative w-full md:w-72">
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder={t("adminEbooks.searchPlaceholder")}
            className="w-full rounded-2xl border border-[#90CAF9] dark:border-[#1E3A6D] bg-[#F4F9FF]/60 dark:bg-[#0B1730] focus:bg-white dark:focus:bg-[#13264A] ps-9 pe-4 py-2 text-xs text-slate-800 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:border-[#2196F3]"
          />
          <Search className="w-4 h-4 text-[#2196F3] dark:text-[#64B5F6] absolute start-3 top-1/2 -translate-y-1/2" />
        </div>
      </div>

      {/* E-Books Grid */}
      {filteredEbooks.length === 0 ? (
        <div className="rounded-3xl bg-white dark:bg-[#0F1F3D] border-2 border-dashed border-[#90CAF9] dark:border-[#244785] p-12 text-center space-y-3 shadow-[0_18px_40px_-15px_rgba(13,71,161,0.1)]">
          <div className="w-14 h-14 mx-auto rounded-2xl bg-[#E3F2FD] dark:bg-[#162C54] text-[#0D47A1] dark:text-[#90CAF9] flex items-center justify-center">
            <Library className="w-7 h-7 text-[#2196F3] dark:text-[#64B5F6]" />
          </div>
          <h3 className="text-base font-extrabold text-[#072B66] dark:text-white">
            {t("adminEbooks.emptyTitle")}
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 max-w-md mx-auto">
            {t("adminEbooks.emptyDesc")}
          </p>
          <button
            type="button"
            onClick={openCreateModal}
            className="btn-primary inline-flex items-center gap-1.5 text-xs py-2.5 px-5 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>{t("adminEbooks.addFirstBtn")}</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {filteredEbooks.map((book, idx) => (
            <article
              key={book._id || book.id}
              className="rounded-3xl bg-white dark:bg-[#0F1F3D] border border-[#90CAF9]/75 dark:border-[#1E3A6D] shadow-[0_18px_40px_-15px_rgba(13,71,161,0.14)] hover:border-[#2196F3] hover:-translate-y-1 transition-all duration-300 overflow-hidden flex flex-col justify-between"
            >
              <div>
                <div className="relative h-44 bg-gradient-to-br from-[#072B66] to-[#0D47A1] overflow-hidden">
                  <img
                    src={book.coverImage || book.image || DEFAULT_COVER}
                    alt={book.title}
                    className="w-full h-full object-cover opacity-85"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#072B66]/90 via-[#072B66]/20 to-transparent" />
                  <span className="absolute top-3 start-3 rounded-full bg-white/95 dark:bg-[#0F1F3D]/95 text-[#072B66] dark:text-[#90CAF9] border border-[#90CAF9]/80 dark:border-[#244785] px-2.5 py-0.5 text-[10px] font-extrabold">
                    {formatNumber(idx + 1)} • {translateCategory(book.category)}
                  </span>
                  <span className="absolute top-3 end-3 rounded-full bg-[#2196F3] text-white px-2.5 py-0.5 text-[10px] font-extrabold">
                    {!book.price ||
                    book.price === "ফ্রি" ||
                    book.price === "مجاني" ||
                    book.price.toLowerCase() === "free"
                      ? t("adminEbooks.priceDefault")
                      : book.price}
                  </span>
                  <div className="absolute bottom-3 inset-x-3.5 text-white">
                    <h3 className="font-extrabold text-sm sm:text-base leading-snug line-clamp-1">
                      {getLocalizedText(book, "title", lang, "")}
                    </h3>
                    <p className="text-[11px] text-[#E3F2FD]/85 truncate">
                      {t("adminEbooks.authorPrefix")}{" "}
                      {getLocalizedText(book, "author", lang, "")}
                    </p>
                  </div>
                </div>

                <div className="p-5 space-y-3 text-xs">
                  <div className="flex flex-wrap items-center gap-2 text-[11px]">
                    {getLocalizedText(book, "pages", lang, "") && (
                      <span className="inline-flex items-center gap-1 rounded-lg bg-[#F4F9FF] dark:bg-[#13264A] border border-[#90CAF9]/60 dark:border-[#1E3A6D] px-2.5 py-1 font-bold text-[#0D47A1] dark:text-[#90CAF9]">
                        <FileText className="w-3.5 h-3.5 text-[#2196F3] dark:text-[#64B5F6]" />
                        <span>{getLocalizedText(book, "pages", lang, "")}</span>
                      </span>
                    )}
                    {book.fileSize && (
                      <span className="inline-flex items-center gap-1 rounded-lg bg-[#E3F2FD]/70 dark:bg-[#162C54] border border-[#90CAF9]/60 dark:border-[#244785] px-2.5 py-1 font-bold text-[#072B66] dark:text-slate-200 font-ubuntu-sans">
                        <span>{book.fileSize}</span>
                      </span>
                    )}
                  </div>
                  {getLocalizedText(book, "description", lang, "") && (
                    <p className="text-slate-600 dark:text-slate-300 line-clamp-2 leading-relaxed">
                      {getLocalizedText(book, "description", lang, "")}
                    </p>
                  )}
                </div>
              </div>

              <div className="px-5 py-3.5 bg-[#F4F9FF] dark:bg-[#13264A] border-t border-[#90CAF9]/50 dark:border-[#1E3A6D] flex items-center justify-between gap-2">
                {book.pdfUrl ? (
                  <a
                    href={
                      /^[a-fA-F0-9]{24}$/.test(String(book._id || book.id || ""))
                        ? buildApiUrl(`/api/ebooks/${encodeURIComponent(book._id || book.id)}/download`)
                        : book.pdfUrl
                    }
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-xl bg-[#0D47A1] dark:bg-[#2196F3] hover:bg-[#2196F3] dark:hover:bg-[#1976D2] text-white px-3.5 py-2 text-xs font-bold transition"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>{t("adminEbooks.viewPdfBtn")}</span>
                  </a>
                ) : (
                  <span className="text-[11px] text-slate-400 dark:text-slate-500 font-semibold">
                    {t("adminEbooks.noPdfLink")}
                  </span>
                )}

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => openEditModal(book)}
                    className="p-2 rounded-xl bg-white dark:bg-[#0F1F3D] border border-[#90CAF9]/80 dark:border-[#1E3A6D] text-[#0D47A1] dark:text-[#90CAF9] hover:bg-[#E3F2FD] dark:hover:bg-[#162C54] transition cursor-pointer"
                    title={t("common.edit")}
                  >
                    <Pencil className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(book)}
                    className="p-2 rounded-xl bg-white dark:bg-[#0F1F3D] border border-rose-200 dark:border-rose-800/60 text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition cursor-pointer"
                    title={t("common.delete")}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* CREATE / EDIT E-BOOK MODAL */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 bg-[#072B66]/65 dark:bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => !saving && setModalOpen(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white dark:bg-[#0F1F3D] rounded-3xl max-w-2xl w-full max-h-[92vh] overflow-y-auto border border-[#90CAF9]/80 dark:border-[#1E3A6D] shadow-2xl"
          >
            <div className="relative overflow-hidden bg-gradient-to-br from-[#072B66] via-[#0D47A1] to-[#1565C0] px-6 py-5 text-white flex items-center justify-between gap-3">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-lattice-dark opacity-70"
              />
              <div className="relative z-10">
                <span className="text-[10px] font-bold text-[#90CAF9] uppercase tracking-wider">
                  {editingBook ? t("adminEbooks.editBadge") : t("adminEbooks.newBadge")}
                </span>
                <h2 className="text-lg font-extrabold text-white">
                  {editingBook
                    ? getLocalizedText(editingBook, "title", lang, "")
                    : t("adminEbooks.createModalTitle")}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="relative z-10 p-1.5 rounded-xl bg-white/15 hover:bg-white/25 text-white transition cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-4 text-xs">
              <TrilingualField
                label={t("adminEbooks.bookTitleLabel")}
                required
                valueEn={formData.title}
                valueBn={formData.titleBn}
                valueAr={formData.titleAr}
                onChangeEn={(val) => setFormData({ ...formData, title: val })}
                onChangeBn={(val) => setFormData({ ...formData, titleBn: val })}
                onChangeAr={(val) => setFormData({ ...formData, titleAr: val })}
                placeholderEn="e.g. Easy Guide to Authentic Tajweed"
                placeholderBn="যেমন: সহীহ তাজবীদের সহজ পাঠ"
                placeholderAr="مثال: الدليل الميسّر لأحكام التجويد"
              />

              <TrilingualField
                label={t("adminEbooks.authorLabel")}
                valueEn={formData.author}
                valueBn={formData.authorBn}
                valueAr={formData.authorAr}
                onChangeEn={(val) => setFormData({ ...formData, author: val })}
                onChangeBn={(val) => setFormData({ ...formData, authorBn: val })}
                onChangeAr={(val) => setFormData({ ...formData, authorAr: val })}
                placeholderEn="e.g. Quraneon Education Panel"
                placeholderBn="যেমন: কুরআনিওন শিক্ষা প্যানেল"
                placeholderAr="مثال: الهيئة التعليمية لأكاديمية قرآنيون"
              />

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="block font-bold text-[#072B66] dark:text-[#90CAF9]">
                    {t("adminEbooks.categoryLabel")}
                  </label>
                  <select
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                    className="w-full rounded-2xl border border-[#90CAF9] dark:border-[#1E3A6D] bg-[#F4F9FF]/60 dark:bg-[#0B1730] focus:bg-white dark:focus:bg-[#13264A] px-3.5 py-2.5 text-slate-800 dark:text-slate-100 focus:outline-none focus:border-[#2196F3]"
                  >
                    {categoriesInUse.map((cat) => (
                      <option key={cat} value={cat}>
                        {translateCategory(cat)}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="block font-bold text-[#072B66] dark:text-[#90CAF9]">
                    {t("adminEbooks.sizePriceLabel")}
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="text"
                      dir="ltr"
                      value={formData.fileSize}
                      onChange={(e) => setFormData({ ...formData, fileSize: e.target.value })}
                      placeholder="2.4 MB"
                      className="w-full rounded-2xl border border-[#90CAF9] dark:border-[#1E3A6D] bg-[#F4F9FF]/60 dark:bg-[#0B1730] focus:bg-white dark:focus:bg-[#13264A] px-3 py-2.5 text-slate-800 dark:text-slate-100 font-ubuntu-sans focus:outline-none focus:border-[#2196F3]"
                    />
                    <input
                      type="text"
                      value={formData.price}
                      onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                      placeholder="Free"
                      className="w-full rounded-2xl border border-[#90CAF9] dark:border-[#1E3A6D] bg-[#F4F9FF]/60 dark:bg-[#0B1730] focus:bg-white dark:focus:bg-[#13264A] px-3 py-2.5 text-slate-800 dark:text-slate-100 focus:outline-none focus:border-[#2196F3]"
                    />
                  </div>
                </div>
              </div>

              <TrilingualField
                label={t("adminEbooks.pagesLabel")}
                valueEn={formData.pages}
                valueBn={formData.pagesBn}
                valueAr={formData.pagesAr}
                onChangeEn={(val) => setFormData({ ...formData, pages: val })}
                onChangeBn={(val) => setFormData({ ...formData, pagesBn: val })}
                onChangeAr={(val) => setFormData({ ...formData, pagesAr: val })}
                placeholderEn="e.g. 96 Pages"
                placeholderBn="যেমন: ৯৬ পৃষ্ঠা"
                placeholderAr="مثال: 96 صفحة"
              />

              {/* PDF Upload OR External Link */}
              <div className="rounded-2xl bg-[#F4F9FF] dark:bg-[#13264A] border border-[#90CAF9]/75 dark:border-[#1E3A6D] p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-extrabold text-[#072B66] dark:text-white flex items-center gap-1.5">
                    <FileText className="w-4 h-4 text-[#2196F3] dark:text-[#64B5F6]" />
                    <span>
                      {t("adminEbooks.pdfSectionTitle")} <span className="text-rose-500">*</span>
                    </span>
                  </span>
                  <div className="inline-flex rounded-xl bg-white dark:bg-[#0B1730] border border-[#90CAF9]/70 dark:border-[#1E3A6D] p-0.5">
                    <button
                      type="button"
                      onClick={() => setPdfMode("upload")}
                      className={`px-3 py-1 rounded-lg text-[11px] font-bold transition cursor-pointer ${
                        pdfMode === "upload"
                          ? "bg-[#0D47A1] dark:bg-[#2196F3] text-white"
                          : "text-[#072B66] dark:text-slate-300"
                      }`}
                    >
                      {t("adminEbooks.pdfUploadTab")}
                    </button>
                    <button
                      type="button"
                      onClick={() => setPdfMode("link")}
                      className={`px-3 py-1 rounded-lg text-[11px] font-bold transition cursor-pointer ${
                        pdfMode === "link"
                          ? "bg-[#0D47A1] dark:bg-[#2196F3] text-white"
                          : "text-[#072B66] dark:text-slate-300"
                      }`}
                    >
                      {t("adminEbooks.pdfLinkTab")}
                    </button>
                  </div>
                </div>

                {pdfMode === "upload" ? (
                  <div className="space-y-2">
                    <input
                      ref={pdfInputRef}
                      type="file"
                      accept="application/pdf,.pdf"
                      onChange={handlePdfFileChange}
                      className="hidden"
                    />
                    <button
                      type="button"
                      disabled={uploadingPdf}
                      onClick={() => pdfInputRef.current?.click()}
                      className="w-full rounded-2xl border-2 border-dashed border-[#90CAF9] dark:border-[#244785] hover:border-[#2196F3] bg-white dark:bg-[#0B1730] p-4 flex flex-col items-center justify-center gap-1.5 text-[#0D47A1] dark:text-[#90CAF9] transition cursor-pointer disabled:opacity-60"
                    >
                      {uploadingPdf ? (
                        <>
                          <Loader2 className="w-5 h-5 animate-spin text-[#2196F3]" />
                          <span className="font-bold">{t("adminEbooks.uploadingPdf")}</span>
                        </>
                      ) : (
                        <>
                          <UploadCloud className="w-5 h-5 text-[#2196F3] dark:text-[#64B5F6]" />
                          <span className="font-bold">{t("adminEbooks.selectPdfBtn")}</span>
                        </>
                      )}
                    </button>
                    {formData.pdfUrl && (
                      <p className="text-[11px] text-emerald-700 dark:text-emerald-300 font-bold flex items-center gap-1.5 break-all">
                        <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                        <span>
                          {t("adminEbooks.attachedLinkPrefix")} <span dir="ltr">{formData.pdfUrl}</span>
                        </span>
                      </p>
                    )}
                  </div>
                ) : (
                  <div className="relative">
                    <input
                      type="url"
                      dir="ltr"
                      value={formData.pdfUrl}
                      onChange={(e) =>
                        setFormData({ ...formData, pdfUrl: e.target.value, pdfPublicId: null })
                      }
                      placeholder={t("adminEbooks.pdfLinkPlaceholder")}
                      className="w-full rounded-2xl border border-[#90CAF9] dark:border-[#1E3A6D] bg-white dark:bg-[#0B1730] ps-9 pe-4 py-2.5 text-xs font-ubuntu-sans text-slate-800 dark:text-slate-100 focus:outline-none focus:border-[#2196F3]"
                    />
                    <Link2 className="w-4 h-4 text-[#2196F3] dark:text-[#64B5F6] absolute start-3 top-1/2 -translate-y-1/2" />
                  </div>
                )}
              </div>

              {/* Cover Image Upload or URL (Required) */}
              <div className="rounded-2xl bg-[#F4F9FF] dark:bg-[#13264A] border border-[#90CAF9]/75 dark:border-[#1E3A6D] p-4 space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-extrabold text-[#072B66] dark:text-white flex items-center gap-1.5">
                    <ImageIcon className="w-4 h-4 text-[#2196F3] dark:text-[#64B5F6]" />
                    <span>
                      {t("adminEbooks.coverSectionTitle")} <span className="text-rose-500">*</span>
                    </span>
                  </span>
                  <input
                    ref={coverInputRef}
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={handleCoverFileChange}
                    className="hidden"
                  />
                  <button
                    type="button"
                    disabled={uploadingCover}
                    onClick={() => coverInputRef.current?.click()}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-white dark:bg-[#0B1730] border border-[#90CAF9] dark:border-[#244785] hover:bg-[#E3F2FD] dark:hover:bg-[#162C54] px-3 py-1.5 text-[11px] font-bold text-[#0D47A1] dark:text-[#90CAF9] transition cursor-pointer disabled:opacity-60"
                  >
                    {uploadingCover ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <UploadCloud className="w-3.5 h-3.5 text-[#2196F3] dark:text-[#64B5F6]" />
                    )}
                    <span>{t("adminEbooks.uploadCoverBtn")}</span>
                  </button>
                </div>
                <input
                  type="url"
                  dir="ltr"
                  required
                  value={formData.coverImage}
                  onChange={(e) => setFormData({ ...formData, coverImage: e.target.value })}
                  placeholder={t("adminEbooks.coverUrlPlaceholder")}
                  className="w-full rounded-2xl border border-[#90CAF9] dark:border-[#1E3A6D] bg-white dark:bg-[#0B1730] px-3.5 py-2 text-xs font-ubuntu-sans text-slate-800 dark:text-slate-100 focus:outline-none focus:border-[#2196F3]"
                />
              </div>

              {/* Description (3-Language) */}
              <TrilingualField
                label={t("adminEbooks.descLabel")}
                as="textarea"
                rows={3}
                valueEn={formData.description}
                valueBn={formData.descriptionBn}
                valueAr={formData.descriptionAr}
                onChangeEn={(val) => setFormData({ ...formData, description: val })}
                onChangeBn={(val) => setFormData({ ...formData, descriptionBn: val })}
                onChangeAr={(val) => setFormData({ ...formData, descriptionAr: val })}
                placeholderEn="Briefly describe the topics and benefits of this e-book..."
                placeholderBn="ই-বুকটির মূল আলোচ্য বিষয় ও উপকারিতা সম্পর্কে সংক্ষেপে লিখুন..."
                placeholderAr="اكتب نبذة موجزة عن موضوعات الكتاب وفوائده..."
              />

              <div className="pt-2 border-t border-slate-100 dark:border-[#1E3A6D] flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  disabled={saving}
                  className="px-4 py-2.5 rounded-xl border border-[#90CAF9] dark:border-[#244785] text-[#0D47A1] dark:text-[#90CAF9] hover:bg-[#E3F2FD] dark:hover:bg-[#162C54] font-bold transition cursor-pointer"
                >
                  {t("common.cancel")}
                </button>
                <button
                  type="submit"
                  disabled={saving || uploadingPdf || uploadingCover}
                  className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#0D47A1] to-[#2196F3] text-white font-extrabold shadow-md hover:opacity-95 transition cursor-pointer disabled:opacity-60"
                >
                  {saving ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <CheckCircle2 className="w-4 h-4" />
                  )}
                  <span>
                    {editingBook ? t("adminEbooks.saveUpdateBtn") : t("adminEbooks.publishBtn")}
                  </span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* DELETE CONFIRMATION MODAL */}
      {deleteTarget && (
        <div
          className="fixed inset-0 z-50 bg-[#072B66]/65 dark:bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => !deleting && setDeleteTarget(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white dark:bg-[#0F1F3D] rounded-3xl max-w-sm w-full p-6 border border-[#90CAF9]/80 dark:border-[#1E3A6D] shadow-2xl space-y-4 text-center"
          >
            <div className="w-12 h-12 mx-auto rounded-2xl bg-rose-50 dark:bg-rose-950/50 text-rose-600 dark:text-rose-400 flex items-center justify-center">
              <Trash2 className="w-6 h-6" />
            </div>
            <div className="space-y-1">
              <h3 className="text-base font-extrabold text-[#072B66] dark:text-white">
                {t("adminEbooks.deleteModalTitle")}
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-300">
                {t("adminEbooks.deleteModalDesc", {
                  title: getLocalizedText(deleteTarget, "title", lang, ""),
                })}
              </p>
            </div>
            <div className="flex items-center justify-center gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                disabled={deleting}
                className="px-4 py-2 rounded-xl border border-[#90CAF9] dark:border-[#244785] text-[#0D47A1] dark:text-[#90CAF9] font-bold text-xs cursor-pointer"
              >
                {t("common.cancel")}
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                disabled={deleting}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-extrabold text-xs cursor-pointer disabled:opacity-60"
              >
                {deleting && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                <span>{t("adminEbooks.deleteConfirmBtn")}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
