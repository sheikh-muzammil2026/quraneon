import SuperAdminDashboardView from "./SuperAdminDashboardView";
import {
  getServerSessionUser,
  fetchDashboardStatsServer,
  fetchUsersServer,
  fetchAuditLogsServer,
  fetchLeavePolicyServer,
} from "@/lib/express-server";

export default async function SuperAdminSectionLoader({ section = "overview" }) {
  const isOverview = section === "overview";
  const isAdmins = section === "admins";
  const isAuditLogs = section === "audit-logs";
  const isSettings = section === "settings";

  const [sessionUser, rawStats, allUsers, initialAuditLogs, initialLeavePolicy] = await Promise.all([
    getServerSessionUser(),
    isOverview ? fetchDashboardStatsServer() : Promise.resolve(null),
    isOverview || isAdmins ? fetchUsersServer() : Promise.resolve([]),
    isOverview || isAuditLogs ? fetchAuditLogsServer({ limit: 25 }) : Promise.resolve([]),
    isOverview || isSettings ? fetchLeavePolicyServer() : Promise.resolve(null),
  ]);

  const initialAdmins = (Array.isArray(allUsers) ? allUsers : []).filter(
    (u) => u.role === "admin" || u.role === "super_admin"
  );

  const initialStats = {
    totalAdmins: rawStats?.totalAdmins ?? initialAdmins.length,
    totalTeachers: rawStats?.experiencedTeachers ?? 0,
    totalStudents: rawStats?.registeredStudents ?? 0,
    totalLogs: Array.isArray(initialAuditLogs) ? initialAuditLogs.length : 0,
    onlineUsersCount: rawStats?.onlineUsersCount ?? 0,
    totalApprovedLeaveDays: rawStats?.totalApprovedLeaveDays ?? 0,
    totalMissedClasses: rawStats?.totalMissedClasses ?? 0,
    teacherApprovedLeaveDays: rawStats?.teacherApprovedLeaveDays ?? 0,
    studentApprovedLeaveDays: rawStats?.studentApprovedLeaveDays ?? 0,
    teacherMissedClasses: rawStats?.teacherMissedClasses ?? 0,
    studentMissedClasses: rawStats?.studentMissedClasses ?? 0,
  };

  return (
    <SuperAdminDashboardView
      section={section}
      sessionUser={sessionUser}
      initialStats={initialStats}
      initialAdmins={initialAdmins}
      initialAuditLogs={initialAuditLogs}
      initialLeavePolicy={initialLeavePolicy}
    />
  );
}
