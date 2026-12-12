"use client";

import { hero, siteConfig } from "@/data/content";
import SplitText from "@/components/ui/SplitText";
import Signature from "@/components/ui/Signature";

/* The statement broken into lines that step in and out, like a pull quote set in a film poster. */
const LINES = [
  { text: "I build digital", indent: "" },
  { text: "products, scalable", indent: "pl-[8vw]" },
  { text: "systems and", indent: "pl-[30vw]" },
  { text: "experiences that", indent: "pl-[4vw]" },
  { text: "make ideas real.", indent: "pl-[18vw]" },
];

/** Sahil's own one-line statement, set as a giant quote and signed. */
export default function Statement() {
  return (
    <section data-header="dark" aria-label="Statement" className="theme-dark relative overflow-x-clip py-[clamp(5rem,11vw,10rem)]">
      <figure className="wrap">
        <blockquote>
          <p className="display text-[clamp(3rem,9.6vw,10.5rem)] leading-[0.86] text-volt">
            <span className="sr-only">{hero.statement}</span>
            <span aria-hidden="true" className="block">
              <span className="block text-bone">“</span>
              {LINES.map((l, i) => (
                <SplitText key={l.text} text={l.text} className={`block ${l.indent}`} delay={i * 0.06} />
              ))}
            </span>
          </p>
        </blockquote>
        <figcaption className="mt-[clamp(2rem,4vw,3.5rem)] flex flex-wrap items-end justify-end gap-x-8 gap-y-3">
          <span className="label text-bone/80">
            — {siteConfig.name}
            <br />
            Full stack developer, Patna
          </span>
          <span className="w-[min(60vw,300px)] text-volt">
            <Signature trigger="scroll" className="h-auto w-full" duration={1.6} />
          </span>
        </figcaption>
      </figure>
    </section>
  );
}
