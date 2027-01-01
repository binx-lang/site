import { DEEDS } from "./lines";

/** A frame on the wall: its middle and size, in the room's own measure. */
export type Frame = { id: string; x: number; y: number; w: number; h: number };

// The big golden one is for the honour that is hardest to get.
const SPOTS: Record<string, [number, number, number, number]> = {
  tolerated: [-2.2, 1.3, 0.8, 0.58],
  boop: [-1.44, 1.49, 0.5, 0.35], meow: [-1.4, 1.1, 0.5, 0.35],
  dealer: [1.08, 1.5, 0.5, 0.35], disturber: [1.05, 1.11, 0.5, 0.35],
  still: [1.68, 1.47, 0.5, 0.35], gift: [1.7, 1.08, 0.5, 0.35],
  parent: [2.31, 1.5, 0.5, 0.35], sudo: [2.28, 1.11, 0.5, 0.35],
};
const TALL: typeof SPOTS = {
  tolerated: [0, 2.0, 0.86, 0.62],
  boop: [-0.98, 2.14, 0.44, 0.31], meow: [0.98, 2.14, 0.44, 0.31],
  dealer: [-0.98, 1.79, 0.44, 0.31], disturber: [0.98, 1.79, 0.44, 0.31],
  still: [-0.98, 1.44, 0.44, 0.31], gift: [0.98, 1.44, 0.44, 0.31],
  parent: [-0.98, 1.09, 0.44, 0.31], sudo: [0.98, 1.09, 0.44, 0.31],
};

/** Where each one hangs, on a screen this much wider than tall. */
export function frames(wide: number): Frame[] {
  const tall = wide < 1.2, k = tall ? 1 : Math.min(1, wide / 2.05);
  return Object.entries(tall ? TALL : SPOTS).map(([id, [x, y, w, h]]) => ({ id, x: x * k, y, w: w * k, h: h * k }));
}

const WIDE = 3072, HIGH = 1024, UNIT = 512; // six wide, two high, from 0.9 up

/** The wall as a picture: a frame for each deed, a nail where one is missing. */
export function paint(deeds: string[], wide: number): HTMLCanvasElement {
  const c = document.createElement("canvas"), g = c.getContext("2d")!;
  c.width = WIDE;
  c.height = HIGH;
  for (const f of frames(wide)) {
    const w = f.w * UNIT, h = f.h * UNIT;
    g.save();
    g.translate((f.x + 3) * UNIT, (2.9 - f.y) * UNIT);
    if (deeds.includes(f.id)) certificate(g, w, h, f.id);
    else nail(g, h);
    g.restore();
  }
  return c;
}

function nail(g: CanvasRenderingContext2D, h: number) {
  const y = -h * 0.42;
  g.fillStyle = "rgba(0,0,20,.35)";
  g.beginPath(); g.ellipse(2.5, y + 6, 2.5, 7, -0.3, 0, 7); g.fill();
  g.fillStyle = "#c9cbd6";
  g.beginPath(); g.arc(0, y, 3.4, 0, 7); g.fill();
}

export function pawPrint(g: CanvasRenderingContext2D, x: number, y: number, r: number) {
  g.beginPath();
  g.ellipse(x, y + r * 0.35, r * 0.62, r * 0.5, 0, 0, 7);
  g.fill();
  for (const [dx, dy] of [[-0.72, -0.12], [-0.27, -0.55], [0.27, -0.55], [0.72, -0.12]]) {
    g.beginPath();
    g.ellipse(x + dx * r, y + dy * r, r * 0.21, r * 0.29, dx * 0.4, 0, 7);
    g.fill();
  }
}

