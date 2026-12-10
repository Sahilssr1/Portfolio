"use client";

import Image from "next/image";
import { useRef } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import { onIntroDone } from "@/lib/intro";
import { projects } from "@/data/content";
import { cn } from "@/lib/utils";

const phone = (id: string) => projects.find((p) => p.id === id)!.media.find((m) => m.kind === "phone")!;

/** Three real app screens, fanned like cards. Outer wrappers hold the fan; inners animate. */
const cards = [
  { media: phone("atheleos"), tag: "Atheleos", fan: "-translate-x-[58%] rotate-[-9deg] translate-y-[6%]", x: 58, r: 9, z: "z-0" },
  { media: phone("bhc"), tag: "Healthcare Conclave", fan: "translate-x-[58%] rotate-[9deg] translate-y-[6%]", x: -58, r: -9, z: "z-0" },
  { media: phone("hrms"), tag: "HR app · Google Play", fan: "", x: 0, r: 0, z: "z-10" },
];

/**
 * The hero's software visual: live products, not a mock-up. After the intro the
 * screens deal out of a single stack; with a mouse the whole fan tilts toward
 * the pointer and spreads a little. Static for touch and reduced motion.
 */
export default function HeroStack({ className }: { className?: string }) {
  const root = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const el = root.current;
      if (!el || document.documentElement.classList.contains("reduce-motion")) return;
      const inners = gsap.utils.toArray<HTMLElement>("[data-card]", el);
      const stage = el.querySelector<HTMLElement>("[data-stage]")!;

      // Deal the cards out of one pile.
      gsap.set(stage, { autoAlpha: 0, yPercent: 10 });
      inners.forEach((n, i) => gsap.set(n, { xPercent: cards[i].x, rotation: cards[i].r }));
      const stop = onIntroDone(() => {
        gsap.to(stage, { autoAlpha: 1, yPercent: 0, duration: 1.4, ease: "expo.out", delay: 0.2 });
        gsap.to(inners, { xPercent: 0, rotation: 0, duration: 1.5, ease: "expo.inOut", delay: 0.65, stagger: 0.06 });
      });

      // Pointer tilt (mouse/trackpad only).
      if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return stop;
      gsap.set(stage, { transformPerspective: 1100 });
      const rx = gsap.quickTo(stage, "rotationX", { duration: 0.9, ease: "power3.out" });
      const ry = gsap.quickTo(stage, "rotationY", { duration: 0.9, ease: "power3.out" });
      const host = el.closest("section") ?? el;
      const move = (e: PointerEvent) => {
        const nx = e.clientX / window.innerWidth - 0.5;
        const ny = e.clientY / window.innerHeight - 0.5;
        ry(nx * 16);
        rx(-ny * 10);
      };
      const leave = () => {
        rx(0);
        ry(0);
      };
      host.addEventListener("pointermove", move as EventListener);
      host.addEventListener("pointerleave", leave);
      return () => {
        stop?.();
        host.removeEventListener("pointermove", move as EventListener);
        host.removeEventListener("pointerleave", leave);
      };
    },
    { scope: root }
  );

  return (
    <div ref={root} className={cn("pointer-events-none select-none", className)}>
      <div data-stage="" className="relative mx-auto h-full w-full [transform-style:preserve-3d]">
        {cards.map((c) => (
          <div key={c.tag} className={cn("absolute bottom-0 left-1/2 w-[46%] -ml-[23%]", c.z)}>
            <div className={cn("origin-bottom", c.fan)}>
              <div data-card="" className="origin-bottom">
                <figure className="overflow-hidden rounded-[clamp(0.9rem,2vw,1.6rem)] border-[clamp(3px,0.45vw,6px)] border-ink bg-ink shadow-[0_30px_60px_-30px_rgba(14,14,12,.55)]">
                  <Image src={c.media.src} alt={c.media.alt} sizes="(min-width: 1024px) 14vw, 28vw" priority={c.z === "z-10"} className="block h-auto w-full" />
                </figure>
                <span className={cn("label absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-ink px-2.5 py-1 text-[9.5px] whitespace-nowrap text-bone sm:text-[10.5px]", c.z === "z-0" && "hidden sm:block")}>
                  {c.tag}
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
