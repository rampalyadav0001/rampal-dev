import type {
  FaqItem,
  ProjectItem,
  ServiceItem,
  SiteConfig,
  TestimonialItem,
} from "@/types/content";

export const OWNER_ADMIN_EMAIL = process.env.NEXT_PUBLIC_OWNER_ADMIN_EMAIL || "";

export const PROJECT_CATEGORIES = [
  "Web Development",
  "Mobile App",
  "AI Agentic Workflow",
  "Automation",
  "Custom Systems",
] as const;

const NOW = "2026-12-30T00:00:00.000Z";

export const DEFAULT_SITE_CONFIG: SiteConfig = {
  companyName: "rampal.dev",
  tagline: "Engineering studio for web, mobile, AI agents & automation",
  availabilityText: "Booking Q1 2027 client engagements",
  availableForWork: true,
  heroHeadline: "Software, mobile apps, and AI agents built to ship.",
  heroSubheadline:
    "rampal.dev is an independent engineering studio partnering with founders and teams to design and deliver production web platforms, native-feel mobile apps, autonomous AI workflows, and dependable business automation.",
  primaryCtaLabel: "Start a project",
  secondaryCtaLabel: "Explore work",
  aboutHeadline: "Direct senior engineering without agency layers.",
  aboutBio:
    "Every engagement is led directly from architecture through deployment. We combine full-stack product craft with pragmatic AI systems engineering so you get fast delivery, clean maintainable code, and measurable business leverage—not bloated slide decks or stalled prototypes.",
  founderName: "Rampal Yadav",
  location: "India · Working globally",
  contactEmail: "hello@rampal.dev",
  contactPhone: "",
  githubUrl: "https://github.com/rampalyadav0001",
  linkedinUrl: "https://linkedin.com",
  xUrl: "https://x.com",
  seoTitle: "rampal.dev — Web, Mobile, AI Agentic Workflows & Automation Studio",
  seoDescription:
    "Independent tech studio building custom web applications, mobile apps, AI agentic workflows, and business automation for ambitious startups and teams.",
  stats: [
    { value: "40+", label: "Systems & products shipped" },
    { value: "99.9%", label: "Production uptime focus" },
    { value: "10x", label: "Manual ops time reduced" },
    { value: "48h", label: "Discovery to proposal" },
  ],
  updatedAt: NOW,
  updatedBy: "system",
};

