import AdminStudentsSectionLoader from "@/components/dashboard/AdminStudentsSectionLoader";

export const dynamic = "force-dynamic";

export default function StudentsDirectoryPage() {
  return <AdminStudentsSectionLoader section="directory" />;
}
