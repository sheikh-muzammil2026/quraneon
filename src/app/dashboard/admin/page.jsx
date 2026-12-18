import { redirect } from "next/navigation";

const TAB_TO_ROUTE = {
  overview: "/dashboard/admin/overview",
  courses: "/dashboard/admin/overview",
  users: "/dashboard/admin/users",
  attendance: "/dashboard/admin/academics/teachers-management/attendance",
  leaves: "/dashboard/admin/academics/teachers-management/leaves",
};

export default async function AdminRedirectPage({ searchParams }) {
  const params = await searchParams;
  const tab = String(params?.tab || "").toLowerCase();
  redirect(TAB_TO_ROUTE[tab] || "/dashboard/admin/overview");
}
