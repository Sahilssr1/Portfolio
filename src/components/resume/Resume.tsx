"use client";

import Image from "next/image";
import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "framer-motion";
import { X, ZoomIn, ZoomOut } from "lucide-react";
import { useLenis } from "@/components/providers/SmoothScroll";
import { inertOutside } from "@/lib/inert";
import { siteConfig } from "@/data/content";
import page1 from "@/assets/resume/page-1.webp";

/**
 * The résumé is preview-only: every "Résumé" control on the site opens this
 * in-page viewer instead of downloading a file. The page is shown as an image
 * (rendered from the PDF) so it looks the same in every browser — phones
 * included, where an embedded PDF would otherwise be offered as a download.
 */

const pages = [page1];

const ResumeContext = createContext<() => void>(() => {});

export const useResumePreview = () => useContext(ResumeContext);

export function ResumeProvider({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  // Focus returns to the opener when the dialog unmounts (see lib/inert).
  const show = useCallback(() => setOpen(true), []);
  const close = useCallback(() => setOpen(false), []);
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  return (
    <ResumeContext.Provider value={show}>
      {children}
      {mounted ? createPortal(<AnimatePresence>{open ? <ResumeDialog onClose={close} /> : null}</AnimatePresence>, document.body) : null}
    </ResumeContext.Provider>
  );
}

const EASE = [0.76, 0, 0.24, 1] as const;

function ResumeDialog({ onClose }: { onClose: () => void }) {
  const panel = useRef<HTMLDivElement>(null);
  const lenis = useLenis();
  // Phones: the page fits the width by default; zoom makes it readable (scroll both ways).
  const [zoom, setZoom] = useState(false);

  useEffect(() => {
    lenis?.stop();
    const root = document.documentElement;
    const prev = root.style.overflow;
    root.style.overflow = "hidden";
    const restore = panel.current ? inertOutside(panel.current) : () => {};
    const el = panel.current;
    el?.querySelector<HTMLElement>("[data-autofocus]")?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "Tab" && el) {
        const items = Array.from(el.querySelectorAll<HTMLElement>("a,button,[tabindex='0']"));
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
    return () => {
      document.removeEventListener("keydown", onKey);
      restore();
      root.style.overflow = prev;
      lenis?.start();
    };
  }, [lenis, onClose]);

  return (
    <motion.div
      ref={panel}
      role="dialog"
      aria-modal="true"
      aria-labelledby="resume-title"
      className="theme-dark fixed inset-0 z-[130] flex flex-col"
      initial={{ clipPath: "inset(100% 0% 0% 0%)" }}
      animate={{ clipPath: "inset(0% 0% 0% 0%)" }}
      exit={{ clipPath: "inset(100% 0% 0% 0%)" }}
      transition={{ duration: 0.8, ease: EASE }}
    >
      <div className="wrap flex items-center justify-between gap-4 py-4">
        <div className="min-w-0">
          <h2 id="resume-title" className="display text-[clamp(1.6rem,3vw,2.4rem)] leading-none">
            Résumé
          </h2>
          <p className="label muted mt-1 truncate">{siteConfig.name} · Preview</p>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={() => setZoom((z) => !z)}
            aria-pressed={zoom}
            className="press label inline-flex items-center gap-2 rounded-full border border-bone/25 px-4 py-2.5 transition-colors hover:bg-bone hover:text-ink lg:hidden"
          >
            {zoom ? <ZoomOut className="h-4 w-4" aria-hidden="true" /> : <ZoomIn className="h-4 w-4" aria-hidden="true" />}
            {zoom ? "Fit" : "Zoom"}
          </button>
          <button
            type="button"
            data-autofocus=""
            onClick={onClose}
            className="press label inline-flex items-center gap-2 rounded-full border border-bone/25 px-4 py-2.5 transition-colors hover:bg-bone hover:text-ink"
          >
            <X className="h-4 w-4" aria-hidden="true" />
            Close
          </button>
        </div>
      </div>

      <div className="min-h-0 flex-1 overflow-auto overscroll-contain" data-lenis-prevent="" tabIndex={0} aria-label="Résumé pages">
        <div className={zoom ? "grid w-max justify-items-start gap-6 px-[var(--gutter)] pb-16" : "wrap grid justify-items-center gap-6 pb-16"}>
          {pages.map((src, i) => (
            <motion.div
              key={i}
              className={`${zoom ? "w-[880px]" : "w-full max-w-[920px]"} bg-white shadow-[0_40px_120px_-40px_rgba(0,0,0,.8)]`}
              onDoubleClick={() => setZoom((z) => !z)}
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.35 + i * 0.1, duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
              onContextMenu={(e) => e.preventDefault()}
            >
              <Image
                src={src}
                alt={`${siteConfig.name} — résumé, page ${i + 1} of ${pages.length}: education, experience at Sanjivani Media & Technology, projects (Atheleos, HR Management System, AI Voice Calling Platform) and technical skills.`}
                sizes="(min-width: 980px) 920px, 880px"
                quality={85}
                draggable={false}
                priority
                className="block h-auto w-full select-none"
              />
            </motion.div>
          ))}
          <p className={`label muted max-w-[60ch] text-center ${zoom ? "hidden" : ""}`}>
            Everything on the résumé is also set out on this page — experience, projects, skills and education.
          </p>
        </div>
      </div>
    </motion.div>
  );
}