export const DEFAULT_SERVICES: ServiceItem[] = [
  {
    id: "service-web-dev",
    title: "Web Development",
    slug: "web-development",
    summary:
      "Fast, SEO-first marketing sites, SaaS dashboards, marketplaces, and custom web applications engineered for clean maintainability and speed.",
    deliverables: [
      "Technical architecture & responsive UI system",
      "Full-stack APIs, authentication & admin dashboards",
      "Core Web Vitals & technical SEO setup",
      "Production deployment & handoff documentation",
    ],
    startingPrice: "$1,800",
    timeline: "2–6 weeks",
    iconKey: "globe",
    sortOrder: 1,
    published: true,
    updatedAt: NOW,
    ownerId: "system",
  },
  {
    id: "service-app-dev",
    title: "App Development",
    slug: "app-development",
    summary:
      "Cross-platform iOS and Android applications built with offline-ready workflows, push notifications, smooth animations, and reliable backends.",
    deliverables: [
      "Interactive flows & mobile-first design tokens",
      "iOS & Android build with shared backend APIs",
      "Payments, auth & real-time sync",
      "App Store & Play Store submission support",
    ],
    startingPrice: "$3,200",
    timeline: "4–8 weeks",
    iconKey: "smartphone",
    sortOrder: 2,
    published: true,
    updatedAt: NOW,
    ownerId: "system",
  },
  {
    id: "service-ai-agents",
    title: "AI Agentic Workflows",
    slug: "ai-agentic-workflows",
    summary:
      "Production multi-step AI agents that read context, call tools, execute decisions, verify outputs, and escalate edge cases to humans cleanly.",
    deliverables: [
      "Workflow mapping & guardrail design",
      "Tool-calling agents with RAG & structured outputs",
      "Evaluation harness, tracing & cost controls",
      "Human-in-the-loop review interface",
    ],
    startingPrice: "$2,400",
    timeline: "2–5 weeks",
    iconKey: "cpu",
    sortOrder: 3,
    published: true,
    updatedAt: NOW,
    ownerId: "system",
  },
  {
    id: "service-automation",
    title: "Automation & Integrations",
    slug: "automation-integrations",
    summary:
      "Eliminate repetitive busywork with resilient API pipelines syncing CRMs, billing, support desks, webhooks, Slack alerts, and reporting.",
    deliverables: [
      "Webhook & API orchestration pipelines",
      "Retry queues, validation & failure alerting",
      "Scheduled digests, CRM & ERP syncs",
      "Monitoring dashboard & runbooks",
    ],
    startingPrice: "$1,200",
    timeline: "1–3 weeks",
    iconKey: "workflow",
    sortOrder: 4,
    published: true,
    updatedAt: NOW,
    ownerId: "system",
  },
  {
    id: "service-custom-systems",
    title: "Custom Backend & Tech Consulting",
    slug: "custom-systems",
    summary:
      "Robust REST APIs, database modeling, performance audits, legacy migrations, and hands-on engineering partnership for complex tech initiatives.",
    deliverables: [
      "System architecture & API contract design",
      "Database schema & security hardening",
      "CI/CD automation & observability",
      "Ongoing retainer or fractional build support",
    ],
    startingPrice: "$1,500",
    timeline: "Flexible",
    iconKey: "layers",
    sortOrder: 5,
    published: true,
    updatedAt: NOW,
    ownerId: "system",
  },
];

