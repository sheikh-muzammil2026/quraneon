"use client";
/* eslint-disable @next/next/no-img-element */

import { useState, useMemo, useRef } from "react";
import Link from "next/link";
import {
  Images,
  ImagePlus,
  Video,
  Trash2,
  RefreshCw,
  Upload,
  Play,
  Eye,
  X,
  ExternalLink,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Film,
  Sparkles,
} from "lucide-react";
import { toast } from "react-toastify";
import { resolveApiMessage } from "@/lib/toast-utils";
import { getCurrentUser } from "@/lib/store";
import { buildApiUrl } from "@/lib/api-client";
import { triggerClientTagRevalidation } from "@/lib/client-cache";
import { normalizeVideoUrl } from "@/lib/media-utils";
import {
  GALLERY_CATEGORY_OPTIONS,
  getGalleryCategoryLabel,
  getGalleryTitleLabel,
} from "@/lib/gallery-categories";
import { getLocalizedText } from "@/lib/localized-content";
import TrilingualField from "@/components/shared/TrilingualField";
import { useLanguage } from "@/context/LanguageContext";

const MAX_IMAGE_BYTES = 8 * 1024 * 1024; // 8MB

export default function AdminGalleryClient({ initialGallery = [] }) {
  const { lang, t, formatNumber, formatDate } = useLanguage();
  const [items, setItems] = useState(initialGallery);
  const [loading, setLoading] = useState(false);
  const [activeMode, setActiveMode] = useState("image"); // "image" | "video"
  const [filterType, setFilterType] = useState("all"); // "all" | "image" | "video"
  const [previewItem, setPreviewItem] = useState(null);
  const [deletingId, setDeletingId] = useState(null);

  // Image form state (3-language)
  const [imageTitle, setImageTitle] = useState("");
  const [imageTitleBn, setImageTitleBn] = useState("");
  const [imageTitleAr, setImageTitleAr] = useState("");
  const [imageCategory, setImageCategory] = useState(
    GALLERY_CATEGORY_OPTIONS[0].value
  );
  const [imageDesc, setImageDesc] = useState("");
  const [imageDescBn, setImageDescBn] = useState("");
  const [imageDescAr, setImageDescAr] = useState("");
  const [selectedFile, setSelectedFile] = useState(null);
  const [localPreview, setLocalPreview] = useState("");
  const [uploadingImage, setUploadingImage] = useState(false);
  const fileInputRef = useRef(null);

  // Video form state (3-language)
  const [videoTitle, setVideoTitle] = useState("");
  const [videoTitleBn, setVideoTitleBn] = useState("");
  const [videoTitleAr, setVideoTitleAr] = useState("");
  const [videoCategory, setVideoCategory] = useState(
    GALLERY_CATEGORY_OPTIONS[1].value
  );
  const [videoDesc, setVideoDesc] = useState("");
  const [videoDescBn, setVideoDescBn] = useState("");
  const [videoDescAr, setVideoDescAr] = useState("");
  const [videoUrl, setVideoUrl] = useState("");
  const [savingVideo, setSavingVideo] = useState(false);

  const translateCategory = (cat) => getGalleryCategoryLabel(cat, t);
  const resolveDisplayTitle = (item) =>
    getGalleryTitleLabel(getLocalizedText(item, "title", lang, ""), item, t);
  const resolveDisplayDesc = (item) =>
    getLocalizedText(item, "description", lang, "");

  const getVideoErrorMessage = (check) => {
    if (!check || check.valid) return "";
    if (check.reason === "empty") return t("adminGallery.errVideoUrlReq");
    return t("adminGallery.errVideoUrlInvalid");
  };

  const parsedVideoPreview = useMemo(() => {
    if (!videoUrl.trim()) return null;
    return normalizeVideoUrl(videoUrl);
  }, [videoUrl]);

  const getAuthHeaders = () => {
    const user = getCurrentUser();
    return {
      "x-user-id": user?.id || user?._id || "",
      "x-user-role": user?.role || "admin",
      "x-user-email": user?.email || "",
    };
  };

  const fetchGallery = async (showSpinner = true) => {
    if (showSpinner) setLoading(true);
    try {
      const res = await fetch(buildApiUrl("/api/gallery"), { cache: "no-store" });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.success && Array.isArray(data.items)) {
        setItems(data.items);
      } else {
        toast.error(resolveApiMessage(data.message, t("adminGallery.errLoad"), t));
      }
    } catch {
      toast.error(t("toasts.networkError"));
    } finally {
      setLoading(false);
    }
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      toast.error(t("adminGallery.errImageType"));
      return;
    }
    if (file.size > MAX_IMAGE_BYTES) {
      toast.error(t("adminGallery.errImageSize"));
      return;
    }

    setSelectedFile(file);
    const reader = new FileReader();
    reader.onload = () => {
      setLocalPreview(typeof reader.result === "string" ? reader.result : "");
    };
    reader.readAsDataURL(file);
  };

  const clearSelectedFile = () => {
    setSelectedFile(null);
    setLocalPreview("");
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleImageSubmit = async (e) => {
    e.preventDefault();
    if (!localPreview) {
      toast.error(t("adminGallery.errSelectPhoto"));
      return;
    }

    setUploadingImage(true);
    try {
      const authHeaders = getAuthHeaders();

      // Step 1: Upload to Cloudinary
      const uploadRes = await fetch(buildApiUrl("/api/gallery/upload"), {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...authHeaders,
        },
        body: JSON.stringify({
          fileData: localPreview,
          folder: "imadrasah/gallery",
        }),
      });
      const uploadData = await uploadRes.json().catch(() => ({}));

      if (!uploadRes.ok || !uploadData.success || !uploadData.url) {
        toast.error(resolveApiMessage(uploadData.message, t("adminGallery.errCloudinary"), t));
        setUploadingImage(false);
        return;
      }

      // Step 2: Save metadata in MongoDB gallery collection
      const cleanImgTitleEn =
        imageTitle.trim() ||
        selectedFile?.name?.replace(/\.[^.]+$/, "") ||
        "Academy Photo";
      const cleanImgTitleBn = imageTitleBn.trim();
      const cleanImgTitleAr = imageTitleAr.trim();
      const cleanImgDescEn = imageDesc.trim();
      const cleanImgDescBn = imageDescBn.trim();
      const cleanImgDescAr = imageDescAr.trim();

      const createRes = await fetch(buildApiUrl("/api/gallery"), {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...authHeaders,
        },
        body: JSON.stringify({
          type: "image",
          title: cleanImgTitleEn,
          titleEn: cleanImgTitleEn,
          titleBn: cleanImgTitleBn,
          titleAr: cleanImgTitleAr,
          category: imageCategory,
          description: cleanImgDescEn,
          translations: {
            en: { title: cleanImgTitleEn, description: cleanImgDescEn },
            bn: { title: cleanImgTitleBn, description: cleanImgDescBn },
            ar: { title: cleanImgTitleAr, description: cleanImgDescAr },
          },
          url: uploadData.url,
          publicId: uploadData.publicId || null,
        }),
      });
      const createData = await createRes.json().catch(() => ({}));

      if (createRes.ok && createData.success && createData.item) {
        toast.success(resolveApiMessage(createData.message, t("adminGallery.photoAddedToast"), t));
        triggerClientTagRevalidation("gallery");
        setItems((prev) => [createData.item, ...prev]);
        setImageTitle("");
        setImageTitleBn("");
        setImageTitleAr("");
        setImageDesc("");
        setImageDescBn("");
        setImageDescAr("");
        clearSelectedFile();
      } else {
        toast.error(resolveApiMessage(createData.message, t("adminGallery.errSavePhoto"), t));
      }
    } catch {
      toast.error(t("toasts.networkError"));
    } finally {
      setUploadingImage(false);
    }
  };

  const handleVideoSubmit = async (e) => {
    e.preventDefault();
    if (!videoUrl.trim()) {
      toast.error(t("adminGallery.errVideoUrlReq"));
      return;
    }

    const check = normalizeVideoUrl(videoUrl);
    if (!check.valid) {
      toast.error(getVideoErrorMessage(check));
      return;
    }

    setSavingVideo(true);
    try {
      const cleanVidTitleEn = videoTitle.trim();
      const cleanVidTitleBn = videoTitleBn.trim();
      const cleanVidTitleAr = videoTitleAr.trim();
      const cleanVidDescEn = videoDesc.trim();
      const cleanVidDescBn = videoDescBn.trim();
      const cleanVidDescAr = videoDescAr.trim();

      const res = await fetch(buildApiUrl("/api/gallery"), {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...getAuthHeaders(),
        },
        body: JSON.stringify({
          type: "video",
          title: cleanVidTitleEn,
          titleEn: cleanVidTitleEn,
          titleBn: cleanVidTitleBn,
          titleAr: cleanVidTitleAr,
          category: videoCategory,
          description: cleanVidDescEn,
          translations: {
            en: { title: cleanVidTitleEn, description: cleanVidDescEn },
            bn: { title: cleanVidTitleBn, description: cleanVidDescBn },
            ar: { title: cleanVidTitleAr, description: cleanVidDescAr },
          },
          videoUrl: videoUrl.trim(),
        }),
      });
      const data = await res.json().catch(() => ({}));

      if (res.ok && data.success && data.item) {
        toast.success(resolveApiMessage(data.message, t("adminGallery.videoAddedToast"), t));
        triggerClientTagRevalidation("gallery");
        setItems((prev) => [data.item, ...prev]);
        setVideoTitle("");
        setVideoTitleBn("");
        setVideoTitleAr("");
        setVideoDesc("");
        setVideoDescBn("");
        setVideoDescAr("");
        setVideoUrl("");
      } else {
        toast.error(resolveApiMessage(data.message, t("adminGallery.errSaveVideo"), t));
      }
    } catch {
      toast.error(t("toasts.networkError"));
    } finally {
      setSavingVideo(false);
    }
  };

  const handleDelete = async (item) => {
    const id = item._id || item.id;
    if (!confirm(t("adminGallery.confirmDelete", { title: item.title || t("adminGallery.defaultPhotoTitle") }))) {
      return;
    }

    setDeletingId(id);
    try {
      const res = await fetch(buildApiUrl(`/api/gallery/${id}`), {
        method: "DELETE",
        headers: getAuthHeaders(),
      });
      const data = await res.json().catch(() => ({}));

      if (res.ok && data.success) {
        toast.success(resolveApiMessage(data.message, t("adminGallery.deletedToast"), t));
        triggerClientTagRevalidation("gallery");
        setItems((prev) => prev.filter((x) => (x._id || x.id) !== id));
        if (previewItem && (previewItem._id || previewItem.id) === id) {
          setPreviewItem(null);
        }
      } else {
        toast.error(resolveApiMessage(data.message, t("adminGallery.errDelete"), t));
      }
    } catch {
      toast.error(t("toasts.networkError"));
    } finally {
      setDeletingId(null);
    }
  };

  const filteredItems = items.filter((item) => {
    if (filterType === "all") return true;
    return item.type === filterType;
  });

  const imageCount = items.filter((i) => i.type === "image").length;
  const videoCount = items.filter((i) => i.type === "video").length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <Link
              href="/dashboard/admin"
              className="text-xs font-bold text-[#2196F3] dark:text-[#64B5F6] hover:underline"
            >
              {t("sidebar.adminDashboard")}
            </Link>
            <span className="text-slate-400 dark:text-slate-500">/</span>
            <span className="text-xs font-bold text-[#0D47A1] dark:text-[#90CAF9]">
              {t("adminGallery.breadcrumb")}
            </span>
          </div>
          <h1 className="text-2xl font-extrabold text-[#0D47A1] dark:text-white mt-1 flex items-center gap-2">
            <Images className="w-6 h-6 text-[#2196F3] dark:text-[#64B5F6]" />
            <span>{t("adminGallery.title")}</span>
          </h1>
          <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
            {t("adminGallery.subtitle")}
          </p>
        </div>

        <button
          type="button"
          onClick={() => fetchGallery(true)}
          className="self-start sm:self-auto btn-outline py-2 px-3.5 text-xs"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
          <span>{t("common.refresh")}</span>
        </button>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="card-white-sm flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              {t("adminGallery.kpiTotal")}
            </p>
            <h3 className="text-2xl font-black text-[#0D47A1] dark:text-white mt-0.5">
              {formatNumber(items.length)}
            </h3>
          </div>
          <div className="icon-box-primary">
            <Sparkles className="w-5 h-5" />
          </div>
        </div>
        <div className="card-white-sm flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              {t("adminGallery.kpiPhotos")}
            </p>
            <h3 className="text-2xl font-black text-[#2196F3] dark:text-[#64B5F6] mt-0.5">
              {formatNumber(imageCount)}
            </h3>
          </div>
          <div className="icon-box-primary">
            <ImagePlus className="w-5 h-5" />
          </div>
        </div>
        <div className="card-white-sm flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              {t("adminGallery.kpiVideos")}
            </p>
            <h3 className="text-2xl font-black text-[#0D47A1] dark:text-white mt-0.5">
              {formatNumber(videoCount)}
            </h3>
          </div>
          <div className="icon-box-primary">
            <Video className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* Add Media Card */}
      <div className="card-white space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#90CAF9]/40 dark:border-[#1E3A6D] pb-4">
          <div>
            <h2 className="text-base font-extrabold text-[#0D47A1] dark:text-white">
              {t("adminGallery.addHeading")}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {t("adminGallery.addSub")}
            </p>
          </div>

          <div className="inline-flex bg-[#E3F2FD] dark:bg-[#13264A] p-1 rounded-xl border border-[#90CAF9]/70 dark:border-[#1E3A6D]">
            <button
              type="button"
              onClick={() => setActiveMode("image")}
              className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                activeMode === "image"
                  ? "bg-[#0D47A1] dark:bg-[#2196F3] text-white shadow-xs"
                  : "text-[#0D47A1] dark:text-[#90CAF9] hover:bg-white/60 dark:hover:bg-[#162C54]"
              }`}
            >
              <ImagePlus className="w-3.5 h-3.5" />
              <span>{t("adminGallery.tabUploadPhoto")}</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveMode("video")}
              className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                activeMode === "video"
                  ? "bg-[#0D47A1] dark:bg-[#2196F3] text-white shadow-xs"
                  : "text-[#0D47A1] dark:text-[#90CAF9] hover:bg-white/60 dark:hover:bg-[#162C54]"
              }`}
            >
              <Video className="w-3.5 h-3.5" />
              <span>{t("adminGallery.tabVideoLink")}</span>
            </button>
          </div>
        </div>

        {/* Mode 1: Cloudinary Image Upload */}
        {activeMode === "image" ? (
          <form onSubmit={handleImageSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-5">
              <label className="form-label">{t("adminGallery.selectPhotoLabel")}</label>
              <div className="border-2 border-dashed border-[#90CAF9] dark:border-[#244785] rounded-2xl bg-[#E3F2FD]/30 dark:bg-[#0B1730] p-4 text-center relative min-h-[210px] flex flex-col items-center justify-center">
                {localPreview ? (
                  <div className="w-full space-y-2.5">
                    <div className="relative rounded-xl overflow-hidden border border-[#90CAF9] dark:border-[#1E3A6D] bg-white dark:bg-[#0F1F3D] aspect-video">
                      <img
                        src={localPreview}
                        alt="Preview"
                        className="w-full h-full object-cover"
                      />
                      <button
                        type="button"
                        onClick={clearSelectedFile}
                        className="absolute top-2 end-2 bg-rose-600 text-white p-1 rounded-full shadow-sm hover:bg-rose-700 cursor-pointer"
                        title={t("adminGallery.removePhotoTitle")}
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <p className="text-[11px] text-slate-600 dark:text-slate-300 truncate" dir="ltr">
                      {selectedFile?.name} ({((selectedFile?.size || 0) / 1024 / 1024).toFixed(2)} MB)
                    </p>
                  </div>
                ) : (
                  <label className="cursor-pointer flex flex-col items-center gap-2 py-6 w-full">
                    <div className="w-12 h-12 rounded-2xl bg-white dark:bg-[#13264A] border border-[#90CAF9] dark:border-[#1E3A6D] text-[#2196F3] dark:text-[#64B5F6] flex items-center justify-center shadow-2xs">
                      <Upload className="w-6 h-6" />
                    </div>
                    <span className="text-xs font-bold text-[#0D47A1] dark:text-white">
                      {t("adminGallery.clickToChoosePhoto")}
                    </span>
                    <span className="text-[11px] text-slate-500 dark:text-slate-400">
                      {t("adminGallery.cloudinaryAutoHint")}
                    </span>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      onChange={handleFileChange}
                      className="hidden"
                    />
                  </label>
                )}
              </div>
            </div>

            <div className="lg:col-span-7 space-y-4">
              <TrilingualField
                label={t("adminGallery.titleOptLabel")}
                required
                valueEn={imageTitle}
                valueBn={imageTitleBn}
                valueAr={imageTitleAr}
                onChangeEn={setImageTitle}
                onChangeBn={setImageTitleBn}
                onChangeAr={setImageTitleAr}
                placeholderEn="e.g. Annual Quran Recitation Ceremony 2026"
                placeholderBn="যেমন: হিফজ সমাপনী অনুষ্ঠান ২০২৬"
                placeholderAr="مثال: حفل ختام حفظ القرآن الكريم 2026"
              />

              <div>
                <label className="form-label">{t("adminGallery.categoryLabel")}</label>
                <select
                  value={imageCategory}
                  onChange={(e) => setImageCategory(e.target.value)}
                  className="form-select"
                >
                  {GALLERY_CATEGORY_OPTIONS.map((cat) => (
                    <option key={cat.value} value={cat.value}>
                      {t(cat.key)}
                    </option>
                  ))}
                </select>
              </div>

              <TrilingualField
                label={t("adminGallery.descOptLabel")}
                as="textarea"
                rows={2}
                valueEn={imageDesc}
                valueBn={imageDescBn}
                valueAr={imageDescAr}
                onChangeEn={setImageDesc}
                onChangeBn={setImageDescBn}
                onChangeAr={setImageDescAr}
                placeholderEn="Write a brief caption for this photo..."
                placeholderBn="ছবি সম্পর্কে ছোট বিবরণ লিখুন..."
                placeholderAr="اكتب وصفاً موجزاً لهذه الصورة..."
              />

              <div className="flex justify-end pt-1">
                <button
                  type="submit"
                  disabled={uploadingImage || !localPreview}
                  className="btn-primary py-2.5 px-6 text-xs"
                >
                  {uploadingImage ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>{t("adminGallery.uploadingCloudinary")}</span>
                    </>
                  ) : (
                    <>
                      <Upload className="w-4 h-4" />
                      <span>{t("adminGallery.addPhotoBtn")}</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </form>
        ) : (
          /* Mode 2: YouTube / Facebook Video Link */
          <form onSubmit={handleVideoSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-7 space-y-4">
              <div>
                <label className="form-label">{t("adminGallery.videoUrlLabel")}</label>
                <input
                  type="url"
                  dir="ltr"
                  required
                  value={videoUrl}
                  onChange={(e) => setVideoUrl(e.target.value)}
                  placeholder={t("adminGallery.videoUrlPlaceholder")}
                  className="form-input"
                />
                {parsedVideoPreview && (
                  <div className="mt-2">
                    {parsedVideoPreview.valid ? (
                      <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800/60 px-2.5 py-1 rounded-full">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>
                          {t("adminGallery.validVideoDetected", {
                            provider: parsedVideoPreview.provider === "youtube" ? "YouTube" : "Facebook",
                          })}
                        </span>
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-rose-700 dark:text-rose-300 bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800/60 px-2.5 py-1 rounded-full">
                        <AlertCircle className="w-3.5 h-3.5" />
                        <span>{getVideoErrorMessage(parsedVideoPreview)}</span>
                      </span>
                    )}
                  </div>
                )}
              </div>

              <TrilingualField
                label={t("adminGallery.videoTitleLabel")}
                required
                valueEn={videoTitle}
                valueBn={videoTitleBn}
                valueAr={videoTitleAr}
                onChangeEn={setVideoTitle}
                onChangeBn={setVideoTitleBn}
                onChangeAr={setVideoTitleAr}
                placeholderEn="e.g. Live Tajweed & Makhraj Sample Class"
                placeholderBn="যেমন: তাজবীদ ও মাখরাজ নমুনা ক্লাস"
                placeholderAr="مثال: نموذج درس تجويد ومخارج حروف مباشر"
              />

              <div>
                <label className="form-label">{t("adminGallery.categoryLabel")}</label>
                <select
                  value={videoCategory}
                  onChange={(e) => setVideoCategory(e.target.value)}
                  className="form-select"
                >
                  {GALLERY_CATEGORY_OPTIONS.map((cat) => (
                    <option key={cat.value} value={cat.value}>
                      {t(cat.key)}
                    </option>
                  ))}
                </select>
              </div>

              <TrilingualField
                label={t("adminGallery.descOptLabel")}
                as="textarea"
                rows={2}
                valueEn={videoDesc}
                valueBn={videoDescBn}
                valueAr={videoDescAr}
                onChangeEn={setVideoDesc}
                onChangeBn={setVideoDescBn}
                onChangeAr={setVideoDescAr}
                placeholderEn="Brief note about this video..."
                placeholderBn="ভিডিওর বিষয়বস্তু সম্পর্কে সংক্ষিপ্ত নোট..."
                placeholderAr="ملاحظة مختصرة حول محتوى الفيديو..."
              />

              <div className="flex justify-end">
                <button
                  type="submit"
                  disabled={savingVideo || !parsedVideoPreview?.valid}
                  className="btn-primary py-2.5 px-6 text-xs"
                >
                  {savingVideo ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>{t("common.saving")}</span>
                    </>
                  ) : (
                    <>
                      <Video className="w-4 h-4" />
                      <span>{t("adminGallery.addVideoBtn")}</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Live Video Embed Preview */}
            <div className="lg:col-span-5">
              <label className="form-label">{t("adminGallery.liveVideoPreview")}</label>
              <div className="rounded-2xl border border-[#90CAF9]/70 dark:border-[#1E3A6D] bg-[#E3F2FD]/35 dark:bg-[#0B1730] overflow-hidden aspect-video flex items-center justify-center">
                {parsedVideoPreview?.valid ? (
                  <iframe
                    src={parsedVideoPreview.embedUrl}
                    title={t("adminGallery.liveVideoPreview")}
                    className="w-full h-full border-0"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                    allowFullScreen
                  />
                ) : (
                  <div className="text-center p-6 space-y-2 text-slate-500 dark:text-slate-400">
                    <Film className="w-9 h-9 text-[#90CAF9] dark:text-[#64B5F6] mx-auto" />
                    <p className="text-xs font-semibold">{t("adminGallery.pasteVideoHint")}</p>
                  </div>
                )}
              </div>
            </div>
          </form>
        )}
      </div>

      {/* Managed Gallery Items List */}
      <div className="card-white space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#90CAF9]/40 dark:border-[#1E3A6D] pb-3">
          <h2 className="text-base font-extrabold text-[#0D47A1] dark:text-white">
            {t("adminGallery.savedItemsHeading", { count: formatNumber(filteredItems.length) })}
          </h2>

          <div className="flex items-center gap-1.5">
            {[
              { id: "all", label: t("adminGallery.filterAll", { count: formatNumber(items.length) }) },
              { id: "image", label: t("adminGallery.filterPhotos", { count: formatNumber(imageCount) }) },
              { id: "video", label: t("adminGallery.filterVideos", { count: formatNumber(videoCount) }) },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilterType(tab.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                  filterType === tab.id
                    ? "bg-[#0D47A1] dark:bg-[#2196F3] text-white"
                    : "bg-[#E3F2FD]/60 dark:bg-[#13264A] text-[#0D47A1] dark:text-[#90CAF9] hover:bg-[#E3F2FD] dark:hover:bg-[#162C54]"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <div className="py-12 text-center text-slate-500 dark:text-slate-400 flex items-center justify-center gap-2 text-xs">
            <Loader2 className="w-4 h-4 animate-spin text-[#2196F3]" />
            <span>{t("adminGallery.loadingItems")}</span>
          </div>
        ) : filteredItems.length === 0 ? (
          <div className="py-12 text-center space-y-2 border border-dashed border-[#90CAF9] dark:border-[#244785] rounded-2xl bg-[#E3F2FD]/20 dark:bg-[#0B1730]">
            <Images className="w-10 h-10 text-[#90CAF9] dark:text-[#64B5F6] mx-auto" />
            <p className="text-sm font-bold text-[#0D47A1] dark:text-white">
              {t("adminGallery.emptyTitle")}
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {t("adminGallery.emptyDesc")}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredItems.map((item) => {
              const id = item._id || item.id;
              const isDeleting = deletingId === id;

              return (
                <div
                  key={id}
                  className="bg-white dark:bg-[#0F1F3D] rounded-2xl border border-[#90CAF9]/70 dark:border-[#1E3A6D] overflow-hidden shadow-2xs hover:shadow-md transition flex flex-col justify-between"
                >
                  <div>
                    {/* Media Thumbnail */}
                    <div
                      onClick={() => setPreviewItem(item)}
                      className="relative aspect-video bg-[#0D47A1]/5 dark:bg-[#0B1730] cursor-pointer group overflow-hidden"
                    >
                      {item.type === "image" ? (
                        <img
                          src={item.url}
                          alt={item.title || t("adminGallery.defaultPhotoTitle")}
                          loading="lazy"
                          className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                        />
                      ) : item.thumbnailUrl ? (
                        <img
                          src={item.thumbnailUrl}
                          alt={item.title || t("adminGallery.badgeYtVideo")}
                          loading="lazy"
                          className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                        />
                      ) : (
                        <div className="w-full h-full bg-gradient-to-br from-[#0D47A1] to-[#1976D2] flex flex-col items-center justify-center text-white p-4 text-center">
                          <Video className="w-9 h-9 text-[#90CAF9] mb-1.5" />
                          <span className="text-xs font-bold uppercase tracking-wider">
                            {item.provider === "facebook"
                              ? t("adminGallery.badgeFbVideo")
                              : t("adminGallery.badgeYtVideo")}
                          </span>
                        </div>
                      )}

                      {/* Type Badge */}
                      <span className="absolute top-2.5 start-2.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-[#0D47A1]/85 text-white backdrop-blur-xs">
                        {item.type === "image"
                          ? t("adminGallery.badgePhoto")
                          : item.provider === "facebook"
                          ? t("adminGallery.badgeFbVideo")
                          : t("adminGallery.badgeYtVideo")}
                      </span>

                      {/* Hover Overlay */}
                      <div className="absolute inset-0 bg-[#0D47A1]/40 opacity-0 group-hover:opacity-100 transition flex items-center justify-center">
                        <span className="w-11 h-11 rounded-full bg-white text-[#0D47A1] flex items-center justify-center shadow-md">
                          {item.type === "video" ? (
                            <Play className="w-5 h-5 fill-[#0D47A1] ms-0.5" />
                          ) : (
                            <Eye className="w-5 h-5" />
                          )}
                        </span>
                      </div>
                    </div>

                    {/* Metadata */}
                    <div className="p-4 space-y-1.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[10px] font-bold text-[#2196F3] dark:text-[#90CAF9] bg-[#E3F2FD] dark:bg-[#162C54] px-2 py-0.5 rounded-full border border-[#90CAF9]/50 dark:border-[#244785]">
                          {translateCategory(item.category)}
                        </span>
                        {item.createdAt && (
                          <span className="text-[10px] text-slate-400 dark:text-slate-500">
                            {formatDate(item.createdAt)}
                          </span>
                        )}
                      </div>
                      <h3 className="text-sm font-bold text-[#0D47A1] dark:text-white line-clamp-1">
                        {resolveDisplayTitle(item)}
                      </h3>
                      {resolveDisplayDesc(item) && (
                        <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2">
                          {resolveDisplayDesc(item)}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Card Actions */}
                  <div className="px-4 py-3 bg-[#F8FBFF] dark:bg-[#13264A] border-t border-[#90CAF9]/35 dark:border-[#1E3A6D] flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => setPreviewItem(item)}
                      className="btn-outline py-1.5 px-3 text-[11px]"
                    >
                      {item.type === "video" ? (
                        <>
                          <Play className="w-3.5 h-3.5" />
                          <span>{t("adminGallery.playBtn")}</span>
                        </>
                      ) : (
                        <>
                          <Eye className="w-3.5 h-3.5" />
                          <span>{t("adminGallery.previewBtn")}</span>
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      disabled={isDeleting}
                      onClick={() => handleDelete(item)}
                      className="btn-danger py-1.5 px-3 text-[11px]"
                    >
                      {isDeleting ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <Trash2 className="w-3.5 h-3.5" />
                      )}
                      <span>{t("common.delete")}</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Preview Lightbox Modal */}
      {previewItem && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setPreviewItem(null)}
        >
          <div
            className="bg-white dark:bg-[#0F1F3D] rounded-2xl border border-[#90CAF9] dark:border-[#1E3A6D] max-w-3xl w-full overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-3.5 border-b border-[#90CAF9]/40 dark:border-[#1E3A6D] flex items-center justify-between gap-3">
              <div className="min-w-0">
                <span className="text-[10px] font-bold text-[#2196F3] dark:text-[#90CAF9] bg-[#E3F2FD] dark:bg-[#162C54] px-2 py-0.5 rounded-full">
                  {translateCategory(previewItem.category)}
                </span>
                <h3 className="text-sm sm:text-base font-extrabold text-[#0D47A1] dark:text-white truncate mt-1">
                  {resolveDisplayTitle(previewItem)}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setPreviewItem(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-[#162C54] cursor-pointer"
                aria-label={t("common.close")}
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="bg-slate-950 flex items-center justify-center">
              {previewItem.type === "image" ? (
                <img
                  src={previewItem.url}
                  alt={previewItem.title}
                  className="max-h-[65vh] w-auto object-contain"
                />
              ) : (
                <div className="w-full aspect-video">
                  <iframe
                    src={previewItem.embedUrl}
                    title={previewItem.title}
                    className="w-full h-full border-0"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                    allowFullScreen
                  />
                </div>
              )}
            </div>

            <div className="px-5 py-3.5 bg-white dark:bg-[#0F1F3D] flex flex-wrap items-center justify-between gap-3">
              <p className="text-xs text-slate-600 dark:text-slate-300">
                {resolveDisplayDesc(previewItem) || t("adminGallery.defaultDesc")}
              </p>
              <a
                href={previewItem.url}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-outline py-1.5 px-3 text-[11px]"
              >
                <span>{t("adminGallery.openOriginalBtn")}</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
