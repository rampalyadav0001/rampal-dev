import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import InteractiveHero from "@/components/InteractiveHero";
import MagneticButton from "@/components/MagneticButton";
import {
  KineticMarquee,
  Reveal,
  StaggerGroup,
  StaggerItem,
} from "@/components/MotionPrimitives";
import ProjectGrid from "@/components/ProjectGrid";
import { resolveSocialLinks } from "@/components/SocialIcon";
import SpotlightCard from "@/components/SpotlightCard";
import TestimonialSection from "@/components/TestimonialSection";
import WorkflowVisualizer from "@/components/WorkflowVisualizer";
import { getSiteBundle } from "@/lib/content-service";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const { config, services, projects, testimonials } = await getSiteBundle();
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

      {/* 1. FULL-VIEWPORT INTERACTIVE HERO */}
      <InteractiveHero config={config} projects={showcaseProjects} socials={socials} />

      {/* 2. KINETIC MARQUEE */}
      <KineticMarquee items={config.marqueeItems || []} />

      {/* 3. CONCISE SERVICES — SPOTLIGHT 3D TILT CARDS */}
      <section className="section" id="services">
        <div className="container">
          <Reveal className="section-header">
            <div className="section-header-copy">
              <span className="mono-label">{config.servicesEyebrow || "Capabilities"}</span>
              <h2 className="section-title">
                {config.servicesTitle || "What we build."}
              </h2>
            </div>
            <Link href="/services" className="btn btn-secondary btn-sm">
              Full scope <ArrowUpRight size={15} />
            </Link>
          </Reveal>

          <StaggerGroup className="services-v3-grid" stagger={0.07}>
            {services.slice(0, 4).map((service, idx) => (
              <StaggerItem key={service.id}>
                <SpotlightCard className="service-v3-card">
                  <div className="service-v3-top">
                    <span className="mono-label">0{idx + 1}</span>
                    <span className="mono-meta">{service.timeline}</span>
                  </div>
                  <h3 className="service-v3-title">{service.title}</h3>
                  <p className="service-v3-summary">{service.summary}</p>
                  <div className="service-v3-bottom">
                    <span className="capability-price">From {service.startingPrice}</span>
                    <Link href="/contact" className="service-v3-link">
                      Start <ArrowRight size={14} />
                    </Link>
                  </div>
                </SpotlightCard>
              </StaggerItem>
            ))}
          </StaggerGroup>
        </div>
      </section>

      {/* 4. LIVE AI AGENTIC WORKFLOW SIMULATOR */}
      <section className="section" id="workflows">
        <div className="container">
          <Reveal className="section-header">
            <div className="section-header-copy">
              <span className="mono-label">
                {config.workflowsEyebrow || "Live Pipeline"}
              </span>
              <h2 className="section-title">
                {config.workflowsTitle || "Watch an AI workflow run."}
              </h2>
            </div>
          </Reveal>

          <Reveal delay={0.08}>
            <WorkflowVisualizer />
          </Reveal>
        </div>
      </section>

      {/* 5. SELECTED WORK SHOWCASE */}
      <section className="section" id="work">
        <div className="container">
          <Reveal className="section-header">
            <div className="section-header-copy">
              <span className="mono-label">{config.workEyebrow || "Selected Work"}</span>
              <h2 className="section-title">
                {config.workTitle || "Shipped systems."}
              </h2>
            </div>
            <Link href="/projects" className="btn btn-secondary btn-sm">
              All work ({projects.length}) <ArrowUpRight size={15} />
            </Link>
          </Reveal>

          <ProjectGrid projects={showcaseProjects} showFilters={false} allowViewToggle />
        </div>
      </section>

      {/* 6. SOCIAL PROOF & PUBLIC REVIEW MODAL */}
      <TestimonialSection
        testimonials={testimonials}
        eyebrow={config.testimonialsEyebrow || "Reviews"}
        title={config.testimonialsTitle || "Built with teams that ship."}
        subtitle=""
      />

      {/* 7. MINIMAL HIGH-IMPACT CTA */}
      <section className="section-tight" id="about" style={{ paddingBottom: 110 }}>
        <div className="container">
          <Reveal>
            <SpotlightCard className="cta-v3-card" tilt={false}>
              <div className="cta-band-inner">
                <div>
                  <span className="mono-label">
                    {config.aboutEyebrow || config.companyName}
                  </span>
                  <h2 style={{ marginTop: 10 }}>
                    {config.ctaHeadline || "Let's build what's next."}
                  </h2>
                  <p>{config.aboutHeadline}</p>
                </div>
                <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
                  <MagneticButton href="/contact" className="btn btn-accent">
                    {config.primaryCtaLabel} <ArrowRight size={16} />
                  </MagneticButton>
                  <a href={`mailto:${config.contactEmail}`} className="btn btn-secondary">
                    {config.contactEmail}
                  </a>
                </div>
              </div>
            </SpotlightCard>
          </Reveal>
        </div>
      </section>
    </>
  );
}
