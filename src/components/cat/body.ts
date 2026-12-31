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
  reach: {
    ...sit,
    frontR: [[0.1, 0.54, 0.12], [0.2, 0.46, 0.3], [0.3, 0.44, 0.48], [0.36, 0.42, 0.56]],
    pelvis: [0, 0.24, -0.22], chest: [0.02, 0.6, 0.04], head: [0.04, 0.92, 0.2], neck: [0.02, 0.77, 0.09],
  },
};

const RADII = {
  front: [0.088, 0.062, 0.044, 0.05],
  back: [0.15, 0.092, 0.046, 0.047],
  tail: [0.05, 0.043, 0.04, 0.038, 0.034, 0.024],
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
