"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { ART_FRAGMENT, ART_PIECES, ART_VERTEX } from "@/lib/art";
import { cn } from "@/lib/utils";

interface ArtCanvasProps {
  piece: number;
  className?: string;
  /** Cap on device pixels per CSS pixel (big backgrounds use 1). */
  maxDpr?: number;
  /** Seconds added to the clock, so two canvases of one piece differ. */
  offset?: number;
  /** Cut between pieces with a short slice-glitch instead of a hard swap. */
  cut?: boolean;
  /** Show the pre-rendered still underneath until the first frame is drawn. */
  poster?: boolean;
  sizes?: string;
}

/**
 * One generative artwork, drawn live with WebGL2. Decorative (aria-hidden):
 * pieces are described in text where they matter. Renders only while on
 * screen and the tab is visible; reduced motion gets a single still frame;
 * without WebGL2 the pre-rendered still stays.
 */
export default function ArtCanvas({ piece, className, maxDpr = 1.5, offset = 0, cut = false, poster = false, sizes = "50vw" }: ArtCanvasProps) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const target = useRef(piece);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);

  target.current = piece;

  useEffect(() => {
    const el = canvas.current;
    if (!el) return;
    const gl = el.getContext("webgl2", { antialias: false, alpha: false, powerPreference: "low-power" });
    if (!gl) {
      setFailed(true);
      return;
    }
    const compile = (type: number, src: string) => {
      const sh = gl.createShader(type)!;
      gl.shaderSource(sh, src);
      gl.compileShader(sh);
      if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(sh) ?? "shader");
      return sh;
    };
    let program: WebGLProgram;
    try {
      program = gl.createProgram()!;
      gl.attachShader(program, compile(gl.VERTEX_SHADER, ART_VERTEX));
      gl.attachShader(program, compile(gl.FRAGMENT_SHADER, ART_FRAGMENT));
      gl.linkProgram(program);
      if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error("link");
    } catch {
      setFailed(true);
      return;
    }
    gl.useProgram(program);
    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(program, "a");
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    const uRes = gl.getUniformLocation(program, "uRes");
    const uTime = gl.getUniformLocation(program, "uTime");
    const uCut = gl.getUniformLocation(program, "uCut");
    const uPiece = gl.getUniformLocation(program, "uPiece");

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let shown = target.current;
    let cutStart = -1;
    let visible = false;
    let raf = 0;
    let first = true;
    const t0 = performance.now();

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, maxDpr);
      const w = Math.max(1, Math.round(el.clientWidth * dpr));
      const h = Math.max(1, Math.round(el.clientHeight * dpr));
      if (el.width !== w || el.height !== h) {
        el.width = w;
        el.height = h;
      }
    };

    const draw = (now: number) => {
      resize();
      let k = 0;
      if (shown !== target.current) {
        if (!cut || reduce) shown = target.current;
        else if (cutStart < 0) cutStart = now;
      }
      if (cutStart >= 0) {
        const p = (now - cutStart) / 420;
        if (p >= 0.5 && shown !== target.current) shown = target.current;
        k = p < 0.5 ? p * 2 : Math.max(0, 2 - p * 2);
        if (p >= 1) cutStart = -1;
      }
      gl.viewport(0, 0, el.width, el.height);
      gl.uniform2f(uRes, el.width, el.height);
      gl.uniform1f(uTime, reduce ? 14 + offset : (now - t0) / 1000 + 14 + offset);
      gl.uniform1f(uCut, k);
      gl.uniform1i(uPiece, shown);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      if (first) {
        first = false;
        setReady(true);
      }
    };

    const loop = (now: number) => {
      raf = 0;
      if (!visible || document.hidden) return;
      draw(now);
      if (!reduce || cutStart >= 0 || shown !== target.current) raf = requestAnimationFrame(loop);
    };
    const kick = () => {
      if (!raf && visible && !document.hidden) raf = requestAnimationFrame(loop);
    };

    const io = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
        kick();
      },
      { rootMargin: "120px" }
    );
    io.observe(el);
    const ro = new ResizeObserver(() => {
      if (reduce) kick();
    });
    ro.observe(el);
    document.addEventListener("visibilitychange", kick);
    // a piece change on a still (reduced-motion) canvas needs one more frame
    const poll = window.setInterval(() => {
      if (shown !== target.current) kick();
    }, 120);

    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
      window.clearInterval(poll);
      document.removeEventListener("visibilitychange", kick);
      gl.getExtension("WEBGL_lose_context")?.loseContext();
    };
  }, [maxDpr, offset, cut]);

  const still = ART_PIECES[piece]?.still;
  // callers may place the canvas absolutely; only default to `relative` otherwise
  const placed = /(^|\s)(absolute|fixed|sticky)(\s|$)/.test(className ?? "");

  return (
    <div aria-hidden="true" className={cn(!placed && "relative", "overflow-hidden bg-ink", className)}>
      {still && ((poster && !ready) || failed) ? <Image src={still} alt="" fill sizes={sizes} className="object-cover" /> : null}
      <canvas ref={canvas} className={cn("absolute inset-0 block h-full w-full transition-opacity duration-700", ready ? "opacity-100" : "opacity-0")} />
    </div>
  );
}
