"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, ArrowUpRight } from "lucide-react";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { work } from "@/data/content";
import { ART_PIECES } from "@/lib/art";
import { useLenis, scrollToTarget } from "@/components/providers/SmoothScroll";
import { useReducedMotionPref } from "@/hooks/useMedia";
import { featuredItems } from "./items";

const GalleryRoom = dynamic(() => import("@/components/three/GalleryRoom"), { ssr: false });

const pad = (n: number) => String(n).padStart(2, "0");

function canUseWebGL2() {
  try {
    return !!document.createElement("canvas").getContext("webgl2");
  } catch {
    return false;
  }
}

/** A framed still on a white wall: the room before it loads, and the room for reduced motion. */
function WallPiece({ index, className }: { index: number; className?: string }) {
  const item = featuredItems[index];
  const piece = ART_PIECES[item.art];
  return (
    <div className={className}>
      <div className="bg-[#111] p-[6px] shadow-[0_30px_60px_-30px_rgba(0,0,0,.45)]">
        <div className="bg-[#f7f6f2] p-[9%]">
          <Image src={piece.still} alt="" sizes="(min-width: 1024px) 24vw, 60vw" className="block h-auto w-full" />
        </div>
      </div>
    </div>
  );
}

/**
 * "Now showing": the four featured projects hang in a white gallery room.
 * Scrolling walks the camera past them
 * while the section is pinned; the plaque, counter and buttons are real DOM.
 * Reduced motion or no WebGL2: the same pieces hang as stills, one per row.
 */
