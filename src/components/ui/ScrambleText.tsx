"use client";

import { useCallback, useEffect, useRef, useState, type ElementType } from "react";
import { useInView } from "framer-motion";

const GLYPHS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/<>#*+=";

/**
 * Scramble-to-text effect (inspired by the dqnamo lab "Scramble Text" study).
 * Returns the string to display plus a function that scrambles into `target`.
 */
export function useScramble(initial: string, { speed = 1 }: { speed?: number } = {}) {
  const [display, setDisplay] = useState(initial);
  const frame = useRef<number | null>(null);

  const run = useCallback(
    (target: string) => {
      if (frame.current) cancelAnimationFrame(frame.current);
      if (typeof window !== "undefined" && document.documentElement.classList.contains("reduce-motion")) {
        setDisplay(target);
        return;
      }
      const total = Math.max(14, Math.round((target.length * 1.6) / speed));
      let tick = 0;
      const step = () => {
        tick += 1;
        const progress = tick / total;
        const out = Array.from(target)
          .map((ch, i) => {
            if (ch === " ") return " ";
            if (i / target.length < progress) return ch;
            return GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
          })
          .join("");
        setDisplay(out);
        if (tick < total) frame.current = requestAnimationFrame(step);
        else setDisplay(target);
      };
      frame.current = requestAnimationFrame(step);
    },
    [speed]
  );

  useEffect(() => () => {
    if (frame.current) cancelAnimationFrame(frame.current);
  }, []);

  return [display, run] as const;
}

interface ScrambleTextProps {
  text: string;
  as?: ElementType;
  className?: string;
  /** "view": once when scrolled into view · "hover": on every pointer enter */
  trigger?: "view" | "hover";
}

export default function ScrambleText({ text, as: Tag = "span", className, trigger = "view" }: ScrambleTextProps) {
  const ref = useRef<HTMLElement>(null);
  const inView = useInView(ref, { once: true, margin: "0px 0px -10% 0px" });
  const [display, run] = useScramble(text);

  useEffect(() => {
    if (trigger === "view" && inView) run(text);
  }, [inView, run, text, trigger]);

  return (
    <Tag
      ref={ref}
      className={className}
      aria-label={text}
      onMouseEnter={trigger === "hover" ? () => run(text) : undefined}
      onFocus={trigger === "hover" ? () => run(text) : undefined}
    >
      <span aria-hidden="true">{display}</span>
    </Tag>
  );
}
