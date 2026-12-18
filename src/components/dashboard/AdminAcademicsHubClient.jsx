"use client";

import Link from "next/link";
import {
  Briefcase,
  GraduationCap,
  BookOpen,
  Award,
  ArrowUpRight,
  Layers,
} from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";

export default function AdminAcademicsHubClient() {
  const { t } = useLanguage();

  const modules = [
    {
      id: "teachers",
      title: t("sidebar.teachersMgmt"),
      icon: Briefcase,
      href: "/dashboard/admin/academics/teachers-management/directory",
      links: [
        { label: t("sidebar.allTeachers"), href: "/dashboard/admin/academics/teachers-management/directory" },
        { label: t("sidebar.teacherApps"), href: "/dashboard/admin/academics/teachers-management/applications" },
        { label: t("sidebar.teacherAttendance"), href: "/dashboard/admin/academics/teachers-management/attendance" },
        { label: t("sidebar.teacherLeaves"), href: "/dashboard/admin/academics/teachers-management/leaves" },
      ],
    },
    {
      id: "students",
      title: t("sidebar.studentsMgmt"),
      icon: GraduationCap,
      href: "/dashboard/admin/academics/students-management/directory",
      links: [
        { label: t("sidebar.allStudents"), href: "/dashboard/admin/academics/students-management/directory" },
        { label: t("sidebar.newAdmissions"), href: "/dashboard/admin/academics/students-management/admissions" },
        { label: t("sidebar.batchesClasses"), href: "/dashboard/admin/academics/students-management/batches" },
        { label: t("sidebar.studentAttendance"), href: "/dashboard/admin/academics/students-management/attendance" },
        { label: t("sidebar.monthlyReports"), href: "/dashboard/admin/academics/students-management/reports" },
        { label: t("sidebar.studentStatus"), href: "/dashboard/admin/academics/students-management/status" },
      ],
    },
    {
      id: "courses",
      title: t("sidebar.coursesMgmt"),
      icon: BookOpen,
      href: "/dashboard/admin/academics/course-management",
      links: [
        { label: t("sidebar.allCoursesCatalog"), href: "/dashboard/admin/academics/course-management" },
        { label: t("sidebar.createCourse"), href: "/dashboard/admin/academics/course-management/create" },
      ],
    },
    {
      id: "certificates",
      title: t("sidebar.certificatesGen"),
      icon: Award,
      href: "/dashboard/admin/academics/certificates",
      links: [
        { label: t("sidebar.certificatesGen"), href: "/dashboard/admin/academics/certificates" },
      ],
    },
  ];

  return (
    <div className="space-y-6 pb-10">
      <div className="bg-white dark:bg-[#0F1F3D] p-5 sm:p-6 rounded-2xl border border-[#90CAF9]/60 dark:border-[#1E3A6D] shadow-2xs">
        <div className="flex flex-wrap items-center gap-2 text-xs font-bold text-slate-400 dark:text-slate-500 mb-1">
          <Link
            href="/dashboard/admin/overview"
            className="text-[#2196F3] dark:text-[#64B5F6] hover:underline"
          >
            {t("sidebar.adminDashboard")}
          </Link>
          <span>/</span>
          <span className="text-[#0D47A1] dark:text-[#90CAF9]">
            {t("sidebar.academicsMgmt")}
          </span>
        </div>
        <h1 className="text-xl sm:text-2xl font-black text-[#0D47A1] dark:text-white flex items-center gap-2">
          <Layers className="w-6 h-6 text-[#2196F3] dark:text-[#64B5F6] shrink-0" />
          <span>{t("sidebar.academicsMgmt")}</span>
        </h1>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {modules.map((mod) => {
          const Icon = mod.icon;
          return (
            <div
              key={mod.id}
              className="rounded-2xl bg-white dark:bg-[#0F1F3D] border border-[#90CAF9]/60 dark:border-[#1E3A6D] p-5 shadow-2xs space-y-4 flex flex-col justify-between"
            >
              <div className="flex items-center justify-between gap-3 border-b border-[#90CAF9]/35 dark:border-[#1E3A6D] pb-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-[#E3F2FD] dark:bg-[#162C54] text-[#0D47A1] dark:text-[#64B5F6] flex items-center justify-center shrink-0">
                    <Icon className="w-5 h-5 text-[#2196F3] dark:text-[#64B5F6]" />
                  </div>
                  <h2 className="text-base font-extrabold text-[#0D47A1] dark:text-white">
                    {mod.title}
                  </h2>
                </div>
                <Link
                  href={mod.href}
                  className="p-2 rounded-xl bg-[#F4F9FF] dark:bg-[#13264A] text-[#0D47A1] dark:text-[#90CAF9] hover:bg-[#0D47A1] hover:text-white transition"
                  aria-label={mod.title}
                >
                  <ArrowUpRight className="w-4 h-4" />
                </Link>
              </div>

              <div className="flex flex-wrap gap-2">
                {mod.links.map((lk) => (
                  <Link
                    key={lk.href}
                    href={lk.href}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#F4F9FF] dark:bg-[#13264A] hover:bg-[#E3F2FD] dark:hover:bg-[#162C54] border border-[#90CAF9]/60 dark:border-[#244785] text-xs font-bold text-[#0D47A1] dark:text-[#90CAF9] transition"
                  >
                    <span>{lk.label}</span>
                    <ArrowUpRight className="w-3 h-3 text-[#2196F3]" />
                  </Link>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
