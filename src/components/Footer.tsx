import Link from "next/link";
import type { SiteConfig } from "@/types/content";

export default function Footer({ config }: { config: SiteConfig }) {
  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-grid">
          <div>
            <Link href="/" className="brand-mark">
              <span className="brand-glyph" aria-hidden="true">
                r/
              </span>
              <span>{config.companyName}</span>
            </Link>
            <p
              style={{
                marginTop: 14,
                fontSize: "0.9375rem",
                color: "var(--ink-secondary)",
                maxWidth: "36ch",
                lineHeight: 1.6,
              }}
            >
              {config.tagline}
            </p>
            <p className="mono-meta" style={{ marginTop: 14 }}>
              {config.location}
            </p>
          </div>

          <div>
            <div className="footer-heading">Navigation</div>
            <ul className="footer-links">
              <li>
                <Link href="/">Home</Link>
              </li>
              <li>
                <Link href="/projects">Selected Work</Link>
              </li>
              <li>
                <Link href="/services">Services</Link>
              </li>
              <li>
                <Link href="/contact">Start a Project</Link>
              </li>
            </ul>
          </div>

          <div>
            <div className="footer-heading">Capabilities</div>
            <ul className="footer-links">
              <li>
                <Link href="/services">Web Development</Link>
              </li>
              <li>
                <Link href="/services">App Development</Link>
              </li>
              <li>
                <Link href="/#workflows">AI Agentic Workflows</Link>
              </li>
              <li>
                <Link href="/services">Automation & APIs</Link>
              </li>
            </ul>
          </div>

          <div>
            <div className="footer-heading">Connect</div>
            <ul className="footer-links">
              <li>
                <a href={`mailto:${config.contactEmail}`}>{config.contactEmail}</a>
              </li>
              {config.githubUrl ? (
                <li>
                  <a href={config.githubUrl} target="_blank" rel="noreferrer">
                    GitHub
                  </a>
                </li>
              ) : null}
              {config.linkedinUrl ? (
                <li>
                  <a href={config.linkedinUrl} target="_blank" rel="noreferrer">
                    LinkedIn
                  </a>
                </li>
              ) : null}
              {config.xUrl ? (
                <li>
                  <a href={config.xUrl} target="_blank" rel="noreferrer">
                    X / Twitter
                  </a>
                </li>
              ) : null}
            </ul>
          </div>
        </div>

        <div className="footer-bottom">
          <span>
            © {new Date().getFullYear()} {config.companyName}. All rights reserved.
          </span>
          <div style={{ display: "flex", gap: 20 }}>
            <Link href="/sitemap.xml">Sitemap</Link>
            <Link href="/admin">Admin</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
