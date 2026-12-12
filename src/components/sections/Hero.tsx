"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowDown, ArrowUpRight } from "lucide-react";
import { gsap, useGSAP } from "@/lib/gsap";
import { onIntroDone } from "@/lib/intro";
import { optimized } from "@/lib/image";
import { hero, projects, siteConfig } from "@/data/content";
import { useFinePointer, useReducedMotionPref } from "@/hooks/useMedia";
import SplitText from "@/components/ui/SplitText";
import Magnetic from "@/components/ui/Magnetic";
import ImageTrail from "@/components/ui/ImageTrail";
import LocalTime from "@/components/ui/LocalTime";
import HeroVisual from "./HeroVisual";
import { useScramble } from "@/components/ui/ScrambleText";
import { useResumePreview } from "@/components/resume/Resume";

const trailImages = projects.flatMap((p) => p.media.map((m) => ({ src: optimized(m.src, m.kind === "phone" ? 256 : 384), alt: "" })));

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
      <span className="text-ember-ink">Now</span>
      <span aria-hidden="true" className="truncate">
        {text}
      </span>
    </p>
  );
}

const NAME =
  "display block text-[min(29vw,15.5svh)] leading-[0.8] short:text-[21svh] lg:text-[min(calc((100vw-2*var(--gutter))/5.1),27svh,30rem)]";

