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
          <circle ref={ring} cx="30" cy="30" r={R} fill="none" stroke="var(--volt)" strokeWidth="1.5" strokeDasharray={C} strokeDashoffset={C} />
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
    <footer data-header="dark" data-dock="off" className="theme-dark relative overflow-hidden pt-[clamp(4rem,8vw,7rem)]">
      <div className="wrap">
        <div className="grid gap-12 sm:grid-cols-2 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <p className="max-w-[18ch] text-[clamp(1.6rem,2.4vw,2.4rem)] leading-[1.08] font-bold tracking-[-0.02em]">Thanks for reading the story so far.</p>
            <div className="mt-8">
              <BackToTop />
            </div>
          </div>

          <nav aria-label="Chapters" className="lg:col-span-3 lg:col-start-6">
            <p className="label text-volt">Chapters</p>
            <ol className="mt-4 grid grid-cols-2 gap-x-6 gap-y-2.5">
              {chapters.map((c) => (
                <li key={c.id}>
                  <a href={`#${c.id}`} className="link-u inline-flex items-baseline gap-2 text-[15px]">
                    <span className="label muted">{c.number}</span>
                    {c.label}
                  </a>
                </li>
              ))}
            </ol>
          </nav>

          <div className="lg:col-span-2">
            <p className="label text-volt">Elsewhere</p>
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
            <p className="label text-volt">Local time</p>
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

        {/* credits, set like the end of a film */}
        <dl className="rule label mt-[clamp(3rem,6vw,5rem)] grid gap-6 border-t pt-6 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <dt className="muted">Designed &amp; built by</dt>
            <dd className="mt-1">{siteConfig.name}</dd>
          </div>
          <div>
            <dt className="muted">Imagery</dt>
            <dd className="mt-1">Generative pieces, drawn in code (WebGL)</dd>
          </div>
          <div>
            <dt className="muted">Built with</dt>
            <dd className="mt-1">Next.js · three.js · GSAP · Lenis · Framer Motion</dd>
          </div>
          <div>
            <dt className="muted">Type</dt>
            <dd className="mt-1">Saira Condensed &amp; Inter Tight; signature in Mrs Saint Delafield (all OFL)</dd>
          </div>
        </dl>
        <p className="label muted mt-6 flex flex-wrap justify-between gap-3">
          <span suppressHydrationWarning>© {new Date().getFullYear()} {siteConfig.name}</span>
          <span>Patna, India — made with care</span>
        </p>
      </div>

      {/* the name, edge to edge, running off the bottom of the page */}
      <div aria-hidden="true" className="mt-[clamp(2rem,4vw,3rem)] -mb-[2vw] flex justify-between gap-[2vw] px-[var(--gutter)] text-volt">
        <SplitText text={hero.firstName.toUpperCase()} by="char" stagger={0.04} duration={1.3} start="top 100%" className="display block shrink-0 whitespace-nowrap text-[calc((100vw-2*var(--gutter))/5.05)] leading-[0.74]" />
        <SplitText text={hero.lastName.toUpperCase()} by="char" stagger={0.04} delay={0.1} duration={1.3} start="top 100%" className="display block shrink-0 whitespace-nowrap text-[calc((100vw-2*var(--gutter))/5.05)] leading-[0.74]" />
      </div>
    </footer>
  );
}
