"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { chapters, siteConfig } from "@/data/content";
import { useLenis } from "@/components/providers/SmoothScroll";
import { useScramble } from "@/components/ui/ScrambleText";
import { useResumePreview } from "@/components/resume/Resume";
import Menu from "./Menu";

/**
 * Minimal fixed header: wordmark, the chapter you're in (desktop), résumé and a
 * menu button. It hides while scrolling down, returns on scroll up, and picks
 * light or dark ink from the section underneath it ([data-header]).
 */
export default function Header() {
  const [open, setOpen] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [tone, setTone] = useState<"light" | "dark">("dark");
  const [dock, setDock] = useState<{ tone: "light" | "dark"; hidden: boolean }>({ tone: "dark", hidden: false });
  const [chapter, setChapter] = useState<string>("");
  const [chapterText, scrambleChapter] = useScramble("");
  const lenis = useLenis();
  const openResume = useResumePreview();
  const lastY = useRef(0);
  const menuButton = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const y = window.scrollY;
      const down = y > lastY.current;
      if (Math.abs(y - lastY.current) > 4) setHidden(down && y > 240);
      lastY.current = y;
      const probe = document.elementsFromPoint(window.innerWidth / 2, 36);
      const section = probe.map((n) => n.closest("[data-header]")).find(Boolean) as HTMLElement | undefined;
      setTone(section?.dataset.header === "dark" ? "dark" : "light");
      const mid = document.elementsFromPoint(window.innerWidth / 2, window.innerHeight * 0.45);
      const chapterEl = mid.map((n) => n.closest("[data-chapter]")).find(Boolean) as HTMLElement | undefined;
      setChapter(chapterEl?.dataset.chapter ?? "");
      const low = document.elementsFromPoint(window.innerWidth / 2, window.innerHeight - 18);
      const lowSection = low.map((n) => n.closest("[data-header]")).find(Boolean) as HTMLElement | undefined;
      const hiddenHere = low.some((n) => n.closest("[data-dock='off']"));
      setDock((d) => {
        const next = { tone: lowSection?.dataset.header === "dark" ? ("dark" as const) : ("light" as const), hidden: hiddenHere };
        return d.tone === next.tone && d.hidden === next.hidden ? d : next;
      });
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  useEffect(() => {
    const c = chapters.find((x) => x.id === chapter);
    scrambleChapter(c ? `${c.number} — ${c.label}` : "");
  }, [chapter, scrambleChapter]);

  useEffect(() => {
    if (!lenis) return;
    if (open) lenis.stop();
    else lenis.start();
  }, [open, lenis]);

  const closeMenu = () => {
    setOpen(false);
    menuButton.current?.focus();
  };

  const ink = open ? "text-bone" : tone === "dark" ? "text-bone" : "text-ink";

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-[110] transition-transform duration-500 ease-[cubic-bezier(.16,1,.3,1)] ${
          hidden && !open ? "-translate-y-full" : "translate-y-0"
        }`}
      >
        <div className={`wrap flex h-[64px] items-center justify-between gap-6 transition-colors duration-500 ${ink}`}>
          <a href="#top" className="group flex items-baseline gap-2" aria-label="Sahil Kumar — back to the top">
            <span className="display text-[24px] leading-none">Sahil Kumar</span>
            <span className="label hidden opacity-70 sm:inline">Portfolio ’26 / ’27</span>
          </a>

          <p className="label hidden min-w-[16ch] text-center opacity-70 lg:block" aria-live="off">
            {chapterText}
          </p>

          <div className="flex items-center gap-5">
            {siteConfig.showAvailability ? (
              <span className="label hidden items-center gap-2.5 xl:inline-flex">
                <span className="status-dot" aria-hidden="true" />
                {siteConfig.availabilityShort}
              </span>
            ) : null}
            <button type="button" onClick={openResume} aria-haspopup="dialog" className="label link-u hidden md:inline">
              Résumé ↗
            </button>
            <button
              ref={menuButton}
              type="button"
              onClick={() => setOpen((v) => !v)}
              aria-expanded={open}
              aria-controls="site-menu"
              className="press group label inline-flex h-11 items-center gap-3 rounded-full border border-current/25 px-4 transition-colors hover:border-current"
            >
              <span className="relative block h-[9px] w-[18px]" aria-hidden="true">
                <span className={`absolute left-0 h-px w-full bg-current transition-transform duration-500 ${open ? "top-1 rotate-45" : "top-0"}`} />
                <span className={`absolute left-0 h-px w-full bg-current transition-transform duration-500 ${open ? "top-1 -rotate-45" : "top-2"}`} />
              </span>
              {open ? "Close" : "Menu"}
            </button>
          </div>
        </div>
      </header>
      {/* bottom quick links (desktop) */}
      <nav
        aria-label="Quick links"
        className={`fixed inset-x-0 bottom-0 z-[100] hidden transition-[opacity,transform] duration-500 lg:block ${
          open || dock.hidden ? "pointer-events-none translate-y-full opacity-0" : "opacity-100"
        }`}
      >
        <ul className="wrap flex justify-between pb-3">
          {[
            ["#top", "Intro"],
            ["#work", "Work"],
            ["#about", "About"],
            ["#contact", "Contact"],
          ].map(([href, text]) => (
            <li key={href}>
              <a
                href={href}
                className={`label inline-block rounded-full px-3 py-1.5 backdrop-blur-md transition-colors duration-300 hover:bg-volt hover:text-ink ${
                  dock.tone === "dark" ? "bg-ink/60 text-volt" : "bg-white/75 text-ink"
                }`}
              >
                {text}
              </a>
            </li>
          ))}
        </ul>
      </nav>
      <AnimatePresence>{open ? <Menu onClose={closeMenu} /> : null}</AnimatePresence>
      <motion.span className="sr-only" aria-live="polite">
        {open ? "Menu open" : ""}
      </motion.span>
    </>
  );
}
