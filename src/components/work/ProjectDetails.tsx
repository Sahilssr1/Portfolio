"use client";

import { useEffect, useRef } from "react";
import { motion } from "framer-motion";
import { ArrowLeft, ArrowRight, ArrowUpRight, Github, Play } from "lucide-react";
import type { ProjectLinkKind } from "@/data/content";
import { ART_PIECES } from "@/lib/art";
import { useLenis } from "@/components/providers/SmoothScroll";
import { inertOutside } from "@/lib/inert";
import ArtCanvas from "@/components/art/ArtCanvas";
import Odometer from "@/components/ui/Odometer";
import type { WorkItem } from "./items";

const EASE = [0.76, 0, 0.24, 1] as const;

export function LinkIcon({ kind }: { kind: ProjectLinkKind }) {
  if (kind === "repo") return <Github className="h-4 w-4" aria-hidden="true" />;
  if (kind === "store") return <Play className="h-4 w-4" aria-hidden="true" />;
  return <ArrowUpRight className="h-4 w-4" aria-hidden="true" />;
}

interface DetailsProps {
  item: WorkItem;
  position: string;
  onClose: () => void;
  onPrev: () => void;
  onNext: () => void;
  prevName: string;
  nextName: string;
}

/** A row of the details sheet: bold label on the left, the facts on the right. */
function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="rule grid gap-2 border-t py-5 sm:grid-cols-[11rem_1fr] sm:gap-6">
      <dt className="label text-volt">{label}</dt>
      <dd className="text-[16px] leading-relaxed text-bone/90">{children}</dd>
    </div>
  );
}

/**
 * Full-screen project details: giant title,
 * the project's artwork, then Year / Role / Status / Story / Built with.
 * Esc closes; focus is trapped inside and returns to the opener.
 */
export default function ProjectDetails({ item, position, onClose, onPrev, onNext, prevName, nextName }: DetailsProps) {
  const panel = useRef<HTMLDivElement>(null);
  const scroller = useRef<HTMLDivElement>(null);
  const lenis = useLenis();
  const { project, more } = item;
  const piece = ART_PIECES[item.art];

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
        const items = Array.from(el.querySelectorAll<HTMLElement>("a[href],button")).filter((n) => n.offsetParent !== null);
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
  }, [onClose, item.id]);

  const links = project ? project.links : more ? [{ label: "Source on GitHub", href: more.href, kind: "repo" as const }, ...(more.live ? [{ label: "Live demo", href: more.live, kind: "live" as const }] : [])] : [];

  return (
    <motion.div
      ref={panel}
      role="dialog"
      aria-modal="true"
      aria-labelledby="details-title"
      className="theme-dark fixed inset-0 z-[125] flex flex-col"
      initial={{ clipPath: "inset(100% 0% 0% 0%)" }}
      animate={{ clipPath: "inset(0% 0% 0% 0%)" }}
      exit={{ clipPath: "inset(0% 0% 100% 0%)" }}
      transition={{ duration: 0.8, ease: EASE }}
    >
      <div className="rule border-b">
        <div className="wrap flex items-center justify-between gap-4 py-3">
          <button type="button" data-autofocus="" onClick={onClose} className="press label inline-flex items-center gap-2 rounded-full bg-volt px-4 py-2.5 text-ink">
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Go back
          </button>
          <p className="label text-volt tabular-nums">{position}</p>
        </div>
      </div>

      <div ref={scroller} className="min-h-0 flex-1 overflow-y-auto overscroll-contain" data-lenis-prevent="">
        <motion.article
          key={item.id}
          className="wrap pt-[clamp(2rem,5vw,4rem)] pb-14"
          initial={{ opacity: 0, y: 36 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3, duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
        >
          <p className="label text-volt">{item.tagline}</p>
          <h2 id="details-title" className="display mt-3 text-[clamp(3.4rem,10vw,10rem)] text-volt">
            {item.name}
          </h2>

          <div className="mt-[clamp(2rem,4vw,3.5rem)] grid gap-10 lg:grid-cols-12 lg:gap-8">
            <figure className="lg:col-span-5">
              <ArtCanvas piece={item.art} className="aspect-[4/5] w-full" poster sizes="(min-width: 1024px) 40vw, 92vw" />
              <figcaption className="label muted mt-3">
                <span className="text-bone">“{piece.title}”</span> — a generative piece made for this project. {piece.about}
              </figcaption>
            </figure>

            <div className="lg:col-span-7">
              {project?.highlight ? (
                <p className="mb-8 flex items-end gap-4">
                  <span className="display text-[clamp(4rem,9vw,8rem)] leading-[0.8] text-volt">
                    <Odometer value={project.highlight.value} prefix={project.highlight.prefix} suffix={project.highlight.suffix} />
                  </span>
                  <span className="label max-w-[18ch] pb-1">{project.highlight.label}</span>
                </p>
              ) : null}
              <dl className="rule border-b">
                <Row label="Year">{item.year}</Row>
                {project ? <Row label="Role">{project.role}</Row> : null}
                {project ? <Row label="Status">{project.status}</Row> : more?.label ? <Row label="Status">{more.label}</Row> : null}
                <Row label="Story">{project ? project.description : more?.description}</Row>
                {project ? (
                  <Row label="What it does">
                    <ul className="grid gap-2.5">
                      {project.features.map((f) => (
                        <li key={f} className="flex gap-3">
                          <span className="mt-[0.6em] h-1.5 w-1.5 shrink-0 rounded-full bg-volt" aria-hidden="true" />
                          <span>{f}</span>
                        </li>
                      ))}
                    </ul>
                  </Row>
                ) : null}
                <Row label="Built with">{(project ? project.technologies : (more?.stack ?? [])).join(" · ")}</Row>
                {project?.note ? <Row label="Note">{project.note}</Row> : null}
              </dl>

              <div className="mt-8 flex flex-wrap gap-2.5">
                {links.map((l) => (
                  <a
                    key={l.href}
                    href={l.href}
                    target="_blank"
                    rel="noreferrer"
                    className="press inline-flex items-center gap-2 rounded-full border border-volt/50 px-5 py-3 text-[15px] leading-none font-semibold text-volt transition-colors hover:bg-volt hover:text-ink"
                  >
                    <LinkIcon kind={l.kind} />
                    {l.label}
                  </a>
                ))}
              </div>
            </div>
          </div>

          <nav aria-label="Other projects" className="rule mt-[clamp(3rem,6vw,5rem)] grid grid-cols-2 border-t">
            <button type="button" onClick={onPrev} className="group flex flex-col items-start gap-2 py-6 pr-4 text-left">
              <span className="label muted inline-flex items-center gap-2">
                <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" /> Previous
              </span>
              <span className="display text-[clamp(1.6rem,3.4vw,3.2rem)] text-volt transition-transform duration-500 group-hover:-translate-x-1">{prevName}</span>
            </button>
            <button type="button" onClick={onNext} className="rule group flex flex-col items-end gap-2 border-l py-6 pl-4 text-right">
              <span className="label muted inline-flex items-center gap-2">
                Next <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </span>
              <span className="display text-[clamp(1.6rem,3.4vw,3.2rem)] text-volt transition-transform duration-500 group-hover:translate-x-1">{nextName}</span>
            </button>
          </nav>
        </motion.article>
      </div>
    </motion.div>
  );
}
