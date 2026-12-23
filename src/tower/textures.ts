import { CanvasTexture, SRGBColorSpace } from "three";

type Pen = CanvasRenderingContext2D;
const tau = Math.PI * 2;

// Each object gets the same hand-drawn markings when the visitor comes back.
export function dice(seed: number) {
  return () =>
    (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
}
export function paint(w: number, h: number, draw: (p: Pen) => void) {
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const p = canvas.getContext("2d")!;
  draw(p);
  const tex = new CanvasTexture(canvas);
  tex.colorSpace = SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function circle(p: Pen, r: number) {
  p.beginPath();
  p.arc(0, 0, r, 0, tau);
  p.stroke();
}
function star(p: Pen, count: number, r: number, inner: number, fill = false) {
  p.beginPath();
  for (let i = 0; i < count * 2; i++) {
    const a = (i * Math.PI) / count,
      radius = i % 2 ? inner : r;
    p.lineTo(Math.sin(a) * radius, Math.cos(a) * radius);
  }
  p.closePath();
  if (fill) p.fill();
  else p.stroke();
}

// Engraved compass roses, degree scales and constellations on the desk and book.
function dial(p: Pen, r: number, ink: string, points = 8) {
  p.save();
  p.scale(r / 200, r / 200);
  p.lineWidth = 2;
  p.strokeStyle = ink;
  p.fillStyle = ink;
  for (const n of [26, 31, 83, 125, 137, 168, 191, 198]) circle(p, n);
  star(p, points, 181, 59);
  star(p, points, 134, 62);
  star(p, points / 2, 74, 11, true);
  for (let i = 0; i < 120; i++) {
    p.rotate(tau / 120);
    const h = i % 10 === 0 ? 21 : i % 5 === 0 ? 14 : 6;
    p.fillRect(-1, 190 - h, 2, h);
    if (i % 15 === 0) {
      p.save();
      p.translate(0, 151);
      circle(p, 12);
      star(p, 4, 9, 3, true);
      p.restore();
      p.beginPath();
      p.arc(0, 100, 37, Math.PI * 0.04, Math.PI * 0.96);
      p.stroke();
    }
    if (i % 5 === 0) {
      p.save();
      p.translate(0, 102);
      star(p, 4, 5, 2, true);
      p.restore();
    }
  }
  p.restore();
}
export const halo = (power = 1) =>
  paint(128, 128, (p) => {
    const g = p.createRadialGradient(64, 64, 0, 64, 64, 64);
    for (const [stop, a] of [
      [0, 1],
      [0.1, 0.82],
      [0.28, 0.45],
      [0.5, 0.17],
      [0.78, 0.033],
      [1, 0],
    ])
      g.addColorStop(stop, "rgba(255,255,255," + a ** power + ")");
    p.fillStyle = g;
    p.fillRect(0, 0, 128, 128);
  });
export const glint = () =>
  paint(64, 64, (p) => {
    p.translate(32, 32);
    p.fillStyle = "#fff";
    star(p, 4, 31, 3.5, true);
    p.rotate(Math.PI / 4);
    star(p, 4, 12, 3, true);
  });
export const sigil = (ink: string) =>
  paint(768, 768, (p) => {
    p.translate(384, 384);
    p.shadowColor = ink;
    p.shadowBlur = 10;
    dial(p, 370, ink);
  });

export function walnut() {
  const random = dice(421);
  return paint(2048, 1024, (p) => {
    for (let j = 0; j < 14; j++) {
      const y = j * 74,
        offset = random() * 1000;
      p.fillStyle = ["#633428", "#532f27", "#603426", "#643526"][j % 4];
      p.fillRect(0, y, 2048, 74);
      for (let i = 0; i < 156; i++) {
        const start = random() * 74,
          freq = random() * 0.002 + 0.003;
        p.strokeStyle =
          random() > 0.4 ? "rgba(28,7,10,.22)" : "rgba(252,182,99,.15)";
        p.lineWidth = random() * 1.6;
        p.beginPath();
        for (let x = 0; x <= 2064; x += 16)
          p.lineTo(
            x,
            y +
              start +
              Math.sin((x + offset) * freq) * 4 +
              Math.sin((x - offset) * 0.024) * 0.85 +
              random() * 0.8,
          );
        p.stroke();
      }
      p.fillStyle = "#25171ace";
      p.fillRect(0, y, 2048, 2);
      p.fillStyle = "#ffb55e40";
      p.fillRect(0, y + 2, 2048, 1.6);
    }
    for (let i = 0; i < 4000; i++) {
      p.fillStyle = random() > 0.5 ? "#130e1e37" : "#ffdca41e";
      p.fillRect(
        random() * 2048,
        random() * 1024,
        random() * 20,
        random() * 1.8,
      );
    }
    for (const y of [62, 72, 910, 916]) {
      p.fillStyle = "#da965780";
      p.fillRect(0, y, 2048, 2.5);
    }
  });
}

export function manuscript(left: boolean) {
  const rand = dice(left ? 899 : 24);
  return paint(512, 640, (p) => {
    const g = p.createLinearGradient(0, 0, 512, 0);
    for (const [u, c] of [
      [0, "#875032"],
      [0.025, "#c78948"],
      [0.14, "#ffdb91"],
      [0.56, "#ffe9a8"],
      [0.8, "#eeba71"],
      [1, "#77412a"],
    ] as const)
      g.addColorStop(left ? u : 1 - u, c);
    p.fillStyle = g;
    p.fillRect(0, 0, 512, 640);
    for (let j = 0; j < 22000; j++) {
      p.fillStyle = rand() > 0.5 ? "#602e1712" : "#fff4c818";
      p.fillRect(rand() * 512, rand() * 640, rand() * 6, rand() * 3);
    }
    const ink = "#633420";
    p.strokeStyle = ink;
    p.lineWidth = 3;
    p.strokeRect(25, 25, 462, 590);
    p.strokeRect(32, 32, 448, 576);
    for (const x of [51, 461])
      for (const y of [50, 590]) {
        p.save();
        p.translate(x, y);
        p.fillStyle = "#9a482c";
        star(p, 4, 23, 7, true);
        circle(p, 12);
        p.restore();
      }
    p.save();
    p.translate(256, left ? 244 : 412);
    dial(p, left ? 157 : 146, left ? "#7c3029" : "#3f3556", left ? 8 : 12);
    p.restore();
    // Miniature columns of pen strokes (no raster text or remote typeface).
    for (let i = 0; i < 7; i++) {
      p.strokeStyle = i % 4 === 0 ? "#a13d23" : ink;
      p.lineWidth = 3;
      const y = (left ? 435 : 86) + i * 21;
      for (let x = 68; x < 412 - (i % 3) * 20; ) {
        const w = 10 + rand() * 26;
        p.beginPath();
        p.moveTo(x, y + 4);
        for (let j = 0; j < w; j += 5) p.lineTo(x + j, y + rand() * 13 - 9);
        p.stroke();
        x += w + rand() * 13;
      }
    }
    p.fillStyle = "#9c3622";
    for (const x of [120, 204, 308, 392]) {
      p.save();
      p.translate(x, left ? 66 : 580);
      star(p, 4, 12, 3, true);
      p.restore();
    }
  });
}

export function sphereMap() {
  // A small painted studio environment keeps the brass legible on low power GPUs.
  return paint(512, 256, (p) => {
    const g = p.createLinearGradient(0, 0, 0, 256);
    for (const [t, c] of [
      [0, "#11132a"],
      [0.23, "#4b689b"],
      [0.42, "#927966"],
      [0.47, "#241329"],
      [0.62, "#4e2114"],
      [1, "#0d1226"],
    ] as const)
      g.addColorStop(t, c);
    p.fillStyle = g;
    p.fillRect(0, 0, 512, 256);
    for (const x of [9, 33, 112, 133, 254, 310, 398, 405, 452, 490]) {
      p.fillStyle = x % 2 ? "#ffd08a" : "#c3dfff";
      p.fillRect(x, 30 + (x % 5) * 5, (x % 9) + 3, 95);
    }
  });
}
