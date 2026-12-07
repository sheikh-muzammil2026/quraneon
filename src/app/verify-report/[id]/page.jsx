import VerifyReportClient from "@/components/public/VerifyReportClient";
import { fetchMonthlyReportByIdServer } from "@/lib/express-server";
import { siteConfig } from "@/config/siteConfig";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }) {
  await params;
  return {
    title: siteConfig.pageMetadata.verifyReport.title,
    description: siteConfig.pageMetadata.verifyReport.description,
  };
}

export default async function VerifyReportPage({ params }) {
  const { id } = await params;
  const report = await fetchMonthlyReportByIdServer(id);

  return <VerifyReportClient report={report} id={id} />;
}
