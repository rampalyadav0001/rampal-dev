import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import FaqAccordion from "@/components/FaqAccordion";
import ProjectGrid from "@/components/ProjectGrid";
import WorkflowVisualizer from "@/components/WorkflowVisualizer";
import { getSiteBundle } from "@/lib/content-service";

export const dynamic = "force-dynamic";

const PROCESS_STEPS = [
  {
    num: "01",
    title: "Discovery & Architecture",
    desc: "We clarify business goals, user flows, edge cases, and integration boundaries before writing production code.",
  },
  {
    num: "02",
    title: "Focused Design & Build",
    desc: "Weekly working previews in a staging environment—clean UI systems, reliable APIs, and measurable velocity.",
  },
  {
    num: "03",
    title: "Testing & Guardrails",
    desc: "Automated validation, security checks, responsive polish, SEO verification, and AI evaluation checks.",
  },
  {
    num: "04",
    title: "Launch & Full Ownership",
    desc: "Smooth deployment, admin tooling handoff, concise docs, and complete repository ownership from day one.",
  },
];

export default async function HomePage() {
  const { config, services, projects, testimonials, faqs } = await getSiteBundle();
  const featuredProjects = projects.filter((p) => p.featured).slice(0, 4);
  const showcaseProjects = featuredProjects.length > 0 ? featuredProjects : projects.slice(0, 4);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: config.companyName,
    url: process.env.NEXT_PUBLIC_SITE_URL || "https://rampal.dev",
    description: config.seoDescription,
    founder: {
      "@type": "Person",
      name: config.founderName,
    },
    email: config.contactEmail,
    sameAs: [config.githubUrl, config.linkedinUrl, config.xUrl].filter(Boolean),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      {/* HERO */}
      <section className="hero">
        <div className="container">
          <div className="hero-layout">
            <div>
              {config.availableForWork ? (
                <div className="hero-availability">
                  <span className="hero-availability-dot" aria-hidden="true" />
                  <span>{config.availabilityText}</span>
                </div>
              ) : null}

              <h1 className="hero-title">{config.heroHeadline}</h1>
              <p className="hero-copy">{config.heroSubheadline}</p>

              <div className="hero-ctas">
                <Link href="/contact" className="btn btn-primary" id="hero-primary-cta">
                  {config.primaryCtaLabel} <ArrowRight size={16} />
                </Link>
                <Link href="/projects" className="btn btn-secondary" id="hero-secondary-cta">
                  {config.secondaryCtaLabel}
                </Link>
              </div>
            </div>

            <div className="hero-visual-frame">
              <img
                src="/images/hero-architecture.jpg"
                alt="Architectural software systems representation for rampal.dev"
                loading="eager"
              />
            </div>
          </div>

          <div className="hero-stats-strip">
            {(config.stats || []).map((stat) => (
              <div key={stat.label}>
                <div className="stat-value">{stat.value}</div>
                <div className="stat-label">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CAPABILITIES / SERVICES */}
      <section className="section section-surface" id="services">
        <div className="container">
          <div className="section-header">
            <div className="section-header-copy">
              <span className="mono-label">Capabilities</span>
              <h2 className="section-title">End-to-end engineering under one roof.</h2>
              <p className="section-subtitle">
                From customer-facing web and mobile products to internal AI agents and
                API automation—built cleanly so your team can scale with confidence.
              </p>
            </div>
            <Link href="/services" className="btn btn-secondary">
              View all services <ArrowUpRight size={16} />
            </Link>
          </div>

          <div className="capabilities-list">
            {services.map((service, idx) => (
              <div key={service.id} className="capability-row">
                <div className="capability-num">0{idx + 1}</div>
                <h3 className="capability-title">{service.title}</h3>
                <p className="capability-summary">{service.summary}</p>
                <div className="capability-meta">
                  <div className="capability-price">From {service.startingPrice}</div>
                  <div>{service.timeline}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* TANGIBLE AI AGENTIC WORKFLOW SHOWCASE */}
      <section className="section section-dark" id="workflows">
        <div className="container">
          <div className="section-header">
            <div className="section-header-copy">
              <span className="mono-label">AI Agentic Workflows</span>
              <h2 className="section-title">
                Production automation you can actually trace and trust.
              </h2>
              <p className="section-subtitle">
                Explore how we replace fragile manual processes with observable multi-step
                workflows, tool validation, and clear human approval gates.
              </p>
            </div>
          </div>

          <WorkflowVisualizer />
        </div>
      </section>

      {/* FEATURED PROJECTS */}
      <section className="section" id="work">
        <div className="container">
          <div className="section-header">
            <div className="section-header-copy">
              <span className="mono-label">Selected Work</span>
              <h2 className="section-title">Case studies & shipped systems.</h2>
              <p className="section-subtitle">
                A curated showcase of web applications, mobile apps, AI agents, and
                automation pipelines—fully customizable from the studio admin panel.
              </p>
            </div>
            <Link href="/projects" className="btn btn-secondary">
              All projects ({projects.length}) <ArrowUpRight size={16} />
            </Link>
          </div>

          <ProjectGrid projects={showcaseProjects} showFilters={false} />
        </div>
      </section>

      {/* PROCESS */}
      <section className="section section-surface">
        <div className="container">
          <div className="section-header">
            <div className="section-header-copy">
              <span className="mono-label">How We Work</span>
              <h2 className="section-title">Clear milestones, zero guesswork.</h2>
            </div>
          </div>

          <div className="process-grid">
            {PROCESS_STEPS.map((step) => (
              <div key={step.num} className="process-step">
                <div className="mono-meta">{step.num}</div>
                <h3>{step.title}</h3>
                <p>{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* TESTIMONIALS */}
      {testimonials.length > 0 ? (
        <section className="section">
          <div className="container">
            <div className="section-header">
              <div className="section-header-copy">
                <span className="mono-label">Client Feedback</span>
                <h2 className="section-title">Trusted by founders & operations teams.</h2>
              </div>
            </div>

            <div className="testimonials-grid">
              {testimonials.map((t) => (
                <article key={t.id} className="testimonial-card">
                  <p className="testimonial-quote">&ldquo;{t.quote}&rdquo;</p>
                  <div>
                    <div className="testimonial-author">{t.authorName}</div>
                    <div className="testimonial-role">
                      {t.authorRole}
                      {t.authorRole ? ", " : ""}
                      {t.company}
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>
      ) : null}

      {/* ABOUT */}
      <section className="section section-surface" id="about">
        <div className="container">
          <div className="about-split">
            <div>
              <span className="mono-label">About {config.companyName}</span>
              <h2 className="section-title">{config.aboutHeadline}</h2>
            </div>
            <div>
              <p
                style={{
                  fontSize: "1.0625rem",
                  lineHeight: 1.72,
                  color: "var(--ink-secondary)",
                }}
              >
                {config.aboutBio}
              </p>
              <div className="about-details">
                <div>
                  <div className="mono-meta">Founder & Principal</div>
                  <div style={{ fontWeight: 600, marginTop: 4 }}>{config.founderName}</div>
                </div>
                <div>
                  <div className="mono-meta">Location</div>
                  <div style={{ fontWeight: 600, marginTop: 4 }}>{config.location}</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ */}
      {faqs.length > 0 ? (
        <section className="section">
          <div className="container" style={{ maxWidth: 880 }}>
            <div className="section-header" style={{ marginBottom: 32 }}>
              <div className="section-header-copy">
                <span className="mono-label">FAQ</span>
                <h2 className="section-title">Common questions.</h2>
              </div>
            </div>
            <FaqAccordion faqs={faqs} />
          </div>
        </section>
      ) : null}

      {/* FINAL CTA */}
      <section className="section-tight" style={{ paddingBottom: 96 }}>
        <div className="container">
          <div className="cta-band">
            <div>
              <h2>Ready to build something dependable?</h2>
              <p>
                Tell us what you are launching or automating. You will get a focused plan,
                timeline, and fixed estimate within 48 hours.
              </p>
            </div>
            <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
              <Link href="/contact" className="btn btn-accent">
                {config.primaryCtaLabel} <ArrowRight size={16} />
              </Link>
              <a href={`mailto:${config.contactEmail}`} className="btn btn-ghost-dark">
                {config.contactEmail}
              </a>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
