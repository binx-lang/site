// The picture: one ray per pixel, through a room, into a cat made of rounded
// cones, whose fur is a thin layer of hairs that the ray has to cross.

export const VERTEX = `#version 300 es
void main() {
  vec2 p = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2);
  gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0);
}`;

export const CONES = 20;

const COMMON = `#version 300 es
precision highp float;
precision highp sampler3D;
precision highp sampler2D;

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
uniform vec4 uToy;              // a stuffed animal: its middle, and 1 when it's here
uniform mat3 uToyTurn;
uniform vec4 uMug;              // a mug of coffee: where it stands, and 1 when it is here
uniform mat3 uMugTurn;
uniform vec4 uCrab;             // a crab: where it stands, and 1 when it is here
uniform vec2 uCrabStep;         // how its legs are, and how high its claws
uniform vec4 uGuest;            // another cat's shadow: x, z, how wide, how dark
uniform vec4 uSmall;            // a smaller cat is a whole one seen in a smaller world: where it stands, and how small
uniform float uSkull;           // a kitten's head is large
uniform vec3 uCoat, uIris;
uniform float uTabby;           // stripes, and a white front
uniform sampler2D uWall;        // what hangs on the wall

// Light goes into the pictures between the steps as its square root: more room for the dark.
vec3 pack(vec3 c) { return sqrt(clamp(c * 0.5, 0.0, 1.0)); }
vec3 unpack(vec3 c) { return c * c * 2.0; }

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

const vec3 EYE = vec3(0.068, 0.018, 0.094);
const float BALL = 0.049;
const float NOSE = -0.040; // how high its middle is

// How far inside the opening between the lids a direction is.
float opening(vec3 q, float open) {
  // The outer corner is higher; the lids meet at both corners.
  // The inner one runs down, towards the nose.
  float x = q.x / BALL, y = q.y / BALL - x * 0.36 + 0.16 * smoothstep(-0.35, -1.0, x);
  float up = 0.80 * open - 0.05, low = 0.68 * min(1.0, open * 1.25) - 0.04;
  float w = 1.0 - x * x / (x < 0.0 ? 1.12 : 0.90);
  float top = up * w - y, bottom = y + low * w;
  return min(top, bottom);
}

const float EAR = 0.132;

// A place in an ear's own directions: across, up to the tip, and out of its opening.
vec3 inEar(vec3 h, float side, vec2 pose) {
  vec3 q = h;
  q.x *= side;
  q -= vec3(0.086, 0.092, -0.010);
  float c = cos(pose.x), s = sin(pose.x);
  q.xz = mat2(c, -s, s, c) * q.xz;
  c = cos(0.30 + pose.y * 0.8); s = sin(0.30 + pose.y * 0.8);
  q.xy = mat2(c, s, -s, c) * q.xy;
  c = cos(pose.y * 0.9); s = sin(pose.y * 0.9);
  q.yz = mat2(c, s, -s, c) * q.yz;
  return q;
}

// Wide where it begins, a little round at its sides and its tip, and hollow in front.
float ear(vec3 h, float side, vec2 pose) {
  vec3 q = inEar(h, side, pose);
  float t = clamp(q.y / EAR, 0.0, 1.0);
  float r = mix(0.080, 0.010, pow(t, 1.25));
  vec3 o = vec3(q.x, q.y - clamp(q.y, 0.0, EAR), q.z * 1.9 + 0.03 * (1.0 - t));
  float d = (length(o) - r) * 0.60;
  vec3 i = o - vec3(0.0, 0.0, 0.080);
  float inside = (length(vec3(i.x * 1.12, i.y, i.z)) - r * 0.98) * 0.60;
  return smax(d, -inside, 0.010);
}

// How far into the hollow of an ear a place is: 1 is its bare middle.
float hollowOfEar(vec3 h) {
  float side = h.x < 0.0 ? -1.0 : 1.0;
  vec3 q = inEar(h, side, side > 0.0 ? uEars.xz : uEars.yw);
  float t = q.y / EAR, half_ = mix(0.058, 0.004, clamp(t, 0.0, 1.0));
  return smoothstep(half_, half_ * 0.30, abs(q.x)) * smoothstep(0.16, 0.42, t) * smoothstep(0.98, 0.80, t) * smoothstep(-0.022, -0.004, q.z);
}

// x: the skin; y: the eyes; z: how long the fur is here
vec3 head(vec3 h) {
  vec3 m = vec3(abs(h.x), h.yz);
  // A round skull, widest at the cheekbones, that narrows down to the chin.
  float d = egg(h - vec3(0.0, 0.030, -0.016), vec3(0.146, 0.128, 0.148));
  d = smin(d, egg(m - vec3(0.084, -0.036, 0.044), vec3(0.078, 0.064, 0.080)), 0.05);
  d = smin(d, egg(m - vec3(0.052, -0.030, 0.102), vec3(0.050, 0.034, 0.042)), 0.030);
  d = smin(d, egg(h - vec3(0.0, -0.066, 0.076), vec3(0.086, 0.052, 0.080)), 0.040);
  // The brow, a dip between the eyes, and a short nose that stands out.
  d = smin(d, cone(h, vec4(0.0, 0.080, 0.092, 0.040), vec4(0.0, 0.020, 0.134, 0.016)), 0.045);
  d = smin(d, cone(h, vec4(0.0, 0.020, 0.134, 0.016), vec4(0.0, NOSE + 0.004, 0.187, 0.0175)), 0.020);
  // The two pads where the whiskers grow, and the chin below them.
  d = smin(d, egg(m - vec3(0.034, NOSE - 0.030, 0.156), vec3(0.045, 0.032, 0.045)), 0.013);
  d = smin(d, egg(h - vec3(0.0, NOSE - 0.064 - uFace.w * 0.035, 0.142 - uFace.w * 0.012), vec3(0.037, 0.024, 0.036)), 0.016);
  d = smin(d, ear(h, 1.0, uEars.xz), 0.022);
  d = smin(d, ear(h, -1.0, uEars.yw), 0.022);

  float side = h.x < 0.0 ? uFace.x : uFace.y;
  vec3 e = m - EYE;
  float ball = length(e) - BALL;
  // The socket, then the lids with their opening.
  d = smax(d, -(length(e) - BALL * 1.03), 0.007);
  float lid = max(length(e) - BALL * 1.07, opening(e, side) * BALL * 0.8);
  lid = max(lid, -(e.z + 0.012));
  d = smin(d, lid, 0.006);

  float front = smoothstep(0.02, 0.15, h.z);
  float fur = mix(0.014, 0.0042, front * smoothstep(0.10, 0.02, abs(h.y + 0.01)));
  fur = mix(fur, 0.0045, smoothstep(0.05, 0.20, h.y));
  fur = mix(fur, 0.024, smoothstep(0.08, 0.13, m.x) * smoothstep(0.02, -0.05, h.y) * (1.0 - front * 0.6));
  fur = mix(fur, 0.0016, smoothstep(BALL * 1.7, BALL * 1.15, length(e)));
  // The hair of an ear is short, down to where it joins the cheek.
  fur = mix(fur, 0.0060, smoothstep(0.03, 0.09, h.y) * smoothstep(0.09, 0.12, m.x));
  fur = mix(fur, 0.0012, smoothstep(0.020, 0.006, length((h - vec3(0.0, NOSE, 0.204)) * vec3(0.8, 1.0, 0.8))));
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
    vec3 paw = p - uB[i + 2].xyz;
    if (dot(paw, paw) < 0.009) {
      // Four toes, parted by three grooves at the front of the paw.
      vec2 go = normalize(uB[i + 2].xz - uA[i + 2].xz + vec2(1e-4)), w = vec2(dot(paw.xz, vec2(go.y, -go.x)), dot(paw.xz, go));
      leg += 0.0065 * pow(1.0 - abs(sin(w.x * 125.0)), 3.0) * smoothstep(0.012, 0.040, w.y) * smoothstep(0.055, 0.035, abs(w.x));
    }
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
  vec3 h = head(uHeadTurn * at) * uSkull;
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
  vec3 back = transpose(uHeadTurn) * normalize(h - vec3(0.0, NOSE + 0.012, 0.215));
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
  vec3 h = uHeadTurn * (p - uHead), nh = normalize(uHeadTurn * n), vh = normalize(uHeadTurn * rd);
  float side = h.x < 0.0 ? -1.0 : 1.0;
  vec3 g = normalize(uGaze + vec3(side * 0.10, 0.0, 0.0));
  vec3 right = normalize(cross(vec3(0.0, 1.0, 0.0), g)), up = cross(g, right);
  // The cornea bends the ray: the iris seems to lie deeper.
  vec3 in_ = normalize(nh + refract(vh, nh, 0.74) * -0.10);
  vec2 uv = vec2(dot(in_, right), dot(in_, up));
  float r = length(uv), a = atan(uv.y, uv.x);

  float rays = noise(vec3(a * 9.0, r * 5.0, side * 9.0)) * 0.6 + noise(vec3(a * 26.0, r * 9.0, 4.0 + side)) * 0.4;
  vec3 iris = mix(vec3(0.21, 0.235, 0.050), vec3(0.42, 0.235, 0.040), smoothstep(0.18, 0.66, r));
  iris *= uIris * (0.25 + 1.05 * rays) * (0.72 + 0.5 * smoothstep(0.62, 0.30, r));
  iris = mix(iris, vec3(0.020, 0.016, 0.008), smoothstep(0.62, 0.84, r));

  float wide = uFace.z, tall = mix(0.62, 0.60, wide);
  float half_ = mix(0.055, 0.56, wide) * sqrt(max(0.0, 1.0 - uv.y * uv.y / (tall * tall)));
  float pupil = smoothstep(0.035, -0.02, abs(uv.x) - half_) * step(abs(uv.y), tall);
  iris = mix(iris, vec3(0.002), pupil);

  // Lit from the window, with the glow that gathers on the far side.
  float lit = 0.42 + 0.75 * max(dot(n, SKY), 0.0) + 0.55 * smoothstep(0.1, 0.8, dot(uv, vec2(-0.5, -0.8)) + 0.3);
  float open = side < 0.0 ? uFace.x : uFace.y;
  vec3 e = vec3(abs(h.x), h.yz) - EYE;
  float lid = smoothstep(0.0, 0.50, opening(e, open));
  float brow = smoothstep(0.80, 0.0, e.y / BALL - e.x / BALL * 0.36);
  vec3 c = iris * lit * mix(0.06, 1.0, lid) * mix(0.22, 1.0, brow);

  // The window in it, with its bars, and a spark of the lamp.
  vec3 m = reflect(rd, n);
  vec2 w = vec2(dot(m, normalize(cross(vec3(0.0, 1.0, 0.0), SKY))), m.y - SKY.y);
  float pane = smoothstep(0.22, 0.12, abs(w.x)) * smoothstep(0.27, 0.17, abs(w.y));
  pane *= 0.35 + 0.65 * smoothstep(0.004, 0.040, abs(w.x)) * smoothstep(0.004, 0.040, abs(w.y));
  pane *= step(0.0, dot(m, SKY));
  c += SKY_LIGHT * pane * 0.80 * mix(0.2, 1.0, lid);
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

void room(vec3 ro, vec3 rd, out vec3 c, out vec3 sunny) {
  float wall = -1.75;
  float tf = rd.y < 0.0 ? -ro.y / rd.y : 1e5;
  float tw = rd.z < 0.0 ? (wall - ro.z) / rd.z : 1e5;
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
    vec4 hung = texture(uWall, vec2((p.x + 3.0) / 6.0, (2.9 - p.y) / 2.0));
    hung *= step(0.9, p.y) * step(p.y, 2.9) * step(abs(p.x), 3.0);
    paint = paint * (1.0 - hung.a) + pow(hung.rgb / max(hung.a, 1e-3), vec3(2.2)) * vec3(1.05, 0.92, 0.72) * hung.a;
    c = paint * (SKY_LIGHT * (0.55 + 0.75 * glow)) * corner;
    sunny = paint * vec3(1.5, 1.25, 1.05) * 0.30 * sunPatch(p) * corner;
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

    float dark = 1.0 - 0.35 * smoothstep(-1.2, -1.75, p.z);
    c = wood * SKY_LIGHT * 0.85;
    sunny = wood * SUN_LIGHT * 0.95 * sunPatch(p) * dark;
    vec3 m = reflect(rd, vec3(0.0, 1.0, 0.0));
    c += shine * SKY_LIGHT * pow(1.0 - max(-rd.y, 0.0), 3.0) * (0.5 + veins);
    c *= dark;
  }
}

// ---------------------------------------------------------------- the stool and the block

// Where a ray enters a box around 0, and through which side.
float box(vec3 ro, vec3 rd, vec3 half_, out vec3 n) {
  vec3 m = 1.0 / rd, a = m * ro, k = abs(m) * half_, t1 = -a - k, t2 = -a + k;
  float tn = max(max(t1.x, t1.y), t1.z), tf = min(min(t2.x, t2.y), t2.z);
  n = -sign(rd) * step(t1.yzx, t1.xyz) * step(t1.zxy, t1.xyz);
  return tn > tf || tf < 0.0 ? 1e5 : tn;
}

// A stuffed gopher that a cat has owned for years (after the Go gopher, designed by Renee French).
// Gives how far it is, and what it is made of there.
vec2 toy(vec3 q) {
  vec3 m = vec3(abs(q.x), q.yz);
  vec2 d = vec2(egg(q, vec3(0.085, 0.125, 0.075)), 1.0);
  d.x = smin(d.x, length(m - vec3(0.056, 0.112, 0.0)) - 0.019, 0.012);
  d.x += 0.0022 * (noise(q * 330.0) - 0.5) + 0.004 * (noise(q * 60.0) - 0.5);
  float x = egg(m - vec3(0.088, -0.012, 0.022), vec3(0.017, 0.031, 0.017));
  x = min(x, egg(m - vec3(0.040, -0.120, 0.036), vec3(0.025, 0.015, 0.034)));
  x = min(x, egg(q - vec3(0.0, 0.020, 0.078), vec3(0.024, 0.016, 0.019)));
  if (x < d.x) d = vec2(x, 2.0);
  // One eye is still the old one. The other is a button.
  x = q.x < 0.0 ? length(q - vec3(-0.036, 0.062, 0.052)) - 0.032 : egg(q - vec3(0.036, 0.060, 0.072), vec3(0.024, 0.024, 0.009));
  if (x < d.x) d = vec2(x, q.x < 0.0 ? 3.0 : 4.0);
  x = egg(q - vec3(0.0, 0.031, 0.093), vec3(0.011, 0.008, 0.008));
  if (x < d.x) d = vec2(x, 5.0);
  x = egg(m - vec3(0.005, 0.003, 0.086), vec3(0.006, 0.012, 0.005));
  if (x < d.x) d = vec2(x, 6.0);
  return d;
}

vec3 toyPaint(vec3 q, float what) {
  float dirt = smoothstep(0.42, 0.72, fbm(q * 45.0 + 3.0)) * 0.75 + 0.35 * smoothstep(-0.03, -0.12, q.y);
  vec3 mud = vec3(0.105, 0.075, 0.050), c;
  if (what < 1.5) {
    c = vec3(0.115, 0.335, 0.400);
    // The seam down the middle, mended with thread, and a patch.
    float seam = smoothstep(0.0022, 0.0008, abs(q.x + 0.004 * sin(q.y * 90.0))) * step(q.y, -0.004);
    float thread = step(abs(q.x), 0.011) * smoothstep(0.35, 0.2, abs(fract(q.y * 72.0) - 0.5)) * step(q.y, -0.01) * step(0.0, q.z);
    vec2 w = abs(q.xy - vec2(0.040, -0.055)) - 0.020;
    if (max(w.x, w.y) < 0.0 && q.z > 0.0) c = mix(vec3(0.36, 0.09, 0.07), vec3(0.42, 0.34, 0.22), step(0.5, fract((q.x + q.y) * 95.0)));
    c = mix(c, vec3(0.03), max(seam * 0.7, thread * 0.8));
  } else if (what < 2.5) c = vec3(0.42, 0.31, 0.19);
  else if (what < 3.5) {
    float pupil = length(q.xy - vec2(-0.031, 0.060));
    return mix(vec3(0.015), vec3(0.52, 0.50, 0.45) * (1.0 - 0.4 * dirt), smoothstep(0.0125, 0.0145, pupil));
  } else if (what < 4.5) {
    vec2 h = abs(q.xy - vec2(0.036, 0.060));
    float hole = smoothstep(0.0042, 0.0030, length(h - 0.0062)), rim = smoothstep(0.0025, 0.0, abs(length(h) - 0.018));
    return mix(vec3(0.33, 0.045, 0.035) * (1.0 - 0.5 * rim), vec3(0.01), hole);
  } else if (what < 5.5) return vec3(0.015);
  else return vec3(0.55, 0.52, 0.42);
  return mix(c, mud, clamp(dirt, 0.0, 0.8));
}

// A small crab. x: how far; y: 1 the shell, 2 an eye.
vec2 crab(vec3 q) {
  float side = q.x < 0.0 ? -1.0 : 1.0;
  vec3 m = vec3(abs(q.x), q.yz);
  float d = egg(q - vec3(0.0, 0.080, 0.0), vec3(0.105, 0.056, 0.074));
  d = smin(d, cone(m, vec4(0.026, 0.115, 0.040, 0.010), vec4(0.034, 0.152, 0.050, 0.008)), 0.012);
  float up = uCrabStep.y * 0.05 + 0.008 * sin(uCrabStep.x * 0.5 + side);
  d = smin(d, cone(m, vec4(0.085, 0.078, 0.045, 0.017), vec4(0.135, 0.095 + up * 0.6, 0.085, 0.015)), 0.014);
  // Claws: an egg with a bite taken out.
  vec3 c = m - vec3(0.150, 0.135 + up, 0.095);
  float claw = egg(c, vec3(0.036, 0.046, 0.024));
  claw = max(claw, -(max(abs(c.x + 0.004) - (c.y - 0.004) * 0.42, -c.y)));
  d = min(d, claw);
  for (int i = 0; i < 3; i++) {
    float z = 0.030 - float(i) * 0.036, lift = max(0.0, sin(uCrabStep.x + float(i) * 2.1 + side * 1.3)) * 0.022;
    vec4 knee = vec4(0.140, 0.082 + lift, z * 1.4, 0.0085);
    d = min(d, cone(m, vec4(0.080, 0.062, z, 0.012), knee));
    d = min(d, cone(m, knee, vec4(0.172, 0.005 + lift, z * 1.8, 0.0035)));
  }
  float eye = length(m - vec3(0.035, 0.162, 0.054)) - 0.0185;
  return eye < d ? vec2(eye, 2.0) : vec2(d, 1.0);
}

// A mug, half full, with its handle. Around 0, standing on y = 0.
vec2 mug(vec3 q) {
  float r = length(q.xz), wall = abs(r - 0.056) - 0.0045;
  float d = max(wall, abs(q.y - 0.066) - 0.064);
  d = min(d, max(r - 0.056, abs(q.y - 0.005) - 0.004));
  vec3 h = q - vec3(0.066, 0.066, 0.0);
  h.y *= 0.82;
  float ring = length(vec2(length(h.xy) - 0.034, h.z * 0.8)) - 0.0075;
  d = smin(d, max(ring, 0.052 - r), 0.008) - 0.0015;
  float coffee = max(r - 0.054, abs(q.y - 0.088) - 0.002);
  return coffee < d ? vec2(coffee, 2.0) : vec2(d, 1.0);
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
    float ink = texture(uWord, face * vec2(0.25, -0.5) + vec2(0.25, 0.5)).r;
    float rim = smoothstep(0.90, 0.84, max(abs(face.x), abs(face.y)));
    vec3 wood = vec3(0.62, 0.44, 0.24) * (0.8 + 0.35 * fbm(q * 9.0 + 20.0));
    paint = mix(vec3(0.42, 0.06, 0.045), wood, rim);
    paint = mix(paint, vec3(0.05, 0.045, 0.06), ink * rim);
  }
  float felt = 0.0;
  if (uToy.w > 0.0) {
    vec3 q = uToyTurn * (ro - uToy.xyz), qd = uToyTurn * rd;
    float b = dot(q, qd), e = b * b - dot(q, q) + 0.031;
    if (e > 0.0) {
      float s = -b - sqrt(e), far = min(-b + sqrt(e), t);
      vec2 at;
      for (int i = 0; i < 40 && s < far; i++) {
        at = toy(q + qd * s);
        if (at.x < 0.0008) break;
        s += at.x * 0.85;
      }
      if (s < far && at.x < 0.003) {
        t = s;
        q += qd * s;
        const vec2 k = vec2(1.0, -1.0) * 0.0012;
        vec3 m = normalize(k.xyy * toy(q + k.xyy).x + k.yyx * toy(q + k.yyx).x + k.yxy * toy(q + k.yxy).x + k.xxx * toy(q + k.xxx).x);
        best = transpose(uToyTurn) * m;
        paint = toyPaint(q, at.y);
        felt = at.y < 2.5 ? pow(1.0 - max(dot(-qd, m), 0.0), 3.0) * 0.35 : 0.0;
      }
    }
  }
  float shine = 0.0;
  if (uMug.w > 0.0) {
    vec3 q = uMugTurn * (ro - uMug.xyz), qd = uMugTurn * rd, o = q - vec3(0.02, 0.066, 0.0);
    float b = dot(o, qd), e = b * b - dot(o, o) + 0.0125;
    if (e > 0.0) {
      float s = -b - sqrt(e), far = min(-b + sqrt(e), t);
      vec2 at = vec2(1.0);
      for (int i = 0; i < 44 && s < far; i++) {
        at = mug(q + qd * s);
        if (at.x < 0.0006) break;
        s += at.x * 0.9;
      }
      if (s < far && at.x < 0.002) {
        t = s;
        q += qd * s;
        const vec2 k = vec2(1.0, -1.0) * 0.0009;
        vec3 m = normalize(k.xyy * mug(q + k.xyy).x + k.yyx * mug(q + k.yyx).x + k.yxy * mug(q + k.yxy).x + k.xxx * mug(q + k.xxx).x);
        best = transpose(uMugTurn) * m;
        if (at.y > 1.5) paint = vec3(0.030, 0.012, 0.005);
        else {
          paint = vec3(0.60, 0.57, 0.50);
          // Printed around the front, and a brown drip that nobody wiped.
          float turn = atan(q.x, q.z), print = 0.0;
          if (length(q.xz) > 0.056 && abs(turn) < 1.0) print = texture(uWord, vec2(0.75 + turn * 0.25, 1.0 - q.y / 0.132)).r;
          paint = mix(paint, vec3(0.045, 0.035, 0.030), print);
          float drip = smoothstep(0.006, 0.003, abs(turn - 1.12) * 0.056) * smoothstep(0.045, 0.05, q.y);
          paint = mix(paint, vec3(0.12, 0.055, 0.02), 0.8 * drip + 0.6 * smoothstep(0.012, 0.0, q.y));
        }
        vec3 back = reflect(rd, best);
        shine = 0.55 * smoothstep(0.93, 0.97, dot(back, SKY)) + 0.10 * pow(1.0 - max(dot(-rd, best), 0.0), 3.0);
      }
    }
  }
  if (uCrab.w > 0.0) {
    vec3 q = ro - uCrab.xyz, o = q - vec3(0.0, 0.09, 0.0);
    float b = dot(o, rd), e = b * b - dot(o, o) + 0.052;
    if (e > 0.0) {
      float s = -b - sqrt(e), far = min(-b + sqrt(e), t);
      vec2 at = vec2(1.0);
      for (int i = 0; i < 56 && s < far; i++) {
        at = crab(q + rd * s);
        if (at.x < 0.0006) break;
        s += at.x * 0.8;
      }
      if (s < far && at.x < 0.002) {
        t = s;
        q += rd * s;
        const vec2 k = vec2(1.0, -1.0) * 0.0009;
        best = normalize(k.xyy * crab(q + k.xyy).x + k.yyx * crab(q + k.yyx).x + k.yxy * crab(q + k.yxy).x + k.xxx * crab(q + k.xxx).x);
        vec3 back = reflect(rd, best);
        shine = 0.35 * pow(max(dot(back, SKY), 0.0), 24.0) + 0.06 * pow(1.0 - max(dot(-rd, best), 0.0), 3.0);
        if (at.y > 1.5) {
          vec3 g = q - vec3(sign(q.x) * 0.035, 0.162, 0.054);
          paint = mix(vec3(0.010), vec3(0.85), smoothstep(0.0062, 0.0050, length(g.xy - vec2(-0.004, 0.006))) * step(0.0, g.z));
          shine += 0.5 * smoothstep(0.96, 0.98, dot(back, SKY));
        } else {
          paint = mix(vec3(0.62, 0.115, 0.022), vec3(0.72, 0.30, 0.12), smoothstep(0.066, 0.035, q.y) * step(abs(q.x), 0.10));
          paint *= 0.80 + 0.35 * noise(q * 170.0);
          // A polite smile.
          float smile = abs(length(q.xy - vec2(0.0, 0.098)) - 0.026) - 0.0016;
          if (q.z > 0.03 && q.y < 0.084 && abs(q.x) < 0.03) paint = mix(paint, vec3(0.05, 0.01, 0.01), smoothstep(0.0012, -0.0004, smile));
        }
      }
    }
  }
  if (t > 1e4) return t;
  p = ro + rd * t;
  float sun = max(dot(best, SUN), 0.0) * sunPatch(p);
  c = paint * (SKY_LIGHT * (0.42 + 0.75 * max(dot(best, SKY), 0.0) + felt) + SUN_LIGHT * 0.8 * sun) + SKY_LIGHT * shine;
  return t;
}

// ---------------------------------------------------------------- hair

vec3 hair(vec3 coat, vec3 way, vec3 n, vec3 rd, vec3 l, vec3 light, float gloss) {
  float tl = dot(way, l), tv = dot(way, -rd);
  float sl = sqrt(max(0.0, 1.0 - tl * tl)), sv = sqrt(max(0.0, 1.0 - tv * tv));
  float along = sl * sv - tl * tv;
  float facing = smoothstep(-0.35, 0.65, dot(n, l));
  float through = pow(clamp(dot(rd, l), 0.0, 1.0), 5.0) * smoothstep(0.75, 0.05, abs(dot(n, rd)));
  vec3 c = coat * sl * facing;
  c += vec3(0.040, 0.039, 0.040) * pow(max(along, 0.0), 26.0) * gloss * facing;
  c += coat * pow(max(along, 0.0), 7.0) * gloss * facing;
  c += vec3(0.190, 0.135, 0.090) * through * gloss;
  return c * light;
}

vec3 ray(vec2 uv) {
  vec3 f = normalize(uAt - uEye), r = normalize(cross(f, vec3(0.0, 1.0, 0.0))), u = cross(r, f);
  return normalize(f * uZoom + r * uv.x + u * uv.y);
}
`;

