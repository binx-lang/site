// The shop that the console on the home page looks at: a café with 1,200 visitors, worked
// out second by second, for as long as somebody watches. Every visitor is one of their own
// here: they look at the menu, some buy, and who buys waits for the payment service, which
// says nothing for a while. What the screen shows is counted from that, and written as
// `binx top` writes it (src/top.rs of the compiler).

// Seconds since the shop started.
const SILENT = [12, 26]; // the payment service says nothing between these two
const BROKEN = [17, 20]; // and some visitors open a page with a mistake between these

const TERMINAL = 45; // its height in lines
export const ROWS = TERMINAL - 1;

const KB = 1024;
const MB = 1024 * 1024;

type Visitor = {
  id: number;
  next: number; // when they ask for something again, in ms; or Infinity while they wait
  paying: number; // since when they wait for the payment service, in ms; or -1
};

// How long answers took: in steps of an eighth, as `binx top` keeps them.
class Times {
  steps: number[] = Array(360).fill(0);
  count = 0;
  slowest = 0;

  add(ns: number) {
    this.steps[Math.floor(Math.log2(ns) * 8)]++;
    this.count++;
    this.slowest = Math.max(this.slowest, ns);
  }

  merge(other: Times) {
    other.steps.forEach((n, i) => (this.steps[i] += n));
    this.count += other.count;
    this.slowest = Math.max(this.slowest, other.slowest);
  }

  // What `part` of them took at most.
  within(part: number) {
    let left = Math.ceil(this.count * part);
    for (let i = 0; i < this.steps.length; i++) {
      left -= this.steps[i];
      if (left <= 0) return Math.min(2 ** ((i + 1) / 8), this.slowest);
    }
    return this.slowest;
  }
}

type Look = { rss: number; held: number; processes: number; started: number; crashed: number; mem: Map<string, number> };

export class Shop {
  second = -1;
  private visitors: Visitor[] = [];
  private wanted = 1200;
  private nextId = 2;
  private receipts = 0;
  private sending = false;
  private crashes = 0;
  private crashedAt = 0;
  private highest = 0;
  private started = 4;
  private rss = 5.2 * MB;
  private minutes: Times[] = [];
  private looks: Look[] = [];
  private seed: number;

  constructor(seed = 11) {
    this.seed = seed;
  }

