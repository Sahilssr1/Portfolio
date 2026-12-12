"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef, type MutableRefObject } from "react";
import * as THREE from "three";
import { ART_GLSL } from "@/lib/art";

/* Room in metres: one artwork every SPACING along a white wall at z = 0. */
export const SPACING = 4.4;
const ART_W = 1.42;
const ART_H = 1.775;
const FRAME_W = 1.78;
const FRAME_H = 2.2;
const HANG_Y = 1.72;
const EYE_Y = 1.62;

const ART_VERT = /* glsl */ `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`;

const ART_FRAG = /* glsl */ `
uniform float uTime;
uniform int uPiece;
uniform vec2 uRes;
varying vec2 vUv;
${ART_GLSL}
void main() {
  gl_FragColor = vec4(art(vUv, uRes, uTime, uPiece), 1.0);
}
`;

interface RoomProps {
  pieces: number[];
  /** 0..1 along the walk, written by the section's ScrollTrigger. */
  progress: MutableRefObject<number>;
  onSelect: (index: number) => void;
  onReady?: () => void;
  shadows: boolean;
}

/** Ease the walk so the camera dwells in front of each piece. */
function walkX(p: number, count: number) {
  const span = Math.max(1, count - 1);
  const s = Math.min(Math.max(p, 0), 1) * span;
  const i = Math.min(Math.floor(s), span - 1);
  const f = s - i;
  const e = f * f * f * (f * (f * 6 - 15) + 10); // smootherstep
  return (i + e) * SPACING;
}

function Artwork({ piece, x, index, onSelect }: { piece: number; x: number; index: number; onSelect: (i: number) => void }) {
  const mat = useRef<THREE.ShaderMaterial>(null);
  const uniforms = useMemo(() => ({ uTime: { value: 14 + index * 3.1 }, uPiece: { value: piece }, uRes: { value: new THREE.Vector2(ART_W * 600, ART_H * 600) } }), [piece, index]);
  const camera = useThree((s) => s.camera);

  useFrame((_, dt) => {
    // only the pieces near the visitor move
    if (mat.current && Math.abs(camera.position.x - x) < SPACING * 1.2) mat.current.uniforms.uTime.value += Math.min(dt, 0.05);
  });

  return (
    <group position={[x, HANG_Y, 0]}>
      {/* frame, mat, artwork */}
      <mesh castShadow position={[0, 0, 0.035]}>
        <boxGeometry args={[FRAME_W, FRAME_H, 0.07]} />
        <meshStandardMaterial color="#111111" roughness={0.55} metalness={0.1} />
      </mesh>
      <mesh position={[0, 0, 0.0705]}>
        <planeGeometry args={[FRAME_W - 0.1, FRAME_H - 0.1]} />
        <meshStandardMaterial color="#f7f6f2" roughness={0.95} />
      </mesh>
      <mesh
        position={[0, 0.02, 0.071]}
        onClick={(e) => {
          e.stopPropagation();
          onSelect(index);
        }}
        onPointerOver={() => (document.body.style.cursor = "pointer")}
        onPointerOut={() => (document.body.style.cursor = "")}
      >
        <planeGeometry args={[ART_W, ART_H]} />
        <shaderMaterial ref={mat} vertexShader={ART_VERT} fragmentShader={ART_FRAG} uniforms={uniforms} toneMapped={false} />
      </mesh>
      {/* wall label */}
      <mesh position={[FRAME_W / 2 + 0.38, -0.58, 0.006]}>
        <boxGeometry args={[0.36, 0.22, 0.012]} />
        <meshStandardMaterial color="#fbfaf6" roughness={0.9} />
      </mesh>
      <mesh position={[FRAME_W / 2 + 0.31, -0.53, 0.0125]}>
        <planeGeometry args={[0.18, 0.02]} />
        <meshBasicMaterial color="#111111" />
      </mesh>
      <mesh position={[FRAME_W / 2 + 0.34, -0.585, 0.0125]}>
        <planeGeometry args={[0.24, 0.012]} />
        <meshBasicMaterial color="#8a8a86" />
      </mesh>
      <mesh position={[FRAME_W / 2 + 0.29, -0.62, 0.0125]}>
        <planeGeometry args={[0.14, 0.012]} />
        <meshBasicMaterial color="#4070ff" />
      </mesh>
      {/* track light above */}
      <mesh position={[0, 2.18, 0.42]}>
        <boxGeometry args={[1.5, 0.05, 0.09]} />
        <meshStandardMaterial color="#121212" roughness={0.4} />
      </mesh>
      <mesh position={[0, 2.154, 0.42]} rotation={[Math.PI / 2, 0, 0]}>
        <planeGeometry args={[1.44, 0.05]} />
        <meshBasicMaterial color="#fffdf3" />
      </mesh>
      <mesh position={[0, 2.31, 0.42]}>
        <boxGeometry args={[0.02, 0.26, 0.02]} />
        <meshStandardMaterial color="#121212" />
      </mesh>
    </group>
  );
}

