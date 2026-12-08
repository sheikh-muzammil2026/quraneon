import StudentsManagementView from "./StudentsManagementView";
import {
  fetchUsersServer,
  fetchCourseEnrollmentsServer,
  fetchStudentAttendanceServer,
  fetchMonthlyReportsServer,
  fetchTeacherStudentAssignmentsServer,
  fetchPublishedCoursesServer,
} from "@/lib/express-server";

export default async function AdminStudentsSectionLoader({ section = "directory" }) {
  const isDirectory = section === "directory" || section === "students";
  const isAdmissions = section === "admissions";
  const isBatches = section === "batches";
  const isAttendance = section === "attendance";
  const isReports = section === "reports";

  const [
    initialStudents,
    initialEnrollments,
    initialAttendance,
    initialReports,
    initialTeachers,
    initialAssignments,
    initialCourses,
  ] = await Promise.all([
    isDirectory || isBatches || isReports
      ? fetchUsersServer({ role: "student" })
      : Promise.resolve([]),
    isDirectory || isAdmissions ? fetchCourseEnrollmentsServer() : Promise.resolve([]),
    isAttendance ? fetchStudentAttendanceServer() : Promise.resolve([]),
    isReports ? fetchMonthlyReportsServer() : Promise.resolve([]),
    isBatches ? fetchUsersServer({ role: "teacher" }) : Promise.resolve([]),
    isBatches ? fetchTeacherStudentAssignmentsServer() : Promise.resolve([]),
    isBatches ? fetchPublishedCoursesServer() : Promise.resolve([]),
  ]);

  return (
    <StudentsManagementView
      section={section}
      initialStudents={initialStudents}
      initialEnrollments={initialEnrollments}
      initialAttendance={initialAttendance}
      initialReports={initialReports}
      initialTeachers={initialTeachers}
      initialAssignments={initialAssignments}
      initialCourses={initialCourses}
    />
  );
}
