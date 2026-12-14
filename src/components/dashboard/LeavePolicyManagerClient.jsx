"use client";

import { useState } from "react";
import {
  FileText,
  Plus,
  Trash2,
  ArrowUp,
  ArrowDown,
  Save,
  RotateCcw,
  Clock,
  ShieldAlert,
  Users,
  CheckCircle2,
  Info,
  Calendar,
  Pencil,
  Check,
  X,
  Eye,
  EyeOff,
  Loader2,
  AlertTriangle,
} from "lucide-react";
import { toast } from "react-toastify";
import { resolveApiMessage } from "@/lib/toast-utils";
import { buildApiUrl, buildClientAuthHeaders } from "@/lib/api-client";
import { triggerClientTagRevalidation } from "@/lib/client-cache";
import {
  DEFAULT_LEAVE_POLICY,
  LEAVE_RULE_CATEGORIES,
  LEAVE_RULE_TONES,
  normalizeLeavePolicy,
} from "@/lib/leave-policy-defaults";
import { useLanguage } from "@/context/LanguageContext";

const TONE_STYLES = {
  blue: {
    card: "bg-white dark:bg-[#0F1F3D] border-[#90CAF9]/70 dark:border-[#1E3A6D]",
    title: "text-[#0D47A1] dark:text-[#90CAF9]",
    icon: "text-[#2196F3] dark:text-[#64B5F6]",
    badge:
      "bg-[#E3F2FD] dark:bg-[#162C54] text-[#0D47A1] dark:text-[#90CAF9] border-[#90CAF9]/70 dark:border-[#244785]",
  },
  rose: {
    card: "bg-rose-50/40 dark:bg-rose-950/30 border-rose-200 dark:border-rose-800/60",
    title: "text-rose-800 dark:text-rose-300",
    icon: "text-rose-600 dark:text-rose-400",
    badge:
      "bg-rose-50 dark:bg-rose-950/50 text-rose-700 dark:text-rose-300 border-rose-200 dark:border-rose-800/60",
  },
  emerald: {
    card: "bg-emerald-50/40 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-800/60",
    title: "text-emerald-800 dark:text-emerald-300",
    icon: "text-emerald-600 dark:text-emerald-400",
    badge:
      "bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800/60",
  },
  amber: {
    card: "bg-amber-50/40 dark:bg-amber-950/30 border-amber-200 dark:border-amber-800/60",
    title: "text-amber-800 dark:text-amber-300",
    icon: "text-amber-600 dark:text-amber-400",
    badge:
      "bg-amber-50 dark:bg-amber-950/50 text-amber-800 dark:text-amber-300 border-amber-200 dark:border-amber-800/60",
  },
};

const CATEGORY_KEY_MAP = {
  notice: "leavePolicy.catNotice",
  emergency: "leavePolicy.catEmergency",
  quota: "leavePolicy.catQuota",
  late: "leavePolicy.catLate",
  substitute: "leavePolicy.catSubstitute",
  approval: "leavePolicy.catApproval",
  general: "leavePolicy.catGeneral",
};

const TONE_KEY_MAP = {
  blue: "leavePolicy.toneBlue",
  rose: "leavePolicy.toneRose",
  emerald: "leavePolicy.toneEmerald",
  amber: "leavePolicy.toneAmber",
};

function getRuleIcon(category) {
  switch (category) {
    case "notice":
    case "late":
      return Clock;
    case "emergency":
      return ShieldAlert;
    case "substitute":
      return Users;
    case "approval":
      return CheckCircle2;
    case "quota":
      return Calendar;
    default:
      return Info;
  }
}

