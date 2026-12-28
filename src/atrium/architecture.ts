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
  turn,
  workshop,
} from "./artifacts";
import { dice, glint, halo, paint, sigil } from "./textures";

const pi = Math.PI,
  tau = 2 * pi;
// The first two alcoves are above the sunken reading floor.
export const stations = [
  [-5.62, 1.57, -4.96],
  [5.62, 1.57, -4.96],
  [-5.34, 0.66, 2.48],
  [5.34, 0.66, 2.48],
  [0, 1.57, -8.16],
];
const tints = ["#57ffc2", "#de87ff", "#56c4ff", "#ffba51", "#b475ff"];
const color = (c: string) => new T.Color(c);
function starfield() {
  const rand = dice(2014);
  return paint(256, 512, (p) => {
    const sky = p.createLinearGradient(0, 0, 0, 512);
    for (const [i, c] of ["#131143", "#2d3286", "#7156c6", "#ffb489"].entries())
      sky.addColorStop(i / 3, c);
    p.fillStyle = sky;
    p.fillRect(0, 0, 256, 512);
    for (let i = 0; i < 300; i++) {
      p.fillStyle = i % 4 ? "#bbefff" : "#ffecca";
      const r = rand() ** 5 * 2 + 0.6,
        x = rand() * 256,
        y = rand() * 465;
      p.fillRect(x, y, r, r);
      if (i % 26 === 0) {
        p.fillRect(x - 4, y, 10, 1);
        p.fillRect(x, y - 5, 1, 12);
      }
    }
    for (let j = 0; j < 4; j++) {
      p.fillStyle = ["#7763b5", "#443c91", "#262769", "#18154c"][j];
      for (let x = 0; x < 256; x += 2)
        p.fillRect(
          x,
          354 + 44 * j + Math.sin(x * 0.029 + j * 2) * 32 - rand() * 16,
          2,
          250,
        );
    }
  });
}
function vortex() {
  const rand = dice(707);
  return paint(512, 512, (p) => {
    p.translate(256, 256);
    const g = p.createRadialGradient(0, 0, 0, 0, 0, 256);
    [
      "#fffcdc",
      "#ebc5ff",
      "#994aff",
      "#430fa3",
      "#12093b",
      "#854cf5",
      "#f6dfff",
    ].forEach((c, i) =>
      g.addColorStop([0, 0.06, 0.15, 0.42, 0.72, 0.96, 1][i], c),
    );
    p.fillStyle = g;
    p.fillRect(-256, -256, 512, 512);
    p.globalCompositeOperation = "lighter";
    for (let i = 0; i < 360; i++) {
      const base = rand() * 4.3,
        a = rand() * tau,
        r = rand() * 45;
      p.strokeStyle = i % 2 ? "#6f42ef36" : "#ff92e435";
      p.lineWidth = rand() * 2.8;
      p.beginPath();
      for (let k = 0; k < 55; k++) {
        const t = base + k * 0.025,
          b = a * 0.15 + (Math.floor(a) * tau) / 6 + t * 0.98,
          d = r + Math.pow(t, 1.5) * 18;
        p.lineTo(d * Math.sin(b), d * Math.cos(b));
      }
      p.stroke();
      p.fillStyle = "#f8c3ff";
      p.fillRect(rand() * 512 - 256, rand() * 512 - 256, rand() * 3, 2);
    }
  });
}
export function buildHall(scene: T.Scene) {
  const relics = workshop(scene),
    rand = dice(7821);
  scene.background = color("#100e32");
  scene.fog = new T.FogExp2("#170f39", 0.026);
  const fixed = group(scene);
  // Blocks share one material. Occlusion and torchlight are baked into vertex colours.

  const cube = new T.BoxGeometry();
  const batches: { matrix: T.Matrix4; tint: T.Color }[] = [];
  const temp = new T.Object3D();
  const shade = (c: string | T.Color, t = 1) =>
    new T.Color(c).multiplyScalar(t);
  function brick(
    parent: T.Object3D,
    c: string | T.Color,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    az = 0,
    ay = 0,
  ) {
    parent.updateWorldMatrix(true, false);
    temp.position.set(x, y, z);
    temp.rotation.set(0, ay, az, "YXZ");
    temp.scale.set(w, h, d);
    temp.updateMatrix();
    batches.push({
      matrix: temp.matrix.clone().premultiply(parent.matrixWorld),
      tint: new T.Color(c),
    });
  }
  function bake() {
    const blocks = new T.InstancedMesh(
      cube,
      new T.MeshLambertMaterial({ flatShading: true }),
      batches.length,
    );
    batches.forEach(({ matrix, tint }, i) => {
      blocks.setMatrixAt(i, matrix);
      blocks.setColorAt(i, tint);
    });
    blocks.computeBoundingSphere();
    scene.add(blocks);
    batches.length = 0;
  }
  const gold = metal("#efad53", 0.56, 0.37),
    brass = metal("#a46632", 0.45),
    dark = metal("#282245", 0.1, 0.8),
    pale = metal("#64587e", 0.1, 0.6);
  const lit = basic("#ffe1a3"),
    sun = basic("#fff6c9"),
    sky = basic("#b1caff", starfield());
  const smudge = halo(0.42),
    shine = halo(0.84),
    point = glint();
  const candles: T.Sprite[] = [];
  function glow(
    parent: T.Object3D,
    x: number,
    y: number,
    z: number,
    c: string,
    size: number,
    a: number,
    star = false,
  ) {
    const s = new T.Sprite(
      new T.SpriteMaterial({
        map: star ? point : shine,
        color: c,
        blending: T.AdditiveBlending,
        transparent: true,
        opacity: a,
        depthWrite: false,
        toneMapped: false,
      }),
    );
    parent.updateWorldMatrix(true, false);
    scene.add(s);
    s.position.set(x, y, z).applyMatrix4(parent.matrixWorld);
    s.scale.setScalar(size);
    return s;
  }
  function pool(
    parent: T.Object3D,
    x: number,
    y: number,
    z: number,
    w: number,
    d: number,
    c = "#080516",
    opacity = 0.92,
  ) {
    const add = c !== "#080516";
    const m = new T.MeshBasicMaterial({
      map: add ? shine : smudge,
      transparent: true,
      color: c,
      opacity,
      depthWrite: false,
      blending: add ? T.AdditiveBlending : T.NormalBlending,
      toneMapped: false,
    });
    const disc = mesh(parent, new T.PlaneGeometry(w, d), m, x, y, z);
    disc.rotation.x = -pi / 2;
    disc.renderOrder = add ? 2 : 1;
  }
  function seal(
    parent: T.Object3D,
    r: number,
    y: number,
    c: string,
    opacity: number,
  ) {
    const m = new T.MeshBasicMaterial({
      map: sigil(c),
      transparent: true,
      opacity,
      depthWrite: false,
      toneMapped: false,
    });
    const disc = mesh(parent, new T.PlaneGeometry(r * 2, r * 2), m, 0, y, 0);
    disc.rotation.x = -pi / 2;
    return disc;
  }
  function flame(g: T.Object3D, x: number, y: number, z: number, s = 1) {
    const tip = mesh(fixed, new T.OctahedronGeometry(0.093 * s), sun, 0, 0, 0);
    g.updateWorldMatrix(true, false);
    tip.position.set(x, y, z).applyMatrix4(g.matrixWorld);
    tip.scale.y = 2.2;
    candles.push(glow(g, x, y, z, "#ff8721", 1.53 * s, 0.8));
  }
  const tile = "#504870",
    edge = "#30294d",
    bronze = "#b07340",
    trim = "#f6bf69";
  // Split level stonework, runner, and a brass compass inlaid into the floor.
  for (let row = -9; row <= 10; row++)
    for (let col = -10; col <= 10; col++) {
      const x = col * 1.16 + (row % 2) * 0.58,
        z = row * 1.16;
      if (x * x + z * z > 175) continue;
      const y = z < -3 ? 1.15 : 0;
      brick(
        fixed,
        shade(tile, (0.44 + rand() * 0.32) * (1.15 - (0.5 * Math.abs(x)) / 12)),
        x,
        y - 0.161,
        z,
        1.151,
        0.32,
        1.151,
      );
    }
  brick(fixed, "#171128", 0, -0.42, 0, 25, 0.45, 25);
  for (const side of [-1, 1]) {
    brick(fixed, edge, side * 7.77, 0.43, -3.01, 7.5, 1.35, 1);
    for (let i = 0; i < 5; i++) {
      const a = group(fixed, side * (4.23 + 0.63 * i), 0.575, -2.41);
      pillar(a, dark, 0, 0.25, 0.24, 1.17, 0, 0, 8);
      pillar(a, brass, 0.39, 0.26, 0.26, 0.08, 0, 0, 8);
    }
    brick(fixed, tile, side * 7.74, 1.15, -2.56, 7.52, 0.23, 0.82);
    brick(fixed, bronze, side * 7.74, 1.14, -2.12, 7.52, 0.046, 0.026);
  }
  for (let i = 0; i < 6; i++) {
    const y = (i + 1) * 0.192,
      z = -1.12 - i * 0.427,
      w = 8.32 - i * 0.2;
    brick(fixed, edge, 0, y - 0.136, z, w, 0.27, 0.48);
    brick(fixed, "#77658a", 0, y - 0.032, z, w + 0.05, 0.065, 0.48);
    brick(fixed, bronze, 0, y - 0.079, z + 0.249, w, 0.026, 0.012);
    brick(fixed, "#8f284b", 0, y - 0.095, z + 0.004, 2.96, 0.219, 0.497);
    for (const side of [-1, 1])
      brick(
        fixed,
        trim,
        side * 1.36,
        y - 0.096,
        z + 0.012,
        0.045,
        0.226,
        0.499,
      );
  }
  for (const [z, len, y] of [
    [-6.9, 6.96, 1.169],
    [7.95, 6.88, 0.022],
  ]) {
    brick(fixed, "#762547", 0, y, z, 2.96, 0.034, len);
    for (const side of [-1, 1]) {
      for (const offset of [1.23, 1.37])
        brick(fixed, trim, side * offset, y + 0.023, z, 0.036, 0.01, len);
      for (let k = 0; k < 17; k++)
        brick(
          fixed,
          bronze,
          side * 1.3,
          y + 0.023,
          z - 3.2 + k * 0.4,
          0.089,
          0.014,
          0.089,
          0,
          0.79,
        );
    }
  }
  const compass = group(fixed, 0, 0.038, 2.55);
  pillar(compass, dark, 0, 3.35, 3.35, 0.06, 0, 0, 80);
  for (const radius of [3.34, 3.23, 2.99, 2.02])
    ring(compass, brass, 0.047, radius, 0.029);
  for (let n = 0; n < 48; n++) {
    const a = group(compass);
    a.rotation.y = (tau * n) / 48;
    brick(
      a,
      n % 3 ? bronze : trim,
      0,
      0.06,
      3.118,
      n % 3 ? 0.032 : 0.115,
      0.015,
      n % 3 ? 0.094 : 0.166,
      0,
      n % 3 ? 0 : 0.785,
    );
  }
  seal(compass, 3.06, 0.085, "#f5bd7f", 0.8);
  // A polygonal vaulted gallery. Local +Z points into the hall.
  const stoneGrey = "#524a77",
    night = "#252042",
    books = [
      "#a1474c",
      "#305690",
      "#af6537",
      "#733755",
      "#27635f",
      "#665398",
      "#502847",
    ];
  const span = 12,
    step = tau / 16,
    bay = span * 2 * Math.tan(step / 2);
  function shelves(parent: T.Object3D, y: number, depth: number, rows: number) {
    const g = group(parent, 0, y, depth);
    brick(g, "#211124", 0, 1.7, 0, 3.77, 3.8, 0.22);
    for (let j = 0; j < rows; j++) {
      const sy = j * 0.83;
      brick(g, "#67313a", 0, sy, 0.26, 3.88, 0.12, 0.62);
      brick(g, bronze, 0, sy + 0.05, 0.584, 3.84, 0.028, 0.03);
      for (let x = -1.71; x < 1.58; ) {
        const w = 0.094 + rand() * 0.146,
          h = 0.41 + rand() * 0.28,
          c = books[Math.floor(rand() * books.length)];
        brick(
          g,
          shade(c, 0.66 + rand() * 0.69),
          x + w / 2,
          sy + 0.059 + h / 2,
          0.31,
          w - 0.012,
          h,
          0.35,
        );
        if (rand() > 0.28)
          brick(
            g,
            bronze,
            x + w / 2,
            sy + h - 0.071,
            0.49,
            w - 0.04,
            0.033,
            0.022,
          );
        x += w + 0.013;
      }
    }
    for (const d of [-1, 1]) {
      brick(g, "#773d39", d * 1.88, 1.84, 0.33, 0.17, 3.74, 0.62);
      brick(g, bronze, d * 1.88, 1.84, 0.661, 0.056, 3.66, 0.042);
    }
    brick(g, "#844a3f", 0, 3.51, 0.31, 4, 0.18, 0.7);
  }
  for (let i = -5; i <= 5; i++) {
    const pivot = group(fixed);
    pivot.rotation.y = -i * step;
    const wall = group(pivot, 0, 0, -span);
    const base = Math.abs(i) <= 2 ? 1.15 : 0;
    brick(wall, night, 0, 6, -0.32, bay + 0.12, 14, 0.56);
    for (let j = 0; j < 19; j++) {
      for (let k = 0; k < 4; k++)
        brick(
          wall,
          shade(stoneGrey, (0.33 + rand() * 0.28) * (j > 14 ? 0.64 : 1)),
          ((k - 1.5) * bay) / 4,
          j * 0.692 + 0.34,
          0,
          bay / 4 - 0.016,
          0.68,
          0.2,
        );
    }
    if (i !== 0) shelves(wall, base + 0.18, 0.14, 4);
    const col = group(wall, -bay / 2, 0, 0.48);
    pillar(col, pale, 5.4, 0.378, 0.32, 10.8, 0, 0, 10);
    for (const side of [-1, 1])
      pillar(col, dark, 5.39, 0.126, 0.126, 10.66, side * 0.31, 0.16, 8);
    for (const h of [base + 0.36, base + 1.4, 5.4, 8.55, 10.18]) {
      pillar(col, dark, h, 0.5, 0.5, 0.28, 0, 0, 10);
      for (const off of [-0.16, 0.16])
        pillar(col, brass, h + off, 0.485, 0.485, 0.056, 0, 0, 10);
    }
    for (const y of [5.24, 10.34]) {
      brick(wall, edge, 0, y, 0.17, bay, 0.34, 0.85);
      brick(wall, bronze, 0, y - 0.14, 0.627, bay, 0.044, 0.058);
    }
    for (let k = 0; k < 3; k++) {
      const x = (k - 1) * 0.94,
        y = 5.4,
        h = k === 1 ? 3.84 : 3.16;
      const shape = new T.Shape();
      shape.moveTo(-0.391, 0);
      shape.lineTo(-0.391, h - 0.65);
      shape.quadraticCurveTo(-0.37, h - 0.26, 0, h);
      shape.quadraticCurveTo(0.37, h - 0.26, 0.391, h - 0.65);
      shape.lineTo(0.391, 0);
      shape.closePath();
      const geo = new T.ShapeGeometry(shape);
      const pos = geo.attributes.position,
        uv = geo.attributes.uv;
      for (let j = 0; j < pos.count; j++)
        uv.setXY(j, (0.4 + pos.getX(j)) * 1.24, pos.getY(j) / h);
      mesh(wall, geo, sky, x, y, 0.152);
      for (const dx of [-0.414, 0.414])
        brick(
          wall,
          "#93739b",
          x + dx,
          y + (h - 0.65) / 2,
          0.22,
          0.093,
          h - 0.65,
          0.21,
        );
      for (const f of [1.1, 2.2])
        brick(wall, edge, x, y + f, 0.201, 0.85, 0.049, 0.07);
      brick(wall, bronze, x, y + 1.3, 0.21, 0.033, 2.6, 0.08);
    }
    for (let j = 0; j < 13; j++) {
      const angle = (pi * j) / 12;
      brick(
        wall,
        j % 2 ? tile : stoneGrey,
        2.15 * Math.cos(angle),
        7.44 + 2.27 * Math.sin(angle),
        0.26,
        0.48,
        0.608,
        0.56,
        angle,
      );
    }
    // Clusters of lamps on the buttresses.
    const ly = base + 3.19;
    brick(col, bronze, 0, ly - 0.6, 0.43, 0.14, 0.85, 0.85);
    pillar(col, gold, ly - 0.24, 0.093, 0.25, 0.34, 0, 0.86, 8);
    flame(col, 0, ly + 0.019, 0.86, 1.75);
    glow(col, 0, ly, 0.85, "#ff8434", 3.6, 0.59);
    if (Math.abs(i) !== 0) {
      const flag = group(col, 0, 7.3, 0.53);
      brick(flag, i % 2 ? "#5c2054" : "#29297c", 0, 0, 0, 1.04, 3.09, 0.062);
      for (const side of [-1, 1])
        brick(flag, trim, side * 0.486, 0, 0.04, 0.029, 3.06, 0.033);
      for (const a of [0, 0.785]) {
        brick(flag, trim, 0, 0.07, 0.055, 0.094, 1.34, 0.023, a);
        brick(flag, trim, 0, 0.07, 0.055, 1.03, 0.094, 0.023, a);
      }
      brick(flag, trim, 0, 1.56, 0.015, 1.37, 0.084, 0.112);
      brick(flag, bronze, 0, -1.52, 0.04, 1, 0.069, 0.067);
    }
  }

  // Five destinations sit on individual plinths. The portal is an upright astrolabe.
  const sockets = stations.map(([x, y, z], i) => {
    const g = group(scene, x, y, z);
    const dais = group(fixed, x, y, z);
    const r = i === 4 ? 2.73 : i < 2 ? 2.07 : 1.94;
    const rise = i < 2 || i === 4 ? 0.42 : 0.66;
    pool(g, 0, -rise + 0.025, 0.13, 6.7, 6.7);
    for (let k = 0; k < 3; k++) {
      pillar(
        dais,
        k === 2 ? dark : pale,
        -rise * (0.833 - k / 3),
        r - k * 0.15,
        r - k * 0.15 - 0.03,
        rise / 3,
        0,
        0,
        32,
      );
      ring(dais, brass, -rise * (0.697 - k / 3), r - k * 0.15, 0.035);
    }
    ring(dais, gold, 0.019, r - 0.38, 0.028);
    pool(g, 0, 0.03, 0.13, r * 2, r * 2, tints[i], 0.33);
    return g;
  });
  const [atlas, book, flask] = relics.roots;
  sockets[0].add(flask);
  sockets[2].add(atlas);
  sockets[3].add(book);
  flask.rotation.y = 0.39;
  atlas.rotation.y = 0.54;
  book.rotation.y = -0.51;
  const prism = sockets[1];
  const crystal = group(prism);
  const purple = metal("#9052ff", 0.45, 0.18);
  purple.flatShading = true;
  purple.emissive.set("#4f128e");
  pillar(prism, brass, 0.225, 1.12, 0.86, 0.43, 0, 0, 8);
  ring(prism, gold, 0.43, 0.9, 0.04);
  const mark = seal(prism, 1.6, 0.48, "#de95ff", 1);
  for (let j = 0; j < 6; j++) {
    const a = (j / 5) * tau,
      c = group(crystal);
    if (j) {
      c.position.set(0.69 * Math.sin(a), -0.51, 0.69 * Math.cos(a));
      c.rotation.y = a;
      c.rotation.x = 0.44;
      c.scale.setScalar(0.5);
    }
    const geo = new T.OctahedronGeometry(0.7);
    mesh(c, geo, purple, 0, 0, 0).scale.y = 1.79;
    const line = new T.LineSegments(
      new T.EdgesGeometry(geo),
      new T.LineBasicMaterial({ color: "#f7aeff", toneMapped: false }),
    );
    line.scale.y = 1.79;
    c.add(line);
  }
  const loops = group(prism, 0, 2, 0);
  for (let j = 0; j < 2; j++) {
    const pivot = group(loops);
    pivot.rotation.z = j === 0 ? 0.57 : -0.57;
    ring(pivot, gold, 0, 1.51, 0.025);
    mesh(pivot, new T.OctahedronGeometry(0.14), lit, j ? -1.51 : 1.51, 0, 0);
  }
  const purpleFire = new T.PointLight("#d549ff", 6, 4);
  purpleFire.position.set(0, 1.22, 0.8);
  prism.add(purpleFire);
  glow(prism, 0, 2, 0.69, "#bf45ff", 3.9, 0.78);
  const portal = sockets[4],
    arch = group(portal, 0, 2.61, 0);
  const gate = mesh(
    arch,
    new T.CircleGeometry(2.29, 80),
    basic("#ffffff", vortex()),
    0,
    0,
    0,
  );
  const dial = group(arch, 0, 0, 0.052);
  const cipher = seal(dial, 2.32, 0, "#ffcdfd", 0.8);
  cipher.rotation.x = 0;
  for (const [r, d, m] of [
    [2.51, 0.29, dark],
    [2.84, 0.066, gold],
    [2.26, 0.074, lit],
    [2.68, 0.045, brass],
    [2.32, 0.031, gold],
  ] as const)
    ring(arch, m, 0, r, d, false);
  const haloRing = group(fixed, 0, 4.18, -8.16);
  for (let j = 0; j < 32; j++) {
    const a = group(haloRing);
    a.rotation.z = (tau * j) / 32;
    box(
      a,
      j % 4 ? brass : gold,
      0,
      2.545,
      0.277,
      j % 4 ? 0.12 : 0.35,
      j % 4 ? 0.18 : 0.35,
      0.128,
    ).rotation.z = pi / 4;
    if (j % 4 === 0)
      box(a, lit, 0, 2.54, 0.35, 0.16, 0.16, 0.069).rotation.z = pi / 4;
  }
  glow(arch, 0, 0, 0.34, "#9c52ff", 7.22, 0.69);
  pool(portal, 0, 0.1, 0.79, 5, 3.4, "#9041ff", 0.73);
  for (const side of [-1, 1]) {
    for (const [x, z, y] of [
      [3.26, -6.98, 1.15],
      [3.06, -2.34, 0.78],
      [7.58, 3.55, 0],
      [8.41, 1.2, 0],
      [7.97, -4.8, 1.15],
    ]) {
      pool(scene, side * x, y + 0.023, z, 2.34, 2.34);
      const lamp = group(fixed, x * side, y, z);
      for (const [r, h, d] of [
        [0.44, 0.12, 0.24],
        [0.29, 0.36, 0.28],
        [0.16, 1.1, 1.4],
        [0.31, 1.62, 0.1],
        [0.38, 1.89, 0.17],
      ]) {
        pillar(lamp, dark, h, r, r, d, 0, 0, 8);
        pillar(lamp, gold, h + d * 0.5, r + 0.035, r + 0.035, 0.049, 0, 0, 8);
      }
      pillar(lamp, brass, 1.98, 0.26, 0.45, 0.26, 0, 0, 8);
      for (let i = -1; i <= 1; i++) {
        const h = i === 0 ? 0.72 : 0.4;
        pillar(lamp, lit, 2.1 + h * 0.5, 0.091, 0.088, h, 0.213 * i, 0.04, 8);
        flame(lamp, 0.213 * i, 2.24 + h, 0.038);
      }
      glow(lamp, 0, 2.7, 0.02, "#ffad42", 1.69, 0.68);
      pool(scene, side * x, y + 0.027, z, 3.7, 3.7, "#ff8031", 0.31);
    }
  }
  // A hooded keeper at the foot of the stairs.
  const keeper = group(scene, 0, 0.123, 3.25);
  const indigo = metal("#4433a2", 0.15, 0.58);
  const mask = metal("#110e29", 0.08, 0.79);
  turn(keeper, indigo, [
    [0.05, 0.01],
    [0.47, 0.04],
    [0.32, 0.69],
    [0.18, 0.9],
    [0, 0.94],
  ]);
  for (const y of [0.072, 0.13, 0.66])
    ring(keeper, gold, y, y < 0.2 ? 0.46 : 0.34, 0.02);
  mesh(keeper, new T.SphereGeometry(0.355, 16, 12), mask, 0, 1.04, 0);
  for (const side of [-1, 1]) {
    mesh(
      keeper,
      new T.SphereGeometry(0.043, 8, 6),
      sun,
      side * 0.111,
      1.037,
      0.339,
    ).scale.y = 1.49;
    pillar(
      keeper,
      indigo,
      0.583,
      0.124,
      0.089,
      0.43,
      0.349 * side,
      0.064,
      10,
    ).rotation.z = side * 0.42;
    ring(keeper, gold, 0.396, 0.121, 0.021).position.set(
      side * 0.426,
      0.406,
      0.064,
    );
  }
  pillar(keeper, indigo, 1.29, 0.715, 0.67, 0.096, 0, 0, 20);
  ring(keeper, gold, 1.275, 0.699, 0.022);
  pillar(keeper, indigo, 1.58, 0.435, 0.181, 0.54, 0, 0, 16);
  pillar(keeper, gold, 1.421, 0.41, 0.356, 0.119, 0, 0, 16);
  pillar(keeper, indigo, 1.991, 0.21, 0.023, 0.387, -0.121, 0, 16).rotation.z =
    0.67;
  mesh(keeper, new T.OctahedronGeometry(0.109), lit, 0, 1.421, 0.421);
  pillar(keeper, brass, 0.712, 0.046, 0.044, 1.424, 0.54, 0.25, 10);
  mesh(keeper, new T.OctahedronGeometry(0.134), lit, 0.54, 1.51, 0.25).scale.y =
    1.43;
  glow(keeper, 0.54, 1.54, 0.33, "#ffd467", 0.94, 0.71);
  pool(keeper, 0, 0.007, 0.023, 1.64, 1.12);
  // The ribs meet the columns of the gallery. Leave the near bays open for the camera.
  const canopy = basic(
    "#fff5ff",
    paint(1024, 256, (p) => {
      const dusk = p.createLinearGradient(0, 0, 0, 256);
      dusk.addColorStop(0, "#936097");
      dusk.addColorStop(0.45, "#443491");
      dusk.addColorStop(1, "#120d36");
      p.fillStyle = dusk;
      p.fillRect(0, 0, 1024, 256);
      const stars = dice(197);
      for (let n = 0; n < 1480; n++) {
        const x = stars() * 1024,
          y = stars() * 256;
        p.fillStyle = n % 3 ? "#adbffd" : "#ffe8a9";
        const r = 0.37 + stars() ** 5 * 1.01;
        p.fillRect(x, y, r, r);
        if (n % 43 === 0) {
          p.fillRect(x - 1, y, 3, 0.59);
          p.fillRect(x, y - 1, 0.56, 3);
        }
      }
    }),
  );
  canopy.side = T.BackSide;
  mesh(
    scene,
    new T.SphereGeometry(12, 64, 24, 0, tau, 0, pi / 2),
    canopy,
    0,
    10.36,
  ).scale.y = 0.51;
  const ribs = group(fixed, 0, 10.36);
  for (let i = -5; i <= 6; i++) {
    const spine = group(ribs);
    spine.rotation.y = (0.5 - i) * step;
    const curve = new T.EllipseCurve(0, 0, 11.67, 5.92, 0, pi / 2);
    const line = new T.CatmullRomCurve3(
      curve.getPoints(18).map((p) => new T.Vector3(0, p.y, -p.x)),
    );
    mesh(spine, new T.TubeGeometry(line, 21, 0.13, 7), dark);
    mesh(spine, new T.TubeGeometry(line, 21, 0.044, 5), gold, 0, -0.105, 0.077);
  }
  for (const r of [11.5, 10.5, 8.5, 6, 3]) {
    const h = 5.92 * Math.sqrt(1 - (r / 11.67) ** 2);
    // Cut away the front of each hoop so it cannot cross the mobile lens.
    const hoop = group(ribs, 0, h, 0);
    hoop.rotation.order = "YXZ";
    hoop.rotation.y = -pi * 0.2;
    hoop.rotation.x = -pi / 2;
    mesh(hoop, new T.TorusGeometry(r, 0.095, 6, 52, pi * 1.4), dark);
    mesh(
      hoop,
      new T.TorusGeometry(r - 0.058, 0.04, 6, 52, pi * 1.4),
      brass,
      0,
      0,
      -0.095,
    );
    if (r < 10) continue;
    for (let j = -4; j <= 4; j++) {
      const hanging = group(ribs);
      hanging.rotation.y = -j * step;
      const height = h - (j % 2 ? 0.42 : 0.68);
      pillar(
        hanging,
        brass,
        (height + h) / 2,
        0.018,
        0.018,
        h - height,
        0,
        -r,
        5,
      );
      mesh(
        hanging,
        new T.OctahedronGeometry(0.14),
        lit,
        0,
        height,
        -r,
      ).scale.y = 1.86;
    }
  }
  cast(fixed);
  bake();
  // Floating points are rendered in one pass.
  const field = new T.BufferGeometry();
  const xyz = Float32Array.from({ length: 340 * 3 }, (_, i) =>
    i % 3 === 1 ? rand() * 9 : (rand() - 0.5) * 19,
  );
  field.setAttribute("position", new T.BufferAttribute(xyz, 3));
  const motes = new T.Points(
    field,
    new T.PointsMaterial({
      size: 0.089,
      map: point,
      color: "#ffdaa2",
      transparent: true,
      opacity: 0.84,
      depthWrite: false,
      toneMapped: false,
      blending: T.AdditiveBlending,
    }),
  );
  scene.add(motes);
  let t = 0;
  return function advance(dt: number, hover: number, energy: number) {
    t += dt;
    relics.update(dt, -1, [2, -1, 0, 1, -1][hover] ?? -1, 0, 0, dt > 0);
    gate.rotation.z = t * 0.18;
    dial.rotation.z = -0.062 * t;
    mark.rotation.z = t * 0.233;
    crystal.rotation.y = 0.29 * t;
    crystal.position.y = 2.025 + 0.122 * Math.cos(t * 1.49);
    loops.rotation.y = t * 0.52;
    purpleFire.intensity = 6 + Math.sin(3 * t);
    motes.rotation.y = t * 0.023;
    keeper.rotation.y = Math.sin(t * 0.73) * 0.15 + energy * pi;
    keeper.scale.y = 1 + Math.sin(t * 2.4) * 0.016;
    for (let i = 0; i < candles.length; i++)
      candles[i].material.opacity =
        0.73 + 0.1 * Math.sin(i * 6.6 + t * 8) + 0.05 * Math.cos(i + t * 14);
  };
}
