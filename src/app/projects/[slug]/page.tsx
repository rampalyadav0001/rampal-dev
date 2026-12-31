import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight, ExternalLink } from "lucide-react";
import { getPublishedProjectBySlug, getSiteBundle } from "@/lib/content-service";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: { slug: string };
}): Promise<Metadata> {
  const project = await getPublishedProjectBySlug(params.slug);
  if (!project) {
    return { title: "Project not found" };
  }

  const rawTitle = project.seoTitle || project.title;
  return {
    title: rawTitle.includes("rampal.dev") ? { absolute: rawTitle } : rawTitle,
    description: project.seoDescription || project.summary,
    alternates: { canonical: `/projects/${project.slug}` },
    openGraph: {
      title: rawTitle,
      description: project.seoDescription || project.summary,
      images: [project.coverImageUrl || "/images/project-fintech-web.jpg"],
    },
  };
}

export default async function ProjectDetailPage({
  params,
}: {
  params: { slug: string };
}) {
  const project = await getPublishedProjectBySlug(params.slug);
  if (!project) {
    notFound();
  }

  const { config } = await getSiteBundle();
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://rampal.dev";

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "CreativeWork",
    name: project.title,
    description: project.summary,
    datePublished: project.year,
    image: project.coverImageUrl.startsWith("http")
      ? project.coverImageUrl
      : `${baseUrl}${project.coverImageUrl}`,
    creator: {
      "@type": "Organization",
      name: config.companyName,
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <article>
        <section className="case-hero">
          <div className="container">
            <Link
              href="/projects"
              className="mono-meta"
              style={{ display: "inline-flex", alignItems: "center", gap: 6 }}
            >
              <ArrowLeft size={14} /> Back to all projects
            </Link>

            <h1 className="case-hero-title">{project.title}</h1>
            <p
              style={{
                fontSize: "1.125rem",
                color: "var(--ink-secondary)",
                maxWidth: "66ch",
                lineHeight: 1.65,
              }}
            >
              {project.summary}
            </p>

            <div className="case-meta-grid">
              <div>
                <div className="mono-meta">Category</div>
                <div style={{ fontWeight: 600, marginTop: 4 }}>{project.category}</div>
              </div>
              <div>
                <div className="mono-meta">Client</div>
                <div style={{ fontWeight: 600, marginTop: 4 }}>
                  {project.clientName || "Confidential"}
                </div>
              </div>
              <div>
                <div className="mono-meta">Year</div>
                <div style={{ fontWeight: 600, marginTop: 4 }}>{project.year}</div>
              </div>
              <div>
                <div className="mono-meta">Links</div>
                <div style={{ display: "flex", gap: 14, marginTop: 4, flexWrap: "wrap" }}>
                  {project.liveUrl ? (
                    <a
                      href={project.liveUrl}
                      target="_blank"
                      rel="noreferrer"
                      style={{
                        color: "var(--accent)",
                        fontWeight: 600,
                        display: "inline-flex",
                        alignItems: "center",
                        gap: 4,
                      }}
                    >
                      Live <ExternalLink size={13} />
                    </a>
                  ) : null}
                  {project.repoUrl ? (
                    <a
                      href={project.repoUrl}
                      target="_blank"
                      rel="noreferrer"
                      style={{
                        color: "var(--ink)",
                        fontWeight: 600,
                        display: "inline-flex",
                        alignItems: "center",
                        gap: 4,
                      }}
                    >
                      Source <ArrowUpRight size={14} />
                    </a>
                  ) : null}
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="section-tight" style={{ paddingBottom: 96 }}>
          <div className="container">
            <div className="case-cover">
              <img
                src={project.coverImageUrl || "/images/project-fintech-web.jpg"}
                alt={`${project.title} detailed view`}
                style={{ width: "100%", aspectRatio: "16 / 9", objectFit: "cover" }}
              />
            </div>

            <div className="case-content-grid">
              <div>
                {project.challenge ? (
                  <div className="case-section">
                    <h2>The Challenge</h2>
                    <p>{project.challenge}</p>
                  </div>
                ) : null}

                {project.solution ? (
                  <div className="case-section">
                    <h2>The Solution</h2>
                    <p>{project.solution}</p>
                  </div>
                ) : null}

                {project.impact ? (
                  <div className="case-section">
                    <h2>Outcome & Impact</h2>
                    <p>{project.impact}</p>
                  </div>
                ) : null}
              </div>

              <aside>
                {project.metrics && project.metrics.length > 0 ? (
                  <div className="case-sidebar-card">
                    <div className="mono-label" style={{ marginBottom: 12 }}>
                      Key Outcomes
                    </div>
                    <ul
                      style={{
                        listStyle: "none",
                        display: "flex",
                        flexDirection: "column",
                        gap: 10,
                      }}
                    >
                      {project.metrics.map((m) => (
                        <li
                          key={m}
                          style={{
                            fontWeight: 600,
                            paddingBottom: 10,
                            borderBottom: "1px solid var(--border)",
                          }}
                        >
                          {m}
                        </li>
                      ))}
                    </ul>
                  </div>
                ) : null}

                {project.techStack && project.techStack.length > 0 ? (
                  <div className="case-sidebar-card">
                    <div className="mono-label" style={{ marginBottom: 12 }}>
                      Stack & Disciplines
                    </div>
                    <div className="project-tags">
                      {project.techStack.map((tech) => (
                        <span key={tech} className="tag">
                          {tech}
                        </span>
                      ))}
                    </div>
                  </div>
                ) : null}

                <div
                  className="case-sidebar-card"
                  style={{ background: "var(--dark-bg)", color: "var(--dark-ink)", border: "none" }}
                >
                  <h3 style={{ color: "var(--dark-ink)", fontSize: "1.2rem", marginBottom: 8 }}>
                    Need something similar?
                  </h3>
                  <p style={{ color: "var(--dark-muted)", fontSize: "0.9rem", marginBottom: 18 }}>
                    Share your scope and get an engineering plan within 48 hours.
                  </p>
                  <Link href="/contact" className="btn btn-accent" style={{ width: "100%" }}>
                    Start a project
                  </Link>
                </div>
              </aside>
            </div>
          </div>
        </section>
      </article>
    </>
  );
}
