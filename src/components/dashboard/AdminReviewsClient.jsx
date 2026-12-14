"use client";
/* eslint-disable @next/next/no-img-element */

import { useState, useMemo, useRef } from "react";
import {
  Star,
  Plus,
  Pencil,
  Trash2,
  Eye,
  EyeOff,
  Search,
  RefreshCw,
  Upload,
  X,
  Globe2,
  MessageSquareQuote,
  Loader2,
  CheckCircle2,
} from "lucide-react";
import { toast } from "react-toastify";
import { resolveApiMessage } from "@/lib/toast-utils";
import { buildApiUrl, buildClientAuthHeaders } from "@/lib/api-client";
import { triggerClientTagRevalidation } from "@/lib/client-cache";
import { getEditableField, getLocalizedText } from "@/lib/localized-content";
import TrilingualField from "@/components/shared/TrilingualField";
import { useLanguage } from "@/context/LanguageContext";

const MAX_AVATAR_BYTES = 5 * 1024 * 1024;

const EMPTY_FORM = {
  reviewerName: "",
  reviewerNameBn: "",
  reviewerNameAr: "",
  role: "",
  roleBn: "",
  roleAr: "",
  country: "",
  countryBn: "",
  countryAr: "",
  rating: 5,
  avatarUrl: "",
  avatarPublicId: null,
  textEn: "",
  textBn: "",
  textAr: "",
  isVisible: true,
  displayOrder: 0,
};

