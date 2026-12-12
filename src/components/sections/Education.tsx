"use client";

import { Check } from "lucide-react";
import { chapters, education } from "@/data/content";
import ChapterMark from "@/components/ui/ChapterMark";
import SplitText from "@/components/ui/SplitText";
import Reveal from "@/components/ui/Reveal";
import { cn } from "@/lib/utils";

const chapter = chapters.find((c) => c.id === "education")!;

/** Two degrees, set like a title page: the short name huge, the details quiet. */
export default function Education() {
  return (
    <section id="education" data-header="dark" data-chapter="education" aria-labelledby="education-title" className="theme-dark relative pt-[clamp(5rem,11vw,10rem)] pb-[clamp(5rem,10vw,9rem)]">
      <div className="wrap">
        <ChapterMark number={chapter.number} label="Education" aside="2022 — 2027" />
        <h2 id="education-title" className="sr-only">
          Education
        </h2>

        <ol className="mt-[clamp(2.5rem,6vw,5rem)]">
          {education.map((e) => {
            const pursuing = e.status === "Pursuing";
            return (
              <li key={e.short} className="rule group grid items-end gap-x-8 gap-y-4 border-t py-[clamp(1.75rem,4vw,3rem)] last:border-b lg:grid-cols-12">
                <p aria-hidden="true" className="lg:col-span-5">
                  <SplitText text={e.short} by="char" stagger={0.04} className={cn("display block text-[clamp(4.6rem,13vw,13rem)] leading-[0.8]", pursuing ? "text-volt" : "outline-text text-volt/80")} />
                </p>
                <Reveal className="lg:col-span-4">
                  <h3 className="display text-[clamp(1.7rem,2.6vw,2.6rem)] leading-[1.02]">{e.degree}</h3>
                  <p className="mt-2 text-[1.05rem] text-bone/75">{e.institution}</p>
                </Reveal>
                <Reveal className="flex flex-wrap items-center gap-3 lg:col-span-3 lg:flex-col lg:items-end" delay={0.08}>
                  <span className="label">{e.period}</span>
                  <span
                    className={cn(
                      "label inline-flex items-center gap-2 rounded-full px-3 py-1.5",
                      pursuing ? "bg-volt text-ink" : "border border-bone/30"
                    )}
                  >
                    {pursuing ? <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-ink motion-reduce:animate-none" aria-hidden="true" /> : <Check className="h-3 w-3" aria-hidden="true" />}
                    {e.status}
                  </span>
                </Reveal>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
