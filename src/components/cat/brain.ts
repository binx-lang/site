import { clone, ease, type Joints, pivot, place, POSES, type Root, ROUND, type V3, walk } from "./body";
import * as say from "./lines";
import type { Mood } from "./lines";
import { BLACK, headAxes, type Kind, type Look } from "./stage";

export type Part = "nose" | "head" | "tail" | "paw" | "body";
type Eyes = { open: number; pupil: number; back: number }; // lids, pupils, ears laid back
type Act = {
  name: string; left: number; pose: keyof typeof POSES;
  look?: "mouse" | "you" | "off" | "mug" | "crab";
  eyes?: Partial<Eyes>;
  far?: boolean; // it takes him out of sight
  each?: (dt: number, t: number) => void;
  end?: () => void; // over, or interrupted: puts things back. It never starts another act
  then?: () => void; // over by itself: what follows
};

export type Memory = { trust: number; treats: number; visits: number; deeds: string[]; when: Record<string, number>; gift: boolean };
const FRESH: Memory = { trust: 0, treats: 0, visits: 0, deeds: [], when: {}, gift: false };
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

  protected joints: Joints = clone(POSES.sit);
  protected shown: Joints = clone(POSES.sit);
  protected root: Root = { x: 0, z: 0, turn: HOME };
  protected goal = { x: 0, z: 0, turn: HOME, speed: 0.6 };
  protected steps = 0;
  protected turning = false; // on his paws, on the spot
  protected spin = 0; // how fast, in radians a second
  protected way = 0; // -1 to 1: how much his paws are turning him
  protected act: Act = { name: "sit", left: 4, pose: "sit" };
  protected temper = 0; // 0 calm, 1 leaves
  protected energy = 0.7;
  protected blink = between(0.5, 5);
  // Every cat moves in its own time: two of them never do the same at once.
  protected tempo = between(0.86, 1.16);
  protected begun = between(0, 200);
  protected ears = [0, 1].map(() => ({ at: 0, goal: 0, turn: between(0, 3), flick: 0, next: between(1, 9) }));
  protected slowBlink = 0;
  protected eyes: Eyes = { open: 0.9, pupil: 0.3, back: 0 };
  protected puff = 0;
  protected near = 0; // the camera, close to his face
  protected toNear = 0;
  protected quiet = 0; // seconds since anybody did anything
  protected spoke = 0;
  protected boops = 0;
  protected touches = 0;
  protected here = 0;
  protected recent: string[] = [];
  protected hanging = 0; // seconds until he speaks about a new frame
  protected fall = { on: false, x: 0, y: 0, spin: 0, lies: 0 }; // the block
  onWord: (word: string) => void = () => {};
  onSound: (what: "meow" | "thud" | "chirp" | "squeak" | "crash" | "six" | "seven") => void = () => {};

  constructor(protected speak: (text: string, long?: boolean) => void, protected deed: (id: string) => void, protected calm: boolean, protected kind: Kind = BLACK) {
    this.look = {
      joints: this.shown, root: this.root, yaw: HOME, pitch: 0, roll: 0, gaze: [0, 0, 1], open: [0.9, 0.9], pupil: 0.3, jaw: 0,
      ears: [0, 0, 0, 0], breath: 0, puff: 0, eye: [0, 0.78, 3.7], at: [0, 0.54, 0], zoom: 4.1,
      block: { at: [STOOL[0], STOOL[1] + HALF, STOOL[2]], half: HALF, turn: -0.35, tip: 0 }, stool: STOOL,
      toy: { at: [0, 0, 0], turn: 0, tip: 0, here: false }, mug: { at: [0, 0, 0], turn: 0, tip: 0, here: false }, crab: { at: [0, 0, 0], step: 0, claws: 0, here: false }, kind: this.kind,
    };
    this.begin();
  }

  protected begin() {
    try { this.memory = { ...FRESH, ...JSON.parse(localStorage.getItem(KEY) ?? "{}") }; } catch { /* a visitor who keeps nothing */ }
    this.memory.visits++;
    this.keep();
  }

  protected keep() { try { localStorage.setItem(KEY, JSON.stringify(this.memory)); } catch { /* the same */ } }

  /** Says one of `lines`, not one he said lately. */
  tell(lines: string[], long = false) {
    const fresh = lines.filter((l) => !this.recent.includes(l));
    const line = any(fresh.length ? fresh : lines);
    this.recent = [line, ...this.recent].slice(0, 6);
    this.spoke = 0;
    this.speak(line, long);
  }

  earn(id: string) {
    if (this.memory.deeds.includes(id)) return;
    this.memory.deeds.push(id);
    this.memory.when[id] = Date.now();
    this.hanging = 7;
    this.keep();
    this.deed(id);
  }

  protected trust(n: number) {
    this.memory.trust = clamp(this.memory.trust + n, 0, 100);
    if (this.memory.trust >= 30) this.earn("tolerated");
    this.keep();
  }

  protected annoy(n: number) {
    this.temper = clamp(this.temper + n * (1.2 - this.memory.trust / 140), 0, 1.2);
    if (this.temper > 0.55) this.mood = "annoyed";
    if (this.temper >= 1) { this.earn("disturber"); this.turnAway(); }
  }

  /** A line for the room's log. */
  onLog: (text: string) => void = () => {};
  protected note(what: keyof typeof say.LOG, name = "") { this.onLog(any(say.LOG[what]).replaceAll("NAME", name.toLowerCase())); }
  onForgotten: () => void = () => {};
  /** Nothing about this visitor stays. */
  forget() {
    this.memory = { ...FRESH, deeds: [], when: {} };
    try { localStorage.removeItem(KEY); } catch { /* nothing was kept */ }
    this.onForgotten();
    this.tell(["Who are you?", "Have we met? No? Good."]);
  }

  protected words() { return say.IDLE[this.mood]; }

  get doing() { return this.act.name; }

  // ------------------------------------------------------------ what he does

  protected go(act: Act) {
    // What ended may send him home; one that takes him out of sight goes its own way.
    const { goal } = this;
    this.act.end?.();
    if (act.far) this.goal = goal;
    else if (Math.abs(this.goal.x) > 1) this.goal = { x: 0, z: 0, turn: HOME, speed: 1.3 };
    this.act = act;
  }

  protected rest(pose: "sit" | "loaf" = Math.random() < 0.35 ? "loaf" : "sit") {
    this.goal = { x: this.goal.x, z: 0, turn: HOME * (this.root.x > 0.3 ? -1 : 1), speed: 0.6 };
    this.go({ name: pose, left: between(6, 13), pose });
  }

  turnAway() {
    this.temper = 0.45;
    this.goal.turn = Math.PI * (Math.random() < 0.5 ? 0.92 : -0.92);
    this.tell(Math.random() < 0.7 ? say.AWAY.slice(0, 1) : say.AWAY);
    this.go({ name: "away", left: between(9, 15), pose: "sit", look: "off", end: () => { this.goal.turn = HOME; } });
  }

  sleep() {
    this.mood = "sleepy";
    this.go({ name: "sleep", left: between(25, 50), pose: "sleep", look: "off", eyes: { open: 0 }, end: () => { this.energy = 0.95; } });
  }

  protected wake() {
    this.energy = Math.max(this.energy, 0.6);
    this.mood = Math.random() < 0.5 ? "annoyed" : "curious";
    this.tell(say.WOKEN);
    this.stretch();
  }

  protected stretch() { this.go({ name: "stretch", left: 3.4, pose: "stretch", eyes: { open: 0.25 } }); }

  groom() {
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

  protected stare() { this.go({ name: "stare", left: 10, pose: "sit", look: "you", eyes: { open: 1.02, pupil: 0.12 } }); }

  /** Six, seven. Whoever else is in the room does it too. */
  sixSeven() {
    if (!this.noticed()) return;
    this.note("six");
    this.tell(say.SIX, true);
    // It never happened.
    this.weigh(() => {
      this.tell(say.SEVEN, true);
      this.go({ name: "innocent", left: 6, pose: "sit", look: "off", eyes: { open: 0.6, pupil: 0.2 } });
    });
    if (this.guest && !this.guest.crashing) this.guest.weigh();
  }

  protected weigh(then?: () => void) {
    const beat = this.calm ? 0.45 : 1.15, high = this.calm ? 0.05 : 0.15;
    let s = 0, said = 0;
    this.goal = { x: this.root.x, z: this.root.z, turn: 0, speed: 0.6 };
    this.go({
      name: "six seven", left: 6.7, pose: "weigh", look: "you", eyes: { open: 1, pupil: 0.5 },
      each: (dt) => {
        s += dt;
        // His paws are where the beat says, once they are up.
        const k = clamp((s - 0.2) / 0.5, 0, 1) * clamp(this.act.left / 0.4, 0, 1), up = Math.sin((s - 0.4) * beat * Math.PI * 2);
        for (const [leg, rest, way] of [[this.joints.frontL, POSES.weigh.frontL, up], [this.joints.frontR, POSES.weigh.frontR, -up]] as const)
          for (const i of [1, 2, 3]) leg[i][1] += (rest[i][1] + way * high * [0, 0.35, 0.8, 1][i] - leg[i][1]) * k;
        this.joints.roll += (up * 0.12 - this.joints.roll) * k;
        this.look.weigh = { left: k * Math.max(0.12, up), right: k * Math.max(0.12, -up) };
        if (k > 0 && said < 6 && (said % 2 ? up < -0.7 : up > 0.7)) this.onSound(said++ % 2 ? "seven" : "six");
      },
      end: () => { this.look.weigh = undefined; this.goal.turn = HOME; }, then,
    });
  }

  /** The eyes. Everybody knows the eyes. He wants something, and he'll get it. */
  plead() {
    if (this.act.name === "plead") return;
    this.toNear = this.calm ? 0 : 0.86;
    let s = 0;
    const sorry = POSES.sit;
    this.tell(say.PLEAD);
    this.go({
      name: "plead", left: 9, pose: "sit", look: "you", eyes: { open: 0.8, pupil: 0.12 },
      each: (dt, t) => {
        s += dt;
        const k = clamp((s - 1.1) / 1.3, 0, 1), big = k * k * (3 - 2 * k);
        // First the usual look. Then they grow, and grow, and his chin goes down.
        if (k > 0) this.act.eyes = { open: 1.1, pupil: 1, back: 0.42 };
        this.look.plead = big * (0.94 + (this.calm ? 0 : 0.06 * Math.sin(t * 9)));
        this.joints.pitch += (0.30 - this.joints.pitch) * big;
        this.joints.roll += (0.10 - this.joints.roll) * big;
        this.joints.head[1] += (sorry.head[1] - 0.045 - this.joints.head[1]) * big;
      },
      end: () => { this.look.plead = 0; this.toNear = 0; },
      // Nobody can do that for long.
      then: () => { this.tell(say.PLEADED); this.go({ name: "unmoved", left: 4, pose: "sit", look: "you", eyes: { open: 0.5, pupil: 0.1 } }); },
    });
  }

  zoomies() {
    if (this.calm) return this.groom();
    this.tell(say.ZOOM);
    let way = Math.random() < 0.5 ? 1 : -1, runs = 0;
    this.goal = { x: way * 3.4, z: PAST, turn: 0, speed: 4.2 };
    this.go({
      name: "zoomies", far: true, left: 7, pose: "stand", look: "off", eyes: { open: 1, pupil: 0.85, back: 0.5 },
      each: () => {
        this.puff = Math.max(this.puff, 0.5);
        if (Math.abs(this.root.x - this.goal.x) < 0.1 && runs < 3) { runs++; way = -way; this.goal.x = runs === 3 ? 0 : way * 3.4; }
      },
      end: () => { this.goal = { x: 0, z: 0, turn: HOME, speed: 0.9 }; this.energy -= 0.35; },
    });
  }

  stroll(then?: () => void) {
    const x = Math.abs(this.root.x) > 0.3 ? 0 : (Math.random() < 0.6 && !this.guest ? -between(0.45, 0.8) : between(0.3, 0.42));
    this.goal = { x, z: between(-0.1, 0.25), turn: HOME, speed: 0.62 };
    this.go({ name: "walk", left: 8, pose: "stand", each: () => { if (this.still()) this.act.left = 0; }, end: then });
  }

  comeClose() {
    if (this.calm) return this.stare();
    this.toNear = 1;
    this.tell(say.CLOSE);
    this.go({ name: "close", left: 6, pose: "sit", look: "you", eyes: { open: 1, pupil: 0.6 }, end: () => { this.toNear = 0; } });
  }

  scare() {
    this.puff = 1;
    this.tell(say.SCARED);
    this.go({ name: "scared", left: 2.6, pose: "stand", look: "off", eyes: { open: 1.05, pupil: 1, back: 0.7 } });
  }

  protected gift() {
    this.memory.gift = true;
    this.earn("gift");
    this.goal = { x: 3.4, z: PAST, turn: 0, speed: 0.9 };
    this.go({
      name: "gift", far: true, left: 12, pose: "stand",
      each: () => { if (this.root.x > 3.3) this.goal.x = 0; else if (this.goal.x === 0 && this.still()) this.act.left = 0; },
      end: () => { this.tell(say.GIFT, true); },
    });
  }

  knock() {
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
  protected drop(dt: number) {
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
        if (Math.abs(f.y) < 0.25) { f.on = false; f.lies = 0.01; this.note("fell"); }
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
        this.note("back");
      }
    }
  }

  // ------------------------------------------------------------ the gopher

  protected held = false; // the toy, in his mouth

  /** Brings his toy; plays with it when it's here already. */
  fetch() {
    const { toy } = this.look;
    if (toy.here) {
      const side = toy.at[0] > this.root.x ? 1 : -1;
      this.goal = { x: toy.at[0] - side * 0.40, z: toy.at[2] - 0.22, turn: side * 0.95, speed: 0.7 };
      return this.go({
        name: "walk", left: 7, pose: "stand", look: "off", each: () => { if (this.still()) this.act.left = 0; },
        then: () => this.go({
          name: "play", left: 4.5, pose: "loaf", look: "off", eyes: { open: 1, pupil: 0.95 },
          each: (_, t) => { this.joints.pitch += 0.05; this.look.roll += Math.sin(t * 17) * 0.05; toy.tip = 1.25 + Math.sin(t * 17) * 0.18; toy.turn += Math.sin(t * 9) * 0.02; },
          end: () => { this.tell(say.PLAY, true); this.goal = { x: 0, z: 0, turn: HOME, speed: 0.6 }; },
        }),
      });
    }
    this.goal = { x: 3.4, z: PAST, turn: 0, speed: 1.3 };
    this.go({
      name: "fetch", far: true, left: 14, pose: "stand", look: "off",
      each: () => {
        if (!this.held && this.root.x > 3.3) {
          this.held = true;
          toy.here = true;
          this.toyFor = 0;
          this.note("toyCame");
          Object.assign(this.goal, { x: 0.12, z: 0.36, speed: 0.75 });
        } else if (this.held && this.still()) this.act.left = 0;
      },
      end: () => {
        if (!this.held) return;
        this.held = false;
        // It lands on its back, a little to the side.
        Object.assign(toy, { at: [this.root.x - 0.5, 0.078, this.root.z - 0.08], turn: 0.5, tip: 1.25 });
        this.onSound("squeak");
        this.goal = { x: this.root.x, z: this.root.z - 0.2, turn: -0.3, speed: 0.4 };
        this.tell(say.TOY, true);
      },
    });
  }

  protected toyFor = 0; // seconds since it came

  protected carry(dt = 0) {
    this.toyFor += dt;
    if (this.look.toy.here && !this.held && this.toyFor > 90 && !["walk", "play", "fetch"].includes(this.act.name)) {
      this.look.toy.here = false;
      this.note("toyGone");
    }
    if (!this.held) return;
    const { look } = this, o = place(look.joints.head, this.root), [r, u, f] = headAxes(look.yaw, look.pitch, look.roll);
    const at = o.map((x, i) => x + r[i] * 0.01 - u[i] * 0.115 + f[i] * 0.185) as V3;
    at[1] -= 0.035;
    Object.assign(look.toy, { at, turn: look.yaw + 0.25, tip: 0.35 + Math.sin(this.steps * 12) * 0.12 });
  }

  /** A crab comes in, sideways, and asks to borrow something. */
  crab() {
    const { crab } = this.look, stop = this.narrow ? -0.42 : -0.66;
    if (crab.here) return;
    this.goal = { x: 0.1, z: 0, turn: -0.45, speed: 0.6 };
    Object.assign(crab, { here: true, at: [-3.2, 0, 0.5], step: 0, claws: 0 });
    this.note("crabCame");
    let said = 0;
    this.go({
      name: "audit", left: 14.5, pose: "sit", look: "crab", eyes: { open: 0.95, pupil: 0.35 },
      each: (dt) => {
        const s = 14.5 - this.act.left, before = crab.at[0];
        if (s < 4.5) crab.at[0] = Math.min(stop, crab.at[0] + 0.85 * dt);
        if (s > 10.5) crab.at[0] -= 1.15 * dt;
        crab.step += Math.abs(crab.at[0] - before) * 34;
        // Claws up while it reads him the rules.
        crab.claws = toward(crab.claws, s > 4 && s < 8 ? 0.7 + 0.5 * Math.sin(s * 7) : 0, 8, dt);
        if (s > 4.4 && said === 0) { said = 1; this.tell(say.CRAB, true); }
        if (s > 8.2 && s < 10) this.act.look = "you";
        else this.act.look = "crab";
        if (s > 9.6) this.act.eyes = { open: 0.5, pupil: 0.15 };
        if (s > 11.4 && said === 1) { said = 2; this.act.look = "you"; this.tell(say.RETURNED, true); }
        if (crab.at[0] < -3.2 && s > 10.5 && crab.here) { crab.here = false; this.note("crabGone"); }
      },
      end: () => { crab.here = false; this.goal = { x: 0, z: 0, turn: HOME, speed: 0.6 }; },
    });
  }

  onBlue: () => void = () => {};
  /** The screen turns blue. He knows whose fault it is. */
  blue() {
    this.go({ name: "blue", left: 10, pose: "sit", look: "you", eyes: { open: 0.42, pupil: 0.1, back: 0.3 } });
    this.note("blue");
    this.onBlue();
  }
  afterBlue() { this.tell(say.BLUE, true); }

  /** Somebody has left a mug of coffee on his rug. He has opinions. */
  coffee() {
    const { mug } = this.look;
    if (mug.here) return;
    this.goal = { x: -0.12, z: 0, turn: 0.5, speed: 0.7 };
    this.tell(say.SMELL);
    // It comes sliding in from the right, as if somebody behind the wall gave it a push.
    Object.assign(mug, { here: true, at: [3.0, 0, 0.36], turn: 0.6, tip: 0 });
    this.note("mugCame");
    let away = 0, spoke = 0;
    this.go({
      name: "despise", left: 12.5, pose: "sit", look: "mug", eyes: { open: 0.36, pupil: 0.08, back: 0.55 },
      each: (dt) => {
        const s = 12.5 - this.act.left;
        if (s < 3) {
          mug.at[0] = toward(mug.at[0], 0.55, 2.1, dt);
          mug.turn = 0.25 + (mug.at[0] - 0.55) * 2.2;
        }
        // A long look. Another at you: is this yours? Back at the mug.
        this.act.look = s > 5 && s < 6.6 ? "you" : "mug";
        if (s > 3.4 && spoke === 0) { spoke = 1; this.tell(say.DESPISE, true); }
        if (s > 8) this.act.pose = s < 9.9 ? "bat" : "sit";
        if (s > 8.7 && s < 12.4) {
          if (!away) { away = 1.0; this.onSound("thud"); }
          away += dt * 1.5;
          mug.at[0] += away * dt;
          mug.turn -= dt * 2.6;
          if (mug.at[0] > 3.2 && mug.here) { mug.here = false; this.note("mugGone"); }
        }
        if (s > 10 && spoke === 1) { spoke = 2; this.act.look = "you"; this.tell(say.COLLECTED, true); }
        if (s > 10) this.act.look = "you";
      },
      end: () => { mug.here = false; this.goal = { x: 0, z: 0, turn: HOME, speed: 0.6 }; },
    });
  }

  squeak() { this.onSound("squeak"); this.look.toy.turn += 0.25; this.tell(say.SQUEAK); }

  // ------------------------------------------------------------ company

  protected guest: Guest | null = null;
  onGuest: (guest: Guest | null) => void = () => {};
  protected told = false;
  protected killed = false; // by the visitor, with `kill`
  onCrash: (who: say.Visitor, killed: boolean) => void = () => {};
  onGuestSpeaks: (text: string) => void = () => {};
  get company() { return this.guest; }

  /** `spawn cat`: another one walks in. */
  spawn(who?: keyof typeof say.VISITORS): void {
    if (this.guest) return this.tell(say.FULL_HOUSE, true);
    if (this.act.name === "sleep") this.act.left = 0;
    this.earn("parent");
    const names = Object.keys(say.VISITORS) as (keyof typeof say.VISITORS)[];
    who ??= any(names.filter((n) => n !== this.last));
    this.last = who;
    const guest = this.guest = new Guest((text) => this.onGuestSpeaks(text), who, this.calm, this.narrow);
    this.note("spawn", guest.who.name);
    this.onGuest(guest);
    if (this.narrow) this.goal = { x: 0.42, z: -0.05, turn: -0.2, speed: 0.6 };
    else if (this.root.x < -0.2) this.goal = { x: 0.2, z: 0, turn: HOME, speed: 0.6 };
    window.setTimeout(() => { if (this.guest === guest) this.tell(guest.who.binx, true); }, 5200);
  }
  protected last = "";
  protected narrow = false;

  /** Asks the other cat to go. False: there is none. */
  dismiss() {
    const some = this.cats > 1;
    this.crowd = 0;
    this.killed = !!this.guest;
    this.guest?.leaves();
    return some;
  }

  protected crowd = 0; // spawned, and not to be seen
  /** Everybody in the room, seen or not. */
  get cats() { return 1 + (this.guest ? 1 : 0) + this.crowd; }

  /** `spawn 1000000 cats`: they are here somewhere, and he runs for it. */
  scatter(many: number) { this.crowd += many; this.zoomies(); }

  protected host(dt: number, t: number, wide: number) {
    const { guest, look } = this;
    if (!guest) return;
    Object.assign(guest.mouse, this.mouse);
    const seen = guest.update(dt, t, wide);
    Object.assign(seen, { eye: look.eye, at: look.at, zoom: look.zoom, block: look.block, toy: look.toy, mug: look.mug, crab: look.crab });
    if (guest.crashing && !this.told) {
      this.told = true;
      this.onCrash(guest.who, this.killed);
      this.onSound("crash");
    }
    if (guest.gone) {
      this.guest = null;
      this.told = this.killed = false;
      this.onGuest(null);
      // The rest of the program goes on.
      this.go({ name: "unmoved", left: 7, pose: this.act.pose === "stand" ? "sit" : this.act.pose, look: "you", eyes: { open: 0.62, pupil: 0.15 } });
      window.setTimeout(() => this.tell([guest.who.left, ...say.UNMOVED], true), 2600);
    }
  }

  protected still() { return Math.hypot(this.goal.x - this.root.x, this.goal.z - this.root.z) < 0.03; }

  protected next() {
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
    if (p < 0.58) return this.fetch();
    if (p < 0.62) return this.coffee();
    if (p < 0.66) return this.crab();
    if (p < 0.74) return this.turnAway();
    if (p < 0.78) return this.plead();
    this.rest();
  }

  // ------------------------------------------------------------ what you do

  /** Somebody did something. False: he pretends not to have noticed. */
  protected noticed(): boolean {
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
    this.note("treat");
    if (this.memory.treats >= 10) this.earn("dealer");
    this.temper = Math.max(0, this.temper - 0.4);
    this.trust(3);
    this.mood = "happy";
    this.tell(this.act.name === "plead" ? say.FELL : this.memory.treats % 6 === 5 ? say.FULL : say.TREAT);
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

  update(dt: number, page: number, wide: number): Look {
    const { act, root, look, mouse } = this, t = page * this.tempo + this.begun;
    this.drop(dt);
    this.carry(dt);
    if (this.hanging > 0 && (this.hanging -= dt) <= 0 && act.name !== "sleep") this.tell(say.HUNG, true);
    this.quiet += dt; this.here += dt; this.spoke += dt;
    this.energy = clamp(this.energy + (act.name === "sleep" ? 0.02 : -0.0032) * dt, 0, 1);
    this.temper = Math.max(0, this.temper - dt * 0.018);
    this.touches = Math.max(0, this.touches - dt * 0.22);
    this.purr = act.name === "petted" ? 1 : toward(this.purr, 0, 0.8, dt);
    if (this.here > 600) this.earn("still");
    if ((act.left -= dt) < 0) { if (act.then) act.then(); else this.next(); }
    if (this.spoke > 17 && this.act.name !== "sleep" && Math.random() < dt * 0.08) this.tell(this.words());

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
      const most = goal.speed > 2 ? 9 : 2.6, by = clamp(turn * (1 - Math.exp(-dt * (goal.speed > 2 ? 12 : 5))), -most * dt, most * dt);
      root.turn += by;
      // First he turns, then he goes: nearly on the spot while it's behind him.
      const k = clamp(Math.cos(turn), 0, 1) ** 2;
      root.x += (dx / far) * go * k; root.z += (dz / far) * go * k;
      this.steps += (go * k) / 0.52 + (Math.abs(by) / ROUND) * (1 - k);
      this.way = toward(this.way, Math.sign(turn) * (1 - k), 9, dt);
      this.turning = false; this.spin = by / Math.max(dt, 1e-4);
    } else {
      const turn = Math.atan2(Math.sin(goal.turn - root.turn), Math.cos(goal.turn - root.turn));
      if (Math.abs(turn) > 0.35) this.turning = true;
      if (this.turning) {
        // He stands up, goes round on his paws, and sits down again.
        const up = clamp((this.joints.pelvis[1] - 0.38) / 0.12, 0, 1);
        this.spin = toward(this.spin, Math.sign(turn) * Math.min(1.8, Math.abs(turn) * 2.6 + 0.2) * up, 9, dt);
        const by = clamp(this.spin * dt, -Math.abs(turn), Math.abs(turn));
        root.turn += by;
        this.steps += Math.abs(by) / ROUND;
        if (Math.abs(turn) < 0.03) this.turning = false;
      } else {
        this.spin = 0;
        root.turn += turn * (1 - Math.exp(-dt * 2.6));
      }
      this.way = toward(this.way, this.turning ? clamp(this.spin / 0.8, -1, 1) : 0, 9, dt);
    }

    ease(this.joints, POSES[moving || this.turning ? "stand" : this.act.pose], 1 - Math.exp(-dt * (this.act.name === "scared" ? 14 : 4.6)));
    this.act.each?.(dt, t);
    const j = clone(this.joints);
    if (moving) walk(j, this.steps, Math.min(1.7, 0.7 + goal.speed * 0.3) * (1 - Math.abs(this.way)));
    if (Math.abs(this.way) > 0.01) pivot(j, this.steps, this.way);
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
    if (Math.abs(this.near - this.toNear) < 0.002) this.near = this.toNear; // the room can be kept again
    const mode = this.act.look ?? "mouse";
    const head = place(j.head, root);
    const target: V3 = mode === "you" ? look.eye : mode === "mug" ? [look.mug.at[0], 0.1, look.mug.at[2]] : mode === "crab" ? [look.crab.at[0], 0.12, look.crab.at[2]]
      : mode === "off" || !mouse.here ? [head[0] + Math.sin(root.turn + Math.sin(t * 0.23) * 0.7) * 2, head[1] - 0.12 + Math.sin(t * 0.17) * 0.12, head[2] + Math.cos(root.turn + Math.sin(t * 0.23) * 0.7) * 2]
      : [mouse.x * wide * 0.72, 0.50 + mouse.y * 0.72, 1.6];
    const d: V3 = [target[0] - head[0], target[1] - head[1], target[2] - head[2]], len = Math.hypot(...d);
    const to = Math.atan2(d[0], d[2]) - root.turn, turned = Math.atan2(Math.sin(to), Math.cos(to));
    const yaw = root.turn + (Math.abs(turned) > 2.3 ? 0 : clamp(turned, -1.25, 1.25) * 0.8);
    const pitch = clamp(-Math.atan2(d[1], Math.hypot(d[0], d[2])) * 0.75, -0.45, 0.5) * (this.act.name === "sleep" ? 0 : 1) + j.pitch;
    const quick = (this.act.name === "hunt" ? 8 : 3) * this.tempo ** 3;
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
    // Each ear turns to what it hears, stays there, and flicks now and then.
    const [left, right] = this.ears.map((e) => {
      if ((e.turn -= dt) < 0) { e.goal = between(-0.14, 0.14); e.turn = between(0.7, 4.5); }
      if ((e.next -= dt) < 0) { e.flick = 0.4; e.next = between(2.5, 12); }
      e.at = toward(e.at, e.goal, 5, dt);
      e.flick = Math.max(0, e.flick - dt);
      return e.at + Math.sin((0.4 - e.flick) * 38) * e.flick * 1.1;
    });
    look.ears = [-0.1 + left, 0.1 + right, this.eyes.back, this.eyes.back];

    const asleep = this.act.name === "sleep";
    look.breath = Math.sin(t * (asleep ? 1.25 : 1.9)) * (asleep ? 0.0085 : 0.0045) + Math.sin(t * 150) * 0.0006 * this.purr;
    this.puff = toward(this.puff, 0, 0.7, dt);
    look.puff = this.puff;

    // The camera, and what happens when he comes to it.
    const n = this.near * this.near * (3 - 2 * this.near);
    look.eye = [head[0] * n * 0.6, 0.78 + n * 0.17, 3.7 - n * 1.0];
    look.at = [head[0] * n * 0.95, 0.50 + n * 0.42 - clamp(1.1 - wide, 0, 0.5) * 0.6, 0];
    // On a narrow screen he stands a little further away.
    look.zoom = (4.1 + n * 7.2) * clamp(wide / 0.95, 0.68, 1);
    this.narrow = wide < 1;
    this.host(dt, page, wide);
    return look;
  }
}

