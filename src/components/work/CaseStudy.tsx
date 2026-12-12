"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import { motion } from "framer-motion";
import { ArrowLeft, ArrowRight, X } from "lucide-react";
import type { Project } from "@/data/content";
import { useLenis } from "@/components/providers/SmoothScroll";
import { inertOutside } from "@/lib/inert";
import DemoVideo from "@/components/ui/DemoVideo";
import { LinkIcon, StatusChip } from "./ProjectScene";

const EASE = [0.76, 0, 0.24, 1] as const;

interface CaseStudyProps {
  project: Project;
  onClose: () => void;
  onPrev: () => void;
  onNext: () => void;
  prevName: string;
  nextName: string;
}

/** Full-screen case study: every feature, the whole stack, all screens. Esc closes; focus stays inside. */
export default function CaseStudy({ project, onClose, onPrev, onNext, prevName, nextName }: CaseStudyProps) {
  const panel = useRef<HTMLDivElement>(null);
  const scroller = useRef<HTMLDivElement>(null);
  const lenis = useLenis();

  useEffect(() => {
    lenis?.stop();
    const root = document.documentElement;
    const prev = root.style.overflow;
    root.style.overflow = "hidden";
    const restore = panel.current ? inertOutside(panel.current) : () => {};
    return () => {
      restore();
      root.style.overflow = prev;
      lenis?.start();
    };
  }, [lenis]);

  useEffect(() => {
    const el = panel.current;
    scroller.current?.scrollTo({ top: 0 });
    el?.querySelector<HTMLElement>("[data-autofocus]")?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "Tab" && el) {
        const items = Array.from(el.querySelectorAll<HTMLElement>("a[href],button,video,[tabindex='0']")).filter((n) => n.offsetParent !== null);
        const first = items[0];
        const last = items[items.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose, project.id]);

  const desktop = project.media.filter((m) => m.kind === "desktop");
  const phones = project.media.filter((m) => m.kind === "phone");

  return (
    <motion.div
      ref={panel}
      role="dialog"
      aria-modal="true"
      aria-labelledby="case-title"
      className="theme-dark fixed inset-0 z-[125] flex flex-col"
      initial={{ clipPath: "inset(100% 0% 0% 0%)" }}
      animate={{ clipPath: "inset(0% 0% 0% 0%)" }}
      exit={{ clipPath: "inset(0% 0% 100% 0%)" }}
      transition={{ duration: 0.85, ease: EASE }}
    >
      {/* bar */}
      <div className="rule border-b">
        <div className="wrap flex items-center justify-between gap-4 py-3.5">
          <p className="label flex min-w-0 items-center gap-3">
            <span className="text-ember">{project.index}</span>
            <span className="truncate">Case study — {project.name}</span>
          </p>
          <button
            type="button"
            data-autofocus=""
            onClick={onClose}
            className="press label inline-flex shrink-0 items-center gap-2 rounded-full border border-bone/25 px-4 py-2.5 transition-colors hover:bg-bone hover:text-ink"
          >
            <X className="h-4 w-4" aria-hidden="true" />
            Close
          </button>
        </div>
      </div>

      <div ref={scroller} className="min-h-0 flex-1 overflow-y-auto overscroll-contain" data-lenis-prevent="">
        <motion.article
          key={project.id}
          className="wrap pt-[clamp(2.5rem,6vw,5rem)] pb-16"
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.35, duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
        >
          <header className="grid gap-8 lg:grid-cols-12">
            <div className="lg:col-span-8">
              <p className="label muted">{project.tagline}</p>
              <h2 id="case-title" className="display mt-3 text-[clamp(3.2rem,9vw,9rem)] leading-[0.86]">
                {project.name}
              </h2>
            </div>
            <div className="lg:col-span-4 lg:self-end">
              <StatusChip project={project} />
            </div>
          </header>

          <dl className="mt-[clamp(2rem,4vw,3.5rem)] grid gap-x-8 gap-y-6 sm:grid-cols-2 lg:grid-cols-4">
            {[
              ["Year", project.year],
              ["Role", project.role],
              ["Status", project.status],
              ["Stack", project.technologies.join(" · ")],
            ].map(([k, v]) => (
              <div key={k} className="rule border-t pt-3">
                <dt className="label muted">{k}</dt>
                <dd className="mt-2 text-[15px] leading-relaxed text-bone/90">{v}</dd>
              </div>
            ))}
          </dl>

          <div className="mt-[clamp(2.5rem,5vw,4rem)] grid gap-10 lg:grid-cols-12">
            <p className="display text-[clamp(1.6rem,2.6vw,2.6rem)] leading-[1.08] lg:col-span-7">{project.description}</p>
            <div className="lg:col-span-4 lg:col-start-9">
              <h3 className="label muted">What it does</h3>
              <ul className="mt-3">
                {project.features.map((f, i) => (
                  <li key={f} className="rule grid grid-cols-[2rem_1fr] border-t py-3 text-[15px] leading-relaxed text-bone/85">
                    <span className="label pt-[3px] text-ember">{String(i + 1).padStart(2, "0")}</span>
                    <span>{f}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* screens */}
          <div className="mt-[clamp(3rem,6vw,5rem)] grid gap-[clamp(12px,2vw,28px)]">
            {project.video ? (
              <figure className="overflow-hidden rounded-[10px] bg-ink-3">
                <DemoVideo {...project.video} label={`${project.name}: a test call recorded from the repository's end-to-end demo`} />
                <figcaption className="label muted px-4 py-3 normal-case tracking-normal">{project.video.caption}</figcaption>
              </figure>
            ) : null}
            <div className="grid gap-[clamp(12px,2vw,28px)] md:grid-cols-2">
              {desktop.map((m) => (
                <figure key={m.alt} className="overflow-hidden rounded-[8px] bg-ink-3 p-[clamp(3px,0.4vw,6px)]">
                  <Image src={m.src} alt={m.alt} sizes="(min-width: 768px) 46vw, 92vw" placeholder="blur" className="block h-auto w-full rounded-[4px]" />
                </figure>
              ))}
            </div>
            {phones.length ? (
              <div className="grid grid-cols-2 gap-[clamp(12px,2vw,28px)] sm:grid-cols-3 lg:grid-cols-5">
                {phones.map((m) => (
                  <figure key={m.alt} className="overflow-hidden rounded-[1.3rem] border-[5px] border-ink-3">
                    <Image src={m.src} alt={m.alt} sizes="(min-width: 1024px) 18vw, (min-width: 640px) 30vw, 46vw" placeholder="blur" className="block h-auto w-full" />
                  </figure>
                ))}
              </div>
            ) : null}
            {project.note ? <p className="label muted normal-case tracking-normal">{project.note}</p> : null}
          </div>

          {/* links */}
          <div className="mt-[clamp(2.5rem,5vw,4rem)] flex flex-wrap gap-2.5">
            {project.links.map((l) => (
              <a
                key={l.href}
                href={l.href}
                target="_blank"
                rel="noreferrer"
                className="press inline-flex items-center gap-2 rounded-full border border-bone/25 px-5 py-3 text-[15px] leading-none transition-colors hover:border-bone hover:bg-bone hover:text-ink"
              >
                <LinkIcon kind={l.kind} />
                {l.label}
              </a>
            ))}
          </div>

          {/* prev / next */}
          <nav aria-label="Other case studies" className="rule mt-[clamp(3rem,6vw,5rem)] grid grid-cols-2 border-t">
            <button type="button" onClick={onPrev} className="group flex flex-col items-start gap-2 py-6 pr-4 text-left">
              <span className="label muted inline-flex items-center gap-2">
                <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" /> Previous
              </span>
              <span className="display text-[clamp(1.4rem,3vw,2.8rem)] leading-none transition-transform duration-500 group-hover:-translate-x-1">{prevName}</span>
            </button>
            <button type="button" onClick={onNext} className="rule group flex flex-col items-end gap-2 border-l py-6 pl-4 text-right">
              <span className="label muted inline-flex items-center gap-2">
                Next <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </span>
              <span className="display text-[clamp(1.4rem,3vw,2.8rem)] leading-none transition-transform duration-500 group-hover:translate-x-1">{nextName}</span>
            </button>
          </nav>
        </motion.article>
      </div>
    </motion.div>
  );
}
