"use client";

import { useEffect, useRef, useState } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import { work } from "@/data/content";
import ArtCanvas from "@/components/art/ArtCanvas";
import SplitText from "@/components/ui/SplitText";
import { workItems } from "./items";

/* --fs is set on the list wrapper so the gate can be exactly one title tall. */
const TITLE = "display block text-[length:var(--fs)] leading-[0.9]";

/**
 * Every project as one giant list of titles. A bracket and a "Details" line sit at the middle of the
 * screen; whichever title passes through them is the one you're on, and its
 * artwork plays full-bleed behind the list.
 */
export default function WorkIndex({
  onOpen,
}: {
  onOpen: (id: string) => void;
}) {
  const list = useRef<HTMLOListElement>(null);
  const root = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);

  useEffect(() => {
    const el = list.current;
    if (!el) return;
    let frame = 0;
    const update = () => {
      frame = 0;
      const mid = window.innerHeight / 2;
      const rows = Array.from(el.querySelectorAll<HTMLElement>("[data-row]"));
      let best = 0;
      let bestD = Infinity;
      rows.forEach((r, i) => {
        const b = r.getBoundingClientRect();
        const d = Math.abs(b.top + b.height / 2 - mid);
        if (d < bestD) {
          bestD = d;
          best = i;
        }
      });
      setActive(best);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  // brackets snap shut on each new title
  useGSAP(
    () => {
      if (document.documentElement.classList.contains("reduce-motion")) return;
      gsap.fromTo(
        "[data-bracket='l']",
        { x: -14, opacity: 0.3 },
        { x: 0, opacity: 1, duration: 0.5, ease: "expo.out" },
      );
      gsap.fromTo(
        "[data-bracket='r']",
        { x: 14, opacity: 0.3 },
        { x: 0, opacity: 1, duration: 0.5, ease: "expo.out" },
      );
    },
    { scope: root, dependencies: [active] },
  );

  const current = workItems[active];

  return (
    <div ref={root} className="theme-dark relative overflow-clip">
      {/* the active piece, full-bleed behind the list */}
      <div
        aria-hidden="true"
        className="sticky top-0 -mb-[100svh] h-svh overflow-hidden"
      >
        <ArtCanvas
          piece={current.art}
          cut
          maxDpr={1}
          className="absolute inset-0"
        />
        <div className="absolute inset-0 bg-ink/35" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_30%,rgba(0,0,0,.7)_100%)]" />
      </div>

      <div className="wrap relative pt-[clamp(5rem,10vw,9rem)]">
        <div className="grid gap-6 lg:grid-cols-12">
          <h3
            className="display text-[clamp(3rem,7vw,7rem)] text-bone lg:col-span-7"
            aria-label={work.indexLabel}
          >
            <SplitText text={work.indexLabel} />
          </h3>
          <p className="label self-end text-bone/80 lg:col-span-4 lg:col-start-9">
            {work.indexLead}
            <span className="mt-2 block text-volt">
              {String(workItems.length).padStart(2, "0")} titles · 2024 — 2026
            </span>
          </p>
        </div>
      </div>

      <div className="relative py-[calc(50svh-var(--fs)*0.45)] [--fs:clamp(3rem,13vw,5.5rem)] sm:[--fs:clamp(3rem,9.5vw,9.5rem)]">
        {/* the gate every title passes through: it starts on the first title and lets go on the last */}
        <div className="relative">
          <div className="pointer-events-none sticky top-[calc(50svh-var(--fs)*0.45)] z-10 -mb-[calc(var(--fs)*0.9)] h-[calc(var(--fs)*0.9)]">
            <div className="flex h-full items-center text-volt">
              <span
                className="hidden h-px w-[3vw] bg-volt lg:block"
                aria-hidden="true"
              />
              <button
                type="button"
                onClick={() => onOpen(current.id)}
                className="press label pointer-events-auto hidden px-3 py-2 lg:block"
                aria-label={`Details: ${current.name}`}
              >
                Details
              </button>
              <span
                className="hidden h-px w-[2vw] bg-volt lg:block"
                aria-hidden="true"
              />
              <span
                data-bracket="l"
                aria-hidden="true"
                className={`${TITLE} ml-[1vw] lg:ml-[0.5vw]`}
              >
                [
              </span>
              <span className="flex-1" />
              <span
                data-bracket="r"
                aria-hidden="true"
                className={`${TITLE} mr-[2vw] lg:mr-[1vw]`}
              >
                ]
              </span>
              <span
                className="hidden h-px w-[6vw] bg-volt lg:block"
                aria-hidden="true"
              />
            </div>
          </div>

          <ol ref={list} className="relative" aria-label="All projects">
            {workItems.map((w, i) => (
              <li key={w.id} data-row="" className="pl-[13vw] lg:pl-[17vw]">
                <button
                  type="button"
                  onClick={() => onOpen(w.id)}
                  className={`group flex items-start gap-3 text-left text-volt transition-opacity duration-500 ${i === active ? "opacity-100" : "opacity-75"}`}
                  aria-label={`${w.name} — ${w.tagline}, ${w.year}. Open details`}
                >
                  <span className={TITLE}>{w.short}</span>
                  <span
                    className="label mt-[0.6em] hidden text-bone sm:block"
                    aria-hidden="true"
                  >
                    {w.year}
                  </span>
                </button>
              </li>
            ))}
          </ol>
        </div>
      </div>

      {/* the fade keeps the "Now on" line readable over busy pieces */}
      <div className="pointer-events-none relative -mt-[clamp(4rem,10vw,8rem)] bg-gradient-to-t from-ink via-ink/85 to-transparent pt-[clamp(4rem,10vw,8rem)]">
        <div className="wrap pb-[clamp(4rem,8vw,7rem)]">
          <p className="label text-bone/80">
            <span className="text-volt">Now on: </span>
            {current.name} — {current.tagline}
          </p>
        </div>
      </div>
    </div>
  );
}
