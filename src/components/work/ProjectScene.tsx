"use client";

import Image from "next/image";
import { useRef } from "react";
import { ArrowUpRight, Github, Play as PlayIcon, Plus } from "lucide-react";
import { gsap, useGSAP } from "@/lib/gsap";
import type { Project, ProjectLinkKind } from "@/data/content";
import SplitText from "@/components/ui/SplitText";
import ClipReveal from "@/components/ui/ClipReveal";
import Tilt from "@/components/ui/Tilt";
import Odometer from "@/components/ui/Odometer";
import Magnetic from "@/components/ui/Magnetic";
import DemoVideo from "@/components/ui/DemoVideo";
import { BrowserFrame, PhoneFrame } from "@/components/ui/Frames";
import { cn } from "@/lib/utils";

export type SceneLayout = "wide" | "phones" | "video" | "split";

const host = (href: string) => {
  try {
    return new URL(href).host.replace(/^www\./, "");
  } catch {
    return undefined;
  }
};

export function StatusChip({ project, className }: { project: Project; className?: string }) {
  return (
    <span
      className={cn(
        "label inline-flex items-center gap-2.5 rounded-full border px-3.5 py-2",
        project.statusTone === "live" && "border-bone/25",
        project.statusTone === "open" && "border-ember/60",
        project.statusTone === "paused" && "border-dashed border-bone/40",
        className
      )}
    >
      {project.statusTone === "live" ? <span className="status-dot" aria-hidden="true" /> : null}
      {project.statusTone === "open" ? <Github className="h-3.5 w-3.5 text-ember" aria-hidden="true" /> : null}
      {project.statusTone === "paused" ? <span className="h-2 w-2 rounded-full border border-bone/70" aria-hidden="true" /> : null}
      {project.status}
    </span>
  );
}

export function LinkIcon({ kind }: { kind: ProjectLinkKind }) {
  if (kind === "repo") return <Github className="h-4 w-4" aria-hidden="true" />;
  if (kind === "store") return <PlayIcon className="h-4 w-4" aria-hidden="true" />;
  return <ArrowUpRight className="h-4 w-4" aria-hidden="true" />;
}

