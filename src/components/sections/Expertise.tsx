"use client";

import { useMemo, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent as ReactPointerEvent } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { chapters, skillCategories, skillProjects, type Skill } from "@/data/content";
import ChapterMark from "@/components/ui/ChapterMark";
import SplitText from "@/components/ui/SplitText";
import Reveal from "@/components/ui/Reveal";
import { cn } from "@/lib/utils";

const chapter = chapters.find((c) => c.id === "expertise")!;
const allSkills = Array.from(new Set(skillCategories.flatMap((c) => c.skills.map((s) => s.name))));

/** A marquee of every tool; a spotlight that follows the mouse fills the outlines in blue. */
function SpotlightMarquee() {
  const host = useRef<HTMLDivElement>(null);
  const onMove = (e: ReactPointerEvent) => {
    const el = host.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    el.style.setProperty("--sx", `${e.clientX - r.left}px`);
    el.style.setProperty("--sy", `${e.clientY - r.top}px`);
  };
  const row = (solid: boolean) => (
    <div className="marquee" style={{ "--marquee-duration": "70s" } as CSSProperties}>
      {[0, 1].map((k) => (
        <span key={k} className="flex shrink-0 items-center">
          {allSkills.map((s) => (
            <span key={s} className={cn("display flex items-center gap-[0.35em] px-[0.35em] text-[clamp(3.6rem,9vw,9.5rem)] leading-[1.1] whitespace-nowrap", solid ? "text-volt" : "outline-text text-ink/35")}>
              {s}
              <span className="text-[0.4em]">✳</span>
            </span>
          ))}
        </span>
      ))}
    </div>
  );
  const mask = "radial-gradient(circle 12rem at var(--sx, -999px) var(--sy, -999px), #000 25%, transparent 100%)";
  return (
    <div ref={host} aria-hidden="true" onPointerMove={onMove} className="marquee-host relative overflow-hidden py-4 select-none">
      {row(false)}
      <div className="pointer-events-none absolute inset-0 py-4" style={{ maskImage: mask, WebkitMaskImage: mask }}>
        {row(true)}
      </div>
    </div>
  );
}

