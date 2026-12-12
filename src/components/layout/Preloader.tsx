"use client";

import { useEffect, useRef, useState } from "react";
import { gsap } from "@/lib/gsap";
import { useLenis } from "@/components/providers/SmoothScroll";
import Signature from "@/components/ui/Signature";

/**
 * Opening sequence (once per browser session): on a volt panel the signature
 * writes itself while a giant counter runs to 100, then the panel lifts away.
 * Skipped before first paint for returning visitors and reduced motion.
 */
export default function Preloader() {
  const root = useRef<HTMLDivElement>(null);
  const count = useRef<HTMLSpanElement>(null);
  const bar = useRef<HTMLDivElement>(null);
  const [done, setDone] = useState(false);
  const lenis = useLenis();

  useEffect(() => {
    const html = document.documentElement;
    if (html.dataset.intro === "seen" || html.classList.contains("reduce-motion")) {
      setDone(true);
      return;
    }
    const el = root.current;
    if (!el) return;
    el.style.animation = "none"; // JS owns the timing now; drop the CSS no-JS fallback
    window.scrollTo(0, 0);
    const counter = { v: 0 };
    const tl = gsap.timeline({
      onComplete: () => {
        html.dataset.intro = "done";
        try {
          sessionStorage.setItem("sk-intro", "1");
        } catch {
          /* storage unavailable */
        }
        setDone(true);
      },
    });
    tl.to(counter, {
      v: 100,
      duration: 1.9,
      ease: "power2.inOut",
      onUpdate: () => {
        if (count.current) count.current.textContent = String(Math.round(counter.v)).padStart(3, "0");
        if (bar.current) bar.current.style.transform = `scaleX(${counter.v / 100})`;
      },
    });
    tl.to(el.querySelectorAll("[data-pre-fade]"), { opacity: 0, y: -12, duration: 0.4, ease: "power2.in", stagger: 0.04 }, "+=0.15");
    tl.add(() => {
      window.dispatchEvent(new Event("intro:done"));
    }, "-=0.05");
    tl.to(el, { clipPath: "inset(0% 0% 100% 0%)", duration: 1.05, ease: "expo.inOut" }, "<");
    return () => {
      tl.kill();
    };
  }, []);

  // Hold the page still while the curtain is down.
  useEffect(() => {
    if (!lenis) return;
    if (!done) lenis.stop();
    else lenis.start();
  }, [lenis, done]);

  if (done) return null;

  return (
    <div
      ref={root}
      aria-hidden="true"
      className="preloader theme-volt fixed inset-0 z-[150] flex flex-col justify-between px-[var(--gutter)] pt-5 pb-4"
      style={{ clipPath: "inset(0% 0% 0% 0%)" }}
    >
      <div data-pre-fade="" className="label flex justify-between">
        <span>Sahil Kumar — Portfolio</span>
        <span>Patna, India</span>
      </div>
      <div data-pre-fade="" className="mx-auto w-[min(70vw,560px)] text-ink">
        <Signature className="h-auto w-full" duration={1.5} delay={0.15} />
      </div>
      <div data-pre-fade="">
        <div className="flex items-end justify-between gap-6">
          <span ref={count} className="display text-[clamp(6rem,24vw,22rem)] leading-[0.78] tabular-nums">
            000
          </span>
          <span className="label max-w-[16ch] pb-2 text-right">Full stack developer &amp; software engineer</span>
        </div>
        <div className="mt-4 h-[3px] bg-ink/20">
          <div ref={bar} className="h-full origin-left scale-x-0 bg-ink" />
        </div>
      </div>
    </div>
  );
}
