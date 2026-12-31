import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Check } from "lucide-react";
import { getSiteBundle } from "@/lib/content-service";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Services — Web, Mobile, AI Agents & Automation",
  description:
    "Explore transparent freelance engineering services including web development, app development, AI agentic workflows, and business automation.",
  alternates: { canonical: "/services" },
};

export default async function ServicesPage() {
  const { services } = await getSiteBundle();

  return (
    <section className="section">
      <div className="container">
        <div className="section-header">
          <div className="section-header-copy">
            <span className="mono-label">Services</span>
            <h1 className="section-title">Practical engineering built for outcomes.</h1>
            <p className="section-subtitle">
              Choose a focused sprint for a specific build or a flexible retainer to keep
              shipping across web, mobile, AI agents, and backend automation.
            </p>
          </div>
          <Link href="/contact" className="btn btn-primary">
            Request a proposal <ArrowRight size={16} />
          </Link>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
          {services.map((service, idx) => (
            <article key={service.id} className="admin-card" style={{ padding: 36 }}>
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "1.15fr 0.85fr",
                  gap: 40,
                  alignItems: "start",
                }}
              >
                <div>
                  <span className="mono-label">0{idx + 1} · {service.timeline}</span>
                  <h2 style={{ fontSize: "1.9rem", marginTop: 8 }}>{service.title}</h2>
                  <p
                    style={{
                      color: "var(--ink-secondary)",
                      marginTop: 12,
                      fontSize: "1.02rem",
                      lineHeight: 1.65,
                    }}
                  >
                    {service.summary}
                  </p>
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 20,
                      marginTop: 24,
                      flexWrap: "wrap",
                    }}
                  >
                    <div>
                      <div className="mono-meta">Starting at</div>
                      <div className="stat-value" style={{ fontSize: "1.65rem" }}>
                        {service.startingPrice}
                      </div>
                    </div>
                    <Link href="/contact" className="btn btn-secondary btn-sm">
                      Discuss {service.title}
                    </Link>
                  </div>
                </div>

                <div>
                  <div className="mono-meta" style={{ marginBottom: 12 }}>
                    Typical Deliverables
                  </div>
                  <ul
                    style={{
                      listStyle: "none",
                      display: "flex",
                      flexDirection: "column",
                      gap: 10,
                    }}
                  >
                    {(service.deliverables || []).map((item) => (
                      <li
                        key={item}
                        style={{
                          display: "flex",
                          alignItems: "flex-start",
                          gap: 10,
                          color: "var(--ink)",
                          fontSize: "0.95rem",
                        }}
                      >
                        <Check
                          size={16}
                          style={{ color: "var(--accent)", flexShrink: 0, marginTop: 4 }}
                        />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
