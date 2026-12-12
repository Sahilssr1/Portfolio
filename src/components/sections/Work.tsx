"use client";

import { useCallback, useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence } from "framer-motion";
import Exhibition from "@/components/work/Exhibition";
import WorkIndex from "@/components/work/WorkIndex";
import ProjectDetails from "@/components/work/ProjectDetails";
import { workItems } from "@/components/work/items";

const pad = (n: number) => String(n).padStart(2, "0");

/**
 * Chapter 01, the work: the four featured products hang in a gallery room,
 * then every project follows as a giant index. Both open the same details sheet.
 */
export default function Work() {
  const [open, setOpen] = useState<number | null>(null);
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  const show = useCallback((id: string) => setOpen(Math.max(0, workItems.findIndex((w) => w.id === id))), []);
  const close = useCallback(() => setOpen(null), []);
  const step = (d: number) => setOpen((i) => (i === null ? i : (i + d + workItems.length) % workItems.length));
  const n = workItems.length;

  return (
    <section id="work" data-header="light" data-chapter="work" aria-labelledby="work-title" className="relative">
      <h2 id="work-title" className="sr-only">
        Work
      </h2>
      <Exhibition onOpen={show} />
      <div data-header="dark">
        <WorkIndex onOpen={show} />
      </div>

      {mounted
        ? createPortal(
            <AnimatePresence>
              {open !== null ? (
                <ProjectDetails
                  key="details"
                  item={workItems[open]}
                  position={`${pad(open + 1)} / ${pad(n)}`}
                  onClose={close}
                  onPrev={() => step(-1)}
                  onNext={() => step(1)}
                  prevName={workItems[(open - 1 + n) % n].short}
                  nextName={workItems[(open + 1) % n].short}
                />
              ) : null}
            </AnimatePresence>,
            document.body
          )
        : null}
    </section>
  );
}
