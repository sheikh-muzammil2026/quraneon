import { NextResponse } from "next/server";
import { revalidateTag } from "next/cache";
import { CACHE_TAGS, getServerSessionUser } from "@/lib/express-server";

const ALLOWED_TAGS = new Set(Object.values(CACHE_TAGS));

/**
 * POST /api/revalidate
 * On-demand Next.js 16 tag revalidation for Tier A institutional caches
 * after Admin/Teacher mutations via client components.
 */
export async function POST(request) {
  try {
    const user = await getServerSessionUser();
    if (!user || !["admin", "super_admin", "teacher", "accountant"].includes(user.role)) {
      return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json().catch(() => ({}));
    const rawTags = Array.isArray(body?.tags)
      ? body.tags
      : body?.tag
        ? [body.tag]
        : [];

    const validTags = Array.from(
      new Set(rawTags.map((t) => String(t || "").trim()).filter((t) => ALLOWED_TAGS.has(t)))
    );

    for (const tag of validTags) {
      revalidateTag(tag, "max");
    }

    return NextResponse.json({
      success: true,
      revalidated: validTags,
    });
  } catch (error) {
    return NextResponse.json(
      { success: false, message: error?.message || "Revalidation failed" },
      { status: 500 }
    );
  }
}
