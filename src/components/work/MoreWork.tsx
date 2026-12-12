"use client";

import Image from "next/image";
import { useRef, useState, type PointerEvent as ReactPointerEvent } from "react";
import { ArrowUpRight, Github } from "lucide-react";
import { gsap, useGSAP } from "@/lib/gsap";
import { moreProjects } from "@/data/content";
import { useFinePointer, useReducedMotionPref } from "@/hooks/useMedia";
import Reveal from "@/components/ui/Reveal";

/**
 * Other public projects as an index. With a mouse, a real screenshot follows
 * the pointer over rows that have one (Vengeance-style hover reveal).
 */
export default function MoreWork() {
  const root = useRef<HTMLDivElement>(null);
  const preview = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState<number | null>(null);
  const fine = useFinePointer();
  const reduce = useReducedMotionPref();
  const follow = fine && !reduce;
  const mover = useRef<{ x: (v: number) => void; y: (v: number) => void } | null>(null);

  useGSAP(
    () => {
      if (!preview.current || !follow) return;
      mover.current = {
        x: gsap.quickTo(preview.current, "x", { duration: 0.6, ease: "power3.out" }),
        y: gsap.quickTo(preview.current, "y", { duration: 0.6, ease: "power3.out" }),
      };
    },
    { scope: root, dependencies: [follow] }
  );

  const onMove = (e: ReactPointerEvent) => {
    if (!mover.current || !root.current) return;
    const box = root.current.getBoundingClientRect();
    mover.current.x(e.clientX - box.left);
    mover.current.y(e.clientY - box.top);
  };

  const shown = active !== null ? moreProjects[active] : null;

  return (
    <div ref={root} className="relative" onPointerMove={follow ? onMove : undefined} onPointerLeave={() => setActive(null)}>
      <div className="flex items-end justify-between gap-6">
        <h3 className="display text-[clamp(2.4rem,5vw,5rem)] leading-none">More from the workbench</h3>
        <p className="label muted hidden md:block">{String(moreProjects.length).padStart(2, "0")} public projects</p>
      </div>

      <Reveal as="ol" className="mt-10" stagger={0.06} y={24}>
        {moreProjects.map((p, i) => (
          <li
            key={p.name}
            className="rule group relative grid gap-x-6 gap-y-3 border-t py-6 last:border-b md:grid-cols-[3rem_minmax(0,1.1fr)_minmax(0,1.2fr)_auto] md:items-baseline"
            onPointerEnter={() => setActive(p.image ? i : null)}
          >
            <span className="label muted hidden md:block">{String(i + 1).padStart(2, "0")}</span>
            <div>
              <p className="display text-[clamp(1.9rem,3vw,3rem)] leading-none transition-transform duration-700 ease-[cubic-bezier(.16,1,.3,1)] group-hover:translate-x-2">
                {p.name}
                {p.label ? <span className="label ml-3 inline-block translate-y-[-0.6em] rounded-full border border-bone/25 px-2 py-0.5 align-middle text-bone/70">{p.label}</span> : null}
              </p>
              <p className="label muted mt-2">
                {p.year} · {p.stack.join(" · ")}
              </p>
            </div>
            <p className="max-w-[56ch] text-[15px] leading-relaxed text-bone/75">{p.description}</p>
            <div className="flex gap-2 md:justify-end">
              {p.live ? (
                <a
                  href={p.live}
                  target="_blank"
                  rel="noreferrer"
                  className="press label inline-flex items-center gap-1.5 rounded-full border border-bone/25 px-3 py-2 transition-colors hover:bg-bone hover:text-ink"
                  aria-label={`${p.name} — live demo`}
                >
                  Live <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              ) : null}
              <a
                href={p.href}
                target="_blank"
                rel="noreferrer"
                className="press label inline-flex items-center gap-1.5 rounded-full border border-bone/25 px-3 py-2 transition-colors hover:bg-bone hover:text-ink"
                aria-label={`${p.name} — source on GitHub`}
              >
                <Github className="h-3.5 w-3.5" aria-hidden="true" /> Source
              </a>
            </div>
          </li>
        ))}
      </Reveal>

      {/* cursor-following preview (decorative; the same screens are described in each row) */}
      {follow ? (
        <div ref={preview} aria-hidden="true" className="pointer-events-none absolute top-0 left-0 z-20 hidden lg:block">
          <div
            className="w-[clamp(16rem,24vw,24rem)] -translate-x-1/2 -translate-y-[115%] overflow-hidden rounded-[8px] bg-ink-3 p-1 shadow-[0_30px_60px_-20px_rgba(0,0,0,.7)] transition-[opacity,scale] duration-500 ease-[cubic-bezier(.16,1,.3,1)]"
            style={{ opacity: shown ? 1 : 0, scale: shown ? "1" : "0.85" }}
          >
            {moreProjects.map((p) =>
              p.image ? (
                <Image
                  key={p.name}
                  src={p.image}
                  alt=""
                  sizes="24vw"
                  className={shown?.name === p.name ? "block h-auto w-full rounded-[5px] outline-1 -outline-offset-1 outline-white/10" : "hidden"}
                />
              ) : null
            )}
          </div>
        </div>
      ) : null}
    </div>
  );
}