export const DEFAULT_PROJECTS: ProjectItem[] = [
  {
    id: "proj-orchestra-agents",
    title: "Orchestra AI Research & Operations Engine",
    slug: "orchestra-ai-agent-engine",
    category: "AI Agentic Workflow",
    clientName: "Internal Showcase",
    year: "2026",
    summary:
      "A multi-agent workflow platform that ingests market briefs, retrieves verified documents, runs Python analysis tools, and produces structured executive outputs with human approval gates.",
    challenge:
      "Operations and analyst teams were spending 14+ hours each week copying data between PDFs, spreadsheets, web sources, and internal wiki docs—while single-prompt chatbots hallucinated metrics without audit trails.",
    solution:
      "Architected a deterministic state-machine pipeline with specialized agents: Intake Parser, Context Retriever, Reasoning Planner, Sandboxed Tool Executor, and Fact-Checking Validator. Every run emits step-by-step logs, token costs, and structured JSON artifacts.",
    impact:
      "Compressed multi-source research workflows from two days to under three minutes while maintaining grounded citation checks and clear human handoff whenever confidence drops below threshold.",
    metrics: ["98.6% grounding pass rate", "740ms avg tool step", "12h/week saved per analyst"],
    techStack: ["Next.js", "TypeScript", "Spring Boot", "Python", "RAG", "Structured Outputs"],
    coverImageUrl: "/images/project-ai-agent.jpg",
    liveUrl: "https://rampal.dev",
    repoUrl: "https://github.com/rampalyadav0001",
    featured: true,
    published: true,
    sortOrder: 1,
    seoTitle: "Orchestra AI Agentic Workflow Engine — Case Study | rampal.dev",
    seoDescription:
      "How rampal.dev architected a multi-step AI agentic research and operations pipeline with verification gates and structured outputs.",
    updatedAt: NOW,
    ownerId: "system",
  },
  {
    id: "proj-strata-finance",
    title: "Strata Finance Operations & Billing Portal",
    slug: "strata-finance-portal",
    category: "Web Development",
    clientName: "B2B SaaS Concept",
    year: "2026",
    summary:
      "Full-stack financial operations web platform featuring real-time cash flow analytics, automated invoice queues, multi-workspace RBAC, and instant export reporting.",
    challenge:
      "Growing agencies and service businesses struggled to track pending invoices, overdue follow-ups, and operating margins across disconnected spreadsheets and static accounting exports.",
    solution:
      "Built a crisp, high-speed web application with server-rendered overview screens, filterable invoice queues, reconciliation workflows, role-based team access, and automated payment status updates.",
    impact:
      "Cut monthly reconciliation cycles by 65%, improved invoice visibility across finance leads, and delivered sub-second navigation with accessible keyboard controls.",
    metrics: ["65% faster reconciliation", "99.95% API reliability", "< 120ms table filtering"],
    techStack: ["Next.js", "TypeScript", "Spring Boot", "PostgreSQL", "REST API", "SEO"],
    coverImageUrl: "/images/project-fintech-web.jpg",
    liveUrl: "https://rampal.dev",
    repoUrl: "https://github.com/rampalyadav0001",
    featured: true,
    published: true,
    sortOrder: 2,
    seoTitle: "Strata Finance Operations Portal — Case Study | rampal.dev",
    seoDescription:
      "Full-stack SaaS billing and cash flow operations web platform designed and engineered by rampal.dev.",
    updatedAt: NOW,
    ownerId: "system",
  },
  {
    id: "proj-fieldbook-mobile",
    title: "FieldBook Service Booking Mobile App",
    slug: "fieldbook-mobile-app",
    category: "Mobile App",
    clientName: "Consumer Services Concept",
    year: "2026",
    summary:
      "End-to-end mobile booking app designed for rapid appointment scheduling, live provider availability, service ratings, and automated reminders.",
    challenge:
      "Independent service providers were losing mobile visitors due to clunky multi-page desktop forms and manual WhatsApp back-and-forth for scheduling slots.",
    solution:
      "Designed and built a streamlined mobile flow reducing booking from 7 screens to 3 clear taps: quick date range picker, transparent service summary, instant confirmation, and automated notification triggers.",
    impact:
      "Boosted mobile booking completion, lowered no-show rates with timely push reminders, and gave providers a calm single-screen daily schedule.",
    metrics: ["3-tap booking flow", "41% fewer no-shows", "4.8★ UX test score"],
    techStack: ["React Native", "TypeScript", "REST APIs", "Push Notifications", "Payments"],
    coverImageUrl: "/images/project-mobile-app.jpg",
    liveUrl: "https://rampal.dev",
    repoUrl: "https://github.com/rampalyadav0001",
    featured: true,
    published: true,
    sortOrder: 3,
    seoTitle: "FieldBook Mobile Booking App — Case Study | rampal.dev",
    seoDescription:
      "Cross-platform mobile booking application built for speed, high conversion, and automated scheduling.",
    updatedAt: NOW,
    ownerId: "system",
  },
  {
    id: "proj-aether-automation",
    title: "Aether Enterprise API & Workflow Hub",
    slug: "aether-automation-hub",
    category: "Automation",
    clientName: "Operations Showcase",
    year: "2026",
    summary:
      "Resilient webhook and API orchestration engine connecting CRM triggers, JSON schema validation, OAuth2 handshakes, ERP syncs, Slack alerts, and structured execution traces.",
    challenge:
      "Fragile no-code zaps silently dropped customer payloads whenever downstream ERPs timed out, causing duplicate orders, missed alerts, and hours of manual debugging.",
    solution:
      "Engineered a fault-tolerant automation pipeline with strict payload schema validation, idempotent database upserts, exponential backoff retries, real-time execution timelines, and structured error logs.",
    impact:
      "Processed thousands of webhook events per minute at 99.98% success rate with zero silent data drops and sub-35ms p95 transformation latency.",
    metrics: ["2,450 req/min throughput", "99.98% success rate", "32ms p95 latency"],
    techStack: ["Node.js", "Java", "Webhooks", "OAuth2", "PostgreSQL", "Observability"],
    coverImageUrl: "/images/project-automation-suite.jpg",
    liveUrl: "https://rampal.dev",
    repoUrl: "https://github.com/rampalyadav0001",
    featured: true,
    published: true,
    sortOrder: 4,
    seoTitle: "Aether API & Workflow Automation Hub — Case Study | rampal.dev",
    seoDescription:
      "High-reliability webhook, OAuth2, and ERP sync automation platform with real-time execution monitoring.",
    updatedAt: NOW,
    ownerId: "system",
  },
];

