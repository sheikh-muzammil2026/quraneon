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
  const isDirectory = section === "directory" || section === "teachers";
  const isApplications = section === "applications";
  const isAttendance = section === "attendance";
  const isLeaves = section === "leaves";

  const [
    sessionUser,
    initialTeachers,
    initialApplications,
    attendanceData,
    initialLeaves,
    initialLeavePolicy,
  ] = await Promise.all([
    getServerSessionUser(),
    isDirectory ? fetchUsersServer({ role: "teacher" }) : Promise.resolve([]),
    isDirectory || isApplications ? fetchTeacherApplicationsServer() : Promise.resolve([]),
    isAttendance
      ? fetchTeacherDailyAttendanceServer({ date: todayIso })
      : Promise.resolve({ records: [], stats: {} }),
    isLeaves ? fetchTeacherLeavesServer() : Promise.resolve([]),
    isLeaves ? fetchLeavePolicyServer() : Promise.resolve(null),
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
