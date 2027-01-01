// The cat's bones: where they are in each pose, and what moves them.

export type V3 = [number, number, number];

export type Joints = {
  pelvis: V3; belly: V3; chest: V3; neck: V3; head: V3;
  // [shoulder, elbow, wrist, paw], the same at the back: [hip, knee, heel, toe]
  frontL: V3[]; frontR: V3[]; backL: V3[]; backR: V3[];
  tail: V3[];
  size: [number, number, number, number]; // pelvis, belly, chest, neck
  pitch: number; roll: number; // of the head
};

const mirror = (leg: V3[]): V3[] => leg.map(([x, y, z]) => [-x, y, z]);

const sitFront: V3[] = [[0.1, 0.52, 0.1], [0.098, 0.31, 0.13], [0.082, 0.1, 0.17], [0.082, 0.045, 0.245]];
const sitBack: V3[] = [[0.15, 0.25, -0.2], [0.235, 0.17, 0.06], [0.2, 0.055, -0.08], [0.195, 0.042, 0.2]];
const loafFront: V3[] = [[0.12, 0.22, 0.2], [0.14, 0.11, 0.1], [0.1, 0.055, 0.26], [0.055, 0.045, 0.36]];
const loafBack: V3[] = [[0.16, 0.2, -0.28], [0.225, 0.13, -0.06], [0.2, 0.055, -0.24], [0.2, 0.045, 0.02]];
const standFront: V3[] = [[0.09, 0.5, 0.27], [0.09, 0.32, 0.22], [0.08, 0.12, 0.27], [0.08, 0.045, 0.33]];
const standBack: V3[] = [[0.1, 0.5, -0.34], [0.12, 0.34, -0.22], [0.1, 0.16, -0.43], [0.095, 0.045, -0.33]];

const sit: Joints = {
  pelvis: [0, 0.24, -0.24], belly: [0, 0.42, -0.12], chest: [0, 0.6, 0.0], neck: [0, 0.77, 0.055], head: [0, 0.94, 0.13],
  frontL: mirror(sitFront), frontR: sitFront, backL: mirror(sitBack), backR: sitBack,
  tail: [[0, 0.11, -0.44], [0.2, 0.055, -0.5], [0.41, 0.045, -0.33], [0.47, 0.045, -0.05], [0.39, 0.045, 0.18], [0.27, 0.05, 0.31]],
  size: [0.222, 0.205, 0.158, 0.108], pitch: 0.02, roll: 0,
};

const loaf: Joints = {
  pelvis: [0, 0.21, -0.3], belly: [0, 0.245, -0.08], chest: [0, 0.255, 0.13], neck: [0, 0.37, 0.24], head: [0, 0.49, 0.33],
  frontL: mirror(loafFront), frontR: loafFront, backL: mirror(loafBack), backR: loafBack,
  tail: [[0, 0.1, -0.5], [0.2, 0.055, -0.5], [0.36, 0.045, -0.32], [0.39, 0.045, -0.06], [0.37, 0.045, 0.16], [0.3, 0.05, 0.32]],
  size: [0.215, 0.235, 0.205, 0.13], pitch: 0.04, roll: 0,
};

