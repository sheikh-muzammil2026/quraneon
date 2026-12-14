"use client";

import { useState, useRef, useMemo } from "react";
import { useReactToPrint } from "react-to-print";
import {
  Wallet,
  Clock,
  CheckCircle2,
  AlertCircle,
  Calendar,
  RefreshCw,
  Search,
  Printer,
  Pencil,
  DollarSign,
  Landmark,
  X,
  Loader2,
  ShieldCheck,
  FileCheck2,
} from "lucide-react";
import { toast } from "react-toastify";
import { resolveApiMessage } from "@/lib/toast-utils";
import { siteConfig } from "@/config/siteConfig";
import { buildApiUrl, buildClientAuthHeaders } from "@/lib/api-client";
import { useLanguage } from "@/context/LanguageContext";

const TEACHER_CATEGORIES = [
  { value: "Hifz", labelKey: "payroll.catHifz" },
  { value: "Quran & Tajweed", labelKey: "payroll.catTajweed" },
  { value: "Arabic Language", labelKey: "payroll.catArabic" },
  { value: "Fiqh & Aqeedah", labelKey: "payroll.catFiqh" },
  { value: "Islamic Studies", labelKey: "payroll.catIslamicStudies" },
  { value: "General", labelKey: "payroll.catGeneral" },
];

