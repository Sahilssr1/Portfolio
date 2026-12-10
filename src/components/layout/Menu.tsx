"use client";

import { useEffect, useRef } from "react";
import { motion } from "framer-motion";
import { chapters, siteConfig } from "@/data/content";
import ScrambleText from "@/components/ui/ScrambleText";
import LocalTime from "@/components/ui/LocalTime";
import { useResumePreview } from "@/components/resume/Resume";

const EASE = [0.76, 0, 0.24, 1] as const;

/** Full-screen chapter menu. Esc closes; focus moves in and is trapped while open. */
export default function Menu({ onClose }: { onClose: () => void }) {
  const panel = useRef<HTMLDivElement>(null);
  const openResume = useResumePreview();

  useEffect(() => {
    const el = panel.current;
    el?.querySelector<HTMLElement>("a,button")?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "Tab" && el) {
        const items = Array.from(el.querySelectorAll<HTMLElement>("a,button"));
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
  }, [onClose]);

  return (
    <motion.div
      id="site-menu"
      ref={panel}
      role="dialog"
      aria-modal="true"
      aria-label="Site menu"
      className="theme-dark fixed inset-0 z-[105] overflow-y-auto"
      data-lenis-prevent=""
      initial={{ clipPath: "inset(0% 0% 100% 0%)" }}
      animate={{ clipPath: "inset(0% 0% 0% 0%)" }}
      exit={{ clipPath: "inset(0% 0% 100% 0%)" }}
      transition={{ duration: 0.9, ease: EASE }}
    >
      <div className="wrap flex min-h-full flex-col justify-between gap-12 pt-28 pb-10">
        <nav aria-label="Chapters">
          <ol className="grid gap-x-10 md:grid-cols-2">
            {chapters.map((c, i) => (
              <motion.li
                key={c.id}
                className="rule border-b"
                initial={{ opacity: 0, y: 40 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.25 + i * 0.05, duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
              >
                <a href={`#${c.id}`} onClick={onClose} className="group flex items-baseline gap-5 py-3.5">
                  <ScrambleText text={c.number} trigger="hover" className="label text-ember" />
                  <span className="display text-[clamp(2.6rem,6vw,5.2rem)] transition-transform duration-500 group-hover:translate-x-3">
                    {c.label}
                  </span>
                </a>
              </motion.li>
            ))}
          </ol>
        </nav>
        <motion.div
          className="grid gap-8 sm:grid-cols-3"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.6, duration: 0.6 }}
        >
          <div>
            <p className="label muted mb-2">Write to me</p>
            <a href={`mailto:${siteConfig.email}`} className="link-u break-all">
              {siteConfig.email}
            </a>
          </div>
          <div>
            <p className="label muted mb-2">Elsewhere</p>
            <div className="flex flex-wrap gap-x-5 gap-y-1">
              <a href={siteConfig.github} target="_blank" rel="noreferrer" className="link-u">
                GitHub ↗
              </a>
              <a href={siteConfig.linkedin} target="_blank" rel="noreferrer" className="link-u">
                LinkedIn ↗
              </a>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  openResume();
                }}
                aria-haspopup="dialog"
                className="link-u"
              >
                Résumé ↗
              </button>
            </div>
          </div>
          <div>
            <p className="label muted mb-2">Patna, India</p>
            <LocalTime />
          </div>
        </motion.div>
      </div>
    </motion.div>
  );
}
