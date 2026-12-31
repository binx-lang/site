import { clone, ease, place, POSES, walk, type Joints, type Root, type V3 } from "./body";
import * as say from "./lines";
import type { Mood } from "./lines";
import { headAxes, type Look } from "./stage";

export type Part = "nose" | "head" | "tail" | "paw" | "body";
type Eyes = { open: number; pupil: number; back: number }; // lids, pupils, ears laid back
type Act = {
  name: string; left: number; pose: keyof typeof POSES;
  look?: "mouse" | "you" | "off"; eyes?: Partial<Eyes>;
  each?: (dt: number, t: number) => void; end?: () => void;
};

export type Memory = { trust: number; treats: number; visits: number; deeds: string[]; gift: boolean };
const FRESH: Memory = { trust: 0, treats: 0, visits: 0, deeds: [], gift: false };
const KEY = "binx.cat";

const clamp = (x: number, a: number, b: number) => Math.min(b, Math.max(a, x));
const any = <T,>(list: T[]) => list[Math.floor(Math.random() * list.length)];
const between = (a: number, b: number) => a + Math.random() * (b - a);
const toward = (now: number, to: number, rate: number, dt: number) => now + (to - now) * (1 - Math.exp(-dt * rate));

const STOOL: V3 = [1.12, 0.4, 0.02], HALF = 0.085;
const PAST = 0.62; // this far to the front he passes the stool
const WORDS = ["null", ";", "nil", "NaN"];

const HOME = 0.32; // how he likes to sit: a little turned

/** Binx: what he wants, and what that looks like. */
export class Binx {
  mood: Mood = "curious";
  memory: Memory = { ...FRESH };
  mouse = { x: 0, y: 0, speed: 0, here: false };
  purr = 0; // how loud
  look: Look;

  private joints: Joints = clone(POSES.sit);
  private shown: Joints = clone(POSES.sit);
  private root: Root = { x: 0, z: 0, turn: HOME };
  private goal = { x: 0, z: 0, turn: HOME, speed: 0.6 };
  private steps = 0;
  private act: Act = { name: "sit", left: 4, pose: "sit" };
  private temper = 0; // 0 calm, 1 leaves
  private energy = 0.7;
  private blink = 2;
  private slowBlink = 0;
  private eyes: Eyes = { open: 0.9, pupil: 0.3, back: 0 };
  private puff = 0;
  private near = 0; // the camera, close to his face
  private toNear = 0;
  private quiet = 0; // seconds since anybody did anything
  private spoke = 0;
  private boops = 0;
  private touches = 0;
  private here = 0;
  private recent: string[] = [];
  private fall = { on: false, x: 0, y: 0, spin: 0, lies: 0 }; // the block
  onWord: (word: string) => void = () => {};
  onSound: (what: "meow" | "thud" | "chirp") => void = () => {};

  constructor(private speak: (text: string, long?: boolean) => void, private deed: (id: string) => void, private calm: boolean) {
    this.look = {
      joints: this.shown, root: this.root, yaw: HOME, pitch: 0, roll: 0, gaze: [0, 0, 1], open: [0.9, 0.9], pupil: 0.3, jaw: 0,
      ears: [0, 0, 0, 0], breath: 0, puff: 0, eye: [0, 0.78, 3.7], at: [0, 0.54, 0], zoom: 4.1,
      block: { at: [STOOL[0], STOOL[1] + HALF, STOOL[2]], half: HALF, turn: -0.35, tip: 0 }, stool: STOOL,
    };
    try { this.memory = { ...FRESH, ...JSON.parse(localStorage.getItem(KEY) ?? "{}") }; } catch { /* a visitor who keeps nothing */ }
    this.memory.visits++;
    this.keep();
  }

  private keep() { try { localStorage.setItem(KEY, JSON.stringify(this.memory)); } catch { /* the same */ } }

  /** Says one of `lines`, not one he said lately. */
  tell(lines: string[], long = false) {
    const fresh = lines.filter((l) => !this.recent.includes(l));
    const line = any(fresh.length ? fresh : lines);
    this.recent = [line, ...this.recent].slice(0, 6);
    this.spoke = 0;
    this.speak(line, long);
  }

