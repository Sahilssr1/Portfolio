"use client";

import { useRef } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import { nextChapter, type PlanStatus } from "@/data/content";
import Reveal from "@/components/ui/Reveal";
import { cn } from "@/lib/utils";

const statusStyle: Record<PlanStatus, string> = {
  "In progress": "bg-ink text-volt",
  Exploring: "border border-ink/60",
  Planned: "border border-dashed border-ink/70",
  Goal: "border border-ink/60",
  "Expected 2027": "border border-ink/60",
};

/**
 * 2027 on a volt slab: the year splits
 * open as you scroll and the plan sits inside it. Everything listed is a plan,
 * an experiment or a goal, and is labelled so.
 */
export default function NextChapter() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const el = root.current;
      if (!el || document.documentElement.classList.contains("reduce-motion")) return;
      const range = { trigger: el.querySelector("[data-split-year]"), start: "top bottom", end: "bottom top", scrub: true };
      gsap.fromTo("[data-year-a]", { xPercent: 12 }, { xPercent: -10, ease: "none", scrollTrigger: range });
      gsap.fromTo("[data-year-b]", { xPercent: -12 }, { xPercent: 10, ease: "none", scrollTrigger: { ...range } });
    },
    { scope: root }
  );

  return (
    <section id="next-chapter" ref={root} data-header="light" data-chapter="journey" aria-labelledby="next-title" className="theme-volt relative overflow-x-clip pt-[clamp(4rem,8vw,7rem)] pb-[clamp(4rem,9vw,8rem)]">
      <div className="wrap flex items-start justify-between gap-6">
        <p className="label">
          Chapter IV
          <br />
          The next chapter
        </p>
        <p className="label text-right">
          Plans · experiments · goals
          <br />
          not finished work
        </p>
      </div>

      {/* the year, split open */}
      <div data-split-year="" aria-hidden="true" className="mt-[clamp(1.5rem,3vw,3rem)] flex items-end justify-between px-[var(--gutter)]">
        <span data-year-a="" className="display block text-[clamp(7rem,33vw,34rem)] leading-[0.78]">
          20—
        </span>
        <span data-year-b="" className="display block text-[clamp(7rem,33vw,34rem)] leading-[0.78]">
          {nextChapter.year.slice(2)}
        </span>
      </div>

      <div className="wrap mt-[clamp(2.5rem,5vw,4rem)]">
        <div className="grid gap-10 lg:grid-cols-12 lg:gap-8">
          <div className="lg:col-span-4">
            <h2 id="next-title" className="display text-[clamp(2.6rem,5vw,5rem)]">
              {nextChapter.year} — {nextChapter.title}
            </h2>
            <p className="mt-5 max-w-[40ch] text-[17px] leading-snug font-semibold">{nextChapter.lead}</p>
            <p className="mt-6 max-w-[44ch] border-l-2 border-ink pl-4 text-[15px] leading-relaxed">
              <strong className="label mb-1 block">Please note</strong>
              {nextChapter.disclaimer}
            </p>
          </div>

          <ol className="grid gap-x-8 sm:grid-cols-2 lg:col-span-8 lg:grid-cols-3" aria-label={`${nextChapter.year} plans`}>
            {nextChapter.items.map((item, i) => (
              <Reveal as="li" key={item.title} className="rule flex flex-col gap-3 border-t py-5" y={20}>
                <span className="flex items-center justify-between gap-3">
                  <span className="label">{String(i + 1).padStart(2, "0")}</span>
                  <span className={cn("label inline-flex items-center gap-2 rounded-full px-3 py-1", statusStyle[item.status])}>
                    {item.status === "In progress" ? <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-volt motion-reduce:animate-none" aria-hidden="true" /> : null}
                    {item.status}
                  </span>
                </span>
                <h3 className="display text-[clamp(1.7rem,2.3vw,2.3rem)] leading-[0.95]">{item.title}</h3>
                <p className="text-[15px] leading-snug">{item.note}</p>
              </Reveal>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