const KINDS: Record<keyof typeof say.VISITORS, Kind> = {
  rusty: { size: 0.95, skull: 1.02, coat: [0.215, 0.078, 0.020], iris: [0.75, 1.5, 0.8], tabby: 1 },
  dolly: { size: 1.02, skull: 1, coat: [0.070, 0.074, 0.088], iris: [0.5, 1.1, 4.5], tabby: 0 },
  pid: { size: 0.56, skull: 1.3, coat: [0.0056, 0.0051, 0.005], iris: [0.45, 1.05, 5.5], tabby: 0 },
};

/** A cat that was spawned: comes in, stays for a while, and ends. */
export class Guest extends Binx {
  who: say.Visitor;
  gone = false;
  private leaving = false; // it crashed

  constructor(speak: (text: string) => void, name: keyof typeof say.VISITORS, calm: boolean, narrow: boolean) {
    super(speak, () => {}, calm, KINDS[name]);
    this.who = say.VISITORS[name];
    this.root.x = -3.5;
    this.root.z = 0.3;
    this.root.turn = Math.PI / 2;
    this.look.yaw = Math.PI / 2;
    this.mood = name === "pid" ? "playful" : "curious";
    this.goal = { x: narrow ? -0.56 : -0.98, z: 0.2, turn: 0.55, speed: name === "pid" ? 1.25 : 0.8 };
    this.go({ name: "walk", left: 9, pose: "stand", look: "off", each: () => { if (this.still()) this.act.left = 0; }, end: () => this.tell(this.who.came, true) });
  }

