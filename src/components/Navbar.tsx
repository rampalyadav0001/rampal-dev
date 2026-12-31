"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Menu, X } from "lucide-react";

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
          <Link href="/admin" className="nav-link" id="nav-admin-link">
            Admin
          </Link>
          <Link href="/contact" className="btn btn-primary btn-sm" id="nav-cta-btn">
            Start a project
          </Link>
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

      <div className={`mobile-menu${open ? " open" : ""}`}>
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
        <Link
          href="/contact"
          className="btn btn-primary"
          style={{ width: "100%" }}
          onClick={() => setOpen(false)}
        >
          Start a project
        </Link>
      </div>
    </header>
  );
}
