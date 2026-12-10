import AdminCertificatesClient from "@/components/dashboard/AdminCertificatesClient";
import { siteConfig } from "@/config/siteConfig";
import {
  fetchCourseEnrollmentsServer,
  fetchUsersServer,
  fetchCertificatesServer,
} from "@/lib/express-server";

export const dynamic = "force-dynamic";

export const metadata = {
  title: siteConfig.pageMetadata.adminCertificates.title,
};

export default async function AdminCertificatesPage() {
  const [initialEnrollments, initialStudents, certRegistry] = await Promise.all([
    fetchCourseEnrollmentsServer(),
    fetchUsersServer({ role: "student" }),
    fetchCertificatesServer(),
  ]);

  return (
    <AdminCertificatesClient
      initialEnrollments={initialEnrollments}
      initialStudents={initialStudents}
      initialCertificates={certRegistry.certificates}
      initialNextSerial={certRegistry.nextSerialPreview}
    />
  );
}
