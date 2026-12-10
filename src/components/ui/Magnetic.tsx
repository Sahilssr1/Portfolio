"use client";

import { motion, useSpring } from "framer-motion";
import { useRef, type ReactNode, type PointerEvent } from "react";
import { useFinePointer, useReducedMotionPref } from "@/hooks/useMedia";

/** Pulls its child toward the pointer (mouse/trackpad only). */
export default function Magnetic({ children, strength = 0.35, className }: { children: ReactNode; strength?: number; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const fine = useFinePointer();
  const reduce = useReducedMotionPref();
  const x = useSpring(0, { stiffness: 220, damping: 18, mass: 0.4 });
  const y = useSpring(0, { stiffness: 220, damping: 18, mass: 0.4 });
  const active = fine && !reduce;

  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    if (!active || !ref.current) return;
    const r = ref.current.getBoundingClientRect();
    x.set((e.clientX - (r.left + r.width / 2)) * strength);
    y.set((e.clientY - (r.top + r.height / 2)) * strength);
  };
  const reset = () => {
    x.set(0);
    y.set(0);
  };

  return (
    <motion.div ref={ref} className={className ?? "inline-block"} style={active ? { x, y } : undefined} onPointerMove={onMove} onPointerLeave={reset}>
      {children}
    </motion.div>
  );
}
