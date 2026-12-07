"use client";

import { useState } from "react";
import {
  Mail,
  Phone,
  Globe2,
  Send,
  CheckCircle2,
  MessageSquare,
  Clock,
  Sparkles,
  ArrowUpRight,
  Headphones,
} from "lucide-react";
import { toast } from "react-toastify";
import { siteConfig } from "@/config/siteConfig";
import { useLanguage } from "@/context/LanguageContext";

const COUNTRIES = [
  { code: "+61", name: "Australia", iso: "AU" },
  { code: "+880", name: "Bangladesh", iso: "BD" },
  { code: "+1", name: "Canada", iso: "CA" },
  { code: "+33", name: "France", iso: "FR" },
  { code: "+49", name: "Germany", iso: "DE" },
  { code: "+91", name: "India", iso: "IN" },
  { code: "+39", name: "Italy", iso: "IT" },
  { code: "+81", name: "Japan", iso: "JP" },
  { code: "+965", name: "Kuwait", iso: "KW" },
  { code: "+60", name: "Malaysia", iso: "MY" },
  { code: "+968", name: "Oman", iso: "OM" },
  { code: "+92", name: "Pakistan", iso: "PK" },
  { code: "+974", name: "Qatar", iso: "QA" },
  { code: "+966", name: "Saudi Arabia", iso: "SA" },
  { code: "+65", name: "Singapore", iso: "SG" },
  { code: "+971", name: "United Arab Emirates", iso: "AE" },
  { code: "+44", name: "United Kingdom", iso: "GB" },
  { code: "+1", name: "United States", iso: "US" },
  { code: "other", name: "Other", iso: "OTHER" },
];

