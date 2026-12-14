"use client";

import { useState, useRef } from "react";
import Link from "next/link";
import { useReactToPrint } from "react-to-print";
import {
  BarChart3,
  TrendingUp,
  TrendingDown,
  Wallet,
  Printer,
  Calendar,
  ArrowLeft,
  Loader2,
  FileText,
  RefreshCw,
} from "lucide-react";
import { toast } from "react-toastify";
import { resolveApiMessage } from "@/lib/toast-utils";
import { siteConfig } from "@/config/siteConfig";
import { buildApiUrl, buildClientAuthHeaders } from "@/lib/api-client";
import { useLanguage } from "@/context/LanguageContext";

export default function AdminFinanceReportClient({ initialReport }) {
  const { lang, t, dir, formatNumber, formatDate } = useLanguage();

  const [report, setReport] = useState(
    initialReport || {
      month: new Date().toISOString().slice(0, 7),
      summary: {
        totalIncome: 0,
        totalExpense: 0,
        netBalance: 0,
        incomeCount: 0,
        expenseCount: 0,
        totalCount: 0,
      },
      incomeByCategory: [],
      expenseByCategory: [],
      transactions: [],
    }
  );
  const [selectedMonth, setSelectedMonth] = useState(
    initialReport?.month || new Date().toISOString().slice(0, 7)
  );
  const [loading, setLoading] = useState(false);
  const printRef = useRef(null);

  const formatMonthLabel = (monthStr) => {
    if (!monthStr || !/^\d{4}-\d{2}$/.test(monthStr)) {
      return monthStr || t("finance.repCurrentMonth");
    }
    const parsed = new Date(`${monthStr}-01T00:00:00`);
    if (Number.isNaN(parsed.getTime())) return monthStr;
    return formatDate(parsed, { month: "long", year: "numeric" });
  };

  const formatMoney = (amount, currency = "BDT") => {
    const num = Number(amount || 0);
    const symbol = String(currency || "BDT").toUpperCase() === "USD" ? "$" : "৳";
    return `${symbol}${formatNumber(num)}`;
  };

  const formatPaymentMethod = (rawMethod) => {
    const m = String(rawMethod || "").trim().toLowerCase();
    if (!m) return "—";
    if (m.includes("ব্যাংক") || m.includes("bank")) return t("finance.paymentMethodBank");
    if (m.includes("স্ট্রাইপ") || m.includes("কার্ড") || m.includes("card") || m.includes("stripe")) {
      return t("finance.paymentMethodCard");
    }
    if (m.includes("ক্যাশ") || m.includes("নগদ") || m.includes("cash")) {
      return t("finance.paymentMethodCash");
    }
    if (m.includes("মোবাইল") || m.includes("mobile") || m.includes("wallet")) {
      return t("finance.paymentMethodMobile");
    }
    return rawMethod;
  };

  const loadMonthReport = async (nextMonth) => {
    setLoading(true);
    try {
      const res = await fetch(
        buildApiUrl(`/api/finance/monthly-report?month=${encodeURIComponent(nextMonth)}`),
        { headers: buildClientAuthHeaders() }
      );
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.success) {
        setReport({
          month: data.month || nextMonth,
          summary: data.summary || {
            totalIncome: 0,
            totalExpense: 0,
            netBalance: 0,
            incomeCount: 0,
            expenseCount: 0,
            totalCount: 0,
          },
          incomeByCategory: Array.isArray(data.incomeByCategory) ? data.incomeByCategory : [],
          expenseByCategory: Array.isArray(data.expenseByCategory) ? data.expenseByCategory : [],
          transactions: Array.isArray(data.transactions) ? data.transactions : [],
        });
      } else {
        toast.error(resolveApiMessage(data.message, t("finance.repLoadFailed"), t));
      }
    } catch {
      toast.error(t("finance.serverError"));
    } finally {
      setLoading(false);
    }
  };

  const handleMonthChange = (e) => {
    const val = e.target.value;
    setSelectedMonth(val);
    if (val) loadMonthReport(val);
  };

  const handlePrint = useReactToPrint({
    contentRef: printRef,
    documentTitle: `Monthly-Finance-Report-${report.month}`,
  });

  const { summary, incomeByCategory, expenseByCategory, transactions } = report;
  const formattedMonth = formatMonthLabel(report.month);

  const instituteNamePrimary =
    lang === "ar"
      ? siteConfig.identity.name.ar
      : lang === "bn"
      ? siteConfig.identity.name.bn
      : siteConfig.identity.name.en;
  const instituteNameSecondary =
    lang === "en" ? siteConfig.identity.name.ar : siteConfig.identity.name.en;

  return (
    <div className="space-y-6 font-bornomala pb-10">
      {/* Top Action Header */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#072B66] via-[#0D47A1] to-[#1565C0] text-white p-6 sm:p-7 shadow-[0_18px_40px_-15px_rgba(13,71,161,0.22)] flex flex-col lg:flex-row lg:items-center justify-between gap-4 print:hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-lattice-dark opacity-75"
        />
        <div className="relative z-10 space-y-1.5">
          <div className="flex items-center gap-2 text-xs font-bold text-[#90CAF9]">
            <Link
              href="/dashboard/admin/finance"
              className="hover:underline inline-flex items-center gap-1"
            >
              <ArrowLeft className="w-3.5 h-3.5 rtl:rotate-180" />
              <span>{t("finance.breadcrumbFinance")}</span>
            </Link>
            <span>/</span>
            <span className="text-white">{t("finance.repBreadcrumb")}</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-white flex items-center gap-2">
            <BarChart3 className="w-6 h-6 text-[#90CAF9]" />
            <span>{t("finance.repTitle")}</span>
          </h1>
          <p className="text-xs text-[#E3F2FD]/85">
            {t("finance.repSubtitle")}
          </p>
        </div>

        <div className="relative z-10 flex flex-wrap items-center gap-2.5">
          <div className="flex items-center gap-2 bg-white/10 border border-white/25 rounded-xl px-3 py-2">
            <Calendar className="w-4 h-4 text-[#90CAF9]" />
            <input
              type="month"
              value={selectedMonth}
              onChange={handleMonthChange}
              className="bg-transparent text-xs font-bold text-white focus:outline-none cursor-pointer"
            />
          </div>

          <button
            type="button"
            onClick={() => loadMonthReport(selectedMonth)}
            disabled={loading}
            className="inline-flex items-center gap-1.5 rounded-xl bg-white/15 hover:bg-white/25 border border-white/25 px-3.5 py-2 text-xs font-bold text-white transition cursor-pointer disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
            <span>{t("finance.repRefreshBtn")}</span>
          </button>

          <button
            type="button"
            onClick={handlePrint}
            className="inline-flex items-center gap-1.5 rounded-xl bg-white text-[#072B66] hover:bg-[#E3F2FD] px-4 py-2 text-xs font-extrabold shadow-sm transition cursor-pointer"
          >
            <Printer className="w-4 h-4 text-[#2196F3]" />
            <span>{t("finance.repPrintPdfBtn")}</span>
          </button>
        </div>
      </div>

      {/* Printable Institutional Report Body */}
      <div
        ref={printRef}
        dir={dir}
        className="space-y-6 print:p-6 print:bg-white print:text-slate-900"
      >
        {/* Print-only Institutional Letterhead */}
        <div className="hidden print:block text-center border-b-2 border-[#0D47A1] pb-4 mb-4">
          <h2 className="text-xl font-black text-[#072B66]">
            {instituteNamePrimary}
          </h2>
          <p className="text-xs font-bold text-slate-600 font-ubuntu-sans">
            {instituteNameSecondary}
          </p>
          <p className="text-sm font-extrabold text-[#0D47A1] mt-2">
            {t("finance.repStatementTitle", { month: formattedMonth })}
          </p>
        </div>

        {/* Month Banner + KPI Cards */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
          <div className="md:col-span-4 rounded-3xl bg-white dark:bg-[#0F1F3D] print:bg-white border border-emerald-200 dark:border-emerald-800/60 print:border-emerald-200 p-6 shadow-[0_18px_40px_-15px_rgba(13,71,161,0.12)] print:shadow-none flex items-center justify-between">
            <div>
              <span className="text-xs font-bold text-slate-500 dark:text-slate-300 print:text-slate-600 flex items-center gap-1.5">
                <TrendingUp className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                <span>{t("finance.repIncomeForMonth", { month: formattedMonth })}</span>
              </span>
              <h3 dir="ltr" className="text-2xl font-black text-emerald-700 dark:text-emerald-400 print:text-emerald-700 mt-1.5 inline-block">
                {formatMoney(summary.totalIncome, "BDT")}
              </h3>
              <p className="text-[11px] text-slate-400 dark:text-slate-400 print:text-slate-500 mt-0.5">
                {t("finance.repCreditVouchersCount", { count: formatNumber(summary.incomeCount || 0) })}
              </p>
            </div>
            <div className="w-12 h-12 rounded-2xl bg-emerald-50 dark:bg-emerald-950/50 print:bg-emerald-50 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
              <TrendingUp className="w-6 h-6" />
            </div>
          </div>

          <div className="md:col-span-4 rounded-3xl bg-[#F4F9FF] dark:bg-[#13264A] print:bg-[#F4F9FF] border border-rose-200 dark:border-rose-800/60 print:border-rose-200 p-6 shadow-[0_18px_40px_-15px_rgba(13,71,161,0.12)] print:shadow-none flex items-center justify-between">
            <div>
              <span className="text-xs font-bold text-slate-500 dark:text-slate-300 print:text-slate-600 flex items-center gap-1.5">
                <TrendingDown className="w-4 h-4 text-rose-600 dark:text-rose-400" />
                <span>{t("finance.repExpenseForMonth", { month: formattedMonth })}</span>
              </span>
              <h3 dir="ltr" className="text-2xl font-black text-rose-700 dark:text-rose-400 print:text-rose-700 mt-1.5 inline-block">
                {formatMoney(summary.totalExpense, "BDT")}
              </h3>
              <p className="text-[11px] text-slate-400 dark:text-slate-400 print:text-slate-500 mt-0.5">
                {t("finance.repDebitVouchersCount", { count: formatNumber(summary.expenseCount || 0) })}
              </p>
            </div>
            <div className="w-12 h-12 rounded-2xl bg-rose-50 dark:bg-rose-950/50 print:bg-rose-50 text-rose-600 dark:text-rose-400 flex items-center justify-center shrink-0">
              <TrendingDown className="w-6 h-6" />
            </div>
          </div>

          <div className="relative overflow-hidden md:col-span-4 rounded-3xl bg-gradient-to-br from-[#072B66] to-[#0D47A1] text-white p-6 shadow-[0_18px_40px_-15px_rgba(13,71,161,0.22)] print:shadow-none flex items-center justify-between">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-lattice-dark opacity-75"
            />
            <div className="relative z-10">
              <span className="text-xs font-bold text-[#90CAF9] flex items-center gap-1.5">
                <Wallet className="w-4 h-4 text-[#90CAF9]" />
                <span>{t("finance.repMonthlyNetBalance")}</span>
              </span>
              <h3 dir="ltr" className="text-2xl font-black text-white mt-1.5 inline-block">
                {formatMoney(summary.netBalance, "BDT")}
              </h3>
              <p className="text-[11px] text-[#E3F2FD]/80 mt-0.5">
                {t("finance.repTotalTransactionsCount", {
                  count: formatNumber(summary.totalCount || 0),
                })}
              </p>
            </div>
            <div className="relative z-10 w-12 h-12 rounded-2xl bg-white/15 text-[#90CAF9] flex items-center justify-center shrink-0">
              <Wallet className="w-6 h-6" />
            </div>
          </div>
        </div>

        {/* Category Breakdown Bento (12-col split) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Income Breakdown */}
          <div className="lg:col-span-6 rounded-3xl bg-white dark:bg-[#0F1F3D] print:bg-white border border-[#90CAF9]/70 dark:border-[#1E3A6D] print:border-slate-300 p-6 shadow-[0_18px_40px_-15px_rgba(13,71,161,0.12)] print:shadow-none space-y-4">
            <div className="flex items-center justify-between border-b border-[#90CAF9]/40 dark:border-[#1E3A6D] print:border-slate-200 pb-3">
              <h3 className="text-sm sm:text-base font-extrabold text-[#072B66] dark:text-white print:text-[#072B66] flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                <span>{t("finance.repIncomeBreakdownTitle")}</span>
              </h3>
              <span dir="ltr" className="text-xs font-extrabold text-emerald-700 dark:text-emerald-400 print:text-emerald-700">
                {formatMoney(summary.totalIncome, "BDT")}
              </span>
            </div>

            {incomeByCategory.length === 0 ? (
              <p className="text-xs text-slate-400 italic py-4 text-center">
                {t("finance.repNoIncomeRecorded")}
              </p>
            ) : (
              <div className="space-y-3">
                {incomeByCategory.map((item) => {
                  const pct =
                    summary.totalIncome > 0
                      ? Math.round((item.amount / summary.totalIncome) * 100)
                      : 0;
                  return (
                    <div key={item.categoryName} className="space-y-1">
                      <div className="flex items-center justify-between text-xs gap-2">
                        <span className="font-bold text-[#072B66] dark:text-slate-100 print:text-[#072B66]">
                          {item.categoryName}{" "}
                          <span className="text-[10px] text-slate-400">
                            ({formatNumber(item.count)})
                          </span>
                        </span>
                        <span dir="ltr" className="font-extrabold text-emerald-700 dark:text-emerald-400 print:text-emerald-700 shrink-0">
                          {formatMoney(item.amount, "BDT")} ({formatNumber(pct)}%)
                        </span>
                      </div>
                      <div className="w-full h-2 rounded-full bg-emerald-50 dark:bg-emerald-950/60 print:bg-emerald-50 overflow-hidden">
                        <div
                          className="h-full bg-emerald-500 rounded-full"
                          style={{ width: `${Math.max(pct, 4)}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Expense Breakdown */}
          <div className="lg:col-span-6 rounded-3xl bg-[#F4F9FF] dark:bg-[#13264A] print:bg-white border border-[#90CAF9]/70 dark:border-[#1E3A6D] print:border-slate-300 p-6 shadow-[0_18px_40px_-15px_rgba(13,71,161,0.12)] print:shadow-none space-y-4">
            <div className="flex items-center justify-between border-b border-[#90CAF9]/40 dark:border-[#1E3A6D] print:border-slate-200 pb-3">
              <h3 className="text-sm sm:text-base font-extrabold text-[#072B66] dark:text-white print:text-[#072B66] flex items-center gap-2">
                <TrendingDown className="w-4 h-4 text-rose-600 dark:text-rose-400" />
                <span>{t("finance.repExpenseBreakdownTitle")}</span>
              </h3>
              <span dir="ltr" className="text-xs font-extrabold text-rose-700 dark:text-rose-400 print:text-rose-700">
                {formatMoney(summary.totalExpense, "BDT")}
              </span>
            </div>

            {expenseByCategory.length === 0 ? (
              <p className="text-xs text-slate-400 italic py-4 text-center">
                {t("finance.repNoExpenseRecorded")}
              </p>
            ) : (
              <div className="space-y-3">
                {expenseByCategory.map((item) => {
                  const pct =
                    summary.totalExpense > 0
                      ? Math.round((item.amount / summary.totalExpense) * 100)
                      : 0;
                  return (
                    <div key={item.categoryName} className="space-y-1">
                      <div className="flex items-center justify-between text-xs gap-2">
                        <span className="font-bold text-[#072B66] dark:text-slate-100 print:text-[#072B66]">
                          {item.categoryName}{" "}
                          <span className="text-[10px] text-slate-400">
                            ({formatNumber(item.count)})
                          </span>
                        </span>
                        <span dir="ltr" className="font-extrabold text-rose-700 dark:text-rose-400 print:text-rose-700 shrink-0">
                          {formatMoney(item.amount, "BDT")} ({formatNumber(pct)}%)
                        </span>
                      </div>
                      <div className="w-full h-2 rounded-full bg-rose-50 dark:bg-rose-950/60 print:bg-rose-50 overflow-hidden">
                        <div
                          className="h-full bg-rose-500 rounded-full"
                          style={{ width: `${Math.max(pct, 4)}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Full Monthly Transactions Ledger */}
        <div className="rounded-3xl bg-white dark:bg-[#0F1F3D] print:bg-white border border-[#90CAF9]/70 dark:border-[#1E3A6D] print:border-slate-300 p-6 shadow-[0_18px_40px_-15px_rgba(13,71,161,0.12)] print:shadow-none space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#90CAF9]/40 dark:border-[#1E3A6D] print:border-slate-200 pb-3">
            <h3 className="text-sm sm:text-base font-extrabold text-[#072B66] dark:text-white print:text-[#072B66] flex items-center gap-2">
              <FileText className="w-4 h-4 text-[#2196F3] dark:text-[#64B5F6]" />
              <span>{t("finance.repLedgerTitle", { month: formattedMonth })}</span>
            </h3>
            <span className="text-xs font-bold text-[#0D47A1] dark:text-[#90CAF9] print:text-[#0D47A1] bg-[#E3F2FD] dark:bg-[#13264A] print:bg-[#E3F2FD] px-3 py-1 rounded-full">
              {t("finance.repEntriesCount", { count: formatNumber(transactions.length) })}
            </span>
          </div>

          {loading ? (
            <div className="py-12 text-center text-xs text-slate-500 dark:text-slate-400 flex flex-col items-center gap-2">
              <Loader2 className="w-6 h-6 animate-spin text-[#2196F3]" />
              <span>{t("finance.repLoading")}</span>
            </div>
          ) : transactions.length === 0 ? (
            <div className="py-10 text-center text-xs text-slate-400">
              {t("finance.repEmptyLedger", { month: formattedMonth })}
            </div>
          ) : (
            <div className="overflow-x-auto border border-[#90CAF9]/45 dark:border-[#1E3A6D] print:border-slate-200 rounded-2xl">
              <table className="w-full text-start text-xs">
                <thead className="bg-[#E3F2FD] dark:bg-[#13264A] print:bg-[#E3F2FD] text-[#072B66] dark:text-[#90CAF9] print:text-[#072B66] font-bold border-b border-[#90CAF9]/50 dark:border-[#1E3A6D]">
                  <tr>
                    <th className="p-3 text-start">{t("finance.colVoucherNo")}</th>
                    <th className="p-3 text-start">{t("finance.colDate")}</th>
                    <th className="p-3 text-start">{t("finance.colCategoryType")}</th>
                    <th className="p-3 text-start">{t("finance.repColPersonDesc")}</th>
                    <th className="p-3 text-start">{t("finance.repColMethodRef")}</th>
                    <th className="p-3 text-end">{t("finance.colAmount")}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-[#1E3A6D]/70 print:divide-slate-200">
                  {transactions.map((tx) => {
                    const isIncome = tx.type === "income";
                    return (
                      <tr
                        key={tx._id}
                        className="hover:bg-[#F8FBFF] dark:hover:bg-[#13264A]/60 print:hover:bg-transparent"
                      >
                        <td className="p-3 font-mono font-bold text-[#0D47A1] dark:text-[#90CAF9] print:text-[#0D47A1]">
                          <span dir="ltr">{tx.voucherNo}</span>
                        </td>
                        <td className="p-3 text-slate-600 dark:text-slate-300 print:text-slate-700">
                          <span dir="ltr">{tx.date}</span>
                        </td>
                        <td className="p-3">
                          <span className="font-bold text-[#072B66] dark:text-white print:text-[#072B66] block">
                            {tx.categoryName}
                          </span>
                          <span
                            className={`inline-block text-[10px] font-extrabold px-1.5 py-0.5 rounded mt-0.5 ${
                              isIncome
                                ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300 print:bg-emerald-100 print:text-emerald-800"
                                : "bg-rose-100 text-rose-800 dark:bg-rose-950/60 dark:text-rose-300 print:bg-rose-100 print:text-rose-800"
                            }`}
                          >
                            {isIncome ? t("finance.incomeBadge") : t("finance.expenseBadge")}
                          </span>
                        </td>
                        <td className="p-3 text-slate-600 dark:text-slate-300 print:text-slate-700">
                          <p className="font-semibold text-[#072B66] dark:text-slate-100 print:text-[#072B66]">
                            {isIncome ? tx.receivedFrom || "—" : tx.paidTo || "—"}
                            {tx.teacherId ? (
                              <>
                                {" "}
                                ({t("finance.teacherIdLabel")}:{" "}
                                <span dir="ltr">{tx.teacherId}</span>)
                              </>
                            ) : (
                              ""
                            )}
                            {tx.studentId ? (
                              <>
                                {" "}
                                ({t("finance.studentIdLabel")}:{" "}
                                <span dir="ltr">{tx.studentId}</span>)
                              </>
                            ) : (
                              ""
                            )}
                          </p>
                          {tx.note && (
                            <p className="text-[11px] text-slate-500 dark:text-slate-400 print:text-slate-600">
                              {tx.note}
                            </p>
                          )}
                        </td>
                        <td className="p-3 text-slate-600 dark:text-slate-300 print:text-slate-700">
                          <span className="font-semibold block">
                            {formatPaymentMethod(tx.paymentMethod)}
                          </span>
                          {tx.reference && (
                            <span
                              dir="ltr"
                              className="font-mono text-[10px] text-slate-400 print:text-slate-500"
                            >
                              {t("finance.refPrefix")} {tx.reference}
                            </span>
                          )}
                        </td>
                        <td
                          className={`p-3 text-end font-black text-sm ${
                            isIncome
                              ? "text-emerald-700 dark:text-emerald-400 print:text-emerald-700"
                              : "text-rose-700 dark:text-rose-400 print:text-rose-700"
                          }`}
                        >
                          <span dir="ltr">
                            {isIncome ? "+" : "-"} {formatMoney(tx.amount, tx.currency)}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}

          {/* Print-only Audit Sign-off */}
          <div className="hidden print:grid grid-cols-3 gap-6 pt-12 text-center text-xs text-slate-700">
            <div className="border-t border-slate-400 pt-1.5">
              <p className="font-bold">{t("finance.repSignAccountant")}</p>
            </div>
            <div className="border-t border-slate-400 pt-1.5">
              <p className="font-bold">{t("finance.repSignAdmin")}</p>
            </div>
            <div className="border-t border-slate-400 pt-1.5">
              <p className="font-bold">{t("finance.repSignChairman")}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
