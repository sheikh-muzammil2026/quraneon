"use server";

import { revalidatePath, revalidateTag } from "next/cache";
import { expressFetch, getServerSessionUser, CACHE_TAGS } from "@/lib/express-server";

/**
 * Server Action: Permanently delete a user via the Express backend API.
 * Enforces Admin/Super Admin authorization and Express-side self-deletion & hierarchy guards.
 */
export async function deleteUserAction(userId) {
  const actor = await getServerSessionUser();
  if (!actor || !["admin", "super_admin"].includes(actor.role)) {
    return {
      success: false,
      message: "অননুমোদিত অনুরোধ। শুধুমাত্র অ্যাডমিন বা সুপার অ্যাডমিন ব্যবহারকারী মুছে ফেলতে পারেন।",
    };
  }

  if (!userId) {
    return { success: false, message: "ব্যবহারকারী আইডি আবশ্যক।" };
  }

  if (actor.id && String(actor.id) === String(userId)) {
    return {
      success: false,
      message: "আপনি নিজের অ্যাকাউন্ট স্থায়ীভাবে মুছে ফেলতে পারবেন না।",
    };
  }

  const result = await expressFetch(`/api/users/users/${encodeURIComponent(userId)}`, {
    method: "DELETE",
    auth: true,
  });

  if (!result.ok || !result.data?.success) {
    return {
      success: false,
      message: result.data?.message || result.error || "ব্যবহারকারী মুছে ফেলা সম্ভব হয়নি।",
    };
  }

  revalidateTag(CACHE_TAGS.FACULTY, "max");
  revalidatePath("/dashboard/admin");
  revalidatePath("/dashboard/admin/academics/students-management");
  revalidatePath("/dashboard/admin/academics/teachers-management");
  revalidatePath("/dashboard/super-admin");

  return {
    success: true,
    message: result.data.message || "ব্যবহারকারীর অ্যাকাউন্ট স্থায়ীভাবে মুছে ফেলা হয়েছে।",
    deletedUserId: result.data.deletedUserId || String(userId),
  };
}
