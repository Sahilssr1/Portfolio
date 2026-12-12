"use client";

import { useRef, type ReactNode, type PointerEvent as ReactPointerEvent } from "react";
import { motion, useMotionTemplate, useMotionValue, useSpring } from "framer-motion";
import { useFinePointer, useReducedMotionPref } from "@/hooks/useMedia";
import { cn } from "@/lib/utils";

/* Critically damped: settles without overshoot (no bounce). */
const SPRING = { stiffness: 170, damping: 26, mass: 1 };

/**
 * A card that turns toward the pointer in 3D, with a soft light that follows it
 * (after React Bits' Tilted Card). Mouse and trackpad only; flat for touch and
 * reduced motion. `glareClassName` should match the child's corner radius.
 */
export default function Tilt({
  children,
  className,
  max = 9,
  glareClassName,
}: {
  children: ReactNode;
  className?: string;
  max?: number;
  glareClassName?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const fine = useFinePointer();
  const reduce = useReducedMotionPref();
  const on = fine && !reduce;

  const rx = useSpring(0, SPRING);
  const ry = useSpring(0, SPRING);
  const gx = useMotionValue(50);
  const gy = useMotionValue(30);
  const glow = useSpring(0, SPRING);
  const background = useMotionTemplate`radial-gradient(circle at ${gx}% ${gy}%, rgba(255,255,255,0.28), rgba(255,255,255,0) 55%)`;

  const move = (e: ReactPointerEvent) => {
    if (!on || !ref.current) return;
    const box = ref.current.getBoundingClientRect();
    const nx = (e.clientX - box.left) / box.width - 0.5;
    const ny = (e.clientY - box.top) / box.height - 0.5;
    ry.set(nx * max * 2);
    rx.set(-ny * max * 2);
    gx.set((nx + 0.5) * 100);
    gy.set((ny + 0.5) * 100);
    glow.set(1);
  };
  const leave = () => {
    rx.set(0);
    ry.set(0);
    glow.set(0);
  };

  return (
    <motion.div
      ref={ref}
      onPointerMove={move}
      onPointerLeave={leave}
      style={on ? { rotateX: rx, rotateY: ry, transformPerspective: 1000 } : undefined}
      className={cn("relative", className)}
    >
      {children}
      {on ? (
        <motion.span
          aria-hidden="true"
          style={{ background, opacity: glow }}
          className={cn("pointer-events-none absolute inset-0 mix-blend-soft-light", glareClassName)}
        />
      ) : null}
    </motion.div>
  );
}
