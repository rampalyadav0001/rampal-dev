"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowDown, ArrowRight, ArrowUpRight } from "lucide-react";
import MagneticButton from "@/components/MagneticButton";
import { SocialIcon } from "@/components/SocialIcon";
import type { ProjectItem, SiteConfig, SocialLinkItem } from "@/types/content";

const FOCUS_LABELS = [
  "Web Platforms",
  "Mobile Apps",
  "AI Agentic Workflows",
  "Business Automation",
];

export default function InteractiveHero({
  config,
  projects,
  socials,
}: {
  config: SiteConfig;
  projects: ProjectItem[];
  socials: SocialLinkItem[];
}) {
  const deck = projects.slice(0, 4);
  const [activeDeckIdx, setActiveDeckIdx] = useState(0);
  const [focusIdx, setFocusIdx] = useState(0);

  useEffect(() => {
    const focusTimer = window.setInterval(() => {
      setFocusIdx((i) => (i + 1) % FOCUS_LABELS.length);
    }, 2800);
    return () => window.clearInterval(focusTimer);
  }, []);

  useEffect(() => {
    if (deck.length <= 1) return;
    const deckTimer = window.setInterval(() => {
      setActiveDeckIdx((i) => (i + 1) % deck.length);
    }, 4200);
    return () => window.clearInterval(deckTimer);
  }, [deck.length]);

  const activeProject = deck[activeDeckIdx];
  const headlineWords = config.heroHeadline.split(" ");

  return (
    <section className="hero-v3">
      <div className="container hero-v3-container">
        <div className="hero-v3-grid">
          <div className="hero-v3-copy">
            {config.availableForWork && config.availabilityText ? (
              <motion.div
                className="hero-status-line"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
              >
                <span className="hero-pulse-dot" aria-hidden="true" />
                <span>{config.availabilityText}</span>
              </motion.div>
            ) : null}

            <h1 className="hero-v3-title" aria-label={config.heroHeadline}>
              {headlineWords.map((word, idx) => (
                <span key={`${word}-${idx}`} className="word-mask">
                  <motion.span
                    className="word-inner"
                    initial={{ y: "108%", opacity: 0 }}
                    animate={{ y: "0%", opacity: 1 }}
                    transition={{
                      duration: 0.62,
                      delay: 0.04 + idx * 0.045,
                      ease: [0.22, 1, 0.36, 1],
                    }}
                  >
                    {word}
                  </motion.span>
                </span>
              ))}
            </h1>

            <motion.div
              className="hero-focus-row"
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.28 }}
            >
              <span className="mono-meta">Engineering</span>
              <div className="hero-focus-window">
                <AnimatePresence mode="wait">
                  <motion.span
                    key={FOCUS_LABELS[focusIdx]}
                    className="hero-focus-word"
                    initial={{ y: 20, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    exit={{ y: -20, opacity: 0 }}
                    transition={{ duration: 0.34, ease: [0.22, 1, 0.36, 1] }}
                  >
                    {FOCUS_LABELS[focusIdx]}
                  </motion.span>
                </AnimatePresence>
              </div>
            </motion.div>

            <motion.p
              className="hero-v3-sub"
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.36 }}
            >
              {config.tagline}
            </motion.p>

            <motion.div
              className="hero-ctas"
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.44 }}
            >
              <MagneticButton href="/contact" className="btn btn-accent" id="hero-primary-cta">
                {config.primaryCtaLabel} <ArrowRight size={16} />
              </MagneticButton>
              <MagneticButton href="/projects" className="btn btn-secondary" id="hero-secondary-cta">
                {config.secondaryCtaLabel}
              </MagneticButton>
            </motion.div>

            {socials.length > 0 ? (
              <motion.div
                className="social-strip"
                style={{ marginTop: 26 }}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.5, delay: 0.54 }}
              >
                {socials.slice(0, 6).map((soc) => (
                  <a
                    key={soc.id}
                    href={soc.url}
                    target={soc.url.startsWith("mailto:") ? undefined : "_blank"}
                    rel={soc.url.startsWith("mailto:") ? undefined : "noreferrer"}
                    className="social-icon-only"
                    aria-label={soc.label || soc.platform}
                    title={soc.label || soc.platform}
                  >
                    <SocialIcon iconKey={soc.iconKey} size={16} />
                  </a>
                ))}
              </motion.div>
            ) : null}
          </div>

          {/* Interactive Floating Showcase Deck */}
          <motion.div
            className="hero-deck-wrap"
            initial={{ opacity: 0, y: 24, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.72, delay: 0.22, ease: [0.22, 1, 0.36, 1] }}
          >
            {activeProject ? (
              <div className="hero-deck-card">
                <div className="hero-deck-chrome">
                  <div className="hero-deck-dots" aria-hidden="true">
                    <span />
                    <span />
                    <span />
                  </div>
                  <span className="mono-meta">
                    {String(activeDeckIdx + 1).padStart(2, "0")} /{" "}
                    {String(deck.length).padStart(2, "0")}
                  </span>
                </div>

                <Link
                  href={`/projects/${activeProject.slug}`}
                  className="hero-deck-media"
                  aria-label={`Open ${activeProject.title}`}
                >
                  <AnimatePresence mode="wait">
                    <motion.img
                      key={activeProject.id}
                      src={activeProject.coverImageUrl || config.heroImageUrl}
                      alt={activeProject.title}
                      initial={{ opacity: 0, scale: 1.05 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.98 }}
                      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                    />
                  </AnimatePresence>
                </Link>

                <div className="hero-deck-meta">
                  <div style={{ minWidth: 0 }}>
                    <div className="project-category">{activeProject.category}</div>
                    <div className="hero-deck-title">{activeProject.title}</div>
                  </div>
                  <Link
                    href={`/projects/${activeProject.slug}`}
                    className="icon-btn"
                    aria-label="Open case study"
                  >
                    <ArrowUpRight size={16} />
                  </Link>
                </div>

                {deck.length > 1 ? (
                  <div className="hero-deck-selectors" role="tablist" aria-label="Preview project">
                    {deck.map((item, idx) => (
                      <button
                        key={item.id}
                        type="button"
                        role="tab"
                        aria-selected={idx === activeDeckIdx}
                        aria-label={`Show ${item.title}`}
                        className={`deck-bar-btn${idx === activeDeckIdx ? " active" : ""}`}
                        onClick={() => setActiveDeckIdx(idx)}
                      >
                        <span className="deck-bar-fill" />
                      </button>
                    ))}
                  </div>
                ) : null}
              </div>
            ) : null}
          </motion.div>
        </div>

        {/* Minimal Proof Metrics Strip */}
        <motion.div
          className="hero-v3-stats"
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, delay: 0.58 }}
        >
          {(config.stats || []).map((stat) => (
            <div key={stat.label}>
              <div className="stat-value">{stat.value}</div>
              <div className="stat-label">{stat.label}</div>
            </div>
          ))}
        </motion.div>

        <motion.a
          href="#services"
          className="hero-scroll-cue"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.85, duration: 0.5 }}
        >
          <span>Scroll to explore</span>
          <motion.span
            animate={{ y: [0, 5, 0] }}
            transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
          >
            <ArrowDown size={14} />
          </motion.span>
        </motion.a>
      </div>
    </section>
  );
}
