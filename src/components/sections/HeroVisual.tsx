"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import { projects } from "@/data/content";
import { useIsDesktop, useReducedMotionPref } from "@/hooks/useMedia";
import { cn } from "@/lib/utils";
import HeroStack from "./HeroStack";

const HeroScene = dynamic(() => import("@/components/three/HeroScene"), { ssr: false });

const phone = (id: string) => projects.find((p) => p.id === id)!.media.find((m) => m.kind === "phone")!;

/** Same order as the 3D fan: left, right, centre. */
const devices = [
  { src: phone("atheleos").src.src, tag: "Atheleos" },
  { src: phone("bhc").src.src, tag: "Healthcare Conclave" },
  { src: phone("hrms").src.src, tag: "HR app · Google Play" },
];

function hasWebGL() {
  try {
    const c = document.createElement("canvas");
    return !!(c.getContext("webgl2") || c.getContext("webgl"));
  } catch {
    return false;
  }
}

/**
 * The hero visual. The CSS stack of real screens renders first (it carries the
 * images' alt text and is what reduced-motion and no-WebGL visitors see); the
 * 3D scene loads after first paint and cross-fades in over it when ready.
 */
export default function HeroVisual({ className, stackClassName }: { className?: string; stackClassName?: string }) {
  const reduce = useReducedMotionPref();
  const desktop = useIsDesktop();
  const [load, setLoad] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (reduce || !hasWebGL()) return;
    const ric = window.requestIdleCallback ?? ((cb: () => void) => window.setTimeout(cb, 300));
    const cancel = window.cancelIdleCallback ?? window.clearTimeout;
    const id = ric(() => setLoad(true));
    return () => cancel(id);
  }, [reduce]);

  return (
    <>
      <HeroStack className={cn(stackClassName, "transition-opacity duration-700", ready && "opacity-0")} />
      {load && !reduce ? (
        <HeroScene
          devices={devices}
          onReady={() => setReady(true)}
          // Desktop: the canvas is 230% × 150% of the middle column; the fan fills ≈135% × 118% of it, top-aligned like the CSS stack.
          // Phones: 160% × 118% of the visual row; the fan fills its width and height.
          fit={desktop ? { w: 1.3 / 2.3, h: 1.12 / 1.5, y: -0.06 } : { w: 0.98 / 1.6, h: 0.98 / 1.18, y: 0 }}
          className={cn(
            "pointer-events-none absolute top-1/2 left-1/2 h-[118%] w-[160%] -translate-x-1/2 -translate-y-1/2 opacity-0 transition-opacity duration-700 lg:h-[150%] lg:w-[230%]",
            ready && "opacity-100",
            className
          )}
        />
      ) : null}
    </>
  );
}
