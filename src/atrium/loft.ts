import * as T from "three";
import {
  basic,
  box,
  cast,
  group,
  mesh,
  metal,
  pillar,
  ring,
} from "./artifacts";
import { dice, halo, paint, sigil } from "./textures";

const floor = 7.62,
  center = -7.72,
  radius = 3.76;
export const telescope = new T.Vector3(0, floor + 1.94, center);
export const balcony = new T.Vector3(0, floor, center + radius);

// Panoramic glass between the landing and the ribs of the dome.
function stars() {
  return paint(2048, 512, (p) => {
    const random = dice(181);
    const gradient = p.createLinearGradient(0, 0, 0, 512);
    gradient.addColorStop(0, "#080723");
    gradient.addColorStop(0.48, "#222275");
    gradient.addColorStop(0.82, "#623caa");
    gradient.addColorStop(1, "#241840");
    p.fillStyle = gradient;
    p.fillRect(0, 0, 2048, 512);
    for (let i = 0; i < 180; i++) {
      const x = random() * 2048,
        y = 340 + 105 * Math.cos(x * 0.006) + 170 * (random() - 0.5);
      const glow = p.createRadialGradient(x, y, 0, x, y, 30 + random() * 150);
      glow.addColorStop(0, i % 3 ? "#45aeff28" : "#db7cff39");
      glow.addColorStop(1, "#6173f600");
      p.fillStyle = glow;
      p.fillRect(x - 180, y - 180, 360, 360);
    }
    for (let i = 0; i < 1550; i++) {
      const x = random() * 2048,
        y = random() * 512,
        r = random() ** 5 * 2.4 + 0.46;
      p.fillStyle = i % 3 ? "#d9eaff" : "#ffeac1";
      p.fillRect(x, y, r, r);
      if (i % 37 === 0) {
        p.fillRect(x - 5, y, 12, 1);
        p.fillRect(x, y - 6, 1, 15);
      }
    }
    p.lineWidth = 1.6;
    p.strokeStyle = "#98dfff99";
    p.fillStyle = "#ffffdf";
    for (const chain of [
      [
        [365, 224],
        [423, 193],
        [480, 260],
        [545, 121],
        [591, 166],
      ],
      [
        [660, 293],
        [721, 198],
        [836, 148],
        [886, 236],
        [843, 305],
        [721, 198],
      ],
      [
        [1097, 145],
        [1168, 161],
        [1212, 204],
        [1272, 197],
        [1329, 253],
        [1246, 307],
        [1212, 204],
      ],
      [
        [1460, 253],
        [1564, 117],
        [1592, 250],
        [1712, 185],
        [1742, 244],
      ],
    ]) {
      p.beginPath();
      for (const [x, y] of chain) {
        p.lineTo(x, y);
        p.fillRect(x - 3, y - 3, 6, 6);
      }
      p.stroke();
    }
  });
}

