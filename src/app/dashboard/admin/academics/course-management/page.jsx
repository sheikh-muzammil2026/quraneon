import AdminCourseManagementClient from "@/components/dashboard/AdminCourseManagementClient";
import {
  fetchManagedCoursesServer,
  fetchCourseBySlugOrIdServer,
  getServerSessionUser,
} from "@/lib/express-server";

export const dynamic = "force-dynamic";

export default async function AdminCourseManagementPage({ searchParams }) {
  const resolvedSearchParams = (await searchParams) || {};
  const activeStatus = String(resolvedSearchParams.status || "all").toLowerCase();
  const activeView = String(
    resolvedSearchParams.view || (resolvedSearchParams.tab === "create" ? "create" : "catalog")
  ).toLowerCase();
  const editId = String(resolvedSearchParams.id || "").trim();
  const search = String(resolvedSearchParams.search || "").trim();

  const currentUser = await getServerSessionUser();
  const { courses, stats, error } = await fetchManagedCoursesServer({
    status: activeStatus,
    search,
    user: currentUser,
  });

  let editCourse = null;
  if (activeView === "edit" && editId) {
    editCourse =
      courses.find((c) => String(c._id) === editId || String(c.slug) === editId) ||
      (await fetchCourseBySlugOrIdServer(editId));
  }

  return (
    <AdminCourseManagementClient
      courses={courses}
      stats={stats}
      currentUser={currentUser}
      activeStatus={activeStatus}
      activeView={activeView}
      editCourse={editCourse}
      initialSearch={search}
      serverError={error}
    />
  );
}
