"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  setDoc,
  updateDoc,
  type Unsubscribe,
} from "firebase/firestore";
import {
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  type User,
} from "firebase/auth";
import {
  Briefcase,
  CheckCircle2,
  Database,
  ExternalLink,
  HelpCircle,
  Inbox,
  LayoutDashboard,
  LogOut,
  MessageSquareQuote,
  Plus,
  Settings,
  Share2,
  ShieldCheck,
  Star,
  Trash2,
} from "lucide-react";
import { SocialIcon } from "@/components/SocialIcon";
import {
  auth,
  db,
  googleProvider,
  handleFirestoreError,
  OperationType,
} from "@/lib/firebase";
import {
  DEFAULT_SITE_CONFIG,
  OWNER_ADMIN_EMAIL,
  PROJECT_CATEGORIES,
  SOCIAL_PLATFORM_OPTIONS,
} from "@/lib/default-content";
import type {
  FaqItem,
  InquiryItem,
  InquiryStatus,
  ProjectCategory,
  ProjectItem,
  ServiceItem,
  SiteConfig,
  SocialIconKey,
  SocialLinkItem,
  TestimonialItem,
} from "@/types/content";

type AdminTab =
  | "overview"
  | "settings"
  | "socials"
  | "projects"
  | "services"
  | "testimonials"
  | "faqs"
  | "inquiries";

function slugify(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 90);
}

function splitCsv(raw: string, maxItems: number, maxLen: number): string[] {
  return raw
    .split(",")
    .map((s) => s.trim().slice(0, maxLen))
    .filter(Boolean)
    .slice(0, maxItems);
}

function splitLines(raw: string, maxItems: number, maxLen: number): string[] {
  return raw
    .split("\n")
    .map((s) => s.trim().slice(0, maxLen))
    .filter(Boolean)
    .slice(0, maxItems);
}

function safeSortOrder(raw: unknown, fallback = 1): number {
  const n = Number(raw);
  if (!Number.isFinite(n)) return fallback;
  return Math.max(0, Math.min(10000, Math.round(n)));
}

const EMPTY_PROJECT: ProjectItem = {
  id: "",
  title: "",
  slug: "",
  category: "Web Development",
  clientName: "",
  year: "2026",
  summary: "",
  challenge: "",
  solution: "",
  impact: "",
  metrics: [],
  techStack: [],
  coverImageUrl: "/images/project-fintech-web.jpg",
  liveUrl: "",
  repoUrl: "",
  featured: true,
  published: true,
  sortOrder: 10,
  seoTitle: "",
  seoDescription: "",
  updatedAt: "",
};

const EMPTY_SERVICE: ServiceItem = {
  id: "",
  title: "",
  slug: "",
  summary: "",
  deliverables: [],
  startingPrice: "$1,500",
  timeline: "2–4 weeks",
  iconKey: "globe",
  sortOrder: 10,
  published: true,
  updatedAt: "",
};

const EMPTY_TESTIMONIAL: TestimonialItem = {
  id: "",
  authorName: "",
  authorRole: "",
  company: "",
  quote: "",
  projectTitle: "",
  rating: 5,
  sortOrder: 10,
  published: true,
  source: "admin",
  updatedAt: "",
};

const EMPTY_FAQ: FaqItem = {
  id: "",
  question: "",
  answer: "",
  sortOrder: 10,
  published: true,
  updatedAt: "",
};

