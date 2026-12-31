// The picture: one ray per pixel, through a room, into a cat made of rounded
// cones, whose fur is a thin layer of hairs that the ray has to cross.

export const VERTEX = `#version 300 es
void main() {
  vec2 p = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2);
  gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0);
}`;

export const CONES = 20;

export const FRAGMENT = `#version 300 es
precision highp float;
precision highp sampler3D;

uniform vec2 uSize;
uniform vec3 uEye, uAt;
uniform float uZoom, uTime;
uniform vec4 uA[${CONES}];      // where each cone begins, and its radius
uniform vec4 uB[${CONES}];      // where it ends
uniform vec4 uBound;            // a ball around the whole cat
uniform vec3 uHead;
uniform mat3 uHeadTurn;         // from the room to the head
uniform vec3 uGaze;             // where it looks, seen from the head
uniform vec4 uFace;             // eyes open left and right, pupils, jaw
uniform vec4 uEars;             // left and right: turned, laid back
uniform vec3 uRoot;             // where the body stands, and its turn
uniform float uBreath, uPuff;
uniform sampler3D uNoise;
uniform vec4 uBlock;            // a toy block: its middle, and half its side
uniform mat3 uBlockTurn;
uniform vec3 uStool;            // where the stool stands: x, z, and its height
uniform sampler2D uWord;
out vec4 color;

const vec3 SUN = normalize(vec3(-0.62, 0.62, -0.42));
const vec3 SUN_LIGHT = vec3(3.1, 2.05, 1.15);
// On black hair the sun looks less golden than on wood.
const vec3 SUN_HAIR = vec3(1.95, 1.62, 1.35);
const vec3 SKY = normalize(vec3(0.55, 0.55, 0.8));
const vec3 SKY_LIGHT = vec3(0.62, 0.74, 1.0);

float noise(vec3 p) { return texture(uNoise, p * 0.03125).r; }
float fbm(vec3 p) { return noise(p) * 0.55 + noise(p * 2.03 + 7.0) * 0.3 + noise(p * 4.1 + 3.0) * 0.15; }

float smin(float a, float b, float k) {
  float h = max(k - abs(a - b), 0.0) / k;
  return min(a, b) - h * h * k * 0.25;
}
float smax(float a, float b, float k) { return -smin(-a, -b, k); }

float cone(vec3 p, vec4 a, vec4 b) {
  vec3 pa = p - a.xyz, ba = b.xyz - a.xyz;
  float t = clamp(dot(pa, ba) / max(dot(ba, ba), 1e-5), 0.0, 1.0);
  // Eased, so that the outline has no kink where two cones meet.
  return length(pa - ba * t) - mix(a.w, b.w, t * t * (3.0 - 2.0 * t));
}

float egg(vec3 p, vec3 r) {
  float k = length(p / r);
  return k * (k - 1.0) / max(length(p / (r * r)), 1e-4);
}

// ---------------------------------------------------------------- the head

const vec3 EYE = vec3(0.070, 0.020, 0.090);
const float BALL = 0.052;

// How far inside the opening between the lids a direction is.
float opening(vec3 q, float open) {
  // The outer corner is higher; the lids meet at both corners.
  float x = q.x / BALL, y = q.y / BALL - x * 0.26;
  float up = 0.92 * open - 0.05, low = 0.80 * min(1.0, open * 1.25) - 0.04;
  float w = 1.0 - x * x / 0.90;
  float top = up * w - y, bottom = y + low * w;
  return min(top, bottom);
}

float ear(vec3 h, float side, vec2 pose) {
  vec3 q = h;
  q.x *= side;
  q -= vec3(0.086, 0.105, -0.012);
  float c = cos(pose.x), s = sin(pose.x);
  q.xz = mat2(c, -s, s, c) * q.xz;
  c = cos(0.30 + pose.y * 0.8); s = sin(0.30 + pose.y * 0.8);
  q.xy = mat2(c, s, -s, c) * q.xy;
  c = cos(pose.y * 0.9); s = sin(pose.y * 0.9);
  q.yz = mat2(c, s, -s, c) * q.yz;
  float t = clamp(q.y / 0.165, 0.0, 1.0);
  float r = mix(0.072, 0.007, pow(t, 0.85));
  vec3 o = vec3(q.x, q.y - clamp(q.y, 0.0, 0.165), q.z * 2.3 + 0.03 * (1.0 - t));
  float d = (length(o) - r) * 0.55;
  vec3 i = o - vec3(0.0, 0.0, 0.085);
  float inside = (length(vec3(i.x * 1.15, i.y, i.z)) - r * 0.96) * 0.55;
  return smax(d, -inside, 0.012);
}

// x: the skin; y: the eyes; z: how long the fur is here
vec3 head(vec3 h) {
  vec3 m = vec3(abs(h.x), h.yz);
  float d = egg(h - vec3(0.0, 0.015, -0.01), vec3(0.152, 0.134, 0.150));
  d = smin(d, egg(m - vec3(0.078, -0.040, 0.062), vec3(0.072, 0.066, 0.076)), 0.05);
  // Brow and bridge of the nose, muzzle, chin.
  d = smin(d, cone(h, vec4(0.0, 0.055, 0.112, 0.030), vec4(0.0, -0.020, 0.168, 0.017)), 0.045);
  d = smin(d, egg(m - vec3(0.030, -0.062, 0.146), vec3(0.040, 0.029, 0.042)), 0.016);
  d = smin(d, egg(h - vec3(0.0, -0.092 - uFace.w * 0.035, 0.128 - uFace.w * 0.012), vec3(0.034, 0.023, 0.032)), 0.024);
  d = smin(d, ear(h, 1.0, uEars.xz), 0.030);
  d = smin(d, ear(h, -1.0, uEars.yw), 0.030);

  float side = h.x < 0.0 ? uFace.x : uFace.y;
  vec3 e = m - EYE;
  float ball = length(e) - BALL;
  // The socket, then the lids with their opening.
  d = smax(d, -(length(e) - BALL * 1.02), 0.012);
  float lid = max(length(e) - BALL * 1.07, opening(e, side) * BALL * 0.8);
  lid = max(lid, -(e.z + 0.012));
  d = smin(d, lid, 0.006);

  float front = smoothstep(0.02, 0.15, h.z);
  float fur = mix(0.021, 0.0055, front * smoothstep(0.10, 0.02, abs(h.y + 0.01)));
  fur = mix(fur, 0.004, smoothstep(0.10, 0.17, h.y));
  fur = mix(fur, 0.030, smoothstep(0.08, 0.13, m.x) * smoothstep(0.0, -0.07, h.y) * (1.0 - front * 0.6));
  fur = mix(fur, 0.0011, smoothstep(BALL * 1.6, BALL * 1.15, length(e)));
  fur = mix(fur, 0.0012, smoothstep(0.020, 0.006, length((h - vec3(0.0, -0.026, 0.185)) * vec3(0.8, 1.0, 0.8))));
  return vec3(d, ball, fur);
}

// ---------------------------------------------------------------- the whole cat

vec3 cat(vec3 p) {
  float body = 1e3;
  for (int i = 0; i < 3; i++) body = smin(body, cone(p, uA[i], uB[i]), 0.10);
  float legs = 1e3;
  for (int i = 3; i < 15; i += 3) {
    float leg = smin(cone(p, uA[i], uB[i]), cone(p, uA[i + 1], uB[i + 1]), 0.05);
    leg = smin(leg, cone(p, uA[i + 2], uB[i + 2]), 0.035);
    legs = min(legs, leg);
  }
  float d = smin(body, legs, 0.055);
  float tail = 1e3;
  for (int i = 15; i < 20; i++) tail = smin(tail, cone(p, uA[i], uB[i]), 0.03);
  d = smin(d, tail, 0.03);
  d -= uPuff * 0.012;
  float fur = mix(0.012, 0.026, smoothstep(0.08, 0.30, p.y));
  if (tail < body && tail < legs) fur = 0.032 + uPuff * 0.03;

  vec3 at = p - uHead;
  float near = length(at);
  if (near > 0.50) return vec3(min(d, near - 0.29), 1e3, fur);
  vec3 h = head(uHeadTurn * at);
  float k = smoothstep(-0.03, 0.03, d - h.x);
  return vec3(smin(d, h.x, 0.07), h.y, mix(fur, h.z, k));
}

vec3 normalAt(vec3 p) {
  const vec2 e = vec2(1.0, -1.0) * 0.0025;
  return normalize(e.xyy * cat(p + e.xyy).x + e.yyx * cat(p + e.yyx).x + e.yxy * cat(p + e.yxy).x + e.xxx * cat(p + e.xxx).x);
}

// Which way the hair lies: away from the nose, down the back and the legs.
vec3 lie(vec3 p, out vec3 q) {
  vec3 at = p - uHead, h = uHeadTurn * at;
  vec3 way = vec3(0.0, -1e-4, 0.0);
  for (int i = 0; i < ${CONES}; i++) way += normalize(uB[i].xyz - uA[i].xyz) * exp(-32.0 * cone(p, uA[i], uB[i]));
  way = normalize(way + vec3(0.0, -1e-3, 0.0));
  float k = smoothstep(0.26, 0.15, length(at));
  vec3 back = transpose(uHeadTurn) * normalize(h - vec3(0.0, -0.02, 0.21));
  float c = cos(uRoot.z), s = sin(uRoot.z);
  vec3 o = p - vec3(uRoot.x, 0.0, uRoot.y);
  o.xz = mat2(c, s, -s, c) * o.xz;
  q = mix(o, h + 3.0, step(0.5, k));
  return normalize(mix(way, back, k));
}

float shade(vec3 p, vec3 l) {
  float open = 1.0, t = 0.035;
  for (int i = 0; i < 8; i++) {
    float d = cat(p + l * t).x;
    open = min(open, 7.0 * d / t + 0.25);
    t += clamp(d, 0.035, 0.22);
    if (open < 0.02 || t > 1.6) break;
  }
  return clamp(open, 0.0, 1.0);
}

// ---------------------------------------------------------------- the eyes

vec3 eyeball(vec3 p, vec3 n, vec3 rd, float sun) {
  vec3 h = uHeadTurn * (p - uHead), nh = uHeadTurn * n, vh = uHeadTurn * rd;
  float side = h.x < 0.0 ? -1.0 : 1.0;
  vec3 g = normalize(uGaze + vec3(side * 0.10, 0.0, 0.0));
  vec3 right = normalize(cross(vec3(0.0, 1.0, 0.0), g)), up = cross(g, right);
  // The cornea bends the ray: the iris seems to lie deeper.
  vec3 in_ = normalize(nh + refract(vh, nh, 0.74) * -0.10);
  vec2 uv = vec2(dot(in_, right), dot(in_, up));
  float r = length(uv), a = atan(uv.y, uv.x);

  float rays = noise(vec3(a * 9.0, r * 5.0, side * 9.0)) * 0.6 + noise(vec3(a * 26.0, r * 9.0, 4.0 + side)) * 0.4;
  vec3 iris = mix(vec3(0.23, 0.30, 0.055), vec3(0.62, 0.37, 0.055), smoothstep(0.20, 0.74, r));
  iris *= 0.30 + 1.15 * rays;
  iris = mix(iris, vec3(0.05, 0.045, 0.02), smoothstep(0.70, 0.88, r));

  float wide = uFace.z, tall = mix(0.62, 0.60, wide);
  float half_ = mix(0.055, 0.56, wide) * sqrt(max(0.0, 1.0 - uv.y * uv.y / (tall * tall)));
  float pupil = smoothstep(0.035, -0.02, abs(uv.x) - half_) * step(abs(uv.y), tall);
  iris = mix(iris, vec3(0.002), pupil);

  // Lit from the window, with the glow that gathers on the far side.
  float lit = 0.42 + 0.75 * max(dot(n, SKY), 0.0) + 0.55 * smoothstep(0.1, 0.8, dot(uv, vec2(-0.5, -0.8)) + 0.3);
  float open = side < 0.0 ? uFace.x : uFace.y;
  vec3 e = vec3(abs(h.x), h.yz) - EYE;
  float lid = smoothstep(0.0, 0.42, opening(e, open));
  float brow = smoothstep(0.75, -0.1, e.y / BALL);
  vec3 c = iris * lit * mix(0.10, 1.0, lid) * mix(0.35, 1.0, brow);

  // The window in it, with its bars, and a spark of the lamp.
  vec3 m = reflect(rd, n);
  vec2 w = vec2(dot(m, normalize(cross(vec3(0.0, 1.0, 0.0), SKY))), m.y - SKY.y);
  float pane = smoothstep(0.21, 0.18, abs(w.x)) * smoothstep(0.26, 0.23, abs(w.y));
  pane *= smoothstep(0.008, 0.022, abs(w.x)) * smoothstep(0.008, 0.022, abs(w.y));
  pane *= step(0.0, dot(m, SKY));
  c += SKY_LIGHT * pane * 1.25 * mix(0.3, 1.0, lid);
  c += SUN_LIGHT * 0.5 * pow(max(dot(m, normalize(vec3(-0.5, 0.75, 0.6))), 0.0), 900.0);
  c += vec3(0.05, 0.06, 0.09) * pow(1.0 - max(dot(-rd, n), 0.0), 3.0);
  return c;
}

// ---------------------------------------------------------------- the room

float board(float x, float w) { return smoothstep(0.0, w, abs(fract(x) - 0.5)); }

// How much of the low sun comes through the window and falls here.
float sunPatch(vec3 p) {
  float t = (-3.2 - p.x) / SUN.x;
  vec3 w = p + SUN * t;
  vec2 q = vec2(w.z + 1.75, w.y - 3.45);
  float pane = smoothstep(0.92, 0.80, abs(q.x)) * smoothstep(1.05, 0.93, abs(q.y));
  pane *= smoothstep(0.015, 0.06, abs(q.x)) * smoothstep(0.015, 0.06, abs(q.y - 0.1));
  return pane;
}

vec3 room(vec3 ro, vec3 rd, bool touches) {
  float wall = -1.75;
  float tf = rd.y < 0.0 ? -ro.y / rd.y : 1e5;
  float tw = rd.z < 0.0 ? (wall - ro.z) / rd.z : 1e5;
  vec3 c;
  if (tw < tf) {
    vec3 p = ro + rd * tw;
    float grain = fbm(p * 26.0) * 0.10 + fbm(p * 3.0) * 0.16;
    vec3 paint = vec3(0.105, 0.135, 0.235) * (0.86 + grain);
    float panel = 0.0;
    if (p.y < 0.86) {
      paint = vec3(0.085, 0.108, 0.185) * (0.92 + grain * 0.6);
      panel = 1.0 - board(p.x * 2.4 + 0.5, 0.035);
      paint *= 1.0 - 0.45 * (1.0 - smoothstep(0.0, 0.03, abs(fract(p.x * 2.4) - 0.5)));
    }
    float rail = smoothstep(0.035, 0.028, abs(p.y - 0.86));
    paint = mix(paint, vec3(0.12, 0.15, 0.25), rail);
    paint *= 1.0 - 0.5 * smoothstep(0.02, 0.0, abs(p.y - 0.818));
    float skirting = smoothstep(0.125, 0.115, p.y);
    paint = mix(paint, vec3(0.13, 0.16, 0.26), skirting);
    float corner = 1.0 - 0.55 * exp(-p.y * 9.0) - 0.15 * exp(-p.y * 1.5);
    float glow = exp(-dot(p.xy - vec2(1.0, 1.1), p.xy - vec2(1.0, 1.1)) * 0.22);
    c = paint * (SKY_LIGHT * (0.55 + 0.75 * glow)) * corner;
    c += paint * vec3(1.5, 1.25, 1.05) * 0.30 * sunPatch(p) * corner;
  } else {
    vec3 p = ro + rd * tf;
    float row = floor(p.z * 5.2);
    float along = p.x + fract(sin(row * 91.7) * 43.0) * 3.0;
    float id = floor(along / 1.5) + row * 17.0;
    float tone = fract(sin(id * 12.99) * 437.5);
    float veins = fbm(vec3(along * 3.0, p.z * 60.0, tone * 20.0));
    vec3 wood = mix(vec3(0.150, 0.078, 0.040), vec3(0.265, 0.150, 0.078), veins * 0.9 + tone * 0.35 - 0.15);
    wood *= 1.0 - 0.7 * smoothstep(0.035, 0.0, abs(fract(p.z * 5.2) - 0.5) < 0.5 ? min(fract(p.z * 5.2), 1.0 - fract(p.z * 5.2)) : 0.0);
    float shine = 0.05;

    // A round rug, woven.
    vec2 rug = p.xz - vec2(0.05, 0.05);
    float edge = length(rug * vec2(0.80, 1.0));
    float on = smoothstep(0.985, 0.975, edge);
    float weave = 0.72 + 0.28 * noise(vec3(edge * 260.0, atan(rug.y, rug.x) * 60.0, 1.0)) + 0.12 * sin(edge * 190.0);
    vec3 wool = mix(vec3(0.44, 0.40, 0.35), vec3(0.10, 0.13, 0.30), smoothstep(0.012, 0.004, abs(edge - 0.86)) + smoothstep(0.03, 0.022, abs(edge - 0.77)));
    wood = mix(wood * (1.0 - 0.4 * smoothstep(1.05, 0.98, edge)), wool * weave, on);
    shine *= 1.0 - on;

    float sun = sunPatch(p), under = 1.0;
    vec3 away = abs(p - uBound.xyz) - uBound.w;
    if (touches && max(away.x, away.z) < 0.9) {
      float d = cat(p + vec3(0.0, 0.01, 0.0)).x;
      under = 0.16 + 0.84 * smoothstep(-0.02, 0.30, d);
      under *= 0.45 + 0.55 * smoothstep(0.0, 0.28, cat(p + vec3(0.0, 0.16, 0.0)).x);
    }
    if (sun > 0.01 && max(away.x, away.z) < 0.9) sun *= shade(p + vec3(0.0, 0.004, 0.0), SUN);
    // What stands or lies on the floor darkens it.
    vec2 s = (p.xz - uStool.xy) / vec2(0.24, 0.21);
    under *= 1.0 - 0.55 * exp(-dot(s, s) * 1.3);
    s = (p.xz - uBlock.xz) / (uBlock.w * 1.7);
    under *= 1.0 - 0.75 * exp(-dot(s, s)) * smoothstep(0.30, 0.0, uBlock.y - uBlock.w);
    c = wood * SKY_LIGHT * 0.85 * under + wood * SUN_LIGHT * 0.95 * sun;
    vec3 m = reflect(rd, vec3(0.0, 1.0, 0.0));
    c += shine * SKY_LIGHT * pow(1.0 - max(-rd.y, 0.0), 3.0) * (0.5 + veins) * under;
    c *= 1.0 - 0.35 * smoothstep(-1.2, -1.75, p.z);
  }
  return c;
}

// ---------------------------------------------------------------- the stool and the block

// Where a ray enters a box around 0, and through which side.
float box(vec3 ro, vec3 rd, vec3 half_, out vec3 n) {
  vec3 m = 1.0 / rd, a = m * ro, k = abs(m) * half_, t1 = -a - k, t2 = -a + k;
  float tn = max(max(t1.x, t1.y), t1.z), tf = min(min(t2.x, t2.y), t2.z);
  n = -sign(rd) * step(t1.yzx, t1.xyz) * step(t1.zxy, t1.xyz);
  return tn > tf || tf < 0.0 ? 1e5 : tn;
}

float things(vec3 ro, vec3 rd, out vec3 c) {
  vec3 n, best = vec3(0.0), paint = vec3(0.0);
  float t = 1e5;
  vec3 at = vec3(uStool.x, uStool.z, uStool.y), o = ro - at;
  float d = box(o + vec3(0.0, 0.018, 0.0), rd, vec3(0.19, 0.018, 0.17), n);
  if (d < t) { t = d; best = n; }
  for (int i = 0; i < 4; i++) {
    vec3 leg = vec3(i < 2 ? -0.155 : 0.155, -0.5 * uStool.z, i % 2 == 0 ? -0.135 : 0.135);
    d = box(o - leg, rd, vec3(0.017, 0.5 * uStool.z, 0.017), n);
    if (d < t) { t = d; best = n; }
  }
  vec3 p = ro + rd * t;
  if (t < 1e4) {
    float v = fbm(vec3(p.x * 4.0, p.y * 30.0, p.z * 55.0));
    paint = mix(vec3(0.30, 0.17, 0.085), vec3(0.46, 0.29, 0.155), v);
    paint *= 0.35 + 0.65 * smoothstep(0.0, 0.42, p.y);
  }
  vec3 bo = uBlockTurn * (ro - uBlock.xyz), bd = uBlockTurn * rd, bn;
  d = box(bo, bd, vec3(uBlock.w), bn);
  if (d < t) {
    t = d;
    vec3 q = (bo + bd * d) / uBlock.w;
    best = transpose(uBlockTurn) * bn;
    vec2 face = abs(bn.z) > 0.5 ? vec2(q.x * bn.z, q.y) : abs(bn.x) > 0.5 ? vec2(-q.z * bn.x, q.y) : vec2(q.x, -q.z * bn.y);
    float ink = texture(uWord, face * vec2(0.5, -0.5) + 0.5).r;
    float rim = smoothstep(0.90, 0.84, max(abs(face.x), abs(face.y)));
    vec3 wood = vec3(0.62, 0.44, 0.24) * (0.8 + 0.35 * fbm(q * 9.0 + 20.0));
    paint = mix(vec3(0.42, 0.06, 0.045), wood, rim);
    paint = mix(paint, vec3(0.05, 0.045, 0.06), ink * rim);
  }
  if (t > 1e4) return t;
  p = ro + rd * t;
  float sun = max(dot(best, SUN), 0.0) * sunPatch(p);
  c = paint * (SKY_LIGHT * (0.42 + 0.75 * max(dot(best, SKY), 0.0)) + SUN_LIGHT * 0.8 * sun);
  return t;
}

// ---------------------------------------------------------------- hair

vec3 hair(vec3 way, vec3 n, vec3 rd, vec3 l, vec3 light, float gloss) {
  float tl = dot(way, l), tv = dot(way, -rd);
  float sl = sqrt(max(0.0, 1.0 - tl * tl)), sv = sqrt(max(0.0, 1.0 - tv * tv));
  float along = sl * sv - tl * tv;
  float facing = smoothstep(-0.35, 0.65, dot(n, l));
  float through = pow(clamp(dot(rd, l), 0.0, 1.0), 5.0) * smoothstep(0.75, 0.05, abs(dot(n, rd)));
  vec3 c = vec3(0.0056, 0.0051, 0.0050) * sl * facing;
  c += vec3(0.040, 0.039, 0.040) * pow(max(along, 0.0), 26.0) * gloss * facing;
  c += vec3(0.0058, 0.0048, 0.0044) * pow(max(along, 0.0), 7.0) * gloss * facing;
  c += vec3(0.115, 0.080, 0.052) * through * gloss;
  return c * light;
}

void main() {
  vec2 uv = (gl_FragCoord.xy * 2.0 - uSize) / uSize.y;
  vec3 f = normalize(uAt - uEye), r = normalize(cross(f, vec3(0.0, 1.0, 0.0))), u = cross(r, f);
  vec3 ro = uEye, rd = normalize(f * uZoom + r * uv.x + u * uv.y);

  vec3 to = ro - uBound.xyz;
  float b = dot(to, rd), q = b * b - dot(to, to) + uBound.w * uBound.w;
  vec3 seen = vec3(0.0), thing;
  float left = 1.0, before = things(ro, rd, thing);

  if (q > 0.0) {
    float t = max(-b - sqrt(q), 0.05), end = min(-b + sqrt(q), before);
    // Up to the tips of the hair.
    vec3 d = vec3(1.0);
    bool hit = false;
    for (int i = 0; i < 72 && t < end; i++) {
      vec3 p = ro + rd * t;
      d = cat(p);
      if (d.x < d.z || d.y < 0.0006) { hit = true; break; }
      t += max(min(d.x - d.z * 0.8, d.y) * 0.86, 0.0012);
      if (t > end || p.y < -0.02) break;
    }
    if (hit) {
      vec3 p = ro + rd * t, n = normalAt(p), fq;
      vec3 way = lie(p, fq);
      way = normalize(way - n * dot(way, n) * 0.85);
      float sun = shade(p + n * 0.02, SUN) * 0.92 + 0.08;
      float hollow = clamp(cat(p + n * 0.10).x / 0.10, 0.0, 1.0) * 0.6 + 0.4;
      hollow *= clamp(cat(p + vec3(0.0, 0.14, 0.0)).x / 0.14, 0.0, 1.0) * 0.45 + 0.55;
      hollow *= smoothstep(-0.12, 0.22, p.y) * 0.6 + 0.4;
      vec3 h = uHeadTurn * (p - uHead);
      float clump = noise(fq * 34.0) - 0.5;
      vec3 bent = normalize(way + (n * 0.35 + vec3(clump, noise(fq * 41.0 + 9.0) - 0.5, clump * 0.5)) * 0.55);

      float at = t, slope = 0.0;
      for (int i = 0; i < 40; i++) {
        p = ro + rd * at;
        if (i % 3 == 0 || d.y < 0.012 || d.x > d.z) { d = cat(p); slope = max(dot(-rd, n), -0.2); }
        if (d.y < 0.0009) {
          vec3 en = normalize(transpose(uHeadTurn) * ((uHeadTurn * (p - uHead)) - vec3(sign(h.x) * EYE.x, EYE.yz)));
          seen += left * eyeball(p, en, rd, sun);
          left = 0.0;
          break;
        }
        if (d.x > d.z * 1.15) {
          at += max(min(d.x - d.z, d.y), 0.002);
          if (at > end || p.y < 0.0) break;
          continue;
        }
        float depth = clamp(d.x / d.z, 0.0, 1.0);
        vec3 s = fq + (p - (ro + rd * t));
        // Smeared along the hair, the grains become strands.
        float fine = 250.0;
        float strand = 0.0;
        if (depth > 0.08) for (int k = 0; k < 7; k++) strand += noise((s + way * (float(k) - 3.0) * 0.0042) * fine) / 7.0;
        else strand = 0.5;
        strand = clamp((strand - 0.5) * 3.4 + 0.5, 0.0, 1.0);
        float dense = smoothstep(depth * (0.92 + clump * 0.5) - 0.10, depth * (0.92 + clump * 0.5) + 0.16, strand);
        if (depth < 0.10) dense = 1.0;
        float a = dense * mix(0.95, 0.42, depth);
        float gloss = (0.35 + 1.1 * strand) * mix(0.35, 1.15, depth);

        vec3 skin = vec3(0.0);
        // The nose is leather, and the inside of an ear is thin.
        vec2 np = h.xy - vec2(0.0, -0.026);
        float nose = smoothstep(0.002, -0.002, max(abs(np.x) * 0.80 - np.y * 0.55 - 0.0105, np.y - 0.0085 + abs(np.x) * 0.12)) * smoothstep(0.15, 0.165, h.z);
        float cleft = smoothstep(0.0028, 0.0008, abs(h.x)) * step(h.y, -0.034) * step(-0.072, h.y) * step(0.13, h.z);
        skin += hair(bent, n, rd, SUN, SUN_HAIR * sun, gloss);
        skin += hair(bent, n, rd, SKY, SKY_LIGHT * 1.15 * hollow, gloss);
        skin += hair(bent, n, rd, normalize(vec3(-0.7, 0.35, 0.65)), vec3(0.24, 0.20, 0.22) * hollow, gloss);
        skin += vec3(0.0022, 0.0024, 0.0034) * hollow * (0.4 + depth);
        if (nose > 0.0) {
          float wet = pow(max(dot(reflect(rd, n), SKY), 0.0), 22.0);
          vec3 leather = vec3(0.030, 0.024, 0.024) * (0.5 + 0.8 * noise(h * 420.0)) + SKY_LIGHT * wet * 0.16;
          skin = mix(skin, leather, nose);
          a = mix(a, 1.0, nose);
        }
        skin *= 1.0 - 0.8 * cleft;
        seen += left * a * skin;
        left *= 1.0 - a;
        if (left < 0.03 || depth <= 0.0) { left = 0.0; break; }
        float go = max(d.z * 0.12, 0.0009);
        at += go;
        d.x -= go * slope;
      }
      // A ray that slipped past the tips may still meet the cat further back.
      for (int i = 0; i < 24 && left > 0.03 && at < end; i++) {
        p = ro + rd * at;
        if (p.y < 0.0) break;
        d = cat(p);
        if (d.x < d.z * 0.6) {
          seen += left * vec3(0.0030, 0.0032, 0.0042) * hollow;
          left = 0.0;
        }
        at += max(d.x - d.z * 0.5, 0.003);
      }
    }
  }
  if (left > 0.01) seen += left * (before < 1e4 ? thing : room(ro, rd, true));

  seen *= 1.0 - 0.30 * dot(uv * vec2(0.55, 0.8), uv * vec2(0.55, 0.8));
  seen = seen * 1.5;
  seen = (seen * (2.51 * seen + 0.03)) / (seen * (2.43 * seen + 0.59) + 0.14);
  seen = pow(clamp(seen, 0.0, 1.0), vec3(1.0 / 2.2));
  float grain = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233)) + uTime) * 43758.5453);
  color = vec4(seen + (grain - 0.5) * 0.014, 1.0);
}`;
