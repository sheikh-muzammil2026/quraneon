"use client";

import { useState, useMemo, useRef } from "react";
import Link from "next/link";
import { useReactToPrint } from "react-to-print";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from "recharts";
import {
  BarChart3,
  Users,
  CheckCircle2,
  AlertCircle,
  Mail,
  Send,
  Search,
  RefreshCw,
  Calendar,
  Loader2,
  Maximize2,
  X,
  Wallet,
  Sparkles,
  PlusCircle,
  Bell,
  Printer,
  FileText,
} from "lucide-react";
import { toast } from "react-toastify";
import { resolveApiMessage } from "@/lib/toast-utils";
import { siteConfig } from "@/config/siteConfig";
import { buildApiUrl, buildClientAuthHeaders } from "@/lib/api-client";
import { useLanguage } from "@/context/LanguageContext";
import { useTheme } from "@/context/ThemeContext";
import AdminStudentDispatcherModal from "@/components/dashboard/AdminStudentDispatcherModal";

export default function AdminStudentFeeTrackerClient({ initialData }) {
  const { lang, t, dir, formatNumber } = useLanguage();
  const { isDark } = useTheme();

  const [month, setMonth] = useState(
    initialData?.month ||
      `${new Date().getFullYear()}-${String(new Date().getMonth() + 1).padStart(2, "0")}`
  );
  const [data, setData] = useState(
    initialData || {
      month: "",
      summary: {
        totalStudents: 0,
        paidCount: 0,
        unpaidCount: 0,
        totalCollected: 0,
        totalDue: 0,
        collectionRate: 0,
      },
      students: [],
      monthlyTrend: [],
    }
  );
  const [loading, setLoading] = useState(false);
  const [statusTab, setStatusTab] = useState("all"); // "all" | "unpaid" | "paid"
  const [searchTerm, setSearchTerm] = useState("");
  const [chartMetric, setChartMetric] = useState("amount"); // "amount" | "count"
  const [chartModalOpen, setChartModalOpen] = useState(false);

  const [remindingKey, setRemindingKey] = useState(null);
  const [remindedKeys, setRemindedKeys] = useState([]);
  const [bulkReminding, setBulkReminding] = useState(false);
  const [recordingKey, setRecordingKey] = useState(null);
  const [dispatcherOpen, setDispatcherOpen] = useState(false);
  const [dispatcherPreselect, setDispatcherPreselect] = useState(null);
  const [printDocModal, setPrintDocModal] = useState(null); // { mode: "receipt" | "due", student }
  const printDocRef = useRef(null);

  const handlePrintStudentDoc = useReactToPrint({
    contentRef: printDocRef,
    documentTitle: `${
      printDocModal?.mode === "receipt" ? "Fee-Receipt" : "Due-Notice"
    }-${printDocModal?.student?.studentId || printDocModal?.student?.name || "Student"}-${month}`,
  });

  const docHeaderPrimary =
    lang === "ar"
      ? siteConfig.documents.voucherHeaderAr
      : lang === "bn"
      ? siteConfig.documents.voucherHeaderBn
      : siteConfig.documents.voucherHeaderEn;
  const docHeaderSecondary =
    lang === "en" ? siteConfig.documents.voucherHeaderAr : siteConfig.documents.voucherHeaderEn;

  const formatMoney = (amount, currency = "BDT") => {
    const num = Number(amount || 0);
    const symbol = String(currency || "BDT").toUpperCase() === "USD" ? "$" : "৳";
    return `${symbol}${formatNumber(num)}`;
  };

  const fetchFeeStatus = async (targetMonth = month) => {
    setLoading(true);
    try {
      const res = await fetch(
        buildApiUrl(`/api/finance/student-fee-status?month=${encodeURIComponent(targetMonth)}`),
        { headers: buildClientAuthHeaders(), cache: "no-store" }
      );
      const json = await res.json().catch(() => ({}));
      if (res.ok && json.success) {
        setData({
          month: json.month || targetMonth,
          summary: json.summary || data.summary,
          students: Array.isArray(json.students) ? json.students : [],
          monthlyTrend: Array.isArray(json.monthlyTrend) ? json.monthlyTrend : [],
        });
      } else {
        toast.error(resolveApiMessage(json.message, t("finance.feeLoadFailed"), t));
      }
    } catch (err) {
      console.error("Fetch student fee status error:", err);
      toast.error(t("finance.serverError"));
    } finally {
      setLoading(false);
    }
  };

  const handleMonthChange = (nextMonth) => {
    setMonth(nextMonth);
    setRemindedKeys([]);
    fetchFeeStatus(nextMonth);
  };

  const students = useMemo(
    () => (Array.isArray(data.students) ? data.students : []),
    [data.students]
  );

  const unpaidStudents = useMemo(
    () => students.filter((s) => s.status === "unpaid"),
    [students]
  );

  const filteredStudents = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return students.filter((s) => {
      const matchesTab = statusTab === "all" || s.status === statusTab;
      const matchesSearch =
        !q ||
        (s.name || "").toLowerCase().includes(q) ||
        (s.studentId || "").toLowerCase().includes(q) ||
        (s.email || "").toLowerCase().includes(q) ||
        (s.guardianEmail || "").toLowerCase().includes(q) ||
        (s.courseTitle || "").toLowerCase().includes(q);
      return matchesTab && matchesSearch;
    });
  }, [students, statusTab, searchTerm]);

  const handleRemindSingle = async (student) => {
    const key = student.email || student.studentUserId || student.studentId;
    if (!student.guardianEmail) {
      toast.error(t("finance.feeNoGuardianEmail"));
      return;
    }

    setRemindingKey(key);
    try {
      const res = await fetch(buildApiUrl("/api/finance/remind-guardian"), {
        method: "POST",
        headers: buildClientAuthHeaders(),
        body: JSON.stringify({
          month,
          studentName: student.name,
          studentId: student.studentId,
          guardianEmail: student.guardianEmail,
          courseTitle: student.courseTitle,
          dueAmount: student.dueAmount || student.expectedFee,
          currency: student.currency || "BDT",
        }),
      });
      const json = await res.json().catch(() => ({}));
      if (res.ok && json.success) {
        toast.success(resolveApiMessage(json.message, t("finance.feeRemindSuccess"), t));
        setRemindedKeys((prev) => Array.from(new Set([...prev, key])));
      } else {
        toast.error(resolveApiMessage(json.message, t("finance.feeRemindFailed"), t));
      }
    } catch (err) {
      console.error("Remind guardian error:", err);
      toast.error(t("finance.serverError"));
    } finally {
      setRemindingKey(null);
    }
  };

  const handleBulkRemind = async () => {
    const eligible = unpaidStudents.filter((s) => s.guardianEmail && s.guardianEmail.includes("@"));
    if (eligible.length === 0) {
      toast.info(t("finance.feeBulkNone"));
      return;
    }

    setBulkReminding(true);
    try {
      const res = await fetch(buildApiUrl("/api/finance/remind-guardian"), {
        method: "POST",
        headers: buildClientAuthHeaders(),
        body: JSON.stringify({
          month,
          recipients: eligible.map((s) => ({
            studentName: s.name,
            studentId: s.studentId,
            guardianEmail: s.guardianEmail,
            courseTitle: s.courseTitle,
            dueAmount: s.dueAmount || s.expectedFee,
            currency: s.currency || "BDT",
          })),
        }),
      });
      const json = await res.json().catch(() => ({}));
      if (res.ok && json.success) {
        toast.success(resolveApiMessage(json.message, t("finance.feeBulkSuccess", { count: formatNumber(json.sentCount || eligible.length) }), t));
        setRemindedKeys((prev) =>
          Array.from(
            new Set([
              ...prev,
              ...eligible.map((s) => s.email || s.studentUserId || s.studentId),
            ])
          )
        );
      } else {
        toast.error(resolveApiMessage(json.message, t("finance.feeBulkFailed"), t));
      }
    } catch (err) {
      console.error("Bulk remind error:", err);
      toast.error(t("finance.serverError"));
    } finally {
      setBulkReminding(false);
    }
  };

  // Quick one-click Mark as Paid (records income voucher & refreshes chart + table live)
  const handleQuickMarkPaid = async (student) => {
    const key = student.email || student.studentUserId || student.studentId;
    setRecordingKey(key);
    try {
      const todayIso = new Date().toISOString().split("T")[0];
      const paymentDate = todayIso.startsWith(month) ? todayIso : `${month}-01`;
      const res = await fetch(buildApiUrl("/api/finance/transactions"), {
        method: "POST",
        headers: buildClientAuthHeaders(),
        body: JSON.stringify({
          type: "income",
          categoryName: t("finance.feeQuickCategory"),
          amount: Number(student.dueAmount || student.expectedFee || 2000),
          currency: student.currency || "BDT",
          date: paymentDate,
          salaryMonth: month,
          paymentMethod: "Bank Transfer",
          receivedFrom: student.name,
          recipientUserId: student.studentUserId || "",
          recipientRole: "student",
          recipientEmail: student.email || "",
          studentId: student.studentId || "",
          courseTitle: student.courseTitle || "",
          note: t("finance.feeQuickNote", {
            course: student.courseTitle || t("finance.feeDefaultCourse"),
            month,
          }),
        }),
      });
      const json = await res.json().catch(() => ({}));
      if (res.ok && json.success) {
        toast.success(
          t("finance.feeQuickMarkSuccess", { name: student.name || "", month })
        );
        await fetchFeeStatus(month);
      } else {
        toast.error(resolveApiMessage(json.message, t("finance.feeQuickMarkFailed"), t));
      }
    } catch (err) {
      console.error("Quick record fee error:", err);
      toast.error(t("finance.serverError"));
    } finally {
      setRecordingKey(null);
    }
  };

  const summary = data.summary || {};
  const trendData = Array.isArray(data.monthlyTrend) ? data.monthlyTrend : [];

  const renderBarChart = (height = 300) => (
    <div style={{ width: "100%", height }} dir="ltr">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={trendData}
          margin={{ top: 12, right: 16, left: 4, bottom: 8 }}
          barGap={8}
        >
          <CartesianGrid
            strokeDasharray="3 3"
            stroke={isDark ? "#1E3A6D" : "#E3F2FD"}
            vertical={false}
          />
          <XAxis
            dataKey="label"
            tick={{ fill: isDark ? "#CBD5E1" : "#072B66", fontSize: 11, fontWeight: 700 }}
            axisLine={{ stroke: isDark ? "#244785" : "#90CAF9" }}
            tickLine={false}
          />
          <YAxis
            tick={{ fill: isDark ? "#94A3B8" : "#475569", fontSize: 11 }}
            axisLine={false}
            tickLine={false}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: isDark ? "#0B1730" : "#FFFFFF",
              borderRadius: "16px",
              border: isDark ? "1px solid #244785" : "1px solid #90CAF9",
              boxShadow: "0 12px 30px -10px rgba(13,71,161,0.25)",
              fontSize: "12px",
              color: isDark ? "#F8FAFC" : "#072B66",
            }}
            labelStyle={{ color: isDark ? "#90CAF9" : "#072B66", fontWeight: 700 }}
            formatter={(value, name) => [
              chartMetric === "amount"
                ? formatMoney(value, "BDT")
                : t("finance.feeStudentsCount", { count: formatNumber(value || 0) }),
              name,
            ]}
          />
          <Legend
            wrapperStyle={{
              fontSize: "12px",
              paddingTop: "8px",
              color: isDark ? "#CBD5E1" : "#334155",
            }}
          />
          {chartMetric === "amount" ? (
            <>
              <Bar
                dataKey="collected"
                name={t("finance.feeBarCollected")}
                fill={isDark ? "#3B82F6" : "#0D47A1"}
                radius={[8, 8, 0, 0]}
                maxBarSize={38}
              />
              <Bar
                dataKey="due"
                name={t("finance.feeBarDue")}
                fill="#E11D48"
                radius={[8, 8, 0, 0]}
                maxBarSize={38}
              />
            </>
          ) : (
            <>
              <Bar
                dataKey="paidCount"
                name={t("finance.feeBarPaidCount")}
                fill="#059669"
                radius={[8, 8, 0, 0]}
                maxBarSize={38}
              />
              <Bar
                dataKey="unpaidCount"
                name={t("finance.feeBarUnpaidCount")}
                fill="#E11D48"
                radius={[8, 8, 0, 0]}
                maxBarSize={38}
              />
            </>
          )}
        </BarChart>
      </ResponsiveContainer>
    </div>
  );

  return (
    <div className="space-y-6 font-bornomala pb-10">
      {/* Dark Navy Editorial Header */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#072B66] via-[#0D47A1] to-[#1565C0] p-6 sm:p-8 text-white shadow-[0_18px_40px_-15px_rgba(13,71,161,0.28)]">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-lattice-dark opacity-70"
        />
        <div className="relative z-10 flex flex-col xl:flex-row xl:items-center justify-between gap-5">
          <div className="space-y-2 max-w-2xl">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 border border-white/20 px-3.5 py-1 text-[11px] font-bold text-[#E3F2FD]">
              <Sparkles className="w-3.5 h-3.5 text-[#90CAF9]" />
              <span>{t("finance.feeBadge")}</span>
            </span>
            <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-white flex items-center gap-2.5">
              <BarChart3 className="w-7 h-7 text-[#90CAF9] shrink-0" />
              <span>{t("finance.feeTitle")}</span>
            </h1>
            <p className="text-xs sm:text-sm text-[#E3F2FD]/85 leading-relaxed">
              {t("finance.feeSubtitle")}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <div className="inline-flex items-center gap-2 rounded-xl bg-white/15 border border-white/25 px-3 py-2 text-xs font-bold">
              <Calendar className="w-4 h-4 text-[#90CAF9]" />
              <input
                type="month"
                value={month}
                onChange={(e) => handleMonthChange(e.target.value)}
                className="bg-transparent text-white font-ubuntu-sans font-bold focus:outline-none cursor-pointer"
              />
            </div>

            <button
              type="button"
              onClick={() => setChartModalOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-white/15 hover:bg-white/25 border border-white/25 px-3.5 py-2.5 text-xs font-bold text-white transition cursor-pointer"
            >
              <Maximize2 className="w-3.5 h-3.5 text-[#90CAF9]" />
              <span>{t("finance.feeExpandChartBtn")}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setDispatcherPreselect(null);
                setDispatcherOpen(true);
              }}
              className="inline-flex items-center gap-1.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-[#072B66] px-4 py-2.5 text-xs font-extrabold shadow-md transition cursor-pointer"
            >
              <Bell className="w-4 h-4" />
              <span>{t("finance.customDispatcher")}</span>
            </button>

            <button
              type="button"
              disabled={bulkReminding || unpaidStudents.length === 0}
              onClick={handleBulkRemind}
              className="inline-flex items-center gap-1.5 rounded-xl bg-white text-[#072B66] hover:bg-[#E3F2FD] px-4 py-2.5 text-xs font-extrabold shadow-md transition cursor-pointer disabled:opacity-50"
            >
              {bulkReminding ? (
                <Loader2 className="w-4 h-4 animate-spin text-[#2196F3]" />
              ) : (
                <Send className="w-4 h-4 text-[#2196F3]" />
              )}
              <span>
                {t("finance.feeBulkRemindCount", { count: formatNumber(unpaidStudents.length) })}
              </span>
            </button>
          </div>
        </div>
      </div>

      {/* 4 Asymmetric Bento Summary KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <div className="rounded-3xl bg-white dark:bg-[#0F1F3D] border border-emerald-200 dark:border-emerald-800/60 p-5 shadow-[0_18px_40px_-15px_rgba(13,71,161,0.12)] hover:-translate-y-1 transition-all duration-300 flex items-center justify-between">
          <div>
            <span className="text-xs font-bold text-slate-500 dark:text-slate-300">
              {t("finance.feePaidStudents")}
            </span>
            <h3 className="text-2xl font-black text-emerald-700 dark:text-emerald-400 mt-1">
              {t("finance.feeStudentsCount", { count: formatNumber(summary.paidCount || 0) })}
            </h3>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
              {t("finance.feeOutOfTotal", { total: formatNumber(summary.totalStudents || 0) })}
            </p>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
            <CheckCircle2 className="w-6 h-6" />
          </div>
        </div>

        <div className="rounded-3xl bg-[#F4F9FF] dark:bg-[#13264A] border border-rose-200 dark:border-rose-800/60 p-5 shadow-[0_18px_40px_-15px_rgba(13,71,161,0.12)] hover:-translate-y-1 transition-all duration-300 flex items-center justify-between">
          <div>
            <span className="text-xs font-bold text-slate-500 dark:text-slate-300">
              {t("finance.feeDueStudents")}
            </span>
            <h3 className="text-2xl font-black text-rose-700 dark:text-rose-400 mt-1">
              {t("finance.feeStudentsCount", { count: formatNumber(summary.unpaidCount || 0) })}
            </h3>
            <p className="text-[11px] text-rose-600 dark:text-rose-300 font-semibold mt-0.5">
              {t("finance.feeEligibleForReminder")}
            </p>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-rose-50 dark:bg-rose-950/50 text-rose-600 dark:text-rose-400 flex items-center justify-center shrink-0">
            <AlertCircle className="w-6 h-6" />
          </div>
        </div>

        <div className="rounded-3xl bg-white dark:bg-[#0F1F3D] border border-[#90CAF9]/80 dark:border-[#1E3A6D] p-5 shadow-[0_18px_40px_-15px_rgba(13,71,161,0.12)] hover:-translate-y-1 transition-all duration-300 flex items-center justify-between">
          <div>
            <span className="text-xs font-bold text-slate-500 dark:text-slate-300">
              {t("finance.feeCollectedMonth", { month })}
            </span>
            <h3 dir="ltr" className="text-2xl font-black text-[#0D47A1] dark:text-[#90CAF9] mt-1 inline-block">
              {formatMoney(summary.totalCollected, "BDT")}
            </h3>
            <p className="text-[11px] text-emerald-700 dark:text-emerald-400 font-bold mt-0.5">
              {t("finance.feeCollectionRate", { rate: formatNumber(summary.collectionRate || 0) })}
            </p>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-[#E3F2FD] dark:bg-[#13264A] text-[#0D47A1] dark:text-[#90CAF9] flex items-center justify-center shrink-0">
            <Wallet className="w-6 h-6 text-[#2196F3] dark:text-[#64B5F6]" />
          </div>
        </div>

        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#072B66] to-[#0D47A1] text-white p-5 shadow-[0_18px_40px_-15px_rgba(13,71,161,0.22)] hover:-translate-y-1 transition-all duration-300 flex items-center justify-between">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-lattice-dark opacity-70"
          />
          <div className="relative z-10">
            <span className="text-xs font-bold text-[#90CAF9]">
              {t("finance.feeTotalDueAmount")}
            </span>
            <h3 dir="ltr" className="text-2xl font-black text-white mt-1 inline-block">
              {formatMoney(summary.totalDue, "BDT")}
            </h3>
            <p className="text-[11px] text-[#E3F2FD]/80 mt-0.5">
              {t("finance.feeMonthLabel", { month })}
            </p>
          </div>
          <div className="relative z-10 w-12 h-12 rounded-2xl bg-white/15 text-[#90CAF9] flex items-center justify-center shrink-0">
            <Users className="w-6 h-6" />
          </div>
        </div>
      </div>

      {/* Real-Time Interactive Bar Chart Card */}
      <div className="rounded-3xl bg-white dark:bg-[#0F1F3D] border border-[#90CAF9]/75 dark:border-[#1E3A6D] p-6 shadow-[0_18px_40px_-15px_rgba(13,71,161,0.14)] space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-[#90CAF9]/40 dark:border-[#1E3A6D]">
          <div>
            <h2 className="text-base sm:text-lg font-extrabold text-[#072B66] dark:text-white flex items-center gap-2">
              <BarChart3 className="w-5 h-5 text-[#2196F3] dark:text-[#64B5F6]" />
              <span>{t("finance.feeChartTitle")}</span>
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              {t("finance.feeChartSubtitle")}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex rounded-xl bg-[#F4F9FF] dark:bg-[#0B1730] border border-[#90CAF9]/70 dark:border-[#244785] p-1">
              <button
                type="button"
                onClick={() => setChartMetric("amount")}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                  chartMetric === "amount"
                    ? "bg-[#0D47A1] dark:bg-[#2196F3] text-white"
                    : "text-[#072B66] dark:text-slate-300"
                }`}
              >
                {t("finance.feeChartMetricAmount")}
              </button>
              <button
                type="button"
                onClick={() => setChartMetric("count")}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                  chartMetric === "count"
                    ? "bg-[#0D47A1] dark:bg-[#2196F3] text-white"
                    : "text-[#072B66] dark:text-slate-300"
                }`}
              >
                {t("finance.feeChartMetricCount")}
              </button>
            </div>

            <button
              type="button"
              onClick={() => fetchFeeStatus(month)}
              disabled={loading}
              className="p-2 rounded-xl border border-[#90CAF9] dark:border-[#244785] bg-[#F4F9FF] dark:bg-[#13264A] hover:bg-[#E3F2FD] dark:hover:bg-[#1B3566] text-[#0D47A1] dark:text-[#90CAF9] transition cursor-pointer disabled:opacity-60"
              title={t("finance.repRefreshBtn")}
            >
              <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
            </button>
          </div>
        </div>

        {renderBarChart(290)}
      </div>

      {/* Paid vs Unpaid Detailed Student Table */}
      <div className="rounded-3xl bg-white dark:bg-[#0F1F3D] border border-[#90CAF9]/75 dark:border-[#1E3A6D] shadow-[0_18px_40px_-15px_rgba(13,71,161,0.14)] overflow-hidden">
        <div className="p-5 bg-[#F4F9FF] dark:bg-[#13264A] border-b border-[#90CAF9]/50 dark:border-[#1E3A6D] flex flex-col lg:flex-row lg:items-center justify-between gap-3.5">
          <div className="flex flex-wrap items-center gap-2">
            {[
              { id: "all", label: t("finance.feeTabAll", { count: formatNumber(students.length) }) },
              {
                id: "unpaid",
                label: t("finance.feeTabUnpaid", { count: formatNumber(summary.unpaidCount || 0) }),
              },
              {
                id: "paid",
                label: t("finance.feeTabPaid", { count: formatNumber(summary.paidCount || 0) }),
              },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setStatusTab(tab.id)}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold transition cursor-pointer ${
                  statusTab === tab.id
                    ? "bg-[#0D47A1] dark:bg-[#2196F3] text-white shadow-xs"
                    : "bg-white dark:bg-[#0B1730] text-[#072B66] dark:text-slate-200 border border-[#90CAF9]/70 dark:border-[#244785] hover:bg-[#E3F2FD] dark:hover:bg-[#162C54]"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2.5">
            <div className="relative w-full sm:w-64">
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder={t("placeholders.searchStudent")}
                className="w-full rounded-2xl border border-[#90CAF9] dark:border-[#244785] bg-white dark:bg-[#0B1730] ps-9 pe-4 py-2 text-xs text-slate-800 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:border-[#2196F3]"
              />
              <Search className="w-4 h-4 text-[#2196F3] dark:text-[#64B5F6] absolute start-3 top-1/2 -translate-y-1/2" />
            </div>
            <Link
              href="/dashboard/admin/finance"
              className="hidden sm:inline-flex items-center gap-1 rounded-xl border border-[#90CAF9] dark:border-[#244785] bg-white dark:bg-[#0B1730] hover:bg-[#E3F2FD] dark:hover:bg-[#162C54] px-3 py-2 text-xs font-bold text-[#0D47A1] dark:text-[#90CAF9] transition shrink-0"
            >
              <span>{t("finance.feeLedgerHubBtn")}</span>
            </Link>
          </div>
        </div>

        {loading ? (
          <div className="p-12 text-center text-xs text-slate-500 dark:text-slate-400 flex items-center justify-center gap-2">
            <Loader2 className="w-4 h-4 animate-spin text-[#2196F3]" />
            <span>{t("finance.feeLoadingTable")}</span>
          </div>
        ) : filteredStudents.length === 0 ? (
          <div className="p-12 text-center text-xs text-slate-500 dark:text-slate-400 space-y-2">
            <Users className="w-9 h-9 text-[#90CAF9] mx-auto" />
            <p className="font-bold text-[#072B66] dark:text-slate-200">
              {t("finance.feeEmptyTable")}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-start border-collapse text-xs">
              <thead>
                <tr className="bg-[#E3F2FD]/60 dark:bg-[#13264A] text-[#072B66] dark:text-[#90CAF9] border-b border-[#90CAF9]/50 dark:border-[#1E3A6D]">
                  <th className="p-3.5 font-extrabold text-start">{t("finance.feeColStudentId")}</th>
                  <th className="p-3.5 font-extrabold text-start">{t("finance.feeColCourse")}</th>
                  <th className="p-3.5 font-extrabold text-start">
                    {t("finance.feeColGuardianContact")}
                  </th>
                  <th className="p-3.5 font-extrabold text-start">
                    {t("finance.feeColFeeAmounts")}
                  </th>
                  <th className="p-3.5 font-extrabold text-start">{t("finance.feeColStatus")}</th>
                  <th className="p-3.5 font-extrabold text-end">{t("finance.feeColActions")}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-[#1E3A6D]/70">
                {filteredStudents.map((st, idx) => {
                  const key = st.email || st.studentUserId || st.studentId || String(idx);
                  const isPaid = st.status === "paid";
                  const isSending = remindingKey === key;
                  const alreadySent = remindedKeys.includes(key);
                  const isRecording = recordingKey === key;

                  return (
                    <tr
                      key={key}
                      className="hover:bg-[#F4F9FF]/70 dark:hover:bg-[#13264A]/60 transition"
                    >
                      <td className="p-3.5">
                        <div className="font-extrabold text-[#072B66] dark:text-white">
                          {st.name}
                        </div>
                        <span
                          dir="ltr"
                          className="font-mono text-[10px] font-bold bg-[#E3F2FD] dark:bg-[#162C54] text-[#0D47A1] dark:text-[#90CAF9] px-2 py-0.5 rounded-full inline-block mt-0.5"
                        >
                          ID: {st.studentId || "N/A"}
                        </span>
                      </td>
                      <td className="p-3.5 font-semibold text-slate-700 dark:text-slate-300 max-w-[200px] truncate">
                        {st.courseTitle}
                      </td>
                      <td className="p-3.5">
                        <div className="font-ubuntu-sans text-slate-700 dark:text-slate-200 break-all">
                          {st.hasGuardianEmail ? (
                            <span className="inline-flex items-center gap-1 flex-wrap">
                              <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800/60 font-bornomala">
                                {t("finance.feeGuardianBadge")}
                              </span>
                              <span dir="ltr">{st.rawGuardianEmail}</span>
                            </span>
                          ) : (
                            <span dir="ltr">{st.guardianEmail || "—"}</span>
                          )}
                        </div>
                        {st.hasGuardianEmail && st.email && st.email !== st.rawGuardianEmail && (
                          <div className="text-[10px] text-slate-400 font-ubuntu-sans break-all">
                            {t("finance.feeStudentPrefix")} <span dir="ltr">{st.email}</span>
                          </div>
                        )}
                        {st.phone && (
                          <div dir="ltr" className="text-[10px] text-slate-500 dark:text-slate-400 font-ubuntu-sans inline-block">
                            {st.phone}
                          </div>
                        )}
                      </td>
                      <td className="p-3.5">
                        <div className="font-extrabold text-[#072B66] dark:text-white">
                          {t("finance.expectedFee")}:{" "}
                          <span dir="ltr">{formatMoney(st.expectedFee, st.currency)}</span>
                        </div>
                        {isPaid ? (
                          <div className="text-[11px] font-bold text-emerald-700 dark:text-emerald-400">
                            {t("finance.paidFee")}:{" "}
                            <span dir="ltr">{formatMoney(st.paidAmount, st.currency)}</span>
                          </div>
                        ) : (
                          <div className="text-[11px] font-bold text-rose-600 dark:text-rose-400">
                            {t("finance.dueFee")}:{" "}
                            <span dir="ltr">
                              {formatMoney(st.dueAmount || st.expectedFee, st.currency)}
                            </span>
                          </div>
                        )}
                      </td>
                      <td className="p-3.5">
                        {isPaid ? (
                          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800/60 px-2.5 py-1 text-[11px] font-extrabold text-emerald-700 dark:text-emerald-300">
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            <span>{t("finance.paidFee")}</span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 rounded-full bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-800/60 px-2.5 py-1 text-[11px] font-extrabold text-rose-700 dark:text-rose-300">
                            <AlertCircle className="w-3.5 h-3.5" />
                            <span>{t("finance.dueFee")}</span>
                          </span>
                        )}
                      </td>
                      <td className="p-3.5 text-end">
                        {isPaid ? (
                          <div className="inline-flex flex-wrap items-center justify-end gap-1.5">
                            <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                              {st.voucherNo ? (
                                <>
                                  {t("finance.feeVoucherPrefix")}{" "}
                                  <span dir="ltr">{st.voucherNo}</span>
                                </>
                              ) : (
                                st.lastPaymentDate || t("finance.feeCompleted")
                              )}
                            </span>
                            <button
                              type="button"
                              onClick={() => setPrintDocModal({ mode: "receipt", student: st })}
                              className="inline-flex items-center gap-1 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 hover:bg-emerald-600 text-emerald-700 dark:text-emerald-300 hover:text-white border border-emerald-200 dark:border-emerald-800/60 px-2.5 py-1.5 text-[11px] font-bold transition cursor-pointer"
                              title={t("finance.histReceiptBtn")}
                            >
                              <Printer className="w-3 h-3" />
                              <span>{t("finance.histReceiptBtn")}</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setDispatcherPreselect(
                                  String(st.studentUserId || st.email || st.studentId || "")
                                );
                                setDispatcherOpen(true);
                              }}
                              className="inline-flex items-center gap-1 rounded-xl bg-[#E3F2FD] dark:bg-[#162C54] hover:bg-[#0D47A1] dark:hover:bg-[#2196F3] text-[#0D47A1] dark:text-[#90CAF9] hover:text-white px-2.5 py-1.5 text-[11px] font-bold transition cursor-pointer"
                              title={t("finance.feeSendCustomTitle")}
                            >
                              <Send className="w-3 h-3" />
                              <span>{t("finance.feeMsgBtn")}</span>
                            </button>
                          </div>
                        ) : (
                          <div className="inline-flex flex-wrap items-center justify-end gap-1.5">
                            <button
                              type="button"
                              onClick={() => setPrintDocModal({ mode: "due", student: st })}
                              className="inline-flex items-center gap-1 rounded-xl bg-rose-50 dark:bg-rose-950/60 hover:bg-rose-600 text-rose-700 dark:text-rose-300 hover:text-white border border-rose-200 dark:border-rose-800/60 px-2.5 py-1.5 text-[11px] font-bold transition cursor-pointer"
                              title={t("finance.dueNoticeLetterBtn")}
                            >
                              <FileText className="w-3.5 h-3.5" />
                              <span>{t("finance.dueNoticeLetterBtn")}</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setDispatcherPreselect(
                                  String(st.studentUserId || st.email || st.studentId || "")
                                );
                                setDispatcherOpen(true);
                              }}
                              className="inline-flex items-center gap-1 rounded-xl bg-[#E3F2FD] dark:bg-[#162C54] hover:bg-[#0D47A1] dark:hover:bg-[#2196F3] text-[#0D47A1] dark:text-[#90CAF9] hover:text-white px-2.5 py-1.5 text-[11px] font-bold transition cursor-pointer"
                              title={t("finance.feeSendCustomTitle")}
                            >
                              <Bell className="w-3.5 h-3.5" />
                              <span>{t("finance.feeCustomMsgBtn")}</span>
                            </button>
                            <button
                              type="button"
                              disabled={isRecording}
                              onClick={() => handleQuickMarkPaid(st)}
                              className="inline-flex items-center gap-1 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white px-2.5 py-1.5 text-[11px] font-bold transition cursor-pointer disabled:opacity-60"
                              title={t("finance.feeQuickRecordTitle")}
                            >
                              {isRecording ? (
                                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                              ) : (
                                <PlusCircle className="w-3.5 h-3.5" />
                              )}
                              <span>{t("finance.recordPayment")}</span>
                            </button>
                            <button
                              type="button"
                              disabled={isSending || !st.guardianEmail}
                              onClick={() => handleRemindSingle(st)}
                              className={`inline-flex items-center gap-1 rounded-xl px-3 py-1.5 text-[11px] font-bold transition cursor-pointer disabled:opacity-50 ${
                                alreadySent
                                  ? "bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800/60"
                                  : "bg-[#0D47A1] hover:bg-[#2196F3] text-white shadow-2xs"
                              }`}
                            >
                              {isSending ? (
                                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                              ) : (
                                <Mail className="w-3.5 h-3.5" />
                              )}
                              <span>
                                {alreadySent ? t("finance.mailSent") : t("finance.remindGuardian")}
                              </span>
                            </button>
                          </div>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* EXPANDED REAL-TIME BAR CHART & SUMMARY MODAL */}
      {chartModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-[#072B66]/70 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setChartModalOpen(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white dark:bg-[#0F1F3D] rounded-3xl max-w-4xl w-full max-h-[92vh] overflow-y-auto border border-[#90CAF9]/80 dark:border-[#1E3A6D] shadow-2xl"
          >
            <div className="relative overflow-hidden bg-gradient-to-br from-[#072B66] via-[#0D47A1] to-[#1565C0] px-6 py-5 text-white flex items-center justify-between gap-3">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-lattice-dark opacity-70"
              />
              <div className="relative z-10">
                <span className="text-[10px] font-bold text-[#90CAF9] uppercase tracking-wider">
                  {t("finance.feeModalBadge", { month })}
                </span>
                <h3 className="text-lg font-extrabold text-white">
                  {t("finance.feeModalTitle")}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setChartModalOpen(false)}
                className="relative z-10 p-1.5 rounded-xl bg-white/15 hover:bg-white/25 text-white transition cursor-pointer"
                aria-label={t("vouchers.closeBtn")}
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 space-y-5">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                <div className="rounded-2xl bg-[#F4F9FF] dark:bg-[#13264A] border border-[#90CAF9]/70 dark:border-[#244785] p-3.5">
                  <span className="text-slate-500 dark:text-slate-300 block text-[11px]">
                    {t("finance.paidFee")}
                  </span>
                  <strong className="text-lg font-black text-emerald-700 dark:text-emerald-400">
                    {t("finance.feeStudentsCount", { count: formatNumber(summary.paidCount || 0) })}
                  </strong>
                </div>
                <div className="rounded-2xl bg-rose-50/70 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800/60 p-3.5">
                  <span className="text-slate-500 dark:text-slate-300 block text-[11px]">
                    {t("finance.dueFee")}
                  </span>
                  <strong className="text-lg font-black text-rose-700 dark:text-rose-400">
                    {t("finance.feeStudentsCount", {
                      count: formatNumber(summary.unpaidCount || 0),
                    })}
                  </strong>
                </div>
                <div className="rounded-2xl bg-[#E3F2FD]/60 dark:bg-[#13264A] border border-[#90CAF9]/70 dark:border-[#244785] p-3.5">
                  <span className="text-slate-500 dark:text-slate-300 block text-[11px]">
                    {t("finance.feeCollectedShort")}
                  </span>
                  <strong dir="ltr" className="text-lg font-black text-[#0D47A1] dark:text-[#90CAF9] inline-block">
                    {formatMoney(summary.totalCollected, "BDT")}
                  </strong>
                </div>
                <div className="rounded-2xl bg-amber-50/70 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/60 p-3.5">
                  <span className="text-slate-500 dark:text-slate-300 block text-[11px]">
                    {t("finance.feeRateShort")}
                  </span>
                  <strong dir="ltr" className="text-lg font-black text-amber-800 dark:text-amber-300 inline-block">
                    {formatNumber(summary.collectionRate || 0)}%
                  </strong>
                </div>
              </div>

              {renderBarChart(360)}
            </div>
          </div>
        </div>
      )}

      {/* PRINTABLE PAID RECEIPT VOUCHER / DUE REMINDER LETTER MODAL */}
      {printDocModal?.student && (
        <div
          className="fixed inset-0 z-50 bg-[#072B66]/70 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setPrintDocModal(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white dark:bg-[#0F1F3D] rounded-3xl max-w-xl w-full p-6 shadow-2xl border border-[#90CAF9]/80 dark:border-[#1E3A6D] space-y-4 max-h-[92vh] overflow-y-auto"
          >
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-[#1E3A6D] pb-3 print:hidden">
              <span className="text-xs font-extrabold text-[#072B66] dark:text-white flex items-center gap-1.5">
                {printDocModal.mode === "receipt" ? (
                  <Printer className="w-4 h-4 text-emerald-600" />
                ) : (
                  <FileText className="w-4 h-4 text-rose-600" />
                )}
                <span>
                  {printDocModal.mode === "receipt"
                    ? t("finance.paidReceiptVoucherTitle")
                    : t("finance.dueNoticeTitle")}
                </span>
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handlePrintStudentDoc}
                  className="btn-primary py-1.5 px-3.5 text-xs inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span>{t("vouchers.printBtn")}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setPrintDocModal(null)}
                  className="text-slate-400 hover:text-slate-700 p-1 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div
              ref={printDocRef}
              dir={dir}
              className="p-6 bg-white border-2 border-slate-300 rounded-2xl space-y-4 text-slate-800 print:border-none print:rounded-none print:p-8"
            >
              <div className="text-center border-b-2 border-[#0D47A1] pb-3 space-y-1">
                <h2 className="text-lg font-black text-[#0D47A1]">{docHeaderPrimary}</h2>
                <p className="text-xs font-semibold text-slate-600">{docHeaderSecondary}</p>
                <span
                  className={`inline-block mt-1 px-3 py-0.5 rounded-full text-xs font-extrabold border ${
                    printDocModal.mode === "receipt"
                      ? "bg-emerald-50 border-emerald-300 text-emerald-700"
                      : "bg-rose-50 border-rose-300 text-rose-700"
                  }`}
                >
                  {printDocModal.mode === "receipt"
                    ? t("finance.paidReceiptBadge")
                    : t("finance.dueNoticeBadge")}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3 text-xs">
                <div className="space-y-0.5">
                  {printDocModal.mode === "due" && (
                    <p className="font-bold text-[#072B66]">{t("finance.dueNoticeGuardianGreeting")}</p>
                  )}
                  <p>
                    <strong>{t("finance.feeColStudentId")}:</strong> {printDocModal.student.name}
                  </p>
                  <p>
                    <strong>{t("vouchers.studentId")}:</strong>{" "}
                    <span dir="ltr" className="font-mono font-bold text-[#0D47A1]">
                      {printDocModal.student.studentId || "N/A"}
                    </span>
                  </p>
                  <p>
                    <strong>{t("finance.feeColCourse")}:</strong> {printDocModal.student.courseTitle || "—"}
                  </p>
                </div>
                <div className="text-end space-y-0.5">
                  {printDocModal.student.voucherNo && (
                    <p>
                      <strong>{t("vouchers.voucherNo")}:</strong>{" "}
                      <span dir="ltr" className="font-mono font-bold text-[#0D47A1]">
                        {printDocModal.student.voucherNo}
                      </span>
                    </p>
                  )}
                  <p>
                    <strong>{t("vouchers.billingMonth")}:</strong>{" "}
                    <span dir="ltr">{month}</span>
                  </p>
                  <p>
                    <strong>{t("vouchers.date")}:</strong>{" "}
                    <span dir="ltr">
                      {printDocModal.student.lastPaymentDate || new Date().toISOString().split("T")[0]}
                    </span>
                  </p>
                </div>
              </div>

              {printDocModal.mode === "due" && (
                <p className="text-xs text-slate-700 leading-relaxed">{t("finance.dueNoticeBody")}</p>
              )}

              <div className="border border-slate-200 rounded-xl overflow-hidden text-xs">
                <table className="w-full text-start">
                  <thead className="bg-[#E3F2FD] text-[#0D47A1] font-bold">
                    <tr>
                      <th className="p-2.5 text-start">{t("finance.expectedFee")}</th>
                      <th className="p-2.5 text-start">{t("finance.paidFee")}</th>
                      <th className="p-2.5 text-end">{t("finance.dueFee")}</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr className="font-bold">
                      <td className="p-2.5" dir="ltr">
                        {formatMoney(printDocModal.student.expectedFee, printDocModal.student.currency)}
                      </td>
                      <td className="p-2.5 text-emerald-700" dir="ltr">
                        {formatMoney(printDocModal.student.paidAmount, printDocModal.student.currency)}
                      </td>
                      <td className="p-2.5 text-end text-rose-700 font-black" dir="ltr">
                        {formatMoney(
                          printDocModal.mode === "receipt"
                            ? 0
                            : printDocModal.student.dueAmount || printDocModal.student.expectedFee,
                          printDocModal.student.currency
                        )}
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>

              <div className="pt-6 grid grid-cols-2 gap-6 text-center text-[10px] text-slate-600 items-end">
                <div className="flex flex-col items-center">
                  <div className="w-16 h-16 rounded-full border-2 border-dashed border-[#0D47A1]/45 flex items-center justify-center text-[8px] font-black uppercase tracking-wider text-[#0D47A1]/65 leading-tight px-1 mb-1">
                    {siteConfig.identity.name.shortEn}
                  </div>
                  <div className="w-full border-t border-slate-300 pt-1 font-bold">
                    {t("payroll.officialSeal")}
                  </div>
                </div>
                <div>
                  <div className="h-10 flex items-end justify-center pb-1">
                    <span className="font-heading italic text-sm text-[#072B66]">
                      {siteConfig.identity.leadership.chairman.nameEn}
                    </span>
                  </div>
                  <div className="border-t border-slate-300 pt-1 font-bold">
                    {t("payroll.authorizedSignature")}
                  </div>
                </div>
              </div>

              <p className="text-center text-[9px] text-slate-400 pt-2 border-t border-slate-100">
                {t("vouchers.footerNote")}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* CUSTOM BULK & INDIVIDUAL STUDENT EMAIL + NOTICE DISPATCHER MODAL */}
      <AdminStudentDispatcherModal
        key={dispatcherPreselect || (dispatcherOpen ? "open" : "closed")}
        isOpen={dispatcherOpen}
        onClose={() => {
          setDispatcherOpen(false);
          setDispatcherPreselect(null);
        }}
        students={students}
        month={month}
        initialStatusFilter={dispatcherPreselect ? "all" : "unpaid"}
        preselectedKey={dispatcherPreselect}
      />
    </div>
  );
}
