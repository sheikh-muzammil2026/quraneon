import { fetchSadaqahAccountsServer } from "@/lib/express-server";
import AdminSadaqahClient from "@/components/dashboard/AdminSadaqahClient";
import { siteConfig } from "@/config/siteConfig";

export const dynamic = "force-dynamic";

export const metadata = {
  title: siteConfig.pageMetadata.adminSadaqah?.title || "Sadaqah & Bank Accounts",
};

export default async function AdminSadaqahPage() {
  const accounts = await fetchSadaqahAccountsServer({ activeOnly: false });
  return <AdminSadaqahClient initialAccounts={accounts} />;
}
