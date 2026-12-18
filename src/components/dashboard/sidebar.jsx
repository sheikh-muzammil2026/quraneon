"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  BookOpen,
  LayoutDashboard,
  Users,
  LogOut,
  Home,
  FileCheck,
  PlusCircle,
  Briefcase,
  GraduationCap,
  CalendarCheck2,
  CalendarX2,
  FileSpreadsheet,
  FileText,
  ShieldAlert,
  ShieldCheck,
  History,
  Settings,
  Images,
  Award,
  User,
  UserCheck,
  UserCircle,
  MessageSquare,
  DollarSign,
  Layers,
  KeyRound,
  Mail,
  ChevronDown,
  X,
  Library,
  Bell,
  BarChart3,
  Wallet,
  Star,
  Landmark,
  CreditCard,
} from "lucide-react";
import { logoutUser } from "@/lib/store";
import { siteConfig } from "@/config/siteConfig";
import { useLanguage } from "@/context/LanguageContext";
import ThemeLangControls from "@/components/shared/ThemeLangControls";
import LinkPendingIndicator from "@/components/shared/LinkPendingIndicator";

const SIDEBAR_ID_KEY_MAP = {
  "super-admin-panel": "sidebar.superAdminPanel",
  "admin-core": "sidebar.adminDashboard",
  "academics-mgmt": "sidebar.academicsMgmt",
  "students-mgmt": "sidebar.studentsMgmt",
  "teachers-mgmt": "sidebar.teachersMgmt",
  "courses-mgmt": "sidebar.coursesMgmt",
  "finance-mgmt": "sidebar.financeMgmt",
  "profile-settings": "sidebar.myProfile",
  "teacher-attendance-group": "sidebar.attendanceClassLog",
  "teacher-academic-group": "sidebar.coursesStudents",
  "student-learning-group": "sidebar.coursesAssignments",
  "student-reports-group": "sidebar.reportsConduct",
};

