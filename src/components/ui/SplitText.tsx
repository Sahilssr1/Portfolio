"use client";

import { useRef, type ElementType } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import { onIntroDone } from "@/lib/intro";
import { cn } from "@/lib/utils";

interface SplitTextProps {
  text: string;
  as?: ElementType;
  className?: string;
  /** Animate whole words, or letters inside each word. */
  by?: "word" | "char";
  /** "scroll": when it enters the viewport · "intro": after the preloader · "none": static */
  trigger?: "scroll" | "intro" | "none";
  delay?: number;
  stagger?: number;
  duration?: number;
  start?: string;
  /** Extra class on every word wrapper (e.g. italics on one word). */
  wordClassName?: (word: string, index: number) => string | undefined;
}

/**
 * Accessible split-text reveal: screen readers get the plain string (aria-label),
 * the visual spans rise out of clipped word masks. Visible without JS.
 */
export default function SplitText({
  text,
  as: Tag = "span",
  className,
  by = "word",
  trigger = "scroll",
  delay = 0,
  stagger,
  duration = 1.1,
  start = "top 88%",
  wordClassName,
}: SplitTextProps) {
  const ref = useRef<HTMLElement>(null);
  const words = text.split(" ");

  useGSAP(
    () => {
      const el = ref.current;
      if (!el || trigger === "none") return;
      if (document.documentElement.classList.contains("reduce-motion")) return;
      const targets = el.querySelectorAll<HTMLElement>(".split-inner");
      const play = () =>
        gsap.to(targets, {
          yPercent: 0,
          y: 0,
          duration,
          delay,
          ease: "expo.out",
          stagger: stagger ?? (by === "char" ? 0.028 : 0.06),
        });
      gsap.set(targets, { yPercent: 110, y: 0 });
      if (trigger === "intro") {
        return onIntroDone(() => play());
      }
      gsap.to(targets, {
        yPercent: 0,
        duration,
        delay,
        ease: "expo.out",
        stagger: stagger ?? (by === "char" ? 0.028 : 0.06),
        scrollTrigger: { trigger: el, start, once: true },
      });
    },
    { scope: ref, dependencies: [text] }
  );

  return (
    <Tag ref={ref} className={className} aria-label={text} data-split="">
      {words.map((word, i) => (
        <span key={`${word}-${i}`} aria-hidden="true">
          <span className={cn("split-word", wordClassName?.(word, i))}>
            {by === "char" ? (
              Array.from(word).map((ch, ci) => (
                <span key={ci} className="split-inner">
                  {ch}
                </span>
              ))
            ) : (
              <span className="split-inner">{word}</span>
            )}
          </span>
          {i < words.length - 1 ? " " : null}
        </span>
      ))}
    </Tag>
  );
}
