"use client";

import { useEffect, useRef, useState } from "react";
import { gsap } from "@/lib/gsap";
import { useFinePointer, useReducedMotionPref } from "@/hooks/useMedia";

/**
 * Desktop cursor companion: a small dot that trails the system cursor (which
 * stays visible) and grows into a labelled disc over elements with
 * [data-cursor="Label"]. Mouse/trackpad only; off for reduced motion.
 */
export default function Cursor() {
  const fine = useFinePointer();
  const reduce = useReducedMotionPref();
  const dot = useRef<HTMLDivElement>(null);
  const [label, setLabel] = useState<string | null>(null);

  useEffect(() => {
    if (!fine || reduce || !dot.current) return;
    const el = dot.current;
    const xTo = gsap.quickTo(el, "x", { duration: 0.45, ease: "power3.out" });
    const yTo = gsap.quickTo(el, "y", { duration: 0.45, ease: "power3.out" });
    let shown = false;
    const move = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      if (!shown) {
        gsap.set(el, { x: e.clientX, y: e.clientY });
        gsap.to(el, { autoAlpha: 1, duration: 0.3 });
        shown = true;
      }
      xTo(e.clientX);
      yTo(e.clientY);
      const target = (e.target as Element | null)?.closest?.("[data-cursor]");
      setLabel(target ? target.getAttribute("data-cursor") || "" : null);
    };
    const leave = () => {
      gsap.to(el, { autoAlpha: 0, duration: 0.3 });
      shown = false;
    };
    window.addEventListener("pointermove", move, { passive: true });
    document.documentElement.addEventListener("pointerleave", leave);
    return () => {
      window.removeEventListener("pointermove", move);
      document.documentElement.removeEventListener("pointerleave", leave);
    };
  }, [fine, reduce]);

  if (!fine || reduce) return null;
  const big = label !== null;

  return (
    <div ref={dot} aria-hidden="true" className="pointer-events-none fixed top-0 left-0 z-[120] invisible opacity-0">
      <div
        className={`flex -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full transition-[width,height,background-color] duration-500 ease-[cubic-bezier(.16,1,.3,1)] ${
          big ? "h-24 w-24 bg-ember" : "h-2.5 w-2.5 bg-ember"
        }`}
      >
        <span className={`label text-[10px] text-ink transition-opacity duration-300 ${big && label ? "opacity-100" : "opacity-0"}`}>{label}</span>
      </div>
    </div>
  );
}
