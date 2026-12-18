import { redirect } from "next/navigation";

const TAB_TO_ROUTE = {
  students: "/dashboard/admin/academics/students-management/directory",
  directory: "/dashboard/admin/academics/students-management/directory",
  admissions: "/dashboard/admin/academics/students-management/admissions",
  batches: "/dashboard/admin/academics/students-management/batches",
  attendance: "/dashboard/admin/academics/students-management/attendance",
  reports: "/dashboard/admin/academics/students-management/reports",
  status: "/dashboard/admin/academics/students-management/status",
};

export default async function StudentsManagementRedirectPage({ searchParams }) {
  const params = await searchParams;
  const tab = String(params?.tab || "").toLowerCase();
  redirect(TAB_TO_ROUTE[tab] || "/dashboard/admin/academics/students-management/directory");
}
