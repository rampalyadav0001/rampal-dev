import type { Metadata } from "next";
import ContactForm from "@/components/ContactForm";
import FaqAccordion from "@/components/FaqAccordion";
import { Reveal } from "@/components/MotionPrimitives";
import { resolveSocialLinks, SocialIcon } from "@/components/SocialIcon";
import { getSiteBundle } from "@/lib/content-service";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Contact & Start a Project",
  description:
    "Send your project brief to rampal.dev for web development, app development, AI agentic workflows, or automation engineering.",
  alternates: { canonical: "/contact" },
};

export default async function ContactPage() {
  const { config, faqs } = await getSiteBundle();
  const socials = resolveSocialLinks(config);

  return (
    <section className="section">
      <div className="container">
        <div className="contact-layout">
          <Reveal>
            <span className="mono-label">Contact</span>
            <h1 className="section-title" style={{ marginTop: 10 }}>
              Let&apos;s scope your next build.
            </h1>
            <p className="section-subtitle">
              Whether you need a high-converting website, a mobile app, an AI agentic
              workflow, or custom backend automation—share the outcome you are aiming for.
            </p>

            <div
              style={{
                marginTop: 36,
                paddingTop: 28,
                borderTop: "1px solid var(--border)",
                display: "flex",
                flexDirection: "column",
                gap: 20,
              }}
            >
              <div>
                <div className="mono-meta">Direct email</div>
                <a
                  href={`mailto:${config.contactEmail}`}
                  style={{ fontSize: "1.125rem", fontWeight: 600, color: "var(--accent)" }}
                >
                  {config.contactEmail}
                </a>
              </div>

              {config.contactPhone ? (
                <div>
                  <div className="mono-meta">Phone / WhatsApp</div>
                  <div style={{ fontWeight: 600, marginTop: 2 }}>{config.contactPhone}</div>
                </div>
              ) : null}

              <div>
                <div className="mono-meta">Availability</div>
                <div style={{ fontWeight: 600, marginTop: 2 }}>{config.availabilityText}</div>
              </div>

              <div>
                <div className="mono-meta">Location</div>
                <div style={{ fontWeight: 600, marginTop: 2 }}>{config.location}</div>
              </div>

              {socials.length > 0 ? (
                <div>
                  <div className="mono-meta" style={{ marginBottom: 10 }}>
                    Social Profiles
                  </div>
                  <div className="social-strip">
                    {socials.map((soc) => (
                      <a
                        key={soc.id}
                        href={soc.url}
                        target={soc.url.startsWith("mailto:") ? undefined : "_blank"}
                        rel={soc.url.startsWith("mailto:") ? undefined : "noreferrer"}
                        className="social-link-btn"
                      >
                        <SocialIcon iconKey={soc.iconKey} size={15} />
                        <span>{soc.label || soc.platform}</span>
                      </a>
                    ))}
                  </div>
                </div>
              ) : null}
            </div>
          </Reveal>

          <Reveal delay={0.1}>
            <ContactForm />
          </Reveal>
        </div>

        {faqs.length > 0 ? (
          <div style={{ marginTop: 96, maxWidth: 900 }}>
            <Reveal>
              <span className="mono-label">{config.faqEyebrow || "FAQ"}</span>
              <h2 className="section-title" style={{ marginBottom: 24 }}>
                {config.faqTitle || "Before you reach out."}
              </h2>
            </Reveal>
            <FaqAccordion faqs={faqs} />
          </div>
        ) : null}
      </div>
    </section>
  );
}
