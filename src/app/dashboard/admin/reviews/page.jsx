import AdminReviewsClient from "@/components/dashboard/AdminReviewsClient";
import { siteConfig } from "@/config/siteConfig";
import { fetchTestimonialsServer } from "@/lib/express-server";

export const dynamic = "force-dynamic";

export const metadata = {
  title: siteConfig.pageMetadata.adminReviews.title,
};

export default async function AdminReviewsPage() {
  const initialReviews = await fetchTestimonialsServer({ visibleOnly: false });
  return <AdminReviewsClient initialReviews={initialReviews} />;
}