export default function ContactComponent() {
  const { t } = useLanguage();
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    countryCode: "",
    phone: "",
    country: "",
    countryOther: "",
    subject: siteConfig.contactSubjects?.[0] || "",
    message: "",
  });
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.email.trim()) {
      toast.error(t("contact.errEmailRequired"));
      return;
    }
    if (!formData.country) {
      toast.error(t("contact.errCountryRequired"));
      return;
    }
    if (formData.country === "Other" && !formData.countryOther.trim()) {
      toast.error(t("contact.errCountryOther"));
      return;
    }
    setSubmitted(true);
    toast.success(t("contact.successToast"));
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#F4F9FF] via-white to-[#E3F2FD]/40 dark:from-[#081226] dark:via-[#0B1730] dark:to-[#0F1F3D] font-bornomala transition-colors duration-200">
      {/* UPPER DARK ARCHITECTURAL HERO BAND */}
      <section className="relative overflow-hidden bg-gradient-to-br from-[#072B66] via-[#0D47A1] to-[#1565C0] dark:from-[#04112B] dark:via-[#081D45] dark:to-[#0D3270] text-white pt-12 pb-28 sm:pt-16 sm:pb-32">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-15 bg-lattice"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 end-1/4 h-80 w-80 rounded-full bg-[#2196F3]/30 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute bottom-0 start-10 h-64 w-64 rounded-full bg-[#90CAF9]/15 blur-3xl"
        />

        <div className="relative max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="inline-flex items-center gap-2 rounded-full bg-white/10 backdrop-blur-md border border-white/20 px-4 py-1.5 text-xs font-bold text-[#90CAF9] mb-4">
            <Headphones className="w-3.5 h-3.5" />
            <span>{t("contact.heroBadge")}</span>
          </div>

          <h1 className="text-2xl sm:text-4xl lg:text-[44px] font-extrabold tracking-tight leading-[1.2] text-white">
            {t("contact.titleStart")}{" "}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#90CAF9] to-white">
              {t("contact.titleHighlight")}
            </span>
          </h1>

          <p className="mt-3.5 text-xs sm:text-base text-[#E3F2FD]/90 max-w-2xl mx-auto leading-relaxed">
            {t("contact.subtitle")}
          </p>
        </div>
      </section>

      {/* OVERLAPPING FLOATING CONTACT CHANNEL CARDS */}
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-16 sm:-mt-20">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <a
            href={`mailto:${siteConfig.contact.email}`}
            className="group rounded-3xl bg-white dark:bg-[#0F1F3D] border border-[#90CAF9]/70 dark:border-[#1E3A6D] p-6 shadow-[0_18px_40px_-15px_rgba(13,71,161,0.14)] dark:shadow-black/30 hover:border-[#2196F3] transition-all duration-200 hover:-translate-y-1 flex items-start gap-4"
          >
            <div className="w-12 h-12 rounded-2xl bg-[#E3F2FD] dark:bg-[#162C54] text-[#0D47A1] dark:text-[#90CAF9] flex items-center justify-center shrink-0 group-hover:bg-[#0D47A1] group-hover:text-white transition-colors">
              <Mail className="w-6 h-6 text-[#2196F3] group-hover:text-white transition-colors" />
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-bold text-[#2196F3] dark:text-[#64B5F6]">
                  {t("contact.card1Label")}
                </span>
                <ArrowUpRight className="w-4 h-4 text-slate-400 group-hover:text-[#0D47A1] dark:group-hover:text-white transition-colors shrink-0" />
              </div>
              <p
                dir="ltr"
                className="text-sm sm:text-[15px] font-extrabold text-[#0D47A1] dark:text-white truncate mt-0.5 font-ubuntu-sans"
              >
                {siteConfig.contact.email}
              </p>
              <span className="text-xs text-slate-500 dark:text-slate-400 block mt-1">
                {t("contact.card1Sub")}
              </span>
            </div>
          </a>

          <a
            href={`tel:${siteConfig.contact.phone.replace(/\s+/g, "")}`}
            className="group rounded-3xl bg-white dark:bg-[#0F1F3D] border border-[#90CAF9]/70 dark:border-[#1E3A6D] p-6 shadow-[0_18px_40px_-15px_rgba(13,71,161,0.14)] dark:shadow-black/30 hover:border-[#2196F3] transition-all duration-200 hover:-translate-y-1 flex items-start gap-4"
          >
            <div className="w-12 h-12 rounded-2xl bg-[#E3F2FD] dark:bg-[#162C54] text-[#0D47A1] dark:text-[#90CAF9] flex items-center justify-center shrink-0 group-hover:bg-[#0D47A1] group-hover:text-white transition-colors">
              <Phone className="w-6 h-6 text-[#2196F3] group-hover:text-white transition-colors" />
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-bold text-[#2196F3] dark:text-[#64B5F6]">
                  {t("contact.card2Label")}
                </span>
                <ArrowUpRight className="w-4 h-4 text-slate-400 group-hover:text-[#0D47A1] dark:group-hover:text-white transition-colors shrink-0" />
              </div>
              <p
                dir="ltr"
                className="text-sm sm:text-[15px] font-extrabold text-[#0D47A1] dark:text-white mt-0.5 font-ubuntu-sans"
              >
                {siteConfig.contact.phone}
              </p>
              <span className="text-xs text-slate-500 dark:text-slate-400 block mt-1">
                {t("brand.supportHours")}
              </span>
            </div>
          </a>

          <div className="rounded-3xl bg-white dark:bg-[#0F1F3D] border border-[#90CAF9]/70 dark:border-[#1E3A6D] p-6 shadow-[0_18px_40px_-15px_rgba(13,71,161,0.14)] dark:shadow-black/30 flex items-start gap-4 transition-transform duration-200 hover:-translate-y-1">
            <div className="w-12 h-12 rounded-2xl bg-[#0D47A1] dark:bg-[#2196F3] text-white flex items-center justify-center shrink-0">
              <Globe2 className="w-6 h-6 text-[#90CAF9] dark:text-white" />
            </div>
            <div className="min-w-0 flex-1">
              <span className="text-[11px] font-bold text-[#2196F3] dark:text-[#64B5F6] block">
                {t("contact.card3Label")}
              </span>
              <h3 className="text-sm sm:text-[15px] font-extrabold text-[#0D47A1] dark:text-white mt-0.5">
                {t("brand.serviceArea")}
              </h3>
              <span className="text-xs text-slate-500 dark:text-slate-400 block mt-1">
                {t("brand.mode")}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* MAIN 12-COLUMN BENTO SECTION */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20 space-y-10">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-8 border-b border-[#90CAF9]/50 dark:border-[#1E3A6D]">
          <div className="space-y-2.5 max-w-2xl">
            <div className="inline-flex items-center gap-2 rounded-full bg-white dark:bg-[#162C54] border border-[#90CAF9]/80 dark:border-[#244785] px-3.5 py-1 text-xs font-bold text-[#0D47A1] dark:text-[#90CAF9] shadow-2xs">
              <Sparkles className="w-3.5 h-3.5 text-[#2196F3]" />
              <span>{t("contact.formBadge")}</span>
            </div>

            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-[#0D47A1] dark:text-white tracking-tight leading-tight">
              {t("contact.formHeadingStart")}{" "}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#0D47A1] to-[#2196F3] dark:from-[#64B5F6] dark:to-[#90CAF9]">
                {t("contact.formHeadingHighlight")}
              </span>
            </h2>
          </div>

          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 max-w-md lg:text-end leading-relaxed">
            {t("contact.formSubtitle")}
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* LEFT COLUMN */}
          <aside className="lg:col-span-5 space-y-6">
            <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#072B66] via-[#0D47A1] to-[#1565C0] dark:from-[#0A1E46] dark:via-[#0F2F6B] dark:to-[#15418D] text-white p-7 sm:p-8 shadow-[0_18px_40px_-15px_rgba(13,71,161,0.28)] dark:border dark:border-[#244785] flex flex-col justify-between transition-transform duration-200 hover:-translate-y-1">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 opacity-15 bg-lattice"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -bottom-16 -end-16 h-48 w-48 rounded-full bg-[#2196F3]/35 blur-2xl"
              />

              <div className="relative space-y-5">
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 backdrop-blur-md border border-white/25 px-3 py-1 text-[11px] font-bold text-[#90CAF9]">
                    <Globe2 className="w-3.5 h-3.5" />
                    <span>{t("brand.mode")}</span>
                  </span>
                  <span className="rounded-lg bg-white/15 px-2.5 py-1 text-xs font-extrabold text-[#90CAF9]">
                    {t("contact.online247")}
                  </span>
                </div>

                <div>
                  <h3 className="text-xl sm:text-2xl font-extrabold text-white leading-snug">
                    {t("footer.presenceTitle")}
                  </h3>
                  <p className="mt-2.5 text-xs sm:text-sm text-[#E3F2FD]/90 leading-relaxed">
                    {t("contact.presenceSummary")}
                  </p>
                </div>

                <div className="rounded-2xl bg-white/10 backdrop-blur-xs border border-white/15 p-4 space-y-2.5 text-xs">
                  <div className="flex items-center gap-2.5 text-white font-semibold">
                    <Clock className="w-4 h-4 text-[#90CAF9] shrink-0" />
                    <span>
                      {t("contact.supportHoursPrefix")}:{" "}
                      {t("brand.supportHours")}
                    </span>
                  </div>
                  <div className="flex items-center gap-2.5 text-white font-semibold">
                    <MessageSquare className="w-4 h-4 text-[#90CAF9] shrink-0" />
                    <span>{t("contact.fastResponse")}</span>
                  </div>
                </div>
              </div>

              <div className="relative mt-8 pt-4 border-t border-white/15 flex items-center justify-between text-[11px] font-bold text-[#90CAF9]">
                <span>{t("brand.short")}</span>
                <span>{t("contact.globalOnlineService")}</span>
              </div>
            </div>

            <div className="rounded-3xl bg-[#F4F9FF] dark:bg-[#13264A] border border-[#90CAF9]/80 dark:border-[#244785] p-6 shadow-[0_18px_40px_-15px_rgba(13,71,161,0.12)] space-y-2.5">
              <h4 className="text-sm font-extrabold text-[#0D47A1] dark:text-[#90CAF9]">
                {t("contact.tipTitle")}
              </h4>
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                {t("contact.tipDesc")}
              </p>
            </div>
          </aside>

          {/* RIGHT COLUMN: Form Card */}
          <div className="lg:col-span-7 rounded-3xl bg-white dark:bg-[#0F1F3D] border border-[#90CAF9]/80 dark:border-[#244785] overflow-hidden shadow-[0_18px_40px_-15px_rgba(13,71,161,0.14)] dark:shadow-black/30">
            <div className="h-1.5 bg-gradient-to-r from-[#072B66] via-[#2196F3] to-[#0D47A1]" />

            <div className="p-6 sm:p-8 lg:p-9">
              {submitted ? (
                <div className="text-center py-12 space-y-4 max-w-md mx-auto">
                  <div className="w-16 h-16 rounded-full bg-emerald-100 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 border border-emerald-300 dark:border-emerald-800 flex items-center justify-center mx-auto shadow-xs">
                    <CheckCircle2 className="w-9 h-9" />
                  </div>
                  <h3 className="text-xl sm:text-2xl font-extrabold text-[#0D47A1] dark:text-white">
                    {t("contact.successTitle")}
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                    {t("contact.successDescPrefix")}
                    <span className="font-bold text-[#0D47A1] dark:text-[#90CAF9] font-ubuntu-sans">
                      {formData.email}
                    </span>
                    {t("contact.successDescSuffix")}
                  </p>
                  <div className="pt-2">
                    <button
                      type="button"
                      onClick={() => setSubmitted(false)}
                      className="btn-outline"
                    >
                      {t("contact.sendAnother")}
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-5">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div className="form-group">
                      <label className="form-label">
                        {t("contact.yourName")} *
                      </label>
                      <input
                        type="text"
                        required
                        value={formData.name}
                        onChange={(e) =>
                          setFormData({ ...formData, name: e.target.value })
                        }
                        className="form-input"
                        placeholder={t("placeholders.fullName")}
                      />
                    </div>

                    <div className="form-group">
                      <label className="form-label">
                        {t("contact.yourEmail")} *
                      </label>
                      <input
                        type="email"
                        required
                        value={formData.email}
                        onChange={(e) =>
                          setFormData({ ...formData, email: e.target.value })
                        }
                        className="form-input"
                        placeholder={t("placeholders.email")}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div className="form-group">
                      <label className="form-label">
                        {t("contact.whatsappOptional")}
                      </label>
                      <div className="flex rounded-xl overflow-hidden border border-[#90CAF9] dark:border-[#244785] focus-within:border-[#2196F3] focus-within:ring-2 focus-within:ring-[#2196F3]/20 bg-white dark:bg-[#13264A] transition shadow-2xs">
                        <select
                          value={formData.countryCode}
                          onChange={(e) =>
                            setFormData({
                              ...formData,
                              countryCode: e.target.value,
                            })
                          }
                          className="bg-[#F4F9FF] dark:bg-[#162C54] border-e border-[#90CAF9] dark:border-[#244785] px-2.5 py-2.5 text-xs font-bold text-[#0D47A1] dark:text-[#90CAF9] focus:outline-none w-32 shrink-0 cursor-pointer"
                        >
                          <option value="">{t("contact.dialCode")}</option>
                          {COUNTRIES.filter((c) => c.code !== "other").map(
                            (c, i) => (
                              <option key={i} value={c.code}>
                                {c.iso} ({c.code})
                              </option>
                            )
                          )}
                        </select>
                        <input
                          type="tel"
                          dir="ltr"
                          value={formData.phone}
                          onChange={(e) =>
                            setFormData({ ...formData, phone: e.target.value })
                          }
                          className="flex-1 min-w-0 px-3 py-2.5 text-xs sm:text-sm text-slate-800 dark:text-slate-100 placeholder-slate-400 focus:outline-none bg-transparent"
                          placeholder={t("placeholders.whatsapp")}
                        />
                      </div>
                    </div>

                    <div className="form-group">
                      <label className="form-label">
                        {t("contact.countryLabel")} *
                      </label>
                      <select
                        required
                        value={formData.country}
                        onChange={(e) =>
                          setFormData({ ...formData, country: e.target.value })
                        }
                        className="form-select cursor-pointer"
                      >
                        <option value="" disabled>
                          {t("contact.selectCountry")}
                        </option>
                        {COUNTRIES.map((c, i) => (
                          <option key={i} value={c.name}>
                            {c.name === "Other"
                              ? t("contact.otherCountryOption")
                              : c.name}
                          </option>
                        ))}
                      </select>

                      {formData.country === "Other" && (
                        <input
                          type="text"
                          required
                          value={formData.countryOther}
                          onChange={(e) =>
                            setFormData({
                              ...formData,
                              countryOther: e.target.value,
                            })
                          }
                          placeholder={t("contact.otherCountryInput")}
                          className="form-input text-xs mt-2.5"
                        />
                      )}
                    </div>
                  </div>

                  <div className="form-group">
                    <label className="form-label">
                      {t("contact.subject")} *
                    </label>
                    <select
                      value={formData.subject}
                      onChange={(e) =>
                        setFormData({ ...formData, subject: e.target.value })
                      }
                      className="form-select font-semibold text-[#0D47A1] dark:text-slate-100"
                    >
                      {siteConfig.contactSubjects.map((sub, i) => (
                        <option key={i} value={sub}>
                          {sub}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="form-group">
                    <label className="form-label">
                      {t("contact.message")} *
                    </label>
                    <textarea
                      required
                      rows={4}
                      value={formData.message}
                      onChange={(e) =>
                        setFormData({ ...formData, message: e.target.value })
                      }
                      className="form-textarea"
                      placeholder={t("contact.messagePlaceholder")}
                    />
                  </div>

                  <div className="pt-3 border-t border-[#90CAF9]/40 dark:border-[#1E3A6D] flex justify-end">
                    <button
                      type="submit"
                      className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#0D47A1] to-[#2196F3] px-8 py-3.5 text-sm font-bold text-white shadow-lg shadow-[#0D47A1]/20 transition-all duration-200 hover:shadow-xl hover:-translate-y-0.5 cursor-pointer"
                    >
                      <Send className="w-4 h-4 rtl:rotate-180" />
                      <span>{t("contact.sendMessage")}</span>
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
