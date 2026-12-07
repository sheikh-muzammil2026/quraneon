import TeacherDashboardClient from "@/components/dashboard/TeacherDashboardClient";
import {
  fetchManagedCoursesServer,
  fetchPublishedCoursesServer,
  fetchCourseEnrollmentsServer,
  fetchTeacherStudentAssignmentsServer,
  fetchStudentAttendanceServer,
  fetchTeacherDailyAttendanceServer,
  fetchTeacherLeavesServer,
  fetchLeavePolicyServer,
  getServerSessionUser,
} from "@/lib/express-server";

export default async function TeacherSectionLoader({ section = "overview" }) {
  const sessionUser = await getServerSessionUser();

  const [
    managed,
    publishedCourses,
    rawEnrollments,
    initialAssignedGroups,
    initialAttendanceLogs,
    teacherAttData,
    initialTeacherLeaves,
    initialLeavePolicy,
  ] = await Promise.all([
    fetchManagedCoursesServer({ user: sessionUser }),
    fetchPublishedCoursesServer(),
    fetchCourseEnrollmentsServer({ status: "approved", activeStudentsOnly: "true" }),
    fetchTeacherStudentAssignmentsServer(),
    fetchStudentAttendanceServer(),
    fetchTeacherDailyAttendanceServer(),
    fetchTeacherLeavesServer(),
    fetchLeavePolicyServer(),
  ]);

  const initialEnrollments = (Array.isArray(rawEnrollments) ? rawEnrollments : []).map((enr) => ({
    id: enr._id || enr.id,
    userId: enr.userId ? String(enr.userId) : "",
    studentId: enr.studentId || "—",
    studentName: enr.userName,
    studentEmail: enr.userEmail,
    courseId: enr.courseSlug,
    courseTitle: enr.courseTitle,
    teacherName: enr.teacherName || sessionUser?.name || "",
    enrolledAt: enr.approvedAt || "",
    progress: enr.progress || 0,
  }));

  return (
    <TeacherDashboardClient
      teacherCourses={managed.courses || []}
      publishedCourses={publishedCourses}
      sessionUser={sessionUser}
      section={section}
      initialEnrollments={initialEnrollments}
      initialAssignedGroups={initialAssignedGroups}
      initialAttendanceLogs={initialAttendanceLogs}
      initialTeacherAttendance={teacherAttData?.records || []}
      initialTeacherAttendanceStats={
        teacherAttData?.stats || {
          totalDaysPresent: 0,
          totalClassesConducted: 0,
          totalTeachingHours: 0,
        }
      }
      initialTeacherLeaves={initialTeacherLeaves}
      initialLeavePolicy={initialLeavePolicy}
    />
  );
}
