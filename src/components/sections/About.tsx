"use client";

import Image from "next/image";
import { useRef } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import { about, chapters, projects } from "@/data/content";
import ChapterMark from "@/components/ui/ChapterMark";
import SplitText from "@/components/ui/SplitText";
import Reveal from "@/components/ui/Reveal";

const chapter = chapters.find((c) => c.id === "about")!;
const media = (id: string, i = 0) => projects.find((p) => p.id === id)!.media[i];
const leadShot = media("hrms", 1);

/** Four real images, offset on an asymmetric grid; each drifts at its own speed. */
const collage = [
  {
    item: media("atheleos", 0),
    caption: "Atheleos — atheleos.in",
    speed: 0.06,
    className: "col-span-12 row-start-2 mt-10 sm:col-span-10 sm:col-start-3 lg:col-span-7 lg:col-start-6 lg:row-start-1 lg:mt-[8%]",
    sizes: "(min-width: 1024px) 50vw, (min-width: 640px) 80vw, 92vw",
  },
  {
    item: media("bhc", 1),
    caption: "Healthcare Conclave — mobile",
    speed: -0.18,
    className: "col-span-5 col-start-8 row-start-1 self-end sm:col-span-3 sm:col-start-9 lg:col-span-2 lg:col-start-6 lg:row-start-2 lg:-mt-28",
    sizes: "(min-width: 1024px) 16vw, (min-width: 640px) 24vw, 40vw",
  },
  {
    item: media("ai-voice", 0),
    caption: "AI voice agent — open source",
    speed: -0.06,
    className: "col-span-9 col-start-4 row-start-3 mt-10 sm:col-span-7 sm:col-start-1 lg:col-span-4 lg:col-start-8 lg:row-start-2 lg:mt-12",
    sizes: "(min-width: 1024px) 34vw, (min-width: 640px) 56vw, 72vw",
  },
] as const;

export default function About() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const el = root.current;
      if (!el || document.documentElement.classList.contains("reduce-motion")) return;

      // The intro reads itself in: each word brightens as the paragraph scrolls through.
      gsap.fromTo(
        el.querySelectorAll("[data-word]"),
        { opacity: 0.16 },
        {
          opacity: 1,
          ease: "none",
          stagger: 0.05,
          scrollTrigger: { trigger: el.querySelector("[data-intro]"), start: "top 80%", end: "bottom 45%", scrub: true },
        }
      );

      el.querySelectorAll<HTMLElement>("[data-speed]").forEach((node) => {
        const speed = Number(node.dataset.speed);
        gsap.fromTo(
          node,
          { yPercent: speed * 60 },
          { yPercent: -speed * 60, ease: "none", scrollTrigger: { trigger: node, start: "top bottom", end: "bottom top", scrub: true } }
        );
      });

      const lead = el.querySelector("[data-lead-shot]");
      gsap.fromTo(
        lead,
        { clipPath: "inset(0% 0% 100% 0%)" },
        { clipPath: "inset(0% 0% 0% 0%)", ease: "expo.out", duration: 1.6, scrollTrigger: { trigger: lead, start: "top 85%", once: true } }
      );
    },
    { scope: root }
  );

  return (
    <section
      id="about"
      ref={root}
      data-header="light"
      data-chapter="about"
      aria-labelledby="about-title"
      className="relative scroll-mt-0 bg-bone pt-[clamp(5rem,12vw,10rem)] pb-[clamp(5rem,10vw,9rem)]"
    >
      <div className="wrap">
        <ChapterMark number={chapter.number} label={about.label} aside="About" />

        <h2 id="about-title" className="sr-only">
          About Sahil
        </h2>

        <p data-intro="" className="display mt-[clamp(2.5rem,6vw,5rem)] max-w-[22ch] text-[clamp(2.1rem,5vw,5.6rem)] leading-[0.98] text-balance">
          {about.intro.split(" ").map((w, i) => (
            <span key={i} data-word="" className="inline">
              {w}{" "}
            </span>
          ))}
        </p>

        {/* collage */}
        <div className="relative mt-[clamp(3.5rem,9vw,8rem)] grid grid-cols-12 gap-x-[clamp(12px,2vw,32px)]">
          {/* lead image: the HR app's attendance screen, staged on paper */}
          <figure className="col-span-6 col-start-1 row-start-1 sm:col-span-5 lg:col-span-4 lg:row-span-2">
            <div data-lead-shot="" className="relative flex aspect-[4/5] items-end justify-center overflow-hidden bg-bone-2 pt-[10%]">
              <div className="w-[56%] translate-y-[14%] overflow-hidden rounded-[1.4rem] border-[5px] border-ink bg-ink shadow-[0_40px_80px_-40px_rgba(14,14,12,.6)]">
                <Image src={leadShot.src} alt={leadShot.alt} sizes="(min-width: 1024px) 18vw, (min-width: 640px) 24vw, 32vw" placeholder="blur" className="block h-auto w-full" />
              </div>
            </div>
            <figcaption className="label muted mt-3 flex justify-between gap-3">
              <span>Fig. 01</span>
              <span className="text-right">HR app — daily attendance</span>
            </figcaption>
          </figure>

          {collage.map(({ item, caption, speed, className, sizes }, i) => (
            <figure key={caption} data-speed={speed} className={className}>
              <div className={item.kind === "phone" ? "overflow-hidden rounded-[1.2rem] border-[5px] border-ink" : "overflow-hidden rounded-[6px] bg-ink-3 p-[clamp(3px,0.4vw,6px)]"}>
                <Image src={item.src} alt={item.alt} sizes={sizes} placeholder="blur" className="block h-auto w-full rounded-[3px]" />
              </div>
              <figcaption className="label muted mt-3 flex justify-between gap-3">
                <span>Fig. 0{i + 2}</span>
                <span className="text-right">{caption}</span>
              </figcaption>
            </figure>
          ))}
        </div>

        {/* story + details */}
        <div className="mt-[clamp(4rem,9vw,8rem)] grid gap-12 lg:grid-cols-12 lg:gap-8">
          <div className="lg:col-span-5">
            <SplitText
              as="p"
              text="Web, mobile, backend and AI — one person, the whole path."
              className="display block text-[clamp(1.9rem,3vw,3.1rem)] leading-[1.02] italic"
              stagger={0.03}
            />
            <Reveal className="mt-8 grid max-w-[52ch] gap-5 text-[17px] leading-relaxed text-ink/80" stagger={0.1}>
              {about.body.map((p) => (
                <p key={p.slice(0, 24)}>{p}</p>
              ))}
            </Reveal>
          </div>

          <Reveal as="dl" className="lg:col-span-6 lg:col-start-7" stagger={0.06}>
            {about.details.map((d) => (
              <div key={d.label} className="rule grid grid-cols-[minmax(7.5rem,0.42fr)_1fr] gap-4 border-t py-4 last:border-b sm:py-5">
                <dt className="label muted pt-1">{d.label}</dt>
                <dd className="text-[clamp(1.05rem,1.4vw,1.3rem)] leading-snug">{d.value}</dd>
              </div>
            ))}
          </Reveal>
        </div>
      </div>
    </section>
  );
}