/** The room by itself: drawn once, and again only when the camera moves or something is hung on the wall. */
export const ROOM = COMMON + `
layout(location = 0) out vec4 calm;
layout(location = 1) out vec4 bright;
void main() {
  vec3 c = vec3(0.0), sunny = vec3(0.0);
  room(uEye, ray((gl_FragCoord.xy * 2.0 - uSize) / uSize.y), c, sunny);
  calm = vec4(pack(c), 1.0);
  bright = vec4(pack(sunny), 1.0);
}`;

/** How much light reaches the floor, past the cat, the stool and the block. Soft, so a small picture is enough. */
export const FLOOR = COMMON + `
out vec4 color;
void main() {
  vec3 ro = uEye, rd = ray((gl_FragCoord.xy * 2.0 - uSize) / uSize.y);
  float t = rd.y < 0.0 ? -ro.y / rd.y : 1e5, sun = 1.0, under = 1.0;
  vec3 p = ro + rd * t;
  if (t < 1e4 && p.z > -1.75) {
    vec3 away = abs(p - uBound.xyz) - uBound.w;
    if (max(away.x, away.z) < 0.9) {
      float d = cat(p + vec3(0.0, 0.01, 0.0)).x;
      under = 0.16 + 0.84 * smoothstep(-0.02, 0.30, d);
      under *= 0.45 + 0.55 * smoothstep(0.0, 0.28, cat(p + vec3(0.0, 0.16, 0.0)).x);
      if (sunPatch(p) > 0.01) sun = shade(p + vec3(0.0, 0.004, 0.0), SUN);
    }
    vec2 s = (p.xz - uStool.xy) / vec2(0.24, 0.21);
    under *= 1.0 - 0.55 * exp(-dot(s, s) * 1.3);
    if (uToy.w > 0.0) {
      s = (p.xz - uToy.xz) / 0.13;
      under *= 1.0 - 0.75 * exp(-dot(s, s)) * smoothstep(0.34, 0.10, uToy.y);
      s = (p.xz - uToy.xz + SUN.xz * uToy.y * 1.3) / vec2(0.15, 0.12);
      sun *= 1.0 - 0.8 * exp(-dot(s, s) * 1.4);
    }
    if (uCrab.w > 0.0) {
      s = (p.xz - uCrab.xz) / vec2(0.15, 0.09);
      under *= 1.0 - 0.7 * exp(-dot(s, s));
      s = (p.xz - uCrab.xz + SUN.xz * 0.06) / vec2(0.15, 0.09);
      sun *= 1.0 - 0.75 * exp(-dot(s, s) * 1.3);
    }
    if (uMug.w > 0.0) {
      s = (p.xz - uMug.xz) / 0.075;
      under *= 1.0 - 0.8 * exp(-dot(s, s) * 0.8);
      s = (p.xz - uMug.xz + SUN.xz * 0.07) / vec2(0.10, 0.075);
      sun *= 1.0 - 0.8 * exp(-dot(s, s) * 1.4);
    }
    if (uGuest.w > 0.0) {
      s = (p.xz - uGuest.xy) / uGuest.z;
      under *= 1.0 - 0.8 * uGuest.w * exp(-dot(s, s) * 1.5);
      s = (p.xz - uGuest.xy + SUN.xz * uGuest.z * 0.9) / (uGuest.z * vec2(1.35, 1.1));
      sun *= 1.0 - 0.9 * uGuest.w * smoothstep(1.15, 0.5, length(s));
    }
    s = (p.xz - uBlock.xz) / (uBlock.w * 1.7);
    under *= 1.0 - 0.75 * exp(-dot(s, s)) * smoothstep(0.30, 0.0, uBlock.y - uBlock.w);
  }
  color = vec4(under, sun, 0.0, 1.0);
}`;