export const POSES: Record<string, Joints> = {
  sit,
  loaf,
  sleep: {
    ...loaf,
    neck: [0.04, 0.24, 0.27], head: [0.1, 0.175, 0.38], chest: [0, 0.22, 0.13], belly: [0, 0.225, -0.08],
    tail: [[0, 0.1, -0.5], [0.24, 0.06, -0.48], [0.44, 0.05, -0.24], [0.45, 0.05, 0.08], [0.36, 0.05, 0.34], [0.2, 0.055, 0.5]],
    pitch: 0.34, roll: 0.42,
  },
  stand: {
    pelvis: [0, 0.54, -0.36], belly: [0, 0.53, -0.05], chest: [0, 0.545, 0.22], neck: [0, 0.68, 0.38], head: [0, 0.8, 0.48],
    frontL: mirror(standFront), frontR: standFront, backL: mirror(standBack), backR: standBack,
    tail: [[0, 0.56, -0.52], [0, 0.66, -0.62], [0, 0.8, -0.68], [0, 0.94, -0.67], [0, 1.06, -0.62], [0, 1.15, -0.54]],
    size: [0.155, 0.165, 0.165, 0.11], pitch: 0.05, roll: 0,
  },
  stretch: {
    pelvis: [0, 0.55, -0.4], belly: [0, 0.42, -0.1], chest: [0, 0.23, 0.2], neck: [0, 0.3, 0.38], head: [0, 0.4, 0.48],
    frontL: mirror([[0.1, 0.2, 0.28], [0.12, 0.09, 0.4], [0.1, 0.05, 0.6], [0.1, 0.045, 0.74]]),
    frontR: [[0.1, 0.2, 0.28], [0.12, 0.09, 0.4], [0.1, 0.05, 0.6], [0.1, 0.045, 0.74]],
    backL: mirror(standBack), backR: standBack,
    tail: [[0, 0.58, -0.56], [0, 0.72, -0.62], [0.02, 0.88, -0.6], [0.05, 1.0, -0.5], [0.06, 1.05, -0.38], [0.05, 1.03, -0.28]],
    size: [0.16, 0.165, 0.165, 0.11], pitch: -0.25, roll: 0,
  },
  groom: {
    ...sit,
    frontR: [[0.1, 0.52, 0.1], [0.17, 0.4, 0.22], [0.1, 0.62, 0.32], [0.045, 0.76, 0.34]],
    head: [0.03, 0.89, 0.19], neck: [0.01, 0.76, 0.08], pitch: 0.42, roll: -0.18,
  },
  bat: {
    ...sit,
    frontR: [[0.1, 0.5, 0.12], [0.17, 0.33, 0.26], [0.2, 0.17, 0.42], [0.22, 0.09, 0.52]],
    chest: [0.02, 0.58, 0.05], neck: [0.03, 0.74, 0.12], head: [0.05, 0.87, 0.23], pitch: 0.14,
  },
  // Both paws up, as if he weighed two things (six, and seven).
  weigh: {
    ...sit,
    frontL: mirror([[0.1, 0.54, 0.12], [0.2, 0.4, 0.22], [0.27, 0.46, 0.4], [0.3, 0.5, 0.5]]),
    frontR: [[0.1, 0.54, 0.12], [0.2, 0.4, 0.22], [0.27, 0.46, 0.4], [0.3, 0.5, 0.5]],
    head: [0, 0.95, 0.1], pitch: -0.03,
  },
  reach: {
    ...sit,
    frontR: [[0.1, 0.54, 0.12], [0.2, 0.46, 0.3], [0.3, 0.44, 0.48], [0.36, 0.42, 0.56]],
    pelvis: [0, 0.24, -0.22], chest: [0.02, 0.6, 0.04], head: [0.04, 0.92, 0.2], neck: [0.02, 0.77, 0.09],
  },
};

const RADII = {
  front: [0.088, 0.057, 0.039, 0.047],
  back: [0.147, 0.086, 0.040, 0.046],
  tail: [0.046, 0.038, 0.034, 0.031, 0.026, 0.015],
};

export const clone = (j: Joints): Joints => structuredClone(j);

/** Moves `now` a part `k` of the way to `to`. */
export function ease(now: Joints, to: Joints, k: number) {
  const v = (a: V3, b: V3) => { for (let i = 0; i < 3; i++) a[i] += (b[i] - a[i]) * k; };
  v(now.pelvis, to.pelvis); v(now.belly, to.belly); v(now.chest, to.chest); v(now.neck, to.neck); v(now.head, to.head);
  for (const leg of ["frontL", "frontR", "backL", "backR", "tail"] as const) now[leg].forEach((p, i) => v(p, to[leg][i]));
  now.size.forEach((s, i) => { now.size[i] = s + (to.size[i] - s) * k; });
  now.pitch += (to.pitch - now.pitch) * k;
  now.roll += (to.roll - now.roll) * k;
}

export type Root = { x: number; z: number; turn: number };

export function place(p: V3, root: Root): V3 {
  const c = Math.cos(root.turn), s = Math.sin(root.turn);
  return [root.x + p[0] * c + p[2] * s, p[1], root.z - p[0] * s + p[2] * c];
}

/** The 20 cones of the shader: spine, four legs of three, tail. */
export function cones(j: Joints, root: Root, a: Float32Array, b: Float32Array, breath: number) {
  let n = 0;
  const put = (p: V3, rp: number, q: V3, rq: number) => {
    a.set([...place(p, root), rp], n * 4);
    b.set([...place(q, root), rq], n * 4);
    n++;
  };
  const [pelvis, belly, chest, neck] = j.size;
  put(j.neck, neck, j.chest, chest + breath * 0.5);
  put(j.chest, chest + breath * 0.5, j.belly, belly + breath);
  put(j.belly, belly + breath, j.pelvis, pelvis);
  for (const [leg, r] of [[j.frontL, RADII.front], [j.frontR, RADII.front], [j.backL, RADII.back], [j.backR, RADII.back]] as const)
    for (let i = 0; i < 3; i++) put(leg[i], r[i], leg[i + 1], r[i + 1]);
  for (let i = 0; i < 5; i++) put(j.tail[i], RADII.tail[i], j.tail[i + 1], RADII.tail[i + 1]);
}

