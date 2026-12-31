"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Menu, X } from "lucide-react";
import { ScrollProgressBar } from "@/components/MotionPrimitives";
import ThemeToggle from "@/components/ThemeToggle";

const NAV_ITEMS = [
  { href: "/projects", label: "Work" },
  { href: "/services", label: "Services" },
  { href: "/#workflows", label: "AI Workflows" },
  { href: "/#about", label: "About" },
  { href: "/contact", label: "Contact" },
];

export default function Navbar({ companyName = "rampal.dev" }: { companyName?: string }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  return (
    <header className="site-header">
      <div className="container nav-inner">
        <Link href="/" className="brand-mark" id="brand-logo">
          <span className="brand-glyph" aria-hidden="true">
            r/
          </span>
          <span>{companyName}</span>
        </Link>

        <nav aria-label="Primary navigation">
          <ul className="nav-links">
            {NAV_ITEMS.map((item) => {
              const isActive =
                item.href !== "/" &&
                !item.href.startsWith("/#") &&
                pathname.startsWith(item.href);
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className={`nav-link${isActive ? " active" : ""}`}
                  >
                    {item.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="nav-actions">
          <ThemeToggle />
          <Link href="/admin" className="nav-link" id="nav-admin-link">
            Admin
          </Link>
          <Link href="/contact" className="btn btn-primary btn-sm" id="nav-cta-btn">
            Start a project
          </Link>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <div className="mobile-theme-wrap" style={{ display: "none" }}>
            <ThemeToggle />
          </div>
          <button
            type="button"
            className="nav-toggle"
            id="mobile-menu-toggle"
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            onClick={() => setOpen((v) => !v)}
          >
            {open ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </div>

      <ScrollProgressBar />

      <AnimatePresence>
        {open ? (
          <motion.div
            className="mobile-menu"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
          >
            <ul>
              {NAV_ITEMS.map((item) => (
                <li key={item.href}>
                  <Link href={item.href} onClick={() => setOpen(false)}>
                    {item.label}
                  </Link>
                </li>
              ))}
              <li>
                <Link href="/admin" onClick={() => setOpen(false)}>
                  Admin Panel
                </Link>
              </li>
            </ul>
            <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
              <ThemeToggle />
              <Link
                href="/contact"
                className="btn btn-accent"
                style={{ flex: 1 }}
                onClick={() => setOpen(false)}
              >
                Start a project
              </Link>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </header>
  );
}
