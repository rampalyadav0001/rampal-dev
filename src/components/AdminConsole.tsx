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
  Database,
  ExternalLink,
  HelpCircle,
  Inbox,
  LayoutDashboard,
  LogOut,
  MessageSquareQuote,
  Plus,
  Settings,
  ShieldCheck,
  Trash2,
} from "lucide-react";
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
} from "@/lib/default-content";
import type {
  FaqItem,
  InquiryItem,
  InquiryStatus,
  ProjectCategory,
  ProjectItem,
  ServiceItem,
  SiteConfig,
  TestimonialItem,
} from "@/types/content";

type AdminTab =
  | "overview"
  | "settings"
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

function splitCsv(raw: string): string[] {
  return raw
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
}

function splitLines(raw: string): string[] {
  return raw
    .split("\n")
    .map((s) => s.trim())
    .filter(Boolean);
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
  const [toast, setToast] = useState<{ kind: "success" | "error"; text: string } | null>(
    null
  );
  const [busy, setBusy] = useState(false);

  // Live Firestore state
  const [siteConfig, setSiteConfig] = useState<SiteConfig>(DEFAULT_SITE_CONFIG);
  const [statsText, setStatsText] = useState(
    DEFAULT_SITE_CONFIG.stats.map((s) => `${s.value} | ${s.label}`).join("\n")
  );
  const [projects, setProjects] = useState<ProjectItem[]>([]);
  const [services, setServices] = useState<ServiceItem[]>([]);
  const [testimonials, setTestimonials] = useState<TestimonialItem[]>([]);
  const [faqs, setFaqs] = useState<FaqItem[]>([]);
  const [inquiries, setInquiries] = useState<InquiryItem[]>([]);

  // Editors
  const [editingProject, setEditingProject] = useState<ProjectItem | null>(null);
  const [projectTechInput, setProjectTechInput] = useState("");
  const [projectMetricsInput, setProjectMetricsInput] = useState("");

  const [editingService, setEditingService] = useState<ServiceItem | null>(null);
  const [serviceDeliverablesInput, setServiceDeliverablesInput] = useState("");

  const [editingTestimonial, setEditingTestimonial] = useState<TestimonialItem | null>(
    null
  );
  const [editingFaq, setEditingFaq] = useState<FaqItem | null>(null);

  const isOwner = Boolean(
    user && user.emailVerified && user.email === OWNER_ADMIN_EMAIL
  );

  function notify(kind: "success" | "error", text: string) {
    setToast({ kind, text });
    window.setTimeout(() => {
      setToast((prev) => (prev?.text === text ? null : prev));
    }, 4500);
  }

  // Normalize 127.0.0.1 -> localhost and track auth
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

  // Attach Firestore listeners strictly after owner auth resolves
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
            const merged = {
              ...DEFAULT_SITE_CONFIG,
              ...(snap.data() as Partial<SiteConfig>),
            };
            setSiteConfig(merged);
            setStatsText(
              (merged.stats || []).map((s) => `${s.value} | ${s.label}`).join("\n")
            );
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
            .sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0));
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
          ? "Default showcase content loaded into your database."
          : "Content is already initialized."
      );
    } catch (err) {
      notify("error", err instanceof Error ? err.message : "Could not initialize content.");
    } finally {
      setBusy(false);
    }
  }

  async function saveSiteSettings(e: React.FormEvent) {
    e.preventDefault();
    if (!user) return;
    setBusy(true);
    try {
      const parsedStats = splitLines(statsText)
        .map((line) => {
          const [value, label] = line.split("|").map((p) => p.trim());
          return value && label ? { value: value.slice(0, 40), label: label.slice(0, 80) } : null;
        })
        .filter((x): x is { value: string; label: string } => Boolean(x))
        .slice(0, 10);

      const payload: SiteConfig = {
        ...siteConfig,
        stats: parsedStats,
        updatedAt: new Date().toISOString(),
        updatedBy: user.uid,
      };
      await setDoc(doc(db, "siteConfig", "main"), payload);
      notify("success", "Company details and SEO settings saved.");
    } catch (err) {
      try {
        handleFirestoreError(err, OperationType.WRITE, "siteConfig/main");
      } catch {
        notify("error", "Permission error while saving site settings.");
      }
    } finally {
      setBusy(false);
    }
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
      const payload: Omit<ProjectItem, "id"> = {
        title: editingProject.title.trim(),
        slug,
        category: editingProject.category as ProjectCategory,
        clientName: editingProject.clientName.trim(),
        year: editingProject.year.trim() || "2026",
        summary: editingProject.summary.trim(),
        challenge: editingProject.challenge.trim(),
        solution: editingProject.solution.trim(),
        impact: editingProject.impact.trim(),
        metrics: splitLines(projectMetricsInput).slice(0, 12),
        techStack: splitCsv(projectTechInput).slice(0, 20),
        coverImageUrl:
          editingProject.coverImageUrl.trim() || "/images/project-fintech-web.jpg",
        liveUrl: editingProject.liveUrl.trim(),
        repoUrl: editingProject.repoUrl.trim(),
        featured: Boolean(editingProject.featured),
        published: Boolean(editingProject.published),
        sortOrder: Math.max(0, Math.min(10000, Math.round(Number(editingProject.sortOrder) || 1))),
        seoTitle: editingProject.seoTitle.trim(),
        seoDescription: editingProject.seoDescription.trim(),
        updatedAt: new Date().toISOString(),
        ownerId,
      };
      await setDoc(doc(db, "projects", id), payload);
      setEditingProject(null);
      notify("success", "Project saved and live on the website.");
    } catch (err) {
      try {
        handleFirestoreError(err, OperationType.WRITE, "projects");
      } catch {
        notify("error", "Could not save project. Check field values and permissions.");
      }
    } finally {
      setBusy(false);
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
        notify("error", "Please enter a valid service title or slug.");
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
        deliverables: splitLines(serviceDeliverablesInput).slice(0, 20),
        startingPrice: editingService.startingPrice.trim(),
        timeline: editingService.timeline.trim(),
        iconKey: editingService.iconKey || "globe",
        sortOrder: Math.max(0, Math.min(10000, Math.round(Number(editingService.sortOrder) || 1))),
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
        sortOrder: Math.max(0, Math.min(10000, Math.round(Number(editingTestimonial.sortOrder) || 1))),
        published: Boolean(editingTestimonial.published),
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
        sortOrder: Math.max(0, Math.min(10000, Math.round(Number(editingFaq.sortOrder) || 1))),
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
              width: 48,
              height: 48,
              borderRadius: 12,
              background: "var(--accent-soft)",
              color: "var(--accent)",
              display: "grid",
              placeItems: "center",
              margin: "0 auto 18px",
            }}
          >
            <ShieldCheck size={24} />
          </div>
          <h1 style={{ fontSize: "1.85rem", marginBottom: 10 }}>rampal.dev Admin</h1>
          <p style={{ color: "var(--ink-secondary)", marginBottom: 24, fontSize: "0.95rem" }}>
            Sign in with your authorized Google account to manage projects, services,
            company details, testimonials, FAQs, and client inquiries.
          </p>

          {authError ? (
            <div className="alert alert-error" role="alert" style={{ marginBottom: 18 }}>
              {authError}
            </div>
          ) : null}

          <button
            id="admin-google-signin-btn"
            type="button"
            className="btn btn-primary"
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
            Restricted to verified studio owner account
          </p>
        </div>
      </div>
    );
  }

  if (!isOwner) {
    return (
      <div className="container" style={{ padding: "40px 24px 80px" }}>
        <div className="admin-gate">
          <h1 style={{ fontSize: "1.65rem", marginBottom: 10 }}>Access Restricted</h1>
          <p style={{ color: "var(--ink-secondary)", marginBottom: 20 }}>
            Signed in as <strong>{user.email}</strong>, which is not authorized to modify
            this studio website.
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

  return (
    <div className="admin-shell">
      <aside className="admin-sidebar" aria-label="Admin navigation">
        <div style={{ padding: "4px 10px 14px", borderBottom: "1px solid var(--border)", marginBottom: 6 }}>
          <div className="mono-label">Studio CMS</div>
          <div style={{ fontSize: "0.82rem", color: "var(--ink-muted)", marginTop: 2 }}>
            {user.email}
          </div>
        </div>

        {(
          [
            { id: "overview", label: "Overview", icon: LayoutDashboard },
            { id: "settings", label: "Site Settings", icon: Settings },
            { id: "projects", label: "Projects", icon: Briefcase, count: projects.length },
            { id: "services", label: "Services", icon: Database, count: services.length },
            {
              id: "testimonials",
              label: "Testimonials",
              icon: MessageSquareQuote,
              count: testimonials.length,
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
              {"count" in item && typeof item.count === "number" ? (
                <span className="mono-meta">{item.count}</span>
              ) : null}
            </button>
          );
        })}

        <div style={{ marginTop: "auto", paddingTop: 14, borderTop: "1px solid var(--border)" }}>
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
                  Manage every section of {siteConfig.companyName} in real time.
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
                <div className="stat-value" style={{ marginTop: 6 }}>
                  {projects.filter((p) => p.published).length}
                </div>
              </div>
              <div className="admin-stat-card">
                <div className="mono-meta">Active Services</div>
                <div className="stat-value" style={{ marginTop: 6 }}>
                  {services.filter((s) => s.published).length}
                </div>
              </div>
              <div className="admin-stat-card">
                <div className="mono-meta">New Inquiries</div>
                <div className="stat-value" style={{ marginTop: 6, color: "var(--accent)" }}>
                  {newInquiryCount}
                </div>
              </div>
              <div className="admin-stat-card">
                <div className="mono-meta">Availability</div>
                <div style={{ fontWeight: 600, marginTop: 10 }}>
                  {siteConfig.availableForWork ? "Open for projects" : "Fully booked"}
                </div>
              </div>
            </div>

            <div className="admin-card">
              <h2 style={{ fontSize: "1.2rem", marginBottom: 12 }}>Quick actions</h2>
              <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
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
                  Edit hero & SEO
                </button>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => setTab("inquiries")}
                >
                  Review inquiries
                </button>
              </div>
            </div>
          </div>
        ) : null}

        {/* SITE SETTINGS */}
        {tab === "settings" ? (
          <form onSubmit={saveSiteSettings}>
            <div className="admin-header">
              <div>
                <h1 style={{ fontSize: "2rem" }}>Site Settings & SEO</h1>
                <p style={{ color: "var(--ink-secondary)", marginTop: 4 }}>
                  Update company branding, hero messaging, contact info, and default SEO tags.
                </p>
              </div>
              <button
                id="save-settings-btn"
                type="submit"
                className="btn btn-primary"
                disabled={busy}
              >
                {busy ? "Saving..." : "Save changes"}
              </button>
            </div>

            <div className="admin-card">
              <h2 style={{ fontSize: "1.15rem", marginBottom: 16 }}>Brand & Hero</h2>
              <div className="form-grid">
                <div className="form-field">
                  <label className="form-label" htmlFor="cfg-company">Company name</label>
                  <input
                    id="cfg-company"
                    className="form-input"
                    value={siteConfig.companyName}
                    onChange={(e) =>
                      setSiteConfig({ ...siteConfig, companyName: e.target.value })
                    }
                    required
                  />
                </div>
                <div className="form-field">
                  <label className="form-label" htmlFor="cfg-founder">Founder name</label>
                  <input
                    id="cfg-founder"
                    className="form-input"
                    value={siteConfig.founderName}
                    onChange={(e) =>
                      setSiteConfig({ ...siteConfig, founderName: e.target.value })
                    }
                  />
                </div>
                <div className="form-field full">
                  <label className="form-label" htmlFor="cfg-tagline">Tagline</label>
                  <input
                    id="cfg-tagline"
                    className="form-input"
                    value={siteConfig.tagline}
                    onChange={(e) => setSiteConfig({ ...siteConfig, tagline: e.target.value })}
                    required
                  />
                </div>
                <div className="form-field full">
                  <label className="form-label" htmlFor="cfg-hero-title">Hero headline</label>
                  <input
                    id="cfg-hero-title"
                    className="form-input"
                    value={siteConfig.heroHeadline}
                    onChange={(e) =>
                      setSiteConfig({ ...siteConfig, heroHeadline: e.target.value })
                    }
                    required
                  />
                </div>
                <div className="form-field full">
                  <label className="form-label" htmlFor="cfg-hero-sub">Hero subheadline</label>
                  <textarea
                    id="cfg-hero-sub"
                    className="form-textarea"
                    value={siteConfig.heroSubheadline}
                    onChange={(e) =>
                      setSiteConfig({ ...siteConfig, heroSubheadline: e.target.value })
                    }
                    required
                  />
                </div>
                <div className="form-field">
                  <label className="form-label" htmlFor="cfg-avail-text">
                    Availability status label
                  </label>
                  <input
                    id="cfg-avail-text"
                    className="form-input"
                    value={siteConfig.availabilityText}
                    onChange={(e) =>
                      setSiteConfig({ ...siteConfig, availabilityText: e.target.value })
                    }
                  />
                </div>
                <div className="form-field" style={{ justifyContent: "center" }}>
                  <label
                    style={{ display: "flex", alignItems: "center", gap: 10, cursor: "pointer" }}
                  >
                    <input
                      type="checkbox"
                      checked={siteConfig.availableForWork}
                      onChange={(e) =>
                        setSiteConfig({ ...siteConfig, availableForWork: e.target.checked })
                      }
                    />
                    <span className="form-label">Currently accepting client projects</span>
                  </label>
                </div>
                <div className="form-field full">
                  <label className="form-label" htmlFor="cfg-stats">
                    Proof stats (one per line: <code>Value | Label</code>)
                  </label>
                  <textarea
                    id="cfg-stats"
                    className="form-textarea"
                    value={statsText}
                    onChange={(e) => setStatsText(e.target.value)}
                  />
                </div>
              </div>
            </div>

            <div className="admin-card">
              <h2 style={{ fontSize: "1.15rem", marginBottom: 16 }}>About & Contact</h2>
              <div className="form-grid">
                <div className="form-field full">
                  <label className="form-label" htmlFor="cfg-about-title">About headline</label>
                  <input
                    id="cfg-about-title"
                    className="form-input"
                    value={siteConfig.aboutHeadline}
                    onChange={(e) =>
                      setSiteConfig({ ...siteConfig, aboutHeadline: e.target.value })
                    }
                  />
                </div>
                <div className="form-field full">
                  <label className="form-label" htmlFor="cfg-about-bio">About description</label>
                  <textarea
                    id="cfg-about-bio"
                    className="form-textarea"
                    value={siteConfig.aboutBio}
                    onChange={(e) =>
                      setSiteConfig({ ...siteConfig, aboutBio: e.target.value })
                    }
                  />
                </div>
                <div className="form-field">
                  <label className="form-label" htmlFor="cfg-email">Contact email</label>
                  <input
                    id="cfg-email"
                    type="email"
                    className="form-input"
                    value={siteConfig.contactEmail}
                    onChange={(e) =>
                      setSiteConfig({ ...siteConfig, contactEmail: e.target.value })
                    }
                    required
                  />
                </div>
                <div className="form-field">
                  <label className="form-label" htmlFor="cfg-location">Location</label>
                  <input
                    id="cfg-location"
                    className="form-input"
                    value={siteConfig.location}
                    onChange={(e) =>
                      setSiteConfig({ ...siteConfig, location: e.target.value })
                    }
                  />
                </div>
                <div className="form-field">
                  <label className="form-label" htmlFor="cfg-github">GitHub URL</label>
                  <input
                    id="cfg-github"
                    className="form-input"
                    value={siteConfig.githubUrl}
                    onChange={(e) =>
                      setSiteConfig({ ...siteConfig, githubUrl: e.target.value })
                    }
                  />
                </div>
                <div className="form-field">
                  <label className="form-label" htmlFor="cfg-linkedin">LinkedIn URL</label>
                  <input
                    id="cfg-linkedin"
                    className="form-input"
                    value={siteConfig.linkedinUrl}
                    onChange={(e) =>
                      setSiteConfig({ ...siteConfig, linkedinUrl: e.target.value })
                    }
                  />
                </div>
              </div>
            </div>

            <div className="admin-card">
              <h2 style={{ fontSize: "1.15rem", marginBottom: 16 }}>Default SEO Metadata</h2>
              <div className="form-grid">
                <div className="form-field full">
                  <label className="form-label" htmlFor="cfg-seo-title">Meta title</label>
                  <input
                    id="cfg-seo-title"
                    className="form-input"
                    maxLength={120}
                    value={siteConfig.seoTitle}
                    onChange={(e) =>
                      setSiteConfig({ ...siteConfig, seoTitle: e.target.value })
                    }
                    required
                  />
                </div>
                <div className="form-field full">
                  <label className="form-label" htmlFor="cfg-seo-desc">Meta description</label>
                  <textarea
                    id="cfg-seo-desc"
                    className="form-textarea"
                    maxLength={280}
                    value={siteConfig.seoDescription}
                    onChange={(e) =>
                      setSiteConfig({ ...siteConfig, seoDescription: e.target.value })
                    }
                    required
                  />
                </div>
              </div>
            </div>
          </form>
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
                className="btn btn-primary"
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
                      placeholder="Next.js, Spring Boot, AI Agents"
                      value={projectTechInput}
                      onChange={(e) => setProjectTechInput(e.target.value)}
                    />
                  </div>
                  <div className="form-field">
                    <label className="form-label">Cover image URL</label>
                    <input
                      className="form-input"
                      placeholder="/images/project-ai-agent.jpg"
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
                      placeholder="https://..."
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
                      placeholder="https://github.com/..."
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
                      Featured on home
                    </label>
                  </div>
                  <div className="form-field">
                    <label className="form-label">SEO title (optional)</label>
                    <input
                      className="form-input"
                      value={editingProject.seoTitle}
                      onChange={(e) =>
                        setEditingProject({ ...editingProject, seoTitle: e.target.value })
                      }
                    />
                  </div>
                  <div className="form-field">
                    <label className="form-label">SEO description (optional)</label>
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
                  <button type="submit" className="btn btn-primary" disabled={busy}>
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
                        {p.featured ? (
                          <span className="status-badge badge-new" style={{ marginLeft: 6 }}>
                            Featured
                          </span>
                        ) : null}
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
                            aria-label={`Delete ${p.title}`}
                            onClick={() => removeDoc("projects", p.id, p.title)}
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                  {projects.length === 0 ? (
                    <tr>
                      <td colSpan={5} style={{ textAlign: "center", color: "var(--ink-muted)" }}>
                        No projects yet. Click &ldquo;New project&rdquo; or seed default content
                        from Overview.
                      </td>
                    </tr>
                  ) : null}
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
                  Customize your freelance offerings, pricing anchors, and deliverables.
                </p>
              </div>
              <button
                type="button"
                className="btn btn-primary"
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
                    <label className="form-label">Typical timeline</label>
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
                  <button type="submit" className="btn btn-primary" disabled={busy}>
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

        {/* TESTIMONIALS */}
        {tab === "testimonials" ? (
          <div>
            <div className="admin-header">
              <div>
                <h1 style={{ fontSize: "2rem" }}>Testimonials</h1>
                <p style={{ color: "var(--ink-secondary)", marginTop: 4 }}>
                  Curate verified client feedback displayed on your homepage.
                </p>
              </div>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() =>
                  setEditingTestimonial({
                    ...EMPTY_TESTIMONIAL,
                    sortOrder: testimonials.length + 1,
                  })
                }
              >
                <Plus size={16} /> New testimonial
              </button>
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
                      Published
                    </label>
                  </div>
                </div>
                <div style={{ display: "flex", gap: 10, marginTop: 18 }}>
                  <button type="submit" className="btn btn-primary" disabled={busy}>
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
                    <th>Client</th>
                    <th>Quote</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {testimonials.map((t) => (
                    <tr key={t.id}>
                      <td>
                        <strong>{t.authorName}</strong>
                        <div className="mono-meta">
                          {t.authorRole}, {t.company}
                        </div>
                      </td>
                      <td style={{ maxWidth: 420 }}>{t.quote}</td>
                      <td>
                        <span
                          className={`status-badge ${t.published ? "badge-published" : "badge-draft"}`}
                        >
                          {t.published ? "Published" : "Draft"}
                        </span>
                      </td>
                      <td>
                        <div style={{ display: "flex", gap: 8 }}>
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
                className="btn btn-primary"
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
                  <button type="submit" className="btn btn-primary" disabled={busy}>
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
                        aria-label={`Delete inquiry from ${inq.name}`}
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
