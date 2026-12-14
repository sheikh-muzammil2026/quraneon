"use client";

import { useState, useMemo, useRef } from "react";
import { useReactToPrint } from "react-to-print";
import {
  Wallet,
  CreditCard,
  Printer,
  Search,
  RefreshCw,
  FileText,
  Calendar,
  CheckCircle2,
  Clock,
  BadgeCheck,
  Loader2,
  Hash,
  X,
} from "lucide-react";
import { toast } from "react-toastify";
import { resolveApiMessage } from "@/lib/toast-utils";
import { siteConfig } from "@/config/siteConfig";
import { buildApiUrl, buildClientAuthHeaders } from "@/lib/api-client";
import { useLanguage } from "@/context/LanguageContext";

export default function RoleFinanceHistoryClient({
  role = "student",
  initialData = null,
}) {
  const { lang, t, dir, formatNumber } = useLanguage();

  const isTeacher = role === "teacher";
  const isAdminStaff = role === "admin" || role === "super_admin";
  const isSalaryRecipient = isTeacher || isAdminStaff;

  const [data, setData] = useState(
    initialData || {
      role,
      user: null,
      summary: { totalIncome: 0, totalExpense: 0, totalAmount: 0, count: 0 },
      payrollSummary: null,
      transactions: [],
    }
  );
  const [searchTerm, setSearchTerm] = useState("");
  const [monthFilter, setMonthFilter] = useState("");
  const [refreshing, setRefreshing] = useState(false);
  const [confirmingTxId, setConfirmingTxId] = useState(null);
  const [selectedVoucher, setSelectedVoucher] = useState(null);

  const statementPrintRef = useRef(null);
  const voucherPrintRef = useRef(null);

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

  const instituteNamePrimary =
    lang === "ar"
      ? siteConfig.identity.name.ar
      : lang === "bn"
      ? siteConfig.identity.name.bn
      : siteConfig.identity.name.en;
  const instituteNameSecondary =
    lang === "en" ? siteConfig.identity.name.ar : siteConfig.identity.name.en;

  const handleRefresh = async () => {
    setRefreshing(true);
    try {
      const res = await fetch(buildApiUrl("/api/finance/my-history"), {
        headers: buildClientAuthHeaders(),
      });
      const json = await res.json().catch(() => ({}));
      if (res.ok && json.success) {
        setData({
          role: json.role || role,
          user: json.user || null,
          summary: json.summary || { totalIncome: 0, totalExpense: 0, totalAmount: 0, count: 0 },
          payrollSummary: json.payrollSummary || null,
          transactions: Array.isArray(json.transactions) ? json.transactions : [],
        });
        toast.success(t("finance.histRefreshSuccess"));
      } else {
        toast.error(resolveApiMessage(json.message, t("finance.histRefreshFailed"), t));
      }
    } catch {
      toast.error(t("finance.serverError"));
    } finally {
      setRefreshing(false);
    }
  };

  const handleConfirmSalaryReceipt = async (txId) => {
    setConfirmingTxId(txId);
    try {
      const res = await fetch(
        buildApiUrl(`/api/finance/transactions/${encodeURIComponent(txId)}/confirm-receipt`),
        {
          method: "PATCH",
          headers: buildClientAuthHeaders(),
        }
      );
      const json = await res.json().catch(() => ({}));
      if (res.ok && json.success) {
        const confirmedAt = json.confirmedAt || new Date().toISOString();
        setData((prev) => ({
          ...prev,
          transactions: (prev.transactions || []).map((tx) =>
            String(tx._id) === String(txId)
              ? { ...tx, teacherConfirmed: true, teacherConfirmedAt: confirmedAt }
              : tx
          ),
        }));
        toast.success(t("payroll.confirmReceivedToast"));
      } else {
        toast.error(resolveApiMessage(json.message, t("finance.serverError"), t));
      }
    } catch {
      toast.error(t("finance.serverError"));
    } finally {
      setConfirmingTxId(null);
    }
  };

  const handlePrintStatement = useReactToPrint({
    contentRef: statementPrintRef,
    documentTitle: `${
      isAdminStaff
        ? "Admin-Salary-Statement"
        : isTeacher
        ? "Teacher-Salary-Statement"
        : "Student-Payment-History"
    }`,
  });

  const handlePrintVoucher = useReactToPrint({
    contentRef: voucherPrintRef,
    documentTitle: `Voucher-${selectedVoucher?.voucherNo || "Receipt"}`,
  });

  const transactions = useMemo(
    () => (Array.isArray(data.transactions) ? data.transactions : []),
    [data.transactions]
  );

  const filteredTransactions = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return transactions.filter((tx) => {
      if (
        monthFilter &&
        !String(tx.date || "").startsWith(monthFilter) &&
        tx.salaryMonth !== monthFilter
      ) {
        return false;
      }
      if (!q) return true;
      return (
        String(tx.voucherNo || "").toLowerCase().includes(q) ||
        String(tx.categoryName || "").toLowerCase().includes(q) ||
        String(tx.note || "").toLowerCase().includes(q) ||
        String(tx.reference || "").toLowerCase().includes(q) ||
        String(tx.transactionId || "").toLowerCase().includes(q) ||
        String(tx.courseTitle || "").toLowerCase().includes(q) ||
        String(tx.salaryMonth || "").toLowerCase().includes(q)
      );
    });
  }, [transactions, searchTerm, monthFilter]);

  const filteredTotal = useMemo(
    () => filteredTransactions.reduce((sum, tx) => sum + (Number(tx.amount) || 0), 0),
    [filteredTransactions]
  );

  return (
    <div className="space-y-6 font-bornomala pb-10">
      {/* Hero Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#072B66] via-[#0D47A1] to-[#1565C0] text-white p-6 sm:p-7 shadow-[0_18px_40px_-15px_rgba(13,71,161,0.22)] flex flex-col sm:flex-row sm:items-center justify-between gap-4 print:hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-lattice-dark opacity-75"
        />
        <div className="relative z-10 space-y-1.5">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 border border-white/20 px-3 py-0.5 text-[11px] font-bold text-[#E3F2FD]">
            <Wallet className="w-3.5 h-3.5 text-[#90CAF9]" />
            <span>
              {isAdminStaff
                ? t("finance.histPortalAdmin")
                : isTeacher
                ? t("finance.histPortalTeacher")
                : t("finance.histPortalStudent")}
            </span>
          </span>
          <h1 className="text-xl sm:text-2xl font-extrabold text-white">
            {isAdminStaff
              ? t("finance.histTitleAdmin")
              : isTeacher
              ? t("finance.histTitleTeacher")
              : t("finance.histTitleStudent")}
          </h1>
          <p className="text-xs text-[#E3F2FD]/85 max-w-2xl">
            {isAdminStaff
              ? t("finance.histDescAdmin")
              : isTeacher
              ? t("finance.histDescTeacher")
              : t("finance.histDescStudent")}
          </p>
        </div>

        <div className="relative z-10 flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleRefresh}
            disabled={refreshing}
            className="inline-flex items-center gap-1.5 rounded-xl bg-white/15 hover:bg-white/25 border border-white/25 px-3.5 py-2 text-xs font-bold text-white transition cursor-pointer disabled:opacity-60"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? "animate-spin" : ""}`} />
            <span>{t("finance.repRefreshBtn")}</span>
          </button>
          <button
            type="button"
            onClick={handlePrintStatement}
            className="inline-flex items-center gap-1.5 rounded-xl bg-white text-[#072B66] hover:bg-[#E3F2FD] px-4 py-2 text-xs font-extrabold shadow-sm transition cursor-pointer"
          >
            <Printer className="w-4 h-4 text-[#2196F3]" />
            <span>{t("finance.histPrintStatementBtn")}</span>
          </button>
        </div>
      </div>

      {/* Printable Statement Wrapper */}
      <div
        ref={statementPrintRef}
        dir={dir}
        className="space-y-6 print:p-6 print:bg-white print:text-slate-900"
      >
        {/* Print Letterhead */}
        <div className="hidden print:block text-center border-b-2 border-[#0D47A1] pb-3 mb-4">
          <h2 className="text-lg font-black text-[#072B66]">{instituteNamePrimary}</h2>
          <p className="text-xs text-slate-600 font-ubuntu-sans">{instituteNameSecondary}</p>
          <p className="text-sm font-extrabold text-[#0D47A1] mt-1">
            {isAdminStaff
              ? t("finance.histPrintTitleAdmin")
              : isTeacher
              ? t("finance.histPrintTitleTeacher")
              : t("finance.histPrintTitleStudent")}
          </p>
          {data.user && (
            <p className="text-xs text-slate-600 mt-0.5">
              {t("finance.histNameLabel")} {data.user.name} | {t("finance.histEmailLabel")}{" "}
              <span dir="ltr">{data.user.email}</span>
              {data.user.teacherId ? (
                <>
                  {" "}
                  | {t("finance.teacherIdLabel")}: <span dir="ltr">{data.user.teacherId}</span>
                </>
              ) : (
                ""
              )}
              {data.user.studentId ? (
                <>
                  {" "}
                  | {t("finance.studentIdLabel")}: <span dir="ltr">{data.user.studentId}</span>
                </>
              ) : (
                ""
              )}
            </p>
          )}
        </div>

        {/* Summary Bento KPIs */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="rounded-3xl bg-white dark:bg-[#0F1F3D] print:bg-white border border-[#90CAF9]/75 dark:border-[#1E3A6D] print:border-slate-300 p-5 shadow-[0_18px_40px_-15px_rgba(13,71,161,0.12)] print:shadow-none flex items-center justify-between">
            <div>
              <span className="text-xs font-bold text-slate-500 dark:text-slate-300 print:text-slate-600">
                {isSalaryRecipient
                  ? t("finance.histTotalSalaryLabel")
                  : t("finance.histTotalPaidFeeLabel")}
              </span>
              <h3 dir="ltr" className="text-2xl font-black text-[#0D47A1] dark:text-[#90CAF9] print:text-[#0D47A1] mt-1 inline-block">
                {formatMoney(filteredTotal, "BDT")}
              </h3>
            </div>
            <div className="w-11 h-11 rounded-2xl bg-[#E3F2FD] dark:bg-[#13264A] print:bg-[#E3F2FD] text-[#0D47A1] dark:text-[#90CAF9] flex items-center justify-center shrink-0">
              <Wallet className="w-5 h-5 text-[#2196F3] dark:text-[#64B5F6]" />
            </div>
          </div>

          <div className="rounded-3xl bg-[#F4F9FF] dark:bg-[#13264A] print:bg-[#F4F9FF] border border-[#90CAF9]/75 dark:border-[#1E3A6D] print:border-slate-300 p-5 shadow-[0_18px_40px_-15px_rgba(13,71,161,0.12)] print:shadow-none flex items-center justify-between">
            <div>
              <span className="text-xs font-bold text-slate-500 dark:text-slate-300 print:text-slate-600">
                {t("finance.histVoucherCountLabel")}
              </span>
              <h3 className="text-2xl font-black text-[#072B66] dark:text-white print:text-[#072B66] mt-1">
                {formatNumber(filteredTransactions.length)}
              </h3>
            </div>
            <div className="w-11 h-11 rounded-2xl bg-white dark:bg-[#0B1730] print:bg-white border border-[#90CAF9]/70 dark:border-[#244785] text-[#2196F3] dark:text-[#64B5F6] flex items-center justify-center shrink-0">
              <FileText className="w-5 h-5" />
            </div>
          </div>

          <div className="rounded-3xl bg-white dark:bg-[#0F1F3D] print:bg-white border border-emerald-200 dark:border-emerald-800/60 print:border-emerald-300 p-5 shadow-[0_18px_40px_-15px_rgba(13,71,161,0.12)] print:shadow-none flex items-center justify-between">
            <div>
              <span className="text-xs font-bold text-slate-500 dark:text-slate-300 print:text-slate-600">
                {isAdminStaff
                  ? t("finance.histRoleLabel")
                  : isTeacher
                  ? t("finance.teacherIdLabel")
                  : t("finance.studentIdLabel")}
              </span>
              <h3 className="text-xl font-mono font-black text-emerald-700 dark:text-emerald-400 print:text-emerald-700 mt-1">
                {isAdminStaff
                  ? data.user?.role === "super_admin"
                    ? t("finance.histRoleSuperAdmin")
                    : t("finance.histRoleAdmin")
                  : (isTeacher ? data.user?.teacherId : data.user?.studentId) ||
                    t("finance.histNotAssigned")}
              </h3>
            </div>
            <div className="w-11 h-11 rounded-2xl bg-emerald-50 dark:bg-emerald-950/50 print:bg-emerald-50 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
              <CheckCircle2 className="w-5 h-5" />
            </div>
          </div>
        </div>

        {/* Teacher Hourly Payroll Summary Banner */}
        {isTeacher && data.payrollSummary && (
          <div className="rounded-3xl bg-gradient-to-br from-[#F4F9FF] to-[#E3F2FD]/65 dark:from-[#13264A] dark:to-[#0F1F3D] border border-[#90CAF9]/80 dark:border-[#244785] p-5 shadow-xs space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-[#2196F3]" />
                <h2 className="text-sm font-extrabold text-[#072B66] dark:text-white">
                  {t("payroll.teacherMonthlyOverview")} ({data.payrollSummary.month})
                </h2>
              </div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white dark:bg-[#0B1730] border border-[#90CAF9]/70 dark:border-[#244785] px-3 py-0.5 text-[11px] font-bold text-[#0D47A1] dark:text-[#90CAF9]">
                {data.payrollSummary.teacherCategory || "General"} ·{" "}
                <span dir="ltr">
                  {formatMoney(data.payrollSummary.hourlyRate, data.payrollSummary.rateCurrency)}/hr
                </span>
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
              <div className="rounded-2xl bg-white dark:bg-[#0B1730] border border-[#90CAF9]/50 dark:border-[#1E3A6D] p-3">
                <span className="text-[11px] text-slate-500 dark:text-slate-400 font-semibold block">
                  {t("payroll.colHours")}
                </span>
                <span className="text-base font-black text-[#072B66] dark:text-white mt-0.5 block">
                  {formatNumber(data.payrollSummary.completedHours || 0)}h
                </span>
              </div>
              <div className="rounded-2xl bg-white dark:bg-[#0B1730] border border-[#90CAF9]/50 dark:border-[#1E3A6D] p-3">
                <span className="text-[11px] text-slate-500 dark:text-slate-400 font-semibold block">
                  {t("payroll.kpiPayable")}
                </span>
                <span dir="ltr" className="text-base font-black text-[#0D47A1] dark:text-[#90CAF9] mt-0.5 inline-block">
                  {formatMoney(data.payrollSummary.payableAmount, data.payrollSummary.rateCurrency)}
                </span>
              </div>
              <div className="rounded-2xl bg-white dark:bg-[#0B1730] border border-emerald-200 dark:border-emerald-800/60 p-3">
                <span className="text-[11px] text-slate-500 dark:text-slate-400 font-semibold block">
                  {t("payroll.kpiPaid")}
                </span>
                <span dir="ltr" className="text-base font-black text-emerald-700 dark:text-emerald-400 mt-0.5 inline-block">
                  {formatMoney(data.payrollSummary.paidAmount, data.payrollSummary.rateCurrency)}
                </span>
              </div>
              <div className="rounded-2xl bg-white dark:bg-[#0B1730] border border-amber-200 dark:border-amber-800/60 p-3">
                <span className="text-[11px] text-slate-500 dark:text-slate-400 font-semibold block">
                  {t("payroll.kpiDue")}
                </span>
                <span dir="ltr" className="text-base font-black text-amber-700 dark:text-amber-400 mt-0.5 inline-block">
                  {formatMoney(data.payrollSummary.dueAmount, data.payrollSummary.rateCurrency)}
                </span>
              </div>
            </div>
          </div>
        )}

        {/* Filter Bar + Ledger Table */}
        <div className="rounded-3xl bg-white dark:bg-[#0F1F3D] print:bg-white border border-[#90CAF9]/75 dark:border-[#1E3A6D] print:border-slate-300 p-5 sm:p-6 shadow-[0_18px_40px_-15px_rgba(13,71,161,0.12)] print:shadow-none space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 print:hidden">
            <div className="relative sm:col-span-2">
              <Search className="w-4 h-4 text-slate-400 absolute start-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder={t("finance.histSearchPlaceholder")}
                className="w-full ps-9 pe-3 py-2.5 rounded-xl border border-[#90CAF9]/70 dark:border-[#244785] bg-[#F8FBFF] dark:bg-[#0B1730] text-slate-800 dark:text-slate-100 placeholder:text-slate-400 text-xs focus:outline-none focus:border-[#2196F3]"
              />
            </div>
            <div className="relative">
              <Calendar className="w-4 h-4 text-[#2196F3] dark:text-[#64B5F6] absolute start-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="month"
                value={monthFilter}
                onChange={(e) => setMonthFilter(e.target.value)}
                className="w-full ps-9 pe-3 py-2.5 rounded-xl border border-[#90CAF9]/70 dark:border-[#244785] bg-white dark:bg-[#0B1730] text-xs text-[#072B66] dark:text-slate-100 focus:outline-none focus:border-[#2196F3]"
              />
            </div>
          </div>

          {filteredTransactions.length === 0 ? (
            <div className="py-12 text-center space-y-2 rounded-2xl bg-[#F8FBFF] dark:bg-[#13264A] border border-dashed border-[#90CAF9] dark:border-[#244785]">
              <CreditCard className="w-8 h-8 text-[#90CAF9] mx-auto" />
              <p className="text-sm font-bold text-[#0D47A1] dark:text-[#90CAF9]">
                {t("finance.histEmptyTitle")}
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {isSalaryRecipient
                  ? t("finance.histEmptyTeacher")
                  : t("finance.histEmptyStudent")}
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto border border-[#90CAF9]/45 dark:border-[#1E3A6D] print:border-slate-200 rounded-2xl">
              <table className="w-full text-start text-xs">
                <thead className="bg-[#E3F2FD] dark:bg-[#13264A] print:bg-[#E3F2FD] text-[#072B66] dark:text-[#90CAF9] print:text-[#072B66] font-bold border-b border-[#90CAF9]/50 dark:border-[#1E3A6D]">
                  <tr>
                    <th className="p-3 text-start">{t("finance.colVoucherNo")}</th>
                    <th className="p-3 text-start">{t("finance.colDate")}</th>
                    <th className="p-3 text-start">{t("vouchers.particularsHeader")}</th>
                    <th className="p-3 text-start">{t("finance.repColMethodRef")}</th>
                    <th className="p-3 text-end">{t("finance.colAmount")}</th>
                    <th className="p-3 text-end print:hidden">{t("finance.histColReceipt")}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-[#1E3A6D]/70 print:divide-slate-200">
                  {filteredTransactions.map((tx) => (
                    <tr
                      key={tx._id}
                      className="hover:bg-[#F8FBFF] dark:hover:bg-[#13264A]/60 print:hover:bg-transparent transition"
                    >
                      <td className="p-3 font-mono font-bold text-[#0D47A1] dark:text-[#90CAF9] print:text-[#0D47A1]">
                        <span dir="ltr">{tx.voucherNo || "—"}</span>
                      </td>
                      <td className="p-3 text-slate-600 dark:text-slate-300 print:text-slate-700">
                        <span dir="ltr" className="block">
                          {tx.date || "—"}
                        </span>
                        {tx.salaryMonth && (
                          <span className="text-[10px] font-bold text-[#2196F3] dark:text-[#64B5F6]">
                            {t("finance.histMonthPrefix")} <span dir="ltr">{tx.salaryMonth}</span>
                          </span>
                        )}
                      </td>
                      <td className="p-3">
                        <span className="font-bold text-[#072B66] dark:text-white print:text-[#072B66] block">
                          {tx.categoryName}
                        </span>
                        {tx.note && (
                          <span className="text-[11px] text-slate-500 dark:text-slate-400 print:text-slate-600">
                            {tx.note}
                          </span>
                        )}
                      </td>
                      <td className="p-3 text-slate-600 dark:text-slate-300 print:text-slate-700">
                        <span className="font-semibold block">
                          {formatPaymentMethod(tx.paymentMethod)}
                        </span>
                        {(tx.transactionId || tx.reference) && (
                          <span
                            dir="ltr"
                            className="font-mono text-[10px] text-slate-400 print:text-slate-500 inline-flex items-center gap-0.5"
                          >
                            <Hash className="w-3 h-3" />
                            {tx.transactionId || tx.reference}
                          </span>
                        )}
                      </td>
                      <td className="p-3 text-end font-black text-sm text-[#0D47A1] dark:text-[#90CAF9] print:text-[#0D47A1]">
                        <span dir="ltr">{formatMoney(tx.amount, tx.currency)}</span>
                      </td>
                      <td className="p-3 text-end print:hidden">
                        <div className="inline-flex flex-wrap items-center justify-end gap-1.5">
                          {isTeacher && tx.type === "expense" && (
                            tx.teacherConfirmed ? (
                              <span className="inline-flex items-center gap-1 rounded-lg bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800/60 text-emerald-700 dark:text-emerald-300 px-2.5 py-1.5 text-[11px] font-bold">
                                <BadgeCheck className="w-3.5 h-3.5" />
                                <span>{t("payroll.confirmedReceived")}</span>
                              </span>
                            ) : (
                              <button
                                type="button"
                                disabled={confirmingTxId === tx._id}
                                onClick={() => handleConfirmSalaryReceipt(tx._id)}
                                className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white px-2.5 py-1.5 text-[11px] font-bold transition cursor-pointer disabled:opacity-60"
                              >
                                {confirmingTxId === tx._id ? (
                                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                                ) : (
                                  <CheckCircle2 className="w-3.5 h-3.5" />
                                )}
                                <span>{t("payroll.confirmReceivedBtn")}</span>
                              </button>
                            )
                          )}
                          <button
                            type="button"
                            onClick={() => setSelectedVoucher(tx)}
                            className="inline-flex items-center gap-1 rounded-lg bg-[#E3F2FD] dark:bg-[#162C54] hover:bg-[#0D47A1] dark:hover:bg-[#2196F3] text-[#0D47A1] dark:text-[#90CAF9] hover:text-white px-2.5 py-1.5 text-[11px] font-bold transition cursor-pointer"
                          >
                            <Printer className="w-3.5 h-3.5" />
                            <span>{t("finance.histReceiptBtn")}</span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Individual Voucher Print Modal */}
      {selectedVoucher && (
        <div
          className="fixed inset-0 z-50 bg-[#072B66]/70 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setSelectedVoucher(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white dark:bg-[#0F1F3D] rounded-3xl max-w-lg w-full p-6 shadow-2xl border border-[#90CAF9]/80 dark:border-[#1E3A6D] space-y-4 max-h-[92vh] overflow-y-auto"
          >
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-[#1E3A6D] pb-3">
              <span className="text-xs font-extrabold text-[#072B66] dark:text-white flex items-center gap-1.5">
                <Printer className="w-4 h-4 text-[#2196F3] dark:text-[#64B5F6]" />
                <span>{t("finance.histDigitalVoucherTitle")}</span>
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handlePrintVoucher}
                  className="btn-primary py-1.5 px-3 text-xs inline-flex items-center gap-1 cursor-pointer"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span>{t("vouchers.printBtn")}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedVoucher(null)}
                  className="text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 p-1 cursor-pointer"
                  aria-label={t("vouchers.closeBtn")}
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Crisp White Printable Voucher Paper */}
            <div
              ref={voucherPrintRef}
              dir={dir}
              className="p-5 rounded-2xl border-2 border-[#90CAF9]/70 space-y-4 bg-white text-slate-900 print:border-none print:rounded-none print:p-8 print:bg-white print:text-slate-900"
            >
              <div className="text-center border-b border-slate-200 pb-3 space-y-1">
                <h3 className="text-base font-black text-[#072B66]">
                  {instituteNamePrimary}
                </h3>
                <p className="text-[11px] text-slate-500 font-ubuntu-sans">
                  {instituteNameSecondary}
                </p>
                <span className="inline-block mt-1 px-3 py-0.5 rounded-full bg-[#E3F2FD] text-[#0D47A1] text-[11px] font-extrabold">
                  {isAdminStaff
                    ? t("finance.histVoucherBadgeAdmin")
                    : isTeacher
                    ? t("finance.histVoucherBadgeTeacher")
                    : t("finance.histVoucherBadgeStudent")}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2 text-xs">
                <div>
                  <span className="text-slate-500 block text-[10px]">
                    {t("vouchers.voucherNo")}
                  </span>
                  <span dir="ltr" className="font-mono font-bold text-[#0D47A1] inline-block">
                    {selectedVoucher.voucherNo}
                  </span>
                </div>
                <div className="text-end">
                  <span className="text-slate-500 block text-[10px]">
                    {t("vouchers.date")}
                  </span>
                  <span dir="ltr" className="font-bold text-[#072B66] inline-block">
                    {selectedVoucher.date}
                  </span>
                </div>
              </div>

              <div className="rounded-xl bg-[#F8FBFF] border border-[#90CAF9]/50 p-3.5 space-y-2 text-xs">
                <div className="flex justify-between gap-2">
                  <span className="text-slate-500">{t("vouchers.category")}:</span>
                  <span className="font-bold text-[#072B66]">{selectedVoucher.categoryName}</span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-slate-500">{t("vouchers.paymentMethod")}:</span>
                  <span className="font-bold text-[#072B66]">
                    {formatPaymentMethod(selectedVoucher.paymentMethod)}
                  </span>
                </div>
                {(selectedVoucher.transactionId || selectedVoucher.reference) && (
                  <div className="flex justify-between gap-2">
                    <span className="text-slate-500">{t("vouchers.transactionRef")}:</span>
                    <span dir="ltr" className="font-mono font-bold text-[#0D47A1]">
                      {selectedVoucher.transactionId || selectedVoucher.reference}
                    </span>
                  </div>
                )}
                {selectedVoucher.salaryMonth && (
                  <div className="flex justify-between gap-2">
                    <span className="text-slate-500">{t("vouchers.billingMonth")}:</span>
                    <span dir="ltr" className="font-bold text-[#072B66]">
                      {selectedVoucher.salaryMonth}
                    </span>
                  </div>
                )}
                <div className="flex justify-between gap-2 pt-2 border-t border-[#90CAF9]/40">
                  <span className="font-extrabold text-[#072B66]">{t("vouchers.totalAmount")}:</span>
                  <span dir="ltr" className="font-black text-base text-[#0D47A1]">
                    {formatMoney(selectedVoucher.amount, selectedVoucher.currency)}
                  </span>
                </div>
              </div>

              {selectedVoucher.note && (
                <p className="text-[11px] text-slate-600">
                  <strong>{t("vouchers.description")}:</strong> {selectedVoucher.note}
                </p>
              )}

              {/* Official Seal & Signature Block */}
              <div className="grid grid-cols-2 gap-6 pt-6 mt-2 border-t border-slate-200 text-center text-[10px]">
                <div className="space-y-1">
                  <div className="h-10 flex items-end justify-center">
                    <div className="w-16 h-16 rounded-full border-2 border-dashed border-[#0D47A1]/40 flex items-center justify-center text-[8px] font-black uppercase tracking-wider text-[#0D47A1]/60 leading-tight px-1">
                      {siteConfig.identity.name.shortEn}
                    </div>
                  </div>
                  <div className="border-t border-slate-400 pt-1 font-bold text-slate-600">
                    {t("payroll.officialSeal")}
                  </div>
                </div>
                <div className="space-y-1">
                  <div className="h-10 flex items-end justify-center">
                    <span className="font-heading italic text-sm text-[#072B66]">
                      {siteConfig.identity.leadership.chairman.nameEn}
                    </span>
                  </div>
                  <div className="border-t border-slate-400 pt-1 font-bold text-slate-600">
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
    </div>
  );
}
