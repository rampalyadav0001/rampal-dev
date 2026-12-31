"use client";

import { useRef, useState } from "react";
import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";

export default function SpotlightCard({
  children,
  className = "",
  tilt = true,
}: {
  children: React.ReactNode;
  className?: string;
  tilt?: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [spot, setSpot] = useState({ x: 50, y: 50, active: false });

  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const rotateY = useSpring(useTransform(mx, [-0.5, 0.5], [-4.5, 4.5]), {
    stiffness: 220,
    damping: 22,
  });
  const rotateX = useSpring(useTransform(my, [-0.5, 0.5], [4.5, -4.5]), {
    stiffness: 220,
    damping: 22,
  });

  function onMove(e: React.PointerEvent<HTMLDivElement>) {
    if (!ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    setSpot({ x: px * 100, y: py * 100, active: true });
    if (tilt) {
      mx.set(px - 0.5);
      my.set(py - 0.5);
    }
  }

  function onLeave() {
    setSpot((s) => ({ ...s, active: false }));
    mx.set(0);
    my.set(0);
  }

  return (
    <motion.div
      ref={ref}
      className={`spotlight-card ${className}`}
      onPointerMove={onMove}
      onPointerLeave={onLeave}
      style={
        tilt
          ? {
              rotateX,
              rotateY,
              transformPerspective: 900,
              transformStyle: "preserve-3d",
            }
          : undefined
      }
    >
      <div
        className="spotlight-sheen"
        aria-hidden="true"
        style={{
          opacity: spot.active ? 1 : 0,
          background: `radial-gradient(360px circle at ${spot.x}% ${spot.y}%, var(--spotlight-color), transparent 62%)`,
        }}
      />
      <div className="spotlight-inner">{children}</div>
    </motion.div>
  );
}
