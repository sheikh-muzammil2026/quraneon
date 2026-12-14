"use client";

import { useState, useMemo, useEffect } from "react";
import {
  X,
  Send,
  Mail,
  Bell,
  Search,
  CheckSquare,
  Square,
  Sparkles,
  Users,
  AlertTriangle,
  Loader2,
  CheckCircle2,
  Filter,
} from "lucide-react";
import { toast } from "react-toastify";
import { resolveApiMessage } from "@/lib/toast-utils";
import { buildApiUrl, buildClientAuthHeaders } from "@/lib/api-client";
import { useLanguage } from "@/context/LanguageContext";

function getStudentKey(st) {
  return String(st?.studentUserId || st?.email || st?.studentId || "");
}

export default function AdminStudentDispatcherModal({
  isOpen,
  onClose,
  students: propStudents = null,
  month: propMonth = "",
  initialStatusFilter = "unpaid",
  preselectedKey = null,
  onDispatched = null,
}) {
  const { t, formatNumber } = useLanguage();

  const currentMonth =
    propMonth ||
    `${new Date().getFullYear()}-${String(new Date().getMonth() + 1).padStart(2, "0")}`;

  const placeholders = useMemo(
    () => [
      { token: "{studentName}", label: t("finance.dispTokenName") },
      { token: "{dueAmount}", label: t("finance.dispTokenDue") },
      { token: "{month}", label: t("finance.dispTokenMonth") },
      { token: "{courseTitle}", label: t("finance.dispTokenCourse") },
      { token: "{studentId}", label: t("finance.dispTokenId") },
    ],
    [t]
  );

  const quickTemplates = useMemo(
    () => [
      {
        id: "due_reminder",
        label: t("finance.dispTplDueLabel"),
        subject: t("finance.dispTplDueSubject"),
        body: t("finance.dispTplDueBody"),
        priority: "urgent",
      },
      {
        id: "general_update",
        label: t("finance.dispTplUpdateLabel"),
        subject: t("finance.dispTplUpdateSubject"),
        body: t("finance.dispTplUpdateBody"),
        priority: "normal",
      },
    ],
    [t]
  );

  const [fetchedStudents, setFetchedStudents] = useState([]);
  const [loadingStudents, setLoadingStudents] = useState(false);

  const [statusFilter, setStatusFilter] = useState(initialStatusFilter);
  const [courseFilter, setCourseFilter] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedKeys, setSelectedKeys] = useState(() =>
    preselectedKey ? [preselectedKey] : []
  );

  const [subject, setSubject] = useState(() => t("finance.dispTplDueSubject"));
  const [messageTemplate, setMessageTemplate] = useState(() => t("finance.dispTplDueBody"));
  const [priority, setPriority] = useState("normal");
  const [sendEmail, setSendEmail] = useState(true);
  const [sendNotice, setSendNotice] = useState(true);
  const [dispatching, setDispatching] = useState(false);
  const [lastResult, setLastResult] = useState(null);

  const formatMoney = (amount, currency = "BDT") => {
    const num = Number(amount || 0);
    const symbol = String(currency || "BDT").toUpperCase() === "USD" ? "$" : "৳";
    return `${symbol}${formatNumber(num)}`;
  };

  const renderPreviewText = (tpl, student, month) => {
    if (!student) return tpl;
    const dueNum = Number(student.dueAmount ?? student.expectedFee ?? 0);
    const formattedDue = formatMoney(dueNum, student.currency || "BDT");

    return String(tpl || "")
      .replace(/\{studentName\}/gi, student.name || t("finance.dispDefaultStudent"))
      .replace(/\{studentId\}/gi, student.studentId || "—")
      .replace(/\{dueAmount\}/gi, formattedDue)
      .replace(/\{month\}/gi, month || "")
      .replace(/\{courseTitle\}/gi, student.courseTitle || t("finance.dispDefaultCourse"));
  };

  // If opened from Notices page without preloaded fee-status students, load on demand
  useEffect(() => {
    if (!isOpen || Array.isArray(propStudents)) return;
    let cancelled = false;
    const loadStudents = async () => {
      setLoadingStudents(true);
      try {
        const res = await fetch(
          buildApiUrl(`/api/finance/student-fee-status?month=${encodeURIComponent(currentMonth)}`),
          { headers: buildClientAuthHeaders(), cache: "no-store" }
        );
        const json = await res.json().catch(() => ({}));
        if (!cancelled && res.ok && json.success && Array.isArray(json.students)) {
          setFetchedStudents(json.students);
        }
      } catch {
        // ignore
      } finally {
        if (!cancelled) setLoadingStudents(false);
      }
    };
    loadStudents();
    return () => {
      cancelled = true;
    };
  }, [isOpen, propStudents, currentMonth]);

  const students = useMemo(
    () => (Array.isArray(propStudents) ? propStudents : fetchedStudents),
    [propStudents, fetchedStudents]
  );

  const uniqueCourses = useMemo(() => {
    const set = new Set();
    students.forEach((s) => {
      if (s.courseTitle) set.add(s.courseTitle);
    });
    return Array.from(set);
  }, [students]);

  const filteredStudents = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return students.filter((s) => {
      const matchesStatus = statusFilter === "all" || s.status === statusFilter;
      const matchesCourse = courseFilter === "all" || s.courseTitle === courseFilter;
      const matchesSearch =
        !q ||
        (s.name || "").toLowerCase().includes(q) ||
        (s.studentId || "").toLowerCase().includes(q) ||
        (s.email || "").toLowerCase().includes(q) ||
        (s.guardianEmail || "").toLowerCase().includes(q) ||
        (s.courseTitle || "").toLowerCase().includes(q);
      return matchesStatus && matchesCourse && matchesSearch;
    });
  }, [students, statusFilter, courseFilter, searchQuery]);

  const selectedStudents = useMemo(
    () => students.filter((s) => selectedKeys.includes(getStudentKey(s))),
    [students, selectedKeys]
  );

  const previewStudent = selectedStudents[0] || filteredStudents[0] || null;

  if (!isOpen) return null;

  const toggleStudent = (key) => {
    setSelectedKeys((prev) =>
      prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]
    );
  };

  const selectAllFiltered = () => {
    const keys = filteredStudents.map(getStudentKey).filter(Boolean);
    setSelectedKeys((prev) => Array.from(new Set([...prev, ...keys])));
  };

  const clearSelection = () => {
    setSelectedKeys([]);
  };

  const insertPlaceholder = (token) => {
    setMessageTemplate((prev) => `${prev}${prev.endsWith(" ") || !prev ? "" : " "}${token}`);
  };

  const applyTemplate = (tpl) => {
    setSubject(tpl.subject);
    setMessageTemplate(tpl.body);
    setPriority(tpl.priority);
  };

  const handleDispatch = async (e) => {
    e.preventDefault();
    if (selectedStudents.length === 0) {
      toast.error(t("finance.dispErrNoStudents"));
      return;
    }
    if (!subject.trim() || !messageTemplate.trim()) {
      toast.error(t("finance.dispErrSubjectBody"));
      return;
    }
    if (!sendEmail && !sendNotice) {
      toast.error(t("finance.dispErrChannel"));
      return;
    }

    setDispatching(true);
    setLastResult(null);
    try {
      const payload = {
        month: currentMonth,
        subject: subject.trim(),
        messageTemplate: messageTemplate.trim(),
        priority,
        sendEmail,
        sendNotice,
        recipients: selectedStudents.map((st) => ({
          studentUserId: st.studentUserId || "",
          studentId: st.studentId || "",
          studentName: st.name || "",
          studentEmail: st.studentEmail || st.email || "",
          guardianEmail: st.guardianEmail || "",
          rawGuardianEmail: st.rawGuardianEmail || "",
          guardianEmailRouting: st.guardianEmailRouting || "both",
          courseTitle: st.courseTitle || "",
          dueAmount: Number(st.dueAmount ?? st.expectedFee ?? 0),
          currency: st.currency || "BDT",
        })),
      };

      const res = await fetch(buildApiUrl("/api/finance/dispatch-student-message"), {
        method: "POST",
        headers: buildClientAuthHeaders(),
        body: JSON.stringify(payload),
      });
      const json = await res.json().catch(() => ({}));
      if (res.ok && json.success) {
        setLastResult(json);
        toast.success(resolveApiMessage(json.message, t("finance.dispSendSuccess"), t));
        if (typeof window !== "undefined") {
          window.dispatchEvent(new Event("qn:notices-updated"));
        }
        if (typeof onDispatched === "function") {
          onDispatched(json);
        }
      } else {
        toast.error(resolveApiMessage(json.message, t("finance.dispSendFailed"), t));
      }
    } catch (err) {
      console.error("Dispatch student message error:", err);
      toast.error(t("finance.serverError"));
    } finally {
      setDispatching(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-[#072B66]/70 backdrop-blur-xs flex items-center justify-center p-2.5 sm:p-4 overflow-y-auto"
      onClick={() => !dispatching && onClose?.()}
    >
      <div
        role="dialog"
        aria-modal="true"
        onClick={(e) => e.stopPropagation()}
        className="bg-white dark:bg-[#0F1F3D] rounded-3xl max-w-5xl w-full max-h-[94vh] flex flex-col border border-[#90CAF9]/80 dark:border-[#1E3A6D] shadow-2xl overflow-hidden font-bornomala"
      >
        {/* Header */}
        <div className="bg-gradient-to-r from-[#072B66] via-[#0D47A1] to-[#1565C0] text-white px-5 py-4 flex items-center justify-between gap-3 shrink-0">
          <div className="min-w-0">
            <span className="inline-flex items-center gap-1 text-[10px] font-bold text-[#90CAF9] uppercase tracking-wider">
              <Sparkles className="w-3 h-3" />
              <span>{t("finance.dispBadge")}</span>
            </span>
            <h2 className="text-base sm:text-lg font-extrabold truncate">
              {t("finance.dispTitle")}
            </h2>
          </div>
          <button
            type="button"
            disabled={dispatching}
            onClick={onClose}
            className="p-1.5 rounded-xl bg-white/15 hover:bg-white/25 text-white transition cursor-pointer shrink-0"
            aria-label={t("vouchers.closeBtn")}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body Grid */}
        <form
          onSubmit={handleDispatch}
          className="flex-1 overflow-y-auto p-4 sm:p-5 grid grid-cols-1 lg:grid-cols-12 gap-5"
        >
          {/* Left Column: Student Filtering & Selection (5 cols) */}
          <div className="lg:col-span-5 flex flex-col gap-3 bg-[#F8FBFF] dark:bg-[#13264A] border border-[#90CAF9]/60 dark:border-[#244785] rounded-2xl p-3.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-extrabold text-[#072B66] dark:text-white flex items-center gap-1.5">
                <Users className="w-4 h-4 text-[#2196F3] dark:text-[#64B5F6]" />
                <span>
                  {t("finance.dispSelectedCount", {
                    count: formatNumber(selectedStudents.length),
                  })}
                </span>
              </span>
              <div className="flex items-center gap-1.5 text-[11px]">
                <button
                  type="button"
                  onClick={selectAllFiltered}
                  className="font-bold text-[#0D47A1] dark:text-[#90CAF9] hover:underline cursor-pointer"
                >
                  {t("finance.selectAll")}
                </button>
                <span className="text-slate-300 dark:text-slate-600">|</span>
                <button
                  type="button"
                  onClick={clearSelection}
                  className="font-bold text-rose-600 dark:text-rose-400 hover:underline cursor-pointer"
                >
                  {t("finance.clearSelection")}
                </button>
              </div>
            </div>

            {/* Filter Row */}
            <div className="grid grid-cols-2 gap-2">
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="form-select text-xs py-1.5"
              >
                <option value="unpaid">{t("finance.dispStatusUnpaid")}</option>
                <option value="all">{t("finance.dispStatusAll")}</option>
                <option value="paid">{t("finance.dispStatusPaid")}</option>
              </select>
              <select
                value={courseFilter}
                onChange={(e) => setCourseFilter(e.target.value)}
                className="form-select text-xs py-1.5"
              >
                <option value="all">{t("finance.dispAllCourses")}</option>
                {uniqueCourses.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div className="relative">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={t("finance.dispSearchPlaceholder")}
                className="w-full ps-8 pe-3 py-1.5 rounded-xl border border-[#90CAF9] dark:border-[#244785] bg-white dark:bg-[#0B1730] text-slate-800 dark:text-slate-100 placeholder:text-slate-400 text-xs focus:outline-none focus:border-[#2196F3]"
              />
              <Search className="w-3.5 h-3.5 text-[#2196F3] dark:text-[#64B5F6] absolute start-2.5 top-1/2 -translate-y-1/2" />
            </div>

            {/* Student Checklist */}
            <div className="flex-1 min-h-[220px] max-h-[380px] overflow-y-auto space-y-1.5 pe-1">
              {loadingStudents ? (
                <div className="py-10 text-center text-xs text-slate-500 dark:text-slate-400">
                  <Loader2 className="w-5 h-5 animate-spin text-[#2196F3] mx-auto mb-1.5" />
                  <span>{t("finance.dispLoadingStudents")}</span>
                </div>
              ) : filteredStudents.length === 0 ? (
                <div className="py-10 text-center text-xs text-slate-500 dark:text-slate-400">
                  <Filter className="w-5 h-5 text-slate-300 dark:text-slate-600 mx-auto mb-1" />
                  <span>{t("finance.dispEmptyStudents")}</span>
                </div>
              ) : (
                filteredStudents.map((st) => {
                  const key = getStudentKey(st);
                  const checked = selectedKeys.includes(key);
                  const isDue = st.status === "unpaid";

                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => toggleStudent(key)}
                      className={`w-full text-start p-2.5 rounded-xl border transition flex items-start gap-2.5 cursor-pointer ${
                        checked
                          ? "bg-[#E3F2FD] dark:bg-[#162C54] border-[#2196F3]"
                          : "bg-white dark:bg-[#0B1730] border-slate-200 dark:border-[#1E3A6D] hover:border-[#90CAF9]"
                      }`}
                    >
                      {checked ? (
                        <CheckSquare className="w-4 h-4 text-[#0D47A1] dark:text-[#64B5F6] shrink-0 mt-0.5" />
                      ) : (
                        <Square className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                      )}
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-1">
                          <span className="text-xs font-extrabold text-[#072B66] dark:text-white truncate">
                            {st.name}
                          </span>
                          <span
                            className={`text-[10px] font-bold px-1.5 py-0.5 rounded-full shrink-0 ${
                              isDue
                                ? "bg-rose-100 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300"
                                : "bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300"
                            }`}
                          >
                            {isDue ? (
                              <>
                                {t("finance.dispDuePrefix")}{" "}
                                <span dir="ltr">
                                  {formatMoney(st.dueAmount || st.expectedFee, st.currency)}
                                </span>
                              </>
                            ) : (
                              t("finance.paidFee")
                            )}
                          </span>
                        </div>
                        <p className="text-[10px] text-slate-500 dark:text-slate-400 truncate">
                          {st.studentId ? (
                            <>
                              <span dir="ltr">ID: {st.studentId}</span> •{" "}
                            </>
                          ) : (
                            ""
                          )}
                          {st.courseTitle}
                        </p>
                        <p className="text-[10px] font-ubuntu-sans text-slate-600 dark:text-slate-300 truncate">
                          {st.hasGuardianEmail ? (
                            <>
                              {t("finance.feeGuardianBadge")}:{" "}
                              <span dir="ltr">{st.rawGuardianEmail}</span>
                            </>
                          ) : (
                            <>
                              {t("finance.dispEmailPrefix")}{" "}
                              <span dir="ltr">{st.email || t("finance.dispEmailNone")}</span>
                            </>
                          )}
                        </p>
                      </div>
                    </button>
                  );
                })
              )}
            </div>
          </div>

          {/* Right Column: Message Composer & Dual Dispatch Controls (7 cols) */}
          <div className="lg:col-span-7 flex flex-col gap-3.5 text-xs">
            {/* Quick Templates */}
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[11px] font-bold text-slate-500 dark:text-slate-300">
                {t("finance.dispQuickTemplatesLabel")}
              </span>
              {quickTemplates.map((tpl) => (
                <button
                  key={tpl.id}
                  type="button"
                  onClick={() => applyTemplate(tpl)}
                  className="px-2.5 py-1 rounded-lg bg-[#E3F2FD] dark:bg-[#13264A] hover:bg-[#0D47A1] dark:hover:bg-[#2196F3] text-[#0D47A1] dark:text-[#90CAF9] hover:text-white font-bold text-[11px] border border-[#90CAF9]/70 dark:border-[#244785] transition cursor-pointer"
                >
                  {tpl.label}
                </button>
              ))}
            </div>

            {/* Subject & Priority */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="sm:col-span-2">
                <label className="form-label">{t("finance.dispSubjectLabel")}</label>
                <input
                  type="text"
                  required
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder={t("finance.dispSubjectPlaceholder")}
                  className="form-input"
                />
              </div>
              <div>
                <label className="form-label">{t("finance.dispPriorityLabel")}</label>
                <select
                  value={priority}
                  onChange={(e) => setPriority(e.target.value)}
                  className="form-select"
                >
                  <option value="normal">{t("finance.dispPriorityNormal")}</option>
                  <option value="urgent">{t("finance.dispPriorityUrgent")}</option>
                </select>
              </div>
            </div>

            {/* Placeholders Bar */}
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center justify-between gap-1">
                <label className="form-label mb-0">{t("finance.dispBodyLabel")}</label>
                <div className="flex flex-wrap items-center gap-1">
                  {placeholders.map((p) => (
                    <button
                      key={p.token}
                      type="button"
                      onClick={() => insertPlaceholder(p.token)}
                      title={t("finance.dispInsertTokenTitle", { label: p.label })}
                      dir="ltr"
                      className="px-2 py-0.5 rounded-md bg-slate-100 dark:bg-[#13264A] hover:bg-[#E3F2FD] dark:hover:bg-[#162C54] text-[#0D47A1] dark:text-[#90CAF9] font-mono text-[10px] font-bold border border-slate-200 dark:border-[#244785] transition cursor-pointer"
                    >
                      +{p.token}
                    </button>
                  ))}
                </div>
              </div>
              <textarea
                rows={5}
                required
                value={messageTemplate}
                onChange={(e) => setMessageTemplate(e.target.value)}
                placeholder={t("finance.dispBodyPlaceholder")}
                className="form-textarea leading-relaxed"
              />
            </div>

            {/* Dual Channel Checkboxes */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <label className="flex items-center gap-2.5 p-3 rounded-xl bg-[#F4F9FF] dark:bg-[#13264A] border border-[#90CAF9]/70 dark:border-[#244785] cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={sendEmail}
                  onChange={(e) => setSendEmail(e.target.checked)}
                  className="w-4 h-4 accent-[#0D47A1] cursor-pointer"
                />
                <div className="min-w-0">
                  <span className="font-extrabold text-[#072B66] dark:text-white flex items-center gap-1">
                    <Mail className="w-3.5 h-3.5 text-[#2196F3] dark:text-[#64B5F6]" />
                    <span>{t("finance.sendEmailChannel")}</span>
                  </span>
                  <p className="text-[10px] text-slate-500 dark:text-slate-400">
                    {t("finance.dispEmailSub")}
                  </p>
                </div>
              </label>

              <label className="flex items-center gap-2.5 p-3 rounded-xl bg-[#F4F9FF] dark:bg-[#13264A] border border-[#90CAF9]/70 dark:border-[#244785] cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={sendNotice}
                  onChange={(e) => setSendNotice(e.target.checked)}
                  className="w-4 h-4 accent-[#0D47A1] cursor-pointer"
                />
                <div className="min-w-0">
                  <span className="font-extrabold text-[#072B66] dark:text-white flex items-center gap-1">
                    <Bell className="w-3.5 h-3.5 text-[#2196F3] dark:text-[#64B5F6]" />
                    <span>{t("finance.sendNoticeChannel")}</span>
                  </span>
                  <p className="text-[10px] text-slate-500 dark:text-slate-400">
                    {t("finance.dispNoticeSub")}
                  </p>
                </div>
              </label>
            </div>

            {/* Live Preview Box */}
            {previewStudent && (
              <div className="p-3 rounded-xl bg-slate-50 dark:bg-[#0B1730] border border-slate-200 dark:border-[#1E3A6D] space-y-1">
                <p className="text-[10px] font-extrabold text-[#2196F3] dark:text-[#64B5F6] uppercase tracking-wider">
                  {t("finance.dispPreviewTitle", { name: previewStudent.name || "" })}
                </p>
                <p className="text-xs font-extrabold text-[#072B66] dark:text-white">
                  {t("finance.dispPreviewSubjectPrefix")}{" "}
                  {renderPreviewText(subject, previewStudent, currentMonth)}
                </p>
                <p className="text-[11px] text-slate-600 dark:text-slate-300 whitespace-pre-line line-clamp-3 leading-relaxed">
                  {renderPreviewText(messageTemplate, previewStudent, currentMonth)}
                </p>
              </div>
            )}

            {/* Result Summary Banner */}
            {lastResult && (
              <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800/60 text-emerald-900 dark:text-emerald-200 space-y-1">
                <p className="font-extrabold text-xs flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                  <span>{lastResult.message}</span>
                </p>
                {lastResult.emailFailedCount > 0 && (
                  <p className="text-[11px] text-amber-800 dark:text-amber-300 flex items-center gap-1">
                    <AlertTriangle className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                    <span>
                      {t("finance.dispEmailFailedWarning", {
                        count: formatNumber(lastResult.emailFailedCount),
                      })}
                    </span>
                  </p>
                )}
              </div>
            )}

            {/* Footer Submit */}
            <div className="pt-2 border-t border-slate-200 dark:border-[#1E3A6D] flex items-center justify-end gap-2 mt-auto">
              <button
                type="button"
                disabled={dispatching}
                onClick={onClose}
                className="btn-outline py-2 px-4 text-xs"
              >
                {t("vouchers.closeBtn")}
              </button>
              <button
                type="submit"
                disabled={dispatching || selectedStudents.length === 0}
                className="btn-primary py-2 px-5 text-xs flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
              >
                {dispatching ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>{t("finance.dispSending")}</span>
                  </>
                ) : (
                  <>
                    <Send className="w-3.5 h-3.5" />
                    <span>
                      {t("finance.dispatchBtn", {
                        count: formatNumber(selectedStudents.length),
                      })}
                    </span>
                  </>
                )}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
