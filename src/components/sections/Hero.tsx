"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowDown, ArrowUpRight } from "lucide-react";
import { gsap, useGSAP } from "@/lib/gsap";
import { onIntroDone } from "@/lib/intro";
import { chapters, hero, siteConfig } from "@/data/content";
import { useReducedMotionPref } from "@/hooks/useMedia";
import SplitText from "@/components/ui/SplitText";
import Magnetic from "@/components/ui/Magnetic";
import LocalTime from "@/components/ui/LocalTime";
import ArtCanvas from "@/components/art/ArtCanvas";
import { useScramble } from "@/components/ui/ScrambleText";
import { useResumePreview } from "@/components/resume/Resume";

function NowTicker() {
  const [i, setI] = useState(0);
  const [text, run] = useScramble(hero.now[0]);
  const reduce = useReducedMotionPref();
  useEffect(() => {
    if (reduce) return;
    const id = window.setInterval(() => setI((v) => (v + 1) % hero.now.length), 3600);
    return () => window.clearInterval(id);
  }, [reduce]);
  useEffect(() => {
    run(hero.now[i]);
  }, [i, run]);
  return (
    <p className="label flex min-w-0 items-center gap-3" aria-label={`Now: ${hero.now.join("; ")}`}>
      <span className="inline-flex shrink-0 items-center gap-2 text-volt">
        <span className="status-dot" aria-hidden="true" />
        Now
      </span>
      <span aria-hidden="true" className="truncate">
        {text}
      </span>
    </p>
  );
}

/* One size for both halves of the name: the width that fits "SAHIL", the statement and "KUMAR" on one line. */
const NAME =
  "display block text-[31vw] leading-[0.8] short:text-[24svh] lg:text-[min(calc((100vw-2*var(--gutter)-15rem)/4.6),31svh,26rem)]";

export default function Hero() {
  const root = useRef<HTMLElement>(null);
  const openResume = useResumePreview();

  useGSAP(
    () => {
      const el = root.current;
      if (!el || document.documentElement.classList.contains("reduce-motion")) return;
      const fades = el.querySelectorAll("[data-hero-fade]");
      gsap.set(fades, { opacity: 0, y: 18 });
      const reel = el.querySelector<HTMLElement>("[data-reel]");
      gsap.set(reel, { clipPath: "inset(0% 50% 0% 50%)" });
      const stop = onIntroDone(() => {
        gsap.to(fades, { opacity: 1, y: 0, duration: 1, ease: "expo.out", stagger: 0.06, delay: 0.5 });
        gsap.to(reel, { clipPath: window.innerWidth >= 1024 ? "inset(0% 31% 0% 31%)" : "inset(0% 0% 0% 0%)", duration: 1.6, ease: "expo.inOut", delay: 0.35 });
      });

      // Scroll-out: the name parts drift apart while the reel opens to the full frame.
      const mm = gsap.matchMedia();
      mm.add("(min-width: 1024px)", () => {
        gsap
          .timeline({ scrollTrigger: { trigger: el, start: "top top", end: "bottom 30%", scrub: 0.6 } })
          .to("[data-hero-first]", { xPercent: -12, ease: "none" }, 0)
          .to("[data-hero-last]", { xPercent: 12, ease: "none" }, 0)
          .fromTo(reel, { clipPath: "inset(0% 31% 0% 31%)" }, { clipPath: "inset(0% 0% 0% 0%)", ease: "none", immediateRender: false }, 0);
      });
      return () => {
        stop();
        mm.revert();
      };
    },
    { scope: root }
  );

  const total = String(chapters.length).padStart(2, "0");

  return (
    <section id="top" ref={root} data-header="dark" className="theme-dark relative isolate flex min-h-[100svh] flex-col overflow-hidden pt-[64px]" aria-labelledby="hero-title">
      {/* the name: SAHIL · statement · KUMAR */}
      <h1 id="hero-title" className="wrap relative z-10 text-volt" aria-label={`${hero.firstName} ${hero.lastName} — ${hero.roles.join(", ")}`}>
        <span className="grid grid-cols-[auto_1fr] items-start lg:grid-cols-[auto_1fr_auto] lg:gap-6">
          <span data-hero-first="" className="block">
            <SplitText text={hero.firstName.toUpperCase()} by="char" trigger="intro" stagger={0.05} duration={1.3} className={NAME} />
          </span>
          <span data-hero-fade="" aria-hidden="true" className="label mt-[1.2em] ml-auto hidden max-w-[17ch] text-[15px] leading-[1.15] lg:block">
            {hero.statement}
          </span>
          <span data-hero-last="" className="col-span-2 block text-right lg:col-span-1">
            <SplitText text={hero.lastName.toUpperCase()} by="char" trigger="intro" delay={0.12} stagger={0.05} duration={1.3} className={NAME} />
          </span>
        </span>
      </h1>

      {/* small print: roles, since, counter, place */}
      <div className="wrap relative z-10 mt-4 grid grid-cols-2 gap-x-6 gap-y-4 text-volt lg:mt-5 lg:grid-cols-12">
        <p data-hero-fade="" className="label col-span-2 max-w-[30ch] lg:hidden">
          {hero.statement}
        </p>
        <p data-hero-fade="" className="label lg:col-span-2">
          {hero.roles[0]}
          <br />
          &amp; {hero.roles[1].toLowerCase()}
        </p>
        <p data-hero-fade="" className="label lg:col-span-2 lg:col-start-4">
          Building since
          <br />
          {hero.since}
        </p>
        <div data-hero-fade="" className="label hidden lg:col-span-3 lg:col-start-7 lg:block">
          <p className="flex justify-between">
            <span>00</span>
            <span>/</span>
            <span>{total}</span>
          </p>
          <p className="mt-2">
            Based in
            <br />
            {siteConfig.location} · <LocalTime />
          </p>
        </div>
        <div data-hero-fade="" className="col-span-2 flex flex-wrap items-center gap-2.5 lg:col-span-3 lg:col-start-10 lg:justify-end">
          <Magnetic>
            <a href="#work" className="press group inline-flex items-center gap-3 rounded-full bg-volt py-1.5 pr-1.5 pl-5 text-[15px] font-semibold text-ink">
              See the work
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-ink text-volt transition-transform duration-500 group-hover:rotate-[-45deg]">
                <ArrowDown className="h-4 w-4" />
              </span>
            </a>
          </Magnetic>
          <Magnetic>
            <button
              type="button"
              onClick={openResume}
              aria-haspopup="dialog"
              className="press group inline-flex items-center gap-2 rounded-full border border-volt/50 px-5 py-[13px] text-[15px] leading-none font-semibold text-volt transition-colors hover:bg-volt hover:text-ink"
            >
              Résumé
              <ArrowUpRight className="h-4 w-4 transition-transform duration-500 group-hover:rotate-45" />
            </button>
          </Magnetic>
        </div>
      </div>

      {/* the reel: a live generative piece that opens to the full frame as you scroll */}
      <div className="relative mt-[clamp(1rem,3svh,2.5rem)] flex min-h-[clamp(9rem,34svh,30rem)] flex-1 flex-col short:hidden">
        <div data-reel="" className="absolute inset-0">
          <ArtCanvas piece={0} className="absolute inset-0" maxDpr={1.25} poster sizes="100vw" />
          <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-ink/80 to-transparent">
            <div className="wrap flex items-end justify-between gap-6 pt-10 pb-4">
              <div className="min-w-0 max-w-[52ch] text-bone">
                <NowTicker />
              </div>
              <a href="#work" className="label hidden shrink-0 items-center gap-2 text-bone sm:inline-flex">
                Scroll — now showing <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
