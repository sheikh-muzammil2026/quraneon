"use client";
/* eslint-disable @next/next/no-img-element */

import { useState, useMemo } from "react";
import {
  Landmark,
  Plus,
  Edit3,
  Trash2,
  Eye,
  EyeOff,
  Globe2,
  Mail,
  Phone,
  Image as ImageIcon,
  Video,
  Upload,
  Loader2,
  X,
  Search,
  RefreshCw,
  CheckCircle2,
  Building,
  ExternalLink,
} from "lucide-react";
import { toast } from "react-toastify";
import { resolveApiMessage } from "@/lib/toast-utils";
import { buildApiUrl, buildClientAuthHeaders } from "@/lib/api-client";
import { triggerClientTagRevalidation } from "@/lib/client-cache";
import { useLanguage } from "@/context/LanguageContext";
import TrilingualField from "@/components/shared/TrilingualField";
import { getLocalizedText, getEditableField } from "@/lib/localized-content";

const COUNTRY_PRESETS = [
  { name: "Bangladesh", code: "BD", currency: "BDT" },
  { name: "United Kingdom", code: "GB", currency: "GBP" },
  { name: "United States", code: "US", currency: "USD" },
  { name: "Canada", code: "CA", currency: "CAD" },
  { name: "Saudi Arabia", code: "SA", currency: "SAR" },
  { name: "United Arab Emirates", code: "AE", currency: "AED" },
  { name: "Qatar", code: "QA", currency: "QAR" },
  { name: "Malaysia", code: "MY", currency: "MYR" },
  { name: "Australia", code: "AU", currency: "AUD" },
];

const SADAQAH_CATEGORIES = [
  { value: "General Sadaqah", labelKey: "sadaqahAdmin.catGeneral" },
  { value: "Orphan & Needy Student Fund", labelKey: "sadaqahAdmin.catOrphan" },
  { value: "Quran Distribution", labelKey: "sadaqahAdmin.catQuran" },
  { value: "Madrasah Infrastructure", labelKey: "sadaqahAdmin.catInfra" },
  { value: "Medical Aid", labelKey: "sadaqahAdmin.catMedical" },
  { value: "Zakah Fund", labelKey: "sadaqahAdmin.catZakah" },
];

const EMPTY_FORM = {
  accountTitleEn: "",
  accountTitleBn: "",
  accountTitleAr: "",
  bankNameEn: "",
  bankNameBn: "",
  bankNameAr: "",
  accountNameEn: "",
  accountNameBn: "",
  accountNameAr: "",
  accountNumber: "",
  branchNameEn: "",
  branchNameBn: "",
  branchNameAr: "",
  routingOrSwift: "",
  country: "Bangladesh",
  countryCode: "BD",
  currency: "BDT",
  email: "",
  phone: "",
  sadaqahCategory: "General Sadaqah",
  descriptionEn: "",
  descriptionBn: "",
  descriptionAr: "",
  imageUrl: "",
  imagePublicId: null,
  videoUrl: "",
  isActive: true,
  displayOrder: 0,
};