export default function Hero() {
  const root = useRef<HTMLElement>(null);
  const fine = useFinePointer();
  const reduce = useReducedMotionPref();
  const openResume = useResumePreview();

  useGSAP(
    () => {
      const el = root.current;
      if (!el || document.documentElement.classList.contains("reduce-motion")) return;
      const visual = el.querySelector("[data-hero-visual]");
      const fades = el.querySelectorAll("[data-hero-fade]");
      gsap.set(fades, { opacity: 0, y: 24 });
      const stop = onIntroDone(() => {
        gsap.to(fades, { opacity: 1, y: 0, duration: 1.1, ease: "expo.out", stagger: 0.07, delay: 0.55 });
      });

      // Scroll-out: the name parts drift apart, the screens sink, the copy dissolves.
      const tl = gsap.timeline({ scrollTrigger: { trigger: el, start: "top top", end: "bottom top", scrub: 0.5 } });
      tl.to("[data-hero-first]", { xPercent: -14, ease: "none" }, 0)
        .to("[data-hero-last]", { xPercent: 14, ease: "none" }, 0)
        .to(visual, { yPercent: 16, scale: 0.94, ease: "none" }, 0)
        .to("[data-hero-copy]", { opacity: 0, y: -40, ease: "none" }, 0);
      return stop;
    },
    { scope: root }
  );

  return (
    <section
      id="top"
      ref={root}
      data-header="light"
      className="relative isolate min-h-[100svh] overflow-hidden bg-bone pt-[72px]"
      aria-labelledby="hero-title"
    >
      <ImageTrail images={trailImages} disabled={!fine || reduce} className="flex min-h-[calc(100svh-72px)] flex-col" imageClassName="w-40 rounded-[6px] ring-1 ring-ink/10 xl:w-48">
        {/* top meta row */}
        <div data-hero-copy="" className="wrap relative z-30 flex items-center justify-between gap-6 pt-4">
          <div data-hero-fade="" className="label flex items-center gap-3 whitespace-nowrap">
            <span className="text-ember-ink">(01)</span>
            <span className="sm:hidden">{hero.roles[0]}</span>
            <span className="hidden sm:inline">{hero.roles.join(" / ")}</span>
          </div>
          <div data-hero-fade="" className="hidden max-w-[46ch] min-w-0 xl:block">
            <NowTicker />
          </div>
          <div data-hero-fade="" className="label hidden items-center gap-2 whitespace-nowrap sm:flex">
            <span>{siteConfig.location}</span>
            <span className="opacity-40">·</span>
            <LocalTime />
          </div>
        </div>

        {/* the name — two staggered lines on phones, one line edge to edge on desktop */}
        <h1
          id="hero-title"
          className="wrap relative z-20 mt-[clamp(0.75rem,2.5vh,2rem)] lg:flex lg:items-baseline lg:justify-between"
          aria-label={`${hero.firstName} ${hero.lastName} — ${hero.roles.join(", ")}`}
        >
          <span data-hero-first="" className="block">
            <SplitText
              text={hero.firstName.toUpperCase()}
              by="char"
              trigger="intro"
              stagger={0.05}
              duration={1.4}
              className={NAME}
            />
          </span>
          <span data-hero-last="" className="block text-right">
            <SplitText
              text={hero.lastName.toUpperCase()}
              by="char"
              trigger="intro"
              delay={0.12}
              stagger={0.05}
              duration={1.4}
              className={NAME}
            />
          </span>
        </h1>

        {/* statement · software visual · actions */}
        <div className="wrap relative z-30 grid flex-1 grid-rows-[minmax(8rem,1fr)_auto_auto] items-end gap-4 pt-4 pb-5 short:grid-cols-[minmax(0,1fr)_auto] short:grid-rows-none short:pb-4 sm:pb-8 lg:grid-cols-[minmax(0,1fr)_min(30vw,52svh)_minmax(0,1fr)] lg:grid-rows-1 lg:gap-8 lg:pt-[3svh]">
          {/* real app screens — fill the space left on phones, the middle column on desktop */}
          <div data-hero-visual="" className="relative order-first h-full min-h-[8rem] self-stretch short:hidden lg:order-none lg:col-start-2 lg:row-start-1">
            <HeroVisual stackClassName="absolute inset-y-0 left-1/2 aspect-[100/108] h-full max-w-full -translate-x-1/2 lg:inset-y-auto lg:top-0 lg:h-[118%] lg:max-w-[108%] xl:max-w-[135%]" />
          </div>
          <div data-hero-copy="" className="lg:col-start-1 lg:row-start-1">
            <p data-hero-fade="" className="display max-w-[24ch] text-[clamp(1.35rem,min(2.4vw,4.2svh),2.5rem)] leading-[1.04] italic">
              {hero.statement}
            </p>
          </div>
          <div data-hero-copy="" className="flex flex-col gap-4 lg:col-start-3 lg:row-start-1 lg:items-end lg:gap-5">
            <div data-hero-fade="" className="flex flex-wrap items-center gap-2.5 sm:gap-3 lg:justify-end">
              <Magnetic>
                <a href="#work" className="press group inline-flex items-center gap-3 rounded-full bg-ink py-2 pr-2 pl-5 text-[15px] sm:pl-6 font-medium text-bone">
                  <span className="sm:hidden">Selected work</span>
                  <span className="hidden sm:inline">View selected work</span>
                  <span className="flex h-10 w-10 items-center justify-center rounded-full bg-ember text-ink transition-transform duration-500 group-hover:rotate-[-45deg]">
                    <ArrowDown className="h-4 w-4" />
                  </span>
                </a>
              </Magnetic>
              <Magnetic>
                <button
                  type="button"
                  onClick={openResume}
                  aria-haspopup="dialog"
                  className="press group inline-flex items-center gap-2 rounded-full border border-ink/30 bg-bone/70 px-5 py-[17px] text-[15px] leading-none font-medium backdrop-blur-sm transition-colors hover:border-ink hover:bg-ink hover:text-bone sm:px-6"
                >
                  <span className="sm:hidden">Résumé</span>
                  <span className="hidden sm:inline">View résumé</span>
                  <ArrowUpRight className="h-4 w-4 transition-transform duration-500 group-hover:rotate-45" />
                </button>
              </Magnetic>
            </div>
            <div data-hero-fade="" className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 lg:flex-col lg:items-end">
              {siteConfig.showAvailability ? (
                <span className="label inline-flex items-center gap-2.5">
                  <span className="status-dot" aria-hidden="true" />
                  <span className="sm:hidden lg:inline xl:hidden">{siteConfig.availabilityShort}</span>
                  <span className="hidden sm:inline lg:hidden xl:inline">{siteConfig.availabilityLabel}</span>
                </span>
              ) : null}
              <a href="#about" className="label group hidden items-center gap-3 lg:inline-flex" aria-label="Scroll to the story">
                Scroll <span className="hidden xl:inline">— the story starts in</span> 2024
                <span className="relative block h-9 w-px overflow-hidden bg-ink/20" aria-hidden="true">
                  <span className="absolute inset-x-0 top-0 h-1/2 animate-[scrollcue_1.8s_cubic-bezier(.76,0,.24,1)_infinite] bg-ink" />
                </span>
              </a>
            </div>
          </div>
        </div>
      </ImageTrail>
    </section>
  );
}
