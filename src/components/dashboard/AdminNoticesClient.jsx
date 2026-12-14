"use client";

import { useState, useMemo } from "react";
import {
  Bell,
  Plus,
  Search,
  Sparkles,
  AlertTriangle,
  Users,
  GraduationCap,
  Briefcase,
  Pencil,
  Trash2,
  X,
  Loader2,
  CheckCircle2,
  Paperclip,
  Calendar,
  Eye,
  ThumbsUp,
  Printer,
  Send,
  User,
} from "lucide-react";
import { toast } from "react-toastify";
import { resolveApiMessage } from "@/lib/toast-utils";
import { buildApiUrl, buildClientAuthHeaders } from "@/lib/api-client";
import { useLanguage } from "@/context/LanguageContext";
import TrilingualField from "@/components/shared/TrilingualField";
import { getLocalizedText, getEditableField } from "@/lib/localized-content";
import OfficialNoticePadModal from "@/components/dashboard/OfficialNoticePadModal";
import AdminStudentDispatcherModal from "@/components/dashboard/AdminStudentDispatcherModal";

const EMPTY_FORM = {
  memoNo: "",
  titleEn: "",
  titleBn: "",
  titleAr: "",
  descriptionEn: "",
  descriptionBn: "",
  descriptionAr: "",
  targetAudience: "all",
  priority: "normal",
  attachmentUrl: "",
  signatoryNameEn: "",
  signatoryNameBn: "",
  signatoryNameAr: "",
  signatoryTitleEn: "",
  signatoryTitleBn: "",
  signatoryTitleAr: "",
};

