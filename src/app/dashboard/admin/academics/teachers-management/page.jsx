import { redirect } from "next/navigation";

const TAB_TO_ROUTE = {
  teachers: "/dashboard/admin/academics/teachers-management/directory",
  directory: "/dashboard/admin/academics/teachers-management/directory",
  applications: "/dashboard/admin/academics/teachers-management/applications",
  attendance: "/dashboard/admin/academics/teachers-management/attendance",
  leaves: "/dashboard/admin/academics/teachers-management/leaves",
};

export default async function TeachersManagementRedirectPage({ searchParams }) {
  const params = await searchParams;
  const tab = String(params?.tab || "").toLowerCase();
  redirect(TAB_TO_ROUTE[tab] || "/dashboard/admin/academics/teachers-management/directory");
}