  // The same numbers every time for the same seed, so that a moment can be found again.
  private random() {
    this.seed = (this.seed + 0x6d2b79f5) | 0;
    let t = Math.imul(this.seed ^ (this.seed >>> 15), 1 | this.seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }

  private between(a: number, b: number) {
    return a + (b - a) * this.random();
  }

  // One second goes by.
  tick() {
    this.second++;
    const from = (this.second - 1) * 1000;
    const now = this.second * 1000;
    const minute = Math.floor(this.second / 60);
    while (this.minutes.length <= minute) this.minutes.push(new Times());
    const times = this.minutes[minute];

    // The first come in within some seconds; later, people come and go.
    if (this.second > 20 && this.second % 3 === 0) {
      this.wanted = Math.round(Math.min(1290, Math.max(1120, this.wanted + this.between(-9, 9))));
    }
    const most = this.second < 4 ? Math.round((this.wanted * (this.second * 1000 + 250)) / 2750) : this.wanted;
    while (this.visitors.length < Math.min(most, this.wanted)) {
      // (The first one takes its number from another thread's.)
      const id = this.started === 4 ? 2049 : this.nextId === 2049 ? ++this.nextId : this.nextId++;
      this.visitors.push({ id, next: now + this.between(0, 900) * (this.second ? 1 : 0), paying: -1 });
      this.started++;
    }
    for (let i = this.visitors.length - 1; i >= 0 && this.visitors.length > this.wanted; i--) {
      if (this.visitors[i].paying < 0 && this.random() < 0.05) this.visitors.splice(i, 1);
    }
    this.highest = Math.max(this.highest, this.visitors.length);

    const silent = now > SILENT[0] * 1000 && now <= SILENT[1] * 1000;
    const broken = now > BROKEN[0] * 1000 && now <= BROKEN[1] * 1000;
    for (const v of this.visitors) {
      if (v.paying >= 0 && !silent) {
        // The service is back (or was never away): paid, and a receipt to send.
        const took = Math.max(from - v.paying, 0) + this.between(12.5, 17);
        times.add(took * 1e6);
        this.receipts++;
        v.paying = -1;
        v.next = now + this.between(400, 2600);
      }
      while (v.next <= now) {
        const at = v.next;
        times.add(2 ** this.between(9.7, 12.6) * (this.random() < 0.06 ? this.between(3, 9) : 1));
        if (broken && v.id % 240 === 0 && this.random() < 0.9) {
          this.crashes++;
          this.crashedAt = now;
          this.started++;
        }
        if (this.random() < 1 / 25) {
          const ready = at + this.between(12.5, 17);
          if (silent || ready > now) {
            v.paying = at;
            v.next = Infinity;
            break;
          }
          times.add((ready - at) * 1e6);
          this.receipts++;
        }
        v.next = at + this.between(400, 2600);
      }
    }

    // One receipt after the other, 15 ms each.
    const sent = Math.min(this.receipts, 62);
    this.receipts -= sent;
    this.sending = sent > 0 && (this.receipts > 0 || this.random() < 0.45);

    this.tell();
    const waiting = this.waiting().length;
    const full = Math.min(1, this.visitors.length / 1200);
    this.rss = Math.max(this.rss, (5.2 + 6.1 * full + 0.9 * Math.min(1, this.second / 30) * full + waiting * 0.0009) * MB);
    if (this.second % 60 === 0) {
      this.looks.push({ rss: this.rss, held: this.held(), processes: this.processes(), started: this.started, crashed: this.crashes, mem: this.memory() });
      if (this.looks.length > 31) this.looks.shift();
    }
  }

  private waiting() {
    return this.visitors.filter((v) => v.paying >= 0);
  }

  private processes() {
    return this.visitors.length + 4;
  }

  private memory() {
    const waiting = this.waiting().length;
    return new Map([
      ["serve_conn", this.visitors.length * 4288 + waiting * 1550],
      ["main", 5320],
      ["mailer", this.sending ? 544 : 512],
      ["watch_stop", 544],
      ["watch_limits", 512],
    ]);
  }

  private held() {
    return [...this.memory().values()].reduce((a, b) => a + b, 0);
  }

  // Which of the four moments of the story it is (top-story.ts). It only goes forward.
  moment = 0;

  private tell() {
    const waiting = this.waiting().length;
    if (this.moment === 0 && waiting > 20) this.moment = 1;
    if (this.moment === 1 && this.crashes > 0) this.moment = 2;
    if (this.moment === 2 && waiting <= 20) this.moment = 3;
  }

  // The screen of this second, line by line.
  screen(): string[] {
    const now = this.second * 1000;
    const waiting = this.waiting();
    const processes = this.processes();
    const mem = this.memory();
    const then = this.second >= 60 ? this.looks[0] : undefined;
    const lines = [
      `cafe (pid 48213)   up ${age(now)}   8 threads`,
      `${thousands(processes)} processes: ${this.sending ? "1 receiving, 1 sleeping" : "2 receiving"}, ${thousands(processes - 2)} network`,
      `memory: ${size(this.held())} held by processes, ${size(this.rss)} used by the program in all`,
    ];

    if (then) {
      const minutes = Math.min(30, Math.floor(this.second / 60));
      const row = (what: string, a: string, b: string, c: string) => left(what, 24) + right(a, 14) + right(b, 14) + right(c, 14);
      const sizes = (what: string, a: number, b: number) => row(what, size(a), size(b), grown(a, b));
      const numbers = (what: string, a: number, b: number) =>
        row(what, thousands(a), thousands(b), a === b ? "same" : (b > a ? "+" : "") + thousands(b - a));
      lines.push(
        "",
        row(minutes === 1 ? "LAST MINUTE" : `LAST ${minutes} MINUTES`, "THEN", "NOW", "CHANGE"),
        sizes("memory in all", then.rss, this.rss),
        sizes("held by processes", then.held, this.held()),
        numbers("processes", then.processes, processes),
        numbers("started", then.started, this.started),
        numbers("crashed", then.crashed, this.crashes),
        numbers("stopped", 0, 0),
      );
    }

    if (this.crashes) {
      const ago = now - this.crashedAt;
      const row = (a: string, b: string, c: string, d: string) => `${left(a, 34)}${right(b, 9)}  ${left(c, 14)}  ${d}`;
      lines.push("", row("CRASHED", "TIMES", "LAST", "WHERE"));
      lines.push(row("list index out of bounds", thousands(this.crashes), ago < 1000 ? "just now" : `${age(ago)} ago`, "cart.bx:12"));
    }

    lines.push(
      "",
      left("PLACES", 24) + right("IN USE", 12) + right("MOST", 12) + right("HIGHEST", 12) + right("TURNED AWAY", 13),
      left("web server, port 3100", 24) + right(thousands(this.visitors.length), 12) + right("786,432", 12) + right(thousands(this.highest), 12) + right("0", 13),
      left("uploads in memory", 24) + right("0 B", 12) + right("4.00 GB", 12),
      left("answers on their way", 24) + right("0 B", 12) + right("4.00 GB", 12),
    );

    lines.push("", left("ANSWERS", 24) + ["HOW MANY", "50% IN", "95% IN", "99% IN", "SLOWEST"].map((t) => right(t, 12)).join(""));
    const answers = (when: string, minutes: Times[]) => {
      const t = new Times();
      minutes.forEach((m) => t.merge(m));
      const cells = [thousands(t.count), ...[0.5, 0.95, 0.99, 1].map((p) => quick(t.within(p)))];
      lines.push(left(when, 24) + cells.map((c) => right(c, 12)).join(""));
    };
    const whole = Math.floor(this.second / 60);
    if (this.second >= 120) answers("last minute", this.minutes.slice(whole - 1, whole));
    if (this.second < 31 * 60) answers("since the start", this.minutes);
    else answers("last 30 minutes", this.minutes.slice(whole - 30, whole));

    if (waiting.length) {
      const first = waiting.reduce((a, b) => (b.paying < a.paying ? b : a));
      lines.push(
        "",
        left("WAITING FOR A SERVER", 34) + right("PROCESSES", 12) + right("LONGEST", 12) + "  BY PROCESS",
        left("payments.localhost:4430", 34) + right(thousands(waiting.length), 12) + right(wait(Math.round(now - first.paying) + 3), 12) + `  ${first.id} (serve_conn)`,
      );
    }

    lines.push("", left("STARTED IN", 34) + right("PROCESSES", 12) + right("MEMORY", 12) + right("CHANGE", 14));
    for (const [name, bytes] of [...mem].sort((a, b) => b[1] - a[1])) {
      const count = name === "serve_conn" ? this.visitors.length : 1;
      lines.push(left(name, 34) + right(thousands(count), 12) + right(size(bytes), 12) + right(then ? grown(then.mem.get(name) ?? 0, bytes) : "-", 14));
    }

    lines.push(
      "",
      left("NAMED CHANNEL", 24) + right("WAITING MESSAGES", 18) + right("LIMIT", 10) + "  RECEIVERS WAITING",
      left("receipts", 24) + right(String(this.receipts), 18) + right("none", 10) + `  ${this.sending ? 0 : 1}`,
    );

    // The biggest processes fill what is left of the terminal.
    const room = Math.max(3, TERMINAL - lines.length - 6);
    const all = this.visitors.map((v) => ({ id: v.id, bytes: (v.paying >= 0 ? 5838 : 4288) + (v.id === 2049 ? 110 : 0), what: "serve_conn" }));
    all.push({ id: 1, bytes: 5320, what: "main" });
    all.sort((a, b) => b.bytes - a.bytes || a.id - b.id);
    const row = (id: string, state: string, bytes: string, what: string) => `${right(id, 8)}  ${left(state, 10)}${right(bytes, 12)}  ${what}`;
    lines.push("", `${left(row("ID", "STATE", "MEMORY", "FUNCTION"), 58)}  NAME`);
    for (const p of all.slice(0, room)) lines.push(row(String(p.id), "network", size(p.bytes), p.what));
    lines.push(`   ... and ${thousands(processes - Math.min(room, all.length))} more (the most memory first; \`--all\` shows every one)`);
    lines.push("", "(refreshed every second; Ctrl-C to quit)");
    return lines;
  }
}

// ================================================================ as binx top writes them

const left = (t: string, n: number) => t.padEnd(n);
const right = (t: string, n: number) => t.padStart(n);
const thousands = (n: number) => String(n).replace(/\B(?=(\d{3})+$)/g, ",");

function size(b: number): string {
  if (b < KB) return `${Math.round(b)} B`;
  return b < MB ? `${(b / KB).toFixed(1)} KB` : `${(b / MB).toFixed(1)} MB`;
}

const grown = (from: number, to: number) => (from === to ? "same" : `${to > from ? "+" : "-"}${size(Math.abs(to - from))}`);

export function age(ms: number): string {
  const s = Math.floor(ms / 1000);
  if (s < 60) return `${s}s`;
  return s < 3600 ? `${Math.floor(s / 60)}m ${s % 60}s` : `${Math.floor(s / 3600)}h ${Math.floor(s / 60) % 60}m`;
}

const wait = (ms: number) => (ms < 1000 ? `${ms} ms` : ms < 60_000 ? `${(ms / 1000).toFixed(1)} s` : age(ms));

function quick(ns: number): string {
  const short = (n: number, unit: string) => `${n < 10 ? n.toFixed(1) : n.toFixed(0)} ${unit}`;
  if (ns < 1e3) return `${Math.round(ns)} ns`;
  if (ns < 1e6) return short(ns / 1e3, "µs");
  return ns < 1e9 ? short(ns / 1e6, "ms") : wait(Math.round(ns / 1e6));
}