export default function Exhibition({ onOpen }: { onOpen: (id: string) => void }) {
  const root = useRef<HTMLDivElement>(null);
  const progress = useRef(0);
  const [active, setActive] = useState(0);
  const [mode, setMode] = useState<"pending" | "room" | "flat">("pending");
  const [near, setNear] = useState(false);
  const [ready, setReady] = useState(false);
  const [shadows, setShadows] = useState(false);
  const reduce = useReducedMotionPref();
  const lenis = useLenis();
  const count = featuredItems.length;

  useEffect(() => {
    // read the setting directly too: the hook's first value is a placeholder,
    // and a room created for one frame would leave its pin behind
    const reduced = reduce || window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced || !canUseWebGL2()) setMode("flat");
    else {
      setMode("room");
      setShadows(window.matchMedia("(min-width: 1024px) and (pointer: fine)").matches);
    }
  }, [reduce]);

  // load three.js only when the room is close
  useEffect(() => {
    const el = root.current;
    if (!el || mode !== "room") return;
    const io = new IntersectionObserver(([e]) => e.isIntersecting && setNear(true), { rootMargin: "150% 0px" });
    io.observe(el);
    return () => io.disconnect();
  }, [mode]);

  useGSAP(
    () => {
      const el = root.current;
      if (!el || mode !== "room") return;
      const st = ScrollTrigger.create({
        trigger: el,
        start: "top top",
        end: () => `+=${window.innerHeight * (count - 1) * 0.95}`,
        pin: true,
        anticipatePin: 1,
        invalidateOnRefresh: true,
        refreshPriority: 1,
        onUpdate: (self) => {
          progress.current = self.progress;
          setActive(Math.round(self.progress * (count - 1)));
        },
      });
      gsap.fromTo(el.querySelectorAll("[data-plaque-in]"), { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 1, ease: "expo.out", stagger: 0.06, scrollTrigger: { trigger: el, start: "top 70%", once: true } });
      // this pin is created after the first render (once WebGL is confirmed), so
      // every trigger further down the page has to re-measure around its spacer
      ScrollTrigger.sort();
      const id = requestAnimationFrame(() => ScrollTrigger.refresh());
      return () => {
        cancelAnimationFrame(id);
        st.kill(true);
      };
    },
    { scope: root, dependencies: [mode, count] }
  );

  // the plaque text swaps with a short rise
  useGSAP(
    () => {
      if (mode !== "room") return;
      gsap.fromTo("[data-plaque-swap]", { yPercent: 40, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.7, ease: "expo.out", stagger: 0.04 });
    },
    { scope: root, dependencies: [active, mode] }
  );

  const goTo = (i: number) => {
    const st = ScrollTrigger.getAll().find((s) => s.trigger === root.current && s.pin);
    if (!st) return;
    const y = st.start + ((st.end - st.start) * Math.max(0, Math.min(count - 1, i))) / (count - 1);
    scrollToTarget(lenis, y);
  };

  const item = featuredItems[active];
  const project = item.project!;

  if (mode === "flat") {
    return (
      <div ref={root} className="theme-paper py-[clamp(4rem,9vw,8rem)]">
        <div className="wrap">
          <p className="label accent">{work.label}</p>
          <h3 className="display mt-3 text-[clamp(3rem,8vw,8rem)]">{work.title}</h3>
          <p className="mt-5 max-w-[52ch] text-[17px] leading-relaxed text-ink/80">{work.lead}</p>
          <ol className="mt-[clamp(3rem,6vw,5rem)] grid gap-[clamp(3rem,6vw,5rem)]">
            {featuredItems.map((w, i) => (
              <li key={w.id} className="grid items-center gap-8 md:grid-cols-12">
                <WallPiece index={i} className="md:col-span-5 md:col-start-2" />
                <div className="md:col-span-5 md:col-start-8">
                  <p className="caps muted">
                    Room {pad(i + 1)} / {pad(count)}
                  </p>
                  <h4 className="display mt-2 text-[clamp(2.6rem,5vw,4.6rem)]">{w.name}</h4>
                  <p className="mt-3 text-[16px] text-ink/80">{w.tagline}</p>
                  <p className="label muted mt-2">
                    {w.year} · {w.project!.status}
                  </p>
                  <button type="button" onClick={() => onOpen(w.id)} className="press mt-5 inline-flex items-center gap-2 rounded-full bg-ink px-5 py-3 text-[15px] font-semibold text-bone">
                    Open details <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    );
  }

  return (
    <div ref={root} data-dock="off" className="theme-paper relative h-svh overflow-hidden bg-[#e4e2db]">
      {/* before three.js arrives: the first piece on a plain wall */}
      <div aria-hidden="true" className={`absolute inset-0 flex items-center justify-center transition-opacity duration-700 ${ready ? "opacity-0" : "opacity-100"}`}>
        <WallPiece index={active} className="w-[min(58vw,40svh)] -translate-y-[4svh]" />
      </div>
      {near ? <GalleryRoom pieces={featuredItems.map((w) => w.art)} progress={progress} onSelect={(i) => onOpen(featuredItems[i].id)} onReady={() => setReady(true)} shadows={shadows} /> : null}

      {/* top: what this is */}
      <div className="pointer-events-none absolute inset-x-0 top-0 pt-[76px]">
        <div className="wrap flex items-start justify-between gap-6 text-ink">
          <div data-plaque-in="" className="max-w-[40ch]">
            <p className="caps flex items-center gap-2">
              <span className="h-1.5 w-1.5 rounded-full bg-volt" aria-hidden="true" />
              {work.label} · Room {pad(active + 1)}
            </p>
            <h3 className="display mt-2 text-[clamp(1.8rem,3.4vw,3.2rem)]">{work.title}</h3>
            <p className="mt-2 hidden text-[15px] leading-snug text-ink/75 md:block">{work.lead}</p>
          </div>
          <p data-plaque-in="" className="display text-[clamp(1.8rem,3.4vw,3.2rem)] tabular-nums">
            {pad(active + 1)}
            <span className="text-ink/35">/{pad(count)}</span>
          </p>
        </div>
      </div>

      {/* bottom: the plaque */}
      <div className="absolute inset-x-0 bottom-0 pb-[clamp(1rem,3svh,2rem)]">
        <div className="wrap flex flex-col gap-4 text-ink md:flex-row md:items-end md:justify-between">
          <div data-plaque-in="" className="max-w-[46ch] overflow-hidden">
            <p data-plaque-swap="" className="caps muted">
              {item.year} · {project.status}
            </p>
            <p data-plaque-swap="" className="display mt-1 text-[clamp(2.2rem,4.4vw,4.4rem)]">
              {item.short}
            </p>
            <p data-plaque-swap="" className="mt-1 text-[15px] text-ink/75">
              {item.name === item.short ? item.tagline : `${item.name} — ${item.tagline}`}
            </p>
          </div>
          <div data-plaque-in="" className="flex items-center gap-2">
            <button type="button" onClick={() => goTo(active - 1)} disabled={active === 0} aria-label="Previous room" className="press flex h-12 w-12 items-center justify-center rounded-full border border-ink/25 transition-colors hover:bg-ink hover:text-bone disabled:opacity-30">
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            </button>
            <button type="button" onClick={() => goTo(active + 1)} disabled={active === count - 1} aria-label="Next room" className="press flex h-12 w-12 items-center justify-center rounded-full border border-ink/25 transition-colors hover:bg-ink hover:text-bone disabled:opacity-30">
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
            <button type="button" onClick={() => onOpen(item.id)} className="press group ml-1 inline-flex h-12 items-center gap-2 rounded-full bg-ink pr-2 pl-5 text-[15px] font-semibold text-bone">
              Open details
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-volt text-ink transition-transform duration-500 group-hover:rotate-45">
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </span>
            </button>
          </div>
        </div>
        <div className="wrap mt-4 hidden items-center gap-3 md:flex">
          <span className="caps text-ink/60">Scroll to walk the room</span>
          <span className="h-px flex-1 bg-ink/15">
            <span className="block h-full origin-left bg-ink transition-transform duration-300" style={{ transform: `scaleX(${(active + 1) / count})` }} />
          </span>
        </div>
      </div>
    </div>
  );
}