const SIDEBAR_HREF_KEY_MAP = {
  "/dashboard/super-admin/overview": "sidebar.governanceOverview",
  "/dashboard/super-admin/admins": "sidebar.adminRoleMgmt",
  "/dashboard/super-admin/audit-logs": "sidebar.auditLogs",
  "/dashboard/super-admin/settings": "sidebar.instituteSettings",
  "/dashboard/admin/overview": "sidebar.overviewSummary",
  "/dashboard/admin/users": "sidebar.usersDirectory",
  "/dashboard/admin/academics": "sidebar.academicsHub",
  "/dashboard/admin/academics/students-management/directory": "sidebar.allStudents",
  "/dashboard/admin/academics/students-management/admissions": "sidebar.newAdmissions",
  "/dashboard/admin/academics/students-management/batches": "sidebar.batchesClasses",
  "/dashboard/admin/academics/students-management/attendance": "sidebar.studentAttendance",
  "/dashboard/admin/academics/students-management/reports": "sidebar.monthlyReports",
  "/dashboard/admin/academics/students-management/status": "sidebar.studentStatus",
  "/dashboard/admin/academics/teachers-management/directory": "sidebar.allTeachers",
  "/dashboard/admin/academics/teachers-management/applications": "sidebar.teacherApps",
  "/dashboard/admin/academics/teachers-management/attendance": "sidebar.teacherAttendance",
  "/dashboard/admin/academics/teachers-management/leaves": "sidebar.teacherLeaves",
  "/dashboard/admin/academics/course-management": "sidebar.allCoursesCatalog",
  "/dashboard/admin/academics/course-management/create": "sidebar.createCourse",
  "/dashboard/admin/academics/certificates": "sidebar.certificatesGen",
  "/dashboard/admin/finance": "sidebar.incomeExpenseLedger",
  "/dashboard/admin/finance/payroll": "sidebar.teacherPayroll",
  "/dashboard/admin/finance/student-fees": "sidebar.studentFeeTracker",
  "/dashboard/admin/finance/reports": "sidebar.monthlyFinanceReport",
  "/dashboard/admin/finance/my-salary": "sidebar.mySalaryHistory",
  "/dashboard/admin/finance/category-management": "sidebar.categoryMgmt",
  "/dashboard/admin/gallery": "sidebar.galleryMgmt",
  "/dashboard/admin/sadaqah": "sidebar.sadaqahMgmt",
  "/dashboard/admin/reviews": "sidebar.reviewsMgmt",
  "/dashboard/admin/ebooks": "sidebar.ebooksLibrary",
  "/dashboard/admin/notices": "sidebar.noticeMgmt",
  "/dashboard/messages": "sidebar.messages",
  "/dashboard/profile/general": "sidebar.generalInfo",
  "/dashboard/id-card": "sidebar.digitalIdCard",
  "/dashboard/profile/security": "sidebar.passwordSecurity",
  "/dashboard/profile/email": "sidebar.emailChange",
  "/dashboard/teacher/overview": "sidebar.teacherOverview",
  "/dashboard/teacher/check-in": "sidebar.teacherCheckIn",
  "/dashboard/teacher/attendance": "sidebar.studentClassAttendance",
  "/dashboard/teacher/courses": "sidebar.myCoursesAssignments",
  "/dashboard/teacher/students": "sidebar.enrolledStudents",
  "/dashboard/teacher/submissions": "sidebar.submittedAssignments",
  "/dashboard/teacher/finance": "sidebar.salaryHonorarium",
  "/dashboard/teacher/notices": "sidebar.noticeBoard",
  "/dashboard/student/overview": "sidebar.studentDashboard",
  "/dashboard/student/my-courses": "sidebar.myCourses",
  "/dashboard/student/available-courses": "sidebar.browseCourses",
  "/dashboard/student/assignments": "sidebar.assignmentsTasks",
  "/dashboard/student/monthly-report": "sidebar.verifiedMonthlyReport",
  "/dashboard/student/conduct": "sidebar.studentConduct",
  "/dashboard/student/finance": "sidebar.feePaymentHistory",
  "/dashboard/student/notices": "sidebar.noticeBoard",
};

const ICON_MAP = {
  LayoutDashboard,
  BookOpen,
  Briefcase,
  GraduationCap,
  Users,
  CalendarCheck2,
  CalendarX2,
  FileCheck,
  FileSpreadsheet,
  FileText,
  PlusCircle,
  ShieldAlert,
  ShieldCheck,
  History,
  Settings,
  Images,
  Award,
  User,
  UserCheck,
  UserCircle,
  MessageSquare,
  DollarSign,
  Layers,
  KeyRound,
  Mail,
  Library,
  Bell,
  BarChart3,
  Wallet,
  Star,
  Landmark,
  CreditCard,
};

function normalizePath(p) {
  return String(p || "").split("?")[0].split("#")[0].replace(/\/$/, "") || "/";
}

function resolveIcon(icon) {
  if (typeof icon === "string") return ICON_MAP[icon] || LayoutDashboard;
  return icon || LayoutDashboard;
}

