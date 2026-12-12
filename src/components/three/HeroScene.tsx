"use client";

import { Suspense, useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { ContactShadows, Environment, Html, Lightformer, RoundedBox, useTexture } from "@react-three/drei";
import * as THREE from "three";
import { onIntroDone } from "@/lib/intro";

export interface HeroDevice {
  src: string;
  tag: string;
}

/* Screen + body sizes in world units. The screenshots are 900×1950 (≈0.462). */
const SCREEN_H = 3.2;
const SCREEN_W = SCREEN_H * 0.4615;
const BEZEL = 0.075;
const BODY_W = SCREEN_W + BEZEL * 2;
const BODY_H = SCREEN_H + BEZEL * 2;
const DEPTH = 0.17;

/** Fanned layout after the intro: [x, y, z, rotX, rotY, rotZ]. Order matches `devices`. */
const FAN: [number, number, number, number, number, number][] = [
  [-1.62, -0.2, -0.3, 0.02, 0.42, 0.09],
  [1.62, -0.2, -0.3, 0.02, -0.42, -0.09],
  [0, 0, 0.35, 0, 0, 0],
];

const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

function roundedRect(w: number, h: number, r: number) {
  const s = new THREE.Shape();
  const x = -w / 2;
  const y = -h / 2;
  s.moveTo(x + r, y);
  s.lineTo(x + w - r, y);
  s.quadraticCurveTo(x + w, y, x + w, y + r);
  s.lineTo(x + w, y + h - r);
  s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  s.lineTo(x + r, y + h);
  s.quadraticCurveTo(x, y + h, x, y + h - r);
  s.lineTo(x, y + r);
  s.quadraticCurveTo(x, y, x + r, y);
  const g = new THREE.ShapeGeometry(s, 12);
  // ShapeGeometry's UVs are in shape space: map them to 0..1 so the screenshot fills the screen.
  const pos = g.attributes.position;
  const uv = g.attributes.uv;
  for (let i = 0; i < pos.count; i++) uv.setXY(i, (pos.getX(i) - x) / w, (pos.getY(i) - y) / h);
  uv.needsUpdate = true;
  return g;
}

/** Pointer position (−0.5…0.5), written by a window listener; read every frame. */
const pointer = { x: 0, y: 0, active: false };

function Phone({ texture, tag, showTag }: { texture: THREE.Texture; tag: string; showTag: boolean }) {
  const screen = useMemo(() => roundedRect(SCREEN_W, SCREEN_H, 0.17), []);
  return (
    <group>
      <RoundedBox args={[BODY_W, BODY_H, DEPTH]} radius={0.2} smoothness={6} bevelSegments={4} creaseAngle={0.5}>
        <meshPhysicalMaterial color="#141412" metalness={0.6} roughness={0.32} clearcoat={1} clearcoatRoughness={0.18} />
      </RoundedBox>
      {/* side button, so the slab reads as a phone when it turns */}
      <mesh position={[BODY_W / 2 + 0.006, 0.7, 0]}>
        <boxGeometry args={[0.02, 0.42, 0.07]} />
        <meshStandardMaterial color="#2a2a25" metalness={0.7} roughness={0.3} />
      </mesh>
      <mesh geometry={screen} position={[0, 0, DEPTH / 2 + 0.002]}>
        <meshBasicMaterial map={texture} toneMapped={false} />
      </mesh>
      {showTag ? (
        <Html center position={[0, BODY_H / 2 + 0.16, 0.1]} zIndexRange={[20, 0]} style={{ pointerEvents: "none" }}>
          <span className="label block rounded-full bg-ink px-2.5 py-1 text-[10.5px] whitespace-nowrap text-bone" aria-hidden="true">
            {tag}
          </span>
        </Html>
      ) : null}
    </group>
  );
}

export interface HeroFit {
  /** Share of the canvas width and height the fan may fill, and how far (in canvas heights) to sit it below centre. */
  w: number;
  h: number;
  y: number;
}

function Rig({ devices, onReady, showTags, fit }: { devices: HeroDevice[]; onReady: () => void; showTags: boolean; fit: HeroFit }) {
  const textures = useTexture(devices.map((d) => d.src));
  const gl = useThree((s) => s.gl);
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  const size = useThree((s) => s.size);
  const group = useRef<THREE.Group>(null);
  const phones = useRef<(THREE.Group | null)[]>([]);
  const intro = useRef({ start: -1, done: false });
  const ready = useRef(false);
  // Side tags crowd each other on phones; the CSS stack hides them there too.
  const wide = size.width > 0 && window.innerWidth >= 640;

  useMemo(() => {
    const aniso = Math.min(8, gl.capabilities.getMaxAnisotropy());
    textures.forEach((t) => {
      t.colorSpace = THREE.SRGBColorSpace;
      t.anisotropy = aniso;
      t.needsUpdate = true;
    });
  }, [textures, gl]);

  // Fit the fan (≈5.5 × 4.3 units) into a share of the canvas: the canvas is
  // larger than its layout cell so the phones can turn without being clipped.
  useEffect(() => {
    const aspect = size.width / Math.max(1, size.height);
    const half = THREE.MathUtils.degToRad(camera.fov / 2);
    const fitH = 4.3 / fit.h / 2 / Math.tan(half);
    const fitW = 5.5 / fit.w / 2 / (Math.tan(half) * aspect);
    const dist = Math.max(fitH, fitW);
    const lift = fit.y * 2 * dist * Math.tan(half);
    camera.position.set(0, lift, dist);
    camera.lookAt(0, lift, 0);
    camera.updateProjectionMatrix();
  }, [size, camera, fit.w, fit.h, fit.y]);

  // The deal-out waits for the preloader, like the rest of the hero.
  useEffect(() => onIntroDone(() => (intro.current.start = performance.now())), []);

  useFrame((state, delta) => {
    if (!ready.current) {
      ready.current = true;
      // If the intro already played a while ago, start fanned and just fade in.
      const sinceIntro = intro.current.start < 0 ? 0 : performance.now() - intro.current.start;
      if (sinceIntro > 900) intro.current.done = true;
      requestAnimationFrame(onReady);
    }
    const t = state.clock.elapsedTime;
    let p = 1;
    if (!intro.current.done) {
      p = intro.current.start < 0 ? 0 : clamp01((performance.now() - intro.current.start - 250) / 1700);
      if (p >= 1) intro.current.done = true;
    }
    const e = easeInOut(p);

    const hero = document.getElementById("top");
    const s = hero ? clamp01(window.scrollY / Math.max(1, hero.offsetHeight)) : 0;

    phones.current.forEach((ph, i) => {
      if (!ph) return;
      const [x, y, z, rx, ry, rz] = FAN[i];
      const spread = 1 + s * 0.35;
      const bob = Math.sin(t * 0.9 + i * 1.7) * 0.05 * e;
      ph.position.set(x * e * spread, THREE.MathUtils.lerp(-0.4, y, e) + bob, THREE.MathUtils.lerp(-0.2 * i, z, e) + (i === 2 ? s * 0.6 : 0));
      ph.rotation.set(
        THREE.MathUtils.lerp(0.25, rx, e) + Math.sin(t * 0.6 + i) * 0.015 * e,
        ry * e * (1 + s * 0.6),
        THREE.MathUtils.lerp(i === 0 ? 0.05 : i === 1 ? -0.05 : 0, rz, e)
      );
    });

    const g = group.current;
    if (!g) return;
    const sway = pointer.active ? 0 : Math.sin(t * 0.35) * 0.1;
    const ty = pointer.active ? pointer.x * 0.55 : sway;
    const tx = (pointer.active ? pointer.y * 0.28 : 0) + s * 0.5;
    g.rotation.y = THREE.MathUtils.damp(g.rotation.y, ty, 3.2, delta);
    g.rotation.x = THREE.MathUtils.damp(g.rotation.x, tx, 3.2, delta);
    g.position.y = THREE.MathUtils.lerp(-2.6, 0, easeInOut(clamp01(p * 1.25))) - s * 0.4;
    const sc = THREE.MathUtils.lerp(0.82, 1, e);
    g.scale.setScalar(sc);
  });

  return (
    <group ref={group}>
      {devices.map((d, i) => (
        <group key={d.tag} ref={(el) => void (phones.current[i] = el)}>
          <Phone texture={textures[i]} tag={d.tag} showTag={showTags && (i === 2 || wide)} />
        </group>
      ))}
    </group>
  );
}

/** Pause rendering while the hero is off screen. */
function Visibility({ host }: { host: React.RefObject<HTMLDivElement | null> }) {
  const setFrameloop = useThree((s) => s.setFrameloop);
  useEffect(() => {
    const el = host.current;
    if (!el) return;
    const io = new IntersectionObserver(([entry]) => setFrameloop(entry.isIntersecting ? "always" : "never"));
    io.observe(el);
    return () => io.disconnect();
  }, [host, setFrameloop]);
  return null;
}

/**
 * The hero's 3D stage: the three real app screens as lit phones. They deal out
 * of one pile after the intro, float, turn toward the pointer (mouse only; a
 * slow sway on touch) and tilt back as the hero scrolls away. Decorative: the
 * screenshots' descriptions live on the CSS stack underneath.
 */
export default function HeroScene({
  devices,
  onReady,
  fit,
  showTags = true,
  className,
}: {
  devices: HeroDevice[];
  onReady: () => void;
  fit: HeroFit;
  showTags?: boolean;
  className?: string;
}) {
  const host = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    const move = (e: PointerEvent) => {
      pointer.active = true;
      pointer.x = e.clientX / window.innerWidth - 0.5;
      pointer.y = e.clientY / window.innerHeight - 0.5;
    };
    const leave = () => {
      pointer.x = 0;
      pointer.y = 0;
    };
    window.addEventListener("pointermove", move, { passive: true });
    document.documentElement.addEventListener("pointerleave", leave);
    return () => {
      window.removeEventListener("pointermove", move);
      document.documentElement.removeEventListener("pointerleave", leave);
      pointer.active = false;
    };
  }, []);

  return (
    <div ref={host} className={className} aria-hidden="true">
      <Canvas
        dpr={[1, 1.75]}
        camera={{ fov: 26, near: 0.1, far: 60, position: [0, 0, 12] }}
        gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
        style={{ pointerEvents: "none" }}
      >
        <Visibility host={host} />
        <ambientLight intensity={0.5} />
        <directionalLight position={[3, 5, 6]} intensity={1.4} />
        <Environment resolution={128} frames={1}>
          <Lightformer form="rect" intensity={2.2} position={[0, 4, 5]} scale={[10, 3, 1]} />
          <Lightformer form="rect" intensity={1.2} position={[5, 0, 3]} rotation-y={-Math.PI / 3} scale={[4, 8, 1]} />
          {/* the ember accent, caught along the frames' edges */}
          <Lightformer form="rect" color="#e4572e" intensity={3} position={[-5, 1, 1]} rotation-y={Math.PI / 2.5} scale={[3, 8, 1]} />
        </Environment>
        <Suspense fallback={null}>
          <Rig devices={devices} onReady={onReady} showTags={showTags} fit={fit} />
        </Suspense>
        <ContactShadows position={[0, -2.05, 0]} opacity={0.38} scale={11} blur={2.6} far={3.2} resolution={512} color="#0e0e0c" />
      </Canvas>
    </div>
  );
}
