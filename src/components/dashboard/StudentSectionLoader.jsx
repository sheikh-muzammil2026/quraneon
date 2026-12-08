import StudentDashboardView from "./StudentDashboardView";
import {
  getServerSessionUser,
  fetchCourseEnrollmentsServer,
  fetchTeacherStudentAssignmentsServer,
  fetchMonthlyReportsServer,
  fetchPublishedCoursesServer,
} from "@/lib/express-server";

export default async function StudentSectionLoader({ section = "overview" }) {
  const sessionUser = await getServerSessionUser();
  const email = sessionUser?.email || "";
  const isOverview = section === "overview";
  const isMyCourses = section === "my-courses";
  const isAvailableCourses = section === "available-courses";
  const isMonthlyReport = section === "monthly-report";
  const isAssignments = section === "assignments";

  const [
    initialEnrollments,
    initialTeacherAssignments,
    initialMonthlyReports,
    initialPublishedCourses,
  ] = await Promise.all([
    email && (isOverview || isMyCourses || isAvailableCourses || isAssignments)
      ? fetchCourseEnrollmentsServer({ userEmail: email })
      : Promise.resolve([]),
    isOverview || isMyCourses ? fetchTeacherStudentAssignmentsServer() : Promise.resolve([]),
    email && (isOverview || isMonthlyReport)
      ? fetchMonthlyReportsServer({ studentEmail: email })
      : Promise.resolve([]),
    isOverview || isAvailableCourses ? fetchPublishedCoursesServer() : Promise.resolve([]),
  ]);

  return (
    <StudentDashboardView
      section={section}
      sessionUser={sessionUser}
      initialEnrollments={initialEnrollments}
      initialTeacherAssignments={initialTeacherAssignments}
      initialMonthlyReports={initialMonthlyReports}
      initialPublishedCourses={initialPublishedCourses}
    />
  );
}
