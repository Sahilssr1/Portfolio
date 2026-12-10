"use client";

import { useRef } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import { SIGNATURE_PATHS, SIGNATURE_VIEWBOX } from "./signature-paths";

interface SignatureProps {
  className?: string;
  /** Seconds for the whole signature to draw. */
  duration?: number;
  delay?: number;
  /** "mount": draw immediately · "scroll": draw when it enters the viewport */
  trigger?: "mount" | "scroll";
  onDrawn?: () => void;
}

/**
 * Animated signature (after the dqnamo lab study): each glyph outline is traced
 * with stroke-dashoffset, then the ink fills in.
 */
export default function Signature({ className, duration = 1.4, delay = 0, trigger = "mount", onDrawn }: SignatureProps) {
  const ref = useRef<SVGSVGElement>(null);

  useGSAP(
    () => {
      const svg = ref.current;
      if (!svg) return;
      const paths = Array.from(svg.querySelectorAll<SVGPathElement>("path"));
      if (document.documentElement.classList.contains("reduce-motion")) {
        gsap.set(paths, { fillOpacity: 1, strokeOpacity: 0 });
        onDrawn?.();
        return;
      }
      paths.forEach((p) => {
        const len = p.getTotalLength();
        gsap.set(p, { strokeDasharray: len, strokeDashoffset: len, fillOpacity: 0, strokeOpacity: 1 });
      });
      const tl = gsap.timeline({
        delay,
        paused: trigger === "scroll",
        onComplete: () => onDrawn?.(),
      });
      tl.to(paths, { strokeDashoffset: 0, duration: duration * 0.55, ease: "power2.inOut", stagger: (duration * 0.45) / Math.max(paths.length, 1) });
      tl.to(paths, { fillOpacity: 1, duration: 0.5, ease: "power1.out" }, "-=0.35");
      tl.to(paths, { strokeOpacity: 0, duration: 0.3 }, "<0.2");
      if (trigger === "scroll") {
        gsap.timeline({ scrollTrigger: { trigger: svg, start: "top 85%", once: true, onEnter: () => tl.play() } });
      }
    },
    { scope: ref }
  );

  return (
    <svg ref={ref} viewBox={SIGNATURE_VIEWBOX} className={className} role="img" aria-label="Sahil Kumar — signature">
      {SIGNATURE_PATHS.map((d, i) => (
        <path key={i} d={d} fill="currentColor" stroke="currentColor" strokeWidth={1.4} strokeLinecap="round" strokeLinejoin="round" />
      ))}
    </svg>
  );
}
