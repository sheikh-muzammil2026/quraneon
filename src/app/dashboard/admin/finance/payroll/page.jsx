import AdminTeacherPayrollClient from "@/components/dashboard/AdminTeacherPayrollClient";
import { siteConfig } from "@/config/siteConfig";
import { fetchTeacherPayrollServer } from "@/lib/express-server";

export const dynamic = "force-dynamic";

export const metadata = {
  title: siteConfig.pageMetadata.adminPayroll.title,
};

export default async function AdminTeacherPayrollPage() {
  const initialData = await fetchTeacherPayrollServer();
  return <AdminTeacherPayrollClient initialData={initialData} />;
}
