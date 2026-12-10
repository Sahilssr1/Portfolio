"use client";

import { useRef } from "react";
import { useInView } from "framer-motion";

/**
 * Rolling-digit number that spins into place when scrolled into view.
 * Adapted from the idea of Vengeance UI's Animated Number (MIT) as a
 * dependency-free CSS version.
 */
export default function Odometer({
  value,
  prefix = "",
  suffix = "",
  className,
  digitWidth = "0.5em",
}: {
  value: number;
  prefix?: string;
  suffix?: string;
  className?: string;
  /** Width of one digit slot; 0.5em suits the serif display face. */
  digitWidth?: string;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: "0px 0px -15% 0px" });
  const digits = String(value).split("");
  const label = `${prefix}${value}${suffix}`;

  return (
    <span ref={ref} className={`inline-flex items-baseline ${className ?? ""}`} aria-label={label}>
      <span aria-hidden="true">{prefix}</span>
      {digits.map((d, i) => (
        <span key={i} aria-hidden="true" className="relative inline-block h-[1em] overflow-hidden leading-none" style={{ width: digitWidth }}>
          <span
            className="absolute inset-x-0 top-0 flex flex-col transition-transform duration-[1600ms] ease-[cubic-bezier(.16,1,.3,1)]"
            style={{ transform: `translateY(${inView ? -Number(d) * 10 : 0}%)`, transitionDelay: `${i * 90}ms` }}
          >
            {Array.from({ length: 10 }, (_, n) => (
              <span key={n} className="block h-[1em] text-center leading-none">
                {n}
              </span>
            ))}
          </span>
        </span>
      ))}
      <span aria-hidden="true">{suffix}</span>
    </span>
  );
}
