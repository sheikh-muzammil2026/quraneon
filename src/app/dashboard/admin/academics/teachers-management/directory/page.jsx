import AdminTeachersSectionLoader from "@/components/dashboard/AdminTeachersSectionLoader";

export const dynamic = "force-dynamic";

export default function TeachersDirectoryPage() {
  return <AdminTeachersSectionLoader section="directory" />;
}