export default function AdminNoticesClient({ initialNotices = [] }) {
  const { lang, t, locale, formatNumber } = useLanguage();
  const [notices, setNotices] = useState(Array.isArray(initialNotices) ? initialNotices : []);
  const [searchTerm, setSearchTerm] = useState("");
  const [audienceFilter, setAudienceFilter] = useState("all_filter");
  const [priorityFilter, setPriorityFilter] = useState("all");

  const [modalOpen, setModalOpen] = useState(false);
  const [editingNotice, setEditingNotice] = useState(null);
  const [formData, setFormData] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [viewingPadNoticeId, setViewingPadNoticeId] = useState(null);
  const [dispatcherOpen, setDispatcherOpen] = useState(false);

  const audienceMeta = {
    all: {
      label: t("notices.audienceAllShort"),
      badge: "bg-[#E3F2FD] dark:bg-[#13264A] text-[#0D47A1] dark:text-[#90CAF9] border-[#90CAF9]/80 dark:border-[#244785]",
      icon: Users,
    },
    teachers: {
      label: t("notices.audienceTeachers"),
      badge: "bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 border-indigo-200 dark:border-indigo-800",
      icon: Briefcase,
    },
    students: {
      label: t("notices.audienceStudents"),
      badge: "bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800",
      icon: GraduationCap,
    },
    individual: {
      label: t("notices.audienceIndividualShort"),
      badge: "bg-amber-50 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 border-amber-200 dark:border-amber-800",
      icon: User,
    },
  };

  const viewingPadNotice = useMemo(
    () => notices.find((n) => String(n._id || n.id) === String(viewingPadNoticeId)) || null,
    [notices, viewingPadNoticeId]
  );

  const fetchNotices = async () => {
    try {
      const res = await fetch(buildApiUrl("/api/notices"), {
        headers: buildClientAuthHeaders(),
        cache: "no-store",
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && Array.isArray(data.notices)) {
        setNotices(data.notices);
      }
    } catch (err) {
      console.error("Failed to reload notices:", err);
    }
  };

  const filteredNotices = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return notices.filter((n) => {
      const matchesAudience =
        audienceFilter === "all_filter" || n.targetAudience === audienceFilter;
      const matchesPriority = priorityFilter === "all" || n.priority === priorityFilter;
      const matchesSearch =
        !q ||
        [
          n.title,
          n.description,
          n.memoNo,
          n.translations?.en?.title,
          n.translations?.bn?.title,
          n.translations?.ar?.title,
          n.translations?.en?.description,
          n.translations?.bn?.description,
          n.translations?.ar?.description,
        ]
          .filter(Boolean)
          .join(" ")
          .toLowerCase()
          .includes(q);
      return matchesAudience && matchesPriority && matchesSearch;
    });
  }, [notices, searchTerm, audienceFilter, priorityFilter]);

  const urgentCount = useMemo(
    () => notices.filter((n) => n.priority === "urgent").length,
    [notices]
  );

  const openCreateModal = () => {
    setEditingNotice(null);
    setFormData(EMPTY_FORM);
    setModalOpen(true);
  };

  const openEditModal = (notice) => {
    setEditingNotice(notice);
    setFormData({
      memoNo: notice.memoNo || "",
      titleEn: getEditableField(notice, "title", "en"),
      titleBn: getEditableField(notice, "title", "bn"),
      titleAr: getEditableField(notice, "title", "ar"),
      descriptionEn: getEditableField(notice, "description", "en"),
      descriptionBn: getEditableField(notice, "description", "bn"),
      descriptionAr: getEditableField(notice, "description", "ar"),
      targetAudience: notice.targetAudience || "all",
      priority: notice.priority || "normal",
      attachmentUrl: notice.attachmentUrl || "",
      signatoryNameEn: getEditableField(notice, "signatoryName", "en"),
      signatoryNameBn: getEditableField(notice, "signatoryName", "bn"),
      signatoryNameAr: getEditableField(notice, "signatoryName", "ar"),
      signatoryTitleEn: getEditableField(notice, "signatoryTitle", "en"),
      signatoryTitleBn: getEditableField(notice, "signatoryTitle", "bn"),
      signatoryTitleAr: getEditableField(notice, "signatoryTitle", "ar"),
    });
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const titleEn = formData.titleEn.trim();
    const descriptionEn = formData.descriptionEn.trim();
    if (!titleEn || !descriptionEn) {
      toast.error(t("notices.errTitleDescReq"));
      return;
    }

    const payload = {
      memoNo: formData.memoNo.trim(),
      title: titleEn,
      description: descriptionEn,
      targetAudience: formData.targetAudience,
      priority: formData.priority,
      attachmentUrl: formData.attachmentUrl.trim(),
      signatoryName: formData.signatoryNameEn.trim(),
      signatoryTitle: formData.signatoryTitleEn.trim(),
      translations: {
        en: {
          title: titleEn,
          description: descriptionEn,
          signatoryName: formData.signatoryNameEn.trim(),
          signatoryTitle: formData.signatoryTitleEn.trim(),
        },
        bn: {
          title: formData.titleBn.trim(),
          description: formData.descriptionBn.trim(),
          signatoryName: formData.signatoryNameBn.trim(),
          signatoryTitle: formData.signatoryTitleBn.trim(),
        },
        ar: {
          title: formData.titleAr.trim(),
          description: formData.descriptionAr.trim(),
          signatoryName: formData.signatoryNameAr.trim(),
          signatoryTitle: formData.signatoryTitleAr.trim(),
        },
      },
    };

    setSaving(true);
    try {
      const isEdit = Boolean(editingNotice?._id);
      const endpoint = isEdit ? `/api/notices/${editingNotice._id}` : "/api/notices";
      const res = await fetch(buildApiUrl(endpoint), {
        method: isEdit ? "PATCH" : "POST",
        headers: buildClientAuthHeaders(),
        body: JSON.stringify(payload),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.success) {
        toast.success(isEdit ? t("notices.updatedToast") : t("notices.publishedToast"));
        setModalOpen(false);
        setEditingNotice(null);
        await fetchNotices();
        if (typeof window !== "undefined") {
          window.dispatchEvent(new Event("qn:notices-updated"));
        }
      } else {
        toast.error(resolveApiMessage(data.message, t("notices.errSaveNotice"), t));
      }
    } catch (err) {
      console.error("Save notice error:", err);
      toast.error(t("toasts.networkError"));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget?._id) return;
    setDeleting(true);
    try {
      const res = await fetch(buildApiUrl(`/api/notices/${deleteTarget._id}`), {
        method: "DELETE",
        headers: buildClientAuthHeaders(),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.success) {
        toast.success(t("notices.deletedToast"));
        setDeleteTarget(null);
        await fetchNotices();
      } else {
        toast.error(resolveApiMessage(data.message, t("notices.errDeleteNotice"), t));
      }
    } catch (err) {
      console.error("Delete notice error:", err);
      toast.error(t("toasts.networkError"));
    } finally {
      setDeleting(false);
    }
  };

  const formatShortDate = (dateVal) => {
    if (!dateVal) return "—";
    try {
      return new Date(dateVal).toLocaleDateString(locale, {
        day: "numeric",
        month: "short",
        year: "numeric",
      });
    } catch {
      return "—";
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
              <span>{t("notices.adminBadge")}</span>
            </span>
            <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-white flex items-center gap-2.5">
              <Bell className="w-7 h-7 text-[#90CAF9] shrink-0" />
              <span>{t("notices.adminTitle")}</span>
            </h1>
            <p className="text-xs sm:text-sm text-[#E3F2FD]/85 leading-relaxed">
              {t("notices.adminSubtitle")}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 self-start lg:self-auto shrink-0">
            <button
              type="button"
              onClick={() => setDispatcherOpen(true)}
              className="inline-flex items-center gap-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-[#072B66] px-4 py-3 text-xs sm:text-sm font-extrabold shadow-md transition cursor-pointer"
            >
              <Send className="w-4 h-4 rtl:rotate-180" />
              <span>{t("notices.customDispatcherBtn")}</span>
            </button>
            <button
              type="button"
              onClick={openCreateModal}
              className="inline-flex items-center gap-2 rounded-xl bg-white text-[#072B66] hover:bg-[#E3F2FD] px-5 py-3 text-xs sm:text-sm font-extrabold shadow-md transition cursor-pointer"
            >
              <Plus className="w-4 h-4 text-[#2196F3]" />
              <span>{t("notices.publishNew")}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Filters & KPI Strip */}
      <div className="rounded-3xl bg-white dark:bg-[#0F1F3D] border border-[#90CAF9]/75 dark:border-[#1E3A6D] p-4 sm:p-5 shadow-[0_18px_40px_-15px_rgba(13,71,161,0.12)] flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3.5">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-xl bg-[#E3F2FD] dark:bg-[#13264A] border border-[#90CAF9]/70 dark:border-[#244785] px-3 py-1.5 text-xs font-extrabold text-[#0D47A1] dark:text-[#90CAF9]">
            <Bell className="w-3.5 h-3.5 text-[#2196F3]" />
            <span>{t("notices.totalCountLabel", { count: formatNumber(notices.length) })}</span>
          </span>
          {urgentCount > 0 && (
            <span className="inline-flex items-center gap-1.5 rounded-xl bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-800 px-3 py-1.5 text-xs font-extrabold text-rose-700 dark:text-rose-300">
              <AlertTriangle className="w-3.5 h-3.5" />
              <span>{t("notices.urgentCountLabel", { count: formatNumber(urgentCount) })}</span>
            </span>
          )}
          <select
            value={audienceFilter}
            onChange={(e) => setAudienceFilter(e.target.value)}
            className="rounded-xl border border-[#90CAF9] dark:border-[#244785] bg-[#F4F9FF] dark:bg-[#13264A] px-3 py-2 text-xs font-bold text-[#072B66] dark:text-white focus:outline-none focus:border-[#2196F3] cursor-pointer"
          >
            <option value="all_filter">{t("notices.allAudiencesOption")}</option>
            <option value="all">{t("notices.audienceAllShort")}</option>
            <option value="teachers">{t("notices.audienceTeachers")}</option>
            <option value="students">{t("notices.audienceStudents")}</option>
            <option value="individual">{t("notices.audienceIndividualShort")}</option>
          </select>
          <select
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value)}
            className="rounded-xl border border-[#90CAF9] dark:border-[#244785] bg-[#F4F9FF] dark:bg-[#13264A] px-3 py-2 text-xs font-bold text-[#072B66] dark:text-white focus:outline-none focus:border-[#2196F3] cursor-pointer"
          >
            <option value="all">{t("notices.allPrioritiesOption")}</option>
            <option value="urgent">{t("common.urgent")}</option>
            <option value="normal">{t("common.normal")}</option>
          </select>
        </div>

        <div className="relative w-full lg:w-72">
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder={t("notices.searchAdminPlaceholder")}
            className="w-full rounded-2xl border border-[#90CAF9] dark:border-[#244785] bg-[#F4F9FF]/60 dark:bg-[#13264A] focus:bg-white dark:focus:bg-[#0B1730] ps-9 pe-4 py-2 text-xs text-slate-800 dark:text-white focus:outline-none focus:border-[#2196F3]"
          />
          <Search className="w-4 h-4 text-[#2196F3] absolute start-3 top-1/2 -translate-y-1/2" />
        </div>
      </div>

      {/* Notices List */}
      {filteredNotices.length === 0 ? (
        <div className="rounded-3xl bg-white dark:bg-[#0F1F3D] border-2 border-dashed border-[#90CAF9] dark:border-[#244785] p-12 text-center space-y-3">
          <div className="w-14 h-14 mx-auto rounded-2xl bg-[#E3F2FD] dark:bg-[#13264A] text-[#0D47A1] dark:text-[#90CAF9] flex items-center justify-center">
            <Bell className="w-7 h-7 text-[#2196F3]" />
          </div>
          <h3 className="text-base font-extrabold text-[#072B66] dark:text-white">
            {t("notices.noNotices")}
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 max-w-md mx-auto">
            {t("notices.noNoticesAdminSub")}
          </p>
          <button
            type="button"
            onClick={openCreateModal}
            className="btn-primary inline-flex items-center gap-1.5 text-xs py-2.5 px-5 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>{t("notices.publishFirst")}</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {filteredNotices.map((notice, idx) => {
            const aud = audienceMeta[notice.targetAudience] || audienceMeta.all;
            const AudIcon = aud.icon;
            const isUrgent = notice.priority === "urgent";

            return (
              <article
                key={notice._id || notice.id}
                className={`rounded-3xl border p-6 shadow-[0_18px_40px_-15px_rgba(13,71,161,0.14)] hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between gap-4 ${
                  isUrgent
                    ? "bg-gradient-to-br from-white via-[#F4F9FF] to-rose-50/40 dark:from-[#0F1F3D] dark:via-[#13264A] dark:to-rose-950/30 border-rose-300/80 dark:border-rose-800"
                    : "bg-white dark:bg-[#0F1F3D] border-[#90CAF9]/75 dark:border-[#1E3A6D] hover:border-[#2196F3]"
                }`}
              >
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="inline-flex h-7 w-7 items-center justify-center rounded-xl bg-[#072B66] text-xs font-extrabold text-white">
                        {formatNumber(idx + 1)}
                      </span>
                      <span
                        className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${aud.badge}`}
                      >
                        <AudIcon className="w-3 h-3" />
                        <span>{aud.label}</span>
                      </span>
                      {isUrgent && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-rose-600 text-white px-2.5 py-0.5 text-[10px] font-extrabold">
                          <AlertTriangle className="w-3 h-3" />
                          <span>{t("common.urgent")}</span>
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => setViewingPadNoticeId(notice._id || notice.id)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-[#E3F2FD] dark:bg-[#13264A] border border-[#90CAF9]/80 dark:border-[#244785] text-[#0D47A1] dark:text-[#90CAF9] hover:bg-[#0D47A1] hover:text-white text-[11px] font-extrabold transition cursor-pointer"
                        title={t("notices.padAndTrackingTitle")}
                      >
                        <Printer className="w-3.5 h-3.5" />
                        <span className="hidden sm:inline">{t("notices.padAndTracking")}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => openEditModal(notice)}
                        className="p-1.5 rounded-xl bg-[#F4F9FF] dark:bg-[#13264A] border border-[#90CAF9]/70 dark:border-[#244785] text-[#0D47A1] dark:text-[#90CAF9] hover:bg-[#E3F2FD] dark:hover:bg-[#162C54] transition cursor-pointer"
                        title={t("common.edit")}
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(notice)}
                        className="p-1.5 rounded-xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800 text-rose-600 dark:text-rose-400 hover:bg-rose-100 dark:hover:bg-rose-950 transition cursor-pointer"
                        title={t("common.delete")}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  {notice.memoNo && (
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="inline-block font-mono text-[10px] font-bold text-slate-500 dark:text-slate-300 bg-[#F4F9FF] dark:bg-[#13264A] px-2 py-0.5 rounded-md border border-[#90CAF9]/50 dark:border-[#244785]">
                        {t("notices.memoNo")}: {notice.memoNo}
                      </span>
                      {notice.targetStudentSummary && (
                        <span className="inline-block text-[10px] font-bold text-amber-800 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/60 px-2 py-0.5 rounded-md border border-amber-200 dark:border-amber-800">
                          {t("notices.recipient")}: {notice.targetStudentSummary}
                        </span>
                      )}
                    </div>
                  )}

                  <h3 className="text-base font-extrabold text-[#072B66] dark:text-white leading-snug">
                    {getLocalizedText(notice, "title", lang, notice.title)}
                  </h3>
                  <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed whitespace-pre-line line-clamp-3">
                    {getLocalizedText(notice, "description", lang, notice.description)}
                  </p>
                </div>

                <div className="pt-3 border-t border-[#90CAF9]/40 dark:border-[#1E3A6D] flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500 dark:text-slate-400">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="inline-flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5 text-[#2196F3]" />
                      <span>{formatShortDate(notice.createdAt)}</span>
                    </span>
                    <button
                      type="button"
                      onClick={() => setViewingPadNoticeId(notice._id || notice.id)}
                      className="inline-flex items-center gap-1 rounded-full bg-[#E3F2FD] dark:bg-[#13264A] text-[#0D47A1] dark:text-[#90CAF9] px-2.5 py-0.5 font-bold hover:bg-[#90CAF9]/50 transition cursor-pointer"
                      title={t("notices.whoReadTitle")}
                    >
                      <Eye className="w-3 h-3 text-[#2196F3]" />
                      <span>
                        {t("notices.readCountLabel", {
                          count: formatNumber(notice.readCount ?? (notice.readBy?.length || 0)),
                        })}
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setViewingPadNoticeId(notice._id || notice.id)}
                      className="inline-flex items-center gap-1 rounded-full bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300 px-2.5 py-0.5 font-bold hover:bg-emerald-100 transition cursor-pointer"
                      title={t("notices.whoAckTitle")}
                    >
                      <ThumbsUp className="w-3 h-3" />
                      <span>
                        {t("notices.ackCountLabel", {
                          count: formatNumber(
                            notice.ackCount ?? (notice.acknowledgements?.length || 0)
                          ),
                        })}
                      </span>
                    </button>
                  </div>

                  {notice.attachmentUrl && (
                    <a
                      href={notice.attachmentUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 rounded-lg bg-[#E3F2FD] dark:bg-[#13264A] text-[#0D47A1] dark:text-[#90CAF9] hover:bg-[#0D47A1] hover:text-white px-2.5 py-1 font-bold transition"
                    >
                      <Paperclip className="w-3 h-3" />
                      <span>{t("notices.attachmentShort")}</span>
                    </a>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* PUBLISH / EDIT MODAL */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 bg-[#072B66]/65 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => !saving && setModalOpen(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white dark:bg-[#0F1F3D] rounded-3xl max-w-2xl w-full max-h-[92vh] overflow-y-auto border border-[#90CAF9]/80 dark:border-[#244785] shadow-2xl"
          >
            <div className="relative overflow-hidden bg-gradient-to-br from-[#072B66] via-[#0D47A1] to-[#1565C0] px-6 py-5 text-white flex items-center justify-between gap-3">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-lattice-dark opacity-70"
              />
              <div className="relative z-10">
                <span className="text-[10px] font-bold text-[#90CAF9] uppercase tracking-wider">
                  {editingNotice ? t("notices.editNoticeBadge") : t("notices.newNoticeBadge")}
                </span>
                <h2 className="text-lg font-extrabold text-white">
                  {editingNotice
                    ? getLocalizedText(editingNotice, "title", lang, editingNotice.title)
                    : t("notices.createModalTitle")}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                aria-label={t("common.close")}
                className="relative z-10 p-1.5 rounded-xl bg-white/15 hover:bg-white/25 text-white transition cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-4 text-xs">
              <TrilingualField
                label={t("notices.titleFieldLabel")}
                required
                valueEn={formData.titleEn}
                valueBn={formData.titleBn}
                valueAr={formData.titleAr}
                onChangeEn={(val) => setFormData((prev) => ({ ...prev, titleEn: val }))}
                onChangeBn={(val) => setFormData((prev) => ({ ...prev, titleBn: val }))}
                onChangeAr={(val) => setFormData((prev) => ({ ...prev, titleAr: val }))}
                placeholderEn="e.g., Ramadan Class Schedule Update"
                placeholderBn="যেমন: রমজানের ক্লাস সময়সূচি পরিবর্তন"
                placeholderAr="مثال: تحديث جدول حصص رمضان"
              />

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="space-y-1.5">
                  <label className="block font-bold text-[#072B66] dark:text-[#90CAF9]">
                    {t("notices.memoFieldLabel")}
                  </label>
                  <input
                    type="text"
                    dir="ltr"
                    value={formData.memoNo}
                    onChange={(e) => setFormData((prev) => ({ ...prev, memoNo: e.target.value }))}
                    placeholder={t("notices.memoFieldPlaceholder")}
                    className="w-full rounded-2xl border border-[#90CAF9] dark:border-[#244785] bg-[#F4F9FF]/60 dark:bg-[#13264A] focus:bg-white dark:focus:bg-[#0B1730] px-3.5 py-2.5 font-mono text-slate-800 dark:text-white focus:outline-none focus:border-[#2196F3]"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="block font-bold text-[#072B66] dark:text-[#90CAF9]">
                    {t("notices.targetFieldLabel")}
                  </label>
                  <select
                    value={formData.targetAudience}
                    onChange={(e) =>
                      setFormData((prev) => ({ ...prev, targetAudience: e.target.value }))
                    }
                    className="w-full rounded-2xl border border-[#90CAF9] dark:border-[#244785] bg-[#F4F9FF]/60 dark:bg-[#13264A] focus:bg-white dark:focus:bg-[#0B1730] px-3.5 py-2.5 font-bold text-[#072B66] dark:text-white focus:outline-none focus:border-[#2196F3]"
                  >
                    <option value="all">{t("notices.audienceAllShort")}</option>
                    <option value="teachers">{t("notices.audienceTeachers")}</option>
                    <option value="students">{t("notices.audienceStudents")}</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="block font-bold text-[#072B66] dark:text-[#90CAF9]">
                    {t("notices.priorityFieldLabel")}
                  </label>
                  <select
                    value={formData.priority}
                    onChange={(e) => setFormData((prev) => ({ ...prev, priority: e.target.value }))}
                    className="w-full rounded-2xl border border-[#90CAF9] dark:border-[#244785] bg-[#F4F9FF]/60 dark:bg-[#13264A] focus:bg-white dark:focus:bg-[#0B1730] px-3.5 py-2.5 font-bold text-[#072B66] dark:text-white focus:outline-none focus:border-[#2196F3]"
                  >
                    <option value="normal">{t("notices.priorityNormalOption")}</option>
                    <option value="urgent">{t("notices.priorityUrgentOption")}</option>
                  </select>
                </div>
              </div>

              <TrilingualField
                label={t("notices.descFieldLabel")}
                as="textarea"
                rows={4}
                required
                valueEn={formData.descriptionEn}
                valueBn={formData.descriptionBn}
                valueAr={formData.descriptionAr}
                onChangeEn={(val) => setFormData((prev) => ({ ...prev, descriptionEn: val }))}
                onChangeBn={(val) => setFormData((prev) => ({ ...prev, descriptionBn: val }))}
                onChangeAr={(val) => setFormData((prev) => ({ ...prev, descriptionAr: val }))}
                placeholderEn="Write the detailed notice instructions in English..."
                placeholderBn="নোটিশের বিস্তারিত বিবরণ বাংলায় লিখুন..."
                placeholderAr="اكتب تفاصيل الإشعار بالعربية..."
              />

              <TrilingualField
                label={t("notices.signatoryNameLabel")}
                valueEn={formData.signatoryNameEn}
                valueBn={formData.signatoryNameBn}
                valueAr={formData.signatoryNameAr}
                onChangeEn={(val) => setFormData((prev) => ({ ...prev, signatoryNameEn: val }))}
                onChangeBn={(val) => setFormData((prev) => ({ ...prev, signatoryNameBn: val }))}
                onChangeAr={(val) => setFormData((prev) => ({ ...prev, signatoryNameAr: val }))}
                placeholderEn="e.g., Mufti Tarek Jamil"
                placeholderBn="যেমন: মুফতি তারেক জামিল"
                placeholderAr="مثال: المفتي طارق جميل"
              />

              <TrilingualField
                label={t("notices.signatoryTitleLabel")}
                valueEn={formData.signatoryTitleEn}
                valueBn={formData.signatoryTitleBn}
                valueAr={formData.signatoryTitleAr}
                onChangeEn={(val) => setFormData((prev) => ({ ...prev, signatoryTitleEn: val }))}
                onChangeBn={(val) => setFormData((prev) => ({ ...prev, signatoryTitleBn: val }))}
                onChangeAr={(val) => setFormData((prev) => ({ ...prev, signatoryTitleAr: val }))}
                placeholderEn="e.g., Principal / Chairman"
                placeholderBn="যেমন: প্রিন্সিপাল / চেয়ারম্যান"
                placeholderAr="مثال: المدير / رئيس الأكاديمية"
              />

              <div className="space-y-1.5">
                <label className="block font-bold text-[#072B66] dark:text-[#90CAF9]">
                  {t("notices.attachmentLabel")}
                </label>
                <input
                  type="url"
                  dir="ltr"
                  value={formData.attachmentUrl}
                  onChange={(e) => setFormData({ ...formData, attachmentUrl: e.target.value })}
                  placeholder={t("placeholders.attachmentUrl")}
                  className="w-full rounded-2xl border border-[#90CAF9] dark:border-[#244785] bg-[#F4F9FF]/60 dark:bg-[#13264A] focus:bg-white dark:focus:bg-[#0B1730] px-3.5 py-2.5 font-ubuntu-sans text-slate-800 dark:text-white focus:outline-none focus:border-[#2196F3]"
                />
              </div>

              <div className="pt-2 border-t border-slate-100 dark:border-[#1E3A6D] flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  disabled={saving}
                  className="px-4 py-2.5 rounded-xl border border-[#90CAF9] dark:border-[#244785] text-[#0D47A1] dark:text-[#90CAF9] hover:bg-[#E3F2FD] dark:hover:bg-[#13264A] font-bold transition cursor-pointer"
                >
                  {t("common.cancel")}
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#0D47A1] to-[#2196F3] text-white font-extrabold shadow-md hover:opacity-95 transition cursor-pointer disabled:opacity-60"
                >
                  {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle2 className="w-4 h-4" />}
                  <span>{editingNotice ? t("common.update") : t("notices.publishBtn")}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* DELETE MODAL */}
      {deleteTarget && (
        <div
          className="fixed inset-0 z-50 bg-[#072B66]/65 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => !deleting && setDeleteTarget(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white dark:bg-[#0F1F3D] rounded-3xl max-w-sm w-full p-6 border border-[#90CAF9]/80 dark:border-[#244785] shadow-2xl space-y-4 text-center"
          >
            <div className="w-12 h-12 mx-auto rounded-2xl bg-rose-50 dark:bg-rose-950/60 text-rose-600 dark:text-rose-400 flex items-center justify-center">
              <Trash2 className="w-6 h-6" />
            </div>
            <div className="space-y-1">
              <h3 className="text-base font-extrabold text-[#072B66] dark:text-white">
                {t("notices.deleteModalTitle")}
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-300">
                {t("notices.deleteModalDesc", {
                  title: getLocalizedText(deleteTarget, "title", lang, deleteTarget.title || ""),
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
                onClick={handleDelete}
                disabled={deleting}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-extrabold text-xs cursor-pointer disabled:opacity-60"
              >
                {deleting && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                <span>{t("common.confirmDelete")}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* OFFICIAL MADRASAH PAD & TRACKING MODAL */}
      <OfficialNoticePadModal
        notice={viewingPadNotice}
        isOpen={Boolean(viewingPadNotice)}
        onClose={() => setViewingPadNoticeId(null)}
        isAdmin={true}
      />

      {/* CUSTOM BULK & INDIVIDUAL STUDENT EMAIL + NOTICE DISPATCHER MODAL */}
      <AdminStudentDispatcherModal
        isOpen={dispatcherOpen}
        onClose={() => setDispatcherOpen(false)}
        initialStatusFilter="unpaid"
        onDispatched={() => fetchNotices()}
      />
    </div>
  );
}