export default function AdminSadaqahClient({ initialAccounts = [] }) {
  const { lang, t, formatNumber } = useLanguage();

  const getCategoryLabel = (value) => {
    const found = SADAQAH_CATEGORIES.find((cat) => cat.value === value);
    return found ? t(found.labelKey) : value || t("sadaqahAdmin.catGeneral");
  };

  const [accounts, setAccounts] = useState(
    Array.isArray(initialAccounts) ? initialAccounts : []
  );
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [countryFilter, setCountryFilter] = useState("all");

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [busyId, setBusyId] = useState(null);

  const fetchAccounts = async () => {
    setLoading(true);
    try {
      const res = await fetch(buildApiUrl("/api/sadaqah"), {
        headers: buildClientAuthHeaders(),
        cache: "no-store",
      });
      const json = await res.json().catch(() => ({}));
      if (res.ok && json.success && Array.isArray(json.accounts)) {
        setAccounts(json.accounts);
      }
    } catch {
      toast.error(t("finance.serverError"));
    } finally {
      setLoading(false);
    }
  };

  const uniqueCountries = useMemo(() => {
    const set = new Set();
    accounts.forEach((a) => {
      if (a.country) set.add(a.country);
    });
    return Array.from(set);
  }, [accounts]);

  const filteredAccounts = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return accounts.filter((acc) => {
      if (countryFilter !== "all" && acc.country !== countryFilter) return false;
      if (!q) return true;
      const haystack = [
        acc.bankName,
        acc.accountTitle,
        acc.accountName,
        acc.accountNumber,
        acc.branchName,
        acc.country,
        acc.sadaqahCategory,
        acc.email,
        acc.translations?.en?.bankName,
        acc.translations?.bn?.bankName,
        acc.translations?.ar?.bankName,
        acc.translations?.en?.accountTitle,
        acc.translations?.bn?.accountTitle,
        acc.translations?.ar?.accountTitle,
        acc.translations?.en?.accountName,
        acc.translations?.bn?.accountName,
        acc.translations?.ar?.accountName,
        acc.translations?.en?.branchName,
        acc.translations?.bn?.branchName,
        acc.translations?.ar?.branchName,
        acc.translations?.en?.description,
        acc.translations?.bn?.description,
        acc.translations?.ar?.description,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [accounts, searchTerm, countryFilter]);

  const openCreateModal = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setModalOpen(true);
  };

  const openEditModal = (acc) => {
    setEditingId(acc._id);
    setForm({
      accountTitleEn: getEditableField(acc, "accountTitle", "en") || getEditableField(acc, "bankName", "en"),
      accountTitleBn: getEditableField(acc, "accountTitle", "bn"),
      accountTitleAr: getEditableField(acc, "accountTitle", "ar"),
      bankNameEn: getEditableField(acc, "bankName", "en"),
      bankNameBn: getEditableField(acc, "bankName", "bn"),
      bankNameAr: getEditableField(acc, "bankName", "ar"),
      accountNameEn: getEditableField(acc, "accountName", "en"),
      accountNameBn: getEditableField(acc, "accountName", "bn"),
      accountNameAr: getEditableField(acc, "accountName", "ar"),
      accountNumber: acc.accountNumber || "",
      branchNameEn: getEditableField(acc, "branchName", "en"),
      branchNameBn: getEditableField(acc, "branchName", "bn"),
      branchNameAr: getEditableField(acc, "branchName", "ar"),
      routingOrSwift: acc.routingOrSwift || "",
      country: acc.country || "",
      countryCode: acc.countryCode || "",
      currency: acc.currency || "USD",
      email: acc.email || "",
      phone: acc.phone || "",
      sadaqahCategory: acc.sadaqahCategory || "General Sadaqah",
      descriptionEn: getEditableField(acc, "description", "en"),
      descriptionBn: getEditableField(acc, "description", "bn"),
      descriptionAr: getEditableField(acc, "description", "ar"),
      imageUrl: acc.imageUrl || "",
      imagePublicId: acc.imagePublicId || null,
      videoUrl: acc.videoUrl || "",
      isActive: acc.isActive !== false,
      displayOrder: Number(acc.displayOrder || 0),
    });
    setModalOpen(true);
  };

  const handleCountryPresetChange = (countryName) => {
    const preset = COUNTRY_PRESETS.find((c) => c.name === countryName);
    setForm((prev) => ({
      ...prev,
      country: countryName,
      countryCode: preset ? preset.code : prev.countryCode,
      currency: preset ? preset.currency : prev.currency,
    }));
  };

  const handleImageFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      toast.error(t("sadaqahAdmin.imageTooLarge"));
      return;
    }
    setUploadingImage(true);
    try {
      const dataUri = await new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result || ""));
        reader.onerror = () => reject(new Error("Read failed"));
        reader.readAsDataURL(file);
      });
      const res = await fetch(buildApiUrl("/api/sadaqah/upload-image"), {
        method: "POST",
        headers: buildClientAuthHeaders(),
        body: JSON.stringify({
          fileData: dataUri,
          fileName: file.name,
          fileSize: file.size,
        }),
      });
      const json = await res.json().catch(() => ({}));
      if (res.ok && json.success && json.url) {
        setForm((prev) => ({
          ...prev,
          imageUrl: json.url,
          imagePublicId: json.publicId || null,
        }));
        toast.success(t("sadaqahAdmin.imageUploaded"));
      } else {
        toast.error(resolveApiMessage(json.message, t("finance.serverError"), t));
      }
    } catch {
      toast.error(t("finance.serverError"));
    } finally {
      setUploadingImage(false);
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    const bankNameEn = form.bankNameEn.trim();
    const accountTitleEn = form.accountTitleEn.trim() || bankNameEn;
    if (!bankNameEn || !form.country.trim()) {
      toast.error(t("sadaqahAdmin.requiredFields"));
      return;
    }

    const payload = {
      accountTitle: accountTitleEn,
      bankName: bankNameEn,
      accountName: form.accountNameEn.trim(),
      accountNumber: form.accountNumber.trim(),
      branchName: form.branchNameEn.trim(),
      routingOrSwift: form.routingOrSwift.trim(),
      country: form.country.trim(),
      countryCode: form.countryCode.trim(),
      currency: form.currency.trim(),
      email: form.email.trim(),
      phone: form.phone.trim(),
      sadaqahCategory: form.sadaqahCategory,
      description: form.descriptionEn.trim(),
      imageUrl: form.imageUrl.trim(),
      imagePublicId: form.imagePublicId || null,
      videoUrl: form.videoUrl.trim(),
      isActive: form.isActive,
      displayOrder: Number(form.displayOrder || 0),
      translations: {
        en: {
          accountTitle: accountTitleEn,
          bankName: bankNameEn,
          accountName: form.accountNameEn.trim(),
          branchName: form.branchNameEn.trim(),
          description: form.descriptionEn.trim(),
        },
        bn: {
          accountTitle: form.accountTitleBn.trim(),
          bankName: form.bankNameBn.trim(),
          accountName: form.accountNameBn.trim(),
          branchName: form.branchNameBn.trim(),
          description: form.descriptionBn.trim(),
        },
        ar: {
          accountTitle: form.accountTitleAr.trim(),
          bankName: form.bankNameAr.trim(),
          accountName: form.accountNameAr.trim(),
          branchName: form.branchNameAr.trim(),
          description: form.descriptionAr.trim(),
        },
      },
    };

    setSaving(true);
    try {
      const endpoint = editingId ? `/api/sadaqah/${editingId}` : "/api/sadaqah";
      const method = editingId ? "PATCH" : "POST";
      const res = await fetch(buildApiUrl(endpoint), {
        method,
        headers: buildClientAuthHeaders(),
        body: JSON.stringify(payload),
      });
      const json = await res.json().catch(() => ({}));
      if (res.ok && json.success) {
        toast.success(editingId ? t("sadaqahAdmin.updatedToast") : t("sadaqahAdmin.createdToast"));
        setModalOpen(false);
        await triggerClientTagRevalidation(["sadaqah"]);
        await fetchAccounts();
      } else {
        toast.error(resolveApiMessage(json.message, t("finance.serverError"), t));
      }
    } catch {
      toast.error(t("finance.serverError"));
    } finally {
      setSaving(false);
    }
  };

  const handleToggleActive = async (acc) => {
    setBusyId(acc._id);
    try {
      const res = await fetch(buildApiUrl(`/api/sadaqah/${acc._id}`), {
        method: "PATCH",
        headers: buildClientAuthHeaders(),
        body: JSON.stringify({ isActive: !acc.isActive }),
      });
      const json = await res.json().catch(() => ({}));
      if (res.ok && json.success) {
        setAccounts((prev) =>
          prev.map((item) =>
            item._id === acc._id ? { ...item, isActive: !acc.isActive } : item
          )
        );
        await triggerClientTagRevalidation(["sadaqah"]);
        toast.success(t("sadaqahAdmin.statusUpdated"));
      }
    } catch {
      toast.error(t("finance.serverError"));
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (acc) => {
    setBusyId(acc._id);
    try {
      const res = await fetch(buildApiUrl(`/api/sadaqah/${acc._id}`), {
        method: "DELETE",
        headers: buildClientAuthHeaders(),
      });
      const json = await res.json().catch(() => ({}));
      if (res.ok && json.success) {
        setAccounts((prev) => prev.filter((item) => item._id !== acc._id));
        await triggerClientTagRevalidation(["sadaqah"]);
        toast.success(t("sadaqahAdmin.deletedToast"));
      } else {
        toast.error(resolveApiMessage(json.message, t("finance.serverError"), t));
      }
    } catch {
      toast.error(t("finance.serverError"));
    } finally {
      setBusyId(null);
    }
  };

  const activeCount = accounts.filter((a) => a.isActive !== false).length;

  return (
    <div className="space-y-6 font-bornomala pb-10">
      {/* Header Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#072B66] via-[#0D47A1] to-[#1565C0] p-6 sm:p-7 text-white shadow-[0_18px_40px_-15px_rgba(13,71,161,0.26)] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-lattice-dark opacity-70"
        />
        <div className="relative z-10 space-y-1.5">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 border border-white/20 px-3 py-0.5 text-[11px] font-bold text-[#E3F2FD]">
            <Landmark className="w-3.5 h-3.5 text-[#90CAF9]" />
            <span>{t("sadaqahAdmin.badge")}</span>
          </span>
          <h1 className="text-xl sm:text-2xl font-black text-white">
            {t("sadaqahAdmin.title")}
          </h1>
          <p className="text-xs text-[#E3F2FD]/85 max-w-2xl">
            {t("sadaqahAdmin.subtitle")}
          </p>
        </div>

        <div className="relative z-10 flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={fetchAccounts}
            disabled={loading}
            className="inline-flex items-center gap-1.5 rounded-xl bg-white/15 hover:bg-white/25 border border-white/25 px-3.5 py-2 text-xs font-bold text-white transition cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
            <span>{t("finance.repRefreshBtn")}</span>
          </button>
          <button
            type="button"
            onClick={openCreateModal}
            className="inline-flex items-center gap-1.5 rounded-xl bg-white text-[#072B66] hover:bg-[#E3F2FD] px-4 py-2 text-xs font-extrabold shadow-sm transition cursor-pointer"
          >
            <Plus className="w-4 h-4 text-[#2196F3]" />
            <span>{t("sadaqahAdmin.addBtn")}</span>
          </button>
        </div>
      </div>

      {/* KPI Row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="rounded-2xl bg-white dark:bg-[#0F1F3D] border border-[#90CAF9]/70 dark:border-[#1E3A6D] p-4 flex items-center justify-between">
          <div>
            <span className="text-xs font-bold text-slate-500 dark:text-slate-300">
              {t("sadaqahAdmin.kpiTotal")}
            </span>
            <h3 className="text-2xl font-black text-[#0D47A1] dark:text-[#90CAF9] mt-0.5">
              {formatNumber(accounts.length)}
            </h3>
          </div>
          <div className="w-11 h-11 rounded-2xl bg-[#E3F2FD] dark:bg-[#13264A] text-[#0D47A1] dark:text-[#90CAF9] flex items-center justify-center">
            <Building className="w-5 h-5" />
          </div>
        </div>
        <div className="rounded-2xl bg-white dark:bg-[#0F1F3D] border border-emerald-200 dark:border-emerald-800/60 p-4 flex items-center justify-between">
          <div>
            <span className="text-xs font-bold text-slate-500 dark:text-slate-300">
              {t("sadaqahAdmin.kpiActive")}
            </span>
            <h3 className="text-2xl font-black text-emerald-700 dark:text-emerald-400 mt-0.5">
              {formatNumber(activeCount)}
            </h3>
          </div>
          <div className="w-11 h-11 rounded-2xl bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
            <CheckCircle2 className="w-5 h-5" />
          </div>
        </div>
        <div className="rounded-2xl bg-white dark:bg-[#0F1F3D] border border-[#90CAF9]/70 dark:border-[#1E3A6D] p-4 flex items-center justify-between">
          <div>
            <span className="text-xs font-bold text-slate-500 dark:text-slate-300">
              {t("sadaqahAdmin.kpiCountries")}
            </span>
            <h3 className="text-2xl font-black text-[#072B66] dark:text-white mt-0.5">
              {formatNumber(uniqueCountries.length)}
            </h3>
          </div>
          <div className="w-11 h-11 rounded-2xl bg-[#E3F2FD] dark:bg-[#13264A] text-[#2196F3] flex items-center justify-center">
            <Globe2 className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="rounded-2xl bg-white dark:bg-[#0F1F3D] border border-[#90CAF9]/60 dark:border-[#1E3A6D] p-4 flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute start-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder={t("sadaqahAdmin.searchPlaceholder")}
            className="w-full ps-9 pe-3 py-2 rounded-xl border border-[#90CAF9]/60 dark:border-[#244785] bg-[#F8FBFF] dark:bg-[#0B1730] text-xs text-slate-800 dark:text-slate-100 focus:outline-none focus:border-[#2196F3]"
          />
        </div>
        <select
          value={countryFilter}
          onChange={(e) => setCountryFilter(e.target.value)}
          className="px-3 py-2 rounded-xl border border-[#90CAF9]/60 dark:border-[#244785] bg-white dark:bg-[#0B1730] text-xs font-bold text-[#072B66] dark:text-slate-100"
        >
          <option value="all">{t("sadaqahAdmin.allCountries")}</option>
          {uniqueCountries.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
      </div>

      {/* Accounts Grid */}
      {filteredAccounts.length === 0 ? (
        <div className="rounded-3xl bg-white dark:bg-[#0F1F3D] border border-dashed border-[#90CAF9] dark:border-[#244785] p-12 text-center space-y-2">
          <Landmark className="w-9 h-9 text-[#90CAF9] mx-auto" />
          <p className="text-sm font-bold text-[#0D47A1] dark:text-[#90CAF9]">
            {t("sadaqahAdmin.emptyTitle")}
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {t("sadaqahAdmin.emptyDesc")}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {filteredAccounts.map((acc) => {
            const localizedBankName = getLocalizedText(acc, "bankName", lang, acc.bankName);
            const localizedAccountTitle = getLocalizedText(
              acc,
              "accountTitle",
              lang,
              localizedBankName
            );
            const localizedAccountName = getLocalizedText(acc, "accountName", lang, acc.accountName);
            const localizedBranchName = getLocalizedText(acc, "branchName", lang, acc.branchName);
            const displayHeading = localizedAccountTitle || localizedBankName;
            const showSubBankName =
              localizedBankName &&
              localizedAccountTitle &&
              localizedBankName.toLowerCase() !== localizedAccountTitle.toLowerCase();

            return (
              <div
                key={acc._id}
                className={`rounded-3xl bg-white dark:bg-[#0F1F3D] border p-5 shadow-xs space-y-4 transition ${
                  acc.isActive !== false
                    ? "border-[#90CAF9]/75 dark:border-[#1E3A6D]"
                    : "border-slate-200 dark:border-slate-800 opacity-70"
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="inline-flex items-center gap-1 rounded-full bg-[#0D47A1] text-white px-2.5 py-0.5 text-[10px] font-extrabold">
                        <Globe2 className="w-3 h-3 text-[#90CAF9]" />
                        <span>
                          {acc.country}
                          {acc.countryCode ? ` (${acc.countryCode})` : ""}
                        </span>
                      </span>
                      <span className="rounded-full bg-[#E3F2FD] dark:bg-[#162C54] text-[#0D47A1] dark:text-[#90CAF9] px-2.5 py-0.5 text-[10px] font-bold">
                        {getCategoryLabel(acc.sadaqahCategory)}
                      </span>
                      <span className="rounded-full bg-slate-100 dark:bg-[#13264A] text-slate-600 dark:text-slate-300 px-2 py-0.5 text-[10px] font-mono font-bold">
                        {acc.currency || "USD"}
                      </span>
                    </div>
                    <h3 className="text-base font-extrabold text-[#072B66] dark:text-white pt-1">
                      {displayHeading}
                    </h3>
                    {showSubBankName && (
                      <p className="text-[11px] text-[#0D47A1] dark:text-[#90CAF9] font-bold">
                        {localizedBankName}
                      </p>
                    )}
                    {localizedAccountName && (
                      <p className="text-xs text-slate-600 dark:text-slate-300 font-semibold">
                        {localizedAccountName}
                      </p>
                    )}
                  </div>

                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      disabled={busyId === acc._id}
                      onClick={() => handleToggleActive(acc)}
                      className="p-1.5 rounded-lg text-slate-500 hover:text-[#0D47A1] hover:bg-[#E3F2FD] dark:hover:bg-[#162C54] transition cursor-pointer"
                      title={acc.isActive !== false ? t("sadaqahAdmin.hideBtn") : t("sadaqahAdmin.showBtn")}
                    >
                      {acc.isActive !== false ? (
                        <Eye className="w-4 h-4 text-emerald-600" />
                      ) : (
                        <EyeOff className="w-4 h-4 text-slate-400" />
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => openEditModal(acc)}
                      className="p-1.5 rounded-lg text-[#0D47A1] dark:text-[#90CAF9] hover:bg-[#E3F2FD] dark:hover:bg-[#162C54] transition cursor-pointer"
                      title={t("common.edit")}
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      disabled={busyId === acc._id}
                      onClick={() => handleDelete(acc)}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/50 transition cursor-pointer"
                      title={t("common.delete")}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div className="rounded-2xl bg-[#F4F9FF] dark:bg-[#13264A] border border-[#90CAF9]/50 dark:border-[#244785] p-3 text-xs space-y-1">
                  {acc.accountNumber && (
                    <p>
                      <span className="text-slate-500 dark:text-slate-400">{t("donation.accountNumberLabel")}: </span>
                      <span dir="ltr" className="font-mono font-extrabold text-[#0D47A1] dark:text-[#90CAF9]">
                        {acc.accountNumber}
                      </span>
                    </p>
                  )}
                  {localizedBranchName && (
                    <p>
                      <span className="text-slate-500 dark:text-slate-400">{t("donation.branchNameLabel")}: </span>
                      <span className="font-semibold text-slate-700 dark:text-slate-200">{localizedBranchName}</span>
                    </p>
                  )}
                  {acc.routingOrSwift && (
                    <p>
                      <span className="text-slate-500 dark:text-slate-400">{t("sadaqahAdmin.routingSwiftLabel")}: </span>
                      <span dir="ltr" className="font-mono font-semibold text-slate-700 dark:text-slate-200">
                        {acc.routingOrSwift}
                      </span>
                    </p>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-3 text-[11px] text-slate-600 dark:text-slate-300">
                  {acc.email && (
                    <span dir="ltr" className="inline-flex items-center gap-1">
                      <Mail className="w-3.5 h-3.5 text-[#2196F3]" />
                      {acc.email}
                    </span>
                  )}
                  {acc.phone && (
                    <span dir="ltr" className="inline-flex items-center gap-1">
                      <Phone className="w-3.5 h-3.5 text-emerald-600" />
                      {acc.phone}
                    </span>
                  )}
                </div>

                {(acc.imageUrl || acc.videoUrl) && (
                  <div className="flex items-center gap-3 pt-1">
                    {acc.imageUrl && (
                      <img
                        src={acc.imageUrl}
                        alt={displayHeading}
                        className="w-16 h-12 rounded-xl object-cover border border-[#90CAF9]/60"
                      />
                    )}
                    {acc.videoUrl && (
                      <a
                        href={acc.videoUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 text-xs font-bold text-[#2196F3] hover:underline"
                      >
                        <Video className="w-4 h-4" />
                        <span>{t("sadaqahAdmin.watchVideoLink")}</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Create / Edit Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 bg-[#072B66]/70 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => {
            if (!saving) setModalOpen(false);
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white dark:bg-[#0F1F3D] rounded-3xl max-w-2xl w-full p-6 shadow-2xl border border-[#90CAF9]/75 dark:border-[#1E3A6D] space-y-4 max-h-[92vh] overflow-y-auto"
          >
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-[#1E3A6D] pb-3">
              <h3 className="text-sm font-extrabold text-[#072B66] dark:text-white flex items-center gap-2">
                <Landmark className="w-4 h-4 text-[#2196F3]" />
                <span>{editingId ? t("sadaqahAdmin.editModalTitle") : t("sadaqahAdmin.addModalTitle")}</span>
              </h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="text-slate-400 hover:text-slate-700 p-1 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-3 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="sm:col-span-1">
                  <label className="block font-bold text-[#0D47A1] dark:text-[#90CAF9] mb-1">
                    {t("sadaqahAdmin.countryLabel")} *
                  </label>
                  <input
                    list="country-preset-list"
                    required
                    value={form.country}
                    onChange={(e) => handleCountryPresetChange(e.target.value)}
                    placeholder={t("sadaqahAdmin.countryPh")}
                    className="w-full p-2.5 rounded-xl border border-[#90CAF9]/70 dark:border-[#244785] bg-[#F8FBFF] dark:bg-[#0B1730] text-slate-800 dark:text-slate-100"
                  />
                  <datalist id="country-preset-list">
                    {COUNTRY_PRESETS.map((c) => (
                      <option key={c.code} value={c.name} />
                    ))}
                  </datalist>
                </div>
                <div>
                  <label className="block font-bold text-[#0D47A1] dark:text-[#90CAF9] mb-1">
                    {t("sadaqahAdmin.countryCodeLabel")}
                  </label>
                  <input
                    type="text"
                    maxLength={3}
                    dir="ltr"
                    value={form.countryCode}
                    onChange={(e) => setForm({ ...form, countryCode: e.target.value.toUpperCase() })}
                    placeholder={t("sadaqahAdmin.countryCodePh")}
                    className="w-full p-2.5 rounded-xl border border-[#90CAF9]/70 dark:border-[#244785] bg-[#F8FBFF] dark:bg-[#0B1730] font-mono uppercase text-slate-800 dark:text-slate-100"
                  />
                </div>
                <div>
                  <label className="block font-bold text-[#0D47A1] dark:text-[#90CAF9] mb-1">
                    {t("payroll.currencyLabel")}
                  </label>
                  <input
                    type="text"
                    dir="ltr"
                    value={form.currency}
                    onChange={(e) => setForm({ ...form, currency: e.target.value.toUpperCase() })}
                    placeholder={t("sadaqahAdmin.currencyPh")}
                    className="w-full p-2.5 rounded-xl border border-[#90CAF9]/70 dark:border-[#244785] bg-[#F8FBFF] dark:bg-[#0B1730] font-mono uppercase text-slate-800 dark:text-slate-100"
                  />
                </div>
              </div>

              <TrilingualField
                label={t("donation.bankNameLabel")}
                required
                valueEn={form.bankNameEn}
                valueBn={form.bankNameBn}
                valueAr={form.bankNameAr}
                onChangeEn={(val) => setForm((prev) => ({ ...prev, bankNameEn: val }))}
                onChangeBn={(val) => setForm((prev) => ({ ...prev, bankNameBn: val }))}
                onChangeAr={(val) => setForm((prev) => ({ ...prev, bankNameAr: val }))}
                placeholderEn="e.g., Islami Bank Bangladesh PLC"
                placeholderBn="যেমন: ইসলামী ব্যাংক বাংলাদেশ পিএলসি"
                placeholderAr="مثال: البنك الإسلامي بنغلاديش"
              />

              <TrilingualField
                label={t("sadaqahAdmin.accountTitleLabel")}
                valueEn={form.accountTitleEn}
                valueBn={form.accountTitleBn}
                valueAr={form.accountTitleAr}
                onChangeEn={(val) => setForm((prev) => ({ ...prev, accountTitleEn: val }))}
                onChangeBn={(val) => setForm((prev) => ({ ...prev, accountTitleBn: val }))}
                onChangeAr={(val) => setForm((prev) => ({ ...prev, accountTitleAr: val }))}
                placeholderEn="e.g., UK Charity Bank Account"
                placeholderBn="যেমন: যুক্তরাজ্য সাদাকাহ ব্যাংক অ্যাকাউন্ট"
                placeholderAr="مثال: حساب الصدقة البنكي في المملكة المتحدة"
              />

              <div>
                <label className="block font-bold text-[#0D47A1] dark:text-[#90CAF9] mb-1">
                  {t("sadaqahAdmin.fundCategoryLabel")}
                </label>
                <select
                  value={form.sadaqahCategory}
                  onChange={(e) => setForm((prev) => ({ ...prev, sadaqahCategory: e.target.value }))}
                  className="w-full p-2.5 rounded-xl border border-[#90CAF9]/70 dark:border-[#244785] bg-[#F8FBFF] dark:bg-[#0B1730] text-slate-800 dark:text-slate-100"
                >
                  {SADAQAH_CATEGORIES.map((cat) => (
                    <option key={cat.value} value={cat.value}>
                      {t(cat.labelKey)}
                    </option>
                  ))}
                </select>
              </div>

              <TrilingualField
                label={t("donation.accountNameLabel")}
                valueEn={form.accountNameEn}
                valueBn={form.accountNameBn}
                valueAr={form.accountNameAr}
                onChangeEn={(val) => setForm((prev) => ({ ...prev, accountNameEn: val }))}
                onChangeBn={(val) => setForm((prev) => ({ ...prev, accountNameBn: val }))}
                onChangeAr={(val) => setForm((prev) => ({ ...prev, accountNameAr: val }))}
                placeholderEn="e.g., Quraneon International Islamic Institute"
                placeholderBn="যেমন: কুরআনিয়ন ইন্টারন্যাশনাল ইসলামিক ইনস্টিটিউট"
                placeholderAr="مثال: معهد قرآنيون الإسلامي الدولي"
              />

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-[#0D47A1] dark:text-[#90CAF9] mb-1">
                    {t("donation.accountNumberLabel")}
                  </label>
                  <input
                    type="text"
                    dir="ltr"
                    value={form.accountNumber}
                    onChange={(e) => setForm((prev) => ({ ...prev, accountNumber: e.target.value }))}
                    placeholder={t("sadaqahAdmin.accountNumberPh")}
                    className="w-full p-2.5 rounded-xl border border-[#90CAF9]/70 dark:border-[#244785] bg-[#F8FBFF] dark:bg-[#0B1730] font-mono text-slate-800 dark:text-slate-100"
                  />
                </div>
                <div>
                  <label className="block font-bold text-[#0D47A1] dark:text-[#90CAF9] mb-1">
                    {t("sadaqahAdmin.routingSwiftLabel")}
                  </label>
                  <input
                    type="text"
                    dir="ltr"
                    value={form.routingOrSwift}
                    onChange={(e) => setForm((prev) => ({ ...prev, routingOrSwift: e.target.value }))}
                    placeholder={t("sadaqahAdmin.routingSwiftPh")}
                    className="w-full p-2.5 rounded-xl border border-[#90CAF9]/70 dark:border-[#244785] bg-[#F8FBFF] dark:bg-[#0B1730] font-mono text-slate-800 dark:text-slate-100"
                  />
                </div>
              </div>

              <TrilingualField
                label={t("donation.branchNameLabel")}
                valueEn={form.branchNameEn}
                valueBn={form.branchNameBn}
                valueAr={form.branchNameAr}
                onChangeEn={(val) => setForm((prev) => ({ ...prev, branchNameEn: val }))}
                onChangeBn={(val) => setForm((prev) => ({ ...prev, branchNameBn: val }))}
                onChangeAr={(val) => setForm((prev) => ({ ...prev, branchNameAr: val }))}
                placeholderEn="e.g., Motijheel Corporate Branch"
                placeholderBn="যেমন: মতিঝিল কর্পোরেট শাখা"
                placeholderAr="مثال: فرع موتيجهيل الرئيسي"
              />

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-[#0D47A1] dark:text-[#90CAF9] mb-1">
                    {t("sadaqahAdmin.emailLabel")}
                  </label>
                  <input
                    type="email"
                    dir="ltr"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    placeholder={t("placeholders.email")}
                    className="w-full p-2.5 rounded-xl border border-[#90CAF9]/70 dark:border-[#244785] bg-[#F8FBFF] dark:bg-[#0B1730] text-slate-800 dark:text-slate-100"
                  />
                </div>
                <div>
                  <label className="block font-bold text-[#0D47A1] dark:text-[#90CAF9] mb-1">
                    {t("sadaqahAdmin.phoneLabel")}
                  </label>
                  <input
                    type="text"
                    dir="ltr"
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    placeholder="+880 1XXX-XXXXXX"
                    className="w-full p-2.5 rounded-xl border border-[#90CAF9]/70 dark:border-[#244785] bg-[#F8FBFF] dark:bg-[#0B1730] text-slate-800 dark:text-slate-100"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-[#0D47A1] dark:text-[#90CAF9] mb-1">
                    {t("sadaqahAdmin.imageLabel")}
                  </label>
                  <div className="flex items-center gap-2">
                    <label className="inline-flex items-center gap-1.5 rounded-xl bg-[#E3F2FD] dark:bg-[#162C54] hover:bg-[#0D47A1] text-[#0D47A1] dark:text-[#90CAF9] hover:text-white px-3 py-2 font-bold cursor-pointer transition shrink-0">
                      {uploadingImage ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <Upload className="w-3.5 h-3.5" />
                      )}
                      <span>{t("sadaqahAdmin.uploadImageBtn")}</span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleImageFileChange}
                        className="hidden"
                      />
                    </label>
                    <input
                      type="url"
                      dir="ltr"
                      value={form.imageUrl}
                      onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
                      placeholder="https://..."
                      className="flex-1 p-2 rounded-xl border border-[#90CAF9]/70 dark:border-[#244785] bg-[#F8FBFF] dark:bg-[#0B1730] text-slate-800 dark:text-slate-100"
                    />
                  </div>
                  {form.imageUrl && (
                    <div className="mt-2 flex items-center gap-2">
                      <img
                        src={form.imageUrl}
                        alt="Preview"
                        className="w-14 h-10 rounded-lg object-cover border border-[#90CAF9]/60"
                      />
                      <span className="text-[10px] text-emerald-600 dark:text-emerald-400 inline-flex items-center gap-1 font-bold">
                        <ImageIcon className="w-3 h-3" />
                        {t("sadaqahAdmin.imageAttached")}
                      </span>
                    </div>
                  )}
                </div>
                <div>
                  <label className="block font-bold text-[#0D47A1] dark:text-[#90CAF9] mb-1">
                    {t("sadaqahAdmin.videoUrlLabel")}
                  </label>
                  <input
                    type="url"
                    dir="ltr"
                    value={form.videoUrl}
                    onChange={(e) => setForm({ ...form, videoUrl: e.target.value })}
                    placeholder="https://youtube.com/watch?v=..."
                    className="w-full p-2.5 rounded-xl border border-[#90CAF9]/70 dark:border-[#244785] bg-[#F8FBFF] dark:bg-[#0B1730] text-slate-800 dark:text-slate-100"
                  />
                </div>
              </div>

              <TrilingualField
                label={t("sadaqahAdmin.descriptionLabel")}
                as="textarea"
                rows={2}
                valueEn={form.descriptionEn}
                valueBn={form.descriptionBn}
                valueAr={form.descriptionAr}
                onChangeEn={(val) => setForm((prev) => ({ ...prev, descriptionEn: val }))}
                onChangeBn={(val) => setForm((prev) => ({ ...prev, descriptionBn: val }))}
                onChangeAr={(val) => setForm((prev) => ({ ...prev, descriptionAr: val }))}
                placeholderEn="Write donor guidance or fund impact summary..."
                placeholderBn="দাতাদের জন্য নির্দেশনা বা ফান্ডের বিবরণ লিখুন..."
                placeholderAr="اكتب إرشادات المتبرعين أو ملخص أثر الصندوق..."
              />

              <div className="flex items-center justify-between pt-2 border-t border-slate-100 dark:border-[#1E3A6D]">
                <label className="inline-flex items-center gap-2 font-bold text-slate-700 dark:text-slate-200 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.isActive}
                    onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
                    className="rounded border-[#90CAF9]"
                  />
                  <span>{t("sadaqahAdmin.activeOnPublicLabel")}</span>
                </label>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setModalOpen(false)}
                    disabled={saving}
                    className="btn-outline py-2 px-4 text-xs cursor-pointer"
                  >
                    {t("common.cancel")}
                  </button>
                  <button
                    type="submit"
                    disabled={saving}
                    className="btn-primary py-2 px-5 text-xs inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
                  >
                    {saving && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                    <span>{editingId ? t("common.save") : t("sadaqahAdmin.createBtn")}</span>
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
