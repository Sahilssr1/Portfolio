"use client";

import { useEffect, useRef, useState } from "react";
import { useInView } from "framer-motion";
import { Pause, Play } from "lucide-react";
import { useMediaQuery, useReducedMotionPref } from "@/hooks/useMedia";
import { cn } from "@/lib/utils";

interface DemoVideoProps {
  mp4: string;
  webm: string;
  mp4Small: string;
  poster: string;
  label: string;
  className?: string;
}

/**
 * Muted product recording. The source is attached only near the viewport,
 * it plays only while visible (and the tab is visible), phones get the 360p
 * encode, reduced-motion / Save-Data visitors see the poster until they press
 * play, and a pause/play button is always there (WCAG 2.2.2).
 */
export default function DemoVideo({ mp4, webm, mp4Small, poster, label, className }: DemoVideoProps) {
  const video = useRef<HTMLVideoElement>(null);
  const near = useInView(video, { once: true, margin: "400px 0px" });
  const visible = useInView(video, { amount: 0.2 });
  const reduce = useReducedMotionPref();
  const small = useMediaQuery("(max-width: 640px)");
  const [userPaused, setUserPaused] = useState<boolean | null>(null);
  const [playing, setPlaying] = useState(false);
  const [saveData, setSaveData] = useState(false);

  useEffect(() => {
    const conn = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
    setSaveData(Boolean(conn?.saveData));
  }, []);

  // Autoplay unless the visitor asked for less motion/data — they can still press play.
  const paused = userPaused ?? (reduce || saveData);

  useEffect(() => {
    const v = video.current;
    if (!v || !near) return;
    const sync = () => {
      if (visible && !paused && document.visibilityState === "visible") {
        v.play().catch(() => setPlaying(false));
      } else {
        v.pause();
      }
    };
    sync();
    document.addEventListener("visibilitychange", sync);
    return () => document.removeEventListener("visibilitychange", sync);
  }, [near, visible, paused, small]);

  return (
    <div className={cn("relative", className)}>
      <video
        ref={video}
        className="block h-auto w-full"
        muted
        loop
        playsInline
        preload="none"
        poster={poster}
        aria-label={label}
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        key={small ? "small" : "full"}
      >
        {near ? (
          small ? (
            <source src={mp4Small} type="video/mp4" />
          ) : (
            <>
              <source src={webm} type="video/webm" />
              <source src={mp4} type="video/mp4" />
            </>
          )
        ) : null}
      </video>
      <button
        type="button"
        onClick={() => setUserPaused(playing)}
        className="press label absolute right-3 bottom-3 inline-flex items-center gap-2 rounded-full bg-ink/80 px-3.5 py-2 text-bone backdrop-blur transition-colors hover:bg-ink"
        aria-label={playing ? "Pause the demo video" : "Play the demo video"}
      >
        {playing ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
        {playing ? "Pause" : "Play"}
      </button>
    </div>
  );
}
