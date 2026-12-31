import {
  DEFAULT_FAQS,
  DEFAULT_PROJECTS,
  DEFAULT_SERVICES,
  DEFAULT_SITE_CONFIG,
  DEFAULT_TESTIMONIALS,
} from "@/lib/default-content";
import { getAdminDb } from "@/lib/firebase-admin";
import type {
  FaqItem,
  ProjectItem,
  ServiceItem,
  SiteBundle,
  SiteConfig,
  TestimonialItem,
} from "@/types/content";

let seedPromise: Promise<void> | null = null;

export async function seedDefaultContentIfEmpty(force = false): Promise<{ seeded: boolean }> {
  const db = getAdminDb();
  const configRef = db.collection("siteConfig").doc("main");
  const existing = await configRef.get();

  if (existing.exists && !force) {
    return { seeded: false };
  }

  const batch = db.batch();

  if (!existing.exists || force) {
    batch.set(configRef, DEFAULT_SITE_CONFIG, { merge: false });
  }

  for (const service of DEFAULT_SERVICES) {
    const { id, ...data } = service;
    batch.set(db.collection("services").doc(id), data, { merge: true });
  }

  for (const project of DEFAULT_PROJECTS) {
    const { id, ...data } = project;
    batch.set(db.collection("projects").doc(id), data, { merge: true });
  }

  for (const testimonial of DEFAULT_TESTIMONIALS) {
    const { id, ...data } = testimonial;
    batch.set(db.collection("testimonials").doc(id), data, { merge: true });
  }

  for (const faq of DEFAULT_FAQS) {
    const { id, ...data } = faq;
    batch.set(db.collection("faqs").doc(id), data, { merge: true });
  }

  await batch.commit();
  return { seeded: true };
}

async function ensureSeededOnce() {
  if (!seedPromise) {
    seedPromise = seedDefaultContentIfEmpty(false)
      .then(() => undefined)
      .catch((err) => {
        console.warn("Firestore bootstrap check skipped:", err?.message || err);
        seedPromise = null;
      });
  }
  await seedPromise;
}

export async function getSiteBundle(): Promise<SiteBundle> {
  try {
    await ensureSeededOnce();
    const db = getAdminDb();

    const [configSnap, servicesSnap, projectsSnap, testimonialsSnap, faqsSnap] =
      await Promise.all([
        db.collection("siteConfig").doc("main").get(),
        db.collection("services").where("published", "==", true).get(),
        db.collection("projects").where("published", "==", true).get(),
        db.collection("testimonials").where("published", "==", true).get(),
        db.collection("faqs").where("published", "==", true).get(),
      ]);

    const incomingConfig = configSnap.exists
      ? (configSnap.data() as Partial<SiteConfig>)
      : {};
    const config: SiteConfig = {
      ...DEFAULT_SITE_CONFIG,
      ...incomingConfig,
      stats: incomingConfig.stats ?? DEFAULT_SITE_CONFIG.stats,
      processSteps: incomingConfig.processSteps ?? DEFAULT_SITE_CONFIG.processSteps,
      marqueeItems: incomingConfig.marqueeItems ?? DEFAULT_SITE_CONFIG.marqueeItems,
      socials: incomingConfig.socials ?? DEFAULT_SITE_CONFIG.socials,
    };

    const services: ServiceItem[] = servicesSnap.docs
      .map((doc) => ({ id: doc.id, ...(doc.data() as Omit<ServiceItem, "id">) }))
      .sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0));

    const projects: ProjectItem[] = projectsSnap.docs
      .map((doc) => ({ id: doc.id, ...(doc.data() as Omit<ProjectItem, "id">) }))
      .sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0));

    const testimonials: TestimonialItem[] = testimonialsSnap.docs
      .map((doc) => ({ id: doc.id, ...(doc.data() as Omit<TestimonialItem, "id">) }))
      .sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0));

    const faqs: FaqItem[] = faqsSnap.docs
      .map((doc) => ({ id: doc.id, ...(doc.data() as Omit<FaqItem, "id">) }))
      .sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0));

    return {
      config,
      services,
      projects,
      testimonials,
      faqs,
    };
  } catch (err) {
    console.warn("Falling back to default content for build/local preview:", err);
    return {
      config: DEFAULT_SITE_CONFIG,
      services: DEFAULT_SERVICES,
      projects: DEFAULT_PROJECTS,
      testimonials: DEFAULT_TESTIMONIALS,
      faqs: DEFAULT_FAQS,
    };
  }
}

export async function getPublishedProjectBySlug(
  slug: string
): Promise<ProjectItem | null> {
  try {
    await ensureSeededOnce();
    const db = getAdminDb();
    const snap = await db
      .collection("projects")
      .where("slug", "==", slug)
      .where("published", "==", true)
      .limit(1)
      .get();

    if (snap.empty) return null;
    const doc = snap.docs[0];
    return { id: doc.id, ...(doc.data() as Omit<ProjectItem, "id">) };
  } catch (err) {
    console.warn("Project lookup fallback:", err);
    return DEFAULT_PROJECTS.find((p) => p.slug === slug && p.published) ?? null;
  }
}
