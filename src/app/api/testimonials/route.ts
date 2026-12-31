import { NextResponse } from "next/server";
import { getAdminDb } from "@/lib/firebase-admin";

function sanitize(value: unknown, maxLen: number): string {
  if (typeof value !== "string") return "";
  return value.trim().slice(0, maxLen);
}

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as Record<string, unknown>;

    // Silent honeypot anti-spam trap
    if (sanitize(body.website, 200).length > 0) {
      return NextResponse.json({ ok: true });
    }

    const authorName = sanitize(body.authorName, 80);
    const authorRole = sanitize(body.authorRole, 80);
    const company = sanitize(body.company, 80);
    const projectTitle = sanitize(body.projectTitle, 120);
    const quote = sanitize(body.quote, 800);
    const rawRating = Number(body.rating);
    const rating = Number.isFinite(rawRating)
      ? Math.max(1, Math.min(5, Math.round(rawRating)))
      : 5;

    if (authorName.length < 2) {
      return NextResponse.json(
        { error: "Please enter your name (at least 2 characters)." },
        { status: 400 }
      );
    }

    if (company.length < 2) {
      return NextResponse.json(
        { error: "Please enter your company, team, or project name." },
        { status: 400 }
      );
    }

    if (quote.length < 15) {
      return NextResponse.json(
        { error: "Please write at least a short sentence (15+ characters)." },
        { status: 400 }
      );
    }

    const now = new Date().toISOString();
    const db = getAdminDb();

    // Always saved unpublished (pending admin moderation) so spam never goes live automatically.
    const ref = await db.collection("testimonials").add({
      authorName,
      authorRole,
      company,
      projectTitle,
      quote,
      rating,
      sortOrder: 99,
      published: false,
      source: "public",
      updatedAt: now,
      ownerId: "system",
    });

    return NextResponse.json(
      {
        ok: true,
        id: ref.id,
        message: "Thank you! Your testimonial has been submitted for review.",
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("Testimonial submission error:", err);
    return NextResponse.json(
      { error: "Unable to submit your testimonial right now. Please try again shortly." },
      { status: 500 }
    );
  }
}
