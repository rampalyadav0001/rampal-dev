import type { Metadata } from "next";
import ContactForm from "@/components/ContactForm";
import FaqAccordion from "@/components/FaqAccordion";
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

  return (
    <section className="section">
      <div className="container">
        <div className="contact-layout">
          <div>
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

              <div>
                <div className="mono-meta">Availability</div>
                <div style={{ fontWeight: 600, marginTop: 2 }}>{config.availabilityText}</div>
              </div>

              <div>
                <div className="mono-meta">Location</div>
                <div style={{ fontWeight: 600, marginTop: 2 }}>{config.location}</div>
              </div>
            </div>
          </div>

          <ContactForm />
        </div>

        {faqs.length > 0 ? (
          <div style={{ marginTop: 96, maxWidth: 880 }}>
            <span className="mono-label">FAQ</span>
            <h2 className="section-title" style={{ marginBottom: 24 }}>
              Before you reach out.
            </h2>
            <FaqAccordion faqs={faqs} />
          </div>
        ) : null}
      </div>
    </section>
  );
}
