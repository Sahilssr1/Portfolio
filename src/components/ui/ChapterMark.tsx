import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/** "(03) Selected work ——— aside" — the running head that opens every chapter. */
export default function ChapterMark({ number, label, aside, className }: { number: string; label: string; aside?: ReactNode; className?: string }) {
  return (
    <div className={cn("label flex items-center gap-4", className)}>
      <span className="accent">({number})</span>
      <span>{label}</span>
      <span aria-hidden="true" className="rule h-px min-w-8 flex-1 border-t" />
      {aside ? <span className="muted hidden sm:inline">{aside}</span> : null}
    </div>
  );
}
