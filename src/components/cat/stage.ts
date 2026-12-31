import { cones, place, type Joints, type Root, type V3 } from "./body";
import { CONES, FRAGMENT, VERTEX } from "./shader";

/** What the picture shows at one moment. */
export type Look = {
  joints: Joints; root: Root;
  yaw: number; pitch: number; roll: number; // of the head, in the room
  gaze: V3; // from the head
  open: [number, number]; pupil: number; jaw: number;
  ears: [number, number, number, number];
  breath: number; puff: number;
  eye: V3; at: V3; zoom: number;
  block: { at: V3; half: number; turn: number; tip: number }; stool: V3;
};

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

export class Stage {
  private gl: WebGL2RenderingContext;
  private at = new Map<string, WebGLUniformLocation | null>();
  private program: WebGLProgram;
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
    this.program = gl.createProgram()!;
    gl.attachShader(this.program, make(gl.VERTEX_SHADER, VERTEX));
    gl.attachShader(this.program, make(gl.FRAGMENT_SHADER, FRAGMENT));
    gl.linkProgram(this.program);
    if (!gl.getProgramParameter(this.program, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(this.program) ?? "link");
    gl.useProgram(this.program);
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
    const c = document.createElement("canvas"), g = c.getContext("2d")!, { gl } = this;
    c.width = c.height = 256;
    g.fillStyle = "#000";
    g.fillRect(0, 0, 256, 256);
    g.fillStyle = "#fff";
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.font = `800 ${word.length > 3 ? 92 : word.length > 1 ? 130 : 190}px ui-monospace, Menlo, monospace`;
    g.fillText(word, 128, 134);
    gl.activeTexture(gl.TEXTURE1);
    if (!this.word) { this.word = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, this.word); }
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 4);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.uniform1i(this.u("uWord"), 1);
    gl.activeTexture(gl.TEXTURE0);
  }

  private u(name: string) {
    if (!this.at.has(name)) this.at.set(name, this.gl.getUniformLocation(this.program, name));
    return this.at.get(name)!;
  }

  /** Fewer pixels on a computer that can't keep up, more on one that can. */
  private adapt(now: number) {
    const took = now - this.last;
    this.last = now;
    if (took > 250) return;
    this.slow = this.slow * 0.93 + took * 0.07;
    this.canvas.dataset.speed = `${this.slow.toFixed(1)} ms, ${this.scale.toFixed(2)}`;
    if (this.slow > 37 && this.scale > 0.36) { this.scale *= 0.88; this.slow = 27; }
    else if (this.slow < 21 && this.scale < 1) { this.scale = Math.min(1, this.scale * 1.05); this.slow = 26; }
  }

  draw(look: Look, now: number) {
    this.look = look;
    this.adapt(now);
    const { gl, canvas } = this;
    const w = canvas.clientWidth, h = canvas.clientHeight;
    const dense = Math.min(window.devicePixelRatio || 1, 1.5) * this.scale;
    const pw = Math.max(2, Math.round((w * dense) / 8) * 8), ph = Math.max(2, Math.round((h * dense) / 8) * 8);
    if (canvas.width !== pw || canvas.height !== ph) { canvas.width = pw; canvas.height = ph; }
    gl.viewport(0, 0, pw, ph);

    cones(look.joints, look.root, this.a, this.b, look.breath);
    const head = place(look.joints.head, look.root);
    let low: V3 = [9, 9, 9], high: V3 = [-9, -9, -9];
    const grow = (p: ArrayLike<number>, i: number, r: number) => {
      low = [Math.min(low[0], p[i] - r), Math.min(low[1], p[i + 1] - r), Math.min(low[2], p[i + 2] - r)];
      high = [Math.max(high[0], p[i] + r), Math.max(high[1], p[i + 1] + r), Math.max(high[2], p[i + 2] + r)];
    };
    for (let i = 0; i < CONES; i++) { grow(this.a, i * 4, this.a[i * 4 + 3] + 0.05); grow(this.b, i * 4, this.b[i * 4 + 3] + 0.05); }
    grow(head, 0, 0.3);
    const mid: V3 = [(low[0] + high[0]) / 2, (low[1] + high[1]) / 2, (low[2] + high[2]) / 2];

    const [r, u, f] = headAxes(look.yaw, look.pitch, look.roll);
    gl.uniform2f(this.u("uSize"), pw, ph);
    gl.uniform3fv(this.u("uEye"), look.eye);
    gl.uniform3fv(this.u("uAt"), look.at);
    gl.uniform1f(this.u("uZoom"), this.zoom(look, w, h));
    gl.uniform1f(this.u("uTime"), (now / 1000) % 60);
    gl.uniform4fv(this.u("uA"), this.a);
    gl.uniform4fv(this.u("uB"), this.b);
    gl.uniform4f(this.u("uBound"), ...mid, Math.hypot(...sub(high, mid)) * 0.92);
    gl.uniform3fv(this.u("uHead"), head);
    gl.uniformMatrix3fv(this.u("uHeadTurn"), false, [r[0], u[0], f[0], r[1], u[1], f[1], r[2], u[2], f[2]]);
    gl.uniform3fv(this.u("uGaze"), unit(look.gaze));
    gl.uniform4f(this.u("uFace"), look.open[0], look.open[1], look.pupil, look.jaw);
    gl.uniform4f(this.u("uEars"), look.ears[0], look.ears[1], look.ears[2], look.ears[3]);
    gl.uniform3f(this.u("uRoot"), look.root.x, look.root.z, look.root.turn);
    gl.uniform1f(this.u("uPuff"), look.puff);
    const { block } = look, ct = Math.cos(block.turn), st = Math.sin(block.turn), cp = Math.cos(block.tip), sp = Math.sin(block.tip);
    gl.uniform4f(this.u("uBlock"), ...block.at, block.half);
    // Turned around the upright, after it tipped over to its right.
    const m = [[ct * cp, ct * sp, -st], [-sp, cp, 0], [st * cp, st * sp, ct]];
    gl.uniformMatrix3fv(this.u("uBlockTurn"), false, m.flat());
    gl.uniform3f(this.u("uStool"), look.stool[0], look.stool[2], look.stool[1]);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    this.drawWhiskers(look, head, [r, u, f]);
  }

  // A tall screen (a phone) sees the same width of the room.
  private zoom(look: Look, w: number, h: number) { return look.zoom * Math.min(1, Math.max(0.42, (w / h) * 1.25)); }

  /** Where a place in the room is on the screen, in CSS pixels. */
  onScreen(p: V3): { x: number; y: number; far: number } {
    const look = this.look!, w = this.canvas.clientWidth, h = this.canvas.clientHeight;
    const f = unit(sub(look.at, look.eye)), r = unit(cross(f, [0, 1, 0])), u = cross(r, f);
    const d = sub(p, look.eye), far = dot(d, f), k = (this.zoom(look, w, h) / far) * (h / 2);
    return { x: w / 2 + dot(d, r) * k, y: h / 2 - dot(d, u) * k, far };
  }

  /** A place on his body, in the room. */
  inRoom(p: V3): V3 { return place(p, this.look!.root); }

  headPoint(p: V3): V3 {
    const look = this.look!, [r, u, f] = headAxes(look.yaw, look.pitch, look.roll);
    const o = place(look.joints.head, look.root);
    return add(o, [
      r[0] * p[0] + u[0] * p[1] + f[0] * p[2],
      r[1] * p[0] + u[1] * p[1] + f[1] * p[2],
      r[2] * p[0] + u[2] * p[1] + f[2] * p[2],
    ]);
  }

  private drawWhiskers(look: Look, head: V3, [, , f]: [V3, V3, V3]) {
    const c = this.whiskers, w = c.clientWidth, h = c.clientHeight, dpr = Math.min(window.devicePixelRatio || 1, 2);
    if (c.width !== Math.round(w * dpr) || c.height !== Math.round(h * dpr)) { c.width = Math.round(w * dpr); c.height = Math.round(h * dpr); }
    const g = c.getContext("2d")!;
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.clearRect(0, 0, w, h);
    const toEye = unit(sub(look.eye, head)), facing = dot(f, toEye);
    if (facing < -0.15) return;
    g.lineCap = "round";
    for (const side of [-1, 1])
      for (let i = 0; i < 9; i++) {
        const row = i % 3, col = Math.floor(i / 3);
        const long = 0.17 + col * 0.03 + ((i * 7) % 5) * 0.008;
        const root: V3 = [side * (0.036 + col * 0.013), -0.052 - row * 0.011, 0.184 - col * 0.014];
        const out: V3 = [side * (root[0] * side + long * 0.55), root[1] + 0.012 - row * 0.016, root[2] - 0.01];
        const tip: V3 = [side * (root[0] * side + long), root[1] - 0.03 - row * 0.030 + (look.ears[2] + look.ears[3]) * -0.02, root[2] - 0.07];
        const p = [root, out, tip].map((q) => this.onScreen(this.headPoint(q)));
        const light = g.createLinearGradient(p[0].x, p[0].y, p[2].x, p[2].y);
        light.addColorStop(0, "rgba(235,235,245,.12)");
        light.addColorStop(0.25, "rgba(240,240,250,.62)");
        light.addColorStop(1, "rgba(240,240,250,0)");
        g.strokeStyle = light;
        g.lineWidth = Math.max(0.6, h / 1000);
        g.beginPath();
        g.moveTo(p[0].x, p[0].y);
        g.quadraticCurveTo(p[1].x, p[1].y, p[2].x, p[2].y);
        g.stroke();
      }
  }
}