export default function Sidebar({
  isOpen,
  setIsOpen,
  user,
  unreadNoticeCount = 0,
  unreadMessageCount = 0,
}) {
  const pathname = usePathname();
  const router = useRouter();
  const { lang, t, formatNumber } = useLanguage();
  const userRole = user?.role?.toLowerCase() || "student";
  const cleanPath = normalizePath(pathname);

  const navItems = useMemo(() => {
    const rawNav =
      siteConfig.dashboardNav?.[userRole] ||
      siteConfig.dashboardNav?.student ||
      [];
    const mapNavTree = (nodes) =>
      nodes.map((item, idx) => {
        const labelKey =
          SIDEBAR_ID_KEY_MAP[item.id] || SIDEBAR_HREF_KEY_MAP[normalizePath(item.href)];
        return {
          ...item,
          title: labelKey ? t(labelKey, item.title) : item.title,
          key: item.id || item.href || `${item.title}-${idx}`,
          icon: resolveIcon(item.icon),
          children: Array.isArray(item.children) ? mapNavTree(item.children) : null,
        };
      });
    return mapNavTree(rawNav);
  }, [userRole, t]);

  // Helper to check whether a specific leaf href is active
  const isLeafActive = (href) => {
    if (!href) return false;
    return cleanPath === normalizePath(href);
  };

  // Identify all ancestor group keys owning the active route (supports nested groups like Academics)
  const activeParentKeys = useMemo(() => {
    const matched = new Set();
    const walk = (nodes) => {
      let anyActive = false;
      for (const node of nodes) {
        if (node.children && node.children.length > 0) {
          const childActive = walk(node.children);
          if (childActive) {
            matched.add(node.key);
            anyActive = true;
          }
        } else if (node.href && cleanPath === normalizePath(node.href)) {
          anyActive = true;
        }
      }
      return anyActive;
    };
    walk(navItems);
    return matched;
  }, [navItems, cleanPath]);

  // Track user's manual expand/collapse toggles (key -> boolean)
  const [manualOpenState, setManualOpenState] = useState({});

  const isGroupExpanded = (groupKey) => {
    if (Object.prototype.hasOwnProperty.call(manualOpenState, groupKey)) {
      return manualOpenState[groupKey];
    }
    return activeParentKeys.has(groupKey);
  };

  const toggleGroup = (groupKey) => {
    setManualOpenState((prev) => {
      const current = Object.prototype.hasOwnProperty.call(prev, groupKey)
        ? prev[groupKey]
        : activeParentKeys.has(groupKey);
      return { ...prev, [groupKey]: !current };
    });
  };

  const handleLogout = () => {
    logoutUser();
    setIsOpen(false);
    router.push("/login");
  };

  const roleMeta = siteConfig.roleLabels?.[userRole] || {
    bn: "ব্যবহারকারী",
    en: "User",
    ar: "مستخدم",
    badgeClass: "badge-success",
  };
  const roleLabel = roleMeta[lang] || roleMeta.en || roleMeta.bn;

  return (
    <>
      {/* Mobile / Tablet Backdrop Overlay */}
      {isOpen && (
        <div
          aria-hidden="true"
          className="fixed inset-0 z-40 bg-[#072B66]/50 dark:bg-black/70 backdrop-blur-xs lg:hidden transition-opacity"
          onClick={() => setIsOpen(false)}
        />
      )}

      <aside
        aria-label={t("nav.dashboard")}
        className={`fixed top-0 bottom-0 start-0 z-50 w-[min(18rem,calc(100vw-2rem))] sm:w-72 lg:w-64 shrink-0 bg-white dark:bg-[#0B1730] border-e border-[#90CAF9]/60 dark:border-[#90CAF9]/20 flex flex-col justify-between transition-transform duration-250 ease-out lg:static lg:translate-x-0 lg:rtl:translate-x-0 shadow-2xl lg:shadow-none font-bornomala overflow-visible ${
          isOpen ? "translate-x-0" : "-translate-x-full rtl:translate-x-full"
        }`}
      >
        {/* Top Branding Header */}
        <div className="h-16 px-4 sm:px-5 border-b border-[#90CAF9]/60 dark:border-[#90CAF9]/20 flex items-center justify-between shrink-0">
          <Link
            href="/"
            onClick={() => setIsOpen(false)}
            className="flex items-center gap-2.5 min-w-0"
          >
            <div className="w-9 h-9 rounded-xl bg-[#E3F2FD] dark:bg-[#132544] text-[#2196F3] dark:text-[#64B5F6] flex items-center justify-center font-bold border border-[#90CAF9] dark:border-[#90CAF9]/30 shrink-0">
              <BookOpen className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <span className="font-extrabold text-xs sm:text-sm text-[#0D47A1] dark:text-[#90CAF9] block leading-tight truncate">
                {t("brand.short")}
              </span>
              <span className={`text-[10px] mt-0.5 inline-block ${roleMeta.badgeClass}`}>
                {roleLabel}
              </span>
            </div>
          </Link>

          <button
            type="button"
            onClick={() => setIsOpen(false)}
            aria-label={t("common.close")}
            className="lg:hidden min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl text-slate-500 dark:text-slate-300 hover:text-[#0D47A1] dark:hover:text-white hover:bg-[#E3F2FD] dark:hover:bg-[#132544] transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Navigation Links with Collapsible Accordion Submenus */}
        <nav className="flex-1 overflow-y-auto p-3 space-y-1.5">
          {navItems.map((item) => {
            const Icon = item.icon;

            // Collapsible Parent Menu Item (supports 1 or 2 nesting levels)
            if (item.children && item.children.length > 0) {
              const hasActiveChild = activeParentKeys.has(item.key);
              const expanded = isGroupExpanded(item.key);

              return (
                <div key={item.key} className="space-y-1">
                  <button
                    type="button"
                    onClick={() => toggleGroup(item.key)}
                    aria-expanded={expanded}
                    className={`w-full min-h-[44px] flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl text-xs font-extrabold transition-all duration-150 cursor-pointer text-start ${hasActiveChild
                        ? "bg-[#E3F2FD] dark:bg-[#132544] text-[#0D47A1] dark:text-[#90CAF9] border border-[#90CAF9]/80 dark:border-[#90CAF9]/30 shadow-2xs"
                        : "text-slate-700 dark:text-slate-200 hover:bg-[#E3F2FD]/70 dark:hover:bg-[#132544]/70 hover:text-[#0D47A1] dark:hover:text-white border border-transparent"
                      }`}
                  >
                    <span className="flex items-center gap-2.5 min-w-0">
                      <Icon
                        className={`w-4 h-4 shrink-0 ${hasActiveChild ? "text-[#2196F3] dark:text-sky-400" : "text-slate-500 dark:text-slate-400"
                          }`}
                      />
                      <span className="leading-snug truncate">{item.title}</span>
                    </span>
                    <ChevronDown
                      className={`w-4 h-4 shrink-0 transition-transform duration-200 ${expanded ? "rotate-180 text-[#2196F3] dark:text-sky-400" : "text-slate-400"
                        }`}
                    />
                  </button>

                  {/* Animated Submenu Panel */}
                  <div
                    className={`grid transition-all duration-200 ease-out ${expanded ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
                      }`}
                  >
                    <div className="overflow-hidden">
                      <div className="ms-4 ps-2.5 py-1 border-s-2 border-[#90CAF9]/70 dark:border-[#90CAF9]/25 space-y-1">
                        {item.children.map((child) => {
                          const ChildIcon = child.icon;

                          // Nested Sub-Group inside a Parent Group (e.g. Academics -> Teachers / Students / Courses)
                          if (child.children && child.children.length > 0) {
                            const subHasActive = activeParentKeys.has(child.key);
                            const subExpanded = isGroupExpanded(child.key);

                            return (
                              <div key={child.key} className="space-y-1">
                                <button
                                  type="button"
                                  onClick={() => toggleGroup(child.key)}
                                  aria-expanded={subExpanded}
                                  className={`w-full min-h-[38px] flex items-center justify-between gap-2 px-3 py-2 rounded-xl text-xs font-bold transition-all duration-150 cursor-pointer text-start ${subHasActive
                                      ? "bg-[#E3F2FD]/90 dark:bg-[#162C54] text-[#0D47A1] dark:text-[#90CAF9]"
                                      : "text-slate-600 dark:text-slate-300 hover:bg-[#E3F2FD]/70 dark:hover:bg-[#132544] hover:text-[#0D47A1] dark:hover:text-white"
                                    }`}
                                >
                                  <span className="flex items-center gap-2 min-w-0">
                                    <ChildIcon className="w-3.5 h-3.5 shrink-0 text-[#2196F3] dark:text-sky-400" />
                                    <span className="leading-snug truncate">{child.title}</span>
                                  </span>
                                  <ChevronDown
                                    className={`w-3.5 h-3.5 shrink-0 transition-transform duration-200 ${subExpanded ? "rotate-180 text-[#2196F3] dark:text-sky-400" : "text-slate-400"
                                      }`}
                                  />
                                </button>

                                <div
                                  className={`grid transition-all duration-200 ease-out ${subExpanded ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
                                    }`}
                                >
                                  <div className="overflow-hidden">
                                    <div className="ms-3 ps-2 py-0.5 border-s border-[#90CAF9]/60 dark:border-[#90CAF9]/20 space-y-0.5">
                                      {child.children.map((leaf) => {
                                        const LeafIcon = leaf.icon;
                                        const leafActive = isLeafActive(leaf.href);
                                        return (
                                          <Link
                                            key={leaf.key}
                                            href={leaf.href}
                                            onClick={() => setIsOpen(false)}
                                            className={`min-h-[36px] flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg text-[11px] font-bold transition-all duration-150 ${leafActive
                                                ? "bg-[#0D47A1] dark:bg-[#1976D2] text-white shadow-xs"
                                                : "text-slate-600 dark:text-slate-300 hover:bg-[#E3F2FD]/80 dark:hover:bg-[#132544] hover:text-[#0D47A1] dark:hover:text-white"
                                              }`}
                                          >
                                            <span className="flex items-center gap-2 min-w-0">
                                              <LeafIcon
                                                className={`w-3 h-3 shrink-0 ${leafActive ? "text-[#90CAF9]" : "text-[#2196F3] dark:text-sky-400"
                                                  }`}
                                              />
                                              <span className="leading-snug truncate">{leaf.title}</span>
                                            </span>
                                            <LinkPendingIndicator inverse={leafActive} />
                                          </Link>
                                        );
                                      })}
                                    </div>
                                  </div>
                                </div>
                              </div>
                            );
                          }

                          const childActive = isLeafActive(child.href);
                          return (
                            <Link
                              key={child.key}
                              href={child.href}
                              onClick={() => setIsOpen(false)}
                              className={`min-h-[40px] flex items-center justify-between gap-2 px-3 py-2 rounded-xl text-xs font-bold transition-all duration-150 ${childActive
                                  ? "bg-[#0D47A1] dark:bg-[#1976D2] text-white shadow-xs"
                                  : "text-slate-600 dark:text-slate-300 hover:bg-[#E3F2FD]/80 dark:hover:bg-[#132544] hover:text-[#0D47A1] dark:hover:text-white"
                                }`}
                            >
                              <span className="flex items-center gap-2.5 min-w-0">
                                <ChildIcon
                                  className={`w-3.5 h-3.5 shrink-0 ${childActive ? "text-[#90CAF9]" : "text-[#2196F3] dark:text-sky-400"
                                    }`}
                                />
                                <span className="leading-snug truncate">{child.title}</span>
                              </span>
                              <LinkPendingIndicator inverse={childActive} />
                            </Link>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                </div>
              );
            }

            // Standalone Leaf Menu Item
            const active = isLeafActive(item.href);
            const normalizedHref = normalizePath(item.href);
            const isNoticeLink = normalizedHref.endsWith("/notices");
            const isMessageLink = normalizedHref === "/dashboard/messages";
            const badgeCount = isNoticeLink
              ? unreadNoticeCount
              : isMessageLink
                ? unreadMessageCount
                : 0;

            return (
              <Link
                key={item.key}
                href={item.href}
                onClick={() => setIsOpen(false)}
                className={`min-h-[44px] flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl text-xs font-extrabold transition-all duration-150 ${active
                    ? "bg-[#0D47A1] dark:bg-[#1976D2] text-white shadow-xs"
                    : "text-slate-700 dark:text-slate-200 hover:bg-[#E3F2FD]/70 dark:hover:bg-[#132544] hover:text-[#0D47A1] dark:hover:text-white"
                  }`}
              >
                <span className="flex items-center gap-2.5 min-w-0">
                  <Icon
                    className={`w-4 h-4 shrink-0 ${active ? "text-[#90CAF9]" : "text-slate-500 dark:text-slate-400"
                      }`}
                  />
                  <span className="leading-snug truncate">{item.title}</span>
                </span>
                <span className="flex items-center gap-1.5 shrink-0">
                  <LinkPendingIndicator inverse={active} />
                  {badgeCount > 0 && (
                    <span
                      className={`shrink-0 min-w-5 h-5 px-1.5 rounded-full text-[10px] font-black flex items-center justify-center shadow-xs ${active
                          ? "bg-white text-[#0D47A1]"
                          : "bg-red-600 text-white animate-pulse"
                        }`}
                    >
                      {badgeCount > 9 ? `${formatNumber(9)}+` : formatNumber(badgeCount)}
                    </span>
                  )}
                </span>
              </Link>
            );
          })}
        </nav>

        {/* User Footer Profile & Actions */}
        <div className="relative overflow-visible p-3.5 border-t border-[#90CAF9]/60 dark:border-[#90CAF9]/20 space-y-3 shrink-0 bg-[#F8FBFF]/60 dark:bg-[#081226]/70">
          {/* Mobile / Tablet Language & Theme Controls */}
          <div className="relative overflow-visible flex items-center justify-center lg:hidden pb-2 border-b border-[#90CAF9]/40 dark:border-[#90CAF9]/15">
            <ThemeLangControls compact dropUp />
          </div>

          <Link
            href="/dashboard/profile/general"
            onClick={() => setIsOpen(false)}
            className="flex items-center gap-3 px-2 py-1.5 rounded-xl hover:bg-[#E3F2FD] dark:hover:bg-[#132544] transition group cursor-pointer"
            title={t("dashboard.profileTooltip")}
          >
            {user?.image ? (
              <img
                src={user.image}
                alt={user.name || "User"}
                className="w-9 h-9 rounded-full object-cover border border-[#90CAF9] shadow-xs shrink-0 group-hover:border-[#2196F3]"
              />
            ) : (
              <div className="w-9 h-9 rounded-full bg-[#E3F2FD] dark:bg-[#132544] text-[#0D47A1] dark:text-[#90CAF9] border border-[#90CAF9] dark:border-[#90CAF9]/30 font-black flex items-center justify-center text-sm shrink-0 group-hover:border-[#2196F3]">
                {user?.name ? user.name.charAt(0) : "U"}
              </div>
            )}
            <div className="overflow-hidden min-w-0">
              <p className="text-xs font-bold text-[#0D47A1] dark:text-slate-100 truncate group-hover:text-[#2196F3] transition-colors">
                {user?.name || t("common.student")}
              </p>
              <p className="text-[10px] text-slate-500 dark:text-slate-400 truncate font-ubuntu-sans">
                {user?.email}
              </p>
            </div>
          </Link>

          <div className="grid grid-cols-2 gap-2 pt-0.5">
            <Link
              href="/"
              onClick={() => setIsOpen(false)}
              className="btn-outline min-h-[38px] py-1.5 px-2 text-[11px] justify-center"
            >
              <Home className="w-3.5 h-3.5" />
              <span>{t("nav.home")}</span>
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="btn-danger min-h-[38px] py-1.5 px-2 text-[11px] justify-center cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>{t("nav.logout")}</span>
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}
