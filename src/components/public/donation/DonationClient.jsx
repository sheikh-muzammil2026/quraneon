"use client";
/* eslint-disable @next/next/no-img-element */

import { useState, useMemo } from "react";
import Link from "next/link";
import {
  HeartHandshake,
  BookOpen,
  Landmark,
  Activity,
  Sun,
  Globe2,
  Copy,
  Check,
  ShieldCheck,
  HelpCircle,
  Mail,
  Phone,
  Video,
  ExternalLink,
  MessageCircle,
  ArrowRight,
  Sparkles,
  Award,
  CreditCard,
  Building,
} from "lucide-react";
import { toast } from "react-toastify";
import { siteConfig } from "@/config/siteConfig";
import { useLanguage } from "@/context/LanguageContext";
import { getLocalizedText } from "@/lib/localized-content";

const SADAQAH_CATEGORY_KEY_MAP = {
  "General Sadaqah": "sadaqahAdmin.catGeneral",
  "Orphan & Needy Student Fund": "sadaqahAdmin.catOrphan",
  "Quran Distribution": "sadaqahAdmin.catQuran",
  "Madrasah Infrastructure": "sadaqahAdmin.catInfra",
  "Medical Aid": "sadaqahAdmin.catMedical",
  "Zakah Fund": "sadaqahAdmin.catZakah",
};

