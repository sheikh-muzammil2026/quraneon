import AdminDashboardView from "./AdminDashboardView";
import {
  getServerSessionUser,
  fetchDashboardStatsServer,
  fetchUsersServer,
  fetchCourseEnrollmentsServer,
  fetchTeacherApplicationsServer,
  fetchTeacherDailyAttendanceServer,
  fetchTeacherLeavesServer,
} from "@/lib/express-server";

export default async function AdminSectionLoader({ section = "overview" }) {
  const todayIso = new Date().toISOString().split("T")[0];
  const isOverview = section === "overview";
  const isUsers = section === "users";
  const isAttendance = section === "attendance";
  const isLeaves = section === "leaves";

  const [
    sessionUser,
    rawStats,
    allUsers,
    pendingEnrollments,
    pendingApps,
    attendanceData,
    initialTeacherLeaves,
  ] = await Promise.all([
    getServerSessionUser(),
    isOverview ? fetchDashboardStatsServer() : Promise.resolve(null),
    isOverview || isUsers ? fetchUsersServer() : Promise.resolve([]),
    isOverview ? fetchCourseEnrollmentsServer({ status: "pending" }) : Promise.resolve([]),
    isOverview ? fetchTeacherApplicationsServer({ status: "pending" }) : Promise.resolve([]),
    isOverview || isAttendance
      ? fetchTeacherDailyAttendanceServer({ date: todayIso })
      : Promise.resolve({ records: [], stats: null }),
    isOverview || isLeaves ? fetchTeacherLeavesServer() : Promise.resolve([]),
  ]);

  const initialUsers = (Array.isArray(allUsers) ? allUsers : []).map((u) => ({
    ...u,
    status: u.status || "active",
  }));

  const pendingLeavesCount = (Array.isArray(initialTeacherLeaves) ? initialTeacherLeaves : []).filter(
    (l) => (l.status || "pending") === "pending"
  ).length;

  return (
    <AdminDashboardView
      section={section}
      sessionUser={sessionUser}
      initialStats={
        rawStats || {
          registeredStudents: 0,
          runningCourses: 0,
          experiencedTeachers: 0,
          certifiedStudents: 0,
        }
      }
      initialUsers={initialUsers}
      initialPendingEnrollmentsCount={Array.isArray(pendingEnrollments) ? pendingEnrollments.length : 0}
      initialPendingAppsCount={Array.isArray(pendingApps) ? pendingApps.length : 0}
      initialPendingLeavesCount={pendingLeavesCount}
      initialTeacherAttendance={attendanceData?.records || []}
      initialAttendanceStats={
        attendanceData?.stats || {
          totalDaysPresent: 0,
          totalClassesConducted: 0,
          totalTeachingHours: 0,
        }
      }
      initialTeacherLeaves={Array.isArray(initialTeacherLeaves) ? initialTeacherLeaves : []}
    />
  );
}
