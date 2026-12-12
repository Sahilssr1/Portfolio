"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { screenGallery } from "@/data/content";
import { useMediaQuery, useReducedMotionPref } from "@/hooks/useMedia";
import SplitText from "@/components/ui/SplitText";
import Reveal from "@/components/ui/Reveal";

const CircularGallery = dynamic(() => import("@/components/vendor/CircularGallery"), { ssr: false });

const items = screenGallery.map((s) => ({ image: s.image.src, text: s.text, description: s.description, alt: s.alt }));

/** Scroll-snapping row of the same screens, for browsers without WebGL 2. */
function StaticRow() {
  return (
    <ul className="no-scrollbar flex h-full snap-x snap-mandatory items-center gap-4 overflow-x-auto overscroll-x-contain px-[var(--gutter)]" aria-label="Screens from the projects">
      {screenGallery.map((s) => (
        <li key={s.text} className="w-[min(70vw,300px)] shrink-0 snap-center">
          <Image src={s.image} alt={s.alt} sizes="300px" className="block h-auto w-full rounded-[10px] outline-1 -outline-offset-1 outline-white/10" />
          <p className="mt-3 text-[15px]">{s.text}</p>
        </li>
      ))}
    </ul>
  );
}

/**
 * An interlude between the case studies and the index: every real screen on a
 * curved 3D ring (React Bits' Circular Gallery). Drag, swipe, a sideways wheel
 * or the arrow keys turn it; the page scroll nudges it along; selecting a
 * screen brings it forward with its caption.
 */
export default function ScreenGallery() {
  const host = useRef<HTMLDivElement>(null);
  const control = useRef<{ drift: (px: number) => void } | null>(null);
  const reduce = useReducedMotionPref();
  // On phones, smaller cards let the neighbours peek in, so the ring reads as scrollable.
  const narrow = useMediaQuery("(max-width: 639px)");
  const [mode, setMode] = useState<"pending" | "gl" | "static">("pending");
  const [font, setFont] = useState("italic 400 30px serif");

  useEffect(() => {
    let ok = false;
    try {
      ok = !!document.createElement("canvas").getContext("webgl2");
    } catch {}
    setMode(ok ? "gl" : "static");
    const probe = document.createElement("span");
    probe.className = "display";
    document.body.appendChild(probe);
    setFont(`italic 400 30px ${getComputedStyle(probe).fontFamily}`);
    probe.remove();
  }, []);

  // The page scroll turns the ring while it's on screen.
  useEffect(() => {
    const el = host.current;
    if (!el || reduce || mode !== "gl") return;
    let inView = false;
    let last = window.scrollY;
    const io = new IntersectionObserver(([e]) => (inView = e.isIntersecting));
    io.observe(el);
    const onScroll = () => {
      const y = window.scrollY;
      if (inView) control.current?.drift((y - last) * 0.45);
      last = y;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      io.disconnect();
      window.removeEventListener("scroll", onScroll);
    };
  }, [reduce, mode]);

  return (
    <div className="relative pt-[clamp(4rem,9vw,8rem)]">
      <div className="wrap grid items-end gap-6 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <p className="label accent">Interlude · {String(items.length).padStart(2, "0")} screens</p>
          <h3 id="screens-title" className="display mt-5 text-[clamp(2.6rem,7vw,6.5rem)] leading-[0.9]" aria-label="Every screen, side by side">
            <SplitText text="Every screen," className="block" />
            <SplitText text="side by side." className="block pl-[0.5em] italic" delay={0.08} />
          </h3>
        </div>
        <Reveal className="lg:col-span-4 lg:col-start-9 lg:pb-3">
          <p className="muted max-w-[38ch] text-pretty text-[clamp(1rem,1.2vw,1.1rem)] leading-relaxed">
            Real screens from the work above, on one ring. Drag or swipe to turn it, use the arrow keys, or select a screen to bring it forward.
          </p>
        </Reveal>
      </div>

      <div ref={host} className="relative mt-[clamp(1.5rem,4vw,3rem)] mb-[clamp(1rem,4vw,3.5rem)] h-[clamp(24rem,72svh,46rem)]">
        {mode === "gl" ? (
          <CircularGallery
            items={items}
            controlRef={control}
            aria-label="Screens from the projects"
            bend={narrow ? 1.4 : 2.4}
            textColor="#eee8dc"
            borderRadius={0.035}
            font={font}
            itemAspect={0.8}
            itemSize={narrow ? 0.66 : 0.92}
            gap={0.3}
            wave={0.35}
            fadeEdges={0.1}
            shadow={0.35}
            scrollSpeed={1.6}
          />
        ) : mode === "static" ? (
          <StaticRow />
        ) : null}
      </div>
    </div>
  );
}
