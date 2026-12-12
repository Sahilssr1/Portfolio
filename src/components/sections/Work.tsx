"use client";

import { useCallback, useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence } from "framer-motion";
import { chapters, projects } from "@/data/content";
import ChapterMark from "@/components/ui/ChapterMark";
import SplitText from "@/components/ui/SplitText";
import Reveal from "@/components/ui/Reveal";
import ProjectScene, { type SceneLayout } from "@/components/work/ProjectScene";
import CaseStudy from "@/components/work/CaseStudy";
import MoreWork from "@/components/work/MoreWork";
import ScreenGallery from "@/components/work/ScreenGallery";

const chapter = chapters.find((c) => c.id === "work")!;

/** Each project gets its own staging, so no two scenes read the same. */
const layouts: Record<string, SceneLayout> = { atheleos: "wide", hrms: "phones", "ai-voice": "video", bhc: "split" };

export default function Work() {
  const [open, setOpen] = useState<number | null>(null);
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  // Focus returns to the opener when the dialog unmounts (see lib/inert).
  const show = useCallback((i: number) => setOpen(i), []);
  const close = useCallback(() => setOpen(null), []);
  const step = (d: number) => setOpen((i) => (i === null ? i : (i + d + projects.length) % projects.length));

  return (
    <section id="work" data-header="dark" data-chapter="work" aria-labelledby="work-title" className="theme-dark relative pt-[clamp(5rem,11vw,10rem)]">
      <div className="wrap">
        <ChapterMark number={chapter.number} label="Selected work" aside={`${String(projects.length).padStart(2, "0")} projects · 2024 — 2026`} />

        <div className="mt-[clamp(2.5rem,6vw,5rem)] grid items-end gap-8 pb-[clamp(3rem,7vw,6rem)] lg:grid-cols-12">
          <h2 id="work-title" className="display text-[clamp(3.8rem,12vw,13rem)] leading-[0.84] lg:col-span-9" aria-label="Selected work">
            <SplitText text="Selected" className="block" />
            <SplitText text="work" className="block pl-[0.6em] italic" delay={0.08} />
          </h2>
          <Reveal className="lg:col-span-3 lg:pb-4">
            <p className="muted max-w-[36ch] text-[clamp(1rem,1.25vw,1.15rem)] leading-relaxed">
              Real products with real users — a sports platform, a production HR system, an open-source AI voice agent and an event platform. Open any one for the full case study.
            </p>
          </Reveal>
        </div>

        {projects.map((p, i) => (
          <ProjectScene key={p.id} project={p} layout={layouts[p.id] ?? "wide"} onOpen={() => show(i)} />
        ))}
      </div>

      <ScreenGallery />

      <div className="wrap pb-[clamp(5rem,11vw,10rem)]">
        <MoreWork />
      </div>

      {mounted
        ? createPortal(
            <AnimatePresence>
              {open !== null ? (
                <CaseStudy
                  key="case"
                  project={projects[open]}
                  onClose={close}
                  onPrev={() => step(-1)}
                  onNext={() => step(1)}
                  prevName={projects[(open - 1 + projects.length) % projects.length].name}
                  nextName={projects[(open + 1) % projects.length].name}
                />
              ) : null}
            </AnimatePresence>,
            document.body
          )
        : null}
    </section>
  );
}
