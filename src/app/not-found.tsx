import Link from "next/link";

export default function NotFound() {
  return (
    <section className="section">
      <div className="container" style={{ maxWidth: 620, textAlign: "center" }}>
        <div className="mono-label">404 · Not Found</div>
        <h1 style={{ fontSize: "clamp(2.2rem, 4vw, 3.2rem)", marginTop: 12 }}>
          This page could not be found
        </h1>
        <p style={{ color: "var(--ink-secondary)", marginTop: 16, marginBottom: 28 }}>
          The project or page you requested may have been moved, renamed, or unpublished.
        </p>
        <div style={{ display: "flex", gap: 12, justifyContent: "center", flexWrap: "wrap" }}>
          <Link href="/" className="btn btn-primary">
            Back to home
          </Link>
          <Link href="/projects" className="btn btn-secondary">
            Browse projects
          </Link>
        </div>
      </div>
    </section>
  );
}
