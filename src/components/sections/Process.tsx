"use client";

import { useRef } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import { chapters, process } from "@/data/content";
import ChapterMark from "@/components/ui/ChapterMark";
import SplitText from "@/components/ui/SplitText";
import Reveal from "@/components/ui/Reveal";
import Tilt from "@/components/ui/Tilt";
import { BrowserFrame, PhoneFrame } from "@/components/ui/Frames";
import { cn } from "@/lib/utils";

const chapter = chapters.find((c) => c.id === "process")!;

const tones = [
  { card: "theme-dark", panel: "bg-ink-2", header: "dark" },
  { card: "bg-bone-2 text-ink", panel: "bg-bone", header: "light" },
  { card: "theme-ember", panel: "bg-ember-ink/25", header: "light" },
  { card: "theme-dark", panel: "bg-ink-2", header: "dark" },
  { card: "bg-bone-2 text-ink", panel: "bg-bone", header: "light" },
] as const;

/**
 * How I work: five habits, each with the place it shows up in shipped work.
 * On desktop the cards pin and stack like a deck — each one tips back and dims
 * as the next arrives. On phones they turn in as they enter. Flat and static
 * with reduced motion.
 */
export default function Process() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const el = root.current;
      if (!el) return;
      const cards = gsap.utils.toArray<HTMLElement>("[data-step]", el);
      const mm = gsap.matchMedia();
      mm.add(
        {
          desk: "(min-width: 1024px) and (prefers-reduced-motion: no-preference)",
          mob: "(max-width: 1023.98px) and (prefers-reduced-motion: no-preference)",
        },
        (ctx) => {
          const { desk } = ctx.conditions as { desk: boolean };
          if (desk) {
            cards.forEach((card, i) => {
              const next = cards[i + 1];
              if (!next) return;
              const inner = card.querySelector<HTMLElement>("[data-card]")!;
              gsap.to(inner, {
                scale: 0.9,
                rotationX: 7,
                filter: "brightness(0.62)",
                transformPerspective: 1400,
                transformOrigin: "50% 0%",
                ease: "none",
                scrollTrigger: { trigger: next, start: "top 70%", end: "top 18%", scrub: true },
              });
            });
          } else {
            cards.forEach((card) => {
              gsap.from(card.querySelector("[data-card]"), {
                rotationX: -16,
                y: 60,
                opacity: 0,
                transformPerspective: 1100,
                transformOrigin: "50% 100%",
                duration: 1.1,
                ease: "expo.out",
                scrollTrigger: { trigger: card, start: "top 85%", once: true },
              });
            });
          }
        }
      );
      return () => mm.revert();
    },
    { scope: root }
  );

  const total = String(process.steps.length).padStart(2, "0");

  return (
    <section id="process" ref={root} data-header="light" data-chapter="process" aria-labelledby="process-title" className="theme-paper relative overflow-x-clip pt-[clamp(5rem,11vw,10rem)] pb-[clamp(4rem,9vw,8rem)]">
      <div className="wrap">
        <ChapterMark number={chapter.number} label="How I work" aside={`${total} habits · from real projects`} />
        <div className="mt-[clamp(2.5rem,6vw,5rem)] grid items-end gap-8 pb-[clamp(2.5rem,6vw,5rem)] lg:grid-cols-12">
          <h2 id="process-title" className="display text-[clamp(3.6rem,11vw,12rem)] leading-[0.84] lg:col-span-8" aria-label="How I work">
            <SplitText text="How I" className="block" />
            <SplitText text="work." className="block pl-[0.9em] italic" delay={0.08} />
          </h2>
          <Reveal className="lg:col-span-4 lg:pb-4">
            <p className="muted max-w-[36ch] text-pretty text-[clamp(1rem,1.25vw,1.15rem)] leading-relaxed">{process.lead}</p>
          </Reveal>
        </div>

        <ol className="grid gap-5 lg:gap-0 lg:pb-[10svh]">
          {process.steps.map((s, i) => {
            const tone = tones[i % tones.length];
            const n = String(i + 1).padStart(2, "0");
            return (
              <li key={s.title} data-step="" className="motion-safe:lg:sticky motion-safe:lg:mb-[14svh]" style={{ top: `calc(84px + ${i * 14}px)` }}>
                <article
                  data-card=""
                  data-header={tone.header}
                  aria-labelledby={`step-${n}`}
                  className={cn("grid overflow-hidden rounded-[clamp(1.25rem,2.2vw,2rem)] lg:h-[min(76svh,44rem)] lg:grid-cols-12", tone.card)}
                >
                  <div className="flex flex-col justify-between gap-8 p-[clamp(1.5rem,3.6vw,3.5rem)] lg:col-span-7">
                    <div>
                      <p className="label flex items-center gap-3">
                        <span className="accent">Habit {n}</span>
                        <span className="muted">/ {total}</span>
                      </p>
                      <h3 id={`step-${n}`} className="display mt-5 text-balance text-[clamp(2.4rem,4.8vw,5.2rem)] leading-[0.94]">
                        {s.title}
                      </h3>
                      <p className="mt-5 max-w-[46ch] text-pretty text-[clamp(1.02rem,1.3vw,1.2rem)] leading-relaxed opacity-85">{s.body}</p>
                    </div>
                    <div className="rule border-t pt-5">
                      <p className="label muted">In practice · {s.project}</p>
                      <p className="mt-3 max-w-[58ch] text-pretty text-[15px] leading-relaxed">{s.proof}</p>
                    </div>
                  </div>

                  <div className={cn("relative flex min-h-[18rem] items-center justify-center overflow-hidden p-[clamp(1.5rem,3vw,3rem)] lg:col-span-5", tone.panel)}>
                    <span aria-hidden="true" className="display outline-text pointer-events-none absolute -right-[0.06em] -bottom-[0.18em] text-[clamp(9rem,20vw,22rem)] leading-none opacity-25">
                      {n}
                    </span>
                    {s.media.kind === "phone" ? (
                      <Tilt className="w-[min(46%,15rem)] lg:w-[min(52%,16rem)]" glareClassName="rounded-[clamp(1rem,2.6vw,2.1rem)]">
                        <PhoneFrame src={s.media.src} alt={s.media.alt} sizes="(min-width: 1024px) 16rem, 46vw" />
                      </Tilt>
                    ) : (
                      <Tilt className="w-full max-w-[34rem]" glareClassName="rounded-[clamp(6px,0.8vw,12px)]">
                        <BrowserFrame src={s.media.src} alt={s.media.alt} sizes="(min-width: 1024px) 34vw, 90vw" />
                      </Tilt>
                    )}
                  </div>
                </article>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
