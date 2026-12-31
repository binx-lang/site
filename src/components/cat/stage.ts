import { cones, hidden, LIMBS, place, type Joints, type Root, type V3 } from "./body";
import { CAT, CONES, FLOOR, ROOM, THINGS, VERTEX, WHOLE } from "./shader";

/** What the picture shows at one moment. */
export type Look = {
  joints: Joints; root: Root;
  yaw: number; pitch: number; roll: number; // of the head, in the room
  gaze: V3; // from the head
  open: [number, number]; pupil: number; jaw: number;
  ears: [number, number, number, number];
  breath: number; puff: number;
  weigh?: { left: number; right: number }; // six and seven over his paws: how bright, 0 to 1
  eye: V3; at: V3; zoom: number;
  block: { at: V3; half: number; turn: number; tip: number }; stool: V3;
  toy: { at: V3; turn: number; tip: number; here: boolean };
  mug: { at: V3; turn: number; tip: number; here: boolean };
  crab: { at: V3; step: number; claws: number; here: boolean };
  // How this one differs: size, head, coat, eyes, stripes.
  kind: Kind;
};

export type Kind = { size: number; skull: number; coat: V3; iris: V3; tabby: number };
export const BLACK: Kind = { size: 1, skull: 1, coat: [0.0056, 0.0051, 0.005], iris: [1, 1, 1], tabby: 0 };