export default function AdminConsole() {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [popupFallbackUrl, setPopupFallbackUrl] = useState<string | null>(null);
  const [signingIn, setSigningIn] = useState(false);

  const [tab, setTab] = useState<AdminTab>("overview");
  const [testimonialFilter, setTestimonialFilter] = useState<
    "all" | "pending" | "published"
  >("all");
  const [toast, setToast] = useState<{ kind: "success" | "error"; text: string } | null>(
    null
  );
  const [busy, setBusy] = useState(false);

  const [siteConfig, setSiteConfig] = useState<SiteConfig>(DEFAULT_SITE_CONFIG);
  const [marqueeInput, setMarqueeInput] = useState(
    (DEFAULT_SITE_CONFIG.marqueeItems || []).join(", ")
  );
  const [projects, setProjects] = useState<ProjectItem[]>([]);
  const [services, setServices] = useState<ServiceItem[]>([]);
  const [testimonials, setTestimonials] = useState<TestimonialItem[]>([]);
  const [faqs, setFaqs] = useState<FaqItem[]>([]);
  const [inquiries, setInquiries] = useState<InquiryItem[]>([]);

  const [editingProject, setEditingProject] = useState<ProjectItem | null>(null);
  const [projectTechInput, setProjectTechInput] = useState("");
  const [projectMetricsInput, setProjectMetricsInput] = useState("");

  const [editingService, setEditingService] = useState<ServiceItem | null>(null);
  const [serviceDeliverablesInput, setServiceDeliverablesInput] = useState("");

  const [editingTestimonial, setEditingTestimonial] = useState<TestimonialItem | null>(
    null
  );
  const [editingFaq, setEditingFaq] = useState<FaqItem | null>(null);

  // Strict single verified email check — fails closed if env var is missing
  const isOwner = Boolean(
    OWNER_ADMIN_EMAIL &&
      user &&
      user.emailVerified &&
      user.email === OWNER_ADMIN_EMAIL
  );

  function notify(kind: "success" | "error", text: string) {
    setToast({ kind, text });
    window.setTimeout(() => {
      setToast((prev) => (prev?.text === text ? null : prev));
    }, 4500);
  }

  useEffect(() => {
    if (typeof window !== "undefined") {
      const u = new URL(window.location.href);
      if (u.hostname === "127.0.0.1") {
        u.hostname = "localhost";
        window.location.replace(u.toString());
        return;
      }
      if (window.self !== window.top) {
        setPopupFallbackUrl(u.toString());
      }
    }

    const unsubAuth = onAuthStateChanged(auth, (nextUser) => {
      setUser(nextUser);
      setAuthReady(true);
    });
    return () => unsubAuth();
  }, []);

  useEffect(() => {
    if (!isOwner) {
      setProjects([]);
      setServices([]);
      setTestimonials([]);
      setFaqs([]);
      setInquiries([]);
      return;
    }

    const unsubs: Unsubscribe[] = [];

    unsubs.push(
      onSnapshot(
        doc(db, "siteConfig", "main"),
        (snap) => {
          if (snap.exists()) {
            const incoming = snap.data() as Partial<SiteConfig>;
            const merged: SiteConfig = {
              ...DEFAULT_SITE_CONFIG,
              ...incoming,
              stats: incoming.stats ?? DEFAULT_SITE_CONFIG.stats,
              processSteps: incoming.processSteps ?? DEFAULT_SITE_CONFIG.processSteps,
              marqueeItems: incoming.marqueeItems ?? DEFAULT_SITE_CONFIG.marqueeItems,
              socials: incoming.socials ?? DEFAULT_SITE_CONFIG.socials,
            };
            setSiteConfig(merged);
            setMarqueeInput((merged.marqueeItems || []).join(", "));
          }
        },
        (err) => handleFirestoreError(err, OperationType.GET, "siteConfig/main")
      )
    );

    unsubs.push(
      onSnapshot(
        collection(db, "projects"),
        (snap) => {
          const rows = snap.docs
            .map((d) => ({ id: d.id, ...(d.data() as Omit<ProjectItem, "id">) }))
            .sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0));
          setProjects(rows);
        },
        (err) => handleFirestoreError(err, OperationType.LIST, "projects")
      )
    );

    unsubs.push(
      onSnapshot(
        collection(db, "services"),
        (snap) => {
          const rows = snap.docs
            .map((d) => ({ id: d.id, ...(d.data() as Omit<ServiceItem, "id">) }))
            .sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0));
          setServices(rows);
        },
        (err) => handleFirestoreError(err, OperationType.LIST, "services")
      )
    );

    unsubs.push(
      onSnapshot(
        collection(db, "testimonials"),
        (snap) => {
          const rows = snap.docs
            .map((d) => ({ id: d.id, ...(d.data() as Omit<TestimonialItem, "id">) }))
            .sort((a, b) => {
              if (a.published !== b.published) return a.published ? 1 : -1;
              return (a.sortOrder ?? 0) - (b.sortOrder ?? 0);
            });
          setTestimonials(rows);
        },
        (err) => handleFirestoreError(err, OperationType.LIST, "testimonials")
      )
    );

    unsubs.push(
      onSnapshot(
        collection(db, "faqs"),
        (snap) => {
          const rows = snap.docs
            .map((d) => ({ id: d.id, ...(d.data() as Omit<FaqItem, "id">) }))
            .sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0));
          setFaqs(rows);
        },
        (err) => handleFirestoreError(err, OperationType.LIST, "faqs")
      )
    );

    unsubs.push(
      onSnapshot(
        collection(db, "inquiries"),
        (snap) => {
          const rows = snap.docs
            .map((d) => ({ id: d.id, ...(d.data() as Omit<InquiryItem, "id">) }))
            .sort((a, b) => (b.createdAt || "").localeCompare(a.createdAt || ""));
          setInquiries(rows);
        },
        (err) => handleFirestoreError(err, OperationType.LIST, "inquiries")
      )
    );

    return () => {
      unsubs.forEach((u) => u());
    };
  }, [isOwner]);

  async function handleGoogleSignIn() {
    setAuthError(null);
    setSigningIn(true);
    try {
      const standaloneUrl = new URL(window.location.href);
      if (standaloneUrl.hostname === "127.0.0.1") {
        standaloneUrl.hostname = "localhost";
        window.location.replace(standaloneUrl.toString());
        return;
      }
      await signInWithPopup(auth, googleProvider);
    } catch (err: unknown) {
      const code =
        typeof err === "object" && err && "code" in err
          ? String((err as { code: unknown }).code)
          : "";
      if (
        code === "auth/popup-blocked" ||
        code === "auth/popup-closed-by-user" ||
        code === "auth/cancelled-popup-request" ||
        code === "auth/unauthorized-domain"
      ) {
        setPopupFallbackUrl(window.location.href);
      }
      setAuthError(
        err instanceof Error ? err.message : "Could not complete Google Sign-In."
      );
    } finally {
      setSigningIn(false);
    }
  }

  async function handleSignOut() {
    await signOut(auth);
  }

  async function handleSeedDefaults(force = false) {
    if (!user) return;
    setBusy(true);
    try {
      const token = await user.getIdToken();
      const res = await fetch("/api/admin/seed", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ force }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || "Seed request failed");
      notify(
        "success",
        data.seeded
          ? "Default studio content initialized."
          : "Content is already initialized."
      );
    } catch (err) {
      notify("error", err instanceof Error ? err.message : "Could not initialize content.");
    } finally {
      setBusy(false);
    }
  }

  async function saveSiteSettings(e?: React.FormEvent) {
    e?.preventDefault();
    if (!user) return;
    setBusy(true);
    try {
      const cleanedSocials: SocialLinkItem[] = (siteConfig.socials || [])
        .filter((s) => s.url.trim().length > 0)
        .slice(0, 15)
        .map((s) => ({
          id: s.id || `soc-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 5)}`,
          platform: (s.platform || "Link").trim().slice(0, 40),
          label: (s.label || s.platform || "Link").trim().slice(0, 40),
          url: s.url.trim().slice(0, 300),
          iconKey: (s.iconKey || "website") as SocialIconKey,
        }));

      const payload: SiteConfig = {
        companyName: siteConfig.companyName.trim().slice(0, 80),
        tagline: siteConfig.tagline.trim().slice(0, 140),
        availabilityText: (siteConfig.availabilityText || "").trim().slice(0, 100),
        availableForWork: Boolean(siteConfig.availableForWork),
        heroHeadline: siteConfig.heroHeadline.trim().slice(0, 180),
        heroSubheadline: siteConfig.heroSubheadline.trim().slice(0, 500),
        heroImageUrl: (siteConfig.heroImageUrl || "").trim().slice(0, 500),
        primaryCtaLabel: (siteConfig.primaryCtaLabel || "Start a project").trim().slice(0, 40),
        secondaryCtaLabel: (siteConfig.secondaryCtaLabel || "Explore work").trim().slice(0, 40),
        marqueeItems: splitCsv(marqueeInput, 20, 60),
        servicesEyebrow: (siteConfig.servicesEyebrow || "").trim().slice(0, 60),
        servicesTitle: (siteConfig.servicesTitle || "").trim().slice(0, 160),
        servicesSubtitle: (siteConfig.servicesSubtitle || "").trim().slice(0, 400),
        workflowsEyebrow: (siteConfig.workflowsEyebrow || "").trim().slice(0, 60),
        workflowsTitle: (siteConfig.workflowsTitle || "").trim().slice(0, 160),
        workflowsSubtitle: (siteConfig.workflowsSubtitle || "").trim().slice(0, 400),
        workEyebrow: (siteConfig.workEyebrow || "").trim().slice(0, 60),
        workTitle: (siteConfig.workTitle || "").trim().slice(0, 160),
        workSubtitle: (siteConfig.workSubtitle || "").trim().slice(0, 400),
        processEyebrow: (siteConfig.processEyebrow || "").trim().slice(0, 60),
        processTitle: (siteConfig.processTitle || "").trim().slice(0, 160),
        processSteps: (siteConfig.processSteps || [])
          .filter((p) => p.title.trim())
          .slice(0, 8)
          .map((p, idx) => ({
            num: (p.num || String(idx + 1).padStart(2, "0")).trim().slice(0, 10),
            title: p.title.trim().slice(0, 80),
            desc: p.desc.trim().slice(0, 320),
          })),
        testimonialsEyebrow: (siteConfig.testimonialsEyebrow || "").trim().slice(0, 60),
        testimonialsTitle: (siteConfig.testimonialsTitle || "").trim().slice(0, 160),
        testimonialsSubtitle: (siteConfig.testimonialsSubtitle || "").trim().slice(0, 400),
        aboutEyebrow: (siteConfig.aboutEyebrow || "").trim().slice(0, 60),
        aboutHeadline: (siteConfig.aboutHeadline || "").trim().slice(0, 180),
        aboutBio: (siteConfig.aboutBio || "").trim().slice(0, 2500),
        faqEyebrow: (siteConfig.faqEyebrow || "").trim().slice(0, 60),
        faqTitle: (siteConfig.faqTitle || "").trim().slice(0, 160),
        ctaHeadline: (siteConfig.ctaHeadline || "").trim().slice(0, 160),
        ctaSubtitle: (siteConfig.ctaSubtitle || "").trim().slice(0, 400),
        founderName: (siteConfig.founderName || "").trim().slice(0, 80),
        location: (siteConfig.location || "").trim().slice(0, 80),
        contactEmail: siteConfig.contactEmail.trim().slice(0, 120),
        contactPhone: (siteConfig.contactPhone || "").trim().slice(0, 40),
        githubUrl: (siteConfig.githubUrl || "").trim().slice(0, 240),
        linkedinUrl: (siteConfig.linkedinUrl || "").trim().slice(0, 240),
        xUrl: (siteConfig.xUrl || "").trim().slice(0, 240),
        socials: cleanedSocials,
        seoTitle: siteConfig.seoTitle.trim().slice(0, 120),
        seoDescription: siteConfig.seoDescription.trim().slice(0, 280),
        stats: (siteConfig.stats || [])
          .filter((s) => s.value.trim() && s.label.trim())
          .slice(0, 10)
          .map((s) => ({
            value: s.value.trim().slice(0, 40),
            label: s.label.trim().slice(0, 80),
          })),
        updatedAt: new Date().toISOString(),
        updatedBy: user.uid,
      };
      await setDoc(doc(db, "siteConfig", "main"), payload);
      notify("success", "All site settings, copy, and socials saved.");
    } catch (err) {
      try {
        handleFirestoreError(err, OperationType.WRITE, "siteConfig/main");
      } catch {
        notify("error", "Could not save settings. Check URL formats (https:// or /).");
      }
    } finally {
      setBusy(false);
    }
  }

  function addStat() {
    setSiteConfig((prev) => ({
      ...prev,
      stats: [...(prev.stats || []), { value: "", label: "" }],
    }));
  }

  function addProcessStep() {
    setSiteConfig((prev) => {
      const steps = prev.processSteps || [];
      return {
        ...prev,
        processSteps: [
          ...steps,
          { num: String(steps.length + 1).padStart(2, "0"), title: "", desc: "" },
        ],
      };
    });
  }

  function addSocial() {
    setSiteConfig((prev) => ({
      ...prev,
      socials: [
        ...(prev.socials || []),
        {
          id: `soc-${Date.now().toString(36)}`,
          platform: "GitHub",
          label: "GitHub",
          url: "",
          iconKey: "github",
        },
      ],
    }));
  }

  function startEditProject(p?: ProjectItem) {
    const next = p ? { ...p } : { ...EMPTY_PROJECT, sortOrder: projects.length + 1 };
    setEditingProject(next);
    setProjectTechInput((next.techStack || []).join(", "));
    setProjectMetricsInput((next.metrics || []).join("\n"));
  }

  async function saveProject(e: React.FormEvent) {
    e.preventDefault();
    if (!user || !editingProject) return;
    setBusy(true);
    try {
      const slug = slugify(editingProject.slug || editingProject.title);
      if (!slug) {
        notify("error", "Please enter a valid project title or slug.");
        return;
      }
      const id = editingProject.id || `proj-${slug}`;
      const ownerId =
        editingProject.ownerId && editingProject.ownerId !== "system"
          ? editingProject.ownerId
          : user.uid;
      await setDoc(doc(db, "projects", id), {
        title: editingProject.title.trim(),
        slug,
        category: editingProject.category as ProjectCategory,
        clientName: editingProject.clientName.trim(),
        year: editingProject.year.trim() || "2026",
        summary: editingProject.summary.trim(),
        challenge: editingProject.challenge.trim(),
        solution: editingProject.solution.trim(),
        impact: editingProject.impact.trim(),
        metrics: splitLines(projectMetricsInput, 12, 120),
        techStack: splitCsv(projectTechInput, 20, 60),
        coverImageUrl:
          editingProject.coverImageUrl.trim() || "/images/project-fintech-web.jpg",
        liveUrl: editingProject.liveUrl.trim(),
        repoUrl: editingProject.repoUrl.trim(),
        featured: Boolean(editingProject.featured),
        published: Boolean(editingProject.published),
        sortOrder: safeSortOrder(editingProject.sortOrder, 1),
        seoTitle: editingProject.seoTitle.trim(),
        seoDescription: editingProject.seoDescription.trim(),
        updatedAt: new Date().toISOString(),
        ownerId,
      });
      setEditingProject(null);
      notify("success", "Project saved.");
    } catch (err) {
      try {
        handleFirestoreError(err, OperationType.WRITE, "projects");
      } catch {
        notify("error", "Could not save project. Check field values and URLs.");
      }
    } finally {
      setBusy(false);
    }
  }

  function startEditService(s?: ServiceItem) {
    const next = s ? { ...s } : { ...EMPTY_SERVICE, sortOrder: services.length + 1 };
    setEditingService(next);
    setServiceDeliverablesInput((next.deliverables || []).join("\n"));
  }

  async function saveService(e: React.FormEvent) {
    e.preventDefault();
    if (!user || !editingService) return;
    setBusy(true);
    try {
      const slug = slugify(editingService.slug || editingService.title).slice(0, 80);
      if (!slug) {
        notify("error", "Please enter a valid service title.");
        return;
      }
      const id = editingService.id || `service-${slug}`;
      const ownerId =
        editingService.ownerId && editingService.ownerId !== "system"
          ? editingService.ownerId
          : user.uid;
      await setDoc(doc(db, "services", id), {
        title: editingService.title.trim(),
        slug,
        summary: editingService.summary.trim(),
        deliverables: splitLines(serviceDeliverablesInput, 20, 160),
        startingPrice: editingService.startingPrice.trim(),
        timeline: editingService.timeline.trim(),
        iconKey: editingService.iconKey || "globe",
        sortOrder: safeSortOrder(editingService.sortOrder, 1),
        published: Boolean(editingService.published),
        updatedAt: new Date().toISOString(),
        ownerId,
      });
      setEditingService(null);
      notify("success", "Service updated.");
    } catch (err) {
      try {
        handleFirestoreError(err, OperationType.WRITE, "services");
      } catch {
        notify("error", "Could not save service.");
      }
    } finally {
      setBusy(false);
    }
  }

  async function saveTestimonial(e: React.FormEvent) {
    e.preventDefault();
    if (!user || !editingTestimonial) return;
    setBusy(true);
    try {
      const id =
        editingTestimonial.id ||
        `test-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
      const ownerId =
        editingTestimonial.ownerId && editingTestimonial.ownerId !== "system"
          ? editingTestimonial.ownerId
          : user.uid;
      await setDoc(doc(db, "testimonials", id), {
        authorName: editingTestimonial.authorName.trim(),
        authorRole: editingTestimonial.authorRole.trim(),
        company: editingTestimonial.company.trim(),
        quote: editingTestimonial.quote.trim(),
        projectTitle: editingTestimonial.projectTitle.trim(),
        rating: Math.min(5, Math.max(1, Math.round(Number(editingTestimonial.rating) || 5))),
        sortOrder: safeSortOrder(editingTestimonial.sortOrder, 1),
        published: Boolean(editingTestimonial.published),
        source: editingTestimonial.source || "admin",
        updatedAt: new Date().toISOString(),
        ownerId,
      });
      setEditingTestimonial(null);
      notify("success", "Testimonial saved.");
    } catch (err) {
      try {
        handleFirestoreError(err, OperationType.WRITE, "testimonials");
      } catch {
        notify("error", "Could not save testimonial.");
      }
    } finally {
      setBusy(false);
    }
  }

  async function toggleTestimonialPublish(t: TestimonialItem) {
    if (!user) return;
    try {
      const ownerId = t.ownerId && t.ownerId !== "system" ? t.ownerId : user.uid;
      await updateDoc(doc(db, "testimonials", t.id), {
        published: !t.published,
        ownerId,
        updatedAt: new Date().toISOString(),
      });
      notify(
        "success",
        !t.published ? `Published review from ${t.authorName}.` : "Moved review back to pending."
      );
    } catch (err) {
      try {
        handleFirestoreError(err, OperationType.UPDATE, `testimonials/${t.id}`);
      } catch {
        notify("error", "Could not update testimonial status.");
      }
    }
  }

  async function saveFaq(e: React.FormEvent) {
    e.preventDefault();
    if (!user || !editingFaq) return;
    setBusy(true);
    try {
      const id =
        editingFaq.id ||
        `faq-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
      const ownerId =
        editingFaq.ownerId && editingFaq.ownerId !== "system"
          ? editingFaq.ownerId
          : user.uid;
      await setDoc(doc(db, "faqs", id), {
        question: editingFaq.question.trim(),
        answer: editingFaq.answer.trim(),
        sortOrder: safeSortOrder(editingFaq.sortOrder, 1),
        published: Boolean(editingFaq.published),
        updatedAt: new Date().toISOString(),
        ownerId,
      });
      setEditingFaq(null);
      notify("success", "FAQ saved.");
    } catch (err) {
      try {
        handleFirestoreError(err, OperationType.WRITE, "faqs");
      } catch {
        notify("error", "Could not save FAQ.");
      }
    } finally {
      setBusy(false);
    }
  }

  async function updateInquiry(
    id: string,
    patch: { status?: InquiryStatus; adminNotes?: string }
  ) {
    try {
      await updateDoc(doc(db, "inquiries", id), {
        ...patch,
        updatedAt: new Date().toISOString(),
      });
      notify("success", "Inquiry updated.");
    } catch (err) {
      try {
        handleFirestoreError(err, OperationType.UPDATE, `inquiries/${id}`);
      } catch {
        notify("error", "Could not update inquiry.");
      }
    }
  }

  async function removeDoc(col: string, id: string, label: string) {
    if (!window.confirm(`Delete "${label}" permanently?`)) return;
    setBusy(true);
    try {
      await deleteDoc(doc(db, col, id));
      notify("success", `Deleted ${label}.`);
    } catch (err) {
      try {
        handleFirestoreError(err, OperationType.DELETE, `${col}/${id}`);
      } catch {
        notify("error", `Failed to delete ${label}.`);
      }
    } finally {
      setBusy(false);
    }
  }

  if (!authReady) {
    return (
      <div className="container" style={{ padding: "80px 24px", textAlign: "center" }}>
        <p className="mono-meta">Checking admin session…</p>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="container" style={{ padding: "40px 24px 80px" }}>
        <div className="admin-gate">
          <div
            style={{
              width: 52,
              height: 52,
              borderRadius: 14,
              background: "var(--accent-soft)",
              color: "var(--accent)",
              display: "grid",
              placeItems: "center",
              margin: "0 auto 18px",
            }}
          >
            <ShieldCheck size={26} />
          </div>
          <h1 style={{ fontSize: "1.95rem", marginBottom: 10 }}>Studio Admin</h1>
          <p style={{ color: "var(--ink-secondary)", marginBottom: 24, fontSize: "0.95rem" }}>
            Sign in with your authorized Google account to customize every section,
            approve public testimonials, manage socials, and review inquiries.
          </p>

          {authError ? (
            <div className="alert alert-error" role="alert" style={{ marginBottom: 18 }}>
              {authError}
            </div>
          ) : null}

          <button
            id="admin-google-signin-btn"
            type="button"
            className="btn btn-accent"
            style={{ width: "100%" }}
            disabled={signingIn}
            onClick={handleGoogleSignIn}
          >
            {signingIn ? "Opening Google Sign-In..." : "Sign in with Google"}
          </button>

          {popupFallbackUrl ? (
            <p style={{ marginTop: 16, fontSize: "0.875rem" }}>
              <a
                href={popupFallbackUrl}
                target="_blank"
                rel="noopener noreferrer"
                style={{ color: "var(--accent)", textDecoration: "underline" }}
              >
                Open in Browser to Sign In
              </a>
            </p>
          ) : null}

          <p className="mono-meta" style={{ marginTop: 24 }}>
            Locked strictly to verified studio owner email
          </p>
        </div>
      </div>
    );
  }

  if (!isOwner) {
    return (
      <div className="container" style={{ padding: "40px 24px 80px" }}>
        <div className="admin-gate">
          <h1 style={{ fontSize: "1.65rem", marginBottom: 10 }}>Access Denied</h1>
          <p style={{ color: "var(--ink-secondary)", marginBottom: 20 }}>
            Signed in as <strong>{user.email}</strong>, which does not have admin access
            to this studio.
          </p>
          <div style={{ display: "flex", gap: 12, justifyContent: "center" }}>
            <button type="button" className="btn btn-secondary" onClick={handleSignOut}>
              Sign out
            </button>
            <Link href="/" className="btn btn-primary">
              Back to website
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const newInquiryCount = inquiries.filter((i) => i.status === "new").length;
  const pendingTestimonialsCount = testimonials.filter((t) => !t.published).length;
  const visibleTestimonials = testimonials.filter((t) => {
    if (testimonialFilter === "pending") return !t.published;
    if (testimonialFilter === "published") return t.published;
    return true;
  });

  return (
    <div className="admin-shell">
      <aside className="admin-sidebar" aria-label="Admin navigation">
        <div
          style={{
            padding: "4px 10px 14px",
            borderBottom: "1px solid var(--border)",
            marginBottom: 6,
          }}
        >
          <div className="mono-label">Studio CMS</div>
          <div
            style={{
              fontSize: "0.8rem",
              color: "var(--ink-muted)",
              marginTop: 2,
              wordBreak: "break-all",
            }}
          >
            {user.email}
          </div>
        </div>

        {(
          [
            { id: "overview", label: "Overview", icon: LayoutDashboard },
            { id: "settings", label: "Site Copy & SEO", icon: Settings },
            {
              id: "socials",
              label: "Social Links",
              icon: Share2,
              count: (siteConfig.socials || []).length,
            },
            { id: "projects", label: "Projects", icon: Briefcase, count: projects.length },
            { id: "services", label: "Services", icon: Database, count: services.length },
            {
              id: "testimonials",
              label: "Testimonials",
              icon: MessageSquareQuote,
              count: pendingTestimonialsCount > 0 ? `${pendingTestimonialsCount} new` : testimonials.length,
            },
            { id: "faqs", label: "FAQs", icon: HelpCircle, count: faqs.length },
            { id: "inquiries", label: "Inquiries", icon: Inbox, count: newInquiryCount },
          ] as const
        ).map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              id={`admin-tab-${item.id}`}
              type="button"
              className={`admin-nav-btn${tab === item.id ? " active" : ""}`}
              onClick={() => setTab(item.id)}
            >
              <span style={{ display: "inline-flex", alignItems: "center", gap: 9 }}>
                <Icon size={16} />
                {item.label}
              </span>
              {"count" in item && item.count !== undefined ? (
                <span className="mono-meta">{item.count}</span>
              ) : null}
            </button>
          );
        })}

        <div
          style={{
            marginTop: "auto",
            paddingTop: 14,
            borderTop: "1px solid var(--border)",
          }}
        >
          <Link href="/" className="admin-nav-btn" style={{ marginBottom: 4 }}>
            <span style={{ display: "inline-flex", alignItems: "center", gap: 9 }}>
              <ExternalLink size={16} /> View live site
            </span>
          </Link>
          <button
            type="button"
            id="admin-signout-btn"
            className="admin-nav-btn"
            onClick={handleSignOut}
          >
            <span style={{ display: "inline-flex", alignItems: "center", gap: 9 }}>
              <LogOut size={16} /> Sign out
            </span>
          </button>
        </div>
      </aside>

      <div className="admin-main">
        {toast ? (
          <div
            className={`alert ${toast.kind === "success" ? "alert-success" : "alert-error"}`}
            role="status"
            style={{ marginBottom: 20 }}
          >
            {toast.text}
          </div>
        ) : null}

        {/* OVERVIEW */}
        {tab === "overview" ? (
          <div>
            <div className="admin-header">
              <div>
                <h1 style={{ fontSize: "2rem" }}>Dashboard</h1>
                <p style={{ color: "var(--ink-secondary)", marginTop: 4 }}>
                  Customize every section, social link, project, and review on{" "}
                  {siteConfig.companyName}.
                </p>
              </div>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                disabled={busy}
                onClick={() => handleSeedDefaults(false)}
              >
                Ensure default content
              </button>
            </div>

            <div className="admin-stats-grid">
              <div className="admin-stat-card">
                <div className="mono-meta">Published Projects</div>
                <div className="stat-value" style={{ marginTop: 8 }}>
                  {projects.filter((p) => p.published).length}
                </div>
              </div>
              <div className="admin-stat-card">
                <div className="mono-meta">Pending Reviews</div>
                <div
                  className="stat-value"
                  style={{
                    marginTop: 8,
                    color: pendingTestimonialsCount > 0 ? "var(--accent)" : undefined,
                  }}
                >
                  {pendingTestimonialsCount}
                </div>
              </div>
              <div className="admin-stat-card">
                <div className="mono-meta">New Inquiries</div>
                <div className="stat-value" style={{ marginTop: 8, color: "var(--accent)" }}>
                  {newInquiryCount}
                </div>
              </div>
              <div className="admin-stat-card">
                <div className="mono-meta">Social Profiles</div>
                <div className="stat-value" style={{ marginTop: 8 }}>
                  {(siteConfig.socials || []).length}
                </div>
              </div>
            </div>

            <div className="admin-card">
              <h2 style={{ fontSize: "1.2rem", marginBottom: 14 }}>Quick actions</h2>
              <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
                <button
                  type="button"
                  className="btn btn-accent btn-sm"
                  onClick={() => {
                    setTab("projects");
                    startEditProject();
                  }}
                >
                  <Plus size={15} /> Add project
                </button>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => setTab("settings")}
                >
                  Edit copy & summary
                </button>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => setTab("socials")}
                >
                  Manage socials
                </button>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => {
                    setTestimonialFilter(pendingTestimonialsCount > 0 ? "pending" : "all");
                    setTab("testimonials");
                  }}
                >
                  Review testimonials
                </button>
              </div>
            </div>
          </div>
        ) : null}

        {/* SITE COPY, SECTIONS, STATS, PROCESS & SEO */}
        {tab === "settings" ? (
          <form onSubmit={saveSiteSettings}>
            <div className="admin-header">
              <div>
                <h1 style={{ fontSize: "2rem" }}>Site Copy & SEO</h1>
                <p style={{ color: "var(--ink-secondary)", marginTop: 4 }}>
                  Customize every headline, summary, metric, process step, and SEO tag.
                </p>
              </div>
              <button
                id="save-settings-btn"
                type="submit"
                className="btn btn-accent"
                disabled={busy}
              >
                {busy ? "Saving..." : "Save all changes"}
              </button>
            </div>

            {/* Brand & Hero */}
            <div className="admin-card">
              <h2 style={{ fontSize: "1.15rem", marginBottom: 16 }}>Brand & Hero</h2>
              <div className="form-grid">
                <div className="form-field">
                  <label className="form-label">Company name</label>
                  <input
                    className="form-input"
                    value={siteConfig.companyName}
                    onChange={(e) => setSiteConfig({ ...siteConfig, companyName: e.target.value })}
                    required
                  />
                </div>
                <div className="form-field">
                  <label className="form-label">Founder name</label>
                  <input
                    className="form-input"
                    value={siteConfig.founderName}
                    onChange={(e) => setSiteConfig({ ...siteConfig, founderName: e.target.value })}
                  />
                </div>
                <div className="form-field full">
                  <label className="form-label">Tagline</label>
                  <input
                    className="form-input"
                    value={siteConfig.tagline}
                    onChange={(e) => setSiteConfig({ ...siteConfig, tagline: e.target.value })}
                    required
                  />
                </div>
                <div className="form-field full">
                  <label className="form-label">Hero headline</label>
                  <input
                    className="form-input"
                    value={siteConfig.heroHeadline}
                    onChange={(e) => setSiteConfig({ ...siteConfig, heroHeadline: e.target.value })}
                    required
                  />
                </div>
                <div className="form-field full">
                  <label className="form-label">Hero summary / subheadline</label>
                  <textarea
                    className="form-textarea"
                    value={siteConfig.heroSubheadline}
                    onChange={(e) =>
                      setSiteConfig({ ...siteConfig, heroSubheadline: e.target.value })
                    }
                    required
                  />
                </div>
                <div className="form-field">
                  <label className="form-label">Primary CTA button</label>
                  <input
                    className="form-input"
                    value={siteConfig.primaryCtaLabel}
                    onChange={(e) =>
                      setSiteConfig({ ...siteConfig, primaryCtaLabel: e.target.value })
                    }
                  />
                </div>
                <div className="form-field">
                  <label className="form-label">Secondary CTA button</label>
                  <input
                    className="form-input"
                    value={siteConfig.secondaryCtaLabel}
                    onChange={(e) =>
                      setSiteConfig({ ...siteConfig, secondaryCtaLabel: e.target.value })
                    }
                  />
                </div>
                <div className="form-field">
                  <label className="form-label">Hero visual URL</label>
                  <input
                    className="form-input"
                    placeholder="/images/hero-architecture.jpg"
                    value={siteConfig.heroImageUrl}
                    onChange={(e) => setSiteConfig({ ...siteConfig, heroImageUrl: e.target.value })}
                  />
                </div>
                <div className="form-field">
                  <label className="form-label">Availability label</label>
                  <input
                    className="form-input"
                    value={siteConfig.availabilityText}
                    onChange={(e) =>
                      setSiteConfig({ ...siteConfig, availabilityText: e.target.value })
                    }
                  />
                </div>
                <div className="form-field full">
                  <label style={{ display: "flex", alignItems: "center", gap: 10 }}>
                    <input
                      type="checkbox"
                      checked={siteConfig.availableForWork}
                      onChange={(e) =>
                        setSiteConfig({ ...siteConfig, availableForWork: e.target.checked })
                      }
                    />
                    <span className="form-label">Show availability eyebrow on homepage</span>
                  </label>
                </div>
                <div className="form-field full">
                  <label className="form-label">
                    Marquee ticker items (comma-separated)
                  </label>
                  <input
                    className="form-input"
                    value={marqueeInput}
                    onChange={(e) => setMarqueeInput(e.target.value)}
                  />
                </div>
              </div>
            </div>

            {/* Proof Stats Visual Editor */}
            <div className="admin-card">
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  marginBottom: 16,
                }}
              >
                <h2 style={{ fontSize: "1.15rem" }}>Hero Stats Strip</h2>
                <button type="button" className="btn btn-secondary btn-sm" onClick={addStat}>
                  <Plus size={14} /> Add stat
                </button>
              </div>
              {(siteConfig.stats || []).map((st, idx) => (
                <div
                  key={idx}
                  className="admin-list-editor-row"
                  style={{ gridTemplateColumns: "140px 1fr 40px" }}
                >
                  <input
                    className="form-input"
                    placeholder="40+"
                    value={st.value}
                    onChange={(e) => {
                      const next = [...siteConfig.stats];
                      next[idx] = { ...next[idx], value: e.target.value };
                      setSiteConfig({ ...siteConfig, stats: next });
                    }}
                  />
                  <input
                    className="form-input"
                    placeholder="Products shipped"
                    value={st.label}
                    onChange={(e) => {
                      const next = [...siteConfig.stats];
                      next[idx] = { ...next[idx], label: e.target.value };
                      setSiteConfig({ ...siteConfig, stats: next });
                    }}
                  />
                  <button
                    type="button"
                    className="btn btn-danger btn-sm"
                    aria-label="Remove stat"
                    onClick={() =>
                      setSiteConfig({
                        ...siteConfig,
                        stats: siteConfig.stats.filter((_, i) => i !== idx),
                      })
                    }
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              ))}
            </div>

            {/* About & All Section Headings */}
            <div className="admin-card">
              <h2 style={{ fontSize: "1.15rem", marginBottom: 16 }}>
                About Summary & Contact Details
              </h2>
              <div className="form-grid">
                <div className="form-field">
                  <label className="form-label">About eyebrow</label>
                  <input
                    className="form-input"
                    value={siteConfig.aboutEyebrow}
                    onChange={(e) => setSiteConfig({ ...siteConfig, aboutEyebrow: e.target.value })}
                  />
                </div>
                <div className="form-field">
                  <label className="form-label">Location</label>
                  <input
                    className="form-input"
                    value={siteConfig.location}
                    onChange={(e) => setSiteConfig({ ...siteConfig, location: e.target.value })}
                  />
                </div>
                <div className="form-field full">
                  <label className="form-label">About headline</label>
                  <input
                    className="form-input"
                    value={siteConfig.aboutHeadline}
                    onChange={(e) =>
                      setSiteConfig({ ...siteConfig, aboutHeadline: e.target.value })
                    }
                  />
                </div>
                <div className="form-field full">
                  <label className="form-label">About summary / bio</label>
                  <textarea
                    className="form-textarea"
                    style={{ minHeight: 130 }}
                    value={siteConfig.aboutBio}
                    onChange={(e) => setSiteConfig({ ...siteConfig, aboutBio: e.target.value })}
                  />
                </div>
                <div className="form-field">
                  <label className="form-label">Contact email *</label>
                  <input
                    type="email"
                    className="form-input"
                    required
                    value={siteConfig.contactEmail}
                    onChange={(e) => setSiteConfig({ ...siteConfig, contactEmail: e.target.value })}
                  />
                </div>
                <div className="form-field">
                  <label className="form-label">Phone / WhatsApp (optional)</label>
                  <input
                    className="form-input"
                    value={siteConfig.contactPhone}
                    onChange={(e) => setSiteConfig({ ...siteConfig, contactPhone: e.target.value })}
                  />
                </div>
              </div>
            </div>

            <div className="admin-card">
              <h2 style={{ fontSize: "1.15rem", marginBottom: 16 }}>
                Homepage Section Headings
              </h2>
              <div className="form-grid">
                <div className="form-field">
                  <label className="form-label">Services title</label>
                  <input
                    className="form-input"
                    value={siteConfig.servicesTitle}
                    onChange={(e) =>
                      setSiteConfig({ ...siteConfig, servicesTitle: e.target.value })
                    }
                  />
                </div>
                <div className="form-field">
                  <label className="form-label">AI Workflows title</label>
                  <input
                    className="form-input"
                    value={siteConfig.workflowsTitle}
                    onChange={(e) =>
                      setSiteConfig({ ...siteConfig, workflowsTitle: e.target.value })
                    }
                  />
                </div>
                <div className="form-field full">
                  <label className="form-label">Services subtitle</label>
                  <input
                    className="form-input"
                    value={siteConfig.servicesSubtitle}
                    onChange={(e) =>
                      setSiteConfig({ ...siteConfig, servicesSubtitle: e.target.value })
                    }
                  />
                </div>
                <div className="form-field full">
                  <label className="form-label">AI Workflows subtitle</label>
                  <input
                    className="form-input"
                    value={siteConfig.workflowsSubtitle}
                    onChange={(e) =>
                      setSiteConfig({ ...siteConfig, workflowsSubtitle: e.target.value })
                    }
                  />
                </div>
                <div className="form-field">
                  <label className="form-label">Selected Work title</label>
                  <input
                    className="form-input"
                    value={siteConfig.workTitle}
                    onChange={(e) => setSiteConfig({ ...siteConfig, workTitle: e.target.value })}
                  />
                </div>
                <div className="form-field">
                  <label className="form-label">Testimonials title</label>
                  <input
                    className="form-input"
                    value={siteConfig.testimonialsTitle}
                    onChange={(e) =>
                      setSiteConfig({ ...siteConfig, testimonialsTitle: e.target.value })
                    }
                  />
                </div>
                <div className="form-field full">
                  <label className="form-label">Selected Work subtitle</label>
                  <input
                    className="form-input"
                    value={siteConfig.workSubtitle}
                    onChange={(e) => setSiteConfig({ ...siteConfig, workSubtitle: e.target.value })}
                  />
                </div>
                <div className="form-field full">
                  <label className="form-label">Testimonials subtitle</label>
                  <input
                    className="form-input"
                    value={siteConfig.testimonialsSubtitle}
                    onChange={(e) =>
                      setSiteConfig({ ...siteConfig, testimonialsSubtitle: e.target.value })
                    }
                  />
                </div>
                <div className="form-field">
                  <label className="form-label">Process title</label>
                  <input
                    className="form-input"
                    value={siteConfig.processTitle}
                    onChange={(e) => setSiteConfig({ ...siteConfig, processTitle: e.target.value })}
                  />
                </div>
                <div className="form-field">
                  <label className="form-label">FAQ title</label>
                  <input
                    className="form-input"
                    value={siteConfig.faqTitle}
                    onChange={(e) => setSiteConfig({ ...siteConfig, faqTitle: e.target.value })}
                  />
                </div>
                <div className="form-field">
                  <label className="form-label">Bottom CTA headline</label>
                  <input
                    className="form-input"
                    value={siteConfig.ctaHeadline}
                    onChange={(e) => setSiteConfig({ ...siteConfig, ctaHeadline: e.target.value })}
                  />
                </div>
                <div className="form-field">
                  <label className="form-label">Bottom CTA subtitle</label>
                  <input
                    className="form-input"
                    value={siteConfig.ctaSubtitle}
                    onChange={(e) => setSiteConfig({ ...siteConfig, ctaSubtitle: e.target.value })}
                  />
                </div>
              </div>
            </div>

            {/* Process Steps Visual Editor */}
            <div className="admin-card">
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  marginBottom: 16,
                }}
              >
                <h2 style={{ fontSize: "1.15rem" }}>Process Steps</h2>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={addProcessStep}
                >
                  <Plus size={14} /> Add step
                </button>
              </div>
              {(siteConfig.processSteps || []).map((step, idx) => (
                <div
                  key={idx}
                  className="admin-list-editor-row"
                  style={{ gridTemplateColumns: "68px 220px 1fr 40px" }}
                >
                  <input
                    className="form-input"
                    value={step.num}
                    onChange={(e) => {
                      const next = [...(siteConfig.processSteps || [])];
                      next[idx] = { ...next[idx], num: e.target.value };
                      setSiteConfig({ ...siteConfig, processSteps: next });
                    }}
                  />
                  <input
                    className="form-input"
                    placeholder="Step title"
                    value={step.title}
                    onChange={(e) => {
                      const next = [...(siteConfig.processSteps || [])];
                      next[idx] = { ...next[idx], title: e.target.value };
                      setSiteConfig({ ...siteConfig, processSteps: next });
                    }}
                  />
                  <input
                    className="form-input"
                    placeholder="Step description"
                    value={step.desc}
                    onChange={(e) => {
                      const next = [...(siteConfig.processSteps || [])];
                      next[idx] = { ...next[idx], desc: e.target.value };
                      setSiteConfig({ ...siteConfig, processSteps: next });
                    }}
                  />
                  <button
                    type="button"
                    className="btn btn-danger btn-sm"
                    aria-label="Remove step"
                    onClick={() =>
                      setSiteConfig({
                        ...siteConfig,
                        processSteps: (siteConfig.processSteps || []).filter((_, i) => i !== idx),
                      })
                    }
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              ))}
            </div>

            {/* Default SEO */}
            <div className="admin-card">
              <h2 style={{ fontSize: "1.15rem", marginBottom: 16 }}>Default SEO Metadata</h2>
              <div className="form-grid">
                <div className="form-field full">
                  <label className="form-label">Meta title</label>
                  <input
                    className="form-input"
                    maxLength={120}
                    required
                    value={siteConfig.seoTitle}
                    onChange={(e) => setSiteConfig({ ...siteConfig, seoTitle: e.target.value })}
                  />
                </div>
                <div className="form-field full">
                  <label className="form-label">Meta description</label>
                  <textarea
                    className="form-textarea"
                    maxLength={280}
                    required
                    value={siteConfig.seoDescription}
                    onChange={(e) =>
                      setSiteConfig({ ...siteConfig, seoDescription: e.target.value })
                    }
                  />
                </div>
              </div>
            </div>
          </form>
        ) : null}

        {/* SOCIAL LINKS WITH PROPER ICON PICKER */}
        {tab === "socials" ? (
          <div>
            <div className="admin-header">
              <div>
                <h1 style={{ fontSize: "2rem" }}>Social Links</h1>
                <p style={{ color: "var(--ink-secondary)", marginTop: 4 }}>
                  Add or remove social profiles with proper brand icons shown across Hero,
                  About, Contact, and Footer.
                </p>
              </div>
              <div style={{ display: "flex", gap: 10 }}>
                <button type="button" className="btn btn-secondary" onClick={addSocial}>
                  <Plus size={16} /> Add social
                </button>
                <button
                  type="button"
                  className="btn btn-accent"
                  disabled={busy}
                  onClick={() => saveSiteSettings()}
                >
                  {busy ? "Saving..." : "Save socials"}
                </button>
              </div>
            </div>

            <div className="admin-card">
              {(siteConfig.socials || []).length === 0 ? (
                <p style={{ color: "var(--ink-muted)", textAlign: "center", padding: 24 }}>
                  No social links added yet. Click &ldquo;Add social&rdquo; to start.
                </p>
              ) : (
                (siteConfig.socials || []).map((soc, idx) => (
                  <div
                    key={soc.id || idx}
                    className="admin-list-editor-row"
                    style={{ gridTemplateColumns: "42px 170px 150px 1fr 40px" }}
                  >
                    <div
                      className="social-icon-only"
                      style={{ width: 40, height: 40, pointerEvents: "none" }}
                    >
                      <SocialIcon iconKey={soc.iconKey} size={18} />
                    </div>
                    <select
                      className="form-select"
                      value={soc.iconKey}
                      onChange={(e) => {
                        const key = e.target.value as SocialIconKey;
                        const opt = SOCIAL_PLATFORM_OPTIONS.find((o) => o.key === key);
                        const next = [...(siteConfig.socials || [])];
                        next[idx] = {
                          ...next[idx],
                          iconKey: key,
                          platform: opt?.label || key,
                          label: next[idx].label || opt?.label || key,
                        };
                        setSiteConfig({ ...siteConfig, socials: next });
                      }}
                    >
                      {SOCIAL_PLATFORM_OPTIONS.map((opt) => (
                        <option key={opt.key} value={opt.key}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                    <input
                      className="form-input"
                      placeholder="Display label"
                      value={soc.label}
                      onChange={(e) => {
                        const next = [...(siteConfig.socials || [])];
                        next[idx] = { ...next[idx], label: e.target.value };
                        setSiteConfig({ ...siteConfig, socials: next });
                      }}
                    />
                    <input
                      className="form-input"
                      placeholder="https://... or mailto:..."
                      value={soc.url}
                      onChange={(e) => {
                        const next = [...(siteConfig.socials || [])];
                        next[idx] = { ...next[idx], url: e.target.value };
                        setSiteConfig({ ...siteConfig, socials: next });
                      }}
                    />
                    <button
                      type="button"
                      className="btn btn-danger btn-sm"
                      aria-label="Remove social"
                      onClick={() =>
                        setSiteConfig({
                          ...siteConfig,
                          socials: (siteConfig.socials || []).filter((_, i) => i !== idx),
                        })
                      }
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                ))
              )}

              {(siteConfig.socials || []).length > 0 ? (
                <div style={{ marginTop: 24, paddingTop: 18, borderTop: "1px solid var(--border)" }}>
                  <div className="mono-meta" style={{ marginBottom: 10 }}>
                    Live Preview
                  </div>
                  <div className="social-strip">
                    {(siteConfig.socials || []).map((soc) => (
                      <span key={soc.id} className="social-link-btn">
                        <SocialIcon iconKey={soc.iconKey} size={15} />
                        <span>{soc.label || soc.platform}</span>
                      </span>
                    ))}
                  </div>
                </div>
              ) : null}
            </div>
          </div>
        ) : null}

        {/* PROJECTS */}
        {tab === "projects" ? (
          <div>
            <div className="admin-header">
              <div>
                <h1 style={{ fontSize: "2rem" }}>Projects & Case Studies</h1>
                <p style={{ color: "var(--ink-secondary)", marginTop: 4 }}>
                  Add, edit, feature, publish, or reorder projects showcased on your site.
                </p>
              </div>
              <button
                id="new-project-btn"
                type="button"
                className="btn btn-accent"
                onClick={() => startEditProject()}
              >
                <Plus size={16} /> New project
              </button>
            </div>

            {editingProject ? (
              <form className="admin-card" onSubmit={saveProject}>
                <h2 style={{ fontSize: "1.2rem", marginBottom: 16 }}>
                  {editingProject.id ? "Edit project" : "Create project"}
                </h2>
                <div className="form-grid">
                  <div className="form-field">
                    <label className="form-label">Title *</label>
                    <input
                      className="form-input"
                      required
                      value={editingProject.title}
                      onChange={(e) =>
                        setEditingProject({ ...editingProject, title: e.target.value })
                      }
                    />
                  </div>
                  <div className="form-field">
                    <label className="form-label">URL slug</label>
                    <input
                      className="form-input"
                      placeholder="auto-generated-from-title"
                      value={editingProject.slug}
                      onChange={(e) =>
                        setEditingProject({ ...editingProject, slug: e.target.value })
                      }
                    />
                  </div>
                  <div className="form-field">
                    <label className="form-label">Category</label>
                    <select
                      className="form-select"
                      value={editingProject.category}
                      onChange={(e) =>
                        setEditingProject({
                          ...editingProject,
                          category: e.target.value as ProjectCategory,
                        })
                      }
                    >
                      {PROJECT_CATEGORIES.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="form-field">
                    <label className="form-label">Client & Year</label>
                    <div style={{ display: "flex", gap: 8 }}>
                      <input
                        className="form-input"
                        placeholder="Client name"
                        value={editingProject.clientName}
                        onChange={(e) =>
                          setEditingProject({
                            ...editingProject,
                            clientName: e.target.value,
                          })
                        }
                      />
                      <input
                        className="form-input"
                        style={{ maxWidth: 96 }}
                        placeholder="2026"
                        value={editingProject.year}
                        onChange={(e) =>
                          setEditingProject({ ...editingProject, year: e.target.value })
                        }
                      />
                    </div>
                  </div>
                  <div className="form-field full">
                    <label className="form-label">Short summary *</label>
                    <textarea
                      className="form-textarea"
                      required
                      value={editingProject.summary}
                      onChange={(e) =>
                        setEditingProject({ ...editingProject, summary: e.target.value })
                      }
                    />
                  </div>
                  <div className="form-field full">
                    <label className="form-label">Challenge</label>
                    <textarea
                      className="form-textarea"
                      value={editingProject.challenge}
                      onChange={(e) =>
                        setEditingProject({ ...editingProject, challenge: e.target.value })
                      }
                    />
                  </div>
                  <div className="form-field full">
                    <label className="form-label">Solution</label>
                    <textarea
                      className="form-textarea"
                      value={editingProject.solution}
                      onChange={(e) =>
                        setEditingProject({ ...editingProject, solution: e.target.value })
                      }
                    />
                  </div>
                  <div className="form-field full">
                    <label className="form-label">Impact</label>
                    <textarea
                      className="form-textarea"
                      value={editingProject.impact}
                      onChange={(e) =>
                        setEditingProject({ ...editingProject, impact: e.target.value })
                      }
                    />
                  </div>
                  <div className="form-field">
                    <label className="form-label">Tech stack (comma-separated)</label>
                    <input
                      className="form-input"
                      value={projectTechInput}
                      onChange={(e) => setProjectTechInput(e.target.value)}
                    />
                  </div>
                  <div className="form-field">
                    <label className="form-label">Cover image URL</label>
                    <input
                      className="form-input"
                      value={editingProject.coverImageUrl}
                      onChange={(e) =>
                        setEditingProject({
                          ...editingProject,
                          coverImageUrl: e.target.value,
                        })
                      }
                    />
                  </div>
                  <div className="form-field full">
                    <label className="form-label">Key metrics (one per line)</label>
                    <textarea
                      className="form-textarea"
                      style={{ minHeight: 80 }}
                      value={projectMetricsInput}
                      onChange={(e) => setProjectMetricsInput(e.target.value)}
                    />
                  </div>
                  <div className="form-field">
                    <label className="form-label">Live URL</label>
                    <input
                      className="form-input"
                      value={editingProject.liveUrl}
                      onChange={(e) =>
                        setEditingProject({ ...editingProject, liveUrl: e.target.value })
                      }
                    />
                  </div>
                  <div className="form-field">
                    <label className="form-label">GitHub / Repo URL</label>
                    <input
                      className="form-input"
                      value={editingProject.repoUrl}
                      onChange={(e) =>
                        setEditingProject({ ...editingProject, repoUrl: e.target.value })
                      }
                    />
                  </div>
                  <div className="form-field">
                    <label className="form-label">Sort order</label>
                    <input
                      type="number"
                      className="form-input"
                      value={editingProject.sortOrder}
                      onChange={(e) =>
                        setEditingProject({
                          ...editingProject,
                          sortOrder: Number(e.target.value),
                        })
                      }
                    />
                  </div>
                  <div
                    className="form-field"
                    style={{ flexDirection: "row", alignItems: "center", gap: 20 }}
                  >
                    <label style={{ display: "flex", alignItems: "center", gap: 8 }}>
                      <input
                        type="checkbox"
                        checked={editingProject.published}
                        onChange={(e) =>
                          setEditingProject({
                            ...editingProject,
                            published: e.target.checked,
                          })
                        }
                      />
                      Published
                    </label>
                    <label style={{ display: "flex", alignItems: "center", gap: 8 }}>
                      <input
                        type="checkbox"
                        checked={editingProject.featured}
                        onChange={(e) =>
                          setEditingProject({
                            ...editingProject,
                            featured: e.target.checked,
                          })
                        }
                      />
                      Featured
                    </label>
                  </div>
                  <div className="form-field">
                    <label className="form-label">SEO title</label>
                    <input
                      className="form-input"
                      value={editingProject.seoTitle}
                      onChange={(e) =>
                        setEditingProject({ ...editingProject, seoTitle: e.target.value })
                      }
                    />
                  </div>
                  <div className="form-field">
                    <label className="form-label">SEO description</label>
                    <input
                      className="form-input"
                      value={editingProject.seoDescription}
                      onChange={(e) =>
                        setEditingProject({
                          ...editingProject,
                          seoDescription: e.target.value,
                        })
                      }
                    />
                  </div>
                </div>
                <div style={{ display: "flex", gap: 10, marginTop: 20 }}>
                  <button type="submit" className="btn btn-accent" disabled={busy}>
                    Save project
                  </button>
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={() => setEditingProject(null)}
                  >
                    Cancel
                  </button>
                </div>
              </form>
            ) : null}

            <div className="admin-card" style={{ overflowX: "auto" }}>
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Project</th>
                    <th>Category</th>
                    <th>Status</th>
                    <th>Order</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {projects.map((p) => (
                    <tr key={p.id}>
                      <td>
                        <strong>{p.title}</strong>
                        <div className="mono-meta">/projects/{p.slug}</div>
                      </td>
                      <td>{p.category}</td>
                      <td>
                        <span
                          className={`status-badge ${p.published ? "badge-published" : "badge-draft"}`}
                        >
                          {p.published ? "Published" : "Draft"}
                        </span>
                      </td>
                      <td className="mono-meta">{p.sortOrder}</td>
                      <td>
                        <div style={{ display: "flex", gap: 8 }}>
                          <button
                            type="button"
                            className="btn btn-secondary btn-sm"
                            onClick={() => startEditProject(p)}
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            className="btn btn-danger btn-sm"
                            onClick={() => removeDoc("projects", p.id, p.title)}
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ) : null}

        {/* SERVICES */}
        {tab === "services" ? (
          <div>
            <div className="admin-header">
              <div>
                <h1 style={{ fontSize: "2rem" }}>Services</h1>
                <p style={{ color: "var(--ink-secondary)", marginTop: 4 }}>
                  Customize your offerings, starting prices, timelines, and deliverables.
                </p>
              </div>
              <button
                type="button"
                className="btn btn-accent"
                onClick={() => startEditService()}
              >
                <Plus size={16} /> New service
              </button>
            </div>

            {editingService ? (
              <form className="admin-card" onSubmit={saveService}>
                <div className="form-grid">
                  <div className="form-field">
                    <label className="form-label">Service title *</label>
                    <input
                      className="form-input"
                      required
                      value={editingService.title}
                      onChange={(e) =>
                        setEditingService({ ...editingService, title: e.target.value })
                      }
                    />
                  </div>
                  <div className="form-field">
                    <label className="form-label">Starting price</label>
                    <input
                      className="form-input"
                      value={editingService.startingPrice}
                      onChange={(e) =>
                        setEditingService({
                          ...editingService,
                          startingPrice: e.target.value,
                        })
                      }
                    />
                  </div>
                  <div className="form-field">
                    <label className="form-label">Timeline</label>
                    <input
                      className="form-input"
                      value={editingService.timeline}
                      onChange={(e) =>
                        setEditingService({ ...editingService, timeline: e.target.value })
                      }
                    />
                  </div>
                  <div className="form-field">
                    <label className="form-label">Sort order</label>
                    <input
                      type="number"
                      className="form-input"
                      value={editingService.sortOrder}
                      onChange={(e) =>
                        setEditingService({
                          ...editingService,
                          sortOrder: Number(e.target.value),
                        })
                      }
                    />
                  </div>
                  <div className="form-field full">
                    <label className="form-label">Summary *</label>
                    <textarea
                      className="form-textarea"
                      required
                      value={editingService.summary}
                      onChange={(e) =>
                        setEditingService({ ...editingService, summary: e.target.value })
                      }
                    />
                  </div>
                  <div className="form-field full">
                    <label className="form-label">Deliverables (one per line)</label>
                    <textarea
                      className="form-textarea"
                      value={serviceDeliverablesInput}
                      onChange={(e) => setServiceDeliverablesInput(e.target.value)}
                    />
                  </div>
                  <div className="form-field">
                    <label style={{ display: "flex", alignItems: "center", gap: 8 }}>
                      <input
                        type="checkbox"
                        checked={editingService.published}
                        onChange={(e) =>
                          setEditingService({
                            ...editingService,
                            published: e.target.checked,
                          })
                        }
                      />
                      Published
                    </label>
                  </div>
                </div>
                <div style={{ display: "flex", gap: 10, marginTop: 18 }}>
                  <button type="submit" className="btn btn-accent" disabled={busy}>
                    Save service
                  </button>
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={() => setEditingService(null)}
                  >
                    Cancel
                  </button>
                </div>
              </form>
            ) : null}

            <div className="admin-card" style={{ overflowX: "auto" }}>
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Service</th>
                    <th>Starting Price</th>
                    <th>Timeline</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {services.map((s) => (
                    <tr key={s.id}>
                      <td>
                        <strong>{s.title}</strong>
                      </td>
                      <td className="mono-meta">{s.startingPrice}</td>
                      <td>{s.timeline}</td>
                      <td>
                        <span
                          className={`status-badge ${s.published ? "badge-published" : "badge-draft"}`}
                        >
                          {s.published ? "Published" : "Draft"}
                        </span>
                      </td>
                      <td>
                        <div style={{ display: "flex", gap: 8 }}>
                          <button
                            type="button"
                            className="btn btn-secondary btn-sm"
                            onClick={() => startEditService(s)}
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            className="btn btn-danger btn-sm"
                            onClick={() => removeDoc("services", s.id, s.title)}
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ) : null}

        {/* TESTIMONIALS (with Public Moderation Queue!) */}
        {tab === "testimonials" ? (
          <div>
            <div className="admin-header">
              <div>
                <h1 style={{ fontSize: "2rem" }}>Testimonials</h1>
                <p style={{ color: "var(--ink-secondary)", marginTop: 4 }}>
                  Manage client reviews and approve public submissions before they go live.
                </p>
              </div>
              <button
                type="button"
                className="btn btn-accent"
                onClick={() =>
                  setEditingTestimonial({
                    ...EMPTY_TESTIMONIAL,
                    sortOrder: testimonials.length + 1,
                  })
                }
              >
                <Plus size={16} /> Add testimonial
              </button>
            </div>

            <div className="filter-bar" style={{ marginBottom: 20 }}>
              {(
                [
                  { id: "all", label: `All (${testimonials.length})` },
                  { id: "pending", label: `Pending Review (${pendingTestimonialsCount})` },
                  {
                    id: "published",
                    label: `Published (${testimonials.length - pendingTestimonialsCount})`,
                  },
                ] as const
              ).map((f) => (
                <button
                  key={f.id}
                  type="button"
                  className={`filter-pill${testimonialFilter === f.id ? " active" : ""}`}
                  style={
                    testimonialFilter === f.id
                      ? { background: "var(--ink)", color: "var(--bg)" }
                      : undefined
                  }
                  onClick={() => setTestimonialFilter(f.id)}
                >
                  {f.label}
                </button>
              ))}
            </div>

            {editingTestimonial ? (
              <form className="admin-card" onSubmit={saveTestimonial}>
                <div className="form-grid">
                  <div className="form-field">
                    <label className="form-label">Client name *</label>
                    <input
                      className="form-input"
                      required
                      value={editingTestimonial.authorName}
                      onChange={(e) =>
                        setEditingTestimonial({
                          ...editingTestimonial,
                          authorName: e.target.value,
                        })
                      }
                    />
                  </div>
                  <div className="form-field">
                    <label className="form-label">Role</label>
                    <input
                      className="form-input"
                      value={editingTestimonial.authorRole}
                      onChange={(e) =>
                        setEditingTestimonial({
                          ...editingTestimonial,
                          authorRole: e.target.value,
                        })
                      }
                    />
                  </div>
                  <div className="form-field">
                    <label className="form-label">Company *</label>
                    <input
                      className="form-input"
                      required
                      value={editingTestimonial.company}
                      onChange={(e) =>
                        setEditingTestimonial({
                          ...editingTestimonial,
                          company: e.target.value,
                        })
                      }
                    />
                  </div>
                  <div className="form-field">
                    <label className="form-label">Project title</label>
                    <input
                      className="form-input"
                      value={editingTestimonial.projectTitle}
                      onChange={(e) =>
                        setEditingTestimonial({
                          ...editingTestimonial,
                          projectTitle: e.target.value,
                        })
                      }
                    />
                  </div>
                  <div className="form-field">
                    <label className="form-label">Rating</label>
                    <div style={{ display: "flex", gap: 6 }}>
                      {[1, 2, 3, 4, 5].map((r) => (
                        <button
                          key={r}
                          type="button"
                          className={`star-btn${(editingTestimonial.rating || 5) >= r ? " active" : ""}`}
                          onClick={() =>
                            setEditingTestimonial({ ...editingTestimonial, rating: r })
                          }
                        >
                          <Star
                            size={16}
                            fill={(editingTestimonial.rating || 5) >= r ? "currentColor" : "none"}
                          />
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="form-field">
                    <label className="form-label">Sort order</label>
                    <input
                      type="number"
                      className="form-input"
                      value={editingTestimonial.sortOrder}
                      onChange={(e) =>
                        setEditingTestimonial({
                          ...editingTestimonial,
                          sortOrder: Number(e.target.value),
                        })
                      }
                    />
                  </div>
                  <div className="form-field full">
                    <label className="form-label">Quote *</label>
                    <textarea
                      className="form-textarea"
                      required
                      value={editingTestimonial.quote}
                      onChange={(e) =>
                        setEditingTestimonial({
                          ...editingTestimonial,
                          quote: e.target.value,
                        })
                      }
                    />
                  </div>
                  <div className="form-field">
                    <label style={{ display: "flex", alignItems: "center", gap: 8 }}>
                      <input
                        type="checkbox"
                        checked={editingTestimonial.published}
                        onChange={(e) =>
                          setEditingTestimonial({
                            ...editingTestimonial,
                            published: e.target.checked,
                          })
                        }
                      />
                      Approved / Published
                    </label>
                  </div>
                </div>
                <div style={{ display: "flex", gap: 10, marginTop: 18 }}>
                  <button type="submit" className="btn btn-accent" disabled={busy}>
                    Save testimonial
                  </button>
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={() => setEditingTestimonial(null)}
                  >
                    Cancel
                  </button>
                </div>
              </form>
            ) : null}

            <div className="admin-card" style={{ overflowX: "auto" }}>
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Author</th>
                    <th>Quote & Rating</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {visibleTestimonials.map((t) => (
                    <tr key={t.id}>
                      <td>
                        <strong>{t.authorName}</strong>
                        <div className="mono-meta">
                          {t.authorRole}
                          {t.authorRole ? ", " : ""}
                          {t.company}
                        </div>
                        {t.source === "public" ? (
                          <span className="status-badge badge-new" style={{ marginTop: 6 }}>
                            Public submission
                          </span>
                        ) : null}
                      </td>
                      <td style={{ maxWidth: 420 }}>
                        <div className="rating-row" style={{ marginBottom: 6 }}>
                          {Array.from({ length: t.rating || 5 }).map((_, i) => (
                            <Star key={i} size={12} fill="currentColor" />
                          ))}
                        </div>
                        <div>{t.quote}</div>
                      </td>
                      <td>
                        <span
                          className={`status-badge ${t.published ? "badge-published" : "badge-warn"}`}
                        >
                          {t.published ? "Published" : "Pending"}
                        </span>
                      </td>
                      <td>
                        <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                          <button
                            type="button"
                            className={`btn btn-sm ${t.published ? "btn-secondary" : "btn-accent"}`}
                            onClick={() => toggleTestimonialPublish(t)}
                          >
                            <CheckCircle2 size={14} />
                            {t.published ? "Hide" : "Approve"}
                          </button>
                          <button
                            type="button"
                            className="btn btn-secondary btn-sm"
                            onClick={() => setEditingTestimonial({ ...t })}
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            className="btn btn-danger btn-sm"
                            onClick={() => removeDoc("testimonials", t.id, t.authorName)}
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                  {visibleTestimonials.length === 0 ? (
                    <tr>
                      <td colSpan={4} style={{ textAlign: "center", color: "var(--ink-muted)" }}>
                        No testimonials match this filter.
                      </td>
                    </tr>
                  ) : null}
                </tbody>
              </table>
            </div>
          </div>
        ) : null}

        {/* FAQS */}
        {tab === "faqs" ? (
          <div>
            <div className="admin-header">
              <div>
                <h1 style={{ fontSize: "2rem" }}>FAQs</h1>
                <p style={{ color: "var(--ink-secondary)", marginTop: 4 }}>
                  Answer common client questions upfront.
                </p>
              </div>
              <button
                type="button"
                className="btn btn-accent"
                onClick={() => setEditingFaq({ ...EMPTY_FAQ, sortOrder: faqs.length + 1 })}
              >
                <Plus size={16} /> New FAQ
              </button>
            </div>

            {editingFaq ? (
              <form className="admin-card" onSubmit={saveFaq}>
                <div className="form-grid">
                  <div className="form-field full">
                    <label className="form-label">Question *</label>
                    <input
                      className="form-input"
                      required
                      value={editingFaq.question}
                      onChange={(e) =>
                        setEditingFaq({ ...editingFaq, question: e.target.value })
                      }
                    />
                  </div>
                  <div className="form-field full">
                    <label className="form-label">Answer *</label>
                    <textarea
                      className="form-textarea"
                      required
                      value={editingFaq.answer}
                      onChange={(e) =>
                        setEditingFaq({ ...editingFaq, answer: e.target.value })
                      }
                    />
                  </div>
                  <div className="form-field">
                    <label className="form-label">Sort order</label>
                    <input
                      type="number"
                      className="form-input"
                      value={editingFaq.sortOrder}
                      onChange={(e) =>
                        setEditingFaq({ ...editingFaq, sortOrder: Number(e.target.value) })
                      }
                    />
                  </div>
                  <div className="form-field" style={{ justifyContent: "center" }}>
                    <label style={{ display: "flex", alignItems: "center", gap: 8 }}>
                      <input
                        type="checkbox"
                        checked={editingFaq.published}
                        onChange={(e) =>
                          setEditingFaq({ ...editingFaq, published: e.target.checked })
                        }
                      />
                      Published
                    </label>
                  </div>
                </div>
                <div style={{ display: "flex", gap: 10, marginTop: 18 }}>
                  <button type="submit" className="btn btn-accent" disabled={busy}>
                    Save FAQ
                  </button>
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={() => setEditingFaq(null)}
                  >
                    Cancel
                  </button>
                </div>
              </form>
            ) : null}

            <div className="admin-card" style={{ overflowX: "auto" }}>
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Question</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {faqs.map((f) => (
                    <tr key={f.id}>
                      <td>
                        <strong>{f.question}</strong>
                        <div style={{ color: "var(--ink-muted)", marginTop: 4 }}>{f.answer}</div>
                      </td>
                      <td>
                        <span
                          className={`status-badge ${f.published ? "badge-published" : "badge-draft"}`}
                        >
                          {f.published ? "Published" : "Draft"}
                        </span>
                      </td>
                      <td>
                        <div style={{ display: "flex", gap: 8 }}>
                          <button
                            type="button"
                            className="btn btn-secondary btn-sm"
                            onClick={() => setEditingFaq({ ...f })}
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            className="btn btn-danger btn-sm"
                            onClick={() => removeDoc("faqs", f.id, f.question)}
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ) : null}

        {/* INQUIRIES */}
        {tab === "inquiries" ? (
          <div>
            <div className="admin-header">
              <div>
                <h1 style={{ fontSize: "2rem" }}>Client Inquiries</h1>
                <p style={{ color: "var(--ink-secondary)", marginTop: 4 }}>
                  Leads submitted from your contact page.
                </p>
              </div>
            </div>

            {inquiries.length === 0 ? (
              <div className="admin-card" style={{ textAlign: "center", padding: 48 }}>
                <p style={{ color: "var(--ink-secondary)" }}>
                  No inquiries yet. Share your contact page to start receiving project briefs.
                </p>
              </div>
            ) : (
              inquiries.map((inq) => (
                <div key={inq.id} className="admin-card">
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "flex-start",
                      gap: 16,
                      flexWrap: "wrap",
                      marginBottom: 14,
                    }}
                  >
                    <div>
                      <h3 style={{ fontSize: "1.15rem" }}>
                        {inq.name}
                        {inq.company ? (
                          <span style={{ color: "var(--ink-muted)", fontWeight: 400 }}>
                            {" "}
                            · {inq.company}
                          </span>
                        ) : null}
                      </h3>
                      <div className="mono-meta" style={{ marginTop: 4 }}>
                        <a href={`mailto:${inq.email}`} style={{ color: "var(--accent)" }}>
                          {inq.email}
                        </a>{" "}
                        · {inq.serviceInterest} · {inq.budgetRange} · {inq.timeline}
                      </div>
                    </div>
                    <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                      <select
                        className="form-select"
                        style={{ width: "auto", padding: "6px 12px", fontSize: "0.85rem" }}
                        value={inq.status}
                        onChange={(e) =>
                          updateInquiry(inq.id, { status: e.target.value as InquiryStatus })
                        }
                      >
                        <option value="new">New</option>
                        <option value="in_review">In review</option>
                        <option value="replied">Replied</option>
                        <option value="archived">Archived</option>
                      </select>
                      <button
                        type="button"
                        className="btn btn-danger btn-sm"
                        onClick={() => removeDoc("inquiries", inq.id, inq.name)}
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                  <p style={{ color: "var(--ink-secondary)", whiteSpace: "pre-line" }}>
                    {inq.message}
                  </p>
                  <div className="mono-meta" style={{ marginTop: 12 }}>
                    Received {new Date(inq.createdAt).toLocaleString()}
                  </div>
                </div>
              ))
            )}
          </div>
        ) : null}
      </div>
    </div>
  );
}
