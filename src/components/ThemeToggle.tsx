"use client";

import { useEffect, useState } from "react";
import { Moon, Sun } from "lucide-react";

export default function ThemeToggle() {
  const [theme, setTheme] = useState<"dark" | "light">("dark");
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const current =
      document.documentElement.getAttribute("data-theme") === "light" ? "light" : "dark";
    setTheme(current);
    setMounted(true);
  }, []);

  function toggleTheme() {
    const next = theme === "dark" ? "light" : "dark";
    setTheme(next);
    document.documentElement.setAttribute("data-theme", next);
    try {
      window.localStorage.setItem("rampal-theme", next);
    } catch {
      // ignore storage restrictions
    }
  }

  return (
    <button
      id="theme-toggle-btn"
      type="button"
      className="icon-btn"
      onClick={toggleTheme}
      aria-label={
        mounted
          ? `Switch to ${theme === "dark" ? "light" : "dark"} theme`
          : "Toggle color theme"
      }
      title={theme === "dark" ? "Light mode" : "Dark mode"}
    >
      {mounted && theme === "light" ? <Moon size={16} /> : <Sun size={16} />}
    </button>
  );
}
