import AdminCourseManagementClient from "@/components/dashboard/AdminCourseManagementClient";
import {
  fetchManagedCoursesServer,
  getServerSessionUser,
} from "@/lib/express-server";

export const dynamic = "force-dynamic";

export default async function AdminCreateCoursePage() {
  const currentUser = await getServerSessionUser();
  const { courses, stats, error } = await fetchManagedCoursesServer({
    status: "all",
    search: "",
    user: currentUser,
  });

  return (
    <AdminCourseManagementClient
      courses={courses}
      stats={stats}
      currentUser={currentUser}
      activeStatus="all"
      activeView="create"
      editCourse={null}
      initialSearch=""
      serverError={error}
    />
  );
}