const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const dot = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const unit = (a: V3): V3 => { const l = Math.hypot(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
const cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];

/** The head's own right, up and front, in the room. */
export function headAxes(yaw: number, pitch: number, roll: number): [V3, V3, V3] {
  const f: V3 = [Math.sin(yaw) * Math.cos(pitch), -Math.sin(pitch), Math.cos(yaw) * Math.cos(pitch)];
  const r0 = unit(cross([0, 1, 0], f)), u0 = cross(f, r0);
  const c = Math.cos(roll), s = Math.sin(roll);
  const r: V3 = [r0[0] * c + u0[0] * s, r0[1] * c + u0[1] * s, r0[2] * c + u0[2] * s];
  return [r, cross(f, r), f];
}

type Step = "room" | "things" | "floor" | "cat" | "other" | "whole";
type Picture = { to: WebGLFramebuffer; of: WebGLTexture[]; w: number; h: number };
const UNIT: Record<string, number> = { uNoise: 0, uWord: 1, uWall: 2, uCalm: 3, uBright: 4, uFloor: 5, uCat: 6, uOther: 7, uThings: 8, uDeep: 9 };

/** Draws in four steps: the room (kept), the light on the floor, the cat, and all of it together. */
export class Stage {
  private gl: WebGL2RenderingContext;
  private at = new Map<string, WebGLUniformLocation | null>();
  private steps = {} as Record<Step, WebGLProgram>;
  private step: Step = "room";
  private pictures = new Map<Step, Picture>();
  private wall: WebGLTexture | null = null;
  private hung = 0;
  private kept = "";
  private lay = "";
  private fine = false;
  private a = new Float32Array(CONES * 4);
  private b = new Float32Array(CONES * 4);
  private word: WebGLTexture | null = null;
  private scale = 0.6;
  private slow = 0;
  private last = 0;
  look: Look | null = null;

  constructor(private canvas: HTMLCanvasElement, private whiskers: HTMLCanvasElement) {
    const gl = canvas.getContext("webgl2", { antialias: false, alpha: false, powerPreference: "high-performance" });
    if (!gl) throw new Error("no WebGL 2");
    this.gl = gl;
    const make = (type: number, code: string) => {
      const s = gl.createShader(type)!;
      gl.shaderSource(s, code);
      gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s) ?? "shader");
      return s;
    };
    const vertex = make(gl.VERTEX_SHADER, VERTEX);
    for (const [name, code] of Object.entries({ room: ROOM, things: THINGS, floor: FLOOR, cat: CAT, whole: WHOLE }) as [Step, string][]) {
      const program = gl.createProgram()!;
      gl.attachShader(program, vertex);
      gl.attachShader(program, make(gl.FRAGMENT_SHADER, code));
      gl.linkProgram(program);
      if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program) ?? "link");
      gl.useProgram(program);
      for (const [sampler, unit] of Object.entries(UNIT)) gl.uniform1i(gl.getUniformLocation(program, sampler), unit);
      this.steps[name] = program;
    }
    this.steps.other = this.steps.cat;
    gl.bindVertexArray(gl.createVertexArray());

    // Grains, always the same ones.
    const n = 32, grains = new Uint8Array(n * n * n);
    let seed = 7;
    for (let i = 0; i < grains.length; i++) { seed = (seed * 1103515245 + 12345) & 0x7fffffff; grains[i] = seed >> 16; }
    gl.bindTexture(gl.TEXTURE_3D, gl.createTexture());
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
    gl.texImage3D(gl.TEXTURE_3D, 0, gl.R8, n, n, n, 0, gl.RED, gl.UNSIGNED_BYTE, grains);
    for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T, gl.TEXTURE_WRAP_R]) gl.texParameteri(gl.TEXTURE_3D, k, gl.REPEAT);
    gl.texParameteri(gl.TEXTURE_3D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_3D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  }

  /** What is written on the block. */
  write(word: string) {
    const c = document.createElement("canvas"), g = c.getContext("2d")!;
    c.width = 512;
    c.height = 256;
    g.fillStyle = "#000";
    g.fillRect(0, 0, 512, 256);
    g.fillStyle = "#fff";
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.font = `800 ${word.length > 3 ? 92 : word.length > 1 ? 130 : 190}px ui-monospace, Menlo, monospace`;
    g.fillText(word, 128, 134);
    // The right half goes around the mug.
    ["Abstract", "Mug", "Factory"].forEach((l, i) => {
      g.font = "800 44px ui-monospace, Menlo, monospace";
      g.fillText(l, 384, 100 + i * 48, 236);
    });
    this.word = this.load(1, c, this.word);
  }

  /** Hangs a picture of everything there is on the wall. */
  hang(c: HTMLCanvasElement) {
    this.wall = this.load(2, c, this.wall);
    this.hung++;
  }

  private load(unit: number, c: HTMLCanvasElement, old: WebGLTexture | null) {
    const { gl } = this, made = old ?? gl.createTexture();
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D, made);
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 4);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    return made;
  }

  // Draws the next step into a picture of its own, `many` of them side by side.
  private into(step: Step, w: number, h: number, unit: number, many = 1) {
    const { gl } = this;
    let p = this.pictures.get(step);
    if (!p || p.w !== w || p.h !== h) {
      if (p) { gl.deleteFramebuffer(p.to); p.of.forEach((x) => gl.deleteTexture(x)); }
      p = { to: gl.createFramebuffer(), of: [], w, h };
      gl.bindFramebuffer(gl.FRAMEBUFFER, p.to);
      for (let i = 0; i < many; i++) {
        const x = gl.createTexture();
        gl.activeTexture(gl.TEXTURE0 + unit + i);
        gl.bindTexture(gl.TEXTURE_2D, x);
        gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA8, w, h);
        for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, k, gl.LINEAR);
        for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE);
        gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0 + i, gl.TEXTURE_2D, x, 0);
        p.of.push(x);
      }
      gl.drawBuffers(p.of.map((_, i) => gl.COLOR_ATTACHMENT0 + i));
      this.pictures.set(step, p);
    }
    gl.bindFramebuffer(gl.FRAMEBUFFER, p.to);
    gl.viewport(0, 0, w, h);
  }

  private u(name: string) {
    const key = this.step + name;
    if (!this.at.has(key)) this.at.set(key, this.gl.getUniformLocation(this.steps[this.step], name));
    return this.at.get(key)!;
  }

  /** Fewer pixels on a computer that can't keep up, more on one that can. */
  private adapt(now: number) {
    const took = now - this.last;
    this.last = now;
    if (took > 250) return;
    this.slow = this.slow * 0.93 + took * 0.07;
    this.canvas.dataset.speed = `${this.slow.toFixed(1)} ms, ${this.scale.toFixed(2)}`;
    if (this.slow > 34 && this.scale > 0.36) { this.scale *= 0.9; this.slow = 25; }
    else if (this.slow < 20 && this.scale < 1) { this.scale = Math.min(1, this.scale * 1.06); this.slow = 25; }
  }

  draw(look: Look, now: number, guest: Look | null = null, crash = 0) {
    this.look = look;
    this.adapt(now);
    const { gl, canvas } = this;
    const w = canvas.clientWidth, h = canvas.clientHeight;
    const dense = Math.min(window.devicePixelRatio || 1, 1.75);
    const pw = Math.max(2, Math.round((w * dense) / 8) * 8), ph = Math.max(2, Math.round((h * dense) / 8) * 8);
    if (canvas.width !== pw || canvas.height !== ph) { canvas.width = pw; canvas.height = ph; }

    const zoom = this.zoom(look, w, h);
    const start = (step: Step, sw: number, sh: number, who: Look) => {
      this.step = step;
      gl.useProgram(this.steps[step]);
      gl.uniform2f(this.u("uSize"), sw, sh);
      gl.uniform3fv(this.u("uEye"), who.eye);
      gl.uniform3fv(this.u("uAt"), who.at);
      gl.uniform1f(this.u("uZoom"), zoom);
    };

    const kept = [pw, ph, zoom, ...look.eye, ...look.at, this.hung].join();
    if (kept !== this.kept) {
      this.kept = kept;
      start("room", pw, ph, look);
      this.into("room", pw, ph, UNIT.uCalm, 2);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    }

    // Moving things are drawn quickly, and once more, smoothly, when they lie still.
    const { block, toy, mug, crab } = look, lay = [crab.here && [crab.at, crab.step, crab.claws], kept, block.at, block.turn, block.tip, toy.here && [toy.at, toy.turn, toy.tip], mug.here && [mug.at, mug.turn, mug.tip]].join();
    if (lay !== this.lay || !this.fine) {
      this.fine = lay === this.lay;
      this.lay = lay;
      start("things", pw, ph, look);
      this.tellThings(look);
      gl.uniform1i(this.u("uFine"), this.fine ? 3 : 1);
      this.into("things", pw, ph, UNIT.uThings, 2);
      gl.clearBufferfv(gl.COLOR, 0, [0, 0, 0, 0]);
      gl.clearBufferfv(gl.COLOR, 1, [1, 1, 0, 1]);
      const round = [[look.stool, 0.5], [block.at, 0.2], ...(toy.here ? [[toy.at, 0.2]] : []), ...(mug.here ? [[mug.at, 0.2]] : []), ...(crab.here ? [[crab.at, 0.27]] : [])] as [V3, number][];
      this.only(pw, ph, w, h, round.flatMap(([p, r]) => [-1, 1].flatMap((x) => [-1, 1].flatMap((y) => [-1, 1].map((z): V3 => [p[0] + x * r, p[1] + y * r, p[2] + z * r])))), look);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      gl.disable(gl.SCISSOR_TEST);
    }

    const size = (k: number): [number, number] => [Math.max(2, Math.round((pw * k) / 8) * 8), Math.max(2, Math.round((ph * k) / 8) * 8)];
    const small = size(Math.min(0.3, 520 / pw));
    start("floor", ...small, look);
    this.tellCat(look);
    this.tellThings(look);
    gl.uniform4f(this.u("uGuest"), guest?.root.x ?? 0, guest?.root.z ?? 0, guest ? 0.36 * guest.kind.size : 1, guest ? Math.max(0, 1 - crash * 4) : 0);
    this.into("floor", ...small, UNIT.uFloor);
    gl.drawArrays(gl.TRIANGLES, 0, 3);

    const cat = (step: "cat" | "other", who: Look | null, k: number) => {
      const his = size(k);
      this.step = step;
      this.into(step, ...his, step === "cat" ? UNIT.uCat : UNIT.uOther);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      if (!who) return;
      // The camera, as seen from this cat's own size.
      const { size: big } = who.kind, o: V3 = big === 1 ? [0, 0, 0] : [who.root.x, 0, who.root.z];
      const inside = (p: V3): V3 => [(p[0] - o[0]) / big, (p[1] - o[1]) / big, (p[2] - o[2]) / big];
      const seen: Look = big === 1 ? who : { ...who, eye: inside(who.eye), at: inside(who.at), root: { ...who.root, x: 0, z: 0 } };
      start(step, ...his, seen);
      const [low, high] = this.tellCat(seen);
      gl.uniform4f(this.u("uSmall"), ...o, big);

      // Only the part of the screen where he is.
      this.only(...his, w, h, Array.from({ length: 8 }, (_, i): V3 => [i & 1 ? high[0] : low[0], i & 2 ? high[1] : low[1], i & 4 ? high[2] : low[2]]), seen);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      gl.disable(gl.SCISSOR_TEST);
      this.drawWhiskers(seen);
      if (seen.weigh) this.drawSixSeven(seen);
    };
    this.whiskers.getContext("2d")!.setTransform(1, 0, 0, 1, 0, 0);
    this.whiskers.getContext("2d")!.clearRect(0, 0, this.whiskers.width, this.whiskers.height);
    cat("cat", look, this.scale);
    cat("other", guest, guest ? this.scale : 0.02);

    start("whole", pw, ph, look);
    this.tellThings(look);
    gl.uniform1f(this.u("uFirst"), guest && guest.root.z > look.root.z ? 1 : 0);
    gl.uniform1f(this.u("uCrash"), crash);
    gl.uniform1f(this.u("uTime"), (now / 1000) % 60);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, pw, ph);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  // From here on, only the part of a picture of this size that holds these places is drawn.
  private only(pw: number, ph: number, w: number, h: number, places: V3[], look: Look) {
    let [x0, y0, x1, y1] = [w, h, 0, 0];
    for (const place of places) {
      const p = this.onScreen(place, look);
      if (p.far < 0.2) { [x0, y0, x1, y1] = [0, 0, w, h]; break; }
      x0 = Math.min(x0, p.x); x1 = Math.max(x1, p.x); y0 = Math.min(y0, p.y); y1 = Math.max(y1, p.y);
    }
    const { gl } = this, kx = pw / w, ky = ph / h;
    const sx = Math.max(0, Math.floor(x0 * kx) - 2), sy = Math.max(0, Math.floor((h - y1) * ky) - 2);
    gl.enable(gl.SCISSOR_TEST);
    gl.scissor(sx, sy, Math.max(0, Math.ceil(Math.min(w, x1) * kx) + 2 - sx), Math.max(0, Math.ceil((h - Math.max(0, y0)) * ky) + 2 - sy));
  }

  // How a cat is at this moment. Gives the box around it.
  private tellCat(look: Look): [V3, V3] {
    const { gl } = this, { kind } = look;
    cones(look.joints, look.root, this.a, this.b, look.breath);
    const head = place(look.joints.head, look.root);
    let low: V3 = [9, 9, 9], high: V3 = [-9, -9, -9];
    const grow = (p: ArrayLike<number>, i: number, r: number) => {
      low = [Math.min(low[0], p[i] - r), Math.min(low[1], p[i + 1] - r), Math.min(low[2], p[i + 2] - r)];
      high = [Math.max(high[0], p[i] + r), Math.max(high[1], p[i + 1] + r), Math.max(high[2], p[i + 2] + r)];
    };
    for (let i = 0; i < CONES; i++) { grow(this.a, i * 4, this.a[i * 4 + 3] + 0.05); grow(this.b, i * 4, this.b[i * 4 + 3] + 0.05); }
    grow(head, 0, 0.3 * kind.skull);
    const mid: V3 = [(low[0] + high[0]) / 2, (low[1] + high[1]) / 2, (low[2] + high[2]) / 2];
    const [r, u, f] = headAxes(look.yaw, look.pitch, look.roll), k = 1 / kind.skull;
    gl.uniform4fv(this.u("uA"), this.a);
    gl.uniform4fv(this.u("uB"), this.b);
    gl.uniform4f(this.u("uBound"), ...mid, Math.hypot(...sub(high, mid)) * 0.92);
    gl.uniform3fv(this.u("uHead"), head);
    gl.uniformMatrix3fv(this.u("uHeadTurn"), false, [r[0], u[0], f[0], r[1], u[1], f[1], r[2], u[2], f[2]].map((x) => x * k));
    gl.uniform3fv(this.u("uGaze"), unit(look.gaze));
    gl.uniform4f(this.u("uFace"), look.open[0], look.open[1], look.pupil, look.jaw);
    gl.uniform4f(this.u("uEars"), look.ears[0], look.ears[1], look.ears[2], look.ears[3]);
    gl.uniform3f(this.u("uRoot"), look.root.x, look.root.z, look.root.turn);
    gl.uniform1f(this.u("uPuff"), look.puff);
    gl.uniform1f(this.u("uSkull"), kind.skull);
    gl.uniform3fv(this.u("uCoat"), kind.coat);
    gl.uniform3fv(this.u("uIris"), kind.iris);
    gl.uniform1f(this.u("uTabby"), kind.tabby);
    return [low, high];
  }

  // Where the stool, the block and the toy are.
  private tellThings({ block, stool, toy, mug, crab }: Look) {
    const { gl } = this;
    // Turned around the upright, after it tipped over to its right.
    const turned = (turn: number, tip: number) => {
      const ct = Math.cos(turn), st = Math.sin(turn), cp = Math.cos(tip), sp = Math.sin(tip);
      return [ct * cp, ct * sp, -st, -sp, cp, 0, st * cp, st * sp, ct];
    };
    gl.uniform4f(this.u("uBlock"), ...block.at, block.half);
    gl.uniformMatrix3fv(this.u("uBlockTurn"), false, turned(block.turn, block.tip));
    gl.uniform3f(this.u("uStool"), stool[0], stool[2], stool[1]);
    gl.uniform4f(this.u("uToy"), ...toy.at, toy.here ? 1 : 0);
    gl.uniformMatrix3fv(this.u("uToyTurn"), false, turned(toy.turn, toy.tip));
    gl.uniform4f(this.u("uCrab"), ...crab.at, crab.here ? 1 : 0);
    gl.uniform2f(this.u("uCrabStep"), crab.step, crab.claws);
    gl.uniform4f(this.u("uMug"), ...mug.at, mug.here ? 1 : 0);
    gl.uniformMatrix3fv(this.u("uMugTurn"), false, turned(mug.turn, mug.tip));
  }

  // A tall screen (a phone) sees the same width of the room.
  private zoom(look: Look, w: number, h: number) { return look.zoom * Math.min(1, Math.max(0.42, (w / h) * 1.25)); }

  /** Where a place in the room is on the screen, in CSS pixels. */
  onScreen(p: V3, look = this.look!): { x: number; y: number; far: number } {
    const w = this.canvas.clientWidth, h = this.canvas.clientHeight;
    const f = unit(sub(look.at, look.eye)), r = unit(cross(f, [0, 1, 0])), u = cross(r, f);
    const d = sub(p, look.eye), far = dot(d, f), k = (this.zoom(look, w, h) / far) * (h / 2);
    return { x: w / 2 + dot(d, r) * k, y: h / 2 - dot(d, u) * k, far };
  }

  /** A place on his body, in the room. */
  inRoom(p: V3, look = this.look!): V3 { return place(p.map((x) => x * look.kind.size) as V3, look.root); }

  headPoint(p: V3, look = this.look!, k = look.kind.size): V3 {
    const [r, u, f] = headAxes(look.yaw, look.pitch, look.roll);
    const o = place(look.joints.head.map((x) => x * k) as V3, look.root);
    p = p.map((x) => x * k * look.kind.skull) as V3;
    return add(o, [
      r[0] * p[0] + u[0] * p[1] + f[0] * p[2],
      r[1] * p[0] + u[1] * p[1] + f[1] * p[2],
      r[2] * p[0] + u[2] * p[1] + f[2] * p[2],
    ]);
  }

  /** A 6 over one paw and a 7 over the other. Nobody knows why. */
  private drawSixSeven(look: Look) {
    const c = this.whiskers, g = c.getContext("2d")!, dpr = Math.min(window.devicePixelRatio || 1, 2);
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.textAlign = "center";
    g.textBaseline = "alphabetic";
    for (const [digit, leg, k] of [["6", look.joints.frontL, look.weigh!.left], ["7", look.joints.frontR, look.weigh!.right]] as const) {
      const [x, y, z] = leg[3], at = this.onScreen(place([x, y + 0.1, z], look.root), look), top = this.onScreen(place([x, y + 0.3, z], look.root), look);
      g.globalAlpha = Math.min(1, k * 1.4);
      g.font = `900 ${Math.round((at.y - top.y) * (0.9 + 0.5 * k))}px system-ui, sans-serif`;
      g.shadowColor = "rgba(255,190,60,.9)";
      g.shadowBlur = 26 * k;
      g.fillStyle = "#ffcf5a";
      g.fillText(digit, at.x, at.y);
    }
    g.globalAlpha = 1;
    g.shadowBlur = 0;
  }

  private drawWhiskers(look: Look) {
    const head = place(look.joints.head, look.root), [, , f] = headAxes(look.yaw, look.pitch, look.roll);
    const c = this.whiskers, w = c.clientWidth, h = c.clientHeight, dpr = Math.min(window.devicePixelRatio || 1, 2);
    if (c.width !== Math.round(w * dpr) || c.height !== Math.round(h * dpr)) { c.width = Math.round(w * dpr); c.height = Math.round(h * dpr); }
    const g = c.getContext("2d")!;
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    const toEye = unit(sub(look.eye, head)), facing = dot(f, toEye);
    if (facing < -0.15) return;
    g.lineCap = "round";
    // A raised paw, or a tail around him, may cover some of them.
    let near = false;
    for (let i = LIMBS[0] * 4; i < LIMBS[1] * 4; i += 4)
      for (const e of [this.a, this.b]) near ||= Math.hypot(e[i] - head[0], e[i + 1] - head[1], e[i + 2] - head[2]) < 0.45;
    for (const side of [-1, 1])
      for (let i = 0; i < 12; i++) {
        const row = i % 3, col = Math.floor(i / 3), brow = i > 8; // the last three stand above his eye
        const long = 0.17 + col * 0.03 + ((i * 7) % 5) * 0.008;
        const root: V3 = [side * (0.036 + col * 0.013), -0.066 - row * 0.010, 0.190 - col * 0.014];
        const out: V3 = [side * (root[0] * side + long * 0.55), root[1] + 0.012 - row * 0.016, root[2] - 0.01];
        const tip: V3 = [side * (root[0] * side + long), root[1] - 0.03 - row * 0.030 + (look.ears[2] + look.ears[3]) * -0.02, root[2] - 0.07];
        if (brow) {
          root.splice(0, 3, side * (0.044 + row * 0.009), 0.074 + row * 0.003, 0.120 - row * 0.008);
          out.splice(0, 3, root[0] + side * 0.022, root[1] + 0.052 - row * 0.008, root[2] + 0.022);
          tip.splice(0, 3, root[0] + side * (0.060 + row * 0.016), root[1] + 0.100 - row * 0.020, root[2] + 0.018);
        }
        const bones = [root, out, tip].map((q) => this.headPoint(q, look, 1));
        const p = bones.map((q) => this.onScreen(q, look));
        const light = g.createLinearGradient(p[0].x, p[0].y, p[2].x, p[2].y);
        light.addColorStop(0, "rgba(235,235,245,.12)");
        light.addColorStop(0.25, "rgba(240,240,250,.62)");
        light.addColorStop(1, "rgba(240,240,250,0)");
        g.strokeStyle = light;
        g.lineWidth = Math.max(0.6, h / 1000);
        g.beginPath();
        if (near) {
          const steps = 36;
          let drawing = false;
          for (let k = 0; k <= steps; k++) {
            const t = k / steps, [x, y, z] = [(1 - t) * (1 - t), 2 * t * (1 - t), t * t];
            const at = [0, 1, 2].map((n) => bones[0][n] * x + bones[1][n] * y + bones[2][n] * z) as V3;
            if (hidden(at, look.eye, this.a, this.b)) { drawing = false; continue; }
            const to = this.onScreen(at, look);
            if (drawing) g.lineTo(to.x, to.y);
            else g.moveTo(to.x, to.y);
            drawing = true;
          }
        } else {
          g.moveTo(p[0].x, p[0].y);
          g.quadraticCurveTo(p[1].x, p[1].y, p[2].x, p[2].y);
        }
        g.stroke();
      }
  }
}
