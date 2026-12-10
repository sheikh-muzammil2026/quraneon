import { verifySerialServer } from "@/lib/express-server";
import UnifiedVerifyClient from "@/components/public/UnifiedVerifyClient";
import { siteConfig } from "@/config/siteConfig";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }) {
  const { serial } = await params;
  return {
    title: `Verify ${decodeURIComponent(serial || "")} | ${siteConfig.identity.name.en}`,
    description: `Official verification portal for ${siteConfig.identity.name.en} certificates, digital ID cards, and monthly progress reports.`,
  };
}

export default async function VerifySerialPage({ params }) {
  const { serial } = await params;
  const cleanSerial = decodeURIComponent(serial || "").trim();
  const result = await verifySerialServer(cleanSerial);

  return <UnifiedVerifyClient serial={cleanSerial} verification={result} />;
}
