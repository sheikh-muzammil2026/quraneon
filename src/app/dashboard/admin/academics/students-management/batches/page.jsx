import AdminStudentsSectionLoader from "@/components/dashboard/AdminStudentsSectionLoader";

export const dynamic = "force-dynamic";

export default function StudentsBatchesPage() {
  return <AdminStudentsSectionLoader section="batches" />;
}
