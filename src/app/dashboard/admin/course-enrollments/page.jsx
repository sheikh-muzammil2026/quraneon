import { redirect } from "next/navigation";

export default function CourseEnrollmentsLegacyRedirectPage() {
  redirect("/dashboard/admin/academics/students-management/admissions");
}