export const DEFAULT_TESTIMONIALS: TestimonialItem[] = [
  {
    id: "test-1",
    authorName: "Ananya Deshmukh",
    authorRole: "Operations Lead",
    company: "Northstar Logistics",
    quote:
      "Rampal turned a messy spreadsheet and email workflow into an automated pipeline that runs silently every morning. Communication was direct, technical choices were clearly explained, and everything shipped ahead of schedule.",
    projectTitle: "Order & ERP Sync Automation",
    rating: 5,
    sortOrder: 1,
    published: true,
    updatedAt: NOW,
    ownerId: "system",
  },
  {
    id: "test-2",
    authorName: "David Chen",
    authorRole: "Co-founder",
    company: "KiteMetric",
    quote:
      "Rare to find an engineer who cares equally about crisp typography, SEO fundamentals, and clean backend architecture. Our new marketing platform and internal admin workflow feel effortless to run.",
    projectTitle: "Web Platform & Admin CMS",
    rating: 5,
    sortOrder: 2,
    published: true,
    updatedAt: NOW,
    ownerId: "system",
  },
  {
    id: "test-3",
    authorName: "Meera Nair",
    authorRole: "Product Manager",
    company: "VerveDesk",
    quote:
      "Instead of pitching hype, Rampal mapped our support triage steps clearly, built guardrails around our AI agent, and gave our team a simple review screen. Response time dropped dramatically in week one.",
    projectTitle: "AI Triage Agent Workflow",
    rating: 5,
    sortOrder: 3,
    published: true,
    updatedAt: NOW,
    ownerId: "system",
  },
];

export const DEFAULT_FAQS: FaqItem[] = [
  {
    id: "faq-1",
    question: "What types of projects does rampal.dev take on?",
    answer:
      "We build custom web applications, SEO-optimized company sites, mobile apps, AI agentic workflows (RAG, tool-calling, human-in-the-loop automation), API/webhook integrations, and backend systems.",
    sortOrder: 1,
    published: true,
    updatedAt: NOW,
    ownerId: "system",
  },
  {
    id: "faq-2",
    question: "How do engagements and pricing work?",
    answer:
      "You can book a fixed-scope sprint for a clearly defined deliverable (website, MVP, or automation pipeline) or a monthly retainer for ongoing product development. After a brief discovery message, you receive a transparent scope and timeline within 48 hours.",
    sortOrder: 2,
    published: true,
    updatedAt: NOW,
    ownerId: "system",
  },
  {
    id: "faq-3",
    question: "Will I own the source code and be able to update content myself?",
    answer:
      "Yes. You receive full ownership of the codebase, repository, and documentation. Every website and product we deliver includes clean admin tooling so you can update projects, copy, and offerings without touching code.",
    sortOrder: 3,
    published: true,
    updatedAt: NOW,
    ownerId: "system",
  },
  {
    id: "faq-4",
    question: "Do you work with international clients and different time zones?",
    answer:
      "Yes. Based in India, we regularly collaborate asynchronously and via scheduled overlap calls with founders and teams across North America, Europe, Middle East, and APAC.",
    sortOrder: 4,
    published: true,
    updatedAt: NOW,
    ownerId: "system",
  },
];
