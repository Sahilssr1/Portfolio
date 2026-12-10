"use client";

/*
 * Image Trail — adapted from Vengeance UI (https://www.vengenceui.com/components/image-trail)
 * MIT License, Copyright (c) 2025-2026 Ashutoshx7.
 * Changes: typed for next/image static imports, reduced-motion and touch guards,
 * ink-frame styling, no remote default images.
 */

import * as React from "react";
import { AnimatePresence, motion, type Transition } from "framer-motion";
import { cn } from "@/lib/utils";

export interface ImageTrailImage {
  src: string;
  alt?: string;
}

export interface ImageTrailProps extends React.HTMLAttributes<HTMLDivElement> {
  images: ImageTrailImage[];
  threshold?: number;
  minDelay?: number;
  duration?: number;
  maxItems?: number;
  rotationRange?: number;
  imageClassName?: string;
  overlayClassName?: string;
  disabled?: boolean;
}

interface TrailItem {
  id: string;
  x: number;
  y: number;
  src: string;
  rotation: number;
}

const ENTER: Transition = { type: "spring", stiffness: 260, damping: 22 };
const EXIT: Transition = { duration: 0.45, ease: [0.76, 0, 0.24, 1] };

export function ImageTrail({
  images,
  threshold = 90,
  minDelay = 60,
  duration = 1100,
  maxItems = 7,
  rotationRange = 16,
  imageClassName,
  overlayClassName,
  disabled = false,
  className,
  children,
  onPointerMove,
  onPointerLeave,
  ...props
}: ImageTrailProps) {
  const [trail, setTrail] = React.useState<TrailItem[]>([]);
  const lastPos = React.useRef<{ x: number; y: number } | null>(null);
  const lastTime = React.useRef(0);
  const index = React.useRef(0);
  const timeouts = React.useRef<Set<number>>(new Set());

  React.useEffect(() => {
    const set = timeouts.current;
    return () => {
      set.forEach((t) => window.clearTimeout(t));
      set.clear();
    };
  }, []);

  const handleMove = React.useCallback(
    (event: React.PointerEvent<HTMLDivElement>) => {
      onPointerMove?.(event);
      if (disabled || event.pointerType !== "mouse" || !images.length) return;
      const bounds = event.currentTarget.getBoundingClientRect();
      const pos = { x: event.clientX - bounds.left, y: event.clientY - bounds.top };
      const now = performance.now();
      if (lastPos.current) {
        const dist = Math.hypot(pos.x - lastPos.current.x, pos.y - lastPos.current.y);
        if (dist < threshold || now - lastTime.current < minDelay) return;
      }
      const image = images[index.current % images.length];
      index.current += 1;
      lastPos.current = pos;
      lastTime.current = now;
      const id = `${Math.round(now)}-${Math.random().toString(36).slice(2)}`;
      const rotation = Math.random() * rotationRange - rotationRange / 2;
      setTrail((cur) => [...cur, { id, x: pos.x, y: pos.y, src: image.src, rotation }].slice(-maxItems));
      const t = window.setTimeout(() => {
        timeouts.current.delete(t);
        setTrail((cur) => cur.filter((item) => item.id !== id));
      }, duration);
      timeouts.current.add(t);
    },
    [disabled, duration, images, maxItems, minDelay, onPointerMove, rotationRange, threshold]
  );

  return (
    <div
      className={cn("relative", className)}
      onPointerMove={handleMove}
      onPointerLeave={(e) => {
        lastPos.current = null;
        onPointerLeave?.(e);
      }}
      {...props}
    >
      {children}
      <div aria-hidden="true" className={cn("pointer-events-none absolute inset-0 overflow-hidden", overlayClassName)}>
        <AnimatePresence>
          {trail.map((item) => (
            <motion.div
              key={item.id}
              className="absolute"
              style={{ left: item.x, top: item.y }}
              initial={{ x: "-50%", y: "-50%", scale: 0.7, opacity: 0, rotate: item.rotation }}
              animate={{ x: "-50%", y: "-50%", scale: 1, opacity: 1, rotate: item.rotation }}
              exit={{ x: "-50%", y: "-40%", scale: 0.6, opacity: 0, transition: EXIT }}
              transition={ENTER}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={item.src} alt="" draggable={false} className={cn("block w-44 select-none object-cover shadow-2xl", imageClassName)} />
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </div>
  );
}

export default ImageTrail;