/** The stool and what lies around: kept as well, and drawn again when one of them moves. */
export const THINGS = COMMON + `
uniform int uFine;              // samples across a pixel
layout(location = 0) out vec4 color;
layout(location = 1) out vec4 far;
void main() {
  vec4 sum = vec4(0.0);
  float first = 16.0;
  for (int i = 0; i < uFine * uFine; i++) {
    vec2 off = (vec2(i % uFine, i / uFine) + 0.5) / float(uFine) - 0.5;
    vec3 c = vec3(0.0);
    float t = things(uEye, ray(((gl_FragCoord.xy + off) * 2.0 - uSize) / uSize.y), c);
    if (t < 15.9) { sum += vec4(c, 1.0); first = min(first, t); }
  }
  color = vec4(pack(sum.rgb / float(uFine * uFine)), sum.a / float(uFine * uFine));
  float deep = first / 16.0 * 255.0;
  far = vec4(floor(deep) / 255.0, fract(deep), 0.0, 1.0);
}`;

/** Everything together, at the screen's own sharpness. */
export const WHOLE = COMMON + `
uniform sampler2D uCalm, uBright, uFloor, uCat, uOther, uThings;
uniform float uFirst;           // 1: the other cat is nearer than Binx
uniform float uCrash;           // 0: the other cat is whole; 1: nothing is left of him
float chance(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
out vec4 color;
void main() {
  vec2 at = gl_FragCoord.xy / uSize, uv = at * 2.0 - 1.0;
  uv.x *= uSize.x / uSize.y;
  vec2 lit = texture(uFloor, at).rg;
  vec3 seen = unpack(texture(uCalm, at).rgb) * lit.r + unpack(texture(uBright, at).rgb) * lit.g;
  vec4 thing = texture(uThings, at);
  seen = seen * (1.0 - thing.a) + unpack(thing.rgb);
  if (uMug.w > 0.0) {
    // Steam.
    vec3 rd = ray(uv), top = uMug.xyz + vec3(0.0, 0.13, 0.0);
    vec3 p = uEye + rd * (dot(top - uEye, rd));
    float up = (p.y - top.y) / 0.26, sway = 0.030 * (noise(vec3(up * 9.0 - uTime * 2.6, 3.0, uTime)) - 0.5) * (0.4 + up * 2.0);
    float wisp = noise(vec3((p.x - top.x) * 90.0, up * 11.0 - uTime * 4.0, uTime * 0.7));
    seen += vec3(0.20, 0.21, 0.24) * smoothstep(0.034 + up * 0.03, 0.0, abs(p.x - top.x - sway)) * smoothstep(0.0, 0.15, up) * smoothstep(1.0, 0.25, up) * wisp * wisp * step(dot(top - uEye, rd), 1e3);
  }
  vec4 one;
  if (uCrash > 0.0) {
    // A cat that crashes: rows slip, colours part, and he falls to pieces.
    float beat = floor(uTime * 14.0), row = floor(at.y * 46.0);
    float slip = (chance(vec2(row, beat)) - 0.5) * step(0.55, chance(vec2(beat, row + 3.0))) * (0.02 + 0.10 * uCrash);
    vec2 cell = floor(vec2(at.x * uSize.x / uSize.y, at.y) * 58.0);
    float own = chance(cell), late = clamp((uCrash - 0.25) / 0.75, 0.0, 1.0);
    vec2 from = at + vec2(slip, late * late * (0.05 + 0.25 * own));
    float part = 0.004 + 0.010 * uCrash;
    vec4 a = texture(uOther, from - vec2(part, 0.0)), b = texture(uOther, from), c = texture(uOther, from + vec2(part, 0.0));
    one = vec4(a.r, b.g, c.b, max(b.a, max(a.a, c.a) * 0.6));
    float there = step(late * 1.05, own);
    one.rgb = mix(one.rgb, vec3(0.75, 0.16, 0.12) * one.a, 0.55 * step(own, late * 1.05 + 0.10) * step(0.001, late));
    one.rgb *= 0.86 + 0.28 * step(0.5, fract(gl_FragCoord.y / 6.0));
    one *= there;
  } else one = texture(uOther, at);
  vec4 two = texture(uCat, at);
  if (uFirst > 0.5) { vec4 swap = one; one = two; two = swap; }
  seen = seen * (1.0 - one.a) + unpack(one.rgb);
  seen = seen * (1.0 - two.a) + unpack(two.rgb);

  seen *= 1.0 - 0.30 * dot(uv * vec2(0.55, 0.8), uv * vec2(0.55, 0.8));
  seen = seen * 1.5;
  seen = (seen * (2.51 * seen + 0.03)) / (seen * (2.43 * seen + 0.59) + 0.14);
  seen = pow(clamp(seen, 0.0, 1.0), vec3(1.0 / 2.2));
  float grain = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233)) + uTime) * 43758.5453);
  color = vec4(seen + (grain - 0.5) * 0.014, 1.0);
}`;

