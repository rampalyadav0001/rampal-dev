"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, LayoutGrid, List } from "lucide-react";
import SpotlightCard from "@/components/SpotlightCard";
import type { ProjectItem } from "@/types/content";

export default function ProjectGrid({
  projects,
  showFilters = true,
  allowViewToggle = true,
}: {
  projects: ProjectItem[];
  showFilters?: boolean;
  allowViewToggle?: boolean;
}) {
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [viewMode, setViewMode] = useState<"grid" | "index">("grid");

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
      {(showFilters && categories.length > 2) || allowViewToggle ? (
        <div className="projects-toolbar">
          {showFilters && categories.length > 2 ? (
            <div className="filter-bar" role="group" aria-label="Filter projects by category">
              {categories.map((cat) => {
                const isActive = selectedCategory === cat;
                return (
                  <button
                    key={cat}
                    id={`filter-${cat.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`}
                    type="button"
                    className={`filter-pill${isActive ? " active" : ""}`}
                    onClick={() => setSelectedCategory(cat)}
                  >
                    {isActive ? (
                      <motion.span
                        layoutId="project-filter-bg"
                        className="filter-pill-bg"
                        transition={{ type: "spring", stiffness: 360, damping: 32 }}
                      />
                    ) : null}
                    {cat}
                  </button>
                );
              })}
            </div>
          ) : (
            <div />
          )}

          {allowViewToggle ? (
            <div className="view-toggle" role="group" aria-label="Switch project view">
              <button
                type="button"
                id="view-toggle-grid"
                className={viewMode === "grid" ? "active" : ""}
                onClick={() => setViewMode("grid")}
              >
                <LayoutGrid size={14} /> Grid
              </button>
              <button
                type="button"
                id="view-toggle-index"
                className={viewMode === "index" ? "active" : ""}
                onClick={() => setViewMode("index")}
              >
                <List size={14} /> Index
              </button>
            </div>
          ) : null}
        </div>
      ) : null}

      {filtered.length === 0 ? (
        <div className="admin-card" style={{ textAlign: "center", padding: 48 }}>
          <p style={{ color: "var(--ink-secondary)" }}>
            No published projects in this category yet.
          </p>
        </div>
      ) : viewMode === "grid" ? (
        <motion.div layout className="projects-grid">
          <AnimatePresence mode="popLayout">
            {filtered.map((project, idx) => (
              <motion.div
                key={project.id}
                layout
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.96 }}
                transition={{
                  duration: 0.42,
                  delay: Math.min(idx * 0.05, 0.2),
                  ease: [0.22, 1, 0.36, 1],
                }}
              >
                <SpotlightCard className="project-spotlight">
                  <Link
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
                </SpotlightCard>
              </motion.div>
            ))}
          </AnimatePresence>
        </motion.div>
      ) : (
        <motion.div
          className="projects-index"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.25 }}
        >
          {filtered.map((project) => (
            <Link
              key={project.id}
              href={`/projects/${project.slug}`}
              className="project-index-row"
            >
              <div className="project-index-thumb">
                <img
                  src={project.coverImageUrl || "/images/project-fintech-web.jpg"}
                  alt={`${project.title} preview`}
                  loading="lazy"
                />
              </div>
              <div>
                <h3 style={{ fontSize: "1.2rem" }}>{project.title}</h3>
                <p style={{ color: "var(--ink-muted)", fontSize: "0.875rem", marginTop: 4 }}>
                  {project.summary.slice(0, 95)}
                  {project.summary.length > 95 ? "…" : ""}
                </p>
              </div>
              <span className="project-category project-index-cat">{project.category}</span>
              <span className="mono-meta project-index-year">{project.year}</span>
              <ArrowUpRight size={18} style={{ color: "var(--accent)" }} />
            </Link>
          ))}
        </motion.div>
      )}
    </div>
  );
}
