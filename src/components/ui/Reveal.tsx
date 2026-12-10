"use client";

import { useRef, type ElementType, type ReactNode } from "react";
import { gsap, useGSAP } from "@/lib/gsap";

interface RevealProps {
  children: ReactNode;
  as?: ElementType;
  className?: string;
  delay?: number;
  y?: number;
  /** Stagger direct children instead of the wrapper. */
  stagger?: number;
  start?: string;
}

/** Fade-and-rise on scroll. Content stays visible without JS / with reduced motion. */
export default function Reveal({ children, as: Tag = "div", className, delay = 0, y = 36, stagger, start = "top 88%" }: RevealProps) {
  const ref = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const el = ref.current;
      if (!el) return;
      if (document.documentElement.classList.contains("reduce-motion")) {
        gsap.set(el, { opacity: 1 });
        return;
      }
      const targets = stagger ? Array.from(el.children) : [el];
      if (stagger) gsap.set(el, { opacity: 1 });
      gsap.fromTo(
        targets,
        { opacity: 0, y },
        { opacity: 1, y: 0, duration: 1.2, delay, ease: "expo.out", stagger: stagger ?? 0, scrollTrigger: { trigger: el, start, once: true } }
      );
    },
    { scope: ref }
  );

  return (
    <Tag ref={ref} className={className} data-fade="">
      {children}
    </Tag>
  );
}
