import type { Metadata } from "next";
import ProjectGrid from "@/components/ProjectGrid";
import { getSiteBundle } from "@/lib/content-service";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Selected Work & Case Studies",
  description:
    "Explore web applications, mobile apps, AI agentic workflows, and business automation case studies delivered by rampal.dev.",
  alternates: { canonical: "/projects" },
};

export default async function ProjectsPage() {
  const { projects } = await getSiteBundle();

  return (
    <section className="section">
      <div className="container">
        <div className="section-header" style={{ marginBottom: 36 }}>
          <div className="section-header-copy">
            <span className="mono-label">Portfolio</span>
            <h1 className="section-title">Selected work & shipped systems.</h1>
            <p className="section-subtitle">
              Filter by capability to inspect case studies across web platforms, mobile
              apps, AI agentic workflows, and enterprise automation.
            </p>
          </div>
        </div>

        <ProjectGrid projects={projects} showFilters />
      </div>
    </section>
  );
}
