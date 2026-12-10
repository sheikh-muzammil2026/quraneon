import DonationClient from "@/components/public/donation/DonationClient";
import { siteConfig } from "@/config/siteConfig";
import { fetchSadaqahAccountsServer } from "@/lib/express-server";

export const dynamic = "force-dynamic";

export const metadata = {
  title: siteConfig.pageMetadata.donation.title,
};

export default async function DonationPage() {
  const sadaqahAccounts = await fetchSadaqahAccountsServer({ activeOnly: true });

  return (
    <DonationClient
      paymentAccounts={siteConfig.paymentAccounts}
      sadaqahAccounts={sadaqahAccounts}
      contact={siteConfig.contact}
    />
  );
}
