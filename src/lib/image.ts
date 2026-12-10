import type { StaticImageData } from "next/image";

/**
 * URL of a resized copy from Next's image optimizer — used where a plain <img>
 * is needed (e.g. the hero image trail) but full-size files would be wasteful.
 */
export function optimized(img: StaticImageData, width: number, quality = 70): string {
  return `/_next/image?url=${encodeURIComponent(img.src)}&w=${width}&q=${quality}`;
}