  private earn(id: string) {
    if (this.memory.deeds.includes(id)) return;
    this.memory.deeds.push(id);
    this.keep();
    this.deed(id);
  }

  private trust(n: number) {
    this.memory.trust = clamp(this.memory.trust + n, 0, 100);
    if (this.memory.trust >= 30) this.earn("tolerated");
    this.keep();
  }

  private annoy(n: number) {
    this.temper = clamp(this.temper + n * (1.2 - this.memory.trust / 140), 0, 1.2);
    if (this.temper > 0.55) this.mood = "annoyed";
    if (this.temper >= 1) { this.earn("disturber"); this.turnAway(); }
  }

  get doing() { return this.act.name; }

  // ------------------------------------------------------------ what he does

  private go(act: Act) {
    this.act.end?.();
    this.act = act;
  }

  private rest(pose: "sit" | "loaf" = Math.random() < 0.35 ? "loaf" : "sit") {
    this.goal = { x: this.goal.x, z: 0, turn: HOME * (this.root.x > 0.3 ? -1 : 1), speed: 0.6 };
    this.go({ name: pose, left: between(6, 13), pose });
  }

  turnAway() {
    this.temper = 0.45;
    this.goal.turn = Math.PI * (Math.random() < 0.5 ? 0.92 : -0.92);
    this.tell(say.AWAY);
    this.go({ name: "away", left: between(9, 15), pose: "sit", look: "off", end: () => { this.goal.turn = HOME; } });
  }

  private sleep() {
    this.mood = "sleepy";
    this.go({ name: "sleep", left: between(25, 50), pose: "sleep", look: "off", eyes: { open: 0 }, end: () => { this.energy = 0.95; } });
  }

  private wake() {
    this.energy = Math.max(this.energy, 0.6);
    this.mood = Math.random() < 0.5 ? "annoyed" : "curious";
    this.tell(say.WOKEN);
    this.stretch();
  }

  private stretch() { this.go({ name: "stretch", left: 3.4, pose: "stretch", eyes: { open: 0.25 } }); }

  private groom() {
    this.go({
      name: "groom", left: between(5, 8), pose: "groom", look: "off", eyes: { open: 0.3 },
      each: (_, t) => {
        const lick = Math.sin(t * 7);
        this.joints.frontR[3][1] += lick * 0.012; this.joints.frontR[2][1] += lick * 0.009;
        this.joints.pitch += lick * 0.012;
        this.look.jaw = Math.max(0, lick) * 0.6;
      },
      end: () => { this.look.jaw = 0; },
    });
  }

  private stare() { this.go({ name: "stare", left: 10, pose: "sit", look: "you", eyes: { open: 1.02, pupil: 0.12 } }); }

  private zoomies() {
    if (this.calm) return this.groom();
    this.tell(say.ZOOM);
    let way = Math.random() < 0.5 ? 1 : -1, runs = 0;
    this.goal = { x: way * 3.4, z: PAST, turn: 0, speed: 4.2 };
    this.go({
      name: "zoomies", left: 7, pose: "stand", look: "off", eyes: { open: 1, pupil: 0.85, back: 0.5 },
      each: () => {
        this.puff = Math.max(this.puff, 0.5);
        if (Math.abs(this.root.x - this.goal.x) < 0.1 && runs < 3) { runs++; way = -way; this.goal.x = runs === 3 ? 0 : way * 3.4; }
      },
      end: () => { this.goal = { x: 0, z: 0, turn: HOME, speed: 0.9 }; this.energy -= 0.35; },
    });
  }

  private stroll(then?: () => void) {
    const x = Math.abs(this.root.x) > 0.3 ? 0 : (Math.random() < 0.6 ? -between(0.45, 0.8) : between(0.3, 0.42));
    this.goal = { x, z: between(-0.1, 0.25), turn: HOME, speed: 0.62 };
    this.go({ name: "walk", left: 8, pose: "stand", each: () => { if (this.still()) this.act.left = 0; }, end: then });
  }

  private comeClose() {
    if (this.calm) return this.stare();
    this.toNear = 1;
    this.tell(say.CLOSE);
    this.go({ name: "close", left: 6, pose: "sit", look: "you", eyes: { open: 1, pupil: 0.6 }, end: () => { this.toNear = 0; } });
  }

