"use client";

import { useRef } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import { journey, nextChapter, type PlanStatus } from "@/data/content";
import SplitText from "@/components/ui/SplitText";
import Reveal from "@/components/ui/Reveal";
import { cn } from "@/lib/utils";

const lastYear = journey[journey.length - 1].year;

const statusStyle: Record<PlanStatus, string> = {
  "In progress": "bg-ember text-ink",
  Exploring: "border border-bone/35 text-bone",
  Planned: "border border-dashed border-bone/45 text-bone/85",
  Goal: "bg-[image:var(--foil)] text-ink",
  "Expected 2027": "border border-bone/35 text-bone",
};

/**
 * The turn of the year. While the stage is pinned, a circle of night opens over
 * "2026" and "2027" settles inside it in foil — the only place the foil appears.
 * Everything listed below is a plan or work in progress, and is labelled so.
 */
export default function NextChapter() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const el = root.current;
      if (!el) return;
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const next = el.querySelector("[data-next]");
        gsap.set(next, { clipPath: "circle(0% at 50% 55%)" });
        const tl = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: { trigger: el.querySelector("[data-stage]"), start: "top top", end: "+=130%", pin: true, scrub: 0.8, anticipatePin: 1 },
        });
        tl.to("[data-now-year]", { scale: 0.82, opacity: 0.25, duration: 0.6 }, 0)
          .to("[data-now-label]", { opacity: 0, duration: 0.3 }, 0)
          .to(next, { clipPath: "circle(150% at 50% 55%)", duration: 1 }, 0.15)
          .fromTo("[data-next-year]", { scale: 1.4, yPercent: 10 }, { scale: 1, yPercent: 0, duration: 1 }, 0.15)
          .fromTo("[data-next-meta]", { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.4, stagger: 0.1 }, 0.75);
      });
      return () => mm.revert();
    },
    { scope: root }
  );

  return (
    <section id="next-chapter" ref={root} data-header="dark" data-chapter="journey" aria-labelledby="next-title" className="theme-night relative">
      {/* the stage */}
      <div data-stage="" className="relative h-svh overflow-hidden motion-reduce:h-auto">
        <div aria-hidden="true" className="theme-dark absolute inset-0 flex flex-col items-center justify-center gap-6 motion-reduce:hidden">
          <p data-now-label="" className="label muted">
            The story so far
          </p>
          <p data-now-year="" className="display text-[clamp(8rem,min(34vw,52svh),30rem)] leading-[0.8]">
            {lastYear}
          </p>
        </div>

        <div
          data-next=""
          className="theme-night absolute inset-0 flex flex-col items-center justify-center gap-6 px-[var(--gutter)] text-center motion-reduce:relative motion-reduce:py-28"
        >
          {/* faint horizon lines */}
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 opacity-40 [background:repeating-linear-gradient(0deg,transparent_0,transparent_63px,rgba(238,232,220,.06)_64px)]" />
          <p data-next-meta="" className="label relative text-bone/70">
            Chapter IV — the next chapter
          </p>
          <p data-next-year="" className="display foil-text relative text-[clamp(8rem,min(34vw,52svh),30rem)] leading-[0.8]" aria-hidden="true">
            {nextChapter.year}
          </p>
          <p data-next-meta="" className="label relative inline-flex items-center gap-2 rounded-full border border-bone/25 px-4 py-2 text-bone/80">
            <span className="h-1.5 w-1.5 rounded-full bg-[image:var(--foil)]" aria-hidden="true" />
            Plans · experiments · goals — not finished work
          </p>
        </div>
      </div>

      {/* the plan */}
      <div className="wrap pt-[clamp(4rem,9vw,8rem)] pb-[clamp(5rem,10vw,9rem)]">
        <div className="grid gap-14 lg:grid-cols-12 lg:gap-8">
          <div className="lg:col-span-5">
            <h2 id="next-title" className="display text-[clamp(3rem,6.4vw,7rem)]" aria-label={`${nextChapter.year} — ${nextChapter.title}`}>
              <SplitText text={nextChapter.title} className="block" />
            </h2>
            <Reveal className="mt-6 max-w-[40ch] text-[clamp(1.05rem,1.35vw,1.25rem)] leading-snug text-bone/85">
              <p>{nextChapter.lead}</p>
            </Reveal>
            <Reveal className="mt-8 max-w-[44ch] border-l-2 border-[color:var(--ember)] pl-4 text-[15px] leading-relaxed text-bone/70" delay={0.1}>
              <p>
                <strong className="label mb-1 block text-bone">Please note</strong>
                {nextChapter.disclaimer}
              </p>
            </Reveal>
          </div>

          <ol className="lg:col-span-7" aria-label={`${nextChapter.year} plans`}>
            {nextChapter.items.map((item, i) => (
              <Reveal as="li" key={item.title} className="rule group grid grid-cols-[2.6rem_1fr] gap-x-3 border-t py-6 last:border-b sm:grid-cols-[3.2rem_1fr_auto] sm:items-baseline sm:gap-x-6" y={24}>
                <span className="label pt-2 text-bone/45">{String(i + 1).padStart(2, "0")}</span>
                <div>
                  <h3 className="display text-[clamp(1.7rem,2.7vw,2.8rem)] leading-[1] transition-transform duration-700 ease-[cubic-bezier(.16,1,.3,1)] group-hover:translate-x-2">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-[15px] text-bone/65">{item.note}</p>
                </div>
                <span className={cn("label col-start-2 mt-4 inline-flex w-fit items-center gap-2 rounded-full px-3 py-1.5 sm:col-start-3 sm:mt-0", statusStyle[item.status])}>
                  {item.status === "In progress" ? <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-ink motion-reduce:animate-none" aria-hidden="true" /> : null}
                  {item.status}
                </span>
              </Reveal>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