  protected begin() { this.memory = { trust: 20, treats: 0, visits: 0, deeds: [], when: {}, gift: true }; }
  protected keep() {}
  earn() {}
  protected drop() {}
  protected words() { return this.who.idle; }

  protected next() {
    if (this.here > 60) return this.leaves();
    const p = Math.random();
    if (p < 0.3) return this.groom();
    if (p < 0.42) return this.go({ name: "stretch", left: 3.4, pose: "stretch", eyes: { open: 0.25 } });
    this.go({ name: "sit", left: between(5, 10), pose: p < 0.7 ? "sit" : "loaf", look: any(["mouse", "off", "you"]) });
  }

  touch() { this.tell(this.who.touched); this.slowBlink = 1; this.trusts(); }
  private trusts() { this.go({ name: "petted", left: 3, pose: "sit", look: "you", eyes: { open: 0.3 } }); }

  /** 0: whole; 1: nothing left of him. */
  crash = 0;
  private since = 0;

  leaves() {
    if (this.leaving) return;
    this.leaving = true;
    // Stands still in the middle of whatever it was, and goes to pieces.
    this.go({ name: "crash", left: 99, pose: this.act.pose, look: "you", eyes: { open: 1.05, pupil: 1, back: 0.6 } });
  }
  get crashing() { return this.leaving; }

  update(dt: number, t: number, wide: number): Look {
    if (!this.leaving) return super.update(dt, t, wide);
    this.since += dt;
    this.crash = clamp((this.since - 0.15) / 2.1, 0.001, 1);
    if (this.crash === 1) this.gone = true;
    return this.since < 0.5 ? super.update(dt, t, wide) : this.look;
  }
}
