"use client";

import { useEffect, useRef } from "react";
import { ArrowUp } from "lucide-react";
import { chapters, hero, siteConfig } from "@/data/content";
import { useLenis } from "@/components/providers/SmoothScroll";
import { useResumePreview } from "@/components/resume/Resume";
import SplitText from "@/components/ui/SplitText";
import LocalTime from "@/components/ui/LocalTime";

const R = 26;
const C = 2 * Math.PI * R;

/** Back to top, with a ring that shows how far down the page you are. */
function BackToTop() {
  const ring = useRef<SVGCircleElement>(null);
  const lenis = useLenis();

  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const p = max > 0 ? Math.min(1, window.scrollY / max) : 0;
      ring.current?.setAttribute("stroke-dashoffset", String(C * (1 - p)));
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  const toTop = () => {
    if (lenis) lenis.scrollTo(0, { duration: 1.8 });
    else window.scrollTo({ top: 0 });
    document.getElementById("main")?.focus({ preventScroll: true });
  };

  return (
    <button type="button" onClick={toTop} className="group inline-flex items-center gap-4 text-left" aria-label="Back to top">
      <span className="relative flex h-16 w-16 items-center justify-center">
        <svg viewBox="0 0 60 60" className="absolute inset-0 -rotate-90" aria-hidden="true">
          <circle cx="30" cy="30" r={R} fill="none" stroke="currentColor" strokeOpacity="0.15" strokeWidth="1.5" />
          <circle ref={ring} cx="30" cy="30" r={R} fill="none" stroke="var(--ember)" strokeWidth="1.5" strokeDasharray={C} strokeDashoffset={C} />
        </svg>
        <ArrowUp className="h-5 w-5 transition-transform duration-500 group-hover:-translate-y-1" aria-hidden="true" />
      </span>
      <span className="label">Back to top</span>
    </button>
  );
}

export default function Footer() {
  const openResume = useResumePreview();

  return (
    <footer data-header="dark" className="theme-dark relative overflow-hidden pt-[clamp(4rem,8vw,7rem)]">
      <div className="wrap">
        <div className="grid gap-12 sm:grid-cols-2 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <p className="display max-w-[16ch] text-[clamp(2rem,3.2vw,3.2rem)] leading-[1] italic">Thanks for reading the story so far.</p>
            <div className="mt-8">
              <BackToTop />
            </div>
          </div>

          <nav aria-label="Chapters" className="lg:col-span-3 lg:col-start-6">
            <p className="label muted">Chapters</p>
            <ol className="mt-4 grid grid-cols-2 gap-x-6 gap-y-2.5">
              {chapters.map((c) => (
                <li key={c.id}>
                  <a href={`#${c.id}`} className="link-u inline-flex items-baseline gap-2 text-[15px]">
                    <span className="label text-ember">{c.number}</span>
                    {c.label}
                  </a>
                </li>
              ))}
            </ol>
          </nav>

          <div className="lg:col-span-2">
            <p className="label muted">Elsewhere</p>
            <ul className="mt-4 grid gap-2.5 text-[15px]">
              <li>
                <a href={`mailto:${siteConfig.email}`} className="link-u">
                  Email
                </a>
              </li>
              <li>
                <a href={siteConfig.github} target="_blank" rel="noreferrer" className="link-u">
                  GitHub ↗
                </a>
              </li>
              <li>
                <a href={siteConfig.linkedin} target="_blank" rel="noreferrer" className="link-u">
                  LinkedIn ↗
                </a>
              </li>
              <li>
                <button type="button" onClick={openResume} aria-haspopup="dialog" className="link-u">
                  Résumé (preview)
                </button>
              </li>
            </ul>
          </div>

          <div className="lg:col-span-2">
            <p className="label muted">Local time</p>
            <p className="mt-4 text-[15px]">
              {siteConfig.location}
              <br />
              <LocalTime />
            </p>
            {siteConfig.showAvailability ? (
              <p className="label mt-5 inline-flex items-center gap-2">
                <span className="status-dot" aria-hidden="true" />
                {siteConfig.availabilityShort}
              </p>
            ) : null}
          </div>
        </div>
      </div>

      {/* the name, set edge to edge */}
      <div className="wrap mt-[clamp(4rem,8vw,7rem)]" aria-hidden="true">
        <p className="flex justify-between">
          <SplitText text={hero.firstName.toUpperCase()} by="char" stagger={0.04} duration={1.4} start="top 98%" className="display block text-[calc((100vw-2*var(--gutter))/5.1)] leading-[0.78] min-[1680px]:text-[19rem]" />
          <SplitText text={hero.lastName.toUpperCase()} by="char" stagger={0.04} delay={0.1} duration={1.4} start="top 98%" className="display block text-[calc((100vw-2*var(--gutter))/5.1)] leading-[0.78] min-[1680px]:text-[19rem]" />
        </p>
      </div>

      <div className="wrap">
        <div className="rule label muted mt-6 flex flex-col gap-3 border-t py-6 md:flex-row md:items-start md:justify-between">
          <p suppressHydrationWarning>© {new Date().getFullYear()} {siteConfig.name}</p>
          <p className="max-w-[90ch] normal-case tracking-normal md:text-right">
            Next.js · GSAP · Lenis · Framer Motion. Type: Instrument Serif &amp; Geist; signature in Mrs Saint Delafield (all OFL). Hero image trail adapted from Vengeance UI (MIT).
          </p>
        </div>
      </div>
    </footer>
  );
}
