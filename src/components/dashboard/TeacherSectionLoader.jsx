import TeacherDashboardClient from "@/components/dashboard/TeacherDashboardClient";
import {
  fetchManagedCoursesServer,
  fetchPublishedCoursesServer,
  fetchTeacherStudentsServer,
  fetchTeacherStudentAssignmentsServer,
  fetchStudentAttendanceServer,
  fetchTeacherDailyAttendanceServer,
  fetchTeacherLeavesServer,
  fetchLeavePolicyServer,
  getServerSessionUser,
} from "@/lib/express-server";

export default async function TeacherSectionLoader({ section = "overview" }) {
  const sessionUser = await getServerSessionUser();
  const isOverview = section === "overview";
  const isCheckIn = section === "check-in";
  const isAttendance = section === "attendance";
  const isCourses = section === "courses";
  const isStudents = section === "students";
  const isSubmissions = section === "submissions";

  const [
    managed,
    publishedCourses,
    scopedStudents,
    initialAssignedGroups,
    initialAttendanceLogs,
    teacherAttData,
    initialTeacherLeaves,
    initialLeavePolicy,
  ] = await Promise.all([
    isOverview || isCourses || isSubmissions
      ? fetchManagedCoursesServer({ user: sessionUser })
      : Promise.resolve({ courses: [] }),
    isOverview || isCheckIn || isAttendance || isCourses
      ? fetchPublishedCoursesServer()
      : Promise.resolve([]),
    isOverview || isAttendance || isStudents || isSubmissions
      ? fetchTeacherStudentsServer()
      : Promise.resolve([]),
    isOverview || isStudents ? fetchTeacherStudentAssignmentsServer() : Promise.resolve([]),
    isAttendance ? fetchStudentAttendanceServer() : Promise.resolve([]),
    isOverview || isCheckIn
      ? fetchTeacherDailyAttendanceServer()
      : Promise.resolve({ records: [], stats: null }),
    isOverview || isCheckIn ? fetchTeacherLeavesServer() : Promise.resolve([]),
    isOverview || isCheckIn ? fetchLeavePolicyServer() : Promise.resolve(null),
  ]);

  const initialEnrollments = (Array.isArray(scopedStudents) ? scopedStudents : []).map((st) => ({
    id: st.id || st._id,
    userId: st.userId ? String(st.userId) : "",
    studentId: st.studentId || "—",
    studentName: st.studentName || st.userName || "",
    studentEmail: st.studentEmail || st.userEmail || "",
    courseId: st.courseId || st.courseSlug || "",
    courseTitle: st.courseTitle || "",
    teacherName: st.teacherName || sessionUser?.name || "",
    enrolledAt: st.enrolledAt || st.approvedAt || "",
    progress: st.progress || 0,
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
