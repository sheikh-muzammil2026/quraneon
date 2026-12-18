import AdminAcademicsHubClient from "@/components/dashboard/AdminAcademicsHubClient";
import { siteConfig } from "@/config/siteConfig";

export const metadata = {
  title: `Academics Management | ${siteConfig.identity.name.en}`,
};

export default function AdminAcademicsPage() {
  return <AdminAcademicsHubClient />;
}