export default function AdminTeacherPayrollClient({ initialData }) {
  const { lang, t, dir, formatNumber } = useLanguage();
  const [month, setMonth] = useState(
    initialData?.month ||
      `${new Date().getFullYear()}-${String(new Date().getMonth() + 1).padStart(2, "0")}`
  );
  const [payrollData, setPayrollData] = useState(
    initialData || {
      month: "",
      summary: {
        totalTeachers: 0,
        totalHours: 0,
        totalPayable: 0,
        totalPaid: 0,
        totalDue: 0,
        confirmedCount: 0,
      },
      payroll: [],
    }
  );
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  // Edit Rate Modal
  const [rateTarget, setRateTarget] = useState(null);
  const [rateForm, setRateForm] = useState({
    teacherCategory: "General",
    hourlyRate: "",
    rateCurrency: "BDT",
  });
  const [savingRate, setSavingRate] = useState(false);

  // Pay Salary Modal
  const [payTarget, setPayTarget] = useState(null);
  const [payForm, setPayForm] = useState({
    amount: "",
    currency: "BDT",
    paymentMethod: "Bank Transfer",
    reference: "",
    note: "",
    bankName: "",
    branchName: "",
    accountHolderName: "",
    accountNumber: "",
    routingNumber: "",
    mfsProvider: "",
    mfsNumber: "",
    otherGateway: "",
  });
  const [paying, setPaying] = useState(false);

  // Printable Voucher Modal
  const [voucherTx, setVoucherTx] = useState(null);
  const voucherPrintRef = useRef(null);

  const handlePrintVoucher = useReactToPrint({
    contentRef: voucherPrintRef,
    documentTitle: `Salary-Voucher-${voucherTx?.voucherNo || "Payout"}`,
  });

  const formatMoney = (amount, currency = "BDT") => {
    const num = Number(amount || 0);
    const sym = String(currency || "BDT").toUpperCase() === "USD" ? "$" : "৳";
    return `${sym}${formatNumber(num)}`;
  };

  const fetchPayroll = async (targetMonth = month) => {
    setLoading(true);
    try {
      const res = await fetch(
        buildApiUrl(`/api/finance/teacher-payroll?month=${encodeURIComponent(targetMonth)}`),
        { headers: buildClientAuthHeaders(), cache: "no-store" }
      );
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.success) {
        setPayrollData({
          month: data.month || targetMonth,
          summary: data.summary || payrollData.summary,
          payroll: Array.isArray(data.payroll) ? data.payroll : [],
        });
      } else {
        toast.error(resolveApiMessage(data.message, t("payroll.errLoad"), t));
      }
    } catch {
      toast.error(t("toasts.networkError"));
    } finally {
      setLoading(false);
    }
  };

  const rows = useMemo(() => {
    const list = Array.isArray(payrollData.payroll) ? payrollData.payroll : [];
    const q = searchQuery.trim().toLowerCase();
    if (!q) return list;
    return list.filter(
      (r) =>
        (r.name || "").toLowerCase().includes(q) ||
        (r.teacherId || "").toLowerCase().includes(q) ||
        (r.email || "").toLowerCase().includes(q) ||
        (r.teacherCategory || "").toLowerCase().includes(q)
    );
  }, [payrollData.payroll, searchQuery]);

  const openRateModal = (row) => {
    setRateTarget(row);
    setRateForm({
      teacherCategory: row.teacherCategory || "General",
      hourlyRate: String(row.hourlyRate ?? ""),
      rateCurrency: row.rateCurrency || "BDT",
    });
  };

  const handleSaveRate = async (e) => {
    e.preventDefault();
    if (!rateTarget) return;
    setSavingRate(true);
    try {
      const res = await fetch(
        buildApiUrl(
          `/api/users/users/${encodeURIComponent(rateTarget.teacherUserId)}/compensation`
        ),
        {
          method: "PATCH",
          headers: buildClientAuthHeaders(),
          body: JSON.stringify({
            teacherCategory: rateForm.teacherCategory,
            hourlyRate: Number(rateForm.hourlyRate) || 0,
            rateCurrency: rateForm.rateCurrency,
          }),
        }
      );
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.success) {
        toast.success(t("payroll.rateUpdatedToast"));
        setRateTarget(null);
        fetchPayroll(month);
      } else {
        toast.error(resolveApiMessage(data.message, t("payroll.errSaveRate"), t));
      }
    } catch {
      toast.error(t("toasts.networkError"));
    } finally {
      setSavingRate(false);
    }
  };

  const openPayModal = (row) => {
    const bank = row.paymentDetails?.bank || {};
    const mfs = row.paymentDetails?.mfs || {};
    const mfsProvider = mfs.bkash
      ? "bKash"
      : mfs.nagad
      ? "Nagad"
      : mfs.rocket
      ? "Rocket"
      : "";
    const mfsNumber = mfs.bkash || mfs.nagad || mfs.rocket || "";
    const defaultAmount = row.dueAmount > 0 ? row.dueAmount : row.payableAmount;

    setPayTarget(row);
    setPayForm({
      amount: defaultAmount > 0 ? String(defaultAmount) : "",
      currency: row.rateCurrency || "BDT",
      paymentMethod: bank.accountNumber
        ? "Bank Transfer"
        : mfsNumber
        ? "Mobile Banking"
        : "Bank Transfer",
      reference: "",
      note: `${month} (${row.completedHours}h × ${row.hourlyRate})`,
      bankName: bank.bankName || "",
      branchName: bank.branchName || "",
      accountHolderName: bank.accountHolderName || row.name || "",
      accountNumber: bank.accountNumber || "",
      routingNumber: bank.routingNumber || "",
      mfsProvider,
      mfsNumber,
      otherGateway: row.paymentDetails?.otherGateway || "",
    });
  };

  const handlePaySalary = async (e) => {
    e.preventDefault();
    if (!payTarget) return;
    if (!Number(payForm.amount) || Number(payForm.amount) <= 0) {
      toast.error(t("finance.invalidAmount"));
      return;
    }

    setPaying(true);
    try {
      const res = await fetch(buildApiUrl("/api/finance/teacher-payroll/pay"), {
        method: "POST",
        headers: buildClientAuthHeaders(),
        body: JSON.stringify({
          teacherUserId: payTarget.teacherUserId,
          month,
          amount: Number(payForm.amount),
          currency: payForm.currency,
          hoursWorked: payTarget.completedHours,
          hourlyRate: payTarget.hourlyRate,
          paymentMethod: payForm.paymentMethod,
          reference: payForm.reference,
          note: payForm.note,
          payoutDetails: {
            bankName: payForm.bankName,
            branchName: payForm.branchName,
            accountHolderName: payForm.accountHolderName,
            accountNumber: payForm.accountNumber,
            routingNumber: payForm.routingNumber,
            mfsProvider: payForm.mfsProvider,
            mfsNumber: payForm.mfsNumber,
            otherGateway: payForm.otherGateway,
          },
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.success) {
        toast.success(resolveApiMessage(data.message, t("payroll.paidSuccessToast"), t));
        setPayTarget(null);
        if (data.transaction) setVoucherTx(data.transaction);
        fetchPayroll(month);
      } else {
        toast.error(resolveApiMessage(data.message, t("payroll.errPay"), t));
      }
    } catch {
      toast.error(t("toasts.networkError"));
    } finally {
      setPaying(false);
    }
  };

  const summary = payrollData.summary || {};

  return (
    <div className="space-y-6 pb-10">
      {/* Header */}
      <div className="card-white dark:bg-[#0F1F3D] dark:border-[#244785] flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="section-pill dark:bg-[#162C54] dark:border-[#244785] dark:text-[#90CAF9]">
            <Wallet className="w-3.5 h-3.5 text-[#2196F3]" />
            <span>{t("payroll.badge")}</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-[#0D47A1] dark:text-white">
            {t("payroll.title")}
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300">
            {t("payroll.subtitle")}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <div className="flex items-center gap-2 bg-[#F4F9FF] dark:bg-[#13264A] border border-[#90CAF9]/70 dark:border-[#244785] rounded-xl px-3 py-1.5">
            <Calendar className="w-4 h-4 text-[#2196F3]" />
            <input
              type="month"
              value={month}
              onChange={(e) => {
                setMonth(e.target.value);
                fetchPayroll(e.target.value);
              }}
              className="bg-transparent text-xs font-bold text-[#0D47A1] dark:text-white focus:outline-none cursor-pointer"
            />
          </div>

          <button
            type="button"
            onClick={() => fetchPayroll(month)}
            disabled={loading}
            className="btn-outline dark:border-[#244785] dark:text-[#90CAF9]"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
            <span>{t("common.refresh")}</span>
          </button>
        </div>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        <div className="card-white-sm dark:bg-[#0F1F3D] dark:border-[#244785]">
          <p className="text-[11px] font-bold text-slate-500 dark:text-slate-400">
            {t("payroll.kpiTotalHours")}
          </p>
          <p className="text-xl font-black text-[#0D47A1] dark:text-white mt-1">
            {formatNumber(summary.totalHours || 0)}h
          </p>
        </div>
        <div className="card-white-sm dark:bg-[#0F1F3D] dark:border-[#244785]">
          <p className="text-[11px] font-bold text-slate-500 dark:text-slate-400">
            {t("payroll.kpiPayable")}
          </p>
          <p className="text-xl font-black text-[#0D47A1] dark:text-[#90CAF9] mt-1">
            {formatMoney(summary.totalPayable || 0, "BDT")}
          </p>
        </div>
        <div className="card-white-sm dark:bg-[#0F1F3D] dark:border-[#244785]">
          <p className="text-[11px] font-bold text-slate-500 dark:text-slate-400">
            {t("payroll.kpiPaid")}
          </p>
          <p className="text-xl font-black text-emerald-700 dark:text-emerald-400 mt-1">
            {formatMoney(summary.totalPaid || 0, "BDT")}
          </p>
        </div>
        <div className="card-white-sm dark:bg-[#0F1F3D] dark:border-[#244785]">
          <p className="text-[11px] font-bold text-slate-500 dark:text-slate-400">
            {t("payroll.kpiDue")}
          </p>
          <p className="text-xl font-black text-rose-700 dark:text-rose-400 mt-1">
            {formatMoney(summary.totalDue || 0, "BDT")}
          </p>
        </div>
        <div className="card-white-sm dark:bg-[#0F1F3D] dark:border-[#244785] col-span-2 lg:col-span-1">
          <p className="text-[11px] font-bold text-slate-500 dark:text-slate-400">
            {t("payroll.kpiConfirmed")}
          </p>
          <p className="text-xl font-black text-emerald-700 dark:text-emerald-400 mt-1">
            {formatNumber(summary.confirmedCount || 0)} /{" "}
            {formatNumber(summary.totalTeachers || 0)}
          </p>
        </div>
      </div>

      {/* Search */}
      <div className="card-white-sm dark:bg-[#0F1F3D] dark:border-[#244785] flex items-center justify-between gap-3">
        <div className="relative w-full sm:w-80">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={t("payroll.searchPlaceholder")}
            className="form-input ps-9 dark:bg-[#13264A] dark:border-[#244785] dark:text-slate-100"
          />
          <Search className="w-4 h-4 text-[#2196F3] absolute start-3 top-1/2 -translate-y-1/2" />
        </div>
      </div>

      {/* Payroll Table */}
      <div className="table-wrapper dark:bg-[#0F1F3D] dark:border-[#244785] overflow-x-auto">
        <table className="table-element">
          <thead className="table-head dark:bg-[#13264A] dark:border-[#244785]">
            <tr>
              <th className="table-th dark:text-[#90CAF9]">{t("payroll.colTeacher")}</th>
              <th className="table-th dark:text-[#90CAF9]">{t("payroll.colCategoryRate")}</th>
              <th className="table-th dark:text-[#90CAF9]">{t("payroll.colHours")}</th>
              <th className="table-th dark:text-[#90CAF9]">{t("payroll.colPayable")}</th>
              <th className="table-th dark:text-[#90CAF9]">{t("payroll.colPaidDue")}</th>
              <th className="table-th dark:text-[#90CAF9]">{t("payroll.colConfirmation")}</th>
              <th className="table-th text-end dark:text-[#90CAF9]">{t("common.actions")}</th>
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 ? (
              <tr>
                <td colSpan={7} className="table-td text-center py-10 text-slate-500">
                  {t("common.noData")}
                </td>
              </tr>
            ) : (
              rows.map((row) => (
                <tr
                  key={row.teacherUserId}
                  className="hover:bg-[#F4F9FF]/60 dark:hover:bg-[#13264A]/60"
                >
                  <td className="table-td">
                    <p className="font-extrabold text-[#0D47A1] dark:text-white">{row.name}</p>
                    <p className="text-[10px] text-slate-500 dark:text-slate-400" dir="ltr">
                      {row.teacherId ? `#${row.teacherId} • ` : ""}
                      {row.email}
                    </p>
                  </td>
                  <td className="table-td">
                    <div className="flex items-center gap-2">
                      <div>
                        <span className="inline-block px-2 py-0.5 rounded-full bg-[#E3F2FD] dark:bg-[#162C54] text-[#0D47A1] dark:text-[#90CAF9] text-[10px] font-bold">
                          {row.teacherCategory}
                        </span>
                        <p className="text-xs font-extrabold text-[#0D47A1] dark:text-white mt-0.5">
                          {formatMoney(row.hourlyRate, row.rateCurrency)} / hr
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => openRateModal(row)}
                        className="p-1.5 rounded-lg border border-[#90CAF9]/70 dark:border-[#244785] text-[#0D47A1] dark:text-[#90CAF9] hover:bg-[#E3F2FD] cursor-pointer"
                        title={t("payroll.editRateBtn")}
                      >
                        <Pencil className="w-3 h-3" />
                      </button>
                    </div>
                  </td>
                  <td className="table-td font-bold text-[#0D47A1] dark:text-white">
                    <span className="inline-flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5 text-[#2196F3]" />
                      <span>{formatNumber(row.completedHours)}h</span>
                    </span>
                  </td>
                  <td className="table-td font-black text-[#0D47A1] dark:text-white">
                    {formatMoney(row.payableAmount, row.rateCurrency)}
                  </td>
                  <td className="table-td">
                    <p className="text-xs font-bold text-emerald-700 dark:text-emerald-400">
                      {t("common.paid")}: {formatMoney(row.paidAmount, row.rateCurrency)}
                    </p>
                    <p className="text-[11px] font-bold text-rose-600 dark:text-rose-400">
                      {t("common.unpaid")}: {formatMoney(row.dueAmount, row.rateCurrency)}
                    </p>
                  </td>
                  <td className="table-td">
                    {row.teacherConfirmed ? (
                      <span className="badge-active">
                        <CheckCircle2 className="w-3 h-3" />
                        <span>{t("payroll.confirmedBadge")}</span>
                      </span>
                    ) : row.paidAmount > 0 ? (
                      <span className="badge-pending">
                        <AlertCircle className="w-3 h-3" />
                        <span>{t("payroll.awaitingConfirmBadge")}</span>
                      </span>
                    ) : (
                      <span className="text-[11px] text-slate-400">—</span>
                    )}
                  </td>
                  <td className="table-td text-end">
                    <div className="flex items-center justify-end gap-1.5">
                      <button
                        type="button"
                        onClick={() => openPayModal(row)}
                        className="btn-primary py-1.5 px-3 text-[11px]"
                      >
                        <DollarSign className="w-3.5 h-3.5" />
                        <span>{t("payroll.markPaidBtn")}</span>
                      </button>
                      {row.payouts?.[0] && (
                        <button
                          type="button"
                          onClick={() => setVoucherTx(row.payouts[0])}
                          className="btn-outline py-1.5 px-2.5 text-[11px] dark:border-[#244785] dark:text-[#90CAF9]"
                          title={t("common.print")}
                        >
                          <Printer className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Edit Rate Modal */}
      {rateTarget && (
        <div className="modal-backdrop" role="dialog" aria-modal="true">
          <div className="modal-dialog dark:bg-[#0F1F3D] dark:border-[#244785]">
            <div className="modal-header dark:border-[#1E3A6D]">
              <h3 className="text-sm font-extrabold text-[#0D47A1] dark:text-white">
                {t("payroll.editRateTitle")} — {rateTarget.name}
              </h3>
              <button
                type="button"
                onClick={() => !savingRate && setRateTarget(null)}
                className="p-1 text-slate-400 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleSaveRate} className="modal-body space-y-4">
              <div>
                <label className="form-label dark:text-[#90CAF9]">
                  {t("payroll.teacherCategoryLabel")}
                </label>
                <select
                  value={rateForm.teacherCategory}
                  onChange={(e) =>
                    setRateForm((p) => ({ ...p, teacherCategory: e.target.value }))
                  }
                  className="form-select dark:bg-[#13264A] dark:border-[#244785] dark:text-white"
                >
                  {TEACHER_CATEGORIES.map((cat) => (
                    <option key={cat.value} value={cat.value}>
                      {t(cat.labelKey)}
                    </option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="form-label dark:text-[#90CAF9]">
                    {t("payroll.hourlyRateLabel")}
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="any"
                    required
                    value={rateForm.hourlyRate}
                    onChange={(e) =>
                      setRateForm((p) => ({ ...p, hourlyRate: e.target.value }))
                    }
                    className="form-input dark:bg-[#13264A] dark:border-[#244785] dark:text-white"
                  />
                </div>
                <div>
                  <label className="form-label dark:text-[#90CAF9]">
                    {t("common.currency")}
                  </label>
                  <select
                    value={rateForm.rateCurrency}
                    onChange={(e) =>
                      setRateForm((p) => ({ ...p, rateCurrency: e.target.value }))
                    }
                    className="form-select dark:bg-[#13264A] dark:border-[#244785] dark:text-white"
                  >
                    <option value="BDT">{t("finance.currencyBDT")}</option>
                    <option value="USD">{t("finance.currencyUSD")}</option>
                  </select>
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setRateTarget(null)}
                  className="btn-outline"
                >
                  {t("common.cancel")}
                </button>
                <button type="submit" disabled={savingRate} className="btn-primary">
                  {savingRate && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  <span>{t("common.save")}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Pay Teacher Salary Modal (Auto-Populated Payment Details + Editable Override) */}
      {payTarget && (
        <div className="modal-backdrop" role="dialog" aria-modal="true">
          <div className="bg-white dark:bg-[#0F1F3D] border border-[#90CAF9]/70 dark:border-[#244785] rounded-2xl shadow-2xl w-full max-w-xl max-h-[90vh] flex flex-col overflow-hidden">
            <div className="modal-header dark:border-[#1E3A6D]">
              <h3 className="text-sm font-extrabold text-[#0D47A1] dark:text-white">
                {t("payroll.payModalTitle")} — {payTarget.name}
              </h3>
              <button
                type="button"
                onClick={() => !paying && setPayTarget(null)}
                className="p-1 text-slate-400 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handlePaySalary} className="overflow-y-auto p-5 space-y-4">
              <div className="rounded-xl bg-[#F4F9FF] dark:bg-[#13264A] border border-[#90CAF9]/60 dark:border-[#244785] p-3 text-xs flex flex-wrap items-center justify-between gap-2">
                <span className="font-bold text-[#0D47A1] dark:text-[#90CAF9]">
                  {formatNumber(payTarget.completedHours)}h ×{" "}
                  {formatMoney(payTarget.hourlyRate, payTarget.rateCurrency)}
                </span>
                <span className="font-black text-[#0D47A1] dark:text-white">
                  {t("payroll.kpiPayable")}:{" "}
                  {formatMoney(payTarget.payableAmount, payTarget.rateCurrency)}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="form-label dark:text-[#90CAF9]">{t("common.amount")} *</label>
                  <input
                    type="number"
                    min="1"
                    step="any"
                    required
                    value={payForm.amount}
                    onChange={(e) => setPayForm((p) => ({ ...p, amount: e.target.value }))}
                    className="form-input dark:bg-[#13264A] dark:border-[#244785] dark:text-white"
                  />
                </div>
                <div>
                  <label className="form-label dark:text-[#90CAF9]">{t("common.currency")}</label>
                  <select
                    value={payForm.currency}
                    onChange={(e) => setPayForm((p) => ({ ...p, currency: e.target.value }))}
                    className="form-select dark:bg-[#13264A] dark:border-[#244785] dark:text-white"
                  >
                    <option value="BDT">{t("finance.currencyBDT")}</option>
                    <option value="USD">{t("finance.currencyUSD")}</option>
                  </select>
                </div>
                <div>
                  <label className="form-label dark:text-[#90CAF9]">
                    {t("payroll.paymentMethodLabel")}
                  </label>
                  <select
                    value={payForm.paymentMethod}
                    onChange={(e) =>
                      setPayForm((p) => ({ ...p, paymentMethod: e.target.value }))
                    }
                    className="form-select dark:bg-[#13264A] dark:border-[#244785] dark:text-white"
                  >
                    <option value="Bank Transfer">{t("finance.paymentMethodBank")}</option>
                    <option value="Mobile Banking">{t("finance.paymentMethodMobile")}</option>
                    <option value="Cash">{t("finance.paymentMethodCash")}</option>
                    <option value="Card">{t("finance.paymentMethodCard")}</option>
                  </select>
                </div>
              </div>

              {/* Auto-Loaded Bank / MFS Details (Editable Override) */}
              <div className="rounded-xl border border-[#90CAF9]/60 dark:border-[#244785] p-3.5 space-y-3 bg-[#F8FBFF] dark:bg-[#13264A]/60">
                <p className="text-xs font-extrabold text-[#0D47A1] dark:text-[#90CAF9] flex items-center gap-1.5">
                  <Landmark className="w-3.5 h-3.5 text-[#2196F3]" />
                  <span>{t("payroll.autoLoadedPaymentHeading")}</span>
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input
                    type="text"
                    value={payForm.bankName}
                    onChange={(e) => setPayForm((p) => ({ ...p, bankName: e.target.value }))}
                    placeholder={t("payroll.bankNamePh")}
                    className="form-input dark:bg-[#0F1F3D] dark:border-[#244785] dark:text-white"
                  />
                  <input
                    type="text"
                    value={payForm.accountNumber}
                    onChange={(e) =>
                      setPayForm((p) => ({ ...p, accountNumber: e.target.value }))
                    }
                    placeholder={t("payroll.accountNumberPh")}
                    className="form-input dark:bg-[#0F1F3D] dark:border-[#244785] dark:text-white"
                  />
                  <input
                    type="text"
                    value={payForm.mfsProvider}
                    onChange={(e) => setPayForm((p) => ({ ...p, mfsProvider: e.target.value }))}
                    placeholder={t("payroll.mfsProviderPh")}
                    className="form-input dark:bg-[#0F1F3D] dark:border-[#244785] dark:text-white"
                  />
                  <input
                    type="text"
                    value={payForm.mfsNumber}
                    onChange={(e) => setPayForm((p) => ({ ...p, mfsNumber: e.target.value }))}
                    placeholder={t("payroll.mfsNumberPh")}
                    className="form-input dark:bg-[#0F1F3D] dark:border-[#244785] dark:text-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="form-label dark:text-[#90CAF9]">
                    {t("payroll.referenceLabel")}
                  </label>
                  <input
                    type="text"
                    value={payForm.reference}
                    onChange={(e) => setPayForm((p) => ({ ...p, reference: e.target.value }))}
                    placeholder={t("placeholders.transactionId")}
                    className="form-input dark:bg-[#13264A] dark:border-[#244785] dark:text-white"
                  />
                </div>
                <div>
                  <label className="form-label dark:text-[#90CAF9]">{t("common.note")}</label>
                  <input
                    type="text"
                    value={payForm.note}
                    onChange={(e) => setPayForm((p) => ({ ...p, note: e.target.value }))}
                    className="form-input dark:bg-[#13264A] dark:border-[#244785] dark:text-white"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-slate-200 dark:border-[#1E3A6D]">
                <button
                  type="button"
                  onClick={() => setPayTarget(null)}
                  className="btn-outline"
                >
                  {t("common.cancel")}
                </button>
                <button type="submit" disabled={paying} className="btn-primary">
                  {paying ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <FileCheck2 className="w-3.5 h-3.5" />
                  )}
                  <span>{t("payroll.confirmPayBtn")}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Printable Official Payment Voucher with Seal & Signature */}
      {voucherTx && (
        <div className="modal-backdrop" role="dialog" aria-modal="true">
          <div className="bg-white dark:bg-[#0F1F3D] border border-[#90CAF9]/80 dark:border-[#244785] rounded-2xl shadow-2xl w-full max-w-2xl max-h-[92vh] flex flex-col overflow-hidden">
            <div className="modal-header dark:border-[#1E3A6D] print:hidden">
              <h3 className="text-sm font-extrabold text-[#0D47A1] dark:text-white">
                {t("payroll.voucherModalTitle")} ({voucherTx.voucherNo})
              </h3>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handlePrintVoucher}
                  className="btn-primary py-1.5 px-3 text-xs"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span>{t("common.printPdf")}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setVoucherTx(null)}
                  className="p-1 text-slate-400 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="overflow-y-auto p-5 bg-slate-50 dark:bg-[#081226]">
              <div
                ref={voucherPrintRef}
                dir={dir}
                className="bg-white text-slate-800 border-2 border-[#0D47A1] rounded-2xl p-6 space-y-5"
              >
                <div className="flex items-start justify-between border-b-2 border-[#0D47A1] pb-4">
                  <div>
                    <h2 className="text-xl font-black text-[#0D47A1]">
                      {lang === "bn"
                        ? siteConfig.identity.name.bn
                        : lang === "ar"
                        ? siteConfig.identity.name.ar
                        : siteConfig.identity.name.en}
                    </h2>
                    <p className="text-[11px] font-bold text-[#2196F3] uppercase tracking-wider">
                      {siteConfig.identity.instituteSubtitle.en}
                    </p>
                  </div>
                  <div className="text-end">
                    <span className="inline-block px-3 py-1 rounded-full bg-[#E3F2FD] text-[#0D47A1] text-xs font-extrabold">
                      {t("payroll.officialPaymentVoucher")}
                    </span>
                    <p className="text-xs font-mono font-bold text-slate-700 mt-1" dir="ltr">
                      {voucherTx.voucherNo}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3 text-xs">
                  <div className="p-3 rounded-xl bg-[#F4F9FF] border border-[#90CAF9]/50">
                    <span className="text-[10px] font-bold text-slate-500 block">
                      {t("payroll.paidToLabel")}
                    </span>
                    <span className="font-extrabold text-[#0D47A1]">{voucherTx.paidTo}</span>
                    {voucherTx.teacherId && (
                      <span className="block font-mono text-[11px] text-slate-600">
                        ID: {voucherTx.teacherId}
                      </span>
                    )}
                  </div>
                  <div className="p-3 rounded-xl bg-[#F4F9FF] border border-[#90CAF9]/50">
                    <span className="text-[10px] font-bold text-slate-500 block">
                      {t("common.date")} / {t("common.month")}
                    </span>
                    <span className="font-extrabold text-[#0D47A1]">
                      {voucherTx.date} ({voucherTx.salaryMonth || month})
                    </span>
                    <span className="block text-[11px] text-slate-600">
                      {voucherTx.paymentMethod}
                    </span>
                  </div>
                </div>

                {voucherTx.payoutDetails && (
                  <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-xs space-y-1">
                    <p className="font-extrabold text-[#0D47A1]">
                      {t("payroll.payoutAccountHeading")}
                    </p>
                    {voucherTx.payoutDetails.bankName && (
                      <p>
                        {voucherTx.payoutDetails.bankName} — {voucherTx.payoutDetails.accountNumber}
                      </p>
                    )}
                    {voucherTx.payoutDetails.mfsNumber && (
                      <p>
                        {voucherTx.payoutDetails.mfsProvider || "MFS"}:{" "}
                        {voucherTx.payoutDetails.mfsNumber}
                      </p>
                    )}
                  </div>
                )}

                <div className="flex items-center justify-between p-4 rounded-xl bg-[#0D47A1] text-white">
                  <span className="text-xs font-bold">{t("payroll.totalDisbursed")}</span>
                  <span className="text-2xl font-black" dir="ltr">
                    {formatMoney(voucherTx.amount, voucherTx.currency)}
                  </span>
                </div>

                {voucherTx.note && (
                  <p className="text-xs text-slate-600">
                    <strong>{t("common.note")}:</strong> {voucherTx.note}
                  </p>
                )}

                {/* Official Seal & Signature Block */}
                <div className="pt-8 grid grid-cols-3 gap-4 items-end text-center text-[11px]">
                  <div className="space-y-1">
                    <div className="border-t border-slate-400 pt-1 font-bold text-slate-700">
                      {t("payroll.recipientSignature")}
                    </div>
                  </div>
                  <div className="flex flex-col items-center">
                    <div className="w-20 h-20 rounded-full border-2 border-dashed border-[#0D47A1] flex flex-col items-center justify-center text-[#0D47A1] bg-[#E3F2FD]/40">
                      <ShieldCheck className="w-5 h-5" />
                      <span className="text-[8px] font-black uppercase mt-0.5">
                        {siteConfig.identity.name.shortEn}
                      </span>
                      <span className="text-[7px] font-bold uppercase">OFFICIAL SEAL</span>
                    </div>
                  </div>
                  <div className="space-y-1">
                    <p className="font-bold text-[#0D47A1] italic text-xs">
                      {siteConfig.identity.leadership.chairman.nameEn}
                    </p>
                    <div className="border-t border-slate-400 pt-1 font-bold text-slate-700">
                      {t("payroll.authorizedSignature")}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
