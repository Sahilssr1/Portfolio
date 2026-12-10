import Image, { type StaticImageData } from "next/image";
import { cn } from "@/lib/utils";

interface FrameProps {
  src: StaticImageData;
  alt: string;
  sizes: string;
  className?: string;
  priority?: boolean;
}

/** A quiet browser window around a real product screen. */
export function BrowserFrame({ src, alt, sizes, url, className, priority }: FrameProps & { url?: string }) {
  return (
    <figure className={cn("overflow-hidden rounded-[clamp(6px,0.8vw,12px)] bg-ink-3 shadow-[0_40px_80px_-40px_rgba(0,0,0,.6)]", className)}>
      <div aria-hidden="true" className="flex h-[clamp(20px,2.2vw,30px)] items-center gap-[5px] px-[clamp(8px,1vw,14px)]">
        <span className="h-[7px] w-[7px] rounded-full bg-bone/25" />
        <span className="h-[7px] w-[7px] rounded-full bg-bone/25" />
        <span className="h-[7px] w-[7px] rounded-full bg-bone/25" />
        {url ? (
          <span className="mx-auto hidden max-w-[40%] truncate rounded-full bg-ink-2 px-4 py-[3px] font-mono text-[10px] tracking-wide text-bone/55 sm:block">
            {url}
          </span>
        ) : null}
      </div>
      <Image src={src} alt={alt} sizes={sizes} priority={priority} className="block h-auto w-full" placeholder="blur" />
    </figure>
  );
}

/** A phone outline around a real mobile screen. */
export function PhoneFrame({ src, alt, sizes, className, priority }: FrameProps) {
  return (
    <figure
      className={cn(
        "overflow-hidden rounded-[clamp(1rem,2.6vw,2.1rem)] border-[clamp(4px,0.5vw,7px)] border-ink-3 bg-ink shadow-[0_40px_80px_-40px_rgba(0,0,0,.65)]",
        className
      )}
    >
      <Image src={src} alt={alt} sizes={sizes} priority={priority} className="block h-auto w-full" placeholder="blur" />
    </figure>
  );
}
