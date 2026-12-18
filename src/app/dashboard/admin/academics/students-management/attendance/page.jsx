import AdminStudentsSectionLoader from "@/components/dashboard/AdminStudentsSectionLoader";

export const dynamic = "force-dynamic";

export default function StudentsAttendancePage() {
  return <AdminStudentsSectionLoader section="attendance" />;
}
