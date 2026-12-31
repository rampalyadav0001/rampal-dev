"use client";

import { useEffect, useRef } from "react";

interface NodePoint {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  alpha: number;
}

interface Ripple {
  x: number;
  y: number;
  radius: number;
  alpha: number;
}

interface Orb {
  x: number;
  y: number;
  r: number;
  vx: number;
  vy: number;
  hue: "teal" | "slate";
}

export default function InteractiveBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let rafId = 0;
    let width = 0;
    let height = 0;
    let dpr = 1;
    let isDark = document.documentElement.getAttribute("data-theme") !== "light";

    const pointer = {
      x: -9999,
      y: -9999,
      tx: -9999,
      ty: -9999,
      active: false,
    };

    const nodes: NodePoint[] = [];
    const ripples: Ripple[] = [];
    const orbs: Orb[] = [];

    function initScene() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas!.width = Math.floor(width * dpr);
      canvas!.height = Math.floor(height * dpr);
      canvas!.style.width = `${width}px`;
      canvas!.style.height = `${height}px`;
      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);

      // Adaptive particle count keeps mobile butter-smooth
      const targetCount = Math.max(26, Math.min(68, Math.floor((width * height) / 22000)));
      nodes.length = 0;
      for (let i = 0; i < targetCount; i++) {
        nodes.push({
          x: Math.random() * width,
          y: Math.random() * height,
          vx: (Math.random() - 0.5) * 0.34,
          vy: (Math.random() - 0.5) * 0.34,
          r: 1.1 + Math.random() * 1.5,
          alpha: 0.25 + Math.random() * 0.45,
        });
      }

      orbs.length = 0;
      orbs.push(
        {
          x: width * 0.18,
          y: height * 0.22,
          r: Math.max(280, width * 0.34),
          vx: 0.14,
          vy: 0.08,
          hue: "teal",
        },
        {
          x: width * 0.82,
          y: height * 0.34,
          r: Math.max(260, width * 0.3),
          vx: -0.1,
          vy: 0.11,
          hue: "slate",
        },
        {
          x: width * 0.54,
          y: height * 0.86,
          r: Math.max(240, width * 0.28),
          vx: 0.09,
          vy: -0.09,
          hue: "teal",
        }
      );
    }

    function drawFrame() {
      if (!ctx) return;
      ctx.clearRect(0, 0, width, height);

      // Smooth pointer damping
      if (pointer.active) {
        pointer.x += (pointer.tx - pointer.x) * 0.12;
        pointer.y += (pointer.ty - pointer.y) * 0.12;
      }

      // 1. Subtle drifting ambient volumetric orbs
      for (const orb of orbs) {
        if (!prefersReduced) {
          orb.x += orb.vx;
          orb.y += orb.vy;
          if (orb.x < -orb.r * 0.3 || orb.x > width + orb.r * 0.3) orb.vx *= -1;
          if (orb.y < -orb.r * 0.3 || orb.y > height + orb.r * 0.3) orb.vy *= -1;
        }
        const g = ctx.createRadialGradient(orb.x, orb.y, 0, orb.x, orb.y, orb.r);
        if (isDark) {
          if (orb.hue === "teal") {
            g.addColorStop(0, "rgba(45, 212, 191, 0.085)");
            g.addColorStop(0.5, "rgba(45, 212, 191, 0.028)");
            g.addColorStop(1, "rgba(6, 7, 10, 0)");
          } else {
            g.addColorStop(0, "rgba(148, 163, 184, 0.065)");
            g.addColorStop(0.5, "rgba(100, 116, 139, 0.02)");
            g.addColorStop(1, "rgba(6, 7, 10, 0)");
          }
        } else {
          if (orb.hue === "teal") {
            g.addColorStop(0, "rgba(13, 148, 136, 0.09)");
            g.addColorStop(0.55, "rgba(13, 148, 136, 0.025)");
            g.addColorStop(1, "rgba(244, 246, 248, 0)");
          } else {
            g.addColorStop(0, "rgba(100, 116, 139, 0.07)");
            g.addColorStop(1, "rgba(244, 246, 248, 0)");
          }
        }
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(orb.x, orb.y, orb.r, 0, Math.PI * 2);
        ctx.fill();
      }

      // 2. Cursor-following soft aura spotlight
      if (pointer.active && !prefersReduced) {
        const aura = ctx.createRadialGradient(
          pointer.x,
          pointer.y,
          0,
          pointer.x,
          pointer.y,
          240
        );
        if (isDark) {
          aura.addColorStop(0, "rgba(45, 212, 191, 0.08)");
          aura.addColorStop(1, "rgba(45, 212, 191, 0)");
        } else {
          aura.addColorStop(0, "rgba(13, 148, 136, 0.075)");
          aura.addColorStop(1, "rgba(13, 148, 136, 0)");
        }
        ctx.fillStyle = aura;
        ctx.beginPath();
        ctx.arc(pointer.x, pointer.y, 240, 0, Math.PI * 2);
        ctx.fill();
      }

      // 3. Constellation nodes & elastic filaments
      const maxDist = Math.min(165, Math.max(115, width * 0.12));
      const pointerDist = 180;
      const lineBase = isDark ? "203, 213, 225" : "51, 65, 85";
      const accentRgb = isDark ? "45, 212, 191" : "13, 148, 136";

      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i];
        if (!prefersReduced) {
          n.x += n.vx;
          n.y += n.vy;

          if (n.x < 0 || n.x > width) n.vx *= -1;
          if (n.y < 0 || n.y > height) n.vy *= -1;

          // Gentle attraction toward cursor
          if (pointer.active) {
            const dx = pointer.x - n.x;
            const dy = pointer.y - n.y;
            const d = Math.hypot(dx, dy);
            if (d > 16 && d < pointerDist) {
              const pull = (1 - d / pointerDist) * 0.025;
              n.x += dx * pull;
              n.y += dy * pull;
            }
          }
        }

        // Draw node dot
        const nearCursor =
          pointer.active && Math.hypot(pointer.x - n.x, pointer.y - n.y) < pointerDist;
        ctx.beginPath();
        ctx.arc(n.x, n.y, nearCursor ? n.r * 1.45 : n.r, 0, Math.PI * 2);
        ctx.fillStyle = nearCursor
          ? `rgba(${accentRgb}, ${Math.min(0.95, n.alpha + 0.35)})`
          : `rgba(${lineBase}, ${isDark ? n.alpha * 0.65 : n.alpha * 0.45})`;
        ctx.fill();

        // Connect neighboring nodes
        for (let j = i + 1; j < nodes.length; j++) {
          const m = nodes[j];
          const d = Math.hypot(n.x - m.x, n.y - m.y);
          if (d < maxDist) {
            const strength = (1 - d / maxDist) * (isDark ? 0.14 : 0.1);
            ctx.strokeStyle = `rgba(${lineBase}, ${strength})`;
            ctx.lineWidth = 0.8;
            ctx.beginPath();
            ctx.moveTo(n.x, n.y);
            ctx.lineTo(m.x, m.y);
            ctx.stroke();
          }
        }

        // Luminous filament to cursor
        if (pointer.active && nearCursor) {
          const d = Math.hypot(pointer.x - n.x, pointer.y - n.y);
          const strength = (1 - d / pointerDist) * (isDark ? 0.32 : 0.22);
          ctx.strokeStyle = `rgba(${accentRgb}, ${strength})`;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(n.x, n.y);
          ctx.lineTo(pointer.x, pointer.y);
          ctx.stroke();
        }
      }

      // 4. Concentric click ripple pulses
      for (let i = ripples.length - 1; i >= 0; i--) {
        const rp = ripples[i];
        rp.radius += 3.2;
        rp.alpha -= 0.012;
        if (rp.alpha <= 0) {
          ripples.splice(i, 1);
          continue;
        }
        ctx.beginPath();
        ctx.arc(rp.x, rp.y, rp.radius, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(${accentRgb}, ${rp.alpha * 0.6})`;
        ctx.lineWidth = 1.25;
        ctx.stroke();
      }

      if (!prefersReduced) {
        rafId = window.requestAnimationFrame(drawFrame);
      }
    }

    function onMove(e: PointerEvent) {
      pointer.tx = e.clientX;
      pointer.ty = e.clientY;
      if (!pointer.active) {
        pointer.x = e.clientX;
        pointer.y = e.clientY;
        pointer.active = true;
      }
    }

    function onLeave() {
      pointer.active = false;
    }

    function onClick(e: MouseEvent) {
      if (prefersReduced) return;
      const target = e.target as HTMLElement | null;
      if (target && target.closest("a, button, input, textarea, select, [role='dialog']")) {
        return;
      }
      ripples.push({ x: e.clientX, y: e.clientY, radius: 6, alpha: 0.75 });
    }

    function onVisibility() {
      if (document.hidden) {
        window.cancelAnimationFrame(rafId);
      } else if (!prefersReduced) {
        rafId = window.requestAnimationFrame(drawFrame);
      }
    }

    const themeObserver = new MutationObserver(() => {
      isDark = document.documentElement.getAttribute("data-theme") !== "light";
      if (prefersReduced) drawFrame();
    });
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-theme"],
    });

    initScene();
    drawFrame();

    window.addEventListener("resize", initScene, { passive: true });
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerleave", onLeave, { passive: true });
    window.addEventListener("click", onClick, { passive: true });
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      window.cancelAnimationFrame(rafId);
      themeObserver.disconnect();
      window.removeEventListener("resize", initScene);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerleave", onLeave);
      window.removeEventListener("click", onClick);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  return <canvas ref={canvasRef} className="interactive-bg-canvas" aria-hidden="true" />;
}