/** Legs under way: `step` goes on with the distance walked. */
export function walk(j: Joints, step: number, k: number) {
  const legs = [[j.frontL, 0], [j.backR, 0.15], [j.frontR, 0.5], [j.backL, 0.65]] as const;
  for (const [leg, off] of legs) {
    const a = (step + off) * Math.PI * 2, swing = Math.sin(a) * 0.14 * k, lift = Math.max(0, Math.cos(a)) * 0.07 * k;
    leg[3][2] += swing; leg[3][1] += lift;
    leg[2][2] += swing * 0.7; leg[2][1] += lift * 0.9;
    leg[1][2] += swing * 0.25; leg[1][1] += lift * 0.4;
  }
  const bob = Math.sin(step * Math.PI * 4) * 0.008 * k;
  for (const p of [j.pelvis, j.belly, j.chest, j.neck, j.head]) p[1] += bob;
}

/** How far he turns in one round of his four paws. */
export const ROUND = 0.9;

/**
 * Turning on the spot, a paw at a time: the ones on the floor stay where they
 * are while he turns over them, and the ones in the air go ahead. `way` is 1
 * or -1, and less while he begins and ends.
 */
export function pivot(j: Joints, step: number, way: number) {
  const legs = [[j.frontL, 0], [j.backR, 0.12], [j.frontR, 0.5], [j.backL, 0.62]] as const;
  for (const [leg, off] of legs) {
    const u = (((step + off) % 1) + 1) % 1, air = 0.4; // of each round, in the air
    const ahead = (u < air ? (u / air) * 2 - 1 : 1 - ((u - air) / (1 - air)) * 2) * ((1 - air) / 2) * ROUND * way;
    const lift = u < air ? Math.sin((u / air) * Math.PI) * 0.075 * Math.abs(way) : 0;
    [0, 0.45, 0.92, 1].forEach((much, i) => {
      const c = Math.cos(ahead * much), s = Math.sin(ahead * much), [x, , z] = leg[i];
      leg[i][0] = x * c + z * s; leg[i][2] = z * c - x * s; leg[i][1] += lift * much;
    });
  }
  // His back bends: the head and the chest go first, the tail comes last.
  j.chest[0] += 0.030 * way; j.neck[0] += 0.075 * way; j.head[0] += 0.115 * way; j.pelvis[0] -= 0.012 * way;
  j.tail.forEach((p, i) => { p[0] -= 0.020 * i * way; });
}

/** The cones of the legs and the tail, among all of them: what can come between you and his face. */
export const LIMBS = [3, 20] as const;

/**
 * Whether a limb stands between the eye and a place. A paw he licks is in
 * front of his whiskers, and hides them.
 */
export function hidden(p: V3, eye: V3, a: ArrayLike<number>, b: ArrayLike<number>): boolean {
  const d: V3 = [p[0] - eye[0], p[1] - eye[1], p[2] - eye[2]], dd = d[0] * d[0] + d[1] * d[1] + d[2] * d[2];
  for (let i = LIMBS[0] * 4; i < LIMBS[1] * 4; i += 4) {
    // The nearest places of two lines: eye to p, and one end of the cone to the other.
    const ex = b[i] - a[i], ey = b[i + 1] - a[i + 1], ez = b[i + 2] - a[i + 2];
    const rx = eye[0] - a[i], ry = eye[1] - a[i + 1], rz = eye[2] - a[i + 2];
    const ee = ex * ex + ey * ey + ez * ez + 1e-9, de = d[0] * ex + d[1] * ey + d[2] * ez;
    const dr = d[0] * rx + d[1] * ry + d[2] * rz, er = ex * rx + ey * ry + ez * rz;
    const flat = dd * ee - de * de;
    let s = flat > 1e-9 ? Math.min(1, Math.max(0, (de * er - dr * ee) / flat)) : 0;
    const t = Math.min(1, Math.max(0, (de * s + er) / ee));
    s = Math.min(1, Math.max(0, (de * t - dr) / dd));
    const far = Math.hypot(rx + d[0] * s - ex * t, ry + d[1] * s - ey * t, rz + d[2] * s - ez * t);
    if (far < a[i + 3] + (b[i + 3] - a[i + 3]) * t + 0.006) return true;
  }
  return false;
}