function certificate(g: CanvasRenderingContext2D, w: number, h: number, id: string) {
  const grand = id === "tolerated", b = w * (grand ? 0.075 : 0.06);
  const box = (d: number) => [-w / 2 + d, -h / 2 + d, w - 2 * d, h - 2 * d] as const;
  // The frame, with its shadow: the window is to the left.
  g.save();
  g.shadowColor = "rgba(4,8,32,.75)";
  g.shadowBlur = 26;
  g.shadowOffsetX = 12;
  g.shadowOffsetY = 16;
  const metal = g.createLinearGradient(-w / 2, -h / 2, w / 2, h / 2);
  const tones = grand ? ["#fbe7a3", "#c8942f", "#f6d77f", "#8f6117", "#e2b551"]
    : ["boop", "gift", "still", "sudo"].includes(id) ? ["#8a5a33", "#5a3519", "#7d4f2b", "#3f2411", "#6b4223"] : ["#e9cf8b", "#a97c2c", "#dcb764", "#7c5516", "#c39a45"];
  tones.forEach((t, i) => metal.addColorStop(i / 4, t));
  g.fillStyle = metal;
  g.fillRect(...box(0));
  g.restore();
  g.lineWidth = 2;
  g.strokeStyle = "rgba(255,245,210,.55)";
  g.strokeRect(...box(2));
  g.strokeStyle = "rgba(40,20,0,.55)";
  g.strokeRect(...box(b * 0.55));
  g.strokeStyle = "rgba(255,240,200,.4)";
  g.strokeRect(...box(b * 0.55 + 2));
  if (grand) {
    // Carved beads, and a paw at the top.
    g.fillStyle = "rgba(90,55,10,.6)";
    for (let x = -w / 2 + b; x < w / 2 - b * 0.5; x += b * 0.62) for (const y of [-h / 2 + b * 0.28, h / 2 - b * 0.28]) { g.beginPath(); g.arc(x, y, b * 0.13, 0, 7); g.fill(); }
    for (let y = -h / 2 + b; y < h / 2 - b * 0.5; y += b * 0.62) for (const x of [-w / 2 + b * 0.28, w / 2 - b * 0.28]) { g.beginPath(); g.arc(x, y, b * 0.13, 0, 7); g.fill(); }
  }

  const paper = g.createLinearGradient(0, -h / 2, 0, h / 2);
  paper.addColorStop(0, "#efe3c4");
  paper.addColorStop(1, "#dccb9f");
  g.fillStyle = paper;
  g.fillRect(...box(b));
  g.strokeStyle = "rgba(60,35,10,.5)";
  g.strokeRect(...box(b));
  g.strokeStyle = "#8c6d2f";
  g.lineWidth = 1.6;
  g.strokeRect(...box(b * 1.42));
  g.lineWidth = 0.8;
  g.strokeRect(...box(b * 1.62));

  g.textAlign = "center";
  g.fillStyle = "#6e5422";
  g.font = `600 ${h * 0.068}px Georgia, serif`;
  g.letterSpacing = `${h * 0.02}px`;
  g.fillText("CERTIFICATE", 0, -h * 0.215);
  g.letterSpacing = "0px";
  g.fillStyle = "#231a10";
  const words = DEEDS[id][0].split(" "), room = w - b * 4.2;
  let size = h * 0.15;
  const fit = () => {
    g.font = `italic 700 ${size}px Georgia, serif`;
    const lines = [""];
    for (const word of words) {
      const line = `${lines[lines.length - 1]} ${word}`.trim();
      if (g.measureText(line).width > room && lines[lines.length - 1]) lines.push(word); else lines[lines.length - 1] = line;
    }
    return lines;
  };
  let lines = fit();
  while ((lines.length > 2 || lines.some((l) => g.measureText(l).width > room)) && size > 10) { size *= 0.94; lines = fit(); }
  lines.forEach((l, i) => g.fillText(l, 0, -h * (lines.length > 1 ? 0.055 : 0.0) + i * size * 1.08));

  // Signed, and sealed with wax.
  g.fillStyle = "#1d1a22";
  pawPrint(g, -w * 0.2, h * 0.255, h * 0.058);
  g.strokeStyle = "rgba(60,40,15,.7)";
  g.beginPath(); g.moveTo(-w * 0.31, h * 0.335); g.lineTo(-w * 0.09, h * 0.335); g.stroke();
  const sx = w * 0.24, sy = h * 0.245, r = h * 0.095, wax = g.createRadialGradient(sx - r * 0.4, sy - r * 0.4, r * 0.1, sx, sy, r * 1.1);
  wax.addColorStop(0, "#e2564c");
  wax.addColorStop(1, "#7d1512");
  g.fillStyle = wax;
  g.beginPath();
  for (let i = 0; i <= 40; i++) { const a = (i / 40) * Math.PI * 2, q = r * (1 + 0.055 * Math.sin(a * 9)); g.lineTo(sx + Math.cos(a) * q, sy + Math.sin(a) * q); }
  g.fill();
  g.fillStyle = "rgba(70,8,8,.75)";
  pawPrint(g, sx, sy, r * 0.5);
}
