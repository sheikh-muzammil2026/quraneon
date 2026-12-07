import TeachersManagementView from "./TeachersManagementView";
import {
  fetchUsersServer,
  fetchTeacherApplicationsServer,
  fetchTeacherDailyAttendanceServer,
  fetchTeacherLeavesServer,
  fetchLeavePolicyServer,
  getServerSessionUser,
} from "@/lib/express-server";

export default async function AdminTeachersSectionLoader({ section = "directory" }) {
  const todayIso = new Date().toISOString().split("T")[0];

  const [
    sessionUser,
    initialTeachers,
    initialApplications,
    attendanceData,
    initialLeaves,
    initialLeavePolicy,
  ] = await Promise.all([
    getServerSessionUser(),
    fetchUsersServer({ role: "teacher" }),
    fetchTeacherApplicationsServer(),
    fetchTeacherDailyAttendanceServer({ date: todayIso }),
    fetchTeacherLeavesServer(),
    fetchLeavePolicyServer(),
  ]);

  const leaveList = Array.isArray(initialLeaves) ? initialLeaves : [];
  const initialLeaveStats = {
    total: leaveList.length,
    pending: leaveList.filter((l) => (l.status || "pending") === "pending").length,
    approved: leaveList.filter((l) => l.status === "approved").length,
    rejected: leaveList.filter((l) => l.status === "rejected").length,
    emergency: leaveList.filter((l) => Boolean(l.isEmergency)).length,
  };

  return (
    <TeachersManagementView
      section={section}
      initialTeachers={initialTeachers}
      initialApplications={initialApplications}
      initialAttendance={attendanceData?.records || []}
      initialAttendanceStats={attendanceData?.stats || {}}
      initialLeaves={leaveList}
      initialLeaveStats={initialLeaveStats}
      initialLeavePolicy={initialLeavePolicy}
      sessionUser={sessionUser}
    />
  );
}
