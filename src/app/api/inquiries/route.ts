import { NextResponse } from "next/server";
import { getAdminDb } from "@/lib/firebase-admin";

const EMAIL_RE = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;

function sanitize(value: unknown, maxLen: number): string {
  if (typeof value !== "string") return "";
  return value.trim().slice(0, maxLen);
}

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as Record<string, unknown>;

    // Silent honeypot rejection for spam bots
    if (sanitize(body.website, 200).length > 0) {
      return NextResponse.json({ ok: true });
    }

    const name = sanitize(body.name, 100);
    const email = sanitize(body.email, 160).toLowerCase();
    const company = sanitize(body.company, 120);
    const serviceInterest = sanitize(body.serviceInterest, 80) || "Web Development";
    const budgetRange = sanitize(body.budgetRange, 60) || "Not specified";
    const timeline = sanitize(body.timeline, 60) || "Flexible";
    const message = sanitize(body.message, 3000);

    if (name.length < 2) {
      return NextResponse.json(
        { error: "Please enter your name (at least 2 characters)." },
        { status: 400 }
      );
    }

    if (!EMAIL_RE.test(email)) {
      return NextResponse.json(
        { error: "Please enter a valid email address." },
        { status: 400 }
      );
    }

    if (message.length < 10) {
      return NextResponse.json(
        { error: "Please share a short project brief (at least 10 characters)." },
        { status: 400 }
      );
    }

    const now = new Date().toISOString();
    const db = getAdminDb();
    const ref = await db.collection("inquiries").add({
      name,
      email,
      company,
      serviceInterest,
      budgetRange,
      timeline,
      message,
      status: "new",
      adminNotes: "",
      createdAt: now,
      updatedAt: now,
    });

    return NextResponse.json({ ok: true, id: ref.id }, { status: 201 });
  } catch (err) {
    console.error("Inquiry submission error:", err);
    return NextResponse.json(
      { error: "Unable to save your inquiry right now. Please email us directly." },
      { status: 500 }
    );
  }
}
