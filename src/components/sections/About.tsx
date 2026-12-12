"use client";

import { useRef } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import { about, chapters, hero, siteConfig } from "@/data/content";
import { ART_PIECES } from "@/lib/art";
import ChapterMark from "@/components/ui/ChapterMark";
import Reveal from "@/components/ui/Reveal";
import ArtCanvas from "@/components/art/ArtCanvas";
import FilmFrame from "@/components/art/FilmFrame";

const chapter = chapters.find((c) => c.id === "about")!;

/** Giant words that slide across the page in opposite directions as you scroll. */
const WORDS = [
  { text: "Web—", dir: -1, indent: "pl-[4vw]" },
  { text: "Mobile—", dir: 1, indent: "pl-[22vw]" },
  { text: "Backend—", dir: -1, indent: "pl-[8vw]" },
  { text: "& AI.", dir: 1, indent: "pl-[38vw]" },
];

export default function About() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const el = root.current;
      if (!el || document.documentElement.classList.contains("reduce-motion")) return;

      // The intro reads itself in: each word darkens as the paragraph scrolls through.
      gsap.fromTo(
        el.querySelectorAll("[data-word]"),
        { opacity: 0.14 },
        {
          opacity: 1,
          ease: "none",
          stagger: 0.05,
          scrollTrigger: { trigger: el.querySelector("[data-intro]"), start: "top 82%", end: "bottom 50%", scrub: true },
        }
      );

      // the name halves part around the print
      const head = el.querySelector("[data-about-head]");
      const range = { trigger: head, start: "top bottom", end: "bottom top", scrub: true };
      gsap.fromTo("[data-about-first]", { xPercent: 0 }, { xPercent: -10, ease: "none", scrollTrigger: range });
      gsap.fromTo("[data-about-last]", { xPercent: 0 }, { xPercent: 10, ease: "none", scrollTrigger: { ...range } });
      gsap.fromTo("[data-about-print]", { rotate: -9, yPercent: 10 }, { rotate: 4, yPercent: -10, ease: "none", scrollTrigger: { ...range } });

      el.querySelectorAll<HTMLElement>("[data-slide]").forEach((node) => {
        const dir = Number(node.dataset.slide);
        gsap.fromTo(node, { xPercent: -14 * dir }, { xPercent: 14 * dir, ease: "none", scrollTrigger: { trigger: node, start: "top bottom", end: "bottom top", scrub: true } });
      });
      gsap.fromTo("[data-film]", { rotate: -14, xPercent: 18 }, { rotate: -4, xPercent: -10, ease: "none", scrollTrigger: { trigger: el.querySelector("[data-words]"), start: "top bottom", end: "bottom top", scrub: true } });
    },
    { scope: root }
  );

  return (
    <section id="about" ref={root} data-header="light" data-chapter="about" aria-labelledby="about-title" className="theme-white relative overflow-x-clip pt-[clamp(5rem,10vw,9rem)] pb-[clamp(5rem,10vw,9rem)]">
      <div className="wrap">
        <ChapterMark number={chapter.number} label={about.label} aside="About" />
      </div>

      {/* the name around a tilted print */}
      <div data-about-head="" className="relative mt-[clamp(2rem,5vw,4rem)]">
        <h2 id="about-title" className="sr-only">
          About {siteConfig.name}
        </h2>
        <div aria-hidden="true" className="wrap relative">
          <p data-about-first="" className="display text-right text-[clamp(5.5rem,24vw,24rem)] leading-[0.8] text-volt">
            {hero.firstName}
          </p>
          <div className="relative z-10 -my-[6vw] flex justify-center">
            <div data-about-print="" className="w-[min(62vw,24rem)] rotate-[-4deg] bg-white p-[3%] shadow-[0_40px_90px_-30px_rgba(0,0,0,.45)] lg:w-[min(30vw,28rem)]">
              <ArtCanvas piece={0} offset={40} className="aspect-[4/5] w-full" poster sizes="(min-width: 1024px) 30vw, 62vw" />
              <p className="label mt-3 flex justify-between text-ink">
                <span>“{ART_PIECES[0].title}”</span>
                <span className="text-ink/60">Generative · 2026</span>
              </p>
            </div>
          </div>
          <p data-about-last="" className="display text-[clamp(5.5rem,24vw,24rem)] leading-[0.8] text-volt">
            {hero.lastName}
          </p>
        </div>
        <div className="wrap mt-6 flex justify-between gap-6">
          <p className="label">
            Based in
            <br />
            {about.details[0].value}
          </p>
          <p className="label text-right">
            Since
            <br />
            {hero.since}
          </p>
        </div>
      </div>

      {/* the intro, read in */}
      <div className="wrap mt-[clamp(4rem,9vw,8rem)]">
        <p data-intro="" className="mx-auto max-w-[30ch] text-[clamp(1.6rem,3.2vw,3rem)] leading-[1.08] font-bold tracking-[-0.02em] text-balance lg:ml-[17%]">
          {about.intro.split(" ").map((w, i) => (
            <span key={i} data-word="" className="inline">
              {w}{" "}
            </span>
          ))}
        </p>
      </div>

      {/* label + text rows */}
      <div className="wrap mt-[clamp(3.5rem,7vw,6rem)]">
        <Reveal className="grid gap-10 lg:grid-cols-12" stagger={0.1}>
          <div className="grid gap-3 lg:col-span-6 lg:grid-cols-[minmax(9rem,0.36fr)_1fr] lg:gap-6">
            <h3 className="label font-bold">Where it started</h3>
            <p className="max-w-[46ch] text-[17px] leading-relaxed text-ink/85">{about.body[0]}</p>
          </div>
          <div className="grid gap-3 lg:col-span-6 lg:grid-cols-[minmax(9rem,0.36fr)_1fr] lg:gap-6">
            <h3 className="label font-bold">What I build</h3>
            <p className="max-w-[46ch] text-[17px] leading-relaxed text-ink/85">{about.body[1]}</p>
          </div>
        </Reveal>
      </div>

      {/* giant words, with a frame of film crossing them */}
      <div data-words="" className="relative mt-[clamp(4rem,9vw,8rem)]">
        <p className="sr-only">Web, mobile, backend and AI.</p>
        {WORDS.map((w) => (
          <p key={w.text} aria-hidden="true" className={`display text-[clamp(4.5rem,17vw,17rem)] leading-[0.84] whitespace-nowrap text-volt ${w.indent}`}>
            <span data-slide={w.dir} className="inline-block">
              {w.text}
            </span>
          </p>
        ))}
        {/* on phones the frame sits under the words instead of covering them */}
        <div className="pointer-events-none mt-10 flex justify-center lg:absolute lg:inset-0 lg:mt-0 lg:items-center lg:justify-end lg:pr-[4vw]">
          <div data-film="" className="w-[min(84vw,40rem)] rotate-[-8deg]">
            <FilmFrame piece={2} edge="SK · VOLT 400" frameNo="24" live />
          </div>
        </div>
      </div>

      {/* details */}
      <div className="wrap mt-[clamp(4rem,9vw,8rem)]">
        <Reveal as="dl" className="grid gap-x-8 sm:grid-cols-2 lg:grid-cols-3" stagger={0.05}>
          {about.details.map((d) => (
            <div key={d.label} className="rule border-t py-5">
              <dt className="label text-volt-ink">{d.label}</dt>
              <dd className="mt-2 text-[clamp(1.1rem,1.5vw,1.35rem)] leading-snug font-semibold">{d.value}</dd>
            </div>
          ))}
        </Reveal>
      </div>
    </section>
  );
}
