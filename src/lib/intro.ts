"use client";

/**
 * The preloader sets <html data-intro="done"> and fires `intro:done` when it
 * lifts. Visitors who already saw it this session get data-intro="seen" before
 * first paint. Hero animations wait on this so they play after the curtain.
 */
export function onIntroDone(cb: () => void): () => void {
  const state = document.documentElement.dataset.intro;
  if (state === "done" || state === "seen" || document.documentElement.classList.contains("reduce-motion")) {
    const id = window.setTimeout(cb, 60);
    return () => window.clearTimeout(id);
  }
  const handler = () => cb();
  window.addEventListener("intro:done", handler, { once: true });
  // Safety net: never leave the hero hidden if the preloader is skipped or fails.
  const fallback = window.setTimeout(cb, 4200);
  return () => {
    window.removeEventListener("intro:done", handler);
    window.clearTimeout(fallback);
  };
}