/** The cat alone, with how solid he is at each place. */
export const CAT = COMMON + `
uniform sampler2D uDeep;
out vec4 color;
void main() {
  vec3 ro = uEye, rd = ray((gl_FragCoord.xy * 2.0 - uSize) / uSize.y);

  vec3 to = ro - uBound.xyz;
  float b = dot(to, rd), q = b * b - dot(to, to) + uBound.w * uBound.w;
  vec3 seen = vec3(0.0);
  vec2 deep = texelFetch(uDeep, ivec2(gl_FragCoord.xy / uSize * vec2(textureSize(uDeep, 0))), 0).rg;
  float left = 1.0, before = (deep.r * 255.0 + deep.g) / 255.0 * 16.0 / uSmall.w;
  if (before > 15.8 / uSmall.w) before = 1e5;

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
      // On his head, and not on a paw that's in front of it.
      float here = length(h) < 0.30 ? 1.0 - smoothstep(0.004, 0.011, head(h).x - d.z) : 0.0;
      float clump = noise(fq * 34.0) - 0.5;
      vec3 bent = normalize(way + (n * 0.35 + vec3(clump, noise(fq * 41.0 + 9.0) - 0.5, clump * 0.5)) * 0.55);

      vec3 coat = uCoat;
      if (uTabby > 0.0) {
        // Stripes across the back and the legs, an M on the brow, a white bib and socks.
        bool face = length(h) < 0.24 && head(h).x < 0.03;
        vec3 o = face ? h : fq;
        float wave = face ? h.x * 74.0 + 1.6 * sin(h.y * 30.0) : o.z * 27.0 + o.y * 9.0 + 2.2 * noise(o * 40.0);
        float band = smoothstep(0.15, 0.75, sin(wave) + 0.5 * (noise(o * 90.0) - 0.5));
        if (face) band *= smoothstep(0.05, 0.10, h.y);
        coat *= mix(1.0, 0.42, band * uTabby);
        float white = face ? smoothstep(0.02, -0.03, h.y + abs(h.x) * 0.55 + 0.002) * smoothstep(0.06, 0.12, h.z)
          : max(smoothstep(0.085, 0.06, p.y), smoothstep(0.075, 0.045, abs(fq.x) + 0.05 * (noise(fq * 60.0) - 0.5) + 0.16 * abs(p.y - 0.62)) * smoothstep(-0.02, 0.06, fq.z) * smoothstep(0.30, 0.44, p.y));
        coat = mix(coat, vec3(0.44, 0.42, 0.39), white * uTabby);
      }

      // The nose is leather, and the inside of an ear is thin.
      vec2 np = vec2(abs(h.x), h.y - NOSE);
      float nose = smoothstep(0.0018, -0.0018, max(np.x * 0.78 - np.y * 0.62 - 0.0118, np.y - 0.0100 + np.x * np.x * 14.0)) * smoothstep(0.155, 0.170, h.z) * here;
      // Two nostrils, like commas on their side.
      float nostril = smoothstep(0.0032, 0.0012, length((np - vec2(0.0088 + 0.12 * np.y, -0.0022)) * vec2(0.62, 1.25))) * nose;
      // The line below it, and the mouth: two curves under the pads.
      float cleft = smoothstep(0.0024, 0.0006, np.x) * step(np.y, -0.008) * step(-0.042, np.y) * step(0.14, h.z);
      float lip = NOSE - 0.042 - 0.013 * sin(min(np.x / 0.036, 1.0) * 3.14159 * 0.62) + 0.30 * max(np.x - 0.030, 0.0);
      cleft = max(cleft, smoothstep(0.0030, 0.0006, abs(h.y - lip)) * smoothstep(0.052, 0.040, np.x) * step(0.10, h.z)) * here;
      float bare = hollowOfEar(h) * here;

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
        float reach = depth * (0.92 + clump * (length(h) < 0.26 ? 0.22 : 0.5));
        float dense = smoothstep(reach - 0.10, reach + 0.16, strand);
        if (depth < 0.10) dense = 1.0;
        float a = dense * mix(0.95, 0.42, depth);
        float gloss = (0.35 + 1.1 * strand) * mix(0.35, 1.15, depth);

        vec3 skin = vec3(0.0);
        skin += hair(coat, bent, n, rd, SUN, SUN_HAIR * sun, gloss);
        skin += hair(coat, bent, n, rd, SKY, SKY_LIGHT * 1.15 * hollow, gloss);
        skin += hair(coat, bent, n, rd, normalize(vec3(-0.7, 0.35, 0.65)), vec3(0.24, 0.20, 0.22) * hollow, gloss);
        skin += coat * vec3(0.40, 0.46, 0.66) * hollow * (0.4 + depth);
        if (nose > 0.0) {
          float wet = pow(max(dot(reflect(rd, n), SKY), 0.0), 22.0);
          vec3 leather = vec3(0.046, 0.034, 0.034) * (0.6 + 0.7 * noise(h * 420.0)) * (0.5 + 0.9 * hollow) + SKY_LIGHT * wet * 0.13;
          skin = mix(skin, leather * (1.0 - 0.92 * nostril), nose);
          a = mix(a, 1.0, nose);
        }
        if (bare > 0.0) {
          // Thin skin that the light comes through, with some long hairs before it.
          vec3 inner = vec3(0.062, 0.040, 0.041) * (0.30 + 0.9 * hollow) * (0.75 + 0.5 * noise(h * 90.0));
          float side = sign(h.x), across = abs(h.x) + h.y * 0.42 + 0.010 * (noise(vec3(h.y * 45.0, h.x * 30.0, side)) - 0.5);
          float tuft = smoothstep(0.42, 0.62, noise(vec3(across * 620.0, h.y * 38.0, side)) * 0.65 + 0.35 * noise(vec3(across * 260.0, h.y * 20.0, 5.0)));
          skin = mix(skin, inner, bare * (1.0 - 0.80 * tuft));
        }
        // The rim of the eyes: dark skin without hair, a little wet.
        vec3 lids = vec3(abs(h.x), h.yz) - EYE;
        float rim = here * smoothstep(BALL * 1.25, BALL * 1.12, length(lids)) * smoothstep(-0.20, -0.07, opening(lids, h.x < 0.0 ? uFace.x : uFace.y));
        skin = mix(skin, vec3(0.0045, 0.0038, 0.0038) + SKY_LIGHT * 0.045 * pow(max(dot(reflect(rd, n), SKY), 0.0), 9.0), rim);
        // Light that comes back from the floor: it shows his mouth and his chin.
        skin += coat * vec3(1.5, 1.15, 0.85) * smoothstep(0.32, 0.20, length(h)) * (1.0 - rim) * max(0.0, 0.35 - n.y) * (0.5 + depth);
        skin *= 1.0 - 0.9 * cleft;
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
          seen += left * coat * (0.9 * hollow + 1.2 * max(0.0, 0.35 - n.y));
          left = 0.0;
        }
        at += max(d.x - d.z * 0.5, 0.003);
      }
    }
  }
  color = vec4(pack(seen), 1.0 - left);
}`;