export default function DonationClient({
  paymentAccounts = siteConfig.paymentAccounts,
  sadaqahAccounts = [],
  contact = siteConfig.contact,
}) {
  const { lang, t, formatNumber } = useLanguage();
  const getSadaqahCategoryLabel = (value) => {
    const key = SADAQAH_CATEGORY_KEY_MAP[value];
    return key ? t(key) : value || t("donation.bankCardSub");
  };
  const bankAccount = paymentAccounts?.bank || siteConfig.paymentAccounts.bank;
  const activeDbAccounts = Array.isArray(sadaqahAccounts)
    ? sadaqahAccounts.filter((a) => a && a.isActive !== false)
    : [];

  const categories = useMemo(
    () => [
      {
        id: "orphan-needy",
        title: t("donation.cat1Title"),
        icon: HeartHandshake,
        badge: t("donation.cat1Badge"),
        badgeColor:
          "bg-amber-100 dark:bg-amber-950/70 text-amber-800 dark:text-amber-300 border-amber-200 dark:border-amber-800",
        description: t("donation.cat1Desc"),
        impact: t("donation.cat1Impact"),
        suggestedAmounts: [15, 30, 50, 100],
        referenceCode: t("donation.cat1Ref"),
      },
      {
        id: "quran-distribution",
        title: t("donation.cat2Title"),
        icon: BookOpen,
        badge: t("donation.cat2Badge"),
        badgeColor:
          "bg-emerald-100 dark:bg-emerald-950/70 text-emerald-800 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800",
        description: t("donation.cat2Desc"),
        impact: t("donation.cat2Impact"),
        suggestedAmounts: [10, 25, 50, 100],
        referenceCode: t("donation.cat2Ref"),
      },
      {
        id: "madrasah-infra",
        title: t("donation.cat3Title"),
        icon: Landmark,
        badge: t("donation.cat3Badge"),
        badgeColor:
          "bg-blue-100 dark:bg-blue-950/70 text-blue-800 dark:text-blue-300 border-blue-200 dark:border-blue-800",
        description: t("donation.cat3Desc"),
        impact: t("donation.cat3Impact"),
        suggestedAmounts: [25, 50, 100, 250],
        referenceCode: t("donation.cat3Ref"),
      },
      {
        id: "medical-aid",
        title: t("donation.cat4Title"),
        icon: Activity,
        badge: t("donation.cat4Badge"),
        badgeColor:
          "bg-rose-100 dark:bg-rose-950/70 text-rose-800 dark:text-rose-300 border-rose-200 dark:border-rose-800",
        description: t("donation.cat4Desc"),
        impact: t("donation.cat4Impact"),
        suggestedAmounts: [20, 40, 80, 150],
        referenceCode: t("donation.cat4Ref"),
      },
      {
        id: "winter-relief",
        title: t("donation.cat5Title"),
        icon: Sun,
        badge: t("donation.cat5Badge"),
        badgeColor:
          "bg-purple-100 dark:bg-purple-950/70 text-purple-800 dark:text-purple-300 border-purple-200 dark:border-purple-800",
        description: t("donation.cat5Desc"),
        impact: t("donation.cat5Impact"),
        suggestedAmounts: [10, 25, 50, 100],
        referenceCode: t("donation.cat5Ref"),
      },
      {
        id: "general-sadaqah",
        title: t("donation.cat6Title"),
        icon: Globe2,
        badge: t("donation.cat6Badge"),
        badgeColor:
          "bg-teal-100 dark:bg-teal-950/70 text-teal-800 dark:text-teal-300 border-teal-200 dark:border-teal-800",
        description: t("donation.cat6Desc"),
        impact: t("donation.cat6Impact"),
        suggestedAmounts: [10, 25, 50, 100],
        referenceCode: t("donation.cat6Ref"),
      },
    ],
    [t]
  );

  const faqs = useMemo(
    () => [
      { q: t("donation.faq1Q"), a: t("donation.faq1A") },
      {
        q: t("donation.faq2Q"),
        a: t("donation.faq2A", { whatsapp: contact.whatsapp }),
      },
      { q: t("donation.faq3Q"), a: t("donation.faq3A") },
      { q: t("donation.faq4Q"), a: t("donation.faq4A") },
    ],
    [t, contact.whatsapp]
  );

  const [selectedId, setSelectedId] = useState("orphan-needy");
  const selectedCategory =
    categories.find((c) => c.id === selectedId) || categories[0];
  const [copiedKey, setCopiedKey] = useState(null);

  const handleCopy = (text, keyName) => {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(text);
      setCopiedKey(keyName);
      toast.success(t("toasts.copied"));
      setTimeout(() => setCopiedKey(null), 2500);
    }
  };

  return (
    <div className="page-shell space-y-12">
      {/* Header Banner */}
      <div className="page-header-block">
        <div className="section-pill mb-3">
          <HeartHandshake className="w-4 h-4 text-[#2196F3]" />
          <span>{t("donation.pillBadge")}</span>
        </div>
        <h1 className="page-title-main">{t("donation.title")}</h1>
        <p className="page-subtitle-muted max-w-2xl mx-auto">
          {t("donation.subtitle", { brand: t("brand.short") })}
        </p>
      </div>

      {/* Quranic Verse & Hadith Banner */}
      <div className="rounded-2xl bg-gradient-to-br from-[#0D47A1] via-[#09357A] to-[#0D47A1] dark:from-[#0A1E46] dark:via-[#0F2F6B] dark:to-[#15418D] text-white p-6 sm:p-8 shadow-xl relative overflow-hidden border border-[#90CAF9]/40 dark:border-[#244785]">
        <div className="absolute -end-8 -bottom-8 w-48 h-48 bg-[#2196F3]/10 rounded-full blur-2xl pointer-events-none" />
        <div className="absolute -start-8 -top-8 w-48 h-48 bg-[#90CAF9]/15 rounded-full blur-2xl pointer-events-none" />

        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
          <div className="space-y-3 lg:border-e lg:border-white/15 lg:pe-8">
            <div className="flex items-center gap-2 text-amber-300 text-xs font-bold font-bornomala uppercase tracking-wider">
              <Sparkles className="w-4 h-4" />
              <span>{t("donation.quranHeading")}</span>
            </div>
            <p
              dir="rtl"
              className="text-sm sm:text-base text-amber-100/90 leading-relaxed font-arabic italic"
            >
              &ldquo;مَّثَلُ الَّذِينَ يُنفِقُونَ أَمْوَالَهُمْ فِي سَبِيلِ
              اللَّهِ كَمَثَلِ حَبَّةٍ أَنبَتَتْ سَبْعَ سَنَابِلَ فِي كُلِّ
              سُنبُلَةٍ مِّائَةُ حَبَّةٍ ۗ وَاللَّهُ يُضَاعِفُ لِمَن
              يَشَاءُ&rdquo;
            </p>
            <p className="text-xs sm:text-sm text-white/90 leading-relaxed font-bornomala">
              {t("donation.quranTranslation")}
            </p>
            <span className="text-[11px] text-[#90CAF9] font-medium block">
              {t("donation.quranRef")}
            </span>
          </div>

          <div className="space-y-3">
            <div className="flex items-center gap-2 text-emerald-300 text-xs font-bold font-bornomala uppercase tracking-wider">
              <Award className="w-4 h-4" />
              <span>{t("donation.hadithHeading")}</span>
            </div>
            <p className="text-xs sm:text-sm text-white/95 leading-relaxed font-bornomala">
              {t("donation.hadithIntro")}
              <br />
              {formatNumber(1)}.{" "}
              <strong className="text-amber-200">
                {t("donation.hadithPt1")}
              </strong>
              <br />
              {formatNumber(2)}.{" "}
              <strong className="text-emerald-200">
                {t("donation.hadithPt2")}
              </strong>
              <br />
              {formatNumber(3)}.{" "}
              <strong className="text-cyan-200">
                {t("donation.hadithPt3")}
              </strong>
            </p>
            <span className="text-[11px] text-[#90CAF9] font-medium block">
              {t("donation.hadithRef")}
            </span>
          </div>
        </div>
      </div>

      {/* Donation Categories Grid */}
      <div id="sadaqah-funds" className="space-y-6 scroll-mt-24">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <span className="text-xs font-bold text-[#2196F3] dark:text-[#64B5F6] uppercase tracking-wider font-bornomala">
              {t("donation.sectorsTag")}
            </span>
            <h2 className="text-xl sm:text-2xl font-extrabold text-[#0D47A1] dark:text-white font-bornomala mt-1">
              {t("donation.sectorsTitle")}
            </h2>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 font-bornomala sm:max-w-xs sm:text-end">
            {t("donation.sectorsHint")}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {categories.map((cat) => {
            const Icon = cat.icon;
            const isSelected = selectedCategory.id === cat.id;

            return (
              <div
                key={cat.id}
                onClick={() => setSelectedId(cat.id)}
                className={`card-white card-interactive cursor-pointer flex flex-col justify-between transition-all duration-200 relative overflow-hidden ${
                  isSelected
                    ? "ring-2 ring-[#2196F3] border-[#2196F3] shadow-lg bg-gradient-to-b from-white to-[#E3F2FD]/30 dark:from-[#0F1F3D] dark:to-[#162C54]"
                    : "hover:border-[#2196F3]/60"
                }`}
              >
                {isSelected && (
                  <div className="absolute top-0 end-0 w-12 h-12 overflow-hidden">
                    <div className="bg-[#2196F3] text-white text-[10px] font-bold py-1 px-4 transform rotate-45 translate-x-3 -translate-y-2 flex items-center justify-center shadow-xs">
                      <Check className="w-3 h-3" />
                    </div>
                  </div>
                )}

                <div className="space-y-3.5">
                  <div className="flex items-center justify-between gap-2">
                    <div className="icon-box-primary shrink-0">
                      <Icon className="w-5 h-5 text-[#2196F3]" />
                    </div>
                    <span
                      className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full border ${cat.badgeColor}`}
                    >
                      {cat.badge}
                    </span>
                  </div>

                  <div>
                    <h3 className="font-bold text-base text-[#0D47A1] dark:text-white font-bornomala">
                      {cat.title}
                    </h3>
                  </div>

                  <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed font-bornomala">
                    {cat.description}
                  </p>
                </div>

                <div className="mt-4 pt-3.5 border-t border-[#90CAF9]/40 dark:border-[#1E3A6D] space-y-2">
                  <div className="p-2.5 rounded-lg bg-[#E3F2FD]/50 dark:bg-[#162C54] border border-[#90CAF9]/50 dark:border-[#244785] text-[11px] text-[#0D47A1] dark:text-[#90CAF9] font-medium font-bornomala flex items-start gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-[#2196F3] shrink-0 mt-0.5" />
                    <span>{cat.impact}</span>
                  </div>

                  <div className="flex items-center justify-between text-xs pt-1">
                    <span className="text-slate-500 dark:text-slate-400 font-bornomala">
                      {t("donation.refCodeLabel")}
                    </span>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleCopy(cat.referenceCode, `ref-${cat.id}`);
                      }}
                      className="inline-flex items-center gap-1 font-bold text-[#2196F3] dark:text-[#64B5F6] hover:underline cursor-pointer"
                    >
                      <span>{cat.referenceCode}</span>
                      {copiedKey === `ref-${cat.id}` ? (
                        <Check className="w-3 h-3 text-emerald-600 dark:text-emerald-400" />
                      ) : (
                        <Copy className="w-3 h-3" />
                      )}
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Selected Sector Quick Action Box */}
      {selectedCategory && (
        <div className="p-5 sm:p-6 rounded-2xl bg-white dark:bg-[#0F1F3D] border border-[#2196F3]/50 shadow-md flex flex-col md:flex-row items-center justify-between gap-5">
          <div className="space-y-1 text-center md:text-start">
            <span className="text-xs font-bold text-[#2196F3] dark:text-[#64B5F6] uppercase tracking-wider font-bornomala">
              {t("donation.selectedSectorTag")}
            </span>
            <h3 className="text-lg font-extrabold text-[#0D47A1] dark:text-white font-bornomala">
              {selectedCategory.title}
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-300 font-bornomala max-w-xl">
              {t("donation.selectedRefPrefix")}{" "}
              <strong className="text-[#0D47A1] dark:text-[#90CAF9] bg-[#E3F2FD] dark:bg-[#162C54] px-2 py-0.5 rounded border border-[#90CAF9]/60 dark:border-[#244785] font-mono">
                {selectedCategory.referenceCode}
              </strong>
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-2 shrink-0">
            {selectedCategory.suggestedAmounts.map((amt) => (
              <span
                key={amt}
                className="px-3 py-1.5 rounded-lg bg-[#E3F2FD] dark:bg-[#162C54] border border-[#90CAF9] dark:border-[#244785] text-xs font-bold text-[#0D47A1] dark:text-[#90CAF9]"
              >
                ${formatNumber(amt)}
              </span>
            ))}
            <a
              href={`https://wa.me/${contact.whatsappNumberOnly}?text=${encodeURIComponent(
                t("donation.waCategoryPrefill", {
                  category: selectedCategory.title,
                })
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-primary text-xs py-2 px-4 inline-flex items-center gap-1.5 shadow-xs"
            >
              <MessageCircle className="w-3.5 h-3.5" />
              <span>{t("donation.whatsappContactBtn")}</span>
            </a>
          </div>
        </div>
      )}

      {/* Payment Channels Section */}
      <div id="payment-accounts" className="space-y-6 scroll-mt-24">
        <div className="text-center max-w-xl mx-auto space-y-1.5">
          <span className="text-xs font-bold text-[#2196F3] dark:text-[#64B5F6] uppercase tracking-wider font-bornomala">
            {t("donation.channelsTag")}
          </span>
          <h2 className="text-xl sm:text-2xl font-extrabold text-[#0D47A1] dark:text-white font-bornomala">
            {t("donation.channelsTitle")}
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 font-bornomala">
            {t("donation.channelsSubtitle")}
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Country-Tagged Institutional Bank & Sadaqah Accounts */}
          <div className="lg:col-span-7 flex flex-col gap-5">
            {activeDbAccounts.length > 0 ? (
              activeDbAccounts.map((acc) => {
                const localizedBankName = getLocalizedText(acc, "bankName", lang, acc.bankName);
                const localizedAccountTitle = getLocalizedText(
                  acc,
                  "accountTitle",
                  lang,
                  localizedBankName
                );
                const localizedAccountName = getLocalizedText(
                  acc,
                  "accountName",
                  lang,
                  acc.accountName
                );
                const localizedBranchName = getLocalizedText(
                  acc,
                  "branchName",
                  lang,
                  acc.branchName
                );
                const localizedDescription = getLocalizedText(
                  acc,
                  "description",
                  lang,
                  acc.description
                );
                const cardTitle = localizedAccountTitle || localizedBankName;
                const showBankSubtitle =
                  localizedBankName &&
                  localizedAccountTitle &&
                  localizedBankName.toLowerCase() !== localizedAccountTitle.toLowerCase();

                return (
                <div
                  key={acc._id}
                  className="flex flex-col justify-between rounded-3xl bg-gradient-to-br from-white via-[#F4F9FF] to-[#E3F2FD]/60 dark:from-[#0F1F3D] dark:via-[#13264A] dark:to-[#162C54] p-6 space-y-4 border border-[#90CAF9]/80 dark:border-[#244785] shadow-[0_18px_40px_-15px_rgba(13,71,161,0.14)] hover:-translate-y-0.5 transition-all duration-300"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#90CAF9]/50 dark:border-[#1E3A6D] pb-3.5">
                    <div className="flex items-center gap-2.5">
                      <div className="w-9 h-9 rounded-xl bg-[#0D47A1] dark:bg-[#2196F3] text-white flex items-center justify-center shadow-xs shrink-0">
                        <Building className="w-4 h-4 text-[#90CAF9] dark:text-white" />
                      </div>
                      <div>
                        <h3 className="text-sm font-extrabold text-[#072B66] dark:text-white font-bornomala">
                          {cardTitle}
                        </h3>
                        {showBankSubtitle && (
                          <p className="text-[11px] font-bold text-[#0D47A1] dark:text-[#90CAF9]">
                            {localizedBankName}
                          </p>
                        )}
                        <p className="text-[11px] text-slate-500 dark:text-slate-400 font-bornomala">
                          {getSadaqahCategoryLabel(acc.sadaqahCategory)}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <span className="inline-flex items-center gap-1 text-[11px] font-extrabold bg-[#0D47A1] text-white px-3 py-1 rounded-full shadow-2xs">
                        <Globe2 className="w-3 h-3 text-[#90CAF9]" />
                        <span>
                          {acc.country}
                          {acc.countryCode ? ` • ${acc.countryCode}` : ""}
                        </span>
                      </span>
                      {acc.currency && (
                        <span className="text-[10px] font-mono font-bold bg-[#E3F2FD] dark:bg-[#0F1F3D] text-[#0D47A1] dark:text-[#90CAF9] border border-[#90CAF9]/80 dark:border-[#244785] px-2 py-0.5 rounded-full">
                          {acc.currency}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="space-y-3 text-xs">
                    {localizedAccountName && (
                      <div className="rounded-xl bg-white/90 dark:bg-[#0F1F3D] border border-[#90CAF9]/50 dark:border-[#244785] px-3.5 py-2.5">
                        <span className="text-slate-400 block text-[10px] uppercase font-bold tracking-wide">
                          {t("donation.accountNameLabel")}
                        </span>
                        <span className="font-bold text-[#0D47A1] dark:text-[#90CAF9] text-sm font-ubuntu-sans">
                          {localizedAccountName}
                        </span>
                      </div>
                    )}

                    {acc.accountNumber && (
                      <div className="relative overflow-hidden p-3.5 rounded-xl bg-gradient-to-r from-[#072B66] to-[#0D47A1] text-white border border-[#2196F3]/40 flex items-center justify-between gap-2 shadow-sm">
                        <div className="relative z-10 min-w-0">
                          <span className="text-[#90CAF9] block text-[10px] uppercase font-bold tracking-wider">
                            {t("donation.accountNumberLabel")}
                          </span>
                          <span
                            dir="ltr"
                            className="font-mono font-extrabold text-base sm:text-lg text-white tracking-wider break-all inline-block"
                          >
                            {acc.accountNumber}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            handleCopy(
                              String(acc.accountNumber || "").replace(/\s+/g, ""),
                              `db-acc-${acc._id}`
                            )
                          }
                          className="relative z-10 inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white/10 hover:bg-[#2196F3] text-white border border-white/20 text-[11px] font-bold transition cursor-pointer shrink-0"
                        >
                          {copiedKey === `db-acc-${acc._id}` ? (
                            <>
                              <Check className="w-3.5 h-3.5 text-emerald-300" />
                              <span>{t("common.copied")}</span>
                            </>
                          ) : (
                            <>
                              <Copy className="w-3.5 h-3.5 text-[#90CAF9]" />
                              <span>{t("common.copy")}</span>
                            </>
                          )}
                        </button>
                      </div>
                    )}

                    {(localizedBranchName || acc.routingOrSwift) && (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {localizedBranchName && (
                          <div className="rounded-xl bg-white/90 dark:bg-[#0F1F3D] border border-[#90CAF9]/50 dark:border-[#244785] px-3.5 py-2.5">
                            <span className="text-slate-400 block text-[10px] uppercase font-bold tracking-wide">
                              {t("donation.branchNameLabel")}
                            </span>
                            <span className="font-bold text-[#072B66] dark:text-slate-100 font-ubuntu-sans">
                              {localizedBranchName}
                            </span>
                          </div>
                        )}
                        {acc.routingOrSwift && (
                          <div className="rounded-xl bg-white/90 dark:bg-[#0F1F3D] border border-[#90CAF9]/50 dark:border-[#244785] px-3.5 py-2.5">
                            <span className="text-slate-400 block text-[10px] uppercase font-bold tracking-wide">
                              {t("sadaqahAdmin.routingSwiftLabel")}
                            </span>
                            <span dir="ltr" className="font-mono font-bold text-[#072B66] dark:text-slate-100 inline-block">
                              {acc.routingOrSwift}
                            </span>
                          </div>
                        )}
                      </div>
                    )}

                    {(acc.email || acc.phone) && (
                      <div className="flex flex-wrap items-center gap-3 pt-1 text-[11px]">
                        {acc.email && (
                          <a
                            href={`mailto:${acc.email}`}
                            dir="ltr"
                            className="inline-flex items-center gap-1.5 rounded-lg bg-white dark:bg-[#0F1F3D] border border-[#90CAF9]/60 dark:border-[#244785] px-2.5 py-1.5 font-semibold text-[#0D47A1] dark:text-[#90CAF9] hover:bg-[#E3F2FD]"
                          >
                            <Mail className="w-3.5 h-3.5 text-[#2196F3]" />
                            <span>{acc.email}</span>
                          </a>
                        )}
                        {acc.phone && (
                          <a
                            href={`tel:${acc.phone}`}
                            dir="ltr"
                            className="inline-flex items-center gap-1.5 rounded-lg bg-white dark:bg-[#0F1F3D] border border-[#90CAF9]/60 dark:border-[#244785] px-2.5 py-1.5 font-semibold text-[#072B66] dark:text-slate-200 hover:bg-[#E3F2FD]"
                          >
                            <Phone className="w-3.5 h-3.5 text-emerald-600" />
                            <span>{acc.phone}</span>
                          </a>
                        )}
                      </div>
                    )}

                    {localizedDescription && (
                      <p className="text-[11px] text-slate-600 dark:text-slate-300 leading-relaxed">
                        {localizedDescription}
                      </p>
                    )}

                    {(acc.imageUrl || acc.videoUrl) && (
                      <div className="flex flex-wrap items-center gap-3 pt-1">
                        {acc.imageUrl && (
                          <img
                            src={acc.imageUrl}
                            alt={cardTitle}
                            className="w-full sm:w-44 h-28 rounded-2xl object-cover border border-[#90CAF9]/60"
                          />
                        )}
                        {acc.videoUrl && (
                          <a
                            href={acc.videoUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 rounded-xl bg-[#E3F2FD] dark:bg-[#0F1F3D] border border-[#90CAF9]/70 dark:border-[#244785] px-3.5 py-2 text-xs font-bold text-[#0D47A1] dark:text-[#90CAF9] hover:bg-[#2196F3] hover:text-white transition"
                          >
                            <Video className="w-4 h-4" />
                            <span>{t("sadaqahAdmin.watchVideoLink")}</span>
                            <ExternalLink className="w-3 h-3" />
                          </a>
                        )}
                      </div>
                    )}
                  </div>
                </div>
                );
              })
            ) : (
              /* Fallback Default Official Bank Account Card */
              <div className="flex-1 flex flex-col justify-between rounded-3xl bg-gradient-to-br from-white via-[#F4F9FF] to-[#E3F2FD]/60 dark:from-[#0F1F3D] dark:via-[#13264A] dark:to-[#162C54] p-6 sm:p-7 space-y-5 border border-[#90CAF9]/80 dark:border-[#244785] shadow-[0_18px_40px_-15px_rgba(13,71,161,0.14)] hover:-translate-y-1 transition-all duration-300">
                <div className="space-y-4">
                  <div className="flex items-center justify-between border-b border-[#90CAF9]/50 dark:border-[#1E3A6D] pb-3.5">
                    <div className="flex items-center gap-2.5">
                      <div className="w-9 h-9 rounded-xl bg-[#0D47A1] dark:bg-[#2196F3] text-white flex items-center justify-center shadow-xs">
                        <Building className="w-4 h-4 text-[#90CAF9] dark:text-white" />
                      </div>
                      <div>
                        <h3 className="text-sm font-extrabold text-[#072B66] dark:text-white font-bornomala">
                          {t("donation.bankCardTitle")}
                        </h3>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400 font-bornomala">
                          {t("donation.bankCardSub")}
                        </p>
                      </div>
                    </div>
                    <span className="inline-flex items-center gap-1 text-[10px] font-bold bg-[#0D47A1] text-white px-2.5 py-0.5 rounded-full">
                      <Globe2 className="w-3 h-3 text-[#90CAF9]" />
                      <span>Bangladesh • BD</span>
                    </span>
                  </div>

                  <div className="space-y-3 text-xs">
                    <div className="rounded-xl bg-white/90 dark:bg-[#0F1F3D] border border-[#90CAF9]/50 dark:border-[#244785] px-3.5 py-2.5">
                      <span className="text-slate-400 block text-[10px] uppercase font-bold tracking-wide">
                        {t("donation.bankNameLabel")}
                      </span>
                      <span className="font-extrabold text-[#072B66] dark:text-white text-sm font-ubuntu-sans">
                        {bankAccount.bankName}
                      </span>
                    </div>

                    <div className="rounded-xl bg-white/90 dark:bg-[#0F1F3D] border border-[#90CAF9]/50 dark:border-[#244785] px-3.5 py-2.5">
                      <span className="text-slate-400 block text-[10px] uppercase font-bold tracking-wide">
                        {t("donation.accountNameLabel")}
                      </span>
                      <span className="font-bold text-[#0D47A1] dark:text-[#90CAF9] text-sm font-ubuntu-sans">
                        {bankAccount.accountName}
                      </span>
                    </div>

                    <div className="relative overflow-hidden p-3.5 rounded-xl bg-gradient-to-r from-[#072B66] to-[#0D47A1] text-white border border-[#2196F3]/40 flex items-center justify-between gap-2 shadow-sm">
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 bg-lattice-dark opacity-75"
                      />
                      <div className="relative z-10 min-w-0">
                        <span className="text-[#90CAF9] block text-[10px] uppercase font-bold tracking-wider">
                          {t("donation.accountNumberLabel")}
                        </span>
                        <span
                          dir="ltr"
                          className="font-mono font-extrabold text-base sm:text-lg text-white tracking-wider break-all inline-block"
                        >
                          {bankAccount.accountNumber}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          handleCopy(
                            String(bankAccount.accountNumber || "").replace(/\s+/g, ""),
                            "bank-acc"
                          )
                        }
                        className="relative z-10 inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white/10 hover:bg-[#2196F3] text-white border border-white/20 text-[11px] font-bold transition cursor-pointer shrink-0"
                      >
                        {copiedKey === "bank-acc" ? (
                          <>
                            <Check className="w-3.5 h-3.5 text-emerald-300" />
                            <span>{t("common.copied")}</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3.5 h-3.5 text-[#90CAF9]" />
                            <span>{t("common.copy")}</span>
                          </>
                        )}
                      </button>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-0.5">
                      <div className="rounded-xl bg-white/90 dark:bg-[#0F1F3D] border border-[#90CAF9]/50 dark:border-[#244785] px-3.5 py-2.5">
                        <span className="text-slate-400 block text-[10px] uppercase font-bold tracking-wide">
                          {t("donation.branchNameLabel")}
                        </span>
                        <span className="font-bold text-[#072B66] dark:text-slate-100 font-ubuntu-sans">
                          {bankAccount.branchName}
                        </span>
                      </div>
                      <div className="rounded-xl bg-white/90 dark:bg-[#0F1F3D] border border-[#90CAF9]/50 dark:border-[#244785] px-3.5 py-2.5">
                        <span className="text-slate-400 block text-[10px] uppercase font-bold tracking-wide">
                          {t("donation.districtLabel")}
                        </span>
                        <span className="font-bold text-[#072B66] dark:text-slate-100 font-ubuntu-sans">
                          {bankAccount.district}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="p-3.5 rounded-2xl bg-[#E3F2FD]/80 dark:bg-[#0F1F3D] border border-[#90CAF9]/70 dark:border-[#244785] text-[11px] text-[#072B66] dark:text-slate-200 leading-relaxed font-bornomala flex items-start gap-2.5">
                  <Globe2 className="w-4 h-4 text-[#2196F3] shrink-0 mt-0.5" />
                  <p>
                    <strong>{t("donation.bankGuideTitle")}</strong>{" "}
                    {t("donation.bankGuideDesc", {
                      accountName: bankAccount.accountName,
                      refCode: selectedCategory.referenceCode,
                    })}
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* Dark Navy Spotlight: International Remittance & Quick Steps */}
          <div className="relative overflow-hidden lg:col-span-5 flex flex-col justify-between rounded-3xl bg-gradient-to-br from-[#072B66] via-[#0D47A1] to-[#0B3B8C] dark:from-[#0A1E46] dark:via-[#0F2F6B] dark:to-[#15418D] text-white p-6 sm:p-7 space-y-5 border border-[#2196F3]/40 shadow-[0_18px_40px_-15px_rgba(13,71,161,0.24)] hover:-translate-y-1 transition-all duration-300">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-lattice-dark opacity-70"
            />
            <div className="relative z-10 space-y-4">
              <div className="flex items-center justify-between border-b border-white/15 pb-3.5">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-white/15 text-[#90CAF9] flex items-center justify-center border border-white/15">
                    <CreditCard className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="text-sm font-extrabold text-white font-bornomala">
                      {t("donation.intlStepsTitle")}
                    </h3>
                    <p className="text-[11px] text-[#90CAF9] font-bornomala">
                      {t("donation.intlStepsSub")}
                    </p>
                  </div>
                </div>
              </div>

              <div className="space-y-3 text-xs font-bornomala">
                <div className="rounded-2xl bg-white/10 border border-white/15 p-3.5 flex items-start gap-3">
                  <span className="w-7 h-7 rounded-xl bg-[#2196F3] text-white font-extrabold flex items-center justify-center shrink-0">
                    {formatNumber("01")}
                  </span>
                  <div>
                    <p className="font-bold text-white">
                      {t("donation.step1Title")}
                    </p>
                    <p className="text-[11px] text-[#E3F2FD]/85 mt-0.5 leading-relaxed">
                      {t("donation.step1Desc", {
                        refCode: selectedCategory.referenceCode,
                      })}
                    </p>
                  </div>
                </div>

                <div className="rounded-2xl bg-white/10 border border-white/15 p-3.5 flex items-start gap-3">
                  <span className="w-7 h-7 rounded-xl bg-[#2196F3] text-white font-extrabold flex items-center justify-center shrink-0">
                    {formatNumber("02")}
                  </span>
                  <div>
                    <p className="font-bold text-white">
                      {t("donation.step2Title")}
                    </p>
                    <p className="text-[11px] text-[#E3F2FD]/85 mt-0.5 leading-relaxed">
                      {t("donation.step2Desc")}
                    </p>
                  </div>
                </div>

                <div className="rounded-2xl bg-white/10 border border-white/15 p-3.5 flex items-start gap-3">
                  <span className="w-7 h-7 rounded-xl bg-[#2196F3] text-white font-extrabold flex items-center justify-center shrink-0">
                    {formatNumber("03")}
                  </span>
                  <div>
                    <p className="font-bold text-white">
                      {t("donation.step3Title")}
                    </p>
                    <p className="text-[11px] text-[#E3F2FD]/85 mt-0.5 leading-relaxed">
                      {t("donation.step3Desc", { whatsapp: contact.whatsapp })}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="relative z-10 pt-3 border-t border-white/15 flex flex-wrap items-center justify-between gap-2.5 text-xs">
              <span dir="ltr" className="font-ubuntu-sans font-bold text-[#E3F2FD]">
                WhatsApp: {contact.whatsapp}
              </span>
              <a
                href={`https://wa.me/${contact.whatsappNumberOnly}?text=${encodeURIComponent(
                  t("donation.waCategoryPrefill", {
                    category: selectedCategory.title,
                  })
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-xl bg-white dark:bg-[#2196F3] text-[#072B66] dark:text-white hover:bg-[#E3F2FD] dark:hover:bg-[#1976D2] px-3.5 py-2 font-extrabold transition"
              >
                <MessageCircle className="w-3.5 h-3.5 text-[#2196F3] dark:text-white" />
                <span>{t("donation.sendSlipBtn")}</span>
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* Confirmation & Transparency Banner */}
      <div className="card-white bg-gradient-to-r from-emerald-50 via-white to-blue-50 dark:from-emerald-950/30 dark:via-[#0F1F3D] dark:to-[#13264A] border border-emerald-300 dark:border-emerald-800 p-6 sm:p-8 space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-5">
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-emerald-800 dark:text-emerald-300 font-bold text-sm font-bornomala">
              <ShieldCheck className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
              <span>{t("donation.transparencyBadge")}</span>
            </div>
            <h3 className="text-base sm:text-lg font-bold text-[#0D47A1] dark:text-white font-bornomala">
              {t("donation.transparencyTitle")}
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-300 max-w-2xl leading-relaxed font-bornomala">
              {t("donation.transparencyDesc")}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <a
              href={`https://wa.me/${contact.whatsappNumberOnly}?text=${encodeURIComponent(
                t("donation.waCategoryPrefill", {
                  category: selectedCategory.title,
                })
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-primary text-xs py-2.5 px-4 font-bornomala inline-flex items-center gap-2 shadow-xs"
            >
              <MessageCircle className="w-4 h-4" />
              <span>{t("donation.requestReceiptWa")}</span>
            </a>
            <a
              href={`mailto:${contact.email}?subject=${encodeURIComponent(
                t("donation.pillBadge")
              )}`}
              className="btn-outline text-xs py-2.5 px-4 font-bornomala inline-flex items-center gap-2"
            >
              <Mail className="w-4 h-4" />
              <span>{t("donation.sendEmailBtn")}</span>
            </a>
          </div>
        </div>
      </div>

      {/* FAQs Section */}
      <div id="donation-faq" className="space-y-6 scroll-mt-24">
        <div className="text-center max-w-xl mx-auto space-y-1">
          <span className="text-xs font-bold text-[#2196F3] dark:text-[#64B5F6] uppercase tracking-wider font-bornomala">
            {t("donation.faqTag")}
          </span>
          <h2 className="text-xl sm:text-2xl font-extrabold text-[#0D47A1] dark:text-white font-bornomala">
            {t("donation.faqTitle")}
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-w-5xl mx-auto">
          {faqs.map((faq, idx) => (
            <div
              key={idx}
              className="card-white p-5 space-y-2 border border-[#90CAF9]/60 dark:border-[#244785]"
            >
              <h4 className="text-sm font-bold text-[#0D47A1] dark:text-white font-bornomala flex items-start gap-2">
                <HelpCircle className="w-4 h-4 text-[#2196F3] shrink-0 mt-0.5" />
                <span>{faq.q}</span>
              </h4>
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed font-bornomala ps-6">
                {faq.a}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Bottom CTA */}
      <div className="text-center pt-4 border-t border-[#90CAF9]/40 dark:border-[#1E3A6D]">
        <p className="text-xs text-slate-600 dark:text-slate-300 font-bornomala">
          {t("donation.bottomCtaText")}{" "}
          <Link
            href="/contact"
            className="text-[#2196F3] dark:text-[#64B5F6] font-bold hover:underline inline-flex items-center gap-1"
          >
            <span>{t("donation.goToContact")}</span>
            <ArrowRight className="w-3.5 h-3.5 rtl:rotate-180" />
          </Link>
        </p>
      </div>
    </div>
  );
}
