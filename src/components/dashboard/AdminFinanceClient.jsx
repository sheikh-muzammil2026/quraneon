"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { useReactToPrint } from "react-to-print";
import {
  DollarSign,
  TrendingUp,
  TrendingDown,
  Search,
  Printer,
  Trash2,
  Calendar,
  CreditCard,
  FileText,
  Tag,
  RefreshCw,
  X,
  Building,
  CheckCircle,
  UserCheck,
  BarChart3,
  Loader2,
  ShieldAlert,
  Mail,
  Lock,
} from "lucide-react";
import { toast } from "react-toastify";
import { siteConfig } from "@/config/siteConfig";
import { getCurrentUser } from "@/lib/store";
import { buildApiUrl, buildClientAuthHeaders } from "@/lib/api-client";
import { useLanguage } from "@/context/LanguageContext";

export default function AdminFinanceClient({
  sessionUser = null,
  initialTransactions = [],
  initialCategories = [],
  initialMetrics = { totalIncome: 0, totalExpense: 0, netBalance: 0 },
}) {
  const { lang, t, dir, formatNumber } = useLanguage();

  const [transactions, setTransactions] = useState(initialTransactions);
  const [categories] = useState(initialCategories);
  const [metrics, setMetrics] = useState(initialMetrics);
  const [loading, setLoading] = useState(false);
  const didMountFiltersRef = useRef(false);

  // Filters
  const [searchTerm, setSearchTerm] = useState("");
  const [typeFilter, setTypeFilter] = useState("all");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [monthFilter, setMonthFilter] = useState("");

  // Modals
  const [entryModalOpen, setEntryModalOpen] = useState(false);
  const [entryType, setEntryType] = useState("income"); // "income" or "expense"
  const [submittingEntry, setSubmittingEntry] = useState(false);
  const [viewingVoucher, setViewingVoucher] = useState(null);
  const [deleteTargetTx, setDeleteTargetTx] = useState(null);
  const [deleteConfirmEmail, setDeleteConfirmEmail] = useState("");
  const [deletingTx, setDeletingTx] = useState(false);

  const activeUserEmail = String(
    sessionUser?.email ||
      (typeof window !== "undefined" ? getCurrentUser()?.email : "") ||
      ""
  ).trim();

  const isDeleteEmailMatched = Boolean(
    activeUserEmail &&
      deleteConfirmEmail.trim().toLowerCase() === activeUserEmail.toLowerCase()
  );

  // Form State
  const [formData, setFormData] = useState({
    categoryId: "",
    categoryName: "",
    amount: "",
    currency: "BDT",
    date: new Date().toISOString().split("T")[0],
    paymentMethod: "Bank Transfer",
    reference: "",
    note: "",
    paidTo: "",
    receivedFrom: "",
    recipientUserId: "",
    recipientRole: "",
    recipientEmail: "",
    teacherId: "",
    recipientDepartment: "",
    recipientDesignation: "",
    salaryMonth: new Date().toISOString().slice(0, 7),
  });

  // Teacher Auto-Lookup state for Expense Voucher
  const [teacherLookupQuery, setTeacherLookupQuery] = useState("");
  const [teacherLookupResults, setTeacherLookupResults] = useState([]);
  const [lookingUpTeacher, setLookingUpTeacher] = useState(false);
  const [selectedTeacher, setSelectedTeacher] = useState(null);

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

  const voucherHeaderPrimary =
    lang === "ar"
      ? siteConfig.documents.voucherHeaderAr
      : lang === "bn"
      ? siteConfig.documents.voucherHeaderBn
      : siteConfig.documents.voucherHeaderEn;

  const voucherHeaderSecondary =
    lang === "en"
      ? siteConfig.documents.voucherHeaderAr
      : siteConfig.documents.voucherHeaderEn;

  const voucherSubtitle =
    lang === "ar"
      ? siteConfig.documents.voucherSubtitleAr
      : lang === "bn"
      ? siteConfig.documents.voucherSubtitleBn
      : siteConfig.documents.voucherSubtitleEn;

  const handleLookupTeacher = async (queryOverride) => {
    const q = typeof queryOverride === "string" ? queryOverride : teacherLookupQuery;
    setLookingUpTeacher(true);
    try {
      const res = await fetch(
        buildApiUrl(`/api/finance/lookup-teacher?q=${encodeURIComponent(q.trim())}`),
        { headers: buildClientAuthHeaders() }
      );
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.success) {
        const list = Array.isArray(data.teachers) ? data.teachers : [];
        setTeacherLookupResults(list);
        if (list.length === 1 && q.trim()) {
          handleSelectTeacher(list[0]);
        } else if (list.length === 0) {
          toast.info(t("finance.teacherNotFound"));
        }
      } else {
        toast.error(data.message || t("finance.teacherLookupFailed"));
      }
    } catch {
      toast.error(t("finance.serverError"));
    } finally {
      setLookingUpTeacher(false);
    }
  };

  const handleSelectTeacher = (teacher) => {
    if (!teacher) return;
    setSelectedTeacher(teacher);
    setTeacherLookupResults([]);
    setTeacherLookupQuery(teacher.teacherId || teacher.email || teacher.name || "");
    setFormData((prev) => ({
      ...prev,
      paidTo: teacher.name || prev.paidTo,
      recipientUserId: teacher._id || teacher.id || "",
      recipientRole: "teacher",
      recipientEmail: teacher.email || "",
      teacherId: teacher.teacherId || "",
      recipientDepartment: teacher.department || "",
      recipientDesignation: teacher.designation || "",
    }));
    toast.success(
      t("finance.teacherLinked", {
        name: teacher.name || "",
        id: teacher.teacherId || teacher.email || "",
      })
    );
  };

  const handleClearSelectedTeacher = () => {
    setSelectedTeacher(null);
    setTeacherLookupQuery("");
    setTeacherLookupResults([]);
    setFormData((prev) => ({
      ...prev,
      recipientUserId: "",
      recipientRole: "",
      recipientEmail: "",
      teacherId: "",
      recipientDepartment: "",
      recipientDesignation: "",
    }));
  };

  // Fetch Transactions & Metrics (user-triggered filters & mutations)
  const fetchTransactions = async (overrides = {}) => {
    const nextType = overrides.typeFilter ?? typeFilter;
    const nextCat = overrides.categoryFilter ?? categoryFilter;
    const nextMonth = overrides.monthFilter ?? monthFilter;
    const nextSearch = overrides.searchTerm ?? searchTerm;

    setLoading(true);
    try {
      let url = "/api/finance/transactions?";
      if (nextType !== "all") url += `type=${nextType}&`;
      if (nextCat !== "all") url += `categoryId=${nextCat}&`;
      if (nextMonth) url += `month=${nextMonth}&`;
      if (nextSearch.trim()) url += `search=${encodeURIComponent(nextSearch.trim())}&`;

      const res = await fetch(buildApiUrl(url), { headers: buildClientAuthHeaders() });
      const data = await res.json().catch(() => ({}));
      if (data.success) {
        setTransactions(Array.isArray(data.transactions) ? data.transactions : []);
        setMetrics(data.metrics || { totalIncome: 0, totalExpense: 0, netBalance: 0 });
      }
    } catch (err) {
      console.error("Failed to load transactions:", err);
      toast.error(t("finance.loadLedgerFailed"));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!didMountFiltersRef.current) {
      didMountFiltersRef.current = true;
      return;
    }
    fetchTransactions();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [typeFilter, categoryFilter, monthFilter]);

  // Open Entry Modal
  const openEntryModal = (type) => {
    setEntryType(type);
    const availableCats = categories.filter((c) => c.type === type && c.isActive !== false);
    const defaultCat = availableCats[0] || {};
    setSelectedTeacher(null);
    setTeacherLookupQuery("");
    setTeacherLookupResults([]);

    setFormData({
      categoryId: defaultCat._id || "",
      categoryName: defaultCat.name || "",
      amount: "",
      currency: "BDT",
      date: new Date().toISOString().split("T")[0],
      paymentMethod: "Bank Transfer",
      reference: "",
      note: "",
      paidTo: "",
      receivedFrom: "",
      recipientUserId: "",
      recipientRole: "",
      recipientEmail: "",
      teacherId: "",
      recipientDepartment: "",
      recipientDesignation: "",
      salaryMonth: new Date().toISOString().slice(0, 7),
    });
    setEntryModalOpen(true);
  };

  // Submit Entry
  const handleSaveTransaction = async (e) => {
    e.preventDefault();
    if (!formData.amount || Number(formData.amount) <= 0) {
      toast.error(t("finance.invalidAmount"));
      return;
    }
    if (!formData.categoryName) {
      toast.error(t("finance.selectCategoryRequired"));
      return;
    }

    setSubmittingEntry(true);
    try {
      const payload = {
        ...formData,
        type: entryType,
        amount: Number(formData.amount),
      };

      const res = await fetch(buildApiUrl("/api/finance/transactions"), {
        method: "POST",
        headers: buildClientAuthHeaders(),
        body: JSON.stringify(payload),
      });
      const data = await res.json().catch(() => ({}));

      if (res.ok && data.success) {
        toast.success(data.message || t("finance.saveSuccess"));
        setEntryModalOpen(false);
        fetchTransactions();
      } else {
        toast.error(data.message || t("finance.saveFailed"));
      }
    } catch (err) {
      console.error("Save transaction error:", err);
      toast.error(t("finance.serverError"));
    } finally {
      setSubmittingEntry(false);
    }
  };

  // Open Email-Gated Voucher Delete Modal
  const openDeleteModal = (tx) => {
    setDeleteTargetTx(tx);
    setDeleteConfirmEmail("");
  };

  const closeDeleteModal = () => {
    if (deletingTx) return;
    setDeleteTargetTx(null);
    setDeleteConfirmEmail("");
  };

  // Delete Transaction (only after exact Email verification)
  const handleConfirmDeleteTransaction = async (e) => {
    e.preventDefault();
    if (!deleteTargetTx?._id || !isDeleteEmailMatched) return;

    setDeletingTx(true);
    try {
      const res = await fetch(
        buildApiUrl(`/api/finance/transactions/${deleteTargetTx._id}`),
        {
          method: "DELETE",
          headers: buildClientAuthHeaders(),
        }
      );
      const data = await res.json().catch(() => ({}));

      if (res.ok && data.success) {
        toast.success(t("finance.deleteSuccess"));
        setDeleteTargetTx(null);
        setDeleteConfirmEmail("");
        fetchTransactions();
      } else {
        toast.error(data.message || t("finance.deleteFailed"));
      }
    } catch (err) {
      console.error("Delete transaction error:", err);
      toast.error(t("finance.serverError"));
    } finally {
      setDeletingTx(false);
    }
  };

  // Print A4 Voucher cleanly using react-to-print
  const handlePrint = useReactToPrint({
    contentRef: voucherPrintRef,
    documentTitle: `Voucher-${viewingVoucher?.voucherNo || "Receipt"}`,
  });

  return (
    <div className="space-y-6 font-bornomala pb-10">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white dark:bg-[#0F1F3D] p-5 rounded-2xl border border-[#90CAF9]/60 dark:border-[#1E3A6D] shadow-2xs">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold text-slate-400 dark:text-slate-400 mb-1">
            <Link href="/dashboard/admin" className="text-[#2196F3] dark:text-[#64B5F6] hover:underline">
              {t("finance.breadcrumbDashboard")}
            </Link>
            <span>/</span>
            <span className="text-[#0D47A1] dark:text-[#90CAF9]">{t("finance.breadcrumbFinance")}</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-black text-[#0D47A1] dark:text-white flex items-center gap-2">
            <DollarSign className="w-6 h-6 text-[#2196F3] dark:text-[#64B5F6]" />
            <span>{t("finance.hubTitle")}</span>
          </h1>
          <p className="text-xs text-slate-600 dark:text-slate-300 mt-1">
            {t("finance.hubSubtitle")}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link
            href="/dashboard/admin/finance/reports"
            className="btn-outline py-2 px-3 text-xs flex items-center gap-1.5 shadow-2xs"
          >
            <BarChart3 className="w-3.5 h-3.5 text-[#2196F3] dark:text-[#64B5F6]" />
            <span>{t("finance.monthlyReport")}</span>
          </Link>

          <Link
            href="/dashboard/admin/finance/category-management"
            className="btn-outline py-2 px-3 text-xs flex items-center gap-1.5 shadow-2xs"
          >
            <Tag className="w-3.5 h-3.5 text-[#2196F3] dark:text-[#64B5F6]" />
            <span>{t("finance.categoryManagement")}</span>
          </Link>

          <button
            type="button"
            onClick={() => openEntryModal("income")}
            className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-2 px-3.5 rounded-xl text-xs flex items-center gap-1.5 shadow-2xs transition cursor-pointer"
          >
            <TrendingUp className="w-3.5 h-3.5" />
            <span>{t("finance.newIncome")}</span>
          </button>

          <button
            type="button"
            onClick={() => openEntryModal("expense")}
            className="bg-rose-600 hover:bg-rose-700 text-white font-bold py-2 px-3.5 rounded-xl text-xs flex items-center gap-1.5 shadow-2xs transition cursor-pointer"
          >
            <TrendingDown className="w-3.5 h-3.5" />
            <span>{t("finance.newExpense")}</span>
          </button>
        </div>
      </div>

      {/* Metric Summary KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white dark:bg-[#0F1F3D] p-5 rounded-2xl border border-emerald-200 dark:border-emerald-800/60 shadow-2xs flex items-center justify-between">
          <div>
            <span className="text-xs font-bold text-slate-500 dark:text-slate-300 flex items-center gap-1">
              <TrendingUp className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              <span>{t("finance.totalIncome")}</span>
            </span>
            <h3 dir="ltr" className="text-2xl font-black text-emerald-700 dark:text-emerald-400 mt-1.5 inline-block">
              {formatMoney(metrics.totalIncome, "BDT")}
            </h3>
            <p className="text-[10px] text-slate-400 dark:text-slate-400 mt-0.5">
              {t("finance.totalIncomeHint")}
            </p>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
            <DollarSign className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white dark:bg-[#0F1F3D] p-5 rounded-2xl border border-rose-200 dark:border-rose-800/60 shadow-2xs flex items-center justify-between">
          <div>
            <span className="text-xs font-bold text-slate-500 dark:text-slate-300 flex items-center gap-1">
              <TrendingDown className="w-4 h-4 text-rose-600 dark:text-rose-400" />
              <span>{t("finance.totalExpense")}</span>
            </span>
            <h3 dir="ltr" className="text-2xl font-black text-rose-700 dark:text-rose-400 mt-1.5 inline-block">
              {formatMoney(metrics.totalExpense, "BDT")}
            </h3>
            <p className="text-[10px] text-slate-400 dark:text-slate-400 mt-0.5">
              {t("finance.totalExpenseHint")}
            </p>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-rose-50 dark:bg-rose-950/50 text-rose-600 dark:text-rose-400 flex items-center justify-center shrink-0">
            <CreditCard className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white dark:bg-[#0F1F3D] p-5 rounded-2xl border border-[#90CAF9]/80 dark:border-[#1E3A6D] shadow-2xs flex items-center justify-between">
          <div>
            <span className="text-xs font-bold text-slate-500 dark:text-slate-300 flex items-center gap-1">
              <Building className="w-4 h-4 text-[#2196F3] dark:text-[#64B5F6]" />
              <span>{t("finance.netBalance")}</span>
            </span>
            <h3
              dir="ltr"
              className={`text-2xl font-black mt-1.5 inline-block ${
                metrics.netBalance >= 0
                  ? "text-[#0D47A1] dark:text-[#90CAF9]"
                  : "text-red-600 dark:text-rose-400"
              }`}
            >
              {formatMoney(metrics.netBalance, "BDT")}
            </h3>
            <p className="text-[10px] text-slate-400 dark:text-slate-400 mt-0.5">
              {t("finance.netBalanceHint")}
            </p>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-[#E3F2FD] dark:bg-[#13264A] text-[#0D47A1] dark:text-[#90CAF9] flex items-center justify-center shrink-0">
            <FileText className="w-6 h-6 text-[#2196F3] dark:text-[#64B5F6]" />
          </div>
        </div>
      </div>

      {/* Transaction Filter & Search Toolbar */}
      <div className="bg-white dark:bg-[#0F1F3D] rounded-2xl border border-[#90CAF9]/60 dark:border-[#1E3A6D] p-5 shadow-2xs space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 text-xs">
          <div className="relative lg:col-span-2">
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") fetchTransactions();
              }}
              placeholder={t("placeholders.searchFinance")}
              className="w-full ps-9 pe-3 py-2 border border-[#90CAF9]/60 dark:border-[#244785] rounded-xl bg-[#E3F2FD]/20 dark:bg-[#0B1730] text-slate-800 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 text-xs focus:outline-hidden focus:border-[#2196F3]"
            />
            <Search className="w-4 h-4 text-slate-400 absolute start-3 top-2.5" />
          </div>

          <div>
            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              className="w-full p-2 border border-[#90CAF9]/60 dark:border-[#244785] rounded-xl bg-white dark:bg-[#0B1730] text-slate-800 dark:text-slate-100 text-xs"
            >
              <option value="all">{t("finance.filterAllTypes")}</option>
              <option value="income">{t("finance.filterIncomeOnly")}</option>
              <option value="expense">{t("finance.filterExpenseOnly")}</option>
            </select>
          </div>

          <div>
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="w-full p-2 border border-[#90CAF9]/60 dark:border-[#244785] rounded-xl bg-white dark:bg-[#0B1730] text-slate-800 dark:text-slate-100 text-xs"
            >
              <option value="all">{t("finance.filterAllCategories")}</option>
              {categories.map((c) => (
                <option key={c._id} value={c._id}>
                  {c.name} ({c.type === "income" ? t("finance.incomeTag") : t("finance.expenseTag")})
                </option>
              ))}
            </select>
          </div>

          <div className="relative">
            <Calendar className="w-3.5 h-3.5 text-[#2196F3] dark:text-[#64B5F6] absolute start-3 top-2.5 pointer-events-none" />
            <input
              type="month"
              value={monthFilter}
              onChange={(e) => setMonthFilter(e.target.value)}
              className="w-full ps-8 pe-2.5 py-2 border border-[#90CAF9]/60 dark:border-[#244785] rounded-xl bg-white dark:bg-[#0B1730] text-slate-800 dark:text-slate-100 text-xs"
            />
          </div>
        </div>

        {/* Transactions Table */}
        {loading ? (
          <div className="py-12 text-center text-xs text-slate-500 dark:text-slate-400">
            <RefreshCw className="w-5 h-5 text-[#2196F3] animate-spin mx-auto mb-2" />
            <span>{t("finance.loadingLedger")}</span>
          </div>
        ) : transactions.length > 0 ? (
          <div className="overflow-x-auto border border-[#90CAF9]/40 dark:border-[#1E3A6D] rounded-xl">
            <table className="w-full text-start text-xs">
              <thead className="bg-[#E3F2FD] dark:bg-[#13264A] text-[#0D47A1] dark:text-[#90CAF9] font-bold border-b border-[#90CAF9]/40 dark:border-[#1E3A6D]">
                <tr>
                  <th className="p-3 text-start">{t("finance.colVoucherNo")}</th>
                  <th className="p-3 text-start">{t("finance.colDate")}</th>
                  <th className="p-3 text-start">{t("finance.colCategoryType")}</th>
                  <th className="p-3 text-start">{t("finance.colDetailsMethod")}</th>
                  <th className="p-3 text-start">{t("finance.colAmount")}</th>
                  <th className="p-3 text-end">{t("finance.colActions")}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#90CAF9]/20 dark:divide-[#1E3A6D]/70">
                {transactions.map((tx) => {
                  const isIncome = tx.type === "income";
                  return (
                    <tr
                      key={tx._id}
                      className="hover:bg-[#F8FAFD] dark:hover:bg-[#13264A]/60 transition"
                    >
                      <td className="p-3 font-mono font-bold text-[#0D47A1] dark:text-[#90CAF9]">
                        <span dir="ltr">{tx.voucherNo}</span>
                      </td>
                      <td className="p-3 text-slate-600 dark:text-slate-300 text-[11px]">
                        <span dir="ltr">{tx.date}</span>
                      </td>
                      <td className="p-3">
                        <span className="font-bold text-slate-800 dark:text-white block">
                          {tx.categoryName}
                        </span>
                        <span
                          className={`inline-block text-[9px] font-black px-1.5 py-0.5 rounded-md mt-0.5 ${
                            isIncome
                              ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-950/70 dark:text-emerald-300"
                              : "bg-rose-100 text-rose-800 dark:bg-rose-950/70 dark:text-rose-300"
                          }`}
                        >
                          {isIncome ? t("finance.incomeBadge") : t("finance.expenseBadge")}
                        </span>
                      </td>
                      <td className="p-3 text-slate-600 dark:text-slate-300">
                        <p className="max-w-xs truncate text-[11px]">{tx.note || "—"}</p>
                        <div className="flex flex-wrap items-center gap-1.5 mt-0.5">
                          <span className="text-[10px] text-slate-400 dark:text-slate-400">
                            {t("finance.methodPrefix")} {formatPaymentMethod(tx.paymentMethod)}{" "}
                            {tx.reference ? (
                              <span dir="ltr">({t("finance.refPrefix")} {tx.reference})</span>
                            ) : (
                              ""
                            )}
                          </span>
                          {tx.teacherId && (
                            <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-[#E3F2FD] dark:bg-[#162C54] text-[#0D47A1] dark:text-[#90CAF9] border border-[#90CAF9]/70 dark:border-[#244785]">
                              {t("finance.teacherIdLabel")}: <span dir="ltr">{tx.teacherId}</span>
                              {tx.salaryMonth ? ` • ${tx.salaryMonth}` : ""}
                            </span>
                          )}
                          {tx.studentId && (
                            <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800/60">
                              {t("finance.studentIdLabel")}: <span dir="ltr">{tx.studentId}</span>
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="p-3">
                        <span
                          dir="ltr"
                          className={`font-black text-sm inline-block ${
                            isIncome
                              ? "text-emerald-700 dark:text-emerald-400"
                              : "text-rose-700 dark:text-rose-400"
                          }`}
                        >
                          {isIncome ? "+" : "-"} {formatMoney(tx.amount, tx.currency)}
                        </span>
                      </td>
                      <td className="p-3 text-end">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => setViewingVoucher(tx)}
                            className="p-1.5 text-[#0D47A1] dark:text-[#90CAF9] hover:bg-[#E3F2FD] dark:hover:bg-[#162C54] rounded-lg transition cursor-pointer"
                            title={t("finance.viewPrintVoucherTitle")}
                          >
                            <Printer className="w-4 h-4 text-[#2196F3] dark:text-[#64B5F6]" />
                          </button>
                          <button
                            type="button"
                            onClick={() => openDeleteModal(tx)}
                            className="p-1.5 text-slate-400 hover:text-red-600 dark:hover:text-rose-400 hover:bg-red-50 dark:hover:bg-rose-950/50 rounded-lg transition cursor-pointer"
                            title={t("finance.deleteTitle")}
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="py-12 text-center text-xs text-slate-500 dark:text-slate-400">
            {t("finance.emptyLedger")}
          </div>
        )}
      </div>

      {/* TRANSACTION ENTRY MODAL */}
      {entryModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-[#0F1F3D] rounded-2xl max-w-lg w-full p-6 shadow-xl border border-[#90CAF9]/60 dark:border-[#1E3A6D] space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-[#1E3A6D] pb-3">
              <h3 className="font-bold text-sm text-[#0D47A1] dark:text-white flex items-center gap-2">
                {entryType === "income" ? (
                  <>
                    <TrendingUp className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                    <span>{t("finance.creditEntryTitle")}</span>
                  </>
                ) : (
                  <>
                    <TrendingDown className="w-4 h-4 text-rose-600 dark:text-rose-400" />
                    <span>{t("finance.debitEntryTitle")}</span>
                  </>
                )}
              </h3>
              <button
                type="button"
                onClick={() => setEntryModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 p-1 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveTransaction} className="space-y-3 text-xs">
              {/* Teacher Auto-Lookup Section (Expense Vouchers only) */}
              {entryType === "expense" && (
                <div className="rounded-xl bg-[#F4F9FF] dark:bg-[#13264A] border border-[#90CAF9]/80 dark:border-[#244785] p-3.5 space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-extrabold text-[#072B66] dark:text-[#90CAF9] flex items-center gap-1.5">
                      <UserCheck className="w-4 h-4 text-[#2196F3] dark:text-[#64B5F6]" />
                      <span>{t("finance.teacherLookupTitle")}</span>
                    </span>
                    {selectedTeacher && (
                      <button
                        type="button"
                        onClick={handleClearSelectedTeacher}
                        className="text-[11px] font-bold text-rose-600 dark:text-rose-400 hover:underline cursor-pointer"
                      >
                        {t("finance.clearBtn")}
                      </button>
                    )}
                  </div>

                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={teacherLookupQuery}
                      onChange={(e) => setTeacherLookupQuery(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          e.preventDefault();
                          handleLookupTeacher();
                        }
                      }}
                      placeholder={t("finance.lookupTeacherPlaceholder")}
                      className="flex-1 px-3 py-2 border border-[#90CAF9] dark:border-[#244785] rounded-xl bg-white dark:bg-[#0B1730] text-xs text-[#072B66] dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:border-[#2196F3]"
                    />
                    <button
                      type="button"
                      disabled={lookingUpTeacher}
                      onClick={() => handleLookupTeacher()}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#0D47A1] hover:bg-[#2196F3] text-white font-bold text-xs transition cursor-pointer disabled:opacity-60 shrink-0"
                    >
                      {lookingUpTeacher ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <Search className="w-3.5 h-3.5" />
                      )}
                      <span>{t("finance.searchBtn")}</span>
                    </button>
                  </div>

                  {selectedTeacher && (
                    <div className="rounded-lg bg-white dark:bg-[#0B1730] border border-emerald-300 dark:border-emerald-700/70 px-3 py-2 flex flex-wrap items-center justify-between gap-2">
                      <div className="space-y-0.5">
                        <p className="font-extrabold text-[#072B66] dark:text-white flex items-center gap-1.5">
                          <CheckCircle className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                          <span>{selectedTeacher.name}</span>
                          {selectedTeacher.teacherId && (
                            <span
                              dir="ltr"
                              className="font-mono text-[10px] bg-[#E3F2FD] dark:bg-[#162C54] text-[#0D47A1] dark:text-[#90CAF9] px-1.5 py-0.5 rounded"
                            >
                              {selectedTeacher.teacherId}
                            </span>
                          )}
                        </p>
                        <p className="text-[10px] text-slate-500 dark:text-slate-400">
                          <span dir="ltr">{selectedTeacher.email}</span>
                          {selectedTeacher.department ? ` • ${selectedTeacher.department}` : ""}
                        </p>
                      </div>
                      <span className="text-[10px] font-bold text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/60 px-2 py-0.5 rounded-full border border-emerald-200 dark:border-emerald-800/60">
                        {t("finance.visibleOnTeacherDash")}
                      </span>
                    </div>
                  )}

                  {teacherLookupResults.length > 0 && (
                    <div className="max-h-36 overflow-y-auto space-y-1.5 pt-1">
                      {teacherLookupResults.map((teacher) => (
                        <button
                          key={teacher._id}
                          type="button"
                          onClick={() => handleSelectTeacher(teacher)}
                          className="w-full text-start rounded-lg bg-white dark:bg-[#0B1730] hover:bg-[#E3F2FD] dark:hover:bg-[#162C54] border border-[#90CAF9]/60 dark:border-[#244785] px-3 py-2 flex items-center justify-between gap-2 transition cursor-pointer"
                        >
                          <div className="min-w-0">
                            <p className="font-bold text-[#072B66] dark:text-white truncate">
                              {teacher.name}{" "}
                              {teacher.teacherId ? (
                                <span
                                  dir="ltr"
                                  className="font-mono text-[10px] text-[#0D47A1] dark:text-[#90CAF9]"
                                >
                                  ({teacher.teacherId})
                                </span>
                              ) : null}
                            </p>
                            <p className="text-[10px] text-slate-500 dark:text-slate-400 truncate">
                              <span dir="ltr">{teacher.email}</span>{" "}
                              {teacher.department ? `• ${teacher.department}` : ""}
                            </p>
                          </div>
                          <span className="text-[10px] font-bold text-[#0D47A1] dark:text-[#90CAF9] shrink-0">
                            {t("finance.selectBtn")}
                          </span>
                        </button>
                      ))}
                    </div>
                  )}

                  {selectedTeacher && (
                    <div>
                      <label className="block text-[11px] font-bold text-[#0D47A1] dark:text-[#90CAF9] mb-1">
                        {t("finance.salaryMonthLabel")}
                      </label>
                      <input
                        type="month"
                        value={formData.salaryMonth}
                        onChange={(e) =>
                          setFormData({ ...formData, salaryMonth: e.target.value })
                        }
                        className="w-full p-2 border border-[#90CAF9] dark:border-[#244785] rounded-xl bg-white dark:bg-[#0B1730] text-xs text-[#072B66] dark:text-slate-100"
                      />
                    </div>
                  )}
                </div>
              )}

              <div className="grid grid-cols-2 gap-3">
                <div className="col-span-2">
                  <label className="block text-slate-700 dark:text-slate-200 font-bold mb-1">
                    {t("finance.categoryLabel")}
                  </label>
                  <select
                    required
                    value={formData.categoryId}
                    onChange={(e) => {
                      const selectedId = e.target.value;
                      const cat = categories.find((c) => c._id === selectedId);
                      setFormData({
                        ...formData,
                        categoryId: selectedId,
                        categoryName: cat ? cat.name : "",
                      });
                    }}
                    className="w-full p-2.5 border border-[#90CAF9]/60 dark:border-[#244785] rounded-xl bg-white dark:bg-[#0B1730] text-xs font-semibold text-[#0D47A1] dark:text-slate-100"
                  >
                    <option value="">{t("finance.selectCategoryOption")}</option>
                    {categories
                      .filter((c) => c.type === entryType && c.isActive !== false)
                      .map((c) => (
                        <option key={c._id} value={c._id}>
                          {c.name}
                        </option>
                      ))}
                  </select>
                </div>

                <div>
                  <label className="block text-slate-700 dark:text-slate-200 font-bold mb-1">
                    {t("finance.amountLabel")}
                  </label>
                  <input
                    type="number"
                    step="any"
                    required
                    value={formData.amount}
                    onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                    placeholder={t("placeholders.amount")}
                    className="w-full p-2.5 border border-[#90CAF9]/60 dark:border-[#244785] rounded-xl text-xs bg-[#E3F2FD]/10 dark:bg-[#0B1730] font-bold text-slate-800 dark:text-white placeholder:text-slate-400"
                  />
                </div>

                <div>
                  <label className="block text-slate-700 dark:text-slate-200 font-bold mb-1">
                    {t("finance.currencyLabel")}
                  </label>
                  <select
                    value={formData.currency}
                    onChange={(e) => setFormData({ ...formData, currency: e.target.value })}
                    className="w-full p-2.5 border border-[#90CAF9]/60 dark:border-[#244785] rounded-xl bg-white dark:bg-[#0B1730] text-slate-800 dark:text-slate-100 text-xs"
                  >
                    <option value="BDT">{t("finance.currencyBDT")}</option>
                    <option value="USD">{t("finance.currencyUSD")}</option>
                  </select>
                </div>

                <div>
                  <label className="block text-slate-700 dark:text-slate-200 font-bold mb-1">
                    {t("finance.dateLabel")}
                  </label>
                  <input
                    type="date"
                    required
                    value={formData.date}
                    onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                    className="w-full p-2.5 border border-[#90CAF9]/60 dark:border-[#244785] rounded-xl bg-white dark:bg-[#0B1730] text-slate-800 dark:text-slate-100 text-xs"
                  />
                </div>

                <div>
                  <label className="block text-slate-700 dark:text-slate-200 font-bold mb-1">
                    {t("finance.paymentMethodLabel")}
                  </label>
                  <select
                    value={formData.paymentMethod}
                    onChange={(e) => setFormData({ ...formData, paymentMethod: e.target.value })}
                    className="w-full p-2.5 border border-[#90CAF9]/60 dark:border-[#244785] rounded-xl bg-white dark:bg-[#0B1730] text-slate-800 dark:text-slate-100 text-xs"
                  >
                    <option value="Bank Transfer">{t("finance.paymentMethodBank")}</option>
                    <option value="Stripe / Card">{t("finance.paymentMethodCard")}</option>
                    <option value="Mobile Banking">{t("finance.paymentMethodMobile")}</option>
                    <option value="Cash">{t("finance.paymentMethodCash")}</option>
                  </select>
                </div>

                <div>
                  <label className="block text-slate-700 dark:text-slate-200 font-bold mb-1">
                    {entryType === "income"
                      ? t("finance.receivedFromLabel")
                      : t("finance.paidToLabel")}
                  </label>
                  <input
                    type="text"
                    value={entryType === "income" ? formData.receivedFrom : formData.paidTo}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        [entryType === "income" ? "receivedFrom" : "paidTo"]: e.target.value,
                      })
                    }
                    placeholder={t("finance.personNamePlaceholder")}
                    className="w-full p-2.5 border border-[#90CAF9]/60 dark:border-[#244785] rounded-xl text-xs bg-[#E3F2FD]/10 dark:bg-[#0B1730] text-slate-800 dark:text-slate-100 placeholder:text-slate-400"
                  />
                </div>

                <div>
                  <label className="block text-slate-700 dark:text-slate-200 font-bold mb-1">
                    {t("finance.referenceLabel")}
                  </label>
                  <input
                    type="text"
                    dir="ltr"
                    value={formData.reference}
                    onChange={(e) => setFormData({ ...formData, reference: e.target.value })}
                    placeholder={t("placeholders.transactionId")}
                    className="w-full p-2.5 border border-[#90CAF9]/60 dark:border-[#244785] rounded-xl text-xs bg-[#E3F2FD]/10 dark:bg-[#0B1730] text-slate-800 dark:text-slate-100 placeholder:text-slate-400"
                  />
                </div>

                <div className="col-span-2">
                  <label className="block text-slate-700 dark:text-slate-200 font-bold mb-1">
                    {t("finance.noteLabel")}
                  </label>
                  <textarea
                    rows={2}
                    value={formData.note}
                    onChange={(e) => setFormData({ ...formData, note: e.target.value })}
                    placeholder={t("finance.notePlaceholder")}
                    className="w-full p-2.5 border border-[#90CAF9]/60 dark:border-[#244785] rounded-xl text-xs bg-[#E3F2FD]/10 dark:bg-[#0B1730] text-slate-800 dark:text-slate-100 placeholder:text-slate-400"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-100 dark:border-[#1E3A6D]">
                <button
                  type="button"
                  onClick={() => setEntryModalOpen(false)}
                  className="btn-outline py-2 px-4 text-xs"
                >
                  {t("finance.cancelBtn")}
                </button>
                <button
                  type="submit"
                  disabled={submittingEntry}
                  className={`py-2 px-6 rounded-xl font-bold text-xs text-white shadow-xs transition cursor-pointer disabled:opacity-60 ${
                    entryType === "income"
                      ? "bg-emerald-600 hover:bg-emerald-700"
                      : "bg-rose-600 hover:bg-rose-700"
                  }`}
                >
                  {entryType === "income" ? t("finance.saveIncomeBtn") : t("finance.saveExpenseBtn")}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* PRINTABLE INSTITUTIONAL VOUCHER MODAL */}
      {viewingVoucher && (
        <div className="fixed inset-0 z-50 bg-black/65 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-[#0F1F3D] rounded-2xl max-w-xl w-full p-6 shadow-2xl border border-[#90CAF9]/60 dark:border-[#1E3A6D] space-y-4 max-h-[92vh] overflow-y-auto">
            {/* Modal Controls */}
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-[#1E3A6D] pb-3 print:hidden">
              <span className="text-xs font-bold text-[#0D47A1] dark:text-[#90CAF9] flex items-center gap-1.5">
                <Printer className="w-4 h-4 text-[#2196F3] dark:text-[#64B5F6]" />
                <span>{t("vouchers.modalTitle")}</span>
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handlePrint}
                  className="btn-primary py-1.5 px-3.5 text-xs flex items-center gap-1.5 shadow-xs cursor-pointer"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span>{t("vouchers.printVoucher")}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setViewingVoucher(null)}
                  className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 p-1 cursor-pointer"
                  aria-label={t("vouchers.closeBtn")}
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Printable A4 Voucher Paper Layout — Always Crisp White Paper */}
            <div
              ref={voucherPrintRef}
              dir={dir}
              className="p-6 bg-white border-2 border-slate-300 rounded-xl space-y-5 text-slate-800 print:border-none print:rounded-none print:p-8 print:bg-white print:text-slate-900"
            >
              {/* Institution Header */}
              <div className="text-center space-y-1 border-b-2 border-slate-200 pb-4">
                <h2 className="text-xl font-black text-[#0D47A1] tracking-tight">
                  {voucherHeaderPrimary}
                </h2>
                <p className="text-xs font-bold text-slate-600">
                  {voucherHeaderSecondary}
                </p>
                <p className="text-[10px] text-slate-500">
                  {voucherSubtitle}
                </p>
                <div className="pt-2">
                  <span
                    className={`inline-block px-3 py-1 text-xs font-black rounded-md border ${
                      viewingVoucher.type === "income"
                        ? "bg-emerald-50 text-emerald-800 border-emerald-300"
                        : "bg-rose-50 text-rose-800 border-rose-300"
                    }`}
                  >
                    {viewingVoucher.type === "income"
                      ? t("vouchers.creditVoucherBadge")
                      : t("vouchers.debitVoucherBadge")}
                  </span>
                </div>
              </div>

              {/* Voucher Meta */}
              <div className="flex justify-between items-center text-xs">
                <div>
                  <span className="text-slate-500">{t("vouchers.voucherNo")}:</span>
                  <p dir="ltr" className="font-mono font-bold text-[#0D47A1] text-sm">
                    {viewingVoucher.voucherNo}
                  </p>
                </div>
                <div className="text-end">
                  <span className="text-slate-500">{t("vouchers.date")}:</span>
                  <p dir="ltr" className="font-bold text-slate-800">
                    {viewingVoucher.date}
                  </p>
                </div>
              </div>

              {/* Transaction Particulars Table */}
              <div className="border border-slate-200 rounded-lg overflow-hidden text-xs">
                <table className="w-full text-start">
                  <thead className="bg-[#E3F2FD] text-[#0D47A1] font-bold">
                    <tr>
                      <th className="p-2.5 text-start">{t("vouchers.particularsHeader")}</th>
                      <th className="p-2.5 text-start">{t("vouchers.paymentMethod")}</th>
                      <th className="p-2.5 text-end">{t("vouchers.amount")}</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td className="p-2.5 align-top">
                        <p className="font-bold text-[#0D47A1]">{viewingVoucher.categoryName}</p>
                        <p className="text-[11px] text-slate-600 mt-0.5">
                          {viewingVoucher.note || "—"}
                        </p>
                        {viewingVoucher.receivedFrom && (
                          <p className="text-[10px] text-slate-500 mt-0.5">
                            {t("vouchers.receivedShort")}{" "}
                            <span className="font-bold text-slate-700">
                              {viewingVoucher.receivedFrom}
                            </span>
                          </p>
                        )}
                        {viewingVoucher.paidTo && (
                          <p className="text-[10px] text-slate-500 mt-0.5">
                            {t("vouchers.paidShort")}{" "}
                            <span className="font-bold text-slate-700">{viewingVoucher.paidTo}</span>
                            {viewingVoucher.teacherId ? (
                              <>
                                {" "}
                                ({t("vouchers.teacherId")}:{" "}
                                <span dir="ltr">{viewingVoucher.teacherId}</span>)
                              </>
                            ) : (
                              ""
                            )}
                          </p>
                        )}
                        {viewingVoucher.salaryMonth && (
                          <p className="text-[10px] text-[#0D47A1] font-semibold mt-0.5">
                            {t("vouchers.salaryMonthShort")}{" "}
                            <span dir="ltr">{viewingVoucher.salaryMonth}</span>
                          </p>
                        )}
                        {viewingVoucher.studentId && (
                          <p className="text-[10px] text-emerald-700 font-semibold mt-0.5">
                            {t("vouchers.studentId")}:{" "}
                            <span dir="ltr">{viewingVoucher.studentId}</span>
                          </p>
                        )}
                      </td>
                      <td className="p-2.5 align-top">
                        <span className="font-semibold text-slate-800">
                          {formatPaymentMethod(viewingVoucher.paymentMethod)}
                        </span>
                        {viewingVoucher.reference && (
                          <p dir="ltr" className="text-[10px] text-slate-500 font-mono mt-0.5">
                            {t("finance.refPrefix")} {viewingVoucher.reference}
                          </p>
                        )}
                      </td>
                      <td className="p-2.5 text-end align-top font-black text-base text-[#0D47A1]">
                        <span dir="ltr">
                          {formatMoney(viewingVoucher.amount, viewingVoucher.currency)}
                        </span>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>

              {/* Signatures */}
              <div className="pt-8 grid grid-cols-3 gap-4 text-center text-[10px] text-slate-600">
                <div className="border-t border-slate-300 pt-1.5">
                  <p className="font-bold text-slate-800">{t("vouchers.preparedBy")}</p>
                  <p className="text-slate-500">
                    {viewingVoucher.createdBy || t("vouchers.preparedByRole")}
                  </p>
                </div>
                <div className="border-t border-slate-300 pt-1.5">
                  <p className="font-bold text-slate-800">{t("vouchers.verifiedBy")}</p>
                  <p className="text-slate-500">{t("vouchers.verifiedByRole")}</p>
                </div>
                <div className="border-t border-slate-300 pt-1.5">
                  <p className="font-bold text-slate-800">{t("vouchers.approvedBy")}</p>
                  <p className="text-slate-500">{t("vouchers.approvedByRole")}</p>
                </div>
              </div>

              <p className="text-center text-[9px] text-slate-400 pt-2 border-t border-slate-100">
                {t("vouchers.footerNote")}
              </p>
            </div>

            {/* Close Button */}
            <div className="flex justify-end pt-2 print:hidden">
              <button
                type="button"
                onClick={() => setViewingVoucher(null)}
                className="btn-outline py-1.5 px-4 text-xs"
              >
                {t("vouchers.closeBtn")}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* EMAIL-VERIFIED PERMANENT VOUCHER DELETE MODAL */}
      {deleteTargetTx && (
        <div
          className="fixed inset-0 z-50 bg-[#072B66]/70 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={closeDeleteModal}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white dark:bg-[#0F1F3D] rounded-3xl max-w-md w-full overflow-hidden border border-[#90CAF9]/80 dark:border-[#1E3A6D] shadow-[0_24px_60px_-15px_rgba(7,43,102,0.38)]"
          >
            {/* Dark Navy Warning Header */}
            <div className="relative overflow-hidden bg-gradient-to-br from-[#072B66] via-[#0D47A1] to-[#1565C0] px-6 py-5 text-white">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-lattice-dark opacity-70"
              />
              <div className="relative z-10 flex items-start justify-between gap-3">
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-2xl bg-rose-500/20 border border-rose-300/40 text-rose-200 flex items-center justify-center shrink-0">
                    <ShieldAlert className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="inline-flex items-center gap-1 rounded-full bg-white/15 border border-white/20 px-2.5 py-0.5 text-[10px] font-bold text-[#E3F2FD]">
                      <Lock className="w-3 h-3 text-[#90CAF9]" />
                      <span>{t("finance.deleteSecurityBadge")}</span>
                    </span>
                    <h3 className="text-base font-extrabold text-white mt-1">
                      {t("finance.deleteModalTitle")}
                    </h3>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={closeDeleteModal}
                  disabled={deletingTx}
                  className="p-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-white transition cursor-pointer disabled:opacity-50"
                  aria-label={t("vouchers.closeBtn")}
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Modal Body */}
            <form onSubmit={handleConfirmDeleteTransaction} className="p-6 space-y-4 text-xs">
              <div className="rounded-2xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800/60 p-3.5 text-rose-900 dark:text-rose-200 leading-relaxed">
                <p className="font-extrabold text-rose-700 dark:text-rose-300 mb-1">
                  {t("finance.deleteWarningTitle")}
                </p>
                <p className="text-[11px] text-rose-800/90 dark:text-rose-200/85">
                  {t("finance.deleteWarningDesc")}
                </p>
              </div>

              {/* Target Voucher Summary */}
              <div className="rounded-2xl bg-[#F4F9FF] dark:bg-[#13264A] border border-[#90CAF9]/70 dark:border-[#244785] p-3.5 grid grid-cols-2 gap-2.5">
                <div>
                  <span className="text-[10px] font-bold text-slate-500 dark:text-slate-400 block">
                    {t("vouchers.voucherNo")}
                  </span>
                  <span dir="ltr" className="font-mono font-extrabold text-[#072B66] dark:text-white inline-block">
                    {deleteTargetTx.voucherNo || "—"}
                  </span>
                </div>
                <div className="text-end">
                  <span className="text-[10px] font-bold text-slate-500 dark:text-slate-400 block">
                    {t("vouchers.amount")}
                  </span>
                  <span
                    dir="ltr"
                    className={`font-black text-sm inline-block ${
                      deleteTargetTx.type === "income"
                        ? "text-emerald-700 dark:text-emerald-400"
                        : "text-rose-700 dark:text-rose-400"
                    }`}
                  >
                    {formatMoney(deleteTargetTx.amount, deleteTargetTx.currency)}
                  </span>
                </div>
                <div className="col-span-2 pt-1.5 border-t border-[#90CAF9]/40 dark:border-[#244785] flex items-center justify-between gap-2 text-[11px] text-slate-600 dark:text-slate-300">
                  <span className="font-bold text-[#0D47A1] dark:text-[#90CAF9] truncate">
                    {deleteTargetTx.categoryName || t("finance.transactionFallback")}
                  </span>
                  <span dir="ltr" className="shrink-0">
                    {deleteTargetTx.date || "—"}
                  </span>
                </div>
              </div>

              {/* Logged-in User Email Verification Gate */}
              <div className="space-y-2">
                <div className="rounded-2xl bg-[#E3F2FD]/65 dark:bg-[#13264A] border border-[#90CAF9]/80 dark:border-[#244785] px-3.5 py-2.5 flex items-center gap-2.5">
                  <Mail className="w-4 h-4 text-[#0D47A1] dark:text-[#64B5F6] shrink-0" />
                  <div className="min-w-0">
                    <span className="text-[10px] font-bold text-[#0D47A1] dark:text-[#90CAF9] block">
                      {t("finance.loggedInEmailLabel")}
                    </span>
                    <span
                      dir="ltr"
                      className="font-ubuntu-sans font-extrabold text-xs text-[#072B66] dark:text-white break-all inline-block"
                    >
                      {activeUserEmail || t("finance.emailNotFound")}
                    </span>
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-extrabold text-[#072B66] dark:text-slate-200 mb-1.5">
                    {t("finance.confirmEmailPrompt")}
                  </label>
                  <input
                    type="email"
                    dir="ltr"
                    value={deleteConfirmEmail}
                    onChange={(e) => setDeleteConfirmEmail(e.target.value)}
                    placeholder={activeUserEmail || t("placeholders.email")}
                    autoComplete="off"
                    spellCheck={false}
                    className={`w-full px-3.5 py-2.5 rounded-2xl border text-xs font-ubuntu-sans focus:outline-none focus:ring-2 transition ${
                      isDeleteEmailMatched
                        ? "border-emerald-400 bg-emerald-50/40 dark:bg-emerald-950/40 text-emerald-900 dark:text-emerald-200 focus:ring-emerald-200"
                        : "border-[#90CAF9] dark:border-[#244785] bg-white dark:bg-[#0B1730] text-[#072B66] dark:text-slate-100 focus:border-[#2196F3] focus:ring-[#2196F3]/20"
                    }`}
                  />
                  {deleteConfirmEmail.trim().length > 0 && !isDeleteEmailMatched && (
                    <p className="text-[11px] text-rose-600 dark:text-rose-400 font-semibold mt-1">
                      {t("finance.emailMismatchError")}
                    </p>
                  )}
                  {isDeleteEmailMatched && (
                    <p className="text-[11px] text-emerald-700 dark:text-emerald-400 font-bold mt-1 flex items-center gap-1">
                      <CheckCircle className="w-3.5 h-3.5" />
                      <span>{t("finance.emailMatchedSuccess")}</span>
                    </p>
                  )}
                </div>
              </div>

              {/* Action Footer — Final Delete Button Hidden Until Exact Match */}
              <div className="pt-2 border-t border-slate-100 dark:border-[#1E3A6D] flex items-center justify-between gap-2.5">
                <button
                  type="button"
                  onClick={closeDeleteModal}
                  disabled={deletingTx}
                  className="px-4 py-2.5 rounded-xl border border-[#90CAF9] dark:border-[#244785] text-[#0D47A1] dark:text-[#90CAF9] hover:bg-[#E3F2FD] dark:hover:bg-[#13264A] font-bold text-xs transition cursor-pointer disabled:opacity-50"
                >
                  {t("finance.cancelBtn")}
                </button>

                {isDeleteEmailMatched ? (
                  <button
                    type="submit"
                    disabled={deletingTx}
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-extrabold text-xs shadow-sm transition cursor-pointer disabled:opacity-60"
                  >
                    {deletingTx ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Trash2 className="w-3.5 h-3.5" />
                    )}
                    <span>{t("finance.confirmDeleteBtn")}</span>
                  </button>
                ) : (
                  <span className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-100 dark:bg-[#13264A] text-slate-400 dark:text-slate-400 font-bold text-[11px] select-none">
                    <Lock className="w-3.5 h-3.5" />
                    <span>{t("finance.matchEmailToUnlock")}</span>
                  </span>
                )}
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
