"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { MessageSquarePlus, Star, X } from "lucide-react";
import type { TestimonialItem } from "@/types/content";

export default function TestimonialSection({
  testimonials,
  eyebrow,
  title,
  subtitle,
}: {
  testimonials: TestimonialItem[];
  eyebrow: string;
  title: string;
  subtitle: string;
}) {
  const [modalOpen, setModalOpen] = useState(false);
  const [authorName, setAuthorName] = useState("");
  const [authorRole, setAuthorRole] = useState("");
  const [company, setCompany] = useState("");
  const [projectTitle, setProjectTitle] = useState("");
  const [rating, setRating] = useState(5);
  const [quote, setQuote] = useState("");
  const [website, setWebsite] = useState(""); // honeypot
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const res = await fetch("/api/testimonials", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          authorName,
          authorRole,
          company,
          projectTitle,
          rating,
          quote,
          website,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.error || "Could not submit your testimonial.");
      }
      setDone(true);
      setAuthorName("");
      setAuthorRole("");
      setCompany("");
      setProjectTitle("");
      setQuote("");
      setRating(5);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="section" id="testimonials">
      <div className="container">
        <div className="section-header">
          <div className="section-header-copy">
            <span className="mono-label">{eyebrow}</span>
            <h2 className="section-title">{title}</h2>
            {subtitle ? <p className="section-subtitle">{subtitle}</p> : null}
          </div>
          <button
            id="open-testimonial-modal-btn"
            type="button"
            className="btn btn-secondary"
            onClick={() => {
              setDone(false);
              setError(null);
              setModalOpen(true);
            }}
          >
            <MessageSquarePlus size={16} /> Share your review
          </button>
        </div>

        <div className="testimonials-grid">
          {testimonials.map((t, idx) => (
            <motion.article
              key={t.id}
              className="testimonial-card"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: "some" }}
              transition={{ duration: 0.48, delay: idx * 0.06, ease: [0.22, 1, 0.36, 1] }}
              whileHover={{ y: -4 }}
            >
              <div>
                <div className="rating-row" aria-label={`${t.rating || 5} out of 5 stars`}>
                  {Array.from({ length: 5 }).map((_, starIdx) => (
                    <Star
                      key={starIdx}
                      size={14}
                      fill={starIdx < (t.rating || 5) ? "currentColor" : "none"}
                    />
                  ))}
                </div>
                <p className="testimonial-quote">&ldquo;{t.quote}&rdquo;</p>
              </div>
              <div className="testimonial-footer">
                <div>
                  <div className="testimonial-author">{t.authorName}</div>
                  <div className="testimonial-role">
                    {t.authorRole}
                    {t.authorRole ? ", " : ""}
                    {t.company}
                  </div>
                </div>
                {t.projectTitle ? (
                  <span className="mono-meta">{t.projectTitle}</span>
                ) : null}
              </div>
            </motion.article>
          ))}
        </div>
      </div>

      <AnimatePresence>
        {modalOpen ? (
          <motion.div
            className="modal-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setModalOpen(false)}
          >
            <motion.div
              className="modal-card"
              role="dialog"
              aria-modal="true"
              aria-labelledby="testimonial-modal-title"
              initial={{ opacity: 0, scale: 0.94, y: 18 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 12 }}
              transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
              onClick={(e) => e.stopPropagation()}
            >
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: 12,
                  marginBottom: 18,
                }}
              >
                <div>
                  <span className="mono-label">Public Review</span>
                  <h3 id="testimonial-modal-title" style={{ fontSize: "1.45rem", marginTop: 4 }}>
                    Share your experience
                  </h3>
                </div>
                <button
                  type="button"
                  className="icon-btn"
                  aria-label="Close modal"
                  onClick={() => setModalOpen(false)}
                >
                  <X size={16} />
                </button>
              </div>

              {done ? (
                <div>
                  <div className="alert alert-success" style={{ marginBottom: 18 }}>
                    <strong>Thank you!</strong> Your testimonial was received and will
                    appear publicly after quick review in the studio admin panel.
                  </div>
                  <button
                    type="button"
                    className="btn btn-primary"
                    onClick={() => setModalOpen(false)}
                  >
                    Done
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} id="public-testimonial-form">
                  {error ? (
                    <div className="alert alert-error" role="alert" style={{ marginBottom: 14 }}>
                      {error}
                    </div>
                  ) : null}

                  <div style={{ display: "none" }} aria-hidden="true">
                    <input
                      value={website}
                      onChange={(e) => setWebsite(e.target.value)}
                      tabIndex={-1}
                      autoComplete="off"
                    />
                  </div>

                  <div className="form-grid">
                    <div className="form-field">
                      <label className="form-label" htmlFor="pub-t-name">
                        Your name *
                      </label>
                      <input
                        id="pub-t-name"
                        className="form-input"
                        required
                        maxLength={80}
                        placeholder="Alex Sharma"
                        value={authorName}
                        onChange={(e) => setAuthorName(e.target.value)}
                      />
                    </div>
                    <div className="form-field">
                      <label className="form-label" htmlFor="pub-t-company">
                        Company / Team *
                      </label>
                      <input
                        id="pub-t-company"
                        className="form-input"
                        required
                        maxLength={80}
                        placeholder="Acme Studio"
                        value={company}
                        onChange={(e) => setCompany(e.target.value)}
                      />
                    </div>
                    <div className="form-field">
                      <label className="form-label" htmlFor="pub-t-role">
                        Your role
                      </label>
                      <input
                        id="pub-t-role"
                        className="form-input"
                        maxLength={80}
                        placeholder="Founder, PM, CTO..."
                        value={authorRole}
                        onChange={(e) => setAuthorRole(e.target.value)}
                      />
                    </div>
                    <div className="form-field">
                      <label className="form-label" htmlFor="pub-t-project">
                        Project worked on
                      </label>
                      <input
                        id="pub-t-project"
                        className="form-input"
                        maxLength={120}
                        placeholder="Optional"
                        value={projectTitle}
                        onChange={(e) => setProjectTitle(e.target.value)}
                      />
                    </div>
                    <div className="form-field full">
                      <span className="form-label">Rating</span>
                      <div style={{ display: "flex", gap: 6, marginTop: 4 }}>
                        {[1, 2, 3, 4, 5].map((value) => (
                          <button
                            key={value}
                            type="button"
                            className={`star-btn${rating >= value ? " active" : ""}`}
                            aria-label={`Rate ${value} stars`}
                            onClick={() => setRating(value)}
                          >
                            <Star size={18} fill={rating >= value ? "currentColor" : "none"} />
                          </button>
                        ))}
                      </div>
                    </div>
                    <div className="form-field full">
                      <label className="form-label" htmlFor="pub-t-quote">
                        Your testimonial *
                      </label>
                      <textarea
                        id="pub-t-quote"
                        className="form-textarea"
                        required
                        maxLength={800}
                        placeholder="Share what we built together and how the experience felt..."
                        value={quote}
                        onChange={(e) => setQuote(e.target.value)}
                      />
                    </div>
                  </div>

                  <div style={{ display: "flex", gap: 10, marginTop: 20 }}>
                    <button
                      id="pub-t-submit-btn"
                      type="submit"
                      className="btn btn-accent"
                      disabled={submitting}
                    >
                      {submitting ? "Submitting..." : "Submit testimonial"}
                    </button>
                    <button
                      type="button"
                      className="btn btn-secondary"
                      onClick={() => setModalOpen(false)}
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              )}
            </motion.div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </section>
  );
}