function getInitials(name) {
  const parts = String(name || "")
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return "Q";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export default function AdminReviewsClient({ initialReviews = [] }) {
  const { lang, t, formatNumber } = useLanguage();
  const [reviews, setReviews] = useState(
    Array.isArray(initialReviews) ? initialReviews : []
  );
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [visibilityFilter, setVisibilityFilter] = useState("all"); // "all" | "visible" | "hidden"

  // Modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const avatarInputRef = useRef(null);

  // Action states
  const [togglingId, setTogglingId] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const stats = useMemo(() => {
    const total = reviews.length;
    const visible = reviews.filter((r) => r.isVisible !== false).length;
    const hidden = total - visible;
    const avg =
      total > 0
        ? (
            reviews.reduce((sum, r) => sum + (Number(r.rating) || 5), 0) / total
          ).toFixed(1)
        : "0.0";
    return { total, visible, hidden, avg };
  }, [reviews]);

  const filteredReviews = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return reviews.filter((r) => {
      const isVis = r.isVisible !== false;
      if (visibilityFilter === "visible" && !isVis) return false;
      if (visibilityFilter === "hidden" && isVis) return false;
      if (!q) return true;
      const haystack = [
        r.reviewerName,
        r.role,
        r.country,
        r.textEn,
        r.textBn,
        r.textAr,
        r.translations?.en?.reviewerName,
        r.translations?.bn?.reviewerName,
        r.translations?.ar?.reviewerName,
        r.translations?.en?.role,
        r.translations?.bn?.role,
        r.translations?.ar?.role,
        r.translations?.en?.country,
        r.translations?.bn?.country,
        r.translations?.ar?.country,
        r.translations?.en?.text,
        r.translations?.bn?.text,
        r.translations?.ar?.text,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [reviews, searchQuery, visibilityFilter]);

  const fetchReviews = async (showSpinner = true) => {
    if (showSpinner) setLoading(true);
    try {
      const res = await fetch(buildApiUrl("/api/testimonials"), {
        headers: buildClientAuthHeaders(),
        cache: "no-store",
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && Array.isArray(data.testimonials)) {
        setReviews(data.testimonials);
      } else if (res.ok && Array.isArray(data)) {
        setReviews(data);
      } else {
        toast.error(resolveApiMessage(data.message, t("adminReviews.errLoad"), t));
      }
    } catch {
      toast.error(t("toasts.networkError"));
    } finally {
      setLoading(false);
    }
  };

  const openAddModal = () => {
    setEditingId(null);
    setFormData(EMPTY_FORM);
    setModalOpen(true);
  };

  const openEditModal = (item) => {
    setEditingId(item._id);
    setFormData({
      reviewerName: getEditableField(item, "reviewerName", "en") || item.name || "",
      reviewerNameBn: getEditableField(item, "reviewerName", "bn"),
      reviewerNameAr: getEditableField(item, "reviewerName", "ar"),
      role: getEditableField(item, "role", "en"),
      roleBn: getEditableField(item, "role", "bn"),
      roleAr: getEditableField(item, "role", "ar"),
      country: getEditableField(item, "country", "en"),
      countryBn: getEditableField(item, "country", "bn"),
      countryAr: getEditableField(item, "country", "ar"),
      rating: Number(item.rating) || 5,
      avatarUrl: item.avatarUrl || "",
      avatarPublicId: item.avatarPublicId || null,
      textEn: item.textEn || getEditableField(item, "text", "en"),
      textBn: item.textBn || getEditableField(item, "text", "bn"),
      textAr: item.textAr || getEditableField(item, "text", "ar"),
      isVisible: item.isVisible !== false,
      displayOrder: Number(item.displayOrder) || 0,
    });
    setModalOpen(true);
  };

  const closeModal = () => {
    if (saving || uploadingAvatar) return;
    setModalOpen(false);
    setEditingId(null);
    setFormData(EMPTY_FORM);
  };

  const handleAvatarUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      toast.error(t("adminReviews.errImageType"));
      return;
    }
    if (file.size > MAX_AVATAR_BYTES) {
      toast.error(t("adminReviews.errImageSize"));
      return;
    }

    const reader = new FileReader();
    reader.onload = async () => {
      const dataUri = typeof reader.result === "string" ? reader.result : "";
      if (!dataUri) return;
      setUploadingAvatar(true);
      try {
        const res = await fetch(buildApiUrl("/api/testimonials/upload-avatar"), {
          method: "POST",
          headers: buildClientAuthHeaders(),
          body: JSON.stringify({
            fileData: dataUri,
            fileName: file.name,
            fileSize: file.size,
          }),
        });
        const data = await res.json().catch(() => ({}));
        if (res.ok && data.success && data.url) {
          setFormData((prev) => ({
            ...prev,
            avatarUrl: data.url,
            avatarPublicId: data.publicId || null,
          }));
          toast.success(t("adminReviews.toastAvatarUploaded"));
        } else {
          toast.error(resolveApiMessage(data.message, t("adminReviews.errSave"), t));
        }
      } catch {
        toast.error(t("toasts.networkError"));
      } finally {
        setUploadingAvatar(false);
        if (avatarInputRef.current) avatarInputRef.current.value = "";
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!formData.reviewerName.trim()) {
      toast.error(t("adminReviews.errNameRequired"));
      return;
    }
    if (!formData.textEn.trim()) {
      toast.error(t("adminReviews.errTextRequired"));
      return;
    }

    setSaving(true);
    try {
      const endpoint = editingId
        ? `/api/testimonials/${encodeURIComponent(editingId)}`
        : "/api/testimonials";
      const method = editingId ? "PATCH" : "POST";

      const nameEn = formData.reviewerName.trim();
      const nameBn = formData.reviewerNameBn.trim();
      const nameAr = formData.reviewerNameAr.trim();
      const roleEn = formData.role.trim();
      const roleBn = formData.roleBn.trim();
      const roleAr = formData.roleAr.trim();
      const countryEn = formData.country.trim();
      const countryBn = formData.countryBn.trim();
      const countryAr = formData.countryAr.trim();
      const textEn = formData.textEn.trim();
      const textBn = formData.textBn.trim();
      const textAr = formData.textAr.trim();

      const res = await fetch(buildApiUrl(endpoint), {
        method,
        headers: buildClientAuthHeaders(),
        body: JSON.stringify({
          reviewerName: nameEn,
          role: roleEn,
          country: countryEn,
          rating: Number(formData.rating) || 5,
          avatarUrl: formData.avatarUrl.trim(),
          avatarPublicId: formData.avatarPublicId || null,
          textEn,
          textBn,
          textAr,
          translations: {
            en: { reviewerName: nameEn, role: roleEn, country: countryEn, text: textEn },
            bn: { reviewerName: nameBn, role: roleBn, country: countryBn, text: textBn },
            ar: { reviewerName: nameAr, role: roleAr, country: countryAr, text: textAr },
          },
          isVisible: Boolean(formData.isVisible),
          displayOrder: Number(formData.displayOrder) || 0,
        }),
      });
      const data = await res.json().catch(() => ({}));

      if (res.ok && data.success) {
        const savedItem = data.testimonial || data.data;
        if (editingId && savedItem) {
          setReviews((prev) =>
            prev.map((item) => (item._id === editingId ? savedItem : item))
          );
          toast.success(t("adminReviews.toastUpdated"));
        } else if (savedItem) {
          setReviews((prev) => [savedItem, ...prev]);
          toast.success(t("adminReviews.toastCreated"));
        } else {
          await fetchReviews(false);
          toast.success(
            editingId ? t("adminReviews.toastUpdated") : t("adminReviews.toastCreated")
          );
        }
        triggerClientTagRevalidation(["testimonials"]);
        setModalOpen(false);
        setEditingId(null);
        setFormData(EMPTY_FORM);
      } else {
        toast.error(resolveApiMessage(data.message, t("adminReviews.errSave"), t));
      }
    } catch {
      toast.error(t("toasts.networkError"));
    } finally {
      setSaving(false);
    }
  };

  const handleToggleVisibility = async (item) => {
    const nextVisible = item.isVisible === false;
    setTogglingId(item._id);
    try {
      const res = await fetch(
        buildApiUrl(`/api/testimonials/${encodeURIComponent(item._id)}`),
        {
          method: "PATCH",
          headers: buildClientAuthHeaders(),
          body: JSON.stringify({ isVisible: nextVisible }),
        }
      );
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.success) {
        setReviews((prev) =>
          prev.map((r) =>
            r._id === item._id
              ? { ...(data.testimonial || r), isVisible: nextVisible }
              : r
          )
        );
        triggerClientTagRevalidation(["testimonials"]);
        toast.success(
          nextVisible
            ? t("adminReviews.toastVisibilityOn")
            : t("adminReviews.toastVisibilityOff")
        );
      } else {
        toast.error(resolveApiMessage(data.message, t("adminReviews.errSave"), t));
      }
    } catch {
      toast.error(t("toasts.networkError"));
    } finally {
      setTogglingId(null);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const res = await fetch(
        buildApiUrl(`/api/testimonials/${encodeURIComponent(deleteTarget._id)}`),
        {
          method: "DELETE",
          headers: buildClientAuthHeaders(),
        }
      );
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.success) {
        setReviews((prev) => prev.filter((r) => r._id !== deleteTarget._id));
        triggerClientTagRevalidation(["testimonials"]);
        toast.success(t("adminReviews.toastDeleted"));
        setDeleteTarget(null);
      } else {
        toast.error(resolveApiMessage(data.message, t("adminReviews.errDelete"), t));
      }
    } catch {
      toast.error(t("toasts.networkError"));
    } finally {
      setDeleting(false);
    }
  };

  const getPreviewText = (item) => {
    if (lang === "ar") return item.textAr || item.textEn || item.textBn || "";
    if (lang === "bn") return item.textBn || item.textEn || item.textAr || "";
    return item.textEn || item.textBn || item.textAr || "";
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="card-white dark:bg-[#0F1F3D] dark:border-[#244785] flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1.5">
          <div className="section-pill dark:bg-[#162C54] dark:border-[#244785] dark:text-[#90CAF9]">
            <MessageSquareQuote className="w-3.5 h-3.5 text-[#2196F3]" />
            <span>{t("adminReviews.pageBadge")}</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-[#0D47A1] dark:text-white tracking-tight">
            {t("adminReviews.pageTitle")}
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 max-w-2xl">
            {t("adminReviews.pageSubtitle")}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => fetchReviews(true)}
            disabled={loading}
            className="btn-outline dark:border-[#244785] dark:text-[#90CAF9] dark:hover:bg-[#162C54]"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
            <span>{t("common.refresh")}</span>
          </button>
          <button
            type="button"
            onClick={openAddModal}
            className="btn-primary py-2.5 px-4"
          >
            <Plus className="w-4 h-4" />
            <span>{t("adminReviews.addReviewBtn")}</span>
          </button>
        </div>
      </div>

      {/* Stats Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="card-white-sm dark:bg-[#0F1F3D] dark:border-[#244785] flex items-center justify-between">
          <div>
            <p className="text-[11px] font-bold text-slate-500 dark:text-slate-400">
              {t("adminReviews.totalReviews")}
            </p>
            <p className="text-2xl font-extrabold text-[#0D47A1] dark:text-white mt-0.5">
              {formatNumber(stats.total)}
            </p>
          </div>
          <div className="icon-box-primary dark:bg-[#162C54] dark:border-[#244785]">
            <MessageSquareQuote className="w-5 h-5" />
          </div>
        </div>

        <div className="card-white-sm dark:bg-[#0F1F3D] dark:border-[#244785] flex items-center justify-between">
          <div>
            <p className="text-[11px] font-bold text-slate-500 dark:text-slate-400">
              {t("adminReviews.visibleCount")}
            </p>
            <p className="text-2xl font-extrabold text-emerald-700 dark:text-emerald-400 mt-0.5">
              {formatNumber(stats.visible)}
            </p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
            <Eye className="w-5 h-5" />
          </div>
        </div>

        <div className="card-white-sm dark:bg-[#0F1F3D] dark:border-[#244785] flex items-center justify-between">
          <div>
            <p className="text-[11px] font-bold text-slate-500 dark:text-slate-400">
              {t("adminReviews.hiddenCount")}
            </p>
            <p className="text-2xl font-extrabold text-amber-700 dark:text-amber-400 mt-0.5">
              {formatNumber(stats.hidden)}
            </p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-amber-50 dark:bg-amber-950/60 border border-amber-200 dark:border-amber-800 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0">
            <EyeOff className="w-5 h-5" />
          </div>
        </div>

        <div className="card-white-sm dark:bg-[#0F1F3D] dark:border-[#244785] flex items-center justify-between">
          <div>
            <p className="text-[11px] font-bold text-slate-500 dark:text-slate-400">
              {t("adminReviews.avgRating")}
            </p>
            <p className="text-2xl font-extrabold text-[#0D47A1] dark:text-white mt-0.5">
              {formatNumber(stats.avg)}
            </p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-amber-50 dark:bg-amber-950/60 border border-amber-200 dark:border-amber-800 text-amber-500 flex items-center justify-center shrink-0">
            <Star className="w-5 h-5 fill-amber-400" />
          </div>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="card-white-sm dark:bg-[#0F1F3D] dark:border-[#244785] flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          {[
            { id: "all", label: t("adminReviews.filterAll") },
            { id: "visible", label: t("adminReviews.filterVisible") },
            { id: "hidden", label: t("adminReviews.filterHidden") },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setVisibilityFilter(tab.id)}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold transition cursor-pointer ${
                visibilityFilter === tab.id
                  ? "bg-[#0D47A1] dark:bg-[#2196F3] text-white shadow-xs"
                  : "bg-[#F4F9FF] dark:bg-[#13264A] text-[#0D47A1] dark:text-[#90CAF9] border border-[#90CAF9]/70 dark:border-[#244785] hover:bg-[#E3F2FD]"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-80">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={t("adminReviews.searchPlaceholder")}
            className="form-input ps-9 dark:bg-[#13264A] dark:border-[#244785] dark:text-slate-100"
          />
          <Search className="w-4 h-4 text-[#2196F3] absolute start-3 top-1/2 -translate-y-1/2" />
        </div>
      </div>

      {/* Reviews Grid */}
      {filteredReviews.length === 0 ? (
        <div className="card-white dark:bg-[#0F1F3D] dark:border-[#244785] text-center py-12 space-y-3">
          <MessageSquareQuote className="w-10 h-10 text-[#2196F3] mx-auto" />
          <h3 className="text-base font-extrabold text-[#0D47A1] dark:text-white">
            {t("adminReviews.noReviewsTitle")}
          </h3>
          <p className="text-xs text-slate-600 dark:text-slate-300 max-w-md mx-auto">
            {t("adminReviews.noReviewsDesc")}
          </p>
          <button
            type="button"
            onClick={openAddModal}
            className="btn-primary mt-2"
          >
            <Plus className="w-4 h-4" />
            <span>{t("adminReviews.addReviewBtn")}</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {filteredReviews.map((item) => {
            const isVis = item.isVisible !== false;
            const rating = Math.min(5, Math.max(1, Math.round(Number(item.rating) || 5)));

            return (
              <div
                key={item._id}
                className={`rounded-2xl bg-white dark:bg-[#0F1F3D] border p-5 shadow-soft flex flex-col justify-between gap-4 transition ${
                  isVis
                    ? "border-[#90CAF9]/70 dark:border-[#244785]"
                    : "border-amber-300/80 dark:border-amber-800/70 opacity-85"
                }`}
              >
                <div className="space-y-3.5">
                  {/* Top Profile + Visibility Badge */}
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      {item.avatarUrl ? (
                        <img
                          src={item.avatarUrl}
                          alt={item.reviewerName}
                          className="w-11 h-11 rounded-full object-cover border border-[#90CAF9] shrink-0"
                        />
                      ) : (
                        <div className="w-11 h-11 rounded-full bg-gradient-to-br from-[#072B66] to-[#2196F3] text-white font-extrabold text-xs flex items-center justify-center shrink-0">
                          {getInitials(item.reviewerName)}
                        </div>
                      )}

                      <div className="min-w-0">
                        <h3 className="text-sm font-extrabold text-[#0D47A1] dark:text-white truncate">
                          {getLocalizedText(item, "reviewerName", lang, item.name || "")}
                        </h3>
                        {getLocalizedText(item, "role", lang, "") && (
                          <p className="text-[11px] font-semibold text-slate-600 dark:text-slate-300 truncate">
                            {getLocalizedText(item, "role", lang, "")}
                          </p>
                        )}
                        {getLocalizedText(item, "country", lang, "") && (
                          <span className="inline-flex items-center gap-1 text-[10px] font-bold text-[#2196F3] dark:text-[#64B5F6] mt-0.5">
                            <Globe2 className="w-3 h-3" />
                            <span>{getLocalizedText(item, "country", lang, "")}</span>
                          </span>
                        )}
                      </div>
                    </div>

                    <span className={isVis ? "badge-active shrink-0" : "badge-pending shrink-0"}>
                      {isVis ? t("adminReviews.visibleBadge") : t("adminReviews.hiddenBadge")}
                    </span>
                  </div>

                  {/* Rating + Available Languages */}
                  <div className="flex items-center justify-between gap-2">
                    <div className="inline-flex items-center gap-0.5">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star
                          key={i}
                          className={`w-3.5 h-3.5 ${
                            i < rating
                              ? "text-amber-400 fill-amber-400"
                              : "text-slate-300 dark:text-slate-600"
                          }`}
                        />
                      ))}
                    </div>

                    <div className="flex items-center gap-1">
                      {item.textEn && (
                        <span className="px-1.5 py-0.5 rounded bg-[#E3F2FD] dark:bg-[#162C54] text-[#0D47A1] dark:text-[#90CAF9] text-[10px] font-extrabold">
                          EN
                        </span>
                      )}
                      {item.textBn && (
                        <span className="px-1.5 py-0.5 rounded bg-[#E3F2FD] dark:bg-[#162C54] text-[#0D47A1] dark:text-[#90CAF9] text-[10px] font-extrabold">
                          BN
                        </span>
                      )}
                      {item.textAr && (
                        <span className="px-1.5 py-0.5 rounded bg-[#E3F2FD] dark:bg-[#162C54] text-[#0D47A1] dark:text-[#90CAF9] text-[10px] font-extrabold">
                          AR
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Review Excerpt */}
                  <p className="text-xs text-slate-700 dark:text-slate-200 leading-relaxed line-clamp-4 bg-[#F4F9FF] dark:bg-[#13264A] border border-[#90CAF9]/40 dark:border-[#1E3A6D] rounded-xl p-3">
                    {getPreviewText(item)}
                  </p>
                </div>

                {/* Actions Footer */}
                <div className="pt-3 border-t border-[#90CAF9]/40 dark:border-[#1E3A6D] flex items-center justify-between gap-2">
                  <button
                    type="button"
                    disabled={togglingId === item._id}
                    onClick={() => handleToggleVisibility(item)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#90CAF9]/80 dark:border-[#244785] bg-[#F4F9FF] dark:bg-[#13264A] text-[11px] font-bold text-[#0D47A1] dark:text-[#90CAF9] hover:bg-[#E3F2FD] transition cursor-pointer disabled:opacity-50"
                  >
                    {togglingId === item._id ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : isVis ? (
                      <EyeOff className="w-3.5 h-3.5 text-amber-600" />
                    ) : (
                      <Eye className="w-3.5 h-3.5 text-emerald-600" />
                    )}
                    <span>
                      {isVis ? t("adminReviews.hideBtn") : t("adminReviews.showBtn")}
                    </span>
                  </button>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => openEditModal(item)}
                      className="p-2 rounded-lg border border-[#90CAF9]/80 dark:border-[#244785] text-[#0D47A1] dark:text-[#90CAF9] hover:bg-[#E3F2FD] dark:hover:bg-[#162C54] transition cursor-pointer"
                      title={t("common.edit")}
                      aria-label={t("common.edit")}
                    >
                      <Pencil className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(item)}
                      className="p-2 rounded-lg border border-red-200 dark:border-rose-900/60 text-red-600 dark:text-rose-400 hover:bg-red-50 dark:hover:bg-rose-950/40 transition cursor-pointer"
                      title={t("common.delete")}
                      aria-label={t("common.delete")}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Add / Edit Review Modal */}
      {modalOpen && (
        <div className="modal-backdrop" role="dialog" aria-modal="true">
          <div className="bg-white dark:bg-[#0F1F3D] border border-[#90CAF9]/70 dark:border-[#244785] rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] flex flex-col overflow-hidden">
            <div className="modal-header dark:border-[#1E3A6D]">
              <div className="flex items-center gap-2">
                <MessageSquareQuote className="w-5 h-5 text-[#2196F3]" />
                <h2 className="text-base font-extrabold text-[#0D47A1] dark:text-white">
                  {editingId
                    ? t("adminReviews.editReviewTitle")
                    : t("adminReviews.addReviewTitle")}
                </h2>
              </div>
              <button
                type="button"
                onClick={closeModal}
                className="p-1.5 rounded-lg text-slate-500 hover:text-[#0D47A1] dark:hover:text-white cursor-pointer"
                aria-label={t("common.close")}
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="overflow-y-auto p-5 sm:p-6 space-y-4">
              <TrilingualField
                label={t("adminReviews.reviewerName")}
                required
                valueEn={formData.reviewerName}
                valueBn={formData.reviewerNameBn}
                valueAr={formData.reviewerNameAr}
                onChangeEn={(val) =>
                  setFormData((prev) => ({ ...prev, reviewerName: val }))
                }
                onChangeBn={(val) =>
                  setFormData((prev) => ({ ...prev, reviewerNameBn: val }))
                }
                onChangeAr={(val) =>
                  setFormData((prev) => ({ ...prev, reviewerNameAr: val }))
                }
                placeholderEn="e.g. Abdullah Al-Mansoor"
                placeholderBn="যেমন: আবদুল্লাহ আল-মানসুর"
                placeholderAr="مثال: عبد الله المنصور"
              />

              <TrilingualField
                label={t("adminReviews.roleLabel")}
                valueEn={formData.role}
                valueBn={formData.roleBn}
                valueAr={formData.roleAr}
                onChangeEn={(val) => setFormData((prev) => ({ ...prev, role: val }))}
                onChangeBn={(val) => setFormData((prev) => ({ ...prev, roleBn: val }))}
                onChangeAr={(val) => setFormData((prev) => ({ ...prev, roleAr: val }))}
                placeholderEn="e.g. Parent of Hifz Student"
                placeholderBn="যেমন: হিফজ শিক্ষার্থীর অভিভাবক"
                placeholderAr="مثال: ولي أمر طالب حفظ"
              />

              <TrilingualField
                label={t("adminReviews.countryLabel")}
                valueEn={formData.country}
                valueBn={formData.countryBn}
                valueAr={formData.countryAr}
                onChangeEn={(val) => setFormData((prev) => ({ ...prev, country: val }))}
                onChangeBn={(val) => setFormData((prev) => ({ ...prev, countryBn: val }))}
                onChangeAr={(val) => setFormData((prev) => ({ ...prev, countryAr: val }))}
                placeholderEn="e.g. United Kingdom"
                placeholderBn="যেমন: যুক্তরাজ্য"
                placeholderAr="مثال: المملكة المتحدة"
              />

              <div>
                <label className="form-label dark:text-[#90CAF9]">
                  {t("adminReviews.ratingLabel")}
                </label>
                <div className="flex items-center gap-1.5 pt-1.5">
                  {[1, 2, 3, 4, 5].map((starVal) => (
                    <button
                      key={starVal}
                      type="button"
                      onClick={() =>
                        setFormData((prev) => ({ ...prev, rating: starVal }))
                      }
                      className="p-1 rounded-lg hover:bg-[#E3F2FD] dark:hover:bg-[#162C54] transition cursor-pointer"
                      aria-label={`${starVal} stars`}
                    >
                      <Star
                        className={`w-6 h-6 ${
                          starVal <= formData.rating
                            ? "text-amber-400 fill-amber-400"
                            : "text-slate-300 dark:text-slate-600"
                        }`}
                      />
                    </button>
                  ))}
                  <span className="ms-2 text-xs font-extrabold text-[#0D47A1] dark:text-[#90CAF9]">
                    {formatNumber(formData.rating)} / {formatNumber(5)}
                  </span>
                </div>
              </div>

              {/* Avatar Photo URL + Upload */}
              <div className="space-y-2">
                <label className="form-label dark:text-[#90CAF9]">
                  {t("adminReviews.avatarLabel")}
                </label>
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
                  {formData.avatarUrl && (
                    <img
                      src={formData.avatarUrl}
                      alt="Avatar preview"
                      className="w-10 h-10 rounded-full object-cover border border-[#90CAF9] shrink-0"
                    />
                  )}
                  <input
                    type="url"
                    value={formData.avatarUrl}
                    onChange={(e) =>
                      setFormData((prev) => ({
                        ...prev,
                        avatarUrl: e.target.value,
                        avatarPublicId: null,
                      }))
                    }
                    placeholder={t("adminReviews.avatarUrlPlaceholder")}
                    className="form-input flex-1 dark:bg-[#13264A] dark:border-[#244785] dark:text-slate-100"
                  />
                  <input
                    ref={avatarInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleAvatarUpload}
                    className="hidden"
                  />
                  <button
                    type="button"
                    disabled={uploadingAvatar}
                    onClick={() => avatarInputRef.current?.click()}
                    className="btn-outline py-2 px-3 shrink-0 dark:border-[#244785] dark:text-[#90CAF9]"
                  >
                    {uploadingAvatar ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Upload className="w-3.5 h-3.5" />
                    )}
                    <span>
                      {uploadingAvatar
                        ? t("adminReviews.uploadingPhoto")
                        : t("adminReviews.uploadPhoto")}
                    </span>
                  </button>
                  {formData.avatarUrl && (
                    <button
                      type="button"
                      onClick={() =>
                        setFormData((prev) => ({
                          ...prev,
                          avatarUrl: "",
                          avatarPublicId: null,
                        }))
                      }
                      className="text-xs font-bold text-red-600 dark:text-rose-400 hover:underline px-1 cursor-pointer"
                    >
                      {t("adminReviews.removePhoto")}
                    </button>
                  )}
                </div>
              </div>

              {/* Multilingual Review Texts (EN Required + BN & AR Optional) */}
              <TrilingualField
                label={t("adminReviews.textEnLabel")}
                required
                as="textarea"
                rows={3}
                valueEn={formData.textEn}
                valueBn={formData.textBn}
                valueAr={formData.textAr}
                onChangeEn={(val) => setFormData((prev) => ({ ...prev, textEn: val }))}
                onChangeBn={(val) => setFormData((prev) => ({ ...prev, textBn: val }))}
                onChangeAr={(val) => setFormData((prev) => ({ ...prev, textAr: val }))}
                placeholderEn="Write the testimonial in English..."
                placeholderBn="বাংলায় শিক্ষার্থী বা অভিভাবকের মতামত লিখুন..."
                placeholderAr="اكتب تقييم الطالب أو ولي الأمر باللغة العربية..."
              />

              {/* Visibility & Order */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
                <label className="flex items-center gap-2.5 p-3 rounded-xl bg-[#F4F9FF] dark:bg-[#13264A] border border-[#90CAF9]/60 dark:border-[#244785] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.isVisible}
                    onChange={(e) =>
                      setFormData((prev) => ({ ...prev, isVisible: e.target.checked }))
                    }
                    className="w-4 h-4 accent-[#0D47A1]"
                  />
                  <span className="text-xs font-bold text-[#0D47A1] dark:text-white">
                    {t("adminReviews.visibleToggleLabel")}
                  </span>
                </label>

                <div>
                  <label className="form-label dark:text-[#90CAF9]">
                    {t("adminReviews.displayOrderLabel")}
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={formData.displayOrder}
                    onChange={(e) =>
                      setFormData((prev) => ({
                        ...prev,
                        displayOrder: Number(e.target.value) || 0,
                      }))
                    }
                    className="form-input dark:bg-[#13264A] dark:border-[#244785] dark:text-slate-100"
                  />
                </div>
              </div>

              <div className="pt-4 border-t border-slate-200 dark:border-[#1E3A6D] flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={closeModal}
                  disabled={saving}
                  className="btn-outline dark:border-[#244785] dark:text-[#90CAF9]"
                >
                  {t("common.cancel")}
                </button>
                <button
                  type="submit"
                  disabled={saving || uploadingAvatar}
                  className="btn-primary py-2.5 px-5"
                >
                  {saving ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <CheckCircle2 className="w-4 h-4" />
                  )}
                  <span>
                    {saving ? t("common.saving") : t("common.saveChanges")}
                  </span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteTarget && (
        <div className="modal-backdrop" role="dialog" aria-modal="true">
          <div className="modal-dialog dark:bg-[#0F1F3D] dark:border-[#244785]">
            <div className="modal-header dark:border-[#1E3A6D]">
              <h3 className="text-base font-extrabold text-red-600 dark:text-rose-400">
                {t("adminReviews.confirmDeleteTitle")}
              </h3>
              <button
                type="button"
                onClick={() => !deleting && setDeleteTarget(null)}
                className="p-1 text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="modal-body space-y-2">
              <p className="text-sm font-bold text-[#0D47A1] dark:text-white">
                {getLocalizedText(deleteTarget, "reviewerName", lang, deleteTarget.reviewerName)}
              </p>
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                {t("adminReviews.confirmDeleteDesc")}
              </p>
            </div>
            <div className="modal-footer dark:bg-[#13264A] dark:border-[#1E3A6D]">
              <button
                type="button"
                disabled={deleting}
                onClick={() => setDeleteTarget(null)}
                className="btn-outline dark:border-[#244785] dark:text-[#90CAF9]"
              >
                {t("common.cancel")}
              </button>
              <button
                type="button"
                disabled={deleting}
                onClick={handleConfirmDelete}
                className="btn-danger py-2 px-4"
              >
                {deleting ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Trash2 className="w-3.5 h-3.5" />
                )}
                <span>{t("common.confirmDelete")}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
