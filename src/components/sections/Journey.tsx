"use client";

import { useRef } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import { chapters, journey, nextChapter } from "@/data/content";
import ChapterMark from "@/components/ui/ChapterMark";
import SplitText from "@/components/ui/SplitText";
import Tilt from "@/components/ui/Tilt";
import { BrowserFrame, PhoneFrame } from "@/components/ui/Frames";

/* Resting pose of each year's screen card; the scroll turns it in from edge-on. */
const REST = { rotationY: -16, rotationX: 6, x: 0, opacity: 1 };
const FROM = { rotationY: -78, rotationX: 10, x: -60, opacity: 0 };

const chapter = chapters.find((c) => c.id === "journey")!;

/**
 * 2024 → 2026. On desktop the chapters travel sideways while the section is
 * pinned (each year fills in as it reaches the centre); on phones, tablets and
 * with reduced motion they simply stack.
 */
export default function Journey() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const el = root.current;
      if (!el) return;
      const pin = el.querySelector<HTMLElement>("[data-pin]")!;
      const track = el.querySelector<HTMLElement>("[data-track]")!;
      const panels = gsap.utils.toArray<HTMLElement>("[data-panel]", el);
      const fill = el.querySelector("[data-rail-fill]");
      const mm = gsap.matchMedia();

      mm.add(
        {
          desk: "(min-width: 1024px) and (prefers-reduced-motion: no-preference)",
          mob: "(max-width: 1023.98px) and (prefers-reduced-motion: no-preference)",
        },
        (ctx) => {
          const { desk } = ctx.conditions as { desk: boolean; mob: boolean };
          if (desk) {
            const distance = () => Math.max(0, track.scrollWidth - window.innerWidth);
            const tl = gsap.timeline({
              defaults: { ease: "none" },
              scrollTrigger: {
                trigger: pin,
                start: "top top",
                end: () => `+=${distance()}`,
                pin: true,
                scrub: 0.8,
                anticipatePin: 1,
                invalidateOnRefresh: true,
              },
            });
            tl.to(track, { x: () => -distance() }, 0).fromTo(fill, { scaleX: 0 }, { scaleX: 1 }, 0);

            panels.forEach((panel) => {
              gsap.fromTo(
                panel.querySelector("[data-year-fill]"),
                { clipPath: "inset(0% 100% 0% 0%)" },
                {
                  clipPath: "inset(0% 0% 0% 0%)",
                  ease: "none",
                  scrollTrigger: { trigger: panel, containerAnimation: tl, start: "left 85%", end: "left 15%", scrub: true },
                }
              );
              gsap.from(panel.querySelectorAll("[data-panel-item]"), {
                opacity: 0,
                y: 40,
                duration: 1,
                ease: "expo.out",
                stagger: 0.06,
                scrollTrigger: { trigger: panel, containerAnimation: tl, start: "left 65%", toggleActions: "play none none reverse" },
              });
              gsap.fromTo(panel.querySelector("[data-media-card]"), FROM, {
                ...REST,
                ease: "none",
                scrollTrigger: { trigger: panel, containerAnimation: tl, start: "left 90%", end: "left 25%", scrub: true },
              });
            });
          } else {
            panels.forEach((panel) => {
              gsap.fromTo(
                panel.querySelector("[data-year-fill]"),
                { clipPath: "inset(0% 100% 0% 0%)" },
                { clipPath: "inset(0% 0% 0% 0%)", ease: "none", scrollTrigger: { trigger: panel, start: "top 85%", end: "top 35%", scrub: true } }
              );
              gsap.from(panel.querySelectorAll("[data-panel-item]"), {
                opacity: 0,
                y: 32,
                duration: 1,
                ease: "expo.out",
                stagger: 0.06,
                scrollTrigger: { trigger: panel, start: "top 75%", once: true },
              });
              gsap.fromTo(panel.querySelector("[data-media-card]"), FROM, {
                ...REST,
                duration: 1.4,
                ease: "expo.out",
                scrollTrigger: { trigger: panel.querySelector("[data-media-card]"), start: "top 90%", once: true },
              });
            });
          }
        }
      );
      return () => mm.revert();
    },
    { scope: root }
  );

  return (
    <section id="journey" ref={root} data-header="dark" data-chapter="journey" aria-labelledby="journey-title" className="theme-dark relative overflow-x-clip">
      <div className="wrap pt-[clamp(5rem,11vw,10rem)] pb-[clamp(3rem,6vw,5rem)]">
        <ChapterMark number={chapter.number} label="The journey" aside="2024 — 2027" />
        <div className="mt-[clamp(2.5rem,6vw,5rem)] grid items-end gap-8 lg:grid-cols-12">
          <h2 id="journey-title" className="display text-[clamp(3.6rem,10vw,11rem)] lg:col-span-8" aria-label="The story so far">
            <SplitText text="The story" className="block" />
            <SplitText text="so far." className="block pl-[12%] italic" delay={0.1} />
          </h2>
          <p className="muted max-w-[38ch] text-[clamp(1rem,1.3vw,1.2rem)] leading-relaxed lg:col-span-4 lg:pb-4">
            Three chapters — from a first internship to products with real users. Then 2027, the chapter that&rsquo;s still being written.
          </p>
        </div>
      </div>

      <div data-pin="" className="relative motion-safe:lg:h-svh motion-safe:lg:overflow-hidden">
        <ol data-track="" className="flex flex-col motion-safe:lg:h-full motion-safe:lg:w-max motion-safe:lg:flex-row">
          {journey.map((y, i) => (
            <li
              key={y.year}
              data-panel=""
              className="rule relative border-t motion-safe:lg:h-full motion-safe:lg:w-[min(94vw,1560px)] motion-safe:lg:border-t-0 motion-safe:lg:border-l"
            >
              <div className="wrap grid gap-8 py-[clamp(3rem,8vw,5rem)] motion-safe:lg:h-full motion-safe:lg:max-w-none motion-safe:lg:content-center lg:grid-cols-12 lg:gap-10">
                <div className="lg:col-span-6">
                  <p className="label flex items-center gap-3">
                    <span className="accent">{y.chapter}</span>
                    <span className="muted">
                      {String(i + 1).padStart(2, "0")} / {String(journey.length + 1).padStart(2, "0")}
                    </span>
                  </p>
                  {/* the year: an outline that fills in as the chapter arrives */}
                  <p aria-hidden="true" className="display relative mt-4 text-[clamp(7rem,28vw,13rem)] leading-[0.8] motion-safe:lg:text-[min(17vw,40svh)]">
                    <span className="outline-text block text-bone/45">{y.year}</span>
                    <span data-year-fill="" className="absolute inset-0 block text-bone">
                      {y.year}
                    </span>
                  </p>
                  <span className="sr-only">{y.year}</span>

                  {/* a real screen from that year, turning in like a card */}
                  <figure className="mt-[clamp(1.5rem,4svh,2.5rem)] flex flex-col items-start gap-4 [perspective:1200px] sm:flex-row sm:items-end sm:gap-5">
                    <div data-media-card="" className="shrink-0 [transform:rotateY(-16deg)_rotateX(6deg)] [transform-style:preserve-3d]">
                      {y.media.kind === "phone" ? (
                        <Tilt glareClassName="rounded-[clamp(1rem,2.6vw,2.1rem)]">
                          <PhoneFrame src={y.media.src} alt={y.media.alt} sizes="(min-width: 1024px) 10vw, 30vw" className="w-[min(30vw,8.5rem)] lg:w-[min(8.5vw,15svh)]" />
                        </Tilt>
                      ) : (
                        <Tilt glareClassName="rounded-[clamp(6px,0.8vw,12px)]">
                          <BrowserFrame src={y.media.src} alt={y.media.alt} sizes="(min-width: 1024px) 24vw, 62vw" className="w-[min(62vw,22rem)] lg:w-[min(24vw,46svh)]" />
                        </Tilt>
                      )}
                    </div>
                    <figcaption className="label muted max-w-[24ch] pb-1">{y.media.caption}</figcaption>
                  </figure>
                </div>

                <div className="lg:col-span-6 lg:pt-10">
                  <h3 data-panel-item="" className="display text-[clamp(2.4rem,4.4vw,4.6rem)] leading-[0.95]">
                    {y.title}
                  </h3>
                  <p data-panel-item="" className="mt-4 max-w-[44ch] text-[clamp(1.05rem,1.35vw,1.25rem)] leading-snug text-bone/85">
                    {y.summary}
                  </p>
                  <ul className="mt-8 grid max-w-[60ch] gap-0">
                    {y.points.map((p, n) => (
                      <li key={p} data-panel-item="" className="rule grid grid-cols-[2.4rem_1fr] border-t py-3 text-[15px] leading-relaxed text-bone/80">
                        <span className="label muted pt-[3px]">{String(n + 1).padStart(2, "0")}</span>
                        <span>{p}</span>
                      </li>
                    ))}
                  </ul>
                  <ul data-panel-item="" className="mt-6 flex flex-wrap gap-2" aria-label={`${y.year} keywords`}>
                    {y.tags.map((t) => (
                      <li key={t} className="label rounded-full border border-bone/20 px-3 py-1.5 text-bone/75">
                        {t}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </li>
          ))}

          {/* hand-off to the next chapter */}
          <li data-panel="" className="rule relative border-t motion-safe:lg:h-full motion-safe:lg:w-[min(62vw,1000px)] motion-safe:lg:border-t-0 motion-safe:lg:border-l">
            <a
              href="#next-chapter"
              className="wrap group flex flex-col gap-4 py-[clamp(3rem,8vw,5rem)] motion-safe:lg:h-full motion-safe:lg:max-w-none motion-safe:lg:justify-center"
            >
              <span className="label accent">Chapter IV — next</span>
              <span aria-hidden="true" className="display relative text-[clamp(7rem,28vw,13rem)] leading-[0.8] motion-safe:lg:text-[min(17vw,40svh)]">
                <span className="outline-text block text-bone/30">{nextChapter.year}</span>
                <span data-year-fill="" className="foil-text absolute inset-0 block">
                  {nextChapter.year}
                </span>
              </span>
              <span data-panel-item="" className="display text-[clamp(2rem,3.4vw,3.6rem)] leading-none italic">
                {nextChapter.title} <span className="inline-block transition-transform duration-500 group-hover:translate-x-2">→</span>
              </span>
              <span data-panel-item="" className="label muted">
                Plans &amp; work in progress — not finished work
              </span>
            </a>
          </li>
        </ol>

        {/* progress rail (desktop, pinned) */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-[clamp(1.25rem,3svh,2.5rem)] hidden motion-safe:lg:block">
          <div className="wrap">
            <div className="label muted flex justify-between">
              {[...journey.map((y) => y.year), nextChapter.year].map((y) => (
                <span key={y}>{y}</span>
              ))}
            </div>
            <div className="mt-3 h-px bg-bone/15">
              <div data-rail-fill="" className="h-full origin-left bg-ember" />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
