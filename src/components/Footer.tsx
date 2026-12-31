import Link from "next/link";
import { resolveSocialLinks, SocialIcon } from "@/components/SocialIcon";
import type { SiteConfig } from "@/types/content";

export default function Footer({ config }: { config: SiteConfig }) {
  const socials = resolveSocialLinks(config);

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
                lineHeight: 1.62,
              }}
            >
              {config.tagline}
            </p>
            <p className="mono-meta" style={{ marginTop: 14 }}>
              {config.location}
            </p>
            {socials.length > 0 ? (
              <div className="social-strip" style={{ marginTop: 18 }}>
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
              {config.contactPhone ? <li>{config.contactPhone}</li> : null}
              {socials.map((soc) => (
                <li key={soc.id}>
                  <a
                    href={soc.url}
                    target={soc.url.startsWith("mailto:") ? undefined : "_blank"}
                    rel={soc.url.startsWith("mailto:") ? undefined : "noreferrer"}
                    style={{ display: "inline-flex", alignItems: "center", gap: 8 }}
                  >
                    <SocialIcon iconKey={soc.iconKey} size={15} />
                    <span>{soc.label || soc.platform}</span>
                  </a>
                </li>
              ))}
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
