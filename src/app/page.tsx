import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import FaqAccordion from "@/components/FaqAccordion";
import {
  HeroParallaxFrame,
  KineticMarquee,
  Reveal,
  StaggerGroup,
  StaggerItem,
} from "@/components/MotionPrimitives";
import ProjectGrid from "@/components/ProjectGrid";
import { resolveSocialLinks, SocialIcon } from "@/components/SocialIcon";
import TestimonialSection from "@/components/TestimonialSection";
import WorkflowVisualizer from "@/components/WorkflowVisualizer";
import { getSiteBundle } from "@/lib/content-service";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const { config, services, projects, testimonials, faqs } = await getSiteBundle();
  const featuredProjects = projects.filter((p) => p.featured).slice(0, 4);
  const showcaseProjects =
    featuredProjects.length > 0 ? featuredProjects : projects.slice(0, 4);
  const socials = resolveSocialLinks(config);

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
    sameAs: socials.map((s) => s.url).filter((u) => u.startsWith("https://")),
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
              {config.availableForWork && config.availabilityText ? (
                <Reveal delay={0} y={12}>
                  <div className="hero-eyebrow">
                    <span className="hero-eyebrow-rule" aria-hidden="true" />
                    <span>{config.availabilityText}</span>
                  </div>
                </Reveal>
              ) : null}

              <Reveal delay={0.05} y={18}>
                <h1 className="hero-title">{config.heroHeadline}</h1>
              </Reveal>

              <Reveal delay={0.12} y={18}>
                <p className="hero-copy">{config.heroSubheadline}</p>
              </Reveal>

              <Reveal delay={0.18} y={16}>
                <div className="hero-ctas">
                  <Link href="/contact" className="btn btn-accent" id="hero-primary-cta">
                    {config.primaryCtaLabel} <ArrowRight size={16} />
                  </Link>
                  <Link href="/projects" className="btn btn-secondary" id="hero-secondary-cta">
                    {config.secondaryCtaLabel}
                  </Link>
                </div>
              </Reveal>

              {socials.length > 0 ? (
                <Reveal delay={0.24} y={12}>
                  <div className="social-strip" style={{ marginTop: 28 }}>
                    {socials.slice(0, 5).map((soc) => (
                      <a
                        key={soc.id}
                        href={soc.url}
                        target={soc.url.startsWith("mailto:") ? undefined : "_blank"}
                        rel={soc.url.startsWith("mailto:") ? undefined : "noreferrer"}
                        className="social-link-btn"
                        aria-label={soc.label || soc.platform}
                      >
                        <SocialIcon iconKey={soc.iconKey} size={15} />
                        <span>{soc.label || soc.platform}</span>
                      </a>
                    ))}
                  </div>
                </Reveal>
              ) : null}
            </div>

            <HeroParallaxFrame
              src={config.heroImageUrl || "/images/hero-architecture.jpg"}
              alt={`${config.companyName} engineering systems visual`}
            />
          </div>

          <StaggerGroup className="hero-stats-strip" stagger={0.08}>
            {(config.stats || []).map((stat) => (
              <StaggerItem key={stat.label}>
                <div className="stat-value">{stat.value}</div>
                <div className="stat-label">{stat.label}</div>
              </StaggerItem>
            ))}
          </StaggerGroup>
        </div>
      </section>

      {/* KINETIC MARQUEE */}
      <KineticMarquee items={config.marqueeItems || []} />

      {/* CAPABILITIES / SERVICES */}
      <section className="section section-alt" id="services">
        <div className="container">
          <Reveal className="section-header">
            <div className="section-header-copy">
              <span className="mono-label">{config.servicesEyebrow || "Capabilities"}</span>
              <h2 className="section-title">
                {config.servicesTitle || "End-to-end engineering under one roof."}
              </h2>
              {config.servicesSubtitle ? (
                <p className="section-subtitle">{config.servicesSubtitle}</p>
              ) : null}
            </div>
            <Link href="/services" className="btn btn-secondary">
              View all services <ArrowUpRight size={16} />
            </Link>
          </Reveal>

          <StaggerGroup className="capabilities-list" stagger={0.06}>
            {services.map((service, idx) => (
              <StaggerItem key={service.id}>
                <div className="capability-row">
                  <div className="capability-num">0{idx + 1}</div>
                  <h3 className="capability-title">{service.title}</h3>
                  <p className="capability-summary">{service.summary}</p>
                  <div className="capability-meta">
                    <div className="capability-price">From {service.startingPrice}</div>
                    <div>{service.timeline}</div>
                  </div>
                </div>
              </StaggerItem>
            ))}
          </StaggerGroup>
        </div>
      </section>

      {/* INTERACTIVE AI AGENTIC WORKFLOW SHOWCASE */}
      <section className="section" id="workflows">
        <div className="container">
          <Reveal className="section-header">
            <div className="section-header-copy">
              <span className="mono-label">
                {config.workflowsEyebrow || "AI Agentic Workflows"}
              </span>
              <h2 className="section-title">
                {config.workflowsTitle ||
                  "Production automation you can actually trace and trust."}
              </h2>
              {config.workflowsSubtitle ? (
                <p className="section-subtitle">{config.workflowsSubtitle}</p>
              ) : null}
            </div>
          </Reveal>

          <Reveal delay={0.08}>
            <WorkflowVisualizer />
          </Reveal>
        </div>
      </section>

      {/* FEATURED PROJECTS */}
      <section className="section section-alt" id="work">
        <div className="container">
          <Reveal className="section-header">
            <div className="section-header-copy">
              <span className="mono-label">{config.workEyebrow || "Selected Work"}</span>
              <h2 className="section-title">
                {config.workTitle || "Case studies & shipped systems."}
              </h2>
              {config.workSubtitle ? (
                <p className="section-subtitle">{config.workSubtitle}</p>
              ) : null}
            </div>
            <Link href="/projects" className="btn btn-secondary">
              All projects ({projects.length}) <ArrowUpRight size={16} />
            </Link>
          </Reveal>

          <ProjectGrid projects={showcaseProjects} showFilters={false} allowViewToggle />
        </div>
      </section>

      {/* PROCESS */}
      <section className="section">
        <div className="container">
          <Reveal className="section-header">
            <div className="section-header-copy">
              <span className="mono-label">{config.processEyebrow || "How We Work"}</span>
              <h2 className="section-title">
                {config.processTitle || "Clear milestones, zero guesswork."}
              </h2>
            </div>
          </Reveal>

          <StaggerGroup className="process-grid" stagger={0.08}>
            {(config.processSteps || []).map((step) => (
              <StaggerItem key={step.num}>
                <div className="process-step">
                  <div className="mono-meta">{step.num}</div>
                  <h3>{step.title}</h3>
                  <p>{step.desc}</p>
                </div>
              </StaggerItem>
            ))}
          </StaggerGroup>
        </div>
      </section>

      {/* TESTIMONIALS (with public submission modal!) */}
      <div className="section-alt">
        <TestimonialSection
          testimonials={testimonials}
          eyebrow={config.testimonialsEyebrow || "Client Feedback"}
          title={config.testimonialsTitle || "Trusted by founders & operations teams."}
          subtitle={
            config.testimonialsSubtitle ||
            "Read feedback from teams we have shipped with—or share your own experience."
          }
        />
      </div>

      {/* ABOUT */}
      <section className="section" id="about">
        <div className="container">
          <Reveal className="about-split">
            <div>
              <span className="mono-label">
                {config.aboutEyebrow || `About ${config.companyName}`}
              </span>
              <h2 className="section-title">{config.aboutHeadline}</h2>
            </div>
            <div>
              <p
                style={{
                  fontSize: "1.08rem",
                  lineHeight: 1.74,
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
              {socials.length > 0 ? (
                <div className="social-strip" style={{ marginTop: 24 }}>
                  {socials.map((soc) => (
                    <a
                      key={soc.id}
                      href={soc.url}
                      target={soc.url.startsWith("mailto:") ? undefined : "_blank"}
                      rel={soc.url.startsWith("mailto:") ? undefined : "noreferrer"}
                      className="social-icon-only"
                      aria-label={soc.label || soc.platform}
                      title={soc.label || soc.platform}
                    >
                      <SocialIcon iconKey={soc.iconKey} size={17} />
                    </a>
                  ))}
                </div>
              ) : null}
            </div>
          </Reveal>
        </div>
      </section>

      {/* FAQ */}
      {faqs.length > 0 ? (
        <section className="section section-alt">
          <div className="container" style={{ maxWidth: 900 }}>
            <Reveal className="section-header" >
              <div className="section-header-copy">
                <span className="mono-label">{config.faqEyebrow || "FAQ"}</span>
                <h2 className="section-title">{config.faqTitle || "Common questions."}</h2>
              </div>
            </Reveal>
            <Reveal delay={0.08}>
              <FaqAccordion faqs={faqs} />
            </Reveal>
          </div>
        </section>
      ) : null}

      {/* FINAL CTA */}
      <section className="section-tight" style={{ paddingBottom: 100 }}>
        <div className="container">
          <Reveal>
            <div className="cta-band">
              <div>
                <h2>{config.ctaHeadline || "Ready to build something dependable?"}</h2>
                <p>
                  {config.ctaSubtitle ||
                    "Tell us what you are launching or automating. You will get a focused plan, timeline, and fixed estimate within 48 hours."}
                </p>
              </div>
              <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
                <Link href="/contact" className="btn btn-accent">
                  {config.primaryCtaLabel} <ArrowRight size={16} />
                </Link>
                <a href={`mailto:${config.contactEmail}`} className="btn btn-secondary">
                  {config.contactEmail}
                </a>
              </div>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}
