"use client";

import { useRef } from "react";
import { ArrowUpRight } from "lucide-react";
import { gsap, useGSAP } from "@/lib/gsap";
import { chapters, experience } from "@/data/content";
import ChapterMark from "@/components/ui/ChapterMark";
import SplitText from "@/components/ui/SplitText";
import Reveal from "@/components/ui/Reveal";

const chapter = chapters.find((c) => c.id === "experience")!;

/**
 * A ledger: the company stays pinned on the left while the roles scroll by on
 * the right, joined by a line that fills as you read (newest first).
 */
export default function Experience() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const el = root.current;
      if (!el || document.documentElement.classList.contains("reduce-motion")) return;
      gsap.fromTo(
        el.querySelector("[data-line]"),
        { scaleY: 0 },
        { scaleY: 1, ease: "none", scrollTrigger: { trigger: el.querySelector("[data-roles]"), start: "top 70%", end: "bottom 60%", scrub: true } }
      );
    },
    { scope: root }
  );

  return (
    <section id="experience" ref={root} data-header="dark" data-chapter="experience" aria-labelledby="experience-title" className="theme-dark relative pt-[clamp(5rem,11vw,10rem)] pb-[clamp(5rem,11vw,10rem)]">
      <div className="wrap">
        <ChapterMark number={chapter.number} label="Experience" aside={experience.period} />

        <div className="mt-[clamp(2.5rem,6vw,5rem)] grid gap-14 lg:grid-cols-12 lg:gap-8">
          {/* the company */}
          <div className="lg:col-span-5">
            <div className="lg:sticky lg:top-28">
              <h2 id="experience-title" className="display text-[clamp(3rem,6.4vw,6.8rem)] leading-[0.9]">
                <SplitText text={experience.company} />
              </h2>
              <p className="label muted mt-5">
                {experience.location} · {experience.period}
              </p>
              <Reveal className="mt-8 max-w-[44ch] text-[clamp(1.05rem,1.3vw,1.2rem)] leading-relaxed text-bone/85">
                <p>{experience.intro}</p>
              </Reveal>

              <Reveal className="mt-10" delay={0.1}>
                <p className="label muted">In production</p>
                <ul className="mt-3">
                  {experience.production.map((p) => (
                    <li key={p.href} className="rule border-t last:border-b">
                      <a href={p.href} target="_blank" rel="noreferrer" className="group flex items-center justify-between gap-4 py-4">
                        <span>
                          <span className="block text-[1.05rem]">{p.name}</span>
                          <span className="label muted mt-1 block">{p.detail}</span>
                        </span>
                        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-bone/25 transition-colors duration-300 group-hover:border-ember group-hover:bg-ember group-hover:text-ink">
                          <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                        </span>
                      </a>
                    </li>
                  ))}
                </ul>
              </Reveal>
            </div>
          </div>

          {/* the roles */}
          <ol data-roles="" className="relative lg:col-span-6 lg:col-start-7">
            <span aria-hidden="true" className="absolute top-2 bottom-2 left-[7px] w-px bg-bone/15">
              <span data-line="" className="absolute inset-0 origin-top bg-ember" />
            </span>
            {experience.roles.map((r) => (
              <li key={r.role} className="relative pb-[clamp(3rem,6vw,5rem)] pl-10 last:pb-0">
                <span aria-hidden="true" className={r.current ? "absolute top-2 left-0 h-[15px] w-[15px] rounded-full bg-ember ring-4 ring-ember/20" : "absolute top-2 left-0 h-[15px] w-[15px] rounded-full border border-bone/50 bg-ink"} />
                <Reveal>
                  <p className="label flex flex-wrap items-center gap-3">
                    <span className={r.current ? "accent" : "muted"}>{r.period}</span>
                    {r.current ? <span className="rounded-full bg-ember px-2 py-0.5 text-ink">Current</span> : null}
                  </p>
                  <h3 className="display mt-3 text-[clamp(2.4rem,4.4vw,4.4rem)] leading-[0.95]">{r.role}</h3>
                  <p className="mt-3 text-[clamp(1.05rem,1.3vw,1.2rem)] text-bone/85">{r.summary}</p>
                  <ul className="mt-6">
                    {r.points.map((p, i) => (
                      <li key={p} className="rule grid grid-cols-[2.2rem_1fr] border-t py-3 text-[15px] leading-relaxed text-bone/80">
                        <span className="label muted pt-[3px]">{String(i + 1).padStart(2, "0")}</span>
                        <span>{p}</span>
                      </li>
                    ))}
                  </ul>
                  <ul className="mt-5 flex flex-wrap gap-1.5" aria-label="Technologies">
                    {r.tech.map((t) => (
                      <li key={t} className="label rounded-full border border-bone/15 px-2.5 py-1 text-bone/70">
                        {t}
                      </li>
                    ))}
                  </ul>
                </Reveal>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
