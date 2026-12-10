"use client";

import { useRef, type ReactNode } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import { cn } from "@/lib/utils";

interface ClipRevealProps {
  children: ReactNode;
  className?: string;
  innerClassName?: string;
  /** Initial inset, e.g. "inset(18% 12% 18% 12% round 28px)". */
  from?: string;
  to?: string;
  /** Inner parallax: scale 1 + amount → 1 while the frame opens, plus y drift. */
  parallax?: number;
  scrub?: boolean;
}

/**
 * Image masking reveal: the frame opens from a smaller inset clip-path as it
 * scrolls into view while the picture inside settles (cinematic push-in).
 */
export default function ClipReveal({
  children,
  className,
  innerClassName,
  from = "inset(16% 10% 16% 10% round 24px)",
  to = "inset(0% 0% 0% 0% round 0px)",
  parallax = 0.18,
  scrub = true,
}: ClipRevealProps) {
  const ref = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const el = ref.current;
      if (!el || document.documentElement.classList.contains("reduce-motion")) return;
      const inner = el.querySelector<HTMLElement>("[data-clip-inner]");
      const tl = gsap.timeline({
        scrollTrigger: scrub
          ? { trigger: el, start: "top 95%", end: "top 25%", scrub: 0.6 }
          : { trigger: el, start: "top 85%", once: true },
        defaults: { ease: scrub ? "none" : "expo.out", duration: scrub ? 1 : 1.6 },
      });
      tl.fromTo(el, { clipPath: from }, { clipPath: to }, 0);
      if (inner && parallax) tl.fromTo(inner, { scale: 1 + parallax }, { scale: 1 }, 0);
    },
    { scope: ref }
  );

  return (
    <div ref={ref} className={cn("relative overflow-hidden", className)}>
      <div data-clip-inner="" className={cn("h-full w-full will-change-transform", innerClassName)}>
        {children}
      </div>
    </div>
  );
}
