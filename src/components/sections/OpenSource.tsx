"use client";

import { useEffect, useRef } from "react";
import { ArrowUpRight, GitFork, Github, Star } from "lucide-react";
import { gsap, useGSAP } from "@/lib/gsap";
import type { GithubData } from "@/lib/github";
import { chapters } from "@/data/content";
import ChapterMark from "@/components/ui/ChapterMark";
import SplitText from "@/components/ui/SplitText";
import Reveal from "@/components/ui/Reveal";
import Odometer from "@/components/ui/Odometer";
import { cn } from "@/lib/utils";

const chapter = chapters.find((c) => c.id === "open-source")!;
const monthYear = new Intl.DateTimeFormat("en-GB", { month: "short", year: "numeric", timeZone: "UTC" });
const LEVEL_BG = ["bg-ink/[0.07]", "bg-volt/30", "bg-volt/55", "bg-volt/80", "bg-volt"];
const LANG_BG = ["bg-ink", "bg-ink/75", "bg-volt", "bg-ink/45", "bg-ink/30", "bg-ink/15"];

function Calendar({ weeks }: { weeks: NonNullable<GithubData["contributions"]>["weeks"] }) {
  const scroller = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = scroller.current;
    if (el) el.scrollLeft = el.scrollWidth; // newest weeks first on narrow screens
  }, []);
  return (
    <div ref={scroller} className="no-scrollbar overflow-x-auto" tabIndex={0} aria-label="Contribution calendar for the last year (scrollable)">
      <div data-cal="" className="flex w-max gap-[3px]" role="img" aria-label="Contribution activity, one square per day">
        {weeks.map((w, i) => (
          <div key={i} data-cal-col="" className="grid grid-rows-7 gap-[3px]">
            {/* the first week can start mid-week: pad it so weekdays line up */}
            {i === 0 ? Array.from({ length: 7 - w.length }, (_, k) => <span key={`pad-${k}`} className="block h-[11px] w-[11px] sm:h-[12px] sm:w-[12px]" />) : null}
            {w.map((d) => (
              <span key={d.date} title={d.date} className={cn("block h-[11px] w-[11px] rounded-[2px] sm:h-[12px] sm:w-[12px]", LEVEL_BG[d.level])} />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

export default function OpenSource({ data }: { data: GithubData }) {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const el = root.current;
      if (!el || document.documentElement.classList.contains("reduce-motion")) return;
      const cols = el.querySelectorAll("[data-cal-col]");
      if (cols.length) {
        gsap.from(cols, {
          opacity: 0,
          y: 10,
          duration: 0.6,
          ease: "power3.out",
          stagger: { each: 0.012 },
          scrollTrigger: { trigger: el.querySelector("[data-cal]"), start: "top 85%", once: true },
        });
      }
      const langs = el.querySelectorAll("[data-lang]");
      if (langs.length) gsap.from(langs, {
        scaleX: 0,
        transformOrigin: "left center",
        duration: 1.2,
        ease: "expo.out",
        stagger: 0.08,
        scrollTrigger: { trigger: el.querySelector("[data-langs]"), start: "top 90%", once: true },
      });
    },
    { scope: root }
  );

  const totalLangRepos = data.languages.reduce((n, l) => n + l.repos, 0);

  return (
    <section id="open-source" ref={root} data-header="light" data-chapter="open-source" aria-labelledby="oss-title" className="relative bg-bone pt-[clamp(5rem,11vw,10rem)] pb-[clamp(5rem,10vw,9rem)]">
      <div className="wrap">
        <ChapterMark number={chapter.number} label="Open source" aside={data.live ? "Live from the GitHub API" : "github.com/" + data.profileUrl.split("/").pop()} />

        <div className="mt-[clamp(2.5rem,6vw,5rem)] grid items-end gap-8 lg:grid-cols-12">
          <h2 id="oss-title" className="display text-[clamp(3.4rem,9vw,10rem)] leading-[0.86] lg:col-span-8" aria-label="Built in the open">
            <SplitText text="Built in" className="block" />
            <SplitText text="the open." className="block pl-[0.9em] text-volt-ink" delay={0.08} />
          </h2>
          <Reveal className="lg:col-span-4 lg:pb-4">
            <p className="muted max-w-[38ch] text-[clamp(1rem,1.25vw,1.15rem)] leading-relaxed">
              Public repositories only. Numbers come straight from GitHub and refresh every hour; nothing private is ever shown here.
            </p>
          </Reveal>
        </div>

        {/* figures */}
        <div className="mt-[clamp(3rem,6vw,5rem)] grid gap-10 lg:grid-cols-12 lg:gap-8">
          <div className="grid grid-cols-2 gap-6 lg:col-span-4">
            {data.publicRepos !== null ? (
              <div className="rule border-t pt-4">
                <Odometer value={data.publicRepos} className="display text-[clamp(3.6rem,6vw,6rem)] leading-none" />
                <p className="label muted mt-2">Public repositories</p>
              </div>
            ) : null}
            {data.contributions ? (
              <div className="rule border-t pt-4">
                <Odometer value={data.contributions.total} className="display text-[clamp(3.6rem,6vw,6rem)] leading-none" />
                <p className="label muted mt-2">Contributions, last year</p>
              </div>
            ) : null}
            {data.publicRepos === null && !data.contributions ? (
              <p className="muted col-span-2 text-[15px] leading-relaxed">Live numbers are unavailable right now — the full picture is on the GitHub profile.</p>
            ) : null}
          </div>

          <div className="min-w-0 lg:col-span-8">
            {data.contributions ? (
              <Reveal>
                <Calendar weeks={data.contributions.weeks} />
                <div className="label muted mt-3 flex items-center justify-end gap-2">
                  Less
                  {LEVEL_BG.map((c) => (
                    <span key={c} className={cn("h-[11px] w-[11px] rounded-[2px]", c)} aria-hidden="true" />
                  ))}
                  More
                </div>
              </Reveal>
            ) : null}

            {data.languages.length ? (
              <div data-langs="" className="mt-8">
                <p className="label muted">Primary languages across public repositories</p>
                <div className="mt-3 flex h-3 w-full overflow-hidden rounded-full" aria-hidden="true">
                  {data.languages.map((l, i) => (
                    <span key={l.name} data-lang="" className={cn("h-full", LANG_BG[i])} style={{ width: `${(l.repos / totalLangRepos) * 100}%` }} />
                  ))}
                </div>
                <ul className="mt-4 flex flex-wrap gap-x-5 gap-y-2">
                  {data.languages.map((l, i) => (
                    <li key={l.name} className="label inline-flex items-center gap-2">
                      <span className={cn("h-2 w-2 rounded-full", LANG_BG[i])} aria-hidden="true" />
                      {l.name}
                      <span className="muted">
                        {l.repos} {l.repos === 1 ? "repo" : "repos"}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
          </div>
        </div>

        {/* featured repositories */}
        <Reveal as="ul" className="mt-[clamp(3.5rem,7vw,6rem)] grid gap-x-8 md:grid-cols-2" stagger={0.06} y={24}>
          {data.repos.map((r) => (
            <li key={r.name} className="rule border-t">
              <a href={r.url} target="_blank" rel="noreferrer" className="group grid grid-cols-[1fr_auto] gap-x-4 py-6">
                <span className="min-w-0">
                  <span className="flex items-center gap-2 font-mono text-[15px] tracking-tight">
                    <Github className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span className="truncate">
                      {data.profileUrl.split("/").pop()}/<strong className="font-semibold">{r.name}</strong>
                    </span>
                  </span>
                  <span className="mt-2 block max-w-[52ch] text-[15px] leading-relaxed text-ink/75">{r.description}</span>
                  {r.stars !== null ? (
                    <span className="label muted mt-3 flex flex-wrap items-center gap-x-4 gap-y-1">
                      {r.language ? <span>{r.language}</span> : null}
                      <span className="inline-flex items-center gap-1" aria-label={`${r.stars} stars`}>
                        <Star className="h-3 w-3" aria-hidden="true" /> {r.stars}
                      </span>
                      <span className="inline-flex items-center gap-1" aria-label={`${r.forks} forks`}>
                        <GitFork className="h-3 w-3" aria-hidden="true" /> {r.forks}
                      </span>
                      {r.updated ? <span>Updated {monthYear.format(new Date(r.updated))}</span> : null}
                    </span>
                  ) : null}
                </span>
                <span className="flex h-10 w-10 items-center justify-center rounded-full border border-ink/20 transition-colors duration-300 group-hover:border-ink group-hover:bg-ink group-hover:text-bone">
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </span>
              </a>
            </li>
          ))}
        </Reveal>

        <Reveal className="mt-10">
          <a href={data.profileUrl} target="_blank" rel="noreferrer" className="press group inline-flex items-center gap-3 rounded-full bg-ink py-1.5 pr-1.5 pl-6 text-[15px] font-medium text-bone">
            Every public repository on GitHub
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-volt text-ink transition-transform duration-500 group-hover:rotate-45">
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </span>
          </a>
        </Reveal>
      </div>
    </section>
  );
}