export function buildLoft(scene: T.Scene) {
  const fixed = group(scene),
    deck = group(fixed, 0, floor, center);
  const brass = metal("#edaa52", 0.48),
    bronze = metal("#915129", 0.42),
    blue = metal("#212753", 0.24),
    stone = metal("#675888", 0.08, 0.62),
    carpet = metal("#393a91", 0.06),
    gold = basic("#ffda86"),
    light = basic("#9cf9ff");
  const targets: T.Sphere[] = [];
  const glass = basic("#ffffff", stars());
  glass.side = T.BackSide;
  mesh(
    fixed,
    new T.CylinderGeometry(
      10.61,
      10.61,
      5.32,
      64,
      1,
      true,
      Math.PI - 0.94,
      1.88,
    ),
    glass,
    0,
    9.95,
  );
  for (let i = -3; i <= 3; i++) {
    if (!i) continue;
    const mullion = group(fixed);
    mullion.rotation.y = i * 0.312;
    pillar(mullion, blue, 9.96, 0.126, 0.126, 5.38, 0, -10.51, 8);
    pillar(mullion, brass, 9.96, 0.033, 0.033, 5.38, 0, -10.39, 6);
    for (const h of [7.42, 7.73, 12.35, 12.56])
      pillar(mullion, brass, h, 0.2, 0.2, 0.09, 0, -10.51, 8);
  }
  for (const y of [7.38, 12.46]) {
    const band = group(fixed, 0, y);
    band.rotation.set(-Math.PI / 2, 0, 0.63);
    mesh(band, new T.TorusGeometry(10.45, 0.104, 7, 48, 1.88), brass);
    mesh(
      band,
      new T.TorusGeometry(10.45, 0.025, 6, 48, 1.88),
      gold,
      0,
      0,
      -0.16,
    );
  }

  // Both stairways share a landing directly above the first-floor portal.
  pillar(deck, blue, -0.39, 3.21, radius, 0.73);
  pillar(deck, stone, -0.115, radius, radius, 0.23);
  pillar(deck, blue, 0.01, 3.48, 3.48, 0.03);
  for (const [y, r, w] of [
    [-0.68, 3.34, 0.072],
    [-0.42, 3.6, 0.08],
    [-0.21, radius, 0.06],
    [0, radius, 0.066],
    [0.032, 3.38, 0.03],
  ])
    ring(deck, brass, y, r, w);
  const seal = basic("#ffffff", sigil("#f4cc71"));
  seal.transparent = true;
  mesh(deck, new T.PlaneGeometry(6.6, 6.6), seal, 0, 0.03).rotation.x =
    -Math.PI / 2;
  for (let i = -8; i <= 8; i++) {
    const trim = group(deck);
    trim.rotation.y = i * 0.17;
    box(
      trim,
      i % 2 ? brass : gold,
      0,
      -0.31,
      3.72,
      0.092,
      0.092,
      0.055,
    ).rotation.z = Math.PI / 4;
  }
  for (const side of [-1, 1]) {
    const column = group(deck, side * 3.13, 0, 1.16);
    pillar(column, stone, -3.5, 0.32, 0.27, 5.96, 0, 0, 10);
    for (const y of [-6.15, -5.95, -1.33, -1.1, -0.86]) {
      pillar(column, blue, y, 0.46, 0.46, 0.18, 0, 0, 10);
      pillar(column, brass, y + 0.08, 0.465, 0.465, 0.049, 0, 0, 10);
    }
    pillar(column, blue, -0.62, 0.47, 0.8, 0.48, 0, 0, 10);
    const rails = [[], []] as T.Vector3[][];
    const steps = 26;
    for (let i = 0; i < steps; i++) {
      const a = 0.146 + (1.121 * i) / (steps - 1);
      const pos = (r: number, h: number) =>
        new T.Vector3(side * r * Math.cos(a), h, -r * Math.sin(a));
      const y = (floor * (i + 1)) / steps;
      const step = group(fixed);
      step.position.copy(pos(9.36, y));
      step.rotation.y = side * a;
      box(step, blue, 0, -0.39, 0, 2.1, 0.73, 0.51);
      box(step, stone, 0, -0.09, 0, 2.17, 0.18, 0.5);
      box(step, brass, 0, -0.067, 0.26, 2.17, 0.047, 0.04);
      box(step, carpet, 0, 0.008, 0, 1.31, 0.024, 0.496);
      for (const x of [-0.604, 0.604])
        box(step, brass, x, 0.024, 0, 0.04, 0.024, 0.496);
      if (i % 2 === 0 || i === steps - 1)
        targets.push(new T.Sphere(pos(9.36, y + 0.31), 0.98));
      for (const [j, r] of [8.38, 10.34].entries()) {
        rails[j].push(pos(r, y + 0.87));
        if (i % 2 && i < steps - 1) continue;
        const x = side * (r - 9.36);
        pillar(step, brass, 0.42, 0.05, 0.04, 0.91, x, 0, 6);
        if (i % 6 && i < steps - 1) continue;
        pillar(step, blue, 0.46, 0.11, 0.09, 0.92, x, 0, 8);
        pillar(step, brass, 0.93, 0.153, 0.153, 0.084, x, 0, 8);
        mesh(step, new T.OctahedronGeometry(0.133), light, x, 1.125).scale.y =
          1.54;
      }
    }
    for (const points of rails)
      mesh(
        fixed,
        new T.TubeGeometry(new T.CatmullRomCurve3(points), 32, 0.065, 7),
        brass,
      );
    for (let i = 0; i < 6; i++) {
      const post = group(deck);
      post.rotation.y = side * (0.68 + 0.154 * i);
      pillar(post, brass, 0.43, 0.045, 0.043, 0.9, 0, 3.57, 8);
      box(post, brass, 0, 0.89, 3.57, 0.56, 0.083, 0.082);
      if (!i || i === 5)
        mesh(
          post,
          new T.OctahedronGeometry(0.16),
          light,
          0,
          1.08,
          3.57,
        ).scale.y = 1.72;
    }
  }
  // A brass equatorial head, three splayed legs and a movable optical tube.
  for (let i = 0; i < 3; i++) {
    const leg = group(deck);
    leg.rotation.y = 0.22 + (i * 2 * Math.PI) / 3;
    const shaft = group(leg, 0, 0.83, 0.59);
    shaft.rotation.x = -0.5;
    pillar(shaft, bronze, 0, 0.089, 0.155, 1.78, 0, 0, 10);
    for (const y of [-0.79, -0.58, 0.37, 0.7])
      pillar(shaft, brass, y, 0.164, 0.164, 0.113, 0, 0, 10);
    pillar(leg, brass, 0.48, 0.044, 0.044, 1, 0, 0.43, 8).rotation.x = 1.47;
  }
  pillar(deck, brass, 1.58, 0.42, 0.32, 0.29);
  pillar(deck, blue, 1.76, 0.35, 0.41, 0.105);
  pillar(deck, brass, 1.86, 0.244, 0.21, 0.18);
  const head = group(scene, telescope.x, telescope.y, telescope.z);
  const scope = group(head);
  for (const [y, r1, r2, len] of [
    [-1.82, 0.103, 0.118, 0.5],
    [-1.35, 0.182, 0.22, 0.49],
    [-0.84, 0.241, 0.291, 0.57],
    [-0.08, 0.303, 0.354, 0.97],
    [1.21, 0.36, 0.485, 1.67],
    [2.26, 0.535, 0.558, 0.48],
  ]) {
    pillar(scope, blue, y, r1, r2, len);
    for (const s of [-1, 1]) {
      const r = (s === 1 ? r2 : r1) + 0.048;
      pillar(scope, brass, y + s * len * 0.46, r, r, 0.097);
      pillar(scope, gold, y + s * len * 0.46, r + 0.003, r + 0.003, 0.014);
    }
  }
  for (let i = 0; i < 14; i++) {
    const rim = group(scope);
    rim.rotation.y = (i * Math.PI) / 7;
    box(rim, bronze, 0, 1.21, 0.43, 0.031, 1.58, 0.031).rotation.x = 0.075;
    box(rim, gold, 0, 1.75, 0.482, 0.072, 0.072, 0.02).rotation.z = Math.PI / 4;
  }
  for (const y of [0.78, 1.53]) ring(scope, brass, y, 0.347 + 0.075 * y, 0.038);
  for (const y of [-0.55, 0.12])
    pillar(scope, brass, y, 0.05, 0.05, 0.31, 0.434, 0, 8).rotation.z =
      Math.PI / 2;
  pillar(scope, brass, -0.19, 0.072, 0.114, 1.1, 0.62);
  pillar(scope, light, 0.375, 0.086, 0.086, 0.04, 0.62);
  pillar(scope, light, 2.508, 0.49, 0.49, 0.042);
  for (const s of [-1, 1]) {
    const gear = group(head, 0, 0, s * 0.39);
    gear.rotation.x = Math.PI / 2;
    pillar(gear, brass, 0, 0.395, 0.395, 0.12);
    pillar(gear, blue, s * 0.068, 0.317, 0.317, 0.05);
    pillar(gear, brass, s * 0.1, 0.211, 0.211, 0.09);
    mesh(gear, new T.OctahedronGeometry(0.147), light, 0, 0.15 * s);
  }
  cast(fixed);
  cast(scope);
  const flare = new T.Sprite(
    new T.SpriteMaterial({
      map: halo(0.68),
      color: "#54dfff",
      blending: T.AdditiveBlending,
      transparent: true,
      depthWrite: false,
      toneMapped: false,
    }),
  );
  scope.add(flare);
  flare.position.y = 2.56;
  const planet = group(scene, 2.17, 10.45, -8.7);
  mesh(planet, new T.SphereGeometry(0.34, 28, 16), brass);
  ring(planet, gold, 0, 0.64, 0.02);
  ring(planet, brass, 0, 0.73, 0.044);
  planet.rotation.set(0.4, 0.13, -0.42);
  const lens = new T.Sphere(new T.Vector3(), 0.86);
  targets.push(
    lens,
    new T.Sphere(head.position, 1.96),
    new T.Sphere(planet.position, 0.83),
  );
  let time = 0;
  return {
    hit: (ray: T.Ray) => targets.find((s) => ray.intersectsSphere(s)),
    update(dt: number, highlight: boolean) {
      time += dt;
      head.rotation.y = 0.46 + 0.095 * Math.sin(time * 0.33);
      scope.rotation.z = 1.025 + 0.039 * Math.sin(time * 0.54);
      flare.getWorldPosition(lens.center);
      planet.position.y = 10.45 + 0.14 * Math.sin(time);
      flare.scale.setScalar(
        (highlight ? 3.2 : 2.1) + 0.17 * Math.sin(time * 1.75),
      );
      light.color.set(highlight ? "#fff6ae" : "#9cf9ff");
    },
  };
}