export default function Expertise() {
  const [active, setActive] = useState(0);
  const [hovered, setHovered] = useState<Skill | null>(null);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const cat = skillCategories[active];

  // Projects lit on the rail: the hovered tool's, else everything this category was used in.
  const lit = useMemo(() => new Set(hovered ? hovered.usedIn : cat.skills.flatMap((s) => s.usedIn)), [hovered, cat]);

  const onTabKey = (e: KeyboardEvent<HTMLButtonElement>, i: number) => {
    const n = skillCategories.length;
    const map: Record<string, number> = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 };
    if (e.key in map) {
      e.preventDefault();
      const next = (i + map[e.key] + n) % n;
      setActive(next);
      setHovered(null);
      tabs.current[next]?.focus();
    }
  };

  return (
    <section id="expertise" data-header="light" data-chapter="expertise" aria-labelledby="expertise-title" className="theme-white relative overflow-hidden pt-[clamp(5rem,11vw,10rem)] pb-[clamp(3rem,6vw,5rem)]">
      <div className="wrap">
        <ChapterMark number={chapter.number} label="Technical expertise" aside={`${skillCategories.length} areas · ${allSkills.length} tools`} />

        <div className="mt-[clamp(2.5rem,6vw,5rem)] grid items-end gap-8 lg:grid-cols-12">
          <h2 id="expertise-title" className="display text-[clamp(3.4rem,9vw,10rem)] leading-[0.86] lg:col-span-8" aria-label="The toolkit, and where it's been used">
            <SplitText text="The toolkit," className="block" />
            <SplitText text="in use." className="block pl-[1.2em] text-volt-ink" delay={0.08} />
          </h2>
          <Reveal className="lg:col-span-4 lg:pb-4">
            <p className="muted max-w-[38ch] text-[clamp(1rem,1.25vw,1.15rem)] leading-relaxed">
              Every tool here is connected to the projects it shipped in. Point at one — or tap it — to see where it was used.
            </p>
          </Reveal>
        </div>

        <div className="mt-[clamp(3rem,6vw,5rem)] grid gap-10 lg:grid-cols-12 lg:gap-8">
          {/* categories */}
          <div role="tablist" aria-label="Skill areas" aria-orientation="vertical" className="no-scrollbar -mx-[var(--gutter)] flex gap-2 overflow-x-auto px-[var(--gutter)] lg:col-span-5 lg:mx-0 lg:flex-col lg:gap-0 lg:overflow-visible lg:px-0">
            {skillCategories.map((c, i) => {
              const on = i === active;
              return (
                <button
                  key={c.id}
                  ref={(n) => {
                    tabs.current[i] = n;
                  }}
                  role="tab"
                  id={`tab-${c.id}`}
                  aria-selected={on}
                  aria-controls="skills-panel"
                  tabIndex={on ? 0 : -1}
                  onClick={() => {
                    setActive(i);
                    setHovered(null);
                  }}
                  onKeyDown={(e) => onTabKey(e, i)}
                  className={cn(
                    "group flex shrink-0 items-baseline gap-3 rounded-full border px-4 py-2 text-left transition-colors lg:rounded-none lg:border-0 lg:border-t lg:border-ink/15 lg:px-0 lg:py-4 lg:last:border-b",
                    on ? "border-ink bg-ink text-bone lg:bg-transparent lg:text-ink" : "border-ink/20 text-ink/45 hover:text-ink"
                  )}
                >
                  <span className={cn("label hidden lg:inline", on ? "accent" : "")}>{String(i + 1).padStart(2, "0")}</span>
                  <span className="display text-[1.35rem] leading-none lg:text-[clamp(2.6rem,4.6vw,5rem)]">
                    <span className={cn("inline-block transition-transform duration-700 ease-[cubic-bezier(.16,1,.3,1)]", on && "lg:translate-x-3 lg:text-volt-ink")}>{c.title}</span>
                  </span>
                  <span className="label ml-auto hidden lg:inline">{String(c.skills.length).padStart(2, "0")}</span>
                </button>
              );
            })}
          </div>

          {/* tools in the selected area */}
          <div id="skills-panel" role="tabpanel" aria-labelledby={`tab-${cat.id}`} className="lg:col-span-7 lg:pl-[4%]">
            <AnimatePresence mode="wait">
              <motion.div key={cat.id} initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }} transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}>
                <p className="max-w-[30ch] text-[clamp(1.4rem,2vw,2rem)] leading-[1.1] font-bold tracking-[-0.02em]">{cat.blurb}</p>
                <ul className="mt-8 grid sm:grid-cols-2 sm:gap-x-8" onPointerLeave={() => setHovered(null)}>
                  {cat.skills.map((s) => {
                    const on = hovered?.name === s.name;
                    return (
                      <li key={s.name} className="rule border-t">
                        <button
                          type="button"
                          onPointerEnter={() => setHovered(s)}
                          onFocus={() => setHovered(s)}
                          onBlur={() => setHovered(null)}
                          onClick={() => setHovered(on ? null : s)}
                          aria-describedby="skills-rail"
                          aria-pressed={on}
                          className="flex w-full items-center gap-4 py-3.5 text-left"
                        >
                          <span className={cn("flex h-10 w-10 shrink-0 items-center justify-center rounded-full transition-colors duration-300", on ? "bg-volt" : "bg-bone-2")}>
                            {s.icon ? (
                              // eslint-disable-next-line @next/next/no-img-element
                              <img src={s.icon} alt="" width={20} height={20} className="h-5 w-5" loading="lazy" />
                            ) : (
                              <span className="label text-[10px]">{s.name.slice(0, 2)}</span>
                            )}
                          </span>
                          <span className="text-[1.08rem] font-medium">{s.name}</span>
                          <span className="label muted ml-auto">
                            {s.usedIn.length} {s.usedIn.length === 1 ? "project" : "projects"}
                          </span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </motion.div>
            </AnimatePresence>

            {/* connections: which projects these tools shipped in */}
            <div id="skills-rail" className="mt-8" aria-live="polite">
              <p className="label muted">{hovered ? `${hovered.name} — used in` : `${cat.title} — used in`}</p>
              <ul className="mt-3 flex flex-wrap gap-2">
                {skillProjects.map((p) => {
                  const on = lit.has(p);
                  return (
                    <li
                      key={p}
                      className={cn(
                        "label rounded-full border px-3 py-2 transition-[color,background-color,border-color] duration-500",
                        on ? "border-ink bg-ink text-bone" : "border-ink/15 text-ink/35"
                      )}
                    >
                      <span className="sr-only">{on ? "Used in " : "Not used in "}</span>
                      {p}
                    </li>
                  );
                })}
              </ul>
            </div>
          </div>
        </div>
      </div>

      <div className="mt-[clamp(4rem,8vw,7rem)]">
        <SpotlightMarquee />
      </div>
    </section>
  );
}
