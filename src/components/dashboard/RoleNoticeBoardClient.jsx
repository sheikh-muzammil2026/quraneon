"use client";

import { useState, useMemo } from "react";
import {
  Bell,
  Sparkles,
  AlertTriangle,
  Calendar,
  Paperclip,
  CheckCheck,
  Search,
  RefreshCw,
  CheckCircle2,
  FileText,
  Printer,
  Loader2,
} from "lucide-react";
import { toast } from "react-toastify";
import { resolveApiMessage } from "@/lib/toast-utils";
import { buildApiUrl, buildClientAuthHeaders } from "@/lib/api-client";
import { useLanguage } from "@/context/LanguageContext";
import { getLocalizedText } from "@/lib/localized-content";
import OfficialNoticePadModal from "@/components/dashboard/OfficialNoticePadModal";

function notifyBadgeRefresh() {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event("qn:notices-updated"));
  }
}

export default function RoleNoticeBoardClient({
  role = "student",
  initialNotices = [],
}) {
  const { lang, t, locale, formatNumber } = useLanguage();
  const [notices, setNotices] = useState(Array.isArray(initialNotices) ? initialNotices : []);
  const [searchTerm, setSearchTerm] = useState("");
  const [priorityFilter, setPriorityFilter] = useState("all");
  const [refreshing, setRefreshing] = useState(false);
  const [markingAll, setMarkingAll] = useState(false);
  const [acknowledgingId, setAcknowledgingId] = useState(null);
  const [activePadNoticeId, setActivePadNoticeId] = useState(null);

  const activePadNotice = useMemo(
    () => notices.find((n) => String(n._id || n.id) === String(activePadNoticeId)) || null,
    [notices, activePadNoticeId]
  );

  const mergeUpdatedNotice = (updatedNotice) => {
    if (!updatedNotice) return;
    const targetId = String(updatedNotice._id || updatedNotice.id);
    setNotices((prev) =>
      prev.map((n) => (String(n._id || n.id) === targetId ? { ...n, ...updatedNotice } : n))
    );
  };

  const markAsRead = async (notice) => {
    const id = String(notice?._id || notice?.id || "");
    if (!id) return;
    if (notice.isReadByMe) return;

    setNotices((prev) =>
      prev.map((n) => (String(n._id || n.id) === id ? { ...n, isReadByMe: true } : n))
    );

    try {
      const res = await fetch(buildApiUrl(`/api/notices/${id}/read`), {
        method: "POST",
        headers: buildClientAuthHeaders(),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.success && data.notice) {
        mergeUpdatedNotice(data.notice);
      }
      notifyBadgeRefresh();
    } catch {
      // Keep optimistic state
    }
  };

  const handleOpenPad = (notice) => {
    const id = String(notice?._id || notice?.id || "");
    if (!id) return;
    setActivePadNoticeId(id);
    markAsRead(notice);
  };

  const handleAcknowledge = async (noticeId, reaction = "acknowledged") => {
    const id = String(noticeId || "");
    if (!id) return;
    setAcknowledgingId(id);
    try {
      const res = await fetch(buildApiUrl(`/api/notices/${id}/acknowledge`), {
        method: "POST",
        headers: buildClientAuthHeaders(),
        body: JSON.stringify({ reaction }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.success && data.notice) {
        mergeUpdatedNotice(data.notice);
        toast.success(
          reaction === "acknowledged"
            ? t("notices.ackSavedToast")
            : t("notices.reactionSavedToast", { reaction })
        );
        notifyBadgeRefresh();
      } else {
        toast.error(resolveApiMessage(data.message, t("notices.errAckSave"), t));
      }
    } catch {
      toast.error(t("toasts.networkError"));
    } finally {
      setAcknowledgingId(null);
    }
  };

  const markAllAsRead = async () => {
    setMarkingAll(true);
    try {
      const res = await fetch(buildApiUrl("/api/notices/mark-all-read"), {
        method: "POST",
        headers: buildClientAuthHeaders(),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.success) {
        setNotices((prev) => prev.map((n) => ({ ...n, isReadByMe: true })));
        toast.success(t("notices.allMarkedReadToast"));
        notifyBadgeRefresh();
      } else {
        toast.error(resolveApiMessage(data.message, t("notices.errMarkAllRead"), t));
      }
    } catch {
      toast.error(t("toasts.networkError"));
    } finally {
      setMarkingAll(false);
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    try {
      const res = await fetch(buildApiUrl("/api/notices"), {
        headers: buildClientAuthHeaders(),
        cache: "no-store",
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && Array.isArray(data.notices)) {
        setNotices(data.notices);
        notifyBadgeRefresh();
      }
    } catch (err) {
      console.error("Failed to refresh notices:", err);
    } finally {
      setRefreshing(false);
    }
  };

  const unreadCount = useMemo(
    () => notices.filter((n) => !n.isReadByMe).length,
    [notices]
  );

  const latestSpotlight = useMemo(() => {
    if (notices.length === 0) return null;
    const latestUrgent = notices.find((n) => n.priority === "urgent");
    return latestUrgent || notices[0];
  }, [notices]);

  const filteredNotices = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return notices.filter((n) => {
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
      return matchesPriority && matchesSearch;
    });
  }, [notices, searchTerm, priorityFilter]);

  const isTeacher = role === "teacher";

  const formatNoticeDate = (dateVal) => {
    if (!dateVal) return "—";
    try {
      return new Date(dateVal).toLocaleDateString(locale, {
        day: "numeric",
        month: "long",
        year: "numeric",
      });
    } catch {
      return "—";
    }
  };

  return (
    <div className="space-y-6 pb-10">
      {/* Dark Navy Editorial Header */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#072B66] via-[#0D47A1] to-[#1565C0] p-6 sm:p-8 text-white shadow-[0_18px_40px_-15px_rgba(13,71,161,0.28)]">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-lattice-dark opacity-70"
        />
        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div className="space-y-2 max-w-2xl">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 border border-white/20 px-3.5 py-1 text-[11px] font-bold text-[#E3F2FD]">
              <Sparkles className="w-3.5 h-3.5 text-[#90CAF9]" />
              <span>
                {isTeacher ? t("notices.teacherBoardBadge") : t("notices.studentBoardBadge")}
              </span>
            </span>
            <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-white flex items-center gap-2.5">
              <Bell className="w-7 h-7 text-[#90CAF9] shrink-0" />
              <span>{t("notices.title")}</span>
            </h1>
            <p className="text-xs sm:text-sm text-[#E3F2FD]/85 leading-relaxed">
              {t("notices.roleSubtitle")}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            {unreadCount > 0 && (
              <button
                type="button"
                onClick={markAllAsRead}
                disabled={markingAll}
                className="inline-flex items-center gap-1.5 rounded-xl bg-white text-[#072B66] hover:bg-[#E3F2FD] px-4 py-2.5 text-xs font-extrabold shadow-sm transition cursor-pointer disabled:opacity-60"
              >
                {markingAll ? (
                  <Loader2 className="w-4 h-4 animate-spin text-[#2196F3]" />
                ) : (
                  <CheckCheck className="w-4 h-4 text-[#2196F3]" />
                )}
                <span>{t("notices.markAllReadCount", { count: formatNumber(unreadCount) })}</span>
              </button>
            )}
            <button
              type="button"
              onClick={handleRefresh}
              disabled={refreshing}
              className="inline-flex items-center gap-1.5 rounded-xl bg-white/15 hover:bg-white/25 border border-white/25 px-4 py-2.5 text-xs font-bold text-white transition cursor-pointer disabled:opacity-60"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? "animate-spin" : ""}`} />
              <span>{t("common.refresh")}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Latest / Urgent Spotlight Card */}
      {latestSpotlight && (
        <div
          onClick={() => handleOpenPad(latestSpotlight)}
          className={`rounded-3xl border p-5 sm:p-6 shadow-[0_18px_40px_-15px_rgba(13,71,161,0.16)] transition cursor-pointer hover:-translate-y-0.5 ${
            latestSpotlight.priority === "urgent"
              ? "bg-gradient-to-r from-rose-50 via-white to-[#F4F9FF] dark:from-rose-950/35 dark:via-[#0F1F3D] dark:to-[#13264A] border-rose-300 dark:border-rose-800"
              : "bg-gradient-to-r from-[#E3F2FD]/80 via-white to-[#F4F9FF] dark:from-[#162C54] dark:via-[#0F1F3D] dark:to-[#13264A] border-[#90CAF9] dark:border-[#244785]"
          }`}
        >
          <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={`inline-flex items-center gap-1 rounded-full px-3 py-0.5 text-[11px] font-extrabold ${
                  latestSpotlight.priority === "urgent"
                    ? "bg-rose-600 text-white"
                    : "bg-[#0D47A1] text-white"
                }`}
              >
                {latestSpotlight.priority === "urgent" ? (
                  <>
                    <AlertTriangle className="w-3.5 h-3.5" />
                    <span>{t("notices.latestUrgentBadge")}</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-3.5 h-3.5 text-[#90CAF9]" />
                    <span>{t("notices.latestPublishedBadge")}</span>
                  </>
                )}
              </span>
              {!latestSpotlight.isReadByMe && (
                <span className="rounded-full bg-[#2196F3] text-white px-2.5 py-0.5 text-[10px] font-extrabold">
                  {t("notices.unreadNewBadge")}
                </span>
              )}
              {latestSpotlight.memoNo && (
                <span className="font-mono text-[10px] font-bold text-slate-500 dark:text-slate-300 bg-white/80 dark:bg-[#0B1730] px-2 py-0.5 rounded-md border border-slate-200 dark:border-[#244785]">
                  {t("notices.memoNo")}: {latestSpotlight.memoNo}
                </span>
              )}
            </div>
            <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
              {formatNoticeDate(latestSpotlight.createdAt)}
            </span>
          </div>
          <h2 className="text-base sm:text-lg font-extrabold text-[#072B66] dark:text-white">
            {getLocalizedText(latestSpotlight, "title", lang, latestSpotlight.title)}
          </h2>
          <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed mt-1.5 whitespace-pre-line line-clamp-3">
            {getLocalizedText(latestSpotlight, "description", lang, latestSpotlight.description)}
          </p>
          <div className="mt-3 pt-2.5 border-t border-[#90CAF9]/40 dark:border-[#1E3A6D] flex flex-wrap items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#0D47A1] dark:text-[#90CAF9]">
              <FileText className="w-3.5 h-3.5 text-[#2196F3]" />
              <span>{t("notices.readFullPadLink")}</span>
            </span>
            {latestSpotlight.myAcknowledgement && (
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 px-2.5 py-0.5 text-[11px] font-bold">
                <CheckCircle2 className="w-3 h-3" />
                <span>
                  {t("notices.acknowledgedBadge", {
                    reaction:
                      latestSpotlight.myAcknowledgement.reaction === "acknowledged"
                        ? t("notices.acknowledgedShort")
                        : latestSpotlight.myAcknowledgement.reaction,
                  })}
                </span>
              </span>
            )}
          </div>
        </div>
      )}

      {/* Filter & Search Bar */}
      <div className="rounded-3xl bg-white dark:bg-[#0F1F3D] border border-[#90CAF9]/75 dark:border-[#1E3A6D] p-4 shadow-[0_18px_40px_-15px_rgba(13,71,161,0.1)] flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          {[
            { id: "all", label: t("notices.filterAllCount", { count: formatNumber(notices.length) }) },
            { id: "urgent", label: t("notices.filterUrgentOnly") },
            { id: "normal", label: t("notices.filterNormalOnly") },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setPriorityFilter(tab.id)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${
                priorityFilter === tab.id
                  ? "bg-[#0D47A1] text-white shadow-xs"
                  : "bg-[#F4F9FF] dark:bg-[#13264A] text-[#072B66] dark:text-[#90CAF9] border border-[#90CAF9]/70 dark:border-[#244785] hover:bg-[#E3F2FD] dark:hover:bg-[#162C54]"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-64">
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder={t("notices.searchRolePlaceholder")}
            className="w-full rounded-2xl border border-[#90CAF9] dark:border-[#244785] bg-[#F4F9FF]/60 dark:bg-[#13264A] focus:bg-white dark:focus:bg-[#0B1730] ps-9 pe-4 py-2 text-xs text-slate-800 dark:text-white focus:outline-none focus:border-[#2196F3]"
          />
          <Search className="w-4 h-4 text-[#2196F3] absolute start-3 top-1/2 -translate-y-1/2" />
        </div>
      </div>

      {/* Chronological Notice Cards */}
      {filteredNotices.length === 0 ? (
        <div className="rounded-3xl bg-white dark:bg-[#0F1F3D] border-2 border-dashed border-[#90CAF9] dark:border-[#244785] p-12 text-center space-y-2.5">
          <Bell className="w-10 h-10 text-[#90CAF9] mx-auto" />
          <h3 className="text-base font-extrabold text-[#072B66] dark:text-white">
            {t("notices.noNotices")}
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {t("notices.noNoticesRoleSub")}
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredNotices.map((notice, idx) => {
            const idStr = String(notice._id || notice.id);
            const isUnread = !notice.isReadByMe;
            const isUrgent = notice.priority === "urgent";
            const myAck = notice.myAcknowledgement || null;
            const isAckLoading = acknowledgingId === idStr;

            return (
              <article
                key={idStr}
                onClick={() => handleOpenPad(notice)}
                className={`rounded-3xl border p-5 sm:p-6 shadow-[0_18px_40px_-15px_rgba(13,71,161,0.12)] hover:-translate-y-0.5 transition-all duration-200 cursor-pointer space-y-3 ${
                  isUnread
                    ? "bg-white dark:bg-[#0F1F3D] border-[#2196F3] ring-1 ring-[#2196F3]/20"
                    : "bg-white/95 dark:bg-[#0F1F3D] border-[#90CAF9]/70 dark:border-[#1E3A6D] hover:border-[#2196F3]"
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-flex h-7 w-7 items-center justify-center rounded-xl bg-[#072B66] text-xs font-extrabold text-white">
                      {formatNumber(idx + 1)}
                    </span>
                    {isUrgent ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-rose-600 text-white px-2.5 py-0.5 text-[10px] font-extrabold">
                        <AlertTriangle className="w-3 h-3" />
                        <span>{t("common.urgent")}</span>
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 rounded-full bg-[#E3F2FD] dark:bg-[#13264A] text-[#0D47A1] dark:text-[#90CAF9] border border-[#90CAF9]/70 dark:border-[#244785] px-2.5 py-0.5 text-[10px] font-bold">
                        <span>{t("notices.normalNoticeBadge")}</span>
                      </span>
                    )}
                    {notice.targetAudience === "individual" && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 border border-amber-200 dark:border-amber-800 px-2.5 py-0.5 text-[10px] font-extrabold">
                        {t("notices.personalNoticeBadge")}
                      </span>
                    )}
                    {isUnread && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-[#2196F3] text-white px-2.5 py-0.5 text-[10px] font-extrabold">
                        {t("notices.newBadge")}
                      </span>
                    )}
                    {notice.memoNo && (
                      <span className="font-mono text-[10px] font-bold text-slate-500 dark:text-slate-300 bg-slate-50 dark:bg-[#13264A] px-2 py-0.5 rounded-md border border-slate-200 dark:border-[#244785]">
                        {notice.memoNo}
                      </span>
                    )}
                  </div>

                  <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                    <Calendar className="w-3.5 h-3.5 text-[#2196F3]" />
                    <span>{formatNoticeDate(notice.createdAt)}</span>
                  </span>
                </div>

                <h3 className="text-base font-extrabold text-[#072B66] dark:text-white leading-snug">
                  {getLocalizedText(notice, "title", lang, notice.title)}
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed whitespace-pre-line line-clamp-3">
                  {getLocalizedText(notice, "description", lang, notice.description)}
                </p>

                <div
                  className="pt-3 border-t border-[#90CAF9]/35 dark:border-[#1E3A6D] flex flex-wrap items-center justify-between gap-2.5 text-[11px] text-slate-500 dark:text-slate-400"
                  onClick={(e) => e.stopPropagation()}
                >
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleOpenPad(notice)}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-[#E3F2FD] dark:bg-[#13264A] hover:bg-[#0D47A1] text-[#0D47A1] dark:text-[#90CAF9] hover:text-white px-3 py-1.5 font-extrabold transition cursor-pointer"
                    >
                      <Printer className="w-3.5 h-3.5" />
                      <span>{t("notices.viewOfficialPad")}</span>
                    </button>

                    {notice.attachmentUrl && (
                      <a
                        href={notice.attachmentUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-xl bg-slate-100 dark:bg-[#13264A] hover:bg-slate-200 dark:hover:bg-[#162C54] text-slate-700 dark:text-slate-200 px-3 py-1.5 font-bold transition"
                      >
                        <Paperclip className="w-3.5 h-3.5" />
                        <span>{t("notices.attachmentShort")}</span>
                      </a>
                    )}
                  </div>

                  {/* Quick Acknowledge & Reactions */}
                  <div className="flex flex-wrap items-center gap-1.5">
                    <button
                      type="button"
                      disabled={isAckLoading}
                      onClick={() => handleAcknowledge(idStr, "acknowledged")}
                      className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-xl font-extrabold transition cursor-pointer disabled:opacity-60 ${
                        myAck
                          ? "bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-800"
                          : "bg-[#0D47A1] hover:bg-[#09357A] text-white"
                      }`}
                    >
                      {isAckLoading ? (
                        <Loader2 className="w-3 h-3 animate-spin" />
                      ) : (
                        <CheckCircle2 className="w-3.5 h-3.5" />
                      )}
                      <span>
                        {myAck
                          ? myAck.reaction === "acknowledged"
                            ? t("notices.acknowledgedLabel")
                            : t("notices.acknowledgedBadge", { reaction: myAck.reaction })
                          : t("notices.acknowledgeBtn")}
                      </span>
                    </button>

                    {["👍", "✅"].map((emoji) => (
                      <button
                        key={emoji}
                        type="button"
                        disabled={isAckLoading}
                        onClick={() => handleAcknowledge(idStr, emoji)}
                        title={t("notices.reactionTitle", { emoji })}
                        className={`px-2 py-1.5 rounded-xl border text-xs transition cursor-pointer disabled:opacity-60 ${
                          myAck?.reaction === emoji
                            ? "bg-[#E3F2FD] dark:bg-[#162C54] border-[#2196F3] ring-1 ring-[#2196F3]"
                            : "bg-slate-50 dark:bg-[#13264A] hover:bg-[#E3F2FD] dark:hover:bg-[#162C54] border-slate-200 dark:border-[#244785]"
                        }`}
                      >
                        {emoji}
                      </button>
                    ))}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Official Madrasah Pad Modal */}
      <OfficialNoticePadModal
        notice={activePadNotice}
        isOpen={Boolean(activePadNotice)}
        onClose={() => setActivePadNoticeId(null)}
        isAdmin={false}
        onAcknowledge={handleAcknowledge}
        acknowledging={Boolean(
          activePadNotice && acknowledgingId === String(activePadNotice._id || activePadNotice.id)
        )}
      />
    </div>
  );
}
