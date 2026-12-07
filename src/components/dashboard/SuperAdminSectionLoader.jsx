import SuperAdminDashboardView from "./SuperAdminDashboardView";
import {
  getServerSessionUser,
  fetchDashboardStatsServer,
  fetchUsersServer,
  fetchAuditLogsServer,
  fetchLeavePolicyServer,
} from "@/lib/express-server";

export default async function SuperAdminSectionLoader({ section = "overview" }) {
  const [sessionUser, rawStats, allUsers, initialAuditLogs, initialLeavePolicy] = await Promise.all([
    getServerSessionUser(),
    fetchDashboardStatsServer(),
    fetchUsersServer(),
    fetchAuditLogsServer({ limit: 25 }),
    fetchLeavePolicyServer(),
  ]);

  const initialAdmins = (Array.isArray(allUsers) ? allUsers : []).filter(
    (u) => u.role === "admin" || u.role === "super_admin"
  );

  const initialStats = {
    totalAdmins: rawStats?.totalAdmins ?? initialAdmins.length,
    totalTeachers: rawStats?.experiencedTeachers ?? 0,
    totalStudents: rawStats?.registeredStudents ?? 0,
    totalLogs: Array.isArray(initialAuditLogs) ? initialAuditLogs.length : 0,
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