  private scare() {
    this.puff = 1;
    this.tell(say.SCARED);
    this.go({ name: "scared", left: 2.6, pose: "stand", look: "off", eyes: { open: 1.05, pupil: 1, back: 0.7 } });
  }

  private gift() {
    this.memory.gift = true;
    this.earn("gift");
    this.goal = { x: 3.4, z: PAST, turn: 0, speed: 0.9 };
    this.go({
      name: "gift", left: 12, pose: "stand",
      each: () => { if (this.root.x > 3.3) this.goal.x = 0; else if (this.goal.x === 0 && this.still()) this.act.left = 0; },
      end: () => { this.tell(say.GIFT, true); },
    });
  }

  private knock() {
    this.goal = { x: 0.52, z: 0.0, turn: 1.25, speed: 0.6 };
    let pushed = false;
    const push = () => {
      this.goal.turn = 1.25;
      this.go({
        name: "knock", left: 4.6, pose: "sit", look: "off", eyes: { open: 0.95, pupil: 0.5 },
        each: () => {
          const s = 4.6 - this.act.left;
          this.act.pose = s > 0.9 && s < 2.7 ? "reach" : "sit";
          this.act.look = s > 2.8 ? "you" : "off";
          if (s > 1.9 && s < 2.5) this.joints.frontR[3][2] += 0.012;
          if (s > 2.15 && !pushed) { pushed = true; Object.assign(this.fall, { on: true, x: 0.62, y: 0.25, spin: -4.6, lies: 0 }); }
        },
        end: () => { this.tell(say.KNOCK, true); this.goal = { x: 0.35, z: 0, turn: -HOME, speed: 0.6 }; },
      });
    };
    this.go({ name: "walk", left: 9, pose: "stand", each: () => { if (this.still()) push(); } });
  }

  // The block falls, bounces, and lies there until somebody (who?) puts it back.
  private drop(dt: number) {
    const { block } = this.look, f = this.fall;
    if (f.on) {
      f.y -= 5.2 * dt;
      block.at[0] += f.x * dt; block.at[1] += f.y * dt; block.at[2] += 0.10 * dt;
      block.tip += f.spin * dt;
      const low = HALF * (Math.abs(Math.cos(block.tip)) + Math.abs(Math.sin(block.tip)));
      if (block.at[1] < low && f.y < 0 && block.at[0] > STOOL[0] + 0.2) {
        block.at[1] = low;
        this.onSound("thud");
        f.y *= -0.32; f.x *= 0.55; f.spin *= 0.45;
        if (Math.abs(f.y) < 0.25) { f.on = false; f.lies = 0.01; }
      }
    } else if (f.lies) {
      f.lies += dt;
      const flat = Math.round(block.tip / (Math.PI / 2)) * (Math.PI / 2);
      block.tip = toward(block.tip, flat, 12, dt);
      block.at[1] = toward(block.at[1], HALF * (Math.abs(Math.cos(block.tip)) + Math.abs(Math.sin(block.tip))), 14, dt);
      if (f.lies > 40 && this.act.name === "sleep") {
        f.lies = 0;
        Object.assign(block, { at: [STOOL[0], STOOL[1] + HALF, STOOL[2]], tip: 0 });
        this.onWord(any(WORDS));
      }
    }
  }

  private still() { return Math.hypot(this.goal.x - this.root.x, this.goal.z - this.root.z) < 0.03; }

  private next() {
    if (this.temper > 0.5) this.mood = "annoyed";
    else if (this.energy < 0.25) this.mood = "sleepy";
    else if (Math.random() < 0.55) this.mood = any<Mood>(["happy", "curious", "playful", "suspicious", this.memory.trust > 25 ? "happy" : "curious"]);
    if (this.memory.trust > 40 && !this.memory.gift && this.here > 240) return this.gift();
    if (Math.random() < 0.004) return this.tell(say.RARE, true), this.stare();
    const p = Math.random();
    if (this.mood === "sleepy" || (this.quiet > 70 && p < 0.6)) return this.sleep();
    if (this.mood === "playful" && p < 0.28) return this.zoomies();
    if (this.mood === "suspicious" && p < 0.4) return this.stare();
    if (this.mood === "annoyed" && p < 0.3) return this.turnAway();
    if (!this.fall.on && !this.fall.lies && Math.random() < 0.22) return this.knock();
    if (p < 0.2) return this.groom();
    if (p < 0.38) return this.stroll();
    if (p < 0.44) return this.stretch();
    if (p < 0.49) return this.comeClose();
    if (p < 0.52) return this.scare();
    this.rest();
  }

