/**
 * Generative artworks — one per project, drawn from what the product does
 * rather than from screenshots of it. Plain GLSL shared by the 2D canvases
 * (raw WebGL2) and the 3D gallery room (three.js ShaderMaterial).
 *
 * vec3 art(vec2 uv, vec2 res, float t, int piece)
 *   uv: 0..1 across the artwork · res: its size in px (only the aspect matters)
 *   t: seconds · piece: index into ART_PIECES (src/lib/art.ts)
 *
 * Palette is the site's: black, volt blue and bone. Lines are anti-aliased
 * from screen-space derivatives, so the same code is crisp flat or in 3D.
 */
export const ART_GLSL = /* glsl */ `
#define TAU 6.28318530718
const vec3 INK = vec3(0.0);
const vec3 BONE = vec3(0.957, 0.953, 0.933);
const vec3 VOLT = vec3(0.251, 0.439, 1.0);

float hash11(float p) { p = fract(p * 0.1031); p *= p + 33.33; p *= p + p; return fract(p); }
float hash21(vec2 p) { vec3 p3 = fract(vec3(p.xyx) * 0.1031); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.x + p3.y) * p3.z); }
vec2 hash22(vec2 p) { vec3 p3 = fract(vec3(p.xyx) * vec3(0.1031, 0.1030, 0.0973)); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.xx + p3.yz) * p3.zy); }
float vnoise(vec2 p) {
  vec2 i = floor(p); vec2 f = fract(p); vec2 u = f * f * (3.0 - 2.0 * f);
  float a = hash21(i); float b = hash21(i + vec2(1.0, 0.0));
  float c = hash21(i + vec2(0.0, 1.0)); float d = hash21(i + vec2(1.0, 1.0));
  return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
}
float fbm(vec2 p) {
  float v = 0.0; float a = 0.5; mat2 m = mat2(1.6, 1.2, -1.2, 1.6);
  for (int i = 0; i < 5; i++) { v += a * vnoise(p); p = m * p; a *= 0.5; }
  return v;
}
/* coverage of a line whose distance is d px, half-width w px */
float stroke(float d, float w) { return 1.0 - smoothstep(w - 0.6, w + 0.6, d); }
/* coverage of evenly spaced lines at the integers of v */
float isolines(float v, float w) {
  float g = max(fwidth(v), 1e-4);
  return stroke(abs(fract(v - 0.5) - 0.5) / g, w);
}

/* 0 · Contours — a topographic field that never repeats */
vec3 pContours(vec2 p, float t) {
  vec2 q = p * 1.25;
  float f = fbm(q + vec2(t * 0.018, -t * 0.012)) + 0.38 * fbm(q * 2.2 - t * 0.025);
  float v = f * 24.0;
  float idx = floor(v + 0.5);
  float major = 1.0 - step(0.5, mod(idx, 5.0));
  vec3 col = mix(INK, BONE, isolines(v, 0.55 + 0.35 * major) * (0.22 + 0.5 * major));
  float hi = 9.0 + mod(t * 0.9, 13.0);
  float band = 1.0 - smoothstep(0.0, 1.0, abs(idx - floor(hi)));
  col = mix(col, VOLT, isolines(v, 1.1) * band);
  return col;
}

/* 1 · Lanes — a running track; one runner in volt (Atheleos) */
vec3 pLanes(vec2 p, float t, float aspect) {
  vec2 q = p / vec2(min(aspect * 0.46, 1.3) / 0.94, 0.47 / 0.94);
  float r = length(q);
  float ang = atan(q.y, q.x);
  float N = 8.0;
  float rr = (r - 0.34) * N / 0.6;
  vec3 col = INK;
  float inTrack = step(-0.02, rr) * step(rr, N + 0.02);
  col = mix(col, BONE, isolines(rr, 0.55) * 0.6 * inTrack);
  // start line
  float sl = abs(q.y) / max(fwidth(q.y), 1e-4);
  col = mix(col, BONE, stroke(sl, 0.7) * step(0.0, q.x) * inTrack * 0.6);
  if (rr > 0.0 && rr < N) {
    float lane = floor(rr);
    float fr = fract(rr);
    float sp = 0.32 + 0.08 * hash11(lane + 3.0);
    float head = mod(t * sp + hash11(lane * 1.7) * TAU, TAU);
    float behind = mod(head - ang + TAU, TAU);
    float trail = exp(-behind * 1.9) * step(behind, 3.2);
    float body = smoothstep(0.18, 0.4, fr) * smoothstep(0.82, 0.6, fr);
    bool hero = lane == 3.0;
    col = mix(col, hero ? VOLT : BONE, trail * body * (hero ? 1.0 : 0.5));
  }
  // infield: a faint hatch
  float inField = step(rr, -0.05);
  float h = isolines((p.x + p.y) * 38.0, 0.45);
  col = mix(col, BONE, h * inField * 0.07);
  return col;
}

/* 2 · Geofence — a map, a fence that pulses, people checking in (HR app) */
vec3 pGeofence(vec2 p, float t, float px) {
  vec3 col = INK;
  vec2 q = mat2(0.96, -0.28, 0.28, 0.96) * p * 6.5;
  vec2 cell = floor(q);
  float h = hash21(cell);
  col += BONE * isolines(q.x, 0.5) * 0.14;
  col += BONE * isolines(q.y, 0.5) * 0.14;
  vec2 f = fract(q);
  float lot = step(0.12, f.x) * step(f.x, 0.88) * step(0.12, f.y) * step(f.y, 0.88);
  col += BONE * lot * step(0.72, h) * 0.06;
  float R = 0.29 + 0.006 * sin(t * 2.0);
  float dist = length(p);
  col = mix(col, VOLT, step(dist, R) * 0.09);
  col = mix(col, VOLT, stroke(abs(dist - R) / px, 1.3));
  float rip = fract(t * 0.3);
  col = mix(col, VOLT, stroke(abs(dist - R * (1.0 + rip * 1.5)) / px, 0.9) * (1.0 - rip) * 0.7);
  for (int i = 0; i < 14; i++) {
    float fi = float(i);
    float a = hash11(fi * 7.13) * TAU + t * 0.04 * (hash11(fi) - 0.5);
    float rad = 0.1 + 0.5 * (0.5 + 0.5 * sin(t * (0.22 + 0.25 * hash11(fi * 3.1)) + fi * 1.7));
    vec2 pos = vec2(cos(a), sin(a)) * rad;
    float dd = length(p - pos) / px;
    vec3 c = rad < R ? VOLT : BONE;
    col = mix(col, c, stroke(dd, 3.2));
  }
  // centre pin
  col = mix(col, BONE, stroke(length(p) / px, 2.0));
  return col;
}

/* 3 · Ridgelines — speech as stacked waveforms (AI voice) */
vec3 pVoice(vec2 p, float t, float px, float aspect) {
  vec3 col = INK;
  bool hidden = false;
  float halfW = min(aspect * 0.5 - 0.08, 0.62);
  float edge = smoothstep(halfW, halfW - 0.04, abs(p.x));
  for (int i = 0; i < 26; i++) {
    float fi = float(i);
    float base = -0.4 + fi * 0.031;
    float env = exp(-pow(p.x / (halfW * 0.42), 2.0));
    float talk = 0.35 + 0.65 * smoothstep(0.2, 0.9, vnoise(vec2(t * 0.7, fi * 0.13)));
    float n = vnoise(vec2(p.x * 9.0 + fi * 3.1, t * 1.1 + fi * 0.37)) * 0.65 + vnoise(vec2(p.x * 23.0 - fi, t * 1.6)) * 0.35;
    float amp = env * n * n * 0.24 * talk;
    float y = base + amp;
    if (!hidden) {
      float c = stroke(abs(p.y - y) / px, 0.7) * edge;
      col = mix(col, mix(BONE * 0.7, VOLT, smoothstep(0.025, 0.07, amp)), c);
    }
    if (p.y < y - 0.6 * px && abs(p.x) < halfW) hidden = true;
  }
  return col;
}

float ecg(float x) {
  float y = 0.12 * exp(-pow((x - 0.18) / 0.035, 2.0));
  y -= 0.1 * exp(-pow((x - 0.3) / 0.012, 2.0));
  y += 1.0 * exp(-pow((x - 0.33) / 0.014, 2.0));
  y -= 0.26 * exp(-pow((x - 0.36) / 0.014, 2.0));
  y += 0.24 * exp(-pow((x - 0.56) / 0.05, 2.0));
  return y;
}

/* 4 · Pulse — a field of crosses and a heartbeat (Healthcare Conclave) */
vec3 pPulse(vec2 p, float t, float px, float aspect) {
  vec3 col = INK;
  float s = 16.0;
  vec2 q = p * s;
  vec2 c = floor(q) + 0.5;
  vec2 f = q - c;
  float wave = 0.5 + 0.5 * sin(c.x * 0.35 - t * 2.0 + sin(c.y * 0.4) * 0.8);
  float sz = 0.1 + 0.2 * wave;
  float th = 0.04;
  float plus = min(max(abs(f.x) - sz, abs(f.y) - th), max(abs(f.x) - th, abs(f.y) - sz));
  col += BONE * (1.0 - smoothstep(-0.5, 0.8, plus / s / px)) * (0.1 + 0.18 * wave);
  float k = 1.15;
  float x = p.x * k + 0.3;
  float amp = 0.27;
  float y = -0.03 + ecg(fract(x)) * amp;
  float e = 0.002;
  float dy = (ecg(fract(x + e)) - ecg(fract(x - e))) / (2.0 * e) * amp * k;
  float d = abs(p.y - y) / sqrt(1.0 + dy * dy) / px;
  float W = aspect + 0.4;
  float head = mod(t * 0.42, W) - W * 0.5;
  float behind = mod(head - p.x, W);
  float fade = exp(-behind * 1.4);
  col = mix(col, VOLT, stroke(d, 1.1) * (0.18 + 0.82 * fade));
  col = mix(col, BONE, stroke(length(p - vec2(head, -0.03 + ecg(fract(head * k + 0.3)) * amp)) / px, 3.0));
  return col;
}

/* 5 · Columns — dotted bars rising and falling (InsightBoard) */
vec3 pBars(vec2 p, float t, float aspect) {
  vec3 col = INK;
  float span = min(aspect * 0.86, 1.5);
  float cols = 22.0;
  float g = span / cols;
  vec2 q = (p + vec2(span * 0.5, 0.36)) / g;
  vec2 cell = floor(q);
  vec2 f = fract(q) - 0.5;
  float inside = step(0.0, cell.x) * step(cell.x, cols - 1.0) * step(0.0, cell.y);
  float hgt = (0.12 + 0.62 * fbm(vec2(cell.x * 0.41, t * 0.16))) / g;
  float dotm = 1.0 - smoothstep(0.26, 0.34, length(f));
  float filled = step(cell.y, hgt);
  float top = step(floor(hgt), cell.y) * filled;
  col = mix(col, BONE, dotm * inside * step(cell.y, 18.0) * 0.07);
  col = mix(col, BONE, dotm * inside * filled * 0.72);
  col = mix(col, VOLT, dotm * inside * top);
  float base = abs(p.y + 0.36 + g * 0.1) / max(fwidth(p.y), 1e-4);
  col = mix(col, BONE, stroke(base, 0.6) * step(abs(p.x), span * 0.5) * 0.5);
  return col;
}

/* 6 · Parcels — land plots, a few under review (Land Revenue demo) */
vec3 pParcels(vec2 p, float t, float px) {
  vec2 q = p * 4.2;
  vec2 n = floor(q);
  vec2 f = fract(q);
  vec2 mg; vec2 mr; float md = 8.0;
  for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) {
    vec2 g = vec2(float(i), float(j));
    vec2 o = hash22(n + g);
    vec2 r = g + o - f;
    float d = dot(r, r);
    if (d < md) { md = d; mr = r; mg = g; }
  }
  md = 8.0;
  for (int j = -2; j <= 2; j++) for (int i = -2; i <= 2; i++) {
    vec2 g = mg + vec2(float(i), float(j));
    vec2 o = hash22(n + g);
    vec2 r = g + o - f;
    if (dot(mr - r, mr - r) > 0.00001) md = min(md, dot(0.5 * (mr + r), normalize(r - mr)));
  }
  float id = hash21(n + mg);
  vec3 col = INK;
  float sel = step(0.86, fract(id + floor(t * 0.25) * 0.37));
  float hatch = isolines((q.x - q.y) * 5.0, 0.6);
  col = mix(col, VOLT, sel * (0.12 + 0.6 * hatch));
  col = mix(col, BONE, stroke(md / 4.2 / px, 0.7) * 0.55);
  col = mix(col, BONE, stroke(length(mr) / 4.2 / px, 1.6) * 0.5);
  return col;
}

/* 7 · Scan — a plate of dots swept by a vision scan (SnapCalora) */
vec3 pScan(vec2 p, float t, float px) {
  vec3 col = INK;
  float r = length(p);
  float a = atan(p.y, p.x);
  float rr = r * 26.0;
  float ring = floor(rr);
  float count = max(6.0, floor(ring * TAU));
  float seg = (a / TAU + 0.5) * count;
  vec2 f = vec2(fract(rr) - 0.5, (fract(seg) - 0.5) * (ring + 0.5) * TAU / count);
  float dotm = 1.0 - smoothstep(0.2, 0.3, length(f));
  float sweep = mod(t * 0.9, TAU) - 3.14159265;
  float behind = mod(sweep - a + TAU, TAU);
  float lit = exp(-behind * 1.3);
  float plate = step(r, 0.42);
  col = mix(col, BONE, dotm * plate * (0.12 + 0.35 * lit));
  col = mix(col, VOLT, dotm * plate * smoothstep(0.55, 0.95, lit));
  col = mix(col, BONE, stroke(abs(r - 0.43) / px, 0.8) * 0.7);
  col = mix(col, VOLT, stroke(abs(r - 0.47) / px, 0.6) * step(behind, 0.9));
  vec2 ap = abs(p);
  float cross = min(ap.x, ap.y) / px;
  col = mix(col, BONE, stroke(cross, 0.5) * step(0.47, max(ap.x, ap.y)) * step(max(ap.x, ap.y), 0.56) * 0.7);
  return col;
}

float sdBox(vec2 p, vec2 b) { vec2 d = abs(p) - b; return length(max(d, 0.0)) + min(max(d.x, d.y), 0.0); }

/* 8 · Link — two screens, frames streaming across (ConnectDesk) */
vec3 pLink(vec2 p, float t, float px, float aspect) {
  vec3 col = INK;
  bool tall = aspect < 1.0;
  vec2 a = tall ? p.yx * vec2(1.0, -1.0) : p; // lay the scene along the long side
  float span = tall ? 0.5 : aspect * 0.5;
  float side = min(span * 0.42, 0.34);
  vec2 b = vec2(side, side * 0.66);
  float cx = span - side - 0.06;
  vec2 lp = a - vec2(-cx, 0.0);
  vec2 rp = a - vec2(cx, 0.0);
  float dl = sdBox(lp, b);
  float dr = sdBox(rp, b);
  col = mix(col, BONE, stroke(abs(dl) / px, 0.9) * 0.85);
  col = mix(col, BONE, stroke(abs(dr) / px, 0.9) * 0.85);
  // the same picture on both screens; the remote one a beat behind, in volt
  float rows = 46.0 / b.y * 0.1;
  float sl = fbm(vec2(lp.x * 4.0 / side, floor(lp.y * rows) * 0.35 + t * 0.5));
  float sr = fbm(vec2(rp.x * 4.0 / side, floor(rp.y * rows) * 0.35 + (t - 0.4) * 0.5));
  float scan = step(0.42, fract(a.y * rows));
  col = mix(col, BONE, step(dl, -0.015) * scan * smoothstep(0.42, 0.62, sl) * 0.55);
  col = mix(col, VOLT, step(dr, -0.015) * scan * smoothstep(0.42, 0.62, sr) * 0.95);
  // packets both ways
  float gap = cx - side;
  float lane = abs(abs(a.y) - 0.035);
  float dir = a.y > 0.0 ? 1.0 : -1.0;
  float pk = step(fract(a.x * 10.0 - t * 1.3 * dir), 0.3);
  float between = step(abs(a.x), gap - 0.015);
  col = mix(col, a.y > 0.0 ? VOLT : BONE, stroke(lane / px, 1.1) * pk * between);
  return col;
}

/* 9 · Terminal — commands typing, a test run going green... in volt (CodeBuddy) */
vec3 pTerminal(vec2 p, float t, float aspect) {
  vec3 col = INK;
  vec2 cellsz = vec2(0.032, 0.058);
  vec2 q = (p + vec2(aspect * 0.5 - 0.06, -0.42)) / cellsz;
  q.y = -q.y;
  vec2 cell = floor(q);
  vec2 f = fract(q);
  float typed = t * 16.0;
  float lineLen = 18.0;
  float scroll = max(0.0, floor(typed / lineLen) - 13.0);
  float row = cell.y + scroll;
  float len = 4.0 + floor(hash11(row * 1.37) * 22.0);
  float charsBefore = row * lineLen;
  float visible = step(cell.x, min(len, typed - charsBefore) - 1.0) * step(0.0, cell.x) * step(0.0, cell.y) * step(cell.y, 14.0);
  vec2 g = floor(f * vec2(3.0, 5.0));
  float bit = step(0.45, hash21(vec2(cell.x + row * 37.0, 0.0) + g * 17.0));
  float inner = step(0.12, f.x) * step(f.x, 0.88) * step(0.12, f.y) * step(f.y, 0.88);
  float pass = step(0.86, hash11(row * 3.7));
  vec3 ink = pass > 0.5 ? VOLT : BONE * (cell.x < 2.0 ? 1.0 : 0.62);
  col = mix(col, ink, visible * bit * inner);
  // cursor
  float cur = floor(typed - charsBefore);
  float curRow = floor(typed / lineLen) - scroll;
  float onCursor = step(abs(cell.x - min(cur, len)), 0.5) * step(abs(cell.y - curRow), 0.5);
  col = mix(col, VOLT, onCursor * step(0.5, fract(t * 1.6)) * step(0.1, f.y) * step(f.y, 0.9));
  return col;
}

vec3 art(vec2 uv, vec2 res, float t, int piece) {
  float aspect = res.x / res.y;
  vec2 p = (uv - 0.5) * vec2(aspect, 1.0);
  float px = max(length(vec2(fwidth(p.x), fwidth(p.y))) * 0.7071, 1e-5);
  vec3 col;
  if (piece == 1) col = pLanes(p, t, aspect);
  else if (piece == 2) col = pGeofence(p, t, px);
  else if (piece == 3) col = pVoice(p, t, px, aspect);
  else if (piece == 4) col = pPulse(p, t, px, aspect);
  else if (piece == 5) col = pBars(p, t, aspect);
  else if (piece == 6) col = pParcels(p, t, px);
  else if (piece == 7) col = pScan(p, t, px);
  else if (piece == 8) col = pLink(p, t, px, aspect);
  else if (piece == 9) col = pTerminal(p, t, aspect);
  else col = pContours(p, t);
  // print finish: soft vignette and a little grain
  float v = smoothstep(1.1, 0.3, length((uv - 0.5) * vec2(1.0, 1.1)) * 1.2);
  col *= mix(0.6, 1.0, v);
  col += (hash21(uv * res + fract(t * 7.0) * 91.0) - 0.5) * 0.05;
  return clamp(col, 0.0, 1.0);
}
`;