function Spot({ x, shadows }: { x: number; shadows: boolean }) {
  const light = useRef<THREE.SpotLight>(null);
  const target = useMemo(() => {
    const o = new THREE.Object3D();
    o.position.set(x, HANG_Y - 0.15, 0);
    return o;
  }, [x]);
  useEffect(() => {
    if (light.current) light.current.target = target;
  }, [target]);
  return (
    <>
      <primitive object={target} />
      <spotLight
        ref={light}
        position={[x, 3.85, 1.25]}
        angle={0.5}
        penumbra={0.85}
        intensity={46}
        distance={7}
        decay={2}
        color="#fff6e8"
        castShadow={shadows}
        shadow-mapSize={[512, 512]}
        shadow-bias={-0.0006}
        shadow-radius={6}
      />
    </>
  );
}

function Rig({ count, progress, onReady }: { count: number; progress: MutableRefObject<number>; onReady?: () => void }) {
  const { camera, size } = useThree();
  const x = useRef(walkX(progress.current, count));
  const yaw = useRef(0);
  const said = useRef(false);

  useFrame((state, dt) => {
    const cam = camera as THREE.PerspectiveCamera;
    const aspect = size.width / Math.max(1, size.height);
    // frame the artwork: big on desktop, edge-to-edge-ish on phones
    const dist = Math.max(6.4, FRAME_W / 0.74 / (2 * Math.tan(THREE.MathUtils.degToRad(cam.fov / 2)) * aspect));
    const target = walkX(progress.current, count);
    const k = 1 - Math.exp(-Math.min(dt, 0.05) * 5);
    const prev = x.current;
    x.current += (target - x.current) * k;
    const v = (x.current - prev) / Math.max(dt, 1e-3);
    yaw.current += (THREE.MathUtils.clamp(-v * 0.012, -0.08, 0.08) - yaw.current) * k;
    const steps = (x.current / SPACING) * Math.PI * 4;
    cam.position.set(x.current, EYE_Y + Math.sin(steps) * 0.012 * Math.min(1, Math.abs(v)), dist);
    cam.rotation.set(-0.015, yaw.current, 0);
    if (!said.current && state.clock.elapsedTime > 0.2) {
      said.current = true;
      onReady?.();
    }
  });
  return null;
}

function Room({ count, shadows }: { count: number; shadows: boolean }) {
  const length = (count - 1) * SPACING + 24;
  const mid = ((count - 1) * SPACING) / 2;
  return (
    <>
      {/* wall */}
      <mesh position={[mid, 2.6, 0]} receiveShadow={shadows}>
        <planeGeometry args={[length, 5.2]} />
        <meshStandardMaterial color="#ebe9e2" roughness={0.96} />
      </mesh>
      {/* skirting */}
      <mesh position={[mid, 0.06, 0.012]}>
        <boxGeometry args={[length, 0.12, 0.024]} />
        <meshStandardMaterial color="#f8f7f3" roughness={0.8} />
      </mesh>
      {/* floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[mid, 0, 6]} receiveShadow={shadows}>
        <planeGeometry args={[length, 12]} />
        <meshStandardMaterial color="#c9c6bd" roughness={0.82} />
      </mesh>
      {/* ceiling */}
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[mid, 4.6, 6]}>
        <planeGeometry args={[length, 12]} />
        <meshStandardMaterial color="#dcdad3" roughness={1} />
      </mesh>
    </>
  );
}

/** Pauses rendering while the canvas is off screen or the tab is hidden. */
function Visibility({ host }: { host: MutableRefObject<HTMLDivElement | null> }) {
  const setFrameloop = useThree((s) => s.setFrameloop);
  useEffect(() => {
    const el = host.current;
    if (!el) return;
    let seen = true;
    const apply = () => setFrameloop(seen && !document.hidden ? "always" : "never");
    const io = new IntersectionObserver(([e]) => {
      seen = e.isIntersecting;
      apply();
    });
    io.observe(el);
    document.addEventListener("visibilitychange", apply);
    return () => {
      io.disconnect();
      document.removeEventListener("visibilitychange", apply);
    };
  }, [host, setFrameloop]);
  return null;
}

export default function GalleryRoom({ pieces, progress, onSelect, onReady, shadows }: RoomProps) {
  const host = useRef<HTMLDivElement | null>(null);
  return (
    <div ref={host} className="absolute inset-0" aria-hidden="true">
      <Canvas
        shadows={shadows ? "soft" : false}
        dpr={[1, 1.6]}
        camera={{ fov: 34, near: 0.1, far: 60, position: [0, EYE_Y, 7] }}
        gl={{ antialias: true, powerPreference: "high-performance" }}
        onCreated={({ gl }) => {
          gl.toneMapping = THREE.ACESFilmicToneMapping;
          gl.toneMappingExposure = 1.05;
        }}
      >
        <color attach="background" args={["#e4e2db"]} />
        <fog attach="fog" args={["#e4e2db", 12, 26]} />
        <hemisphereLight args={["#ffffff", "#bdb8ad", 1.1]} />
        <ambientLight intensity={0.25} />
        <Room count={pieces.length} shadows={shadows} />
        {pieces.map((piece, i) => (
          <group key={i}>
            <Artwork piece={piece} x={i * SPACING} index={i} onSelect={onSelect} />
            <Spot x={i * SPACING} shadows={shadows} />
          </group>
        ))}
        <Rig count={pieces.length} progress={progress} onReady={onReady} />
        <Visibility host={host} />
      </Canvas>
    </div>
  );
}