  // ------------------------------------------------------------ what you do

  /** Somebody did something. False: he pretends not to have noticed. */
  private noticed(): boolean {
    this.quiet = 0;
    if (this.act.name === "sleep") { this.wake(); return false; }
    if (this.act.name === "away" && Math.random() < 0.75) { this.tell(say.IGNORE); return false; }
    return !["zoomies", "gift"].includes(this.act.name);
  }

  pet() {
    if (!this.noticed()) return;
    this.touches++;
    if (this.touches > 7) this.annoy(0.22);
    this.tell(say.PET[this.mood]);
    if (this.mood === "annoyed") { this.annoy(0.25); this.eyes.back = 1; return; }
    this.trust(1.5);
    this.purr = 1;
    this.go({ name: "petted", left: 4.5, pose: this.joints.head[1] < 0.6 ? "loaf" : "sit", look: "you", eyes: { open: 0.22, pupil: 0.2 }, each: (_, t) => { this.joints.head[0] += Math.sin(t * 3) * 0.006; } });
  }

  treat() {
    if (!this.noticed()) return;
    this.onSound("meow");
    this.memory.treats++;
    if (this.memory.treats >= 10) this.earn("dealer");
    this.temper = Math.max(0, this.temper - 0.4);
    this.trust(3);
    this.mood = "happy";
    this.tell(this.memory.treats % 6 === 5 ? say.FULL : say.TREAT);
    this.go({
      name: "eat", left: 3.6, pose: "sit", look: "off", eyes: { open: 0.35, pupil: 0.45 },
      each: (_, t) => { this.look.jaw = Math.max(0, Math.sin(t * 13)); this.joints.pitch += 0.03; }, end: () => { this.look.jaw = 0; this.slowBlink = 1; },
    });
  }

  psps() {
    if (!this.noticed()) return;
    this.onSound("chirp");
    this.tell(say.PSPS);
    if (this.mood === "annoyed" || Math.random() < 0.35) return this.go({ name: "unimpressed", left: 3, pose: "sit", look: "you", eyes: { open: 0.5, pupil: 0.15 } });
    if (Math.random() < 0.4) return this.comeClose();
    this.go({ name: "listen", left: 4, pose: "sit", look: "you", eyes: { open: 1, pupil: 0.7, back: -0.3 } });
  }

  compliment() {
    if (!this.noticed()) return;
    this.temper = Math.max(0, this.temper - 0.15);
    this.trust(1);
    this.tell(say.COMPLIMENT);
    this.slowBlink = 1.6;
    this.go({ name: "proud", left: 4, pose: "sit", look: "you", eyes: { open: 0.6 }, each: () => { this.joints.pitch -= 0.03; this.joints.chest[2] += 0.004; } });
  }

  leave() {
    this.temper = 0;
    this.touches = 0;
    this.tell(say.LEAVE);
    this.trust(2);
    if (this.act.name === "away") this.act.left = 1;
  }

  meow() {
    this.quiet = 0;
    this.onSound("meow");
    this.earn("meow");
    if (!this.noticed()) return;
    this.tell(say.MEOW);
    this.go({ name: "listen", left: 3.5, pose: "sit", look: "you", eyes: { open: 1, pupil: 0.6 } });
  }

  touch(part: Part) {
    if (part === "nose") {
      if (++this.boops === 10) { this.earn("boop"); this.boops = 0; this.scare(); return; }
      if (!this.noticed()) return;
      this.tell(say.NOSE);
      this.annoy(0.06);
      return this.go({ name: "boop", left: 1.6, pose: "sit", look: "you", eyes: { open: 0.05, back: 0.5 } });
    }
    if (part === "head") return this.pet();
    if (!this.noticed()) return;
    this.annoy(part === "tail" ? 0.4 : 0.22);
    if (this.act.name === "away") return;
    this.tell(part === "tail" ? say.TAIL : part === "paw" ? say.PAW : say.BODY);
    this.go({ name: "offended", left: 3, pose: "sit", look: part === "tail" ? "off" : "you", eyes: { open: 0.75, pupil: 0.1, back: 0.9 } });
  }

