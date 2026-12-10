import {
  getServerSessionUser,
  fetchProfileServer,
  fetchUsersServer,
} from "@/lib/express-server";
import DigitalIdCardPageClient from "@/components/dashboard/DigitalIdCardPageClient";
import { siteConfig } from "@/config/siteConfig";

export const dynamic = "force-dynamic";

export const metadata = {
  title: `Digital ID Card | ${siteConfig.identity.name.en}`,
};

export default async function DigitalIdCardPage() {
  const sessionUser = await getServerSessionUser();
  const profile = await fetchProfileServer(sessionUser?.email);
  const role = String(sessionUser?.role || "").toLowerCase();
  const isAdmin = role === "admin" || role === "super_admin";
  const allUsers = isAdmin ? await fetchUsersServer() : [];

  return (
    <DigitalIdCardPageClient
      currentUser={profile || sessionUser}
      isAdmin={isAdmin}
      directoryUsers={Array.isArray(allUsers) ? allUsers : []}
    />
  );
}
