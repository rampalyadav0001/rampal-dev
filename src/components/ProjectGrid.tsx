"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { ArrowUpRight } from "lucide-react";
import type { ProjectItem } from "@/types/content";

export default function ProjectGrid({
  projects,
  showFilters = true,
}: {
  projects: ProjectItem[];
  showFilters?: boolean;
}) {
  const [selectedCategory, setSelectedCategory] = useState<string>("All");

  const categories = useMemo(() => {
    const set = new Set<string>(projects.map((p) => p.category));
    return ["All", ...Array.from(set)];
  }, [projects]);

  const filtered = useMemo(() => {
    if (selectedCategory === "All") return projects;
    return projects.filter((p) => p.category === selectedCategory);
  }, [projects, selectedCategory]);

  return (
    <div>
      {showFilters && categories.length > 2 ? (
        <div className="filter-bar" role="group" aria-label="Filter projects by category">
          {categories.map((cat) => (
            <button
              key={cat}
              id={`filter-${cat.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`}
              type="button"
              className={`filter-pill${selectedCategory === cat ? " active" : ""}`}
              onClick={() => setSelectedCategory(cat)}
            >
              {cat}
            </button>
          ))}
        </div>
      ) : null}

      {filtered.length === 0 ? (
        <div className="admin-card" style={{ textAlign: "center", padding: 48 }}>
          <p style={{ color: "var(--ink-secondary)" }}>
            No published projects in this category yet.
          </p>
        </div>
      ) : (
        <div className="projects-grid">
          {filtered.map((project) => (
            <Link
              key={project.id}
              href={`/projects/${project.slug}`}
              className="project-card"
              id={`project-card-${project.slug}`}
            >
              <div className="project-thumb">
                <img
                  src={project.coverImageUrl || "/images/project-fintech-web.jpg"}
                  alt={`${project.title} showcase`}
                  loading="lazy"
                />
              </div>
              <div className="project-body">
                <div className="project-meta-row">
                  <span className="project-category">{project.category}</span>
                  <span className="mono-meta">{project.year}</span>
                </div>
                <h3 className="project-title">{project.title}</h3>
                <p className="project-summary">{project.summary}</p>
                <div className="project-tags">
                  {(project.techStack || []).slice(0, 4).map((tech) => (
                    <span key={tech} className="tag">
                      {tech}
                    </span>
                  ))}
                </div>
                <span className="project-footer-link">
                  View case study <ArrowUpRight size={15} />
                </span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