  // ------------------------------------------------------------ every moment

  update(dt: number, t: number, wide: number): Look {
    const { act, root, look, mouse } = this;
    this.drop(dt);
    this.quiet += dt; this.here += dt; this.spoke += dt;
    this.energy = clamp(this.energy + (act.name === "sleep" ? 0.02 : -0.0032) * dt, 0, 1);
    this.temper = Math.max(0, this.temper - dt * 0.018);
    this.touches = Math.max(0, this.touches - dt * 0.22);
    this.purr = act.name === "petted" ? 1 : toward(this.purr, 0, 0.8, dt);
    if (this.here > 600) this.earn("still");
    if ((act.left -= dt) < 0) this.next();
    if (this.spoke > 17 && this.act.name !== "sleep" && Math.random() < dt * 0.08) this.tell(say.IDLE[this.mood]);

    // Something quick is prey.
    mouse.speed = toward(mouse.speed, 0, 3, dt);
    if (mouse.speed > 7 && ["sit", "loaf", "stare"].includes(this.act.name)) {
      this.quiet = 0;
      mouse.speed = 0;
      this.mood = Math.random() < 0.6 ? "playful" : "suspicious";
      if (Math.random() < 0.5) this.tell(say.FAST);
      this.go({ name: "hunt", left: 4, pose: "loaf", look: "mouse", eyes: { open: 1, pupil: 0.95 }, each: (_, s) => { this.joints.pelvis[0] += Math.sin(s * 16) * 0.004; this.joints.pelvis[1] += 0.004; } });
    }

    // Where he goes, and which way he faces meanwhile.
    const goal = this.goal;
    const dx = goal.x - root.x, dz = goal.z - root.z, far = Math.hypot(dx, dz);
    const moving = far > 0.03;
    if (moving) {
      const go = Math.min(far, goal.speed * dt), facing = Math.atan2(dx, dz);
      const turn = Math.atan2(Math.sin(facing - root.turn), Math.cos(facing - root.turn));
      root.turn += turn * (1 - Math.exp(-dt * (goal.speed > 2 ? 12 : 5)));
      const k = clamp(Math.cos(turn), 0.05, 1);
      root.x += (dx / far) * go * k; root.z += (dz / far) * go * k;
      this.steps += (go * k) / 0.52;
    } else {
      const turn = Math.atan2(Math.sin(goal.turn - root.turn), Math.cos(goal.turn - root.turn));
      root.turn += turn * (1 - Math.exp(-dt * 2.6));
    }

    ease(this.joints, POSES[moving ? "stand" : this.act.pose], 1 - Math.exp(-dt * (this.act.name === "scared" ? 14 : 4.6)));
    this.act.each?.(dt, t);
    const j = clone(this.joints);
    if (moving) walk(j, this.steps, Math.min(1.7, 0.7 + goal.speed * 0.3));
    // The tail has a life of its own: its tip says what he thinks.
    const lash = this.mood === "annoyed" || this.act.name === "hunt" ? 1 : 0.32, beat = lash > 0.5 ? 3.4 : 1.1;
    j.tail.forEach((p, i) => {
      const w = (i / 5) ** 2 * lash * 0.13;
      p[0] += Math.sin(t * beat - i * 0.5) * w;
      p[1] += Math.max(0, Math.sin(t * beat * 0.6 - i * 0.4)) * w * 0.5;
    });
    Object.assign(look, { joints: j });

    // The head follows what it looks at, slowly; the eyes are quicker.
    this.near = toward(this.near, this.toNear, 1.6, dt);
    const mode = this.act.look ?? "mouse";
    const head = place(j.head, root);
    const target: V3 = mode === "you" ? look.eye
      : mode === "off" || !mouse.here ? [head[0] + Math.sin(root.turn + Math.sin(t * 0.23) * 0.7) * 2, head[1] - 0.12 + Math.sin(t * 0.17) * 0.12, head[2] + Math.cos(root.turn + Math.sin(t * 0.23) * 0.7) * 2]
      : [mouse.x * wide * 0.72, 0.54 + mouse.y * 0.72, 1.6];
    const d: V3 = [target[0] - head[0], target[1] - head[1], target[2] - head[2]], len = Math.hypot(...d);
    const to = Math.atan2(d[0], d[2]) - root.turn, turned = Math.atan2(Math.sin(to), Math.cos(to));
    const yaw = root.turn + (Math.abs(turned) > 2.3 ? 0 : clamp(turned, -1.25, 1.25) * 0.8);
    const pitch = clamp(-Math.atan2(d[1], Math.hypot(d[0], d[2])) * 0.75, -0.45, 0.5) * (this.act.name === "sleep" ? 0 : 1) + j.pitch;
    const quick = this.act.name === "hunt" ? 8 : 3;
    look.yaw += Math.atan2(Math.sin(yaw - look.yaw), Math.cos(yaw - look.yaw)) * (1 - Math.exp(-dt * quick));
    look.pitch = toward(look.pitch, pitch, quick, dt);
    look.roll = toward(look.roll, j.roll + (this.act.name === "listen" ? 0.26 : Math.sin(t * 0.31) * 0.03), 3, dt);
    const [r, u, f] = headAxes(look.yaw, look.pitch, look.roll);
    const on = (a: V3) => (a[0] * d[0] + a[1] * d[1] + a[2] * d[2]) / len;
    const g: V3 = [clamp(on(r), -0.42, 0.42), clamp(on(u), -0.28, 0.28), Math.max(0.6, on(f))];
    look.gaze = look.gaze.map((x, i) => toward(x, g[i], 13, dt)) as V3;

    // Lids, pupils, ears.
    const want = { open: this.mood === "sleepy" ? 0.45 : this.mood === "annoyed" ? 0.68 : 0.9, pupil: this.mood === "playful" ? 0.6 : this.mood === "curious" ? 0.4 : 0.22, back: this.mood === "annoyed" ? 0.55 : 0, ...this.act.eyes };
    this.eyes.open = toward(this.eyes.open, want.open, 7, dt);
    this.eyes.pupil = toward(this.eyes.pupil, want.pupil, 4, dt);
    this.eyes.back = toward(this.eyes.back, want.back, 6, dt);
    this.blink -= dt;
    if (this.blink < -0.19) this.blink = this.act.name === "stare" ? 30 : between(2, 7);
    let shut = this.blink < 0 ? Math.sin((-this.blink / 0.19) * Math.PI) : 0;
    if (this.slowBlink > 0) { this.slowBlink -= dt * 0.62; shut = Math.max(shut, Math.sin(clamp(this.slowBlink, 0, 1) * Math.PI)); }
    const open = Math.max(0, this.eyes.open * (1 - shut));
    look.open = [open, open];
    look.pupil = this.eyes.pupil;
    const twitch = (n: number) => Math.max(0, Math.sin(t * 0.9 + n * 2.1) - 0.965) * 14 * Math.sin(t * 38);
    look.ears = [-0.1 + Math.sin(t * 0.6) * 0.1 + twitch(1), 0.1 + Math.sin(t * 0.47) * 0.1 + twitch(2), this.eyes.back, this.eyes.back];

    const asleep = this.act.name === "sleep";
    look.breath = Math.sin(t * (asleep ? 1.25 : 1.9)) * (asleep ? 0.0085 : 0.0045) + Math.sin(t * 150) * 0.0006 * this.purr;
    this.puff = toward(this.puff, 0, 0.7, dt);
    look.puff = this.puff;

    // The camera, and what happens when he comes to it.
    const n = this.near * this.near * (3 - 2 * this.near);
    look.eye = [head[0] * n * 0.6, 0.78 + n * 0.17, 3.7 - n * 1.0];
    look.at = [head[0] * n * 0.95, 0.54 + n * 0.38 - clamp(1.1 - wide, 0, 0.5) * 0.6, 0];
    // On a narrow screen he stands a little further away.
    look.zoom = (4.1 + n * 7.2) * clamp(wide / 0.95, 0.68, 1);
    return look;
  }
}