export default function LeavePolicyManagerClient({
  initialPolicy = null,
  readOnly = false,
  onPolicySaved = null,
}) {
  const { t, formatNumber, formatDate } = useLanguage();
  const [policy, setPolicy] = useState(() => normalizeLeavePolicy(initialPolicy));
  const [saving, setSaving] = useState(false);
  const [editingRuleId, setEditingRuleId] = useState(null);
  const [editDraft, setEditDraft] = useState(null);

  const [newRuleOpen, setNewRuleOpen] = useState(false);
  const [newRule, setNewRule] = useState({
    title: "",
    description: "",
    category: "general",
    tone: "blue",
    isActive: true,
  });

  const updateLimit = (field, value) => {
    setPolicy((prev) => ({
      ...prev,
      limits: {
        ...prev.limits,
        [field]: value,
      },
    }));
  };

  const handleAddRule = (e) => {
    e.preventDefault();
    if (!newRule.title.trim() || !newRule.description.trim()) {
      toast.error(t("leavePolicy.errTitleDescReq"));
      return;
    }

    const created = {
      id: `rule-${Date.now()}`,
      order: policy.rules.length + 1,
      title: newRule.title.trim(),
      description: newRule.description.trim(),
      category: newRule.category,
      tone: newRule.tone,
      isActive: true,
    };

    setPolicy((prev) => ({
      ...prev,
      rules: [...prev.rules, created],
    }));

    setNewRule({
      title: "",
      description: "",
      category: "general",
      tone: "blue",
      isActive: true,
    });
    setNewRuleOpen(false);
    toast.info(t("leavePolicy.ruleAddedInfo"));
  };

  const startEditRule = (rule) => {
    setEditingRuleId(rule.id);
    setEditDraft({ ...rule });
  };

  const cancelEditRule = () => {
    setEditingRuleId(null);
    setEditDraft(null);
  };

  const commitEditRule = () => {
    if (!editDraft || !editDraft.title.trim() || !editDraft.description.trim()) {
      toast.error(t("leavePolicy.errEmptyEdit"));
      return;
    }
    setPolicy((prev) => ({
      ...prev,
      rules: prev.rules.map((r) =>
        r.id === editingRuleId
          ? {
              ...r,
              title: editDraft.title.trim(),
              description: editDraft.description.trim(),
              category: editDraft.category,
              tone: editDraft.tone,
              isActive: editDraft.isActive,
            }
          : r
      ),
    }));
    setEditingRuleId(null);
    setEditDraft(null);
  };

  const handleMoveRule = (index, direction) => {
    const targetIndex = index + direction;
    if (targetIndex < 0 || targetIndex >= policy.rules.length) return;
    setPolicy((prev) => {
      const next = [...prev.rules];
      const [moved] = next.splice(index, 1);
      next.splice(targetIndex, 0, moved);
      return {
        ...prev,
        rules: next.map((r, i) => ({ ...r, order: i + 1 })),
      };
    });
  };

  const handleToggleRuleActive = (ruleId) => {
    setPolicy((prev) => ({
      ...prev,
      rules: prev.rules.map((r) => (r.id === ruleId ? { ...r, isActive: !r.isActive } : r)),
    }));
  };

  const handleDeleteRule = (ruleId) => {
    if (!confirm(t("leavePolicy.confirmDeleteRule"))) return;
    setPolicy((prev) => ({
      ...prev,
      rules: prev.rules
        .filter((r) => r.id !== ruleId)
        .map((r, i) => ({ ...r, order: i + 1 })),
    }));
    if (editingRuleId === ruleId) {
      setEditingRuleId(null);
      setEditDraft(null);
    }
  };

  const handleResetDefaults = () => {
    if (!confirm(t("leavePolicy.confirmResetDefaults"))) return;
    setPolicy(normalizeLeavePolicy(DEFAULT_LEAVE_POLICY));
    toast.info(t("leavePolicy.defaultsLoadedInfo"));
  };

  const handleSavePolicy = async () => {
    if (!policy.headingBn.trim()) {
      toast.error(t("leavePolicy.errHeadingReq"));
      return;
    }

    setSaving(true);
    try {
      const payload = {
        headingBn: policy.headingBn.trim(),
        introBn: policy.introBn.trim(),
        limits: {
          advanceNoticeDays: Number(policy.limits.advanceNoticeDays) || 0,
          maxMonthlyCasualLeave: Number(policy.limits.maxMonthlyCasualLeave) || 0,
          maxYearlyCasualLeave: Number(policy.limits.maxYearlyCasualLeave) || 0,
          maxYearlyMedicalLeave: Number(policy.limits.maxYearlyMedicalLeave) || 0,
          allowEmergencyLeave: Boolean(policy.limits.allowEmergencyLeave),
          lateArrivalRuleBn: String(policy.limits.lateArrivalRuleBn || "").trim(),
          halfDayRuleBn: String(policy.limits.halfDayRuleBn || "").trim(),
        },
        rules: policy.rules.map((r, idx) => ({
          ...r,
          order: idx + 1,
        })),
      };

      const res = await fetch(buildApiUrl("/api/leave-policies"), {
        method: "PUT",
        headers: buildClientAuthHeaders(),
        body: JSON.stringify(payload),
      });

      const data = await res.json().catch(() => ({}));
      if (res.ok && data.success && data.policy) {
        const normalized = normalizeLeavePolicy(data.policy);
        setPolicy(normalized);
        if (typeof onPolicySaved === "function") {
          onPolicySaved(normalized);
        }
        toast.success(resolveApiMessage(data.message, t("leavePolicy.savedToast"), t));
        triggerClientTagRevalidation("leave-policies");
      } else {
        toast.error(resolveApiMessage(data.message, t("leavePolicy.errSave"), t));
      }
    } catch (err) {
      console.error("Save leave policy error:", err);
      toast.error(t("toasts.networkError"));
    } finally {
      setSaving(false);
    }
  };

  // Read-only summary view for non-super-admin roles
  if (readOnly) {
    const activeRules = policy.rules.filter((r) => r.isActive !== false);
    return (
      <div className="bg-white dark:bg-[#0F1F3D] rounded-2xl border border-[#90CAF9]/60 dark:border-[#1E3A6D] p-5 shadow-2xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-200 dark:border-[#1E3A6D]">
          <div>
            <h3 className="text-sm font-extrabold text-[#0D47A1] dark:text-white flex items-center gap-2">
              <FileText className="w-4 h-4 text-[#2196F3] dark:text-[#64B5F6]" />
              <span>{policy.headingBn}</span>
            </h3>
            {policy.introBn && (
              <p className="text-xs text-slate-600 dark:text-slate-300 mt-1">{policy.introBn}</p>
            )}
          </div>
          <span className="badge-teacher shrink-0 self-start">
            {t("leavePolicy.superAdminControlled")}
          </span>
        </div>

        {/* Limits Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
          <div className="p-3 rounded-xl bg-[#E3F2FD]/50 dark:bg-[#13264A] border border-[#90CAF9]/60 dark:border-[#1E3A6D]">
            <p className="text-[11px] text-slate-500 dark:text-slate-400 font-bold">
              {t("leavePolicy.advanceNotice")}
            </p>
            <p className="text-sm font-black text-[#0D47A1] dark:text-white mt-0.5">
              {t("leavePolicy.daysValue", { count: formatNumber(policy.limits.advanceNoticeDays) })}
            </p>
          </div>
          <div className="p-3 rounded-xl bg-[#E3F2FD]/50 dark:bg-[#13264A] border border-[#90CAF9]/60 dark:border-[#1E3A6D]">
            <p className="text-[11px] text-slate-500 dark:text-slate-400 font-bold">
              {t("leavePolicy.monthlyCasual")}
            </p>
            <p className="text-sm font-black text-[#0D47A1] dark:text-white mt-0.5">
              {t("leavePolicy.maxDaysValue", {
                count: formatNumber(policy.limits.maxMonthlyCasualLeave),
              })}
            </p>
          </div>
          <div className="p-3 rounded-xl bg-[#E3F2FD]/50 dark:bg-[#13264A] border border-[#90CAF9]/60 dark:border-[#1E3A6D]">
            <p className="text-[11px] text-slate-500 dark:text-slate-400 font-bold">
              {t("leavePolicy.yearlyCasual")}
            </p>
            <p className="text-sm font-black text-[#0D47A1] dark:text-white mt-0.5">
              {t("leavePolicy.daysValue", {
                count: formatNumber(policy.limits.maxYearlyCasualLeave),
              })}
            </p>
          </div>
          <div className="p-3 rounded-xl bg-[#E3F2FD]/50 dark:bg-[#13264A] border border-[#90CAF9]/60 dark:border-[#1E3A6D]">
            <p className="text-[11px] text-slate-500 dark:text-slate-400 font-bold">
              {t("leavePolicy.yearlyMedical")}
            </p>
            <p className="text-sm font-black text-[#0D47A1] dark:text-white mt-0.5">
              {t("leavePolicy.daysValue", {
                count: formatNumber(policy.limits.maxYearlyMedicalLeave),
              })}
            </p>
          </div>
        </div>

        {(policy.limits.lateArrivalRuleBn || policy.limits.halfDayRuleBn) && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            {policy.limits.lateArrivalRuleBn && (
              <div className="p-3 rounded-xl bg-amber-50/60 dark:bg-amber-950/35 border border-amber-200 dark:border-amber-800/60 text-amber-900 dark:text-amber-200">
                <span className="font-bold block mb-0.5">{t("leavePolicy.lateRuleLabel")}</span>
                <p className="text-[11px] leading-relaxed">{policy.limits.lateArrivalRuleBn}</p>
              </div>
            )}
            {policy.limits.halfDayRuleBn && (
              <div className="p-3 rounded-xl bg-sky-50/70 dark:bg-sky-950/35 border border-sky-200 dark:border-sky-800/60 text-sky-900 dark:text-sky-200">
                <span className="font-bold block mb-0.5">{t("leavePolicy.halfDayRuleLabel")}</span>
                <p className="text-[11px] leading-relaxed">{policy.limits.halfDayRuleBn}</p>
              </div>
            )}
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {activeRules.map((rule, idx) => {
            const style = TONE_STYLES[rule.tone] || TONE_STYLES.blue;
            const Icon = getRuleIcon(rule.category);
            return (
              <div key={rule.id} className={`p-3.5 rounded-xl border space-y-1 ${style.card}`}>
                <div className={`font-bold text-xs flex items-center gap-1.5 ${style.title}`}>
                  <Icon className={`w-4 h-4 shrink-0 ${style.icon}`} />
                  <span>
                    {formatNumber(idx + 1)}. {rule.title}
                  </span>
                </div>
                <p className="text-[11px] text-slate-600 dark:text-slate-300 leading-relaxed">
                  {rule.description}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  return (
    <div className="card-white p-5 sm:p-6 space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3.5 border-b border-slate-200 dark:border-[#1E3A6D]">
        <div>
          <h2 className="text-base font-black text-[#0D47A1] dark:text-white flex items-center gap-2">
            <FileText className="w-4 h-4 text-[#2196F3] dark:text-[#64B5F6]" />
            <span>{t("leavePolicy.heading")}</span>
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            {t("leavePolicy.subtitle")}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleResetDefaults}
            disabled={saving}
            className="btn-outline py-1.5 px-3 text-xs flex items-center gap-1.5 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>{t("leavePolicy.resetDefaultsBtn")}</span>
          </button>
          <button
            type="button"
            onClick={handleSavePolicy}
            disabled={saving}
            className="btn-primary py-1.5 px-4 text-xs flex items-center gap-1.5 cursor-pointer"
          >
            {saving ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                <span>{t("common.saving")}</span>
              </>
            ) : (
              <>
                <Save className="w-3.5 h-3.5" />
                <span>{t("leavePolicy.savePolicyBtn")}</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Section 1: Heading, Intro & Quantitative Limits */}
      <div className="bg-[#E3F2FD]/35 dark:bg-[#13264A] border border-[#90CAF9]/60 dark:border-[#1E3A6D] rounded-2xl p-4 space-y-4">
        <h3 className="text-xs font-extrabold text-[#0D47A1] dark:text-[#90CAF9] flex items-center gap-1.5">
          <Calendar className="w-4 h-4 text-[#2196F3] dark:text-[#64B5F6]" />
          <span>{t("leavePolicy.limitsSectionHeading")}</span>
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div>
            <label className="form-label">{t("leavePolicy.policyHeadingLabel")}</label>
            <input
              type="text"
              value={policy.headingBn}
              onChange={(e) => setPolicy((p) => ({ ...p, headingBn: e.target.value }))}
              className="form-input bg-white dark:bg-[#0B1730]"
              placeholder={t("leavePolicy.policyHeadingPlaceholder")}
            />
          </div>
          <div className="flex items-end">
            <label className="w-full flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl bg-white dark:bg-[#0B1730] border border-[#90CAF9]/70 dark:border-[#1E3A6D] cursor-pointer select-none">
              <span className="text-xs font-bold text-[#0D47A1] dark:text-slate-100 flex items-center gap-2">
                <ShieldAlert className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0" />
                <span>{t("leavePolicy.allowEmergencyLabel")}</span>
              </span>
              <input
                type="checkbox"
                checked={Boolean(policy.limits.allowEmergencyLeave)}
                onChange={(e) => updateLimit("allowEmergencyLeave", e.target.checked)}
                className="w-4 h-4 accent-[#0D47A1] cursor-pointer"
              />
            </label>
          </div>
        </div>

        <div>
          <label className="form-label">{t("leavePolicy.introLabel")}</label>
          <textarea
            rows={2}
            value={policy.introBn}
            onChange={(e) => setPolicy((p) => ({ ...p, introBn: e.target.value }))}
            className="form-textarea bg-white dark:bg-[#0B1730]"
            placeholder={t("leavePolicy.introPlaceholder")}
          />
        </div>

        {/* Numeric Limits Grid */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="bg-white dark:bg-[#0F1F3D] p-3 rounded-xl border border-[#90CAF9]/60 dark:border-[#1E3A6D]">
            <label className="form-label text-[11px]">{t("leavePolicy.advanceNoticeInput")}</label>
            <input
              type="number"
              min="0"
              max="60"
              value={policy.limits.advanceNoticeDays}
              onChange={(e) => updateLimit("advanceNoticeDays", e.target.value)}
              className="form-input font-mono font-bold text-[#0D47A1] dark:text-white"
            />
            <p className="text-[10px] text-slate-400 dark:text-slate-500 mt-1">
              {t("leavePolicy.advanceNoticeHint")}
            </p>
          </div>

          <div className="bg-white dark:bg-[#0F1F3D] p-3 rounded-xl border border-[#90CAF9]/60 dark:border-[#1E3A6D]">
            <label className="form-label text-[11px]">{t("leavePolicy.monthlyCasualInput")}</label>
            <input
              type="number"
              min="0"
              max="31"
              value={policy.limits.maxMonthlyCasualLeave}
              onChange={(e) => updateLimit("maxMonthlyCasualLeave", e.target.value)}
              className="form-input font-mono font-bold text-[#0D47A1] dark:text-white"
            />
            <p className="text-[10px] text-slate-400 dark:text-slate-500 mt-1">
              {t("leavePolicy.monthlyCasualHint")}
            </p>
          </div>

          <div className="bg-white dark:bg-[#0F1F3D] p-3 rounded-xl border border-[#90CAF9]/60 dark:border-[#1E3A6D]">
            <label className="form-label text-[11px]">{t("leavePolicy.yearlyCasualInput")}</label>
            <input
              type="number"
              min="0"
              max="365"
              value={policy.limits.maxYearlyCasualLeave}
              onChange={(e) => updateLimit("maxYearlyCasualLeave", e.target.value)}
              className="form-input font-mono font-bold text-[#0D47A1] dark:text-white"
            />
            <p className="text-[10px] text-slate-400 dark:text-slate-500 mt-1">
              {t("leavePolicy.yearlyCasualHint")}
            </p>
          </div>

          <div className="bg-white dark:bg-[#0F1F3D] p-3 rounded-xl border border-[#90CAF9]/60 dark:border-[#1E3A6D]">
            <label className="form-label text-[11px]">{t("leavePolicy.yearlyMedicalInput")}</label>
            <input
              type="number"
              min="0"
              max="365"
              value={policy.limits.maxYearlyMedicalLeave}
              onChange={(e) => updateLimit("maxYearlyMedicalLeave", e.target.value)}
              className="form-input font-mono font-bold text-[#0D47A1] dark:text-white"
            />
            <p className="text-[10px] text-slate-400 dark:text-slate-500 mt-1">
              {t("leavePolicy.yearlyMedicalHint")}
            </p>
          </div>
        </div>

        {/* Late Arrival & Half-Day Rules */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div>
            <label className="form-label">{t("leavePolicy.lateRuleInputLabel")}</label>
            <textarea
              rows={2}
              value={policy.limits.lateArrivalRuleBn}
              onChange={(e) => updateLimit("lateArrivalRuleBn", e.target.value)}
              className="form-textarea bg-white dark:bg-[#0B1730]"
              placeholder={t("leavePolicy.lateRulePlaceholder")}
            />
          </div>
          <div>
            <label className="form-label">{t("leavePolicy.halfDayRuleInputLabel")}</label>
            <textarea
              rows={2}
              value={policy.limits.halfDayRuleBn}
              onChange={(e) => updateLimit("halfDayRuleBn", e.target.value)}
              className="form-textarea bg-white dark:bg-[#0B1730]"
              placeholder={t("leavePolicy.halfDayRulePlaceholder")}
            />
          </div>
        </div>
      </div>

      {/* Section 2: Custom Policy Rules List */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-xs sm:text-sm font-extrabold text-[#0D47A1] dark:text-white">
              {t("leavePolicy.rulesListHeading", { count: formatNumber(policy.rules.length) })}
            </h3>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              {t("leavePolicy.rulesListSub")}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setNewRuleOpen((v) => !v)}
            className="btn-accent py-1.5 px-3 text-xs flex items-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>{t("leavePolicy.addRuleBtn")}</span>
          </button>
        </div>

        {/* Add New Rule Inline Form */}
        {newRuleOpen && (
          <form
            onSubmit={handleAddRule}
            className="p-4 rounded-2xl bg-[#E3F2FD]/45 dark:bg-[#13264A] border border-[#2196F3]/60 space-y-3"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-extrabold text-[#0D47A1] dark:text-white">
                {t("leavePolicy.newRuleFormTitle")}
              </span>
              <button
                type="button"
                onClick={() => setNewRuleOpen(false)}
                className="text-slate-400 hover:text-slate-700 dark:hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="sm:col-span-1">
                <label className="form-label">{t("leavePolicy.ruleTitleLabel")}</label>
                <input
                  type="text"
                  required
                  value={newRule.title}
                  onChange={(e) => setNewRule({ ...newRule, title: e.target.value })}
                  placeholder={t("leavePolicy.ruleTitlePlaceholder")}
                  className="form-input bg-white dark:bg-[#0B1730]"
                />
              </div>
              <div>
                <label className="form-label">{t("leavePolicy.ruleCategoryLabel")}</label>
                <select
                  value={newRule.category}
                  onChange={(e) => setNewRule({ ...newRule, category: e.target.value })}
                  className="form-select"
                >
                  {LEAVE_RULE_CATEGORIES.map((c) => (
                    <option key={c.value} value={c.value}>
                      {t(CATEGORY_KEY_MAP[c.value] || "leavePolicy.catGeneral")}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="form-label">{t("leavePolicy.ruleToneLabel")}</label>
                <select
                  value={newRule.tone}
                  onChange={(e) => setNewRule({ ...newRule, tone: e.target.value })}
                  className="form-select"
                >
                  {LEAVE_RULE_TONES.map((tone) => (
                    <option key={tone.value} value={tone.value}>
                      {t(TONE_KEY_MAP[tone.value] || "leavePolicy.toneBlue")}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div>
              <label className="form-label">{t("leavePolicy.ruleDescLabel")}</label>
              <textarea
                rows={2}
                required
                value={newRule.description}
                onChange={(e) => setNewRule({ ...newRule, description: e.target.value })}
                placeholder={t("leavePolicy.ruleDescPlaceholder")}
                className="form-textarea bg-white dark:bg-[#0B1730]"
              />
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setNewRuleOpen(false)}
                className="btn-outline py-1.5 px-3 text-xs"
              >
                {t("common.cancel")}
              </button>
              <button type="submit" className="btn-primary py-1.5 px-4 text-xs">
                {t("leavePolicy.addToListBtn")}
              </button>
            </div>
          </form>
        )}

        {/* Editable Rules List */}
        {policy.rules.length === 0 ? (
          <div className="p-8 rounded-2xl border-2 border-dashed border-[#90CAF9] dark:border-[#244785] text-center space-y-2">
            <AlertTriangle className="w-6 h-6 text-amber-500 mx-auto" />
            <p className="text-xs font-bold text-slate-600 dark:text-slate-300">
              {t("leavePolicy.emptyRulesTitle")}
            </p>
            <p className="text-[11px] text-slate-400 dark:text-slate-500">
              {t("leavePolicy.emptyRulesSub")}
            </p>
          </div>
        ) : (
          <div className="space-y-2.5">
            {policy.rules.map((rule, idx) => {
              const style = TONE_STYLES[rule.tone] || TONE_STYLES.blue;
              const Icon = getRuleIcon(rule.category);
              const isEditing = editingRuleId === rule.id;

              if (isEditing && editDraft) {
                return (
                  <div
                    key={rule.id}
                    className="p-4 rounded-xl border-2 border-[#2196F3] bg-[#F4F9FF] dark:bg-[#13264A] space-y-3"
                  >
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div>
                        <label className="form-label">{t("leavePolicy.editTitleLabel")}</label>
                        <input
                          type="text"
                          value={editDraft.title}
                          onChange={(e) => setEditDraft({ ...editDraft, title: e.target.value })}
                          className="form-input bg-white dark:bg-[#0B1730]"
                        />
                      </div>
                      <div>
                        <label className="form-label">{t("leavePolicy.ruleCategoryLabel")}</label>
                        <select
                          value={editDraft.category}
                          onChange={(e) => setEditDraft({ ...editDraft, category: e.target.value })}
                          className="form-select"
                        >
                          {LEAVE_RULE_CATEGORIES.map((c) => (
                            <option key={c.value} value={c.value}>
                              {t(CATEGORY_KEY_MAP[c.value] || "leavePolicy.catGeneral")}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="form-label">{t("leavePolicy.ruleToneLabel")}</label>
                        <select
                          value={editDraft.tone}
                          onChange={(e) => setEditDraft({ ...editDraft, tone: e.target.value })}
                          className="form-select"
                        >
                          {LEAVE_RULE_TONES.map((tone) => (
                            <option key={tone.value} value={tone.value}>
                              {t(TONE_KEY_MAP[tone.value] || "leavePolicy.toneBlue")}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>
                    <div>
                      <label className="form-label">{t("leavePolicy.editDescLabel")}</label>
                      <textarea
                        rows={2}
                        value={editDraft.description}
                        onChange={(e) =>
                          setEditDraft({ ...editDraft, description: e.target.value })
                        }
                        className="form-textarea bg-white dark:bg-[#0B1730]"
                      />
                    </div>
                    <div className="flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={cancelEditRule}
                        className="btn-outline py-1 px-3 text-xs flex items-center gap-1"
                      >
                        <X className="w-3.5 h-3.5" />
                        <span>{t("common.cancel")}</span>
                      </button>
                      <button
                        type="button"
                        onClick={commitEditRule}
                        className="btn-primary py-1 px-3.5 text-xs flex items-center gap-1"
                      >
                        <Check className="w-3.5 h-3.5" />
                        <span>{t("leavePolicy.doneEditingBtn")}</span>
                      </button>
                    </div>
                  </div>
                );
              }

              return (
                <div
                  key={rule.id}
                  className={`p-3.5 rounded-xl border transition flex flex-col sm:flex-row sm:items-start justify-between gap-3 ${
                    rule.isActive === false
                      ? "opacity-60 bg-slate-50 dark:bg-[#0B1730] border-slate-200 dark:border-[#1E3A6D]"
                      : style.card
                  }`}
                >
                  <div className="space-y-1 flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-[#E3F2FD] dark:bg-[#162C54] text-[#0D47A1] dark:text-[#90CAF9] font-extrabold text-[10px] border border-[#90CAF9] dark:border-[#244785]">
                        {formatNumber(idx + 1)}
                      </span>
                      <Icon className={`w-4 h-4 shrink-0 ${style.icon}`} />
                      <h4 className={`text-xs font-extrabold ${style.title}`}>{rule.title}</h4>
                      {rule.isActive === false && (
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                          {t("leavePolicy.hiddenBadge")}
                        </span>
                      )}
                    </div>
                    <p className="text-[11px] text-slate-600 dark:text-slate-300 leading-relaxed ps-7">
                      {rule.description}
                    </p>
                  </div>

                  {/* Action Controls */}
                  <div className="flex items-center gap-1 shrink-0 self-end sm:self-start">
                    <button
                      type="button"
                      onClick={() => handleMoveRule(idx, -1)}
                      disabled={idx === 0}
                      title={t("leavePolicy.moveUpTitle")}
                      className="p-1.5 rounded-lg border border-slate-200 dark:border-[#1E3A6D] bg-white dark:bg-[#0B1730] text-slate-600 dark:text-slate-300 hover:bg-[#E3F2FD] dark:hover:bg-[#162C54] hover:text-[#0D47A1] dark:hover:text-[#90CAF9] disabled:opacity-35 cursor-pointer"
                    >
                      <ArrowUp className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleMoveRule(idx, 1)}
                      disabled={idx === policy.rules.length - 1}
                      title={t("leavePolicy.moveDownTitle")}
                      className="p-1.5 rounded-lg border border-slate-200 dark:border-[#1E3A6D] bg-white dark:bg-[#0B1730] text-slate-600 dark:text-slate-300 hover:bg-[#E3F2FD] dark:hover:bg-[#162C54] hover:text-[#0D47A1] dark:hover:text-[#90CAF9] disabled:opacity-35 cursor-pointer"
                    >
                      <ArrowDown className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleToggleRuleActive(rule.id)}
                      title={
                        rule.isActive === false
                          ? t("leavePolicy.showRuleTitle")
                          : t("leavePolicy.hideRuleTitle")
                      }
                      className="p-1.5 rounded-lg border border-slate-200 dark:border-[#1E3A6D] bg-white dark:bg-[#0B1730] text-slate-600 dark:text-slate-300 hover:bg-[#E3F2FD] dark:hover:bg-[#162C54] hover:text-[#0D47A1] cursor-pointer"
                    >
                      {rule.isActive === false ? (
                        <Eye className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                      ) : (
                        <EyeOff className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400" />
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => startEditRule(rule)}
                      title={t("common.edit")}
                      className="p-1.5 rounded-lg border border-slate-200 dark:border-[#1E3A6D] bg-white dark:bg-[#0B1730] text-[#0D47A1] dark:text-[#90CAF9] hover:bg-[#E3F2FD] dark:hover:bg-[#162C54] cursor-pointer"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteRule(rule.id)}
                      title={t("common.delete")}
                      className="p-1.5 rounded-lg border border-rose-200 dark:border-rose-800/60 bg-white dark:bg-[#0B1730] text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Footer Meta & Save */}
      <div className="pt-3 border-t border-slate-200 dark:border-[#1E3A6D] flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-[11px] text-slate-500 dark:text-slate-400">
        <div>
          {policy.updatedAt ? (
            <span>
              {t("leavePolicy.lastUpdatedLabel")}{" "}
              <strong className="text-[#0D47A1] dark:text-[#90CAF9]">
                {formatDate(policy.updatedAt, {
                  dateStyle: "medium",
                  timeStyle: "short",
                })}
              </strong>
              {policy.updatedBy?.name ? ` (${policy.updatedBy.name})` : ""}
            </span>
          ) : (
            <span>{t("leavePolicy.saveReminderText")}</span>
          )}
        </div>
        <button
          type="button"
          onClick={handleSavePolicy}
          disabled={saving}
          className="btn-primary py-2 px-5 text-xs flex items-center justify-center gap-1.5 cursor-pointer"
        >
          {saving ? (
            <>
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
              <span>{t("common.saving")}</span>
            </>
          ) : (
            <>
              <Save className="w-3.5 h-3.5" />
              <span>{t("leavePolicy.saveChangesBtn")}</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
}
