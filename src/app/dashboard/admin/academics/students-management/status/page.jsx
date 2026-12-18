import StudentStatusManager from "@/components/dashboard/StudentStatusManager";
import { siteConfig } from "@/config/siteConfig";
import { fetchUsersServer } from "@/lib/express-server";

export const dynamic = "force-dynamic";

export const metadata = {
  title: siteConfig.pageMetadata.adminStudentStatus.title,
};

export default async function StudentStatusPage() {
  const initialStudents = await fetchUsersServer({
    role: "student",
    includeInactive: "true",
  });
  return <StudentStatusManager initialStudents={initialStudents} />;
}