/** One project, staged as a scene: header, a composition of real screens, then the facts. */
export default function ProjectScene({ project, layout, onOpen }: { project: Project; layout: SceneLayout; onOpen: () => void }) {
  const root = useRef<HTMLElement>(null);
  const desktop = project.media.filter((m) => m.kind === "desktop");
  const phones = project.media.filter((m) => m.kind === "phone");
  const live = project.links.find((l) => l.kind === "live");

  useGSAP(
    () => {
      const el = root.current;
      if (!el || document.documentElement.classList.contains("reduce-motion")) return;
      el.querySelectorAll<HTMLElement>("[data-speed]").forEach((node) => {
        const speed = Number(node.dataset.speed);
        gsap.fromTo(
          node,
          { yPercent: speed * 50 },
          { yPercent: -speed * 50, ease: "none", scrollTrigger: { trigger: node, start: "top bottom", end: "bottom top", scrub: true } }
        );
      });
      gsap.from(el.querySelectorAll("[data-meta]"), {
        opacity: 0,
        y: 36,
        duration: 1.2,
        ease: "expo.out",
        stagger: 0.08,
        scrollTrigger: { trigger: el.querySelector("[data-meta-row]"), start: "top 85%", once: true },
      });
    },
    { scope: root }
  );

  // Clicking a composition opens the case study too (the button below is the accessible route).
  const mediaProps = { "data-cursor": "Case study", onClick: onOpen } as const;

  return (
    <article ref={root} id={`work-${project.id}`} aria-labelledby={`work-${project.id}-title`} className="rule relative scroll-mt-0 border-t pt-[clamp(2rem,4vw,3.5rem)] pb-[clamp(5rem,11vw,10rem)]">
      {/* header */}
      <header className="grid items-end gap-6 lg:grid-cols-12">
        <div className="lg:col-span-9">
          <p className="label flex flex-wrap items-center gap-x-4 gap-y-1">
            <span className="text-ember">{project.index}</span>
            <span>{project.tagline}</span>
            <span className="muted">{project.year}</span>
          </p>
          <h3 id={`work-${project.id}-title`} className="display mt-4 text-[clamp(3rem,8.4vw,9.5rem)] leading-[0.86]">
            <SplitText text={project.name} stagger={0.05} />
          </h3>
        </div>
        <div className="lg:col-span-3 lg:justify-self-end lg:pb-3">
          <StatusChip project={project} />
        </div>
      </header>

      {/* composition */}
      <div className="mt-[clamp(2.5rem,5vw,4.5rem)]">
        {layout === "wide" ? (
          <div className="relative cursor-pointer pb-[8%]" {...mediaProps}>
            <Tilt max={3.5} className="w-full sm:w-[84%]" glareClassName="rounded-[clamp(6px,0.8vw,12px)]">
              <ClipReveal from="inset(12% 9% 12% 9% round 18px)">
                <BrowserFrame src={desktop[0].src} alt={desktop[0].alt} url={live ? host(live.href) : undefined} sizes="(min-width: 640px) 80vw, 100vw" />
              </ClipReveal>
            </Tilt>
            {phones[0] ? (
              <div data-speed="0.22" className="absolute right-0 bottom-0 w-[30%] sm:w-[22%] lg:right-[3%] lg:w-[18%]">
                <PhoneFrame src={phones[0].src} alt={phones[0].alt} sizes="(min-width: 1024px) 18vw, 30vw" />
              </div>
            ) : null}
          </div>
        ) : null}

        {layout === "phones" ? (
          <div className="grid cursor-pointer grid-cols-12 items-start gap-x-[clamp(10px,2vw,32px)]" {...mediaProps}>
            {phones.slice(0, 3).map((m, i) => (
              <div
                key={m.alt}
                data-speed={[0.06, 0.2, 0.34][i]}
                className={cn("col-span-4 lg:col-span-2", i === 0 && "lg:col-start-2", i === 1 && "mt-[12%]", i === 2 && "mt-[24%]")}
              >
                <Tilt max={8} glareClassName="rounded-[clamp(1rem,2.6vw,2.1rem)]">
                  <PhoneFrame src={m.src} alt={m.alt} sizes="(min-width: 1024px) 16vw, 32vw" />
                </Tilt>
              </div>
            ))}
            {desktop[0] ? (
              <div className="col-span-12 mt-10 lg:col-span-5 lg:col-start-8 lg:mt-[18%]">
                <ClipReveal from="inset(14% 10% 14% 10% round 16px)">
                  <BrowserFrame src={desktop[0].src} alt={desktop[0].alt} url="sanjivanipay.com" sizes="(min-width: 1024px) 40vw, 100vw" />
                </ClipReveal>
              </div>
            ) : null}
          </div>
        ) : null}

        {layout === "video" && project.video ? (
          <div className="grid gap-[clamp(10px,1.6vw,24px)] lg:grid-cols-12">
            <ClipReveal from="inset(10% 8% 10% 8% round 18px)" className="lg:col-span-9">
              <figure className="overflow-hidden rounded-[clamp(6px,0.8vw,12px)] bg-ink-3">
                <div aria-hidden="true" className="flex h-[clamp(20px,2.2vw,30px)] items-center gap-[5px] px-3">
                  <span className="h-[7px] w-[7px] rounded-full bg-bone/25" />
                  <span className="h-[7px] w-[7px] rounded-full bg-bone/25" />
                  <span className="h-[7px] w-[7px] rounded-full bg-bone/25" />
                </div>
                <DemoVideo
                  {...project.video}
                  label={`${project.name}: a test call — the visitor speaks, the agent transcribes, thinks and answers aloud`}
                />
              </figure>
            </ClipReveal>
            <div className="grid cursor-pointer grid-cols-3 gap-[clamp(10px,1.6vw,24px)] lg:col-span-3 lg:grid-cols-1 lg:content-start" {...mediaProps}>
              {desktop.slice(1, 4).map((m, i) => (
                <div key={m.alt} data-speed={0.08 * (i + 1)} className="overflow-hidden rounded-[6px] bg-ink-3 p-[3px]">
                  <Image src={m.src} alt={m.alt} sizes="(min-width: 1024px) 22vw, 32vw" placeholder="blur" className="block h-auto w-full rounded-[3px]" />
                </div>
              ))}
            </div>
            <p className="label muted lg:col-span-9">{project.video.caption}</p>
          </div>
        ) : null}

        {layout === "split" ? (
          <div className="grid cursor-pointer grid-cols-12 items-end gap-x-[clamp(10px,2vw,32px)]" {...mediaProps}>
            <Tilt max={3.5} className="col-span-12 lg:col-span-8" glareClassName="rounded-[clamp(6px,0.8vw,12px)]">
              <ClipReveal from="inset(12% 9% 12% 9% round 18px)">
                <BrowserFrame src={desktop[0].src} alt={desktop[0].alt} url={live ? host(live.href) : undefined} sizes="(min-width: 1024px) 64vw, 100vw" />
              </ClipReveal>
            </Tilt>
            {phones[0] ? (
              <div data-speed="0.18" className="col-span-5 col-start-1 -mt-[18%] sm:col-span-3 lg:col-span-3 lg:col-start-10 lg:mt-0">
                <PhoneFrame src={phones[0].src} alt={phones[0].alt} sizes="(min-width: 1024px) 22vw, 40vw" />
              </div>
            ) : null}
            {desktop[1] ? (
              <div data-speed="0.1" className="col-span-7 col-start-6 mt-6 sm:col-span-6 sm:col-start-7 lg:col-span-5 lg:col-start-4 lg:mt-12">
                <BrowserFrame src={desktop[1].src} alt={desktop[1].alt} sizes="(min-width: 1024px) 40vw, 56vw" />
              </div>
            ) : null}
          </div>
        ) : null}

        {project.note ? <p className="label muted mt-6 max-w-[80ch] normal-case tracking-normal">{project.note}</p> : null}
      </div>

      {/* facts */}
      <div data-meta-row="" className="mt-[clamp(2.5rem,5vw,4.5rem)] grid gap-10 lg:grid-cols-12 lg:gap-8">
        <div data-meta="" className="lg:col-span-5">
          <p className="text-[clamp(1.1rem,1.5vw,1.4rem)] leading-snug text-bone/90">{project.description}</p>
          <p className="label muted mt-5">{project.role}</p>
        </div>

        <div data-meta="" className="lg:col-span-3">
          {project.highlight ? (
            <div className="rule border-t pt-4">
              <Odometer
                value={project.highlight.value}
                prefix={project.highlight.prefix}
                suffix={project.highlight.suffix}
                className="display text-[clamp(4rem,7vw,7.5rem)] leading-none text-ember"
              />
              <p className="label muted mt-3 max-w-[24ch]">{project.highlight.label}</p>
            </div>
          ) : (
            <div className="rule border-t pt-4">
              <p className="label muted">Stack</p>
              <p className="mt-2 text-[15px] leading-relaxed text-bone/80">{project.technologies.join(" · ")}</p>
            </div>
          )}
        </div>

        <div data-meta="" className="lg:col-span-4">
          <ul className="grid gap-0">
            {project.features.slice(0, 3).map((f) => (
              <li key={f} className="rule grid grid-cols-[1.25rem_1fr] border-t py-3 text-[15px] leading-relaxed text-bone/80">
                <Plus className="mt-[5px] h-3 w-3 text-ember" aria-hidden="true" />
                <span>{f}</span>
              </li>
            ))}
          </ul>
          {project.highlight ? (
            <ul className="mt-5 flex flex-wrap gap-1.5" aria-label="Technologies">
              {project.technologies.slice(0, 7).map((t) => (
                <li key={t} className="label rounded-full border border-bone/15 px-2.5 py-1 text-bone/70">
                  {t}
                </li>
              ))}
              {project.technologies.length > 7 ? <li className="label muted px-1 py-1">+{project.technologies.length - 7}</li> : null}
            </ul>
          ) : null}
          <div className="mt-7 flex flex-wrap items-center gap-2.5">
            <Magnetic strength={0.25}>
              <button
                type="button"
                onClick={onOpen}
                className="press group inline-flex items-center gap-3 rounded-full bg-bone py-1.5 pr-1.5 pl-5 text-[15px] font-medium text-ink"
                aria-haspopup="dialog"
              >
                Case study
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-ember transition-transform duration-500 group-hover:rotate-90">
                  <Plus className="h-4 w-4" />
                </span>
              </button>
            </Magnetic>
            {project.links.slice(0, 2).map((l) => (
              <a
                key={l.href}
                href={l.href}
                target="_blank"
                rel="noreferrer"
                className="press inline-flex items-center gap-2 rounded-full border border-bone/25 px-4 py-[13px] text-[14px] leading-none transition-colors hover:border-bone hover:bg-bone hover:text-ink"
              >
                <LinkIcon kind={l.kind} />
                {l.label}
              </a>
            ))}
          </div>
        </div>
      </div>
    </article>
  );
}
