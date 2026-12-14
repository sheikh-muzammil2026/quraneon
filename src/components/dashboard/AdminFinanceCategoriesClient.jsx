"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Tag,
  Plus,
  Search,
  Trash2,
  ArrowLeft,
  CheckCircle,
  XCircle,
  RefreshCw,
  TrendingUp,
  TrendingDown,
  Layers,
  Check,
  X,
} from "lucide-react";
import { toast } from "react-toastify";
import { resolveApiMessage } from "@/lib/toast-utils";
import { buildApiUrl, buildClientAuthHeaders } from "@/lib/api-client";
import { triggerClientTagRevalidation } from "@/lib/client-cache";
import { useLanguage } from "@/context/LanguageContext";

export default function AdminFinanceCategoriesClient({ initialCategories = [] }) {
  const { t, formatNumber } = useLanguage();

  const [categories, setCategories] = useState(initialCategories);
  const [loading, setLoading] = useState(false);
  const [typeFilter, setTypeFilter] = useState("all");
  const [searchTerm, setSearchTerm] = useState("");

  // Modal / Form state
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [newCat, setNewCat] = useState({
    name: "",
    type: "income",
    description: "",
  });

  const fetchCategories = async () => {
    setLoading(true);
    try {
      const res = await fetch(buildApiUrl("/api/finance/categories"), {
        headers: buildClientAuthHeaders(),
      });
      const data = await res.json().catch(() => ({}));
      if (data.success && Array.isArray(data.categories)) {
        setCategories(data.categories);
      }
    } catch (err) {
      console.error("Failed to load categories:", err);
      toast.error(t("finance.catLoadFailed"));
    } finally {
      setLoading(false);
    }
  };

  const handleCreateCategory = async (e) => {
    e.preventDefault();
    if (!newCat.name.trim()) {
      toast.error(t("finance.catNameRequired"));
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch(buildApiUrl("/api/finance/categories"), {
        method: "POST",
        headers: buildClientAuthHeaders(),
        body: JSON.stringify(newCat),
      });
      const data = await res.json().catch(() => ({}));

      if (res.ok && data.success) {
        toast.success(t("finance.catCreateSuccess"));
        triggerClientTagRevalidation("finance-categories");
        setShowCreateModal(false);
        setNewCat({ name: "", type: "income", description: "" });
        fetchCategories();
      } else {
        toast.error(resolveApiMessage(data.message, t("finance.catCreateFailed"), t));
      }
    } catch (err) {
      console.error("Create category error:", err);
      toast.error(t("finance.serverError"));
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggleActive = async (catId, currentActive) => {
    try {
      const res = await fetch(buildApiUrl(`/api/finance/categories/${catId}`), {
        method: "PATCH",
        headers: buildClientAuthHeaders(),
        body: JSON.stringify({ isActive: !currentActive }),
      });
      const data = await res.json().catch(() => ({}));

      if (res.ok && data.success) {
        toast.success(
          !currentActive ? t("finance.catActivatedToast") : t("finance.catDeactivatedToast")
        );
        triggerClientTagRevalidation("finance-categories");
        setCategories((prev) =>
          prev.map((c) => (c._id === catId ? { ...c, isActive: !currentActive } : c))
        );
      } else {
        toast.error(resolveApiMessage(data.message, t("finance.catUpdateFailed"), t));
      }
    } catch (err) {
      console.error("Toggle category error:", err);
      toast.error(t("finance.serverError"));
    }
  };

  const handleDeleteCategory = async (catId) => {
    if (!confirm(t("finance.catDeleteConfirm"))) return;
    try {
      const res = await fetch(buildApiUrl(`/api/finance/categories/${catId}`), {
        method: "DELETE",
        headers: buildClientAuthHeaders(),
      });
      const data = await res.json().catch(() => ({}));

      if (res.ok && data.success) {
        toast.success(t("finance.catDeleteSuccess"));
        triggerClientTagRevalidation("finance-categories");
        setCategories((prev) => prev.filter((c) => c._id !== catId));
      } else {
        toast.error(resolveApiMessage(data.message, t("finance.catDeleteFailed"), t));
      }
    } catch (err) {
      console.error("Delete category error:", err);
      toast.error(t("finance.serverError"));
    }
  };

  const filteredCategories = categories.filter((c) => {
    const matchesSearch =
      (c.name || "").toLowerCase().includes(searchTerm.toLowerCase()) ||
      (c.description || "").toLowerCase().includes(searchTerm.toLowerCase());
    const matchesType = typeFilter === "all" || c.type === typeFilter;
    return matchesSearch && matchesType;
  });

  const incomeCount = categories.filter((c) => c.type === "income").length;
  const expenseCount = categories.filter((c) => c.type === "expense").length;

  return (
    <div className="space-y-6 font-bornomala pb-10">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white dark:bg-[#0F1F3D] p-5 rounded-2xl border border-[#90CAF9]/60 dark:border-[#1E3A6D] shadow-2xs">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold text-slate-400 mb-1">
            <Link
              href="/dashboard/admin/finance"
              className="text-[#2196F3] dark:text-[#64B5F6] hover:underline flex items-center gap-1"
            >
              <ArrowLeft className="w-3.5 h-3.5 rtl:rotate-180" />
              <span>{t("finance.catBackToHub")}</span>
            </Link>
            <span>/</span>
            <span className="text-[#0D47A1] dark:text-[#90CAF9]">{t("finance.catBreadcrumb")}</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-black text-[#0D47A1] dark:text-white flex items-center gap-2">
            <Tag className="w-6 h-6 text-[#2196F3] dark:text-[#64B5F6]" />
            <span>{t("finance.catPageTitle")}</span>
          </h1>
          <p className="text-xs text-slate-600 dark:text-slate-300 mt-1">
            {t("finance.catPageSubtitle")}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setShowCreateModal(true)}
            className="btn-primary py-2 px-4 text-xs flex items-center gap-1.5 shadow-2xs cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>{t("finance.catAddNewBtn")}</span>
          </button>
        </div>
      </div>

      {/* Metric Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white dark:bg-[#0F1F3D] p-4 rounded-xl border border-[#90CAF9]/60 dark:border-[#1E3A6D] shadow-2xs flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#E3F2FD] dark:bg-[#13264A] text-[#0D47A1] dark:text-[#90CAF9] flex items-center justify-center shrink-0">
            <Layers className="w-5 h-5 text-[#2196F3] dark:text-[#64B5F6]" />
          </div>
          <div>
            <p className="text-[11px] text-slate-500 dark:text-slate-300 font-bold">
              {t("finance.catTotalLabel")}
            </p>
            <h3 className="text-lg font-black text-[#0D47A1] dark:text-white">
              {formatNumber(categories.length)}
            </h3>
          </div>
        </div>

        <div className="bg-white dark:bg-[#0F1F3D] p-4 rounded-xl border border-emerald-200 dark:border-emerald-800/60 shadow-2xs flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
            <TrendingUp className="w-5 h-5" />
          </div>
          <div>
            <p className="text-[11px] text-slate-500 dark:text-slate-300 font-bold">
              {t("finance.catIncomeHeadsLabel")}
            </p>
            <h3 className="text-lg font-black text-emerald-700 dark:text-emerald-400">
              {formatNumber(incomeCount)}
            </h3>
          </div>
        </div>

        <div className="bg-white dark:bg-[#0F1F3D] p-4 rounded-xl border border-rose-200 dark:border-rose-800/60 shadow-2xs flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-rose-50 dark:bg-rose-950/50 text-rose-600 dark:text-rose-400 flex items-center justify-center shrink-0">
            <TrendingDown className="w-5 h-5" />
          </div>
          <div>
            <p className="text-[11px] text-slate-500 dark:text-slate-300 font-bold">
              {t("finance.catExpenseHeadsLabel")}
            </p>
            <h3 className="text-lg font-black text-rose-700 dark:text-rose-400">
              {formatNumber(expenseCount)}
            </h3>
          </div>
        </div>
      </div>

      {/* Filters & Table */}
      <div className="bg-white dark:bg-[#0F1F3D] rounded-2xl border border-[#90CAF9]/60 dark:border-[#1E3A6D] p-5 shadow-2xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="relative flex-1 max-w-md">
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder={t("finance.catSearchPlaceholder")}
              className="w-full ps-9 pe-3 py-2 border border-[#90CAF9]/60 dark:border-[#244785] rounded-xl bg-[#E3F2FD]/20 dark:bg-[#0B1730] text-slate-800 dark:text-slate-100 placeholder:text-slate-400 text-xs focus:outline-hidden focus:border-[#2196F3]"
            />
            <Search className="w-4 h-4 text-slate-400 absolute start-3 top-2.5" />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs text-slate-500 dark:text-slate-300 font-bold shrink-0">
              {t("finance.catFilterLabel")}
            </span>
            {[
              { id: "all", label: t("finance.catFilterAll") },
              { id: "income", label: t("finance.catFilterIncome") },
              { id: "expense", label: t("finance.catFilterExpense") },
            ].map((st) => (
              <button
                key={st.id}
                type="button"
                onClick={() => setTypeFilter(st.id)}
                className={`px-3 py-1 text-xs font-bold rounded-lg transition cursor-pointer ${
                  typeFilter === st.id
                    ? "bg-[#0D47A1] dark:bg-[#2196F3] text-white"
                    : "bg-[#E3F2FD] dark:bg-[#13264A] text-[#0D47A1] dark:text-[#90CAF9] hover:bg-[#90CAF9]/40 dark:hover:bg-[#1B3566]"
                }`}
              >
                {st.label}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <div className="py-12 text-center text-xs text-slate-500 dark:text-slate-400">
            <RefreshCw className="w-5 h-5 text-[#2196F3] animate-spin mx-auto mb-2" />
            <span>{t("finance.catLoading")}</span>
          </div>
        ) : filteredCategories.length > 0 ? (
          <div className="overflow-x-auto border border-[#90CAF9]/40 dark:border-[#1E3A6D] rounded-xl">
            <table className="w-full text-start text-xs">
              <thead className="bg-[#E3F2FD] dark:bg-[#13264A] text-[#0D47A1] dark:text-[#90CAF9] font-bold border-b border-[#90CAF9]/40 dark:border-[#1E3A6D]">
                <tr>
                  <th className="p-3 text-start">{t("finance.catColName")}</th>
                  <th className="p-3 text-start">{t("finance.catColType")}</th>
                  <th className="p-3 text-start">{t("finance.catColDesc")}</th>
                  <th className="p-3 text-start">{t("finance.catColStatus")}</th>
                  <th className="p-3 text-end">{t("finance.catColActions")}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#90CAF9]/20 dark:divide-[#1E3A6D]/70">
                {filteredCategories.map((cat) => {
                  const isIncome = cat.type === "income";
                  const isActive = cat.isActive !== false;
                  return (
                    <tr
                      key={cat._id}
                      className="hover:bg-[#F8FAFD] dark:hover:bg-[#13264A]/60 transition"
                    >
                      <td className="p-3 font-bold text-[#0D47A1] dark:text-white flex items-center gap-2">
                        <Tag className="w-3.5 h-3.5 text-[#2196F3] dark:text-[#64B5F6] shrink-0" />
                        <span>{cat.name}</span>
                      </td>
                      <td className="p-3">
                        <span
                          className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                            isIncome
                              ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300"
                              : "bg-rose-100 text-rose-800 dark:bg-rose-950/60 dark:text-rose-300"
                          }`}
                        >
                          {isIncome ? (
                            <TrendingUp className="w-3 h-3" />
                          ) : (
                            <TrendingDown className="w-3 h-3" />
                          )}
                          <span>{isIncome ? t("finance.incomeTag") : t("finance.expenseTag")}</span>
                        </span>
                      </td>
                      <td className="p-3 text-slate-600 dark:text-slate-300 max-w-sm truncate">
                        {cat.description || "—"}
                      </td>
                      <td className="p-3">
                        <span
                          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold ${
                            isActive
                              ? "bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800/60"
                              : "bg-slate-100 dark:bg-[#13264A] text-slate-500 dark:text-slate-400"
                          }`}
                        >
                          {isActive ? t("finance.catStatusActive") : t("finance.catStatusInactive")}
                        </span>
                      </td>
                      <td className="p-3 text-end">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleToggleActive(cat._id, isActive)}
                            className="p-1.5 text-slate-500 dark:text-slate-300 hover:text-[#0D47A1] dark:hover:text-[#90CAF9] hover:bg-[#E3F2FD] dark:hover:bg-[#162C54] rounded-lg transition cursor-pointer"
                            title={
                              isActive
                                ? t("finance.catDeactivateTitle")
                                : t("finance.catActivateTitle")
                            }
                          >
                            {isActive ? (
                              <XCircle className="w-3.5 h-3.5" />
                            ) : (
                              <CheckCircle className="w-3.5 h-3.5" />
                            )}
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteCategory(cat._id)}
                            className="p-1.5 text-slate-400 hover:text-red-600 dark:hover:text-rose-400 hover:bg-red-50 dark:hover:bg-rose-950/50 rounded-lg transition cursor-pointer"
                            title={t("finance.deleteTitle")}
                          >
                            <Trash2 className="w-3.5 h-3.5" />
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
            {t("finance.catEmpty")}
          </div>
        )}
      </div>

      {/* CREATE CATEGORY MODAL */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-[#0F1F3D] rounded-2xl max-w-md w-full p-5 shadow-xl border border-[#90CAF9]/60 dark:border-[#1E3A6D] space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-[#1E3A6D] pb-2">
              <h3 className="font-bold text-sm text-[#0D47A1] dark:text-white flex items-center gap-2">
                <Plus className="w-4 h-4 text-[#2196F3] dark:text-[#64B5F6]" />
                <span>{t("finance.catModalTitle")}</span>
              </h3>
              <button
                type="button"
                onClick={() => setShowCreateModal(false)}
                className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 p-1 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateCategory} className="space-y-3 text-xs">
              <div>
                <label className="block text-slate-700 dark:text-slate-200 font-bold mb-1">
                  {t("finance.catTypeLabel")}
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setNewCat({ ...newCat, type: "income" })}
                    className={`py-2 rounded-xl font-bold flex items-center justify-center gap-1.5 border transition cursor-pointer ${
                      newCat.type === "income"
                        ? "bg-emerald-600 text-white border-emerald-600 shadow-xs"
                        : "bg-white dark:bg-[#0B1730] text-slate-600 dark:text-slate-300 border-slate-200 dark:border-[#244785] hover:bg-slate-50 dark:hover:bg-[#13264A]"
                    }`}
                  >
                    <TrendingUp className="w-3.5 h-3.5" />
                    <span>{t("finance.catFilterIncome")}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setNewCat({ ...newCat, type: "expense" })}
                    className={`py-2 rounded-xl font-bold flex items-center justify-center gap-1.5 border transition cursor-pointer ${
                      newCat.type === "expense"
                        ? "bg-rose-600 text-white border-rose-600 shadow-xs"
                        : "bg-white dark:bg-[#0B1730] text-slate-600 dark:text-slate-300 border-slate-200 dark:border-[#244785] hover:bg-slate-50 dark:hover:bg-[#13264A]"
                    }`}
                  >
                    <TrendingDown className="w-3.5 h-3.5" />
                    <span>{t("finance.catFilterExpense")}</span>
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-slate-700 dark:text-slate-200 font-bold mb-1">
                  {t("finance.catNameLabel")}
                </label>
                <input
                  type="text"
                  required
                  value={newCat.name}
                  onChange={(e) => setNewCat({ ...newCat, name: e.target.value })}
                  placeholder={t("finance.catNamePlaceholder")}
                  className="w-full p-2.5 border border-[#90CAF9]/60 dark:border-[#244785] rounded-xl bg-[#E3F2FD]/10 dark:bg-[#0B1730] text-slate-800 dark:text-slate-100 placeholder:text-slate-400 text-xs focus:outline-hidden focus:border-[#2196F3]"
                />
              </div>

              <div>
                <label className="block text-slate-700 dark:text-slate-200 font-bold mb-1">
                  {t("finance.catDescLabel")}
                </label>
                <textarea
                  rows={2}
                  value={newCat.description}
                  onChange={(e) => setNewCat({ ...newCat, description: e.target.value })}
                  placeholder={t("finance.catDescPlaceholder")}
                  className="w-full p-2.5 border border-[#90CAF9]/60 dark:border-[#244785] rounded-xl bg-[#E3F2FD]/10 dark:bg-[#0B1730] text-slate-800 dark:text-slate-100 placeholder:text-slate-400 text-xs focus:outline-hidden focus:border-[#2196F3]"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-slate-100 dark:border-[#1E3A6D]">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="btn-outline py-1.5 px-3 text-xs"
                >
                  {t("finance.cancelBtn")}
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="btn-primary py-1.5 px-4 text-xs flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
                >
                  <Check className="w-3.5 h-3.5" />
                  <span>{t("finance.catSaveBtn")}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
