import AdminTeachersSectionLoader from "@/components/dashboard/AdminTeachersSectionLoader";

export const dynamic = "force-dynamic";

export default function TeachersAttendancePage() {
  return <AdminTeachersSectionLoader section="attendance" />;
}
