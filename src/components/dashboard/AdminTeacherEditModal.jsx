"use client";

import { useState, useEffect } from "react";
import { X, Landmark, Save, Loader2, Tag, Languages, BookOpen } from "lucide-react";
import { toast } from "react-toastify";
import { resolveApiMessage } from "@/lib/toast-utils";
import { buildApiUrl, buildClientAuthHeaders } from "@/lib/api-client";
import { triggerClientTagRevalidation } from "@/lib/client-cache";
import { useLanguage } from "@/context/LanguageContext";

export const FEATURED_INSTITUTIONS = [
  "Islamic University of Madinah",
  "Umm Al-Qura University",
  "Al-Azhar University",
  "International Islamic University Malaysia",
  "Qawmi Madrasa",
];

function joinList(val) {
  if (Array.isArray(val)) return val.map((v) => String(v || "").trim()).filter(Boolean).join(", ");
  if (typeof val === "string") return val.trim();
  return "";
}

function splitList(val) {
  return Array.from(
    new Set(
      String(val || "")
        .split(/[,;\n]+/)
        .map((s) => s.trim())
        .filter(Boolean)
    )
  );
}

export default function AdminTeacherEditModal({
  mode = "teacher", // "teacher" | "application"
  record = null,
  isOpen = false,
  onClose,
  onSaved,
}) {
  const { t } = useLanguage();
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState(() => ({
    name: record?.name || "",
    phone: record?.phone || "",
    gender: record?.gender || "",
    country: record?.country || record?.countryOfResidence || "",
    department: record?.department || "",
    designation: record?.designation || "",
    displayInstitution: record?.displayInstitution || "",
    currentUniversity: record?.currentUniversity || record?.university || "",
    institutionAttended: record?.institutionAttended || "",
    qualification: record?.qualification || "",
    fieldOfStudy: record?.fieldOfStudy || "",
    experience: record?.experience || "",
    subjectsText: joinList(record?.subjects),
    languagesText: joinList(record?.languages),
    bio: record?.bio || "",
  }));

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e) => {
      if (e.key === "Escape" && !saving) onClose?.();
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [isOpen, saving, onClose]);

  if (!isOpen || !record) return null;

  const recordId = record._id || record.id;
  const isTeacherMode = mode === "teacher";

  const quickPickList = Array.from(
    new Set(
      [
        form.currentUniversity,
        form.institutionAttended,
        ...FEATURED_INSTITUTIONS,
      ]
        .map((s) => String(s || "").trim())
        .filter(Boolean)
    )
  );

  const parsedSubjectTags = splitList(form.subjectsText);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!recordId) return;
    if (!form.name.trim()) {
      toast.error(t("profile.errNameRequired"));
      return;
    }

    setSaving(true);
    try {
      const payload = {
        name: form.name.trim(),
        phone: form.phone.trim(),
        gender: form.gender,
        country: form.country.trim(),
        department: form.department.trim(),
        designation: form.designation.trim(),
        displayInstitution: form.displayInstitution.trim(),
        currentUniversity: form.currentUniversity.trim(),
        institutionAttended: form.institutionAttended.trim(),
        qualification: form.qualification.trim(),
        fieldOfStudy: form.fieldOfStudy.trim(),
        experience: form.experience.trim(),
        subjects: parsedSubjectTags,
        languages: splitList(form.languagesText),
        bio: form.bio.trim(),
      };

      const endpoint = isTeacherMode
        ? `/api/users/users/${encodeURIComponent(recordId)}/teacher-profile`
        : `/api/teacher-applications/${encodeURIComponent(recordId)}`;
      const method = isTeacherMode ? "PATCH" : "PUT";

      const res = await fetch(buildApiUrl(endpoint), {
        method,
        headers: buildClientAuthHeaders(),
        body: JSON.stringify(payload),
      });
      const data = await res.json().catch(() => ({}));

      if (res.ok && data.success) {
        triggerClientTagRevalidation(["faculty"]);
        toast.success(
          isTeacherMode
            ? t("teachersMgmt.profileUpdatedToast")
            : t("teachersMgmt.appUpdatedToast")
        );
        onSaved?.(isTeacherMode ? data.user : data.application);
        onClose?.();
      } else {
        toast.error(resolveApiMessage(data.message, t("teachersMgmt.errUpdateRecord"), t));
      }
    } catch (err) {
      console.error("Admin edit teacher/application error:", err);
      toast.error(t("toasts.networkError"));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[70] bg-[#072B66]/70 dark:bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto"
      onClick={() => {
        if (!saving) onClose?.();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        onClick={(e) => e.stopPropagation()}
        className="bg-white dark:bg-[#0F1F3D] rounded-3xl max-w-2xl w-full shadow-2xl border border-[#90CAF9]/75 dark:border-[#1E3A6D] overflow-hidden my-6 flex flex-col max-h-[90vh]"
      >
        {/* Header */}
        <div className="px-6 py-4 bg-[#F4F9FF] dark:bg-[#13264A] border-b border-[#90CAF9]/60 dark:border-[#1E3A6D] flex items-center justify-between gap-3 shrink-0">
          <div>
            <h3 className="font-extrabold text-sm sm:text-base text-[#072B66] dark:text-white flex items-center gap-2">
              <Landmark className="w-4 h-4 text-[#2196F3]" />
              <span>
                {isTeacherMode
                  ? t("teachersMgmt.editModalTitleTeacher")
                  : t("teachersMgmt.editModalTitleApp")}
              </span>
            </h3>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5" dir="ltr">
              {record.email}
            </p>
          </div>
          <button
            type="button"
            disabled={saving}
            onClick={onClose}
            aria-label={t("common.close")}
            className="p-1.5 rounded-xl bg-white dark:bg-[#0F1F3D] border border-slate-200 dark:border-[#244785] text-slate-500 hover:text-slate-800 dark:hover:text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 space-y-5 text-xs">
          {/* Highlighted Institution Control (Featured Box) */}
          <div className="rounded-2xl bg-gradient-to-br from-[#E3F2FD]/75 via-[#F4F9FF] to-white dark:from-[#162C54] dark:via-[#13264A] dark:to-[#0F1F3D] border border-[#2196F3]/50 dark:border-[#244785] p-4 space-y-2.5">
            <label className="block font-extrabold text-[#0D47A1] dark:text-[#90CAF9] flex items-center gap-1.5">
              <Landmark className="w-4 h-4 text-[#2196F3]" />
              <span>{t("teachersMgmt.highlightedInstLabel")}</span>
            </label>
            <input
              type="text"
              value={form.displayInstitution}
              onChange={(e) => setForm({ ...form, displayInstitution: e.target.value })}
              placeholder={t("teachersMgmt.highlightedInstPlaceholder")}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#90CAF9] dark:border-[#244785] bg-white dark:bg-[#0B1730] text-slate-800 dark:text-white font-bold focus:outline-none focus:border-[#2196F3]"
            />
            <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
              <span className="text-[10px] font-bold text-slate-500 dark:text-slate-400">
                {t("teachersMgmt.quickPickInstitutions")}
              </span>
              {quickPickList.map((inst) => (
                <button
                  key={inst}
                  type="button"
                  onClick={() => setForm({ ...form, displayInstitution: inst })}
                  className={`px-2.5 py-1 rounded-full text-[10px] font-bold border transition cursor-pointer ${
                    form.displayInstitution === inst
                      ? "bg-[#0D47A1] dark:bg-[#2196F3] text-white border-[#0D47A1] dark:border-[#2196F3]"
                      : "bg-white dark:bg-[#0B1730] text-[#0D47A1] dark:text-[#90CAF9] border-[#90CAF9]/70 dark:border-[#244785] hover:border-[#2196F3]"
                  }`}
                >
                  {inst}
                </button>
              ))}
              {form.displayInstitution && (
                <button
                  type="button"
                  onClick={() => setForm({ ...form, displayInstitution: "" })}
                  className="px-2 py-1 rounded-full text-[10px] font-bold text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 cursor-pointer"
                >
                  {t("common.reset")}
                </button>
              )}
            </div>
            <p className="text-[10px] text-slate-500 dark:text-slate-400">
              {t("teachersMgmt.highlightedInstHint")}
            </p>
          </div>

          {/* Core Identity & Academic Fields */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block font-bold text-[#0D47A1] dark:text-[#90CAF9] mb-1">
                {t("profile.fullName")} *
              </label>
              <input
                type="text"
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-[#90CAF9]/70 dark:border-[#244785] bg-[#F8FBFF] dark:bg-[#0B1730] text-slate-800 dark:text-white focus:outline-none focus:border-[#2196F3]"
              />
            </div>

            <div>
              <label className="block font-bold text-[#0D47A1] dark:text-[#90CAF9] mb-1">
                {t("profile.phone")}
              </label>
              <input
                type="text"
                dir="ltr"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-[#90CAF9]/70 dark:border-[#244785] bg-[#F8FBFF] dark:bg-[#0B1730] text-slate-800 dark:text-white focus:outline-none focus:border-[#2196F3]"
              />
            </div>

            <div>
              <label className="block font-bold text-[#0D47A1] dark:text-[#90CAF9] mb-1">
                {t("teachersMgmt.currentUniversityLabel")}
              </label>
              <input
                type="text"
                value={form.currentUniversity}
                onChange={(e) => setForm({ ...form, currentUniversity: e.target.value })}
                placeholder={t("teachersMgmt.currentUniversityPlaceholder")}
                className="w-full px-3 py-2 rounded-xl border border-[#90CAF9]/70 dark:border-[#244785] bg-[#F8FBFF] dark:bg-[#0B1730] text-slate-800 dark:text-white focus:outline-none focus:border-[#2196F3]"
              />
            </div>

            <div>
              <label className="block font-bold text-[#0D47A1] dark:text-[#90CAF9] mb-1">
                {t("teachersMgmt.institutionAttendedLabel")}
              </label>
              <input
                type="text"
                value={form.institutionAttended}
                onChange={(e) => setForm({ ...form, institutionAttended: e.target.value })}
                placeholder={t("teachersMgmt.institutionAttendedPlaceholder")}
                className="w-full px-3 py-2 rounded-xl border border-[#90CAF9]/70 dark:border-[#244785] bg-[#F8FBFF] dark:bg-[#0B1730] text-slate-800 dark:text-white focus:outline-none focus:border-[#2196F3]"
              />
            </div>

            <div>
              <label className="block font-bold text-[#0D47A1] dark:text-[#90CAF9] mb-1">
                {t("teachersMgmt.qualificationLabel")}
              </label>
              <input
                type="text"
                value={form.qualification}
                onChange={(e) => setForm({ ...form, qualification: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-[#90CAF9]/70 dark:border-[#244785] bg-[#F8FBFF] dark:bg-[#0B1730] text-slate-800 dark:text-white focus:outline-none focus:border-[#2196F3]"
              />
            </div>

            <div>
              <label className="block font-bold text-[#0D47A1] dark:text-[#90CAF9] mb-1">
                {t("teachersMgmt.fieldOfStudyLabel")}
              </label>
              <input
                type="text"
                value={form.fieldOfStudy}
                onChange={(e) => setForm({ ...form, fieldOfStudy: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-[#90CAF9]/70 dark:border-[#244785] bg-[#F8FBFF] dark:bg-[#0B1730] text-slate-800 dark:text-white focus:outline-none focus:border-[#2196F3]"
              />
            </div>

            <div>
              <label className="block font-bold text-[#0D47A1] dark:text-[#90CAF9] mb-1">
                {t("teachersMgmt.departmentLabel")}
              </label>
              <input
                type="text"
                value={form.department}
                onChange={(e) => setForm({ ...form, department: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-[#90CAF9]/70 dark:border-[#244785] bg-[#F8FBFF] dark:bg-[#0B1730] text-slate-800 dark:text-white focus:outline-none focus:border-[#2196F3]"
              />
            </div>

            <div>
              <label className="block font-bold text-[#0D47A1] dark:text-[#90CAF9] mb-1">
                {t("teachersMgmt.experienceLabel")}
              </label>
              <input
                type="text"
                value={form.experience}
                onChange={(e) => setForm({ ...form, experience: e.target.value })}
                placeholder={t("teachersMgmt.experiencePlaceholder")}
                className="w-full px-3 py-2 rounded-xl border border-[#90CAF9]/70 dark:border-[#244785] bg-[#F8FBFF] dark:bg-[#0B1730] text-slate-800 dark:text-white focus:outline-none focus:border-[#2196F3]"
              />
            </div>

            <div>
              <label className="block font-bold text-[#0D47A1] dark:text-[#90CAF9] mb-1">
                {t("profile.gender")}
              </label>
              <select
                value={form.gender}
                onChange={(e) => setForm({ ...form, gender: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-[#90CAF9]/70 dark:border-[#244785] bg-[#F8FBFF] dark:bg-[#0B1730] text-slate-800 dark:text-white focus:outline-none focus:border-[#2196F3]"
              >
                <option value="">{t("profile.selectGender")}</option>
                <option value="male">{t("profile.genderMale")}</option>
                <option value="female">{t("profile.genderFemale")}</option>
              </select>
            </div>

            <div>
              <label className="block font-bold text-[#0D47A1] dark:text-[#90CAF9] mb-1">
                {t("idCard.countryLabel")}
              </label>
              <input
                type="text"
                value={form.country}
                onChange={(e) => setForm({ ...form, country: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-[#90CAF9]/70 dark:border-[#244785] bg-[#F8FBFF] dark:bg-[#0B1730] text-slate-800 dark:text-white focus:outline-none focus:border-[#2196F3]"
              />
            </div>
          </div>

          {/* Subjects Tags */}
          <div className="space-y-1.5">
            <label className="block font-bold text-[#0D47A1] dark:text-[#90CAF9] flex items-center gap-1.5">
              <Tag className="w-3.5 h-3.5 text-[#2196F3]" />
              <span>{t("teachersMgmt.subjectsLabel")}</span>
            </label>
            <input
              type="text"
              value={form.subjectsText}
              onChange={(e) => setForm({ ...form, subjectsText: e.target.value })}
              placeholder={t("teachersMgmt.subjectsPlaceholder")}
              className="w-full px-3 py-2 rounded-xl border border-[#90CAF9]/70 dark:border-[#244785] bg-[#F8FBFF] dark:bg-[#0B1730] text-slate-800 dark:text-white focus:outline-none focus:border-[#2196F3]"
            />
            {parsedSubjectTags.length > 0 && (
              <div className="flex flex-wrap gap-1.5 pt-1">
                {parsedSubjectTags.map((tag) => (
                  <span
                    key={tag}
                    className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-[#E3F2FD] dark:bg-[#162C54] text-[#0D47A1] dark:text-[#90CAF9] border border-[#90CAF9]/60 dark:border-[#244785]"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* Languages */}
          <div className="space-y-1.5">
            <label className="block font-bold text-[#0D47A1] dark:text-[#90CAF9] flex items-center gap-1.5">
              <Languages className="w-3.5 h-3.5 text-[#2196F3]" />
              <span>{t("teachersMgmt.languagesLabel")}</span>
            </label>
            <input
              type="text"
              value={form.languagesText}
              onChange={(e) => setForm({ ...form, languagesText: e.target.value })}
              placeholder={t("teachersMgmt.languagesPlaceholder")}
              className="w-full px-3 py-2 rounded-xl border border-[#90CAF9]/70 dark:border-[#244785] bg-[#F8FBFF] dark:bg-[#0B1730] text-slate-800 dark:text-white focus:outline-none focus:border-[#2196F3]"
            />
          </div>

          {/* Bio */}
          <div className="space-y-1.5">
            <label className="block font-bold text-[#0D47A1] dark:text-[#90CAF9] flex items-center gap-1.5">
              <BookOpen className="w-3.5 h-3.5 text-[#2196F3]" />
              <span>{t("teachersMgmt.bioLabel")}</span>
            </label>
            <textarea
              rows={3}
              value={form.bio}
              onChange={(e) => setForm({ ...form, bio: e.target.value })}
              placeholder={t("teachersMgmt.bioPlaceholder")}
              className="w-full px-3 py-2 rounded-xl border border-[#90CAF9]/70 dark:border-[#244785] bg-[#F8FBFF] dark:bg-[#0B1730] text-slate-800 dark:text-white focus:outline-none focus:border-[#2196F3]"
            />
          </div>

          {/* Footer Buttons */}
          <div className="flex justify-end gap-2 pt-3 border-t border-slate-100 dark:border-[#1E3A6D]">
            <button
              type="button"
              disabled={saving}
              onClick={onClose}
              className="btn-outline py-2 px-4 text-xs"
            >
              {t("common.cancel")}
            </button>
            <button
              type="submit"
              disabled={saving}
              className="btn-primary py-2 px-5 text-xs"
            >
              {saving ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  <span>{t("common.saving")}</span>
                </>
              ) : (
                <>
                  <Save className="w-3.5 h-3.5" />
                  <span>{t("common.saveChanges")}</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
