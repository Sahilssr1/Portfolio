import type { StaticImageData } from "next/image";
import { ART_GLSL } from "./art-glsl";

import still0 from "@/assets/art/p0.webp";
import still1 from "@/assets/art/p1.webp";
import still2 from "@/assets/art/p2.webp";
import still3 from "@/assets/art/p3.webp";
import still4 from "@/assets/art/p4.webp";
import still5 from "@/assets/art/p5.webp";
import still6 from "@/assets/art/p6.webp";
import still7 from "@/assets/art/p7.webp";
import still8 from "@/assets/art/p8.webp";
import still9 from "@/assets/art/p9.webp";

/**
 * The portfolio's imagery: original generative pieces, one per project, drawn
 * in code from what each product does (no screenshots, no stock). Index = the
 * `piece` uniform in ART_GLSL. Stills are frames of the same shader, rendered
 * at 4:5 for print-like places and fallbacks.
 */
export interface ArtPiece {
  title: string;
  /** What the piece is a picture of, for captions and alt text. */
  about: string;
  still: StaticImageData;
}

export const ART_PIECES: ArtPiece[] = [
  { title: "Field", about: "A topographic field of contour lines drifting slowly, one band traced in blue.", still: still0 },
  { title: "Lanes", about: "An eight-lane running track seen from above; one runner in blue leaves a trail.", still: still1 },
  { title: "Geofence", about: "A street grid with a pulsing blue fence; dots turn blue as they step inside it.", still: still2 },
  { title: "Ridgelines", about: "Stacked waveforms like a voice print; the loudest peaks glow blue.", still: still3 },
  { title: "Pulse", about: "A field of crosses swelling in waves, crossed by a blue heartbeat trace.", still: still4 },
  { title: "Columns", about: "Columns of dots rising and falling like a live bar chart, each topped in blue.", still: still5 },
  { title: "Parcels", about: "Land parcels as irregular cells; a few are hatched in blue as if under review.", still: still6 },
  { title: "Scan", about: "A round plate of dots swept by a blue scanning arc.", still: still7 },
  { title: "Link", about: "Two screens showing the same picture, the remote one in blue, with packets flowing between.", still: still8 },
  { title: "Terminal", about: "Lines of code typing themselves out; passing lines print in blue.", still: still9 },
];

/** Which piece stands for which project (ids from content.ts). */
export const ART_FOR: Record<string, number> = {
  atheleos: 1,
  hrms: 2,
  "ai-voice": 3,
  bhc: 4,
  insightboard: 5,
  lrms: 6,
  snapcalora: 7,
  connectdesk: 8,
  codebuddy: 9,
};

export const ART_VERTEX = /* glsl */ `#version 300 es
in vec2 a;
void main() { gl_Position = vec4(a, 0.0, 1.0); }
`;

/** Flat (canvas-filling) version, with a slice-glitch used for cuts between pieces. */
export const ART_FRAGMENT = /* glsl */ `#version 300 es
precision highp float;
uniform vec2 uRes;
uniform float uTime;
uniform float uCut;
uniform int uPiece;
out vec4 outColor;
${ART_GLSL}
void main() {
  vec2 uv = gl_FragCoord.xy / uRes;
  float band = floor(uv.y * 28.0);
  uv.x += (hash11(band + floor(uTime * 24.0)) - 0.5) * 0.22 * uCut;
  vec3 c = art(uv, uRes, uTime, uPiece);
  outColor = vec4(c * (1.0 - 0.8 * uCut), 1.0);
}
`;

export { ART_GLSL };
