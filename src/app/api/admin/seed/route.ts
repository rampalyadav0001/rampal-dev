import { NextResponse } from "next/server";
import { seedDefaultContentIfEmpty } from "@/lib/content-service";
import { OWNER_ADMIN_EMAIL } from "@/lib/default-content";
import { getAdminAuth } from "@/lib/firebase-admin";

export async function POST(req: Request) {
  try {
    const authHeader = req.headers.get("authorization") || "";
    const match = authHeader.match(/^Bearer\s+(.+)$/i);
    if (!match) {
      return NextResponse.json({ error: "Missing authorization token." }, { status: 401 });
    }

    const ownerEmail =
      process.env.OWNER_ADMIN_EMAIL ||
      process.env.NEXT_PUBLIC_OWNER_ADMIN_EMAIL ||
      OWNER_ADMIN_EMAIL;
    const decoded = await getAdminAuth().verifyIdToken(match[1]);
    if (!ownerEmail || !decoded.email_verified || decoded.email !== ownerEmail) {
      return NextResponse.json({ error: "Admin access required." }, { status: 403 });
    }

    const body = (await req.json().catch(() => ({}))) as { force?: boolean };
    const result = await seedDefaultContentIfEmpty(Boolean(body.force));
    return NextResponse.json({ ok: true, ...result });
  } catch (err) {
    console.error("Admin seed error:", err);
    return NextResponse.json(
      { error: "Could not initialize default content." },
      { status: 500 }
    );
  }
}
