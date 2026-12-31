"use client";

import { useState } from "react";
import { Send } from "lucide-react";

const SERVICE_OPTIONS = [
  "Web Development",
  "App Development",
  "AI Agentic Workflows",
  "Automation & Integrations",
  "Custom Backend / Consulting",
  "Other",
];

const BUDGET_OPTIONS = [
  "Under $1,500",
  "$1,500 – $4,000",
  "$4,000 – $10,000",
  "$10,000+",
  "Monthly Retainer",
];

export default function ContactForm({
  defaultService = "Web Development",
}: {
  defaultService?: string;
}) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [company, setCompany] = useState("");
  const [serviceInterest, setServiceInterest] = useState(defaultService);
  const [budgetRange, setBudgetRange] = useState("$1,500 – $4,000");
  const [timeline, setTimeline] = useState("2–4 weeks");
  const [message, setMessage] = useState("");
  const [website, setWebsite] = useState(""); // honeypot
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      const res = await fetch("/api/inquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          email,
          company,
          serviceInterest,
          budgetRange,
          timeline,
          message,
          website,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.error || "Could not submit your inquiry. Please try again.");
      }
      setSubmitted(true);
      setName("");
      setEmail("");
      setCompany("");
      setMessage("");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong while sending your message."
      );
    } finally {
      setSubmitting(false);
    }
  }

  if (submitted) {
    return (
      <div className="contact-card">
        <div className="alert alert-success" style={{ marginBottom: 20 }}>
          <strong>Inquiry received.</strong> Thank you for reaching out—we will review your
          project brief and respond with next steps within 1 business day.
        </div>
        <button
          type="button"
          className="btn btn-secondary"
          onClick={() => setSubmitted(false)}
        >
          Send another inquiry
        </button>
      </div>
    );
  }

  return (
    <form className="contact-card" onSubmit={handleSubmit} id="project-inquiry-form">
      <h2 style={{ fontSize: "1.6rem", marginBottom: 6 }}>Tell us about your project</h2>
      <p style={{ color: "var(--ink-secondary)", fontSize: "0.9375rem", marginBottom: 24 }}>
        Share your goal, timeline, and any links. You will receive a clear engineering plan
        and estimate within 48 hours.
      </p>

      {error ? (
        <div className="alert alert-error" role="alert" style={{ marginBottom: 18 }}>
          {error}
        </div>
      ) : null}

      <div className="form-grid">
        {/* Honeypot anti-spam field */}
        <div style={{ display: "none" }} aria-hidden="true">
          <label htmlFor="contact-website">Website</label>
          <input
            id="contact-website"
            name="website"
            value={website}
            onChange={(e) => setWebsite(e.target.value)}
            tabIndex={-1}
            autoComplete="off"
          />
        </div>

        <div className="form-field">
          <label className="form-label" htmlFor="inquiry-name">
            Full name *
          </label>
          <input
            id="inquiry-name"
            className="form-input"
            required
            maxLength={100}
            placeholder="Your name"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        </div>

        <div className="form-field">
          <label className="form-label" htmlFor="inquiry-email">
            Work email *
          </label>
          <input
            id="inquiry-email"
            type="email"
            className="form-input"
            required
            maxLength={160}
            placeholder="you@company.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </div>

        <div className="form-field">
          <label className="form-label" htmlFor="inquiry-company">
            Company or brand
          </label>
          <input
            id="inquiry-company"
            className="form-input"
            maxLength={120}
            placeholder="Optional"
            value={company}
            onChange={(e) => setCompany(e.target.value)}
          />
        </div>

        <div className="form-field">
          <label className="form-label" htmlFor="inquiry-service">
            Service needed
          </label>
          <select
            id="inquiry-service"
            className="form-select"
            value={serviceInterest}
            onChange={(e) => setServiceInterest(e.target.value)}
          >
            {SERVICE_OPTIONS.map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </select>
        </div>

        <div className="form-field">
          <label className="form-label" htmlFor="inquiry-budget">
            Estimated budget
          </label>
          <select
            id="inquiry-budget"
            className="form-select"
            value={budgetRange}
            onChange={(e) => setBudgetRange(e.target.value)}
          >
            {BUDGET_OPTIONS.map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </select>
        </div>

        <div className="form-field">
          <label className="form-label" htmlFor="inquiry-timeline">
            Target timeline
          </label>
          <input
            id="inquiry-timeline"
            className="form-input"
            maxLength={60}
            placeholder="e.g., 4 weeks, ASAP, Q1"
            value={timeline}
            onChange={(e) => setTimeline(e.target.value)}
          />
        </div>

        <div className="form-field full">
          <label className="form-label" htmlFor="inquiry-message">
            Project brief *
          </label>
          <textarea
            id="inquiry-message"
            className="form-textarea"
            required
            maxLength={3000}
            placeholder="Describe what you want to build, automate, or improve..."
            value={message}
            onChange={(e) => setMessage(e.target.value)}
          />
        </div>
      </div>

      <button
        id="inquiry-submit-btn"
        type="submit"
        className="btn btn-primary"
        disabled={submitting}
        style={{ marginTop: 22 }}
      >
        <Send size={16} />
        {submitting ? "Sending brief..." : "Send project brief"}
      </button>
    </form>
  );
}
