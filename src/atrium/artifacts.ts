import * as T from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { dice, glint, halo, manuscript, sigil, sphereMap } from "./textures";

const PI = Math.PI,
  tau = 2 * PI;
type Parent = T.Object3D;
type Pos = [number, number, number];
type Mat = T.Material;
const vec = (p: Pos) => new T.Vector3(...p);

// Batch the fixed brasswork by material. Moving parts keep their own local origins.
export function cast(g: T.Group) {
  const parts = new Map<Mat, T.BufferGeometry[]>();
  g.updateWorldMatrix(true, true);
  const local = g.matrixWorld.clone().invert();
  g.traverse((m) => {
    if (!(m instanceof T.Mesh)) return;
    const geo = m.geometry.index
      ? m.geometry.toNonIndexed()
      : m.geometry.clone();
    geo.applyMatrix4(new T.Matrix4().multiplyMatrices(local, m.matrixWorld));
    m.geometry.dispose();
    const list = parts.get(m.material) ?? [];
    list.push(geo);
    parts.set(m.material, list);
  });
  g.clear();
  for (const [mat, geo] of parts) {
    g.add(new T.Mesh(mergeGeometries(geo), mat));
    geo.forEach((t) => t.dispose());
  }
}

export function group(parent: Parent, x = 0, y = 0, z = 0) {
  const g = new T.Group();
  parent.add(g);
  g.position.set(x, y, z);
  return g;
}
export function mesh<P extends Mat>(
  g: Parent,
  geo: T.BufferGeometry,
  m: P,
  x = 0,
  y = 0,
  z = 0,
) {
  const obj = new T.Mesh(geo, m);
  g.add(obj);
  obj.position.set(x, y, z);
  return obj;
}
export const basic = (color: string, map?: T.Texture) =>
  new T.MeshBasicMaterial({
    color,
    ...(map ? { map } : {}),
    toneMapped: false,
  });
export const metal = (color: string, metalness = 0.65, roughness = 0.32) =>
  new T.MeshStandardMaterial({ color, roughness, metalness });
export const box = (
  g: Parent,
  m: Mat,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  d: number,
) => mesh(g, new T.BoxGeometry(w, h, d), m, x, y, z);
const ball = (
  g: Parent,
  m: Mat,
  x: number,
  y: number,
  z: number,
  r: number,
  n = 16,
) =>
  mesh(g, new T.SphereGeometry(r, n, Math.max(6, (n * 0.65) | 0)), m, x, y, z);
export function pillar(
  g: Parent,
  m: Mat,
  y: number,
  rb: number,
  rt: number,
  h: number,
  x = 0,
  z = 0,
  n = 48,
) {
  return mesh(g, new T.CylinderGeometry(rt, rb, h, n), m, x, y, z);
}
export function ring(
  g: Parent,
  m: Mat,
  y: number,
  r: number,
  width: number,
  plane = true,
) {
  const a = mesh(g, new T.TorusGeometry(r, width, 8, 72), m, 0, y);
  if (plane) a.rotation.x = PI / 2;
  return a;
}
function wire(g: Parent, m: Mat, path: Pos[], w: number) {
  const curve = new T.CatmullRomCurve3(path.map(vec));
  return mesh(g, new T.TubeGeometry(curve, path.length * 5, w, 7, false), m);
}
export function turn(g: Parent, m: Mat, rz: number[][]) {
  return mesh(
    g,
    new T.LatheGeometry(
      rz.map(([r, y]) => new T.Vector2(r, y)),
      48,
    ),
    m,
  );
}
function spot(
  g: Parent,
  c: string,
  x: number,
  y: number,
  z: number,
  power: number,
  d: number,
) {
  const l = new T.PointLight(c, power, d, 1.65);
  l.position.set(x, y, z);
  g.add(l);
  return l;
}

// The pearl and the potion each use local coordinates for the flowing layers.
// Rim light depends on the view vector, even when the camera is held still.
function magicGlass(base: string, shine: string) {
  return new T.ShaderMaterial({
    uniforms: {
      ink: { value: new T.Color(base) },
      lightInk: { value: new T.Color(shine) },
      time: { value: 0 },
    },
    vertexShader: `
    varying vec3 p,n,v;
    void main(){
      p=position;
      vec4 mv=modelViewMatrix*vec4(position,1.);
      n=normalMatrix*normal;
      v=-mv.xyz;
      gl_Position=projectionMatrix*mv;
    }`,
    fragmentShader: `
    varying vec3 p,n,v;
    uniform float time;
    uniform vec3 ink,lightInk;
    float field(vec3 a){
      float f=0.;
      for(int i=0;i<4;i++){
        a=a.yzx*1.79+sin(a.zxy*1.1+time*.46);
        f+=sin(a.x+sin(a.y+.7*a.z))/(2.+float(i)*2.);
      }
      return f;
    }
    void main(){
      vec3 N=normalize(n),V=normalize(v);
      float facing=clamp(dot(N,V),0.,1.);
      float rim=pow(1.-facing,2.);
      float f=field(p*3.8+vec3(time*.1,.0,time*.06));
      float g=field(p*6.-vec3(0.,time*.18,0.));
      float streak=pow(max(0.,1.-abs(f+.12)*7.),3.);
      vec3 color=ink*(.26+.65*facing+f*.55)
        +lightInk*(max(0.,.21+g*.22+f)*.75+streak*.7+rim*1.65);
      float spec=max(0.,dot(N,normalize(vec3(-.4,.6,.66))));
      color+=vec3(.85,.93,1.)*(pow(spec,70.)*1.45+pow(spec,9.)*.18);
      color+=pow(max(0.,dot(N,normalize(vec3(.65,.55,.45)))),85.)*vec3(.95,.71,.41);
      gl_FragColor=vec4(color,1.);
      #include <colorspace_fragment>
    }`,
  });
}

export function workshop(scene: T.Scene) {
  const rng = dice(1592);
  const amber = metal("#df882c"),
    gold = metal("#f9bd62", 0.7, 0.24),
    brass = metal("#a95e30", 0.77, 0.4);
  const rim = metal("#ffe4a0", 0.68, 0.21),
    bronze = metal("#52281d", 0.5),
    wood = metal("#442533", 0.08);
  const ink = metal("#111b38", 0.36),
    lapis = metal("#233978", 0.38);
  const leather = metal("#672137", 0.1, 0.62);
  const pageEdge = metal("#b6773d", 0.19, 0.62),
    paper = metal("#ffdda1", 0.03, 0.7);
  const cyan = basic("#93eeff"),
    aqua = basic("#61ffd2");
  const glass = new T.MeshPhongMaterial({
    color: "#9cebe8",
    shininess: 95,
    specular: "#ffffff",
    transparent: true,
    opacity: 0.18,
    depthWrite: false,
  });
  const starTexture = glint(),
    haloTexture = halo(0.85);
  const glow = (
    parent: Parent,
    hex: string,
    x: number,
    y: number,
    z: number,
    size: number,
    opacity: number,
    star = false,
  ) => {
    const s = new T.Sprite(
      new T.SpriteMaterial({
        map: star ? starTexture : haloTexture,
        color: hex,
        opacity,
        transparent: true,
        depthWrite: false,
        blending: T.AdditiveBlending,
        toneMapped: false,
      }),
    );
    parent.add(s);
    s.position.set(x, y, z);
    s.scale.setScalar(size);
    return s;
  };
  const smudge = halo(0.29);
  function shadow(
    parent: Parent,
    x: number,
    y: number,
    z: number,
    w: number,
    d: number,
    alpha = 0.92,
  ) {
    const m = new T.MeshBasicMaterial({
      map: smudge,
      transparent: true,
      opacity: alpha,
      color: "#07010d",
      depthWrite: false,
    });
    const s = mesh(parent, new T.PlaneGeometry(w, d), m, x, y, z);
    s.rotation.x = -PI / 2;
  }
  function seal(
    parent: Parent,
    c: string,
    size: number,
    y: number,
    opacity: number,
  ) {
    const m = basic(c, sigil("#ffffff"));
    m.transparent = true;
    m.opacity = opacity;
    m.depthWrite = false;
    m.side = T.DoubleSide;
    m.blending = T.AdditiveBlending;
    const plate = mesh(parent, new T.PlaneGeometry(size, size), m, 0, y);
    plate.rotation.x = -PI / 2;
    return plate;
  }
  function foot(parent: Parent, r: number, gem: Mat) {
    const base = group(parent);
    base.scale.set(r, 1, r);
    turn(base, bronze, [
      [0.02, 0.03],
      [0.95, 0.03],
      [1, 0.06],
      [0.99, 0.135],
      [0.85, 0.18],
      [0.84, 0.31],
      [0.72, 0.35],
      [0.67, 0.41],
      [0.05, 0.41],
    ]);
    pillar(base, ink, 0.235, 0.87, 0.87, 0.12);
    for (const [y, r, w] of [
      [0.07, 1, 0.02],
      [0.13, 0.97, 0.032],
      [0.176, 0.87, 0.02],
      [0.3, 0.87, 0.019],
      [0.35, 0.77, 0.04],
      [0.406, 0.68, 0.02],
    ])
      ring(base, gold, y, r, w);
    for (let i = 0; i < 24; i++) {
      const a = group(base);
      a.rotation.y = (i * tau) / 24;
      box(
        a,
        i % 3 ? amber : gem,
        0,
        0.235,
        0.875,
        0.064,
        0.064,
        0.025,
      ).rotation.z = PI * 0.25;
    }
    cast(base);
    shadow(parent, 0, 0.012, 0, r * 4.2, r * 3.8);
    shadow(parent, 0.05, 0.021, 0.08, r * 3.15, r * 2.96, 1);
    shadow(parent, 0, 0.017, 0, r * 2.6, r * 2.4);
  }

  const env = sphereMap();
  env.mapping = T.EquirectangularReflectionMapping;
  scene.environment = env;
  scene.environmentIntensity = 1.24;
  scene.add(new T.HemisphereLight(0xffeedb, 0xa698bb, 0.88));
  const moon = new T.DirectionalLight(0x93bfff, 2.9);
  moon.position.set(3, 6, -5);
  scene.add(moon);
  const key = new T.DirectionalLight(0xffcf8c, 1.57);
  key.position.set(-5, 7, 4);
  scene.add(key);
  const roots = Array.from({ length: 3 }, () => group(scene));
  const [observatory, library, lab] = roots;
  // Star atlas: independently pivoting meridian, ecliptic, and a small satellite.
  foot(observatory, 1.05, cyan);
  const center = group(observatory, 0, 1.93);
  const stand = group(observatory);
  turn(stand, amber, [
    [0.45, 0.42],
    [0.36, 0.5],
    [0.29, 0.68],
    [0.24, 0.73],
    [0.16, 0.74],
  ]);
  for (const side of [-1, 1]) {
    wire(
      stand,
      gold,
      [
        [0.2 * side, 0.45, 0],
        [1.05 * side, 0.71, 0],
        [1.39 * side, 1.27, 0],
        [1.47 * side, 1.95, 0],
      ],
      0.054,
    );
    wire(
      stand,
      brass,
      [
        [0.7 * side, 0.5, 0],
        [1.15 * side, 0.71, 0],
        [1.25 * side, 1, 0],
      ],
      0.038,
    );
    ball(stand, gold, side * 1.47, 1.93, 0, 0.123);
    ball(stand, cyan, side * 1.47, 1.93, 0.095, 0.054);
  }
  pillar(stand, brass, 0.737, 0.17, 0.164, 0.06);
  ring(stand, brass, 1.93, 1.39, 0.071, false);
  ring(stand, rim, 1.93, 1.415, 0.019, false);
  cast(stand);
  const outer = group(center);
  outer.rotation.z = 0.38;
  const axis = group(outer);
  pillar(axis, amber, 0, 0.035, 0.035, 3.1);
  for (const s of [-1, 1]) {
    pillar(axis, gold, s * 1.46, 0.082, 0.082, 0.13);
    ball(axis, rim, 0, s * 1.56, 0, 0.08);
    if (s === 1) pillar(axis, gold, 1.72, 0.09, 0, 0.29);
  }
  ring(axis, gold, 0, 1.29, 0.043, false);
  ring(axis, brass, 0, 1.245, 0.015, false);
  const equator = group(axis);
  equator.rotation.z = -0.71;
  for (const y of [-0.067, 0.067]) ring(equator, rim, y, 1.19, 0.017);
  const belt = mesh(
    equator,
    new T.CylinderGeometry(1.19, 1.19, 0.116, 64, 1, true),
    brass,
  );
  belt.material.side = T.DoubleSide;
  for (let i = 0; i < 60; i++) {
    const t = group(equator);
    t.rotation.y = (i * tau) / 60;
    box(t, rim, 0, i % 5 ? 0.021 : 0, 1.2, 0.019, i % 5 ? 0.067 : 0.116, 0.011);
  }
  cast(axis);
  const orbit = group(center);
  orbit.rotation.x = 0.29;
  const orbit2 = group(orbit);
  ring(orbit2, gold, 0, 0.994, 0.022);
  ball(orbit2, rim, 0.994, 0, 0, 0.118);
  ball(orbit2, lapis, -0.994, 0, 0, 0.084);
  cast(orbit2);
  const stone = magicGlass("#1244db", "#37eafa");
  const pearl = ball(center, stone, 0, 0, 0, 0.822, 48);
  const globeGlow = glow(center, "#3bcdff", 0, 0, 0.6, 3.37, 0.43);
  const north = glow(center, "#efffff", -0.33, 0.46, 0.74, 0.39, 1, true);
  const light = spot(observatory, "#27baff", 0, 1.52, 0.34, 6.8, 3.9);
  const chart = seal(observatory, "#66dfff", 2.94, 0.05, 0.48);

  // The grimoire is made of curved sheets. The ink follows each sheet's UVs.
  const tome = group(library, 0, 1.06, 0.17);
  tome.rotation.x = 0.69;
  const binding = group(tome);
  const leftInk = new T.MeshStandardMaterial({
    map: manuscript(true),
    emissive: "#703316",
    emissiveIntensity: 0.38,
    side: T.DoubleSide,
  });
  const rightInk = leftInk.clone();
  rightInk.map = manuscript(false);
  function leaf(side: number, h: number, w = 1.63, d = 2.19) {
    const points = [],
      uv = [],
      triangles = [];
    for (let i = 0; i <= 24; i++) {
      const u = i / 24;
      const y = h + 0.19 * Math.sin(u * PI * 0.95) + 0.12 * u;
      for (const sign of [-1, 1]) {
        points.push(
          side * (0.025 + u * w),
          y,
          sign * (d / 2 + 0.055 * Math.sin(u * PI)),
        );
        uv.push(side === 1 ? u : 1 - u, sign > 0 ? 0 : 1);
      }
      if (i) {
        const k = i * 2;
        triangles.push(k - 2, k - 1, k, k, k - 1, k + 1);
      }
    }
    const geo = new T.BufferGeometry();
    geo.setAttribute("position", new T.Float32BufferAttribute(points, 3));
    geo.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
    geo.setIndex(side === 1 ? triangles : triangles.reverse());
    geo.computeVertexNormals();
    return geo;
  }
  for (const s of [-1, 1]) {
    const half = group(binding);
    half.rotation.z = s * 0.082;
    box(half, leather, s * 0.894, -0.134, 0, 1.77, 0.19, 2.43);
    for (const sign of [-1, 1]) {
      box(half, gold, s * 0.895, -0.084, sign * 1.216, 1.79, 0.056, 0.028);
      box(half, gold, s * 1.62, -0.046, sign * 1.098, 0.36, 0.13, 0.26);
      box(half, rim, s * 1.775, -0.105, 0, 0.018, 0.053, 2.4);
    }
    for (let j = 0; j < 8; j++) {
      box(
        half,
        j % 2 ? paper : pageEdge,
        s * 0.834,
        0.029 * j - 0.018,
        0,
        1.652 - 0.009 * j,
        0.027,
        2.24 - 0.007 * j,
      );
    }
    for (let i = 0; i < 4; i++)
      mesh(
        binding,
        leaf(s, 0.095 + 0.054 * i, 1.668 - 0.012 * i, 2.19 - i * 0.006),
        i === 3 ? (s === 1 ? rightInk : leftInk) : paper,
      );
    for (const sign of [-1, 1]) {
      wire(
        binding,
        rim,
        [
          [0, 0.27, sign * 1.104],
          [s * 0.52, 0.47, sign * 1.15],
          [s * 1.14, 0.504, sign * 1.15],
          [s * 1.64, 0.4, sign * 1.098],
        ],
        0.012,
      );
    }
  }
  const spine = pillar(binding, leather, 0, 0.169, 0.169, 2.49);
  spine.rotation.x = PI / 2;
  for (const z of [-1.2, -1.06, 0.94, 1.2])
    ring(binding, gold, 0, 0.177, 0.024).position.z = z;
  for (const z of [-1.236, 1.236])
    ball(binding, gold, 0, 0, z, 0.149).scale.z = 0.22;
  const silk = metal("#c0222c", 0.08, 0.52);
  const bookmark = box(binding, silk, 0.3, 0.025, 1.46, 0.19, 0.023, 0.76);
  bookmark.rotation.x = 0.29;
  box(binding, gold, 0.3, -0.08, 1.82, 0.21, 0.044, 0.064);
  cast(binding);
  const flip = group(tome, 0, 0.305);
  const flutter = mesh(flip, leaf(1, 0), rightInk);
  flutter.visible = false;
  seal(library, "#ffc377", 3.22, 0.04, 0.66);
  shadow(library, 0, 0.07, 0, 4.4, 2.9, 0.88);
  const glyph = group(library, 0, 2.54, -0.28);
  glyph.rotation.x = 1.33;
  const magic = seal(glyph, "#ffb650", 1.57, 0, 0.93);
  const heart = mesh(glyph, new T.OctahedronGeometry(0.26), gold);
  heart.scale.set(1, 0.8, 1.65);
  glow(glyph, "#ff9429", 0, 0.1, 0, 2.45, 0.54);
  glow(glyph, "#fff9ce", 0, 0.34, 0, 0.48, 0.85, true);
  const spellLight = spot(library, "#ff992c", 0, 2.07, 1, 4.2, 4.25);
  const marker = glow(library, "#ffe594", 0, 1.86, 0.23, 1.37, 0.37);

  // Alchemy glass. The lower lathe closes at the surface to give a visible meniscus.
  foot(lab, 1.02, aqua);
  const alembic = group(lab);
  const liquid = magicGlass("#007d75", "#48ffb4");
  const skin = turn(alembic, glass, [
    [0.01, 0.43],
    [0.34, 0.45],
    [0.67, 0.61],
    [0.87, 0.91],
    [0.94, 1.23],
    [0.9, 1.53],
    [0.78, 1.79],
    [0.52, 2.06],
    [0.32, 2.22],
    [0.265, 2.36],
    [0.265, 2.8],
    [0.35, 2.84],
    [0.35, 2.98],
    [0.25, 3],
  ]);
  skin.renderOrder = 2;
  const juice = turn(alembic, liquid, [
    [0.01, 0.49],
    [0.35, 0.51],
    [0.62, 0.65],
    [0.81, 0.92],
    [0.885, 1.23],
    [0.86, 1.46],
    [0.79, 1.65],
    [0.01, 1.65],
  ]);
  const craft = group(alembic);
  for (const [y, r, w] of [
    [0.51, 0.52, 0.072],
    [0.68, 0.74, 0.025],
    [1, 0.91, 0.021],
    [1.65, 0.79, 0.021],
    [2.2, 0.387, 0.045],
    [2.36, 0.314, 0.03],
    [2.82, 0.337, 0.04],
    [2.98, 0.347, 0.046],
  ]) {
    ring(craft, y === 1.65 ? aqua : gold, y, r, w);
  }
  pillar(craft, amber, 2.267, 0.37, 0.302, 0.135);
  pillar(craft, wood, 3.073, 0.23, 0.256, 0.26);
  pillar(craft, gold, 3.207, 0.275, 0.25, 0.056);
  const gem = mesh(
    craft,
    new T.OctahedronGeometry(0.164),
    metal("#227d66", 0.07),
    0,
    3.351,
  );
  gem.scale.y = 1.33;
  glow(lab, "#9bfff1", 0, 3.35, 0.03, 0.65, 0.48);
  glow(lab, "#e1ffe7", -0.055, 3.44, 0.12, 0.17, 0.86, true);
  for (let i = 0; i < 6; i++) {
    const rib = group(craft);
    rib.rotation.y = (i * tau) / 6 + 0.51;
    wire(
      rib,
      amber,
      [
        [0, 0.53, 0.49],
        [0, 0.78, 0.84],
        [0, 1.21, 0.97],
        [0, 1.68, 0.86],
        [0, 2.04, 0.58],
        [0, 2.22, 0.33],
      ],
      0.028,
    );
    ball(rib, rim, 0, 1.22, 0.98, 0.06);
  }
  wire(
    craft,
    gold,
    [
      [-0.21, 2.65, 0],
      [-0.8, 2.94, 0.01],
      [-1.32, 2.5, 0.02],
      [-1.09, 1.87, 0],
      [-0.75, 1.81, 0],
    ],
    0.061,
  );
  wire(
    craft,
    amber,
    [
      [0.27, 2.57, -0.01],
      [0.94, 2.51, 0],
      [1.13, 2.76, 0.01],
      [1.43, 2.51, 0.03],
      [1.43, 1.67, 0.06],
    ],
    0.048,
  );
  for (let i = 0; i < 5; i++)
    ring(craft, gold, 1.88 + i * 0.116, 0.19, 0.024).position.x = 1.431;
  for (const s of [-1, 1]) {
    wire(
      craft,
      rim,
      [
        [s * 0.44, 2.145, 0.18],
        [s * 0.56, 1.943, 0.46],
        [s * 0.32, 1.787, 0.76],
        [0, 1.73, 0.867],
      ],
      0.016,
    );
  }
  const charm = box(craft, gold, 0, 1.68, 0.89, 0.295, 0.295, 0.05);
  charm.rotation.z = PI / 4;
  box(craft, lapis, 0, 1.68, 0.93, 0.22, 0.22, 0.05).rotation.z = PI / 4;
  box(craft, aqua, 0, 1.68, 0.963, 0.115, 0.115, 0.043).rotation.z = PI / 4;
  cast(craft);
  const elixir = spot(lab, "#34ffb4", 0, 1.19, 0.31, 5.8, 3.64);
  const potionGlow = glow(lab, "#30ffb9", 0, 1.38, 0.77, 2.83, 0.42);
  const bubbles = Array.from({ length: 19 }, () => {
    const b = ball(
      lab,
      aqua,
      (rng() - 0.5) * 1.05,
      0.4,
      rng() * 0.6 + 0.26,
      rng() * 0.022 + 0.011,
      8,
    );
    return { b, offset: rng(), speed: rng() * 0.29 + 0.16 };
  });
  const transmute = seal(lab, "#57ffd0", 2.86, 0.048, 0.51);

  const specks = Array.from({ length: 36 }, (_, i) => {
    const field = i % 3;
    const p = glow(
      roots[field],
      ["#98efff", "#ffe69e", "#87ffda"][field],
      0,
      0,
      0,
      0.1,
      0.75,
      i % 4 === 0,
    );
    return {
      p,
      field,
      r: 0.5 + rng() * 1.03,
      a: rng() * tau,
      y: rng(),
      scale: 0.031 + rng() * 0.098,
    };
  });
  let age = 0;
  const animation = [0, 0, 0];
  const safeBlue = new T.Color("#1244db"),
    hot = new T.Color("#ae1829");
  const cool = new T.Color("#37eafa"),
    warm = new T.Color("#ff892b");
  function update(
    dt: number,
    selected: number,
    hover: number,
    accent: number,
    pulse: number,
    motion: boolean,
  ) {
    age += dt;
    const t = age;
    for (let i = 0; i < 3; i++) {
      const mix = i === selected ? 1 : hover === i ? 0.68 : 0;
      animation[i] += (mix - animation[i]) * (1 - Math.exp(-dt * 6));
      roots[i].scale.setScalar(1 + animation[i] * 0.052);
    }
    const force = (i: number) => (selected === i ? pulse : 0);
    const temperature = selected === 0 ? accent : 0;
    stone.uniforms.ink.value.lerpColors(safeBlue, hot, temperature);
    stone.uniforms.lightInk.value.lerpColors(cool, warm, temperature);
    light.color.copy(stone.uniforms.lightInk.value);
    globeGlow.material.color.copy(light.color);
    light.intensity = 4.3 + animation[0] * 2.1 + force(0) * 8;
    chart.rotation.z = t * 0.1;
    outer.rotation.y = t * 0.26 + force(0) * PI * 1.62;
    orbit2.rotation.y = t * 0.66;
    pearl.rotation.y = t * 0.125;
    stone.uniforms.time.value = t;
    globeGlow.material.opacity =
      0.38 + Math.cos(t * 2) * 0.06 + animation[0] * 0.17;
    north.material.rotation = t * 0.65;
    const flipAmount = force(1);
    flutter.visible = motion && flipAmount > 0.02;
    flip.rotation.z = (1 - flipAmount) * PI;
    tome.position.y = 1.1 + Math.sin(t * 1.18) * 0.072 + animation[1] * 0.16;
    tome.rotation.z = Math.sin(t * 0.87) * 0.028;
    magic.rotation.z = t * 0.17 + flipAmount * PI;
    magic.material.opacity = 0.82 + Math.sin(t * 1.8) * 0.13;
    heart.rotation.z = t * 0.58;
    heart.rotation.x = t * 0.8;
    marker.material.opacity = 0.32 + animation[1] * 0.16;
    spellLight.intensity = 1.24 + animation[1] * 0.55 + flipAmount * 5;
    liquid.uniforms.time.value = t + force(2) * 1.42;
    const dose = selected === 2 ? accent : 0;
    liquid.uniforms.ink.value.setRGB(
      0.005 + dose * 0.26,
      0.165 - dose * 0.12,
      0.132 + dose * 0.3,
    );
    liquid.uniforms.lightInk.value.setRGB(
      0.06 + dose * 0.75,
      1 - dose * 0.77,
      0.61 + dose * 0.39,
    );
    potionGlow.material.color.copy(liquid.uniforms.lightInk.value);
    elixir.color.copy(potionGlow.material.color);
    elixir.intensity = 4 + animation[2] * 2 + force(2) * 6;
    potionGlow.material.opacity =
      0.41 + Math.sin(t * 2) * 0.071 + animation[2] * 0.17;
    transmute.rotation.z = -t * 0.14;
    juice.rotation.y = t * 0.11;
    for (const { b, speed, offset } of bubbles) {
      const phase = (offset + t * speed) % 1;
      b.position.y = 1.49 + phase * 1.55;
      b.position.x = 0.57 * Math.sin(offset * 40 + t * 0.87) * (1 - phase);
      b.position.z = 0.24 + 0.62 * (1 - phase);
      b.scale.setScalar(Math.sin(phase * PI) * 1.36);
    }
    for (const { p, r, a, y, field, scale } of specks) {
      const phase = (y + t * 0.091) % 1;
      const angle = a + t * 0.38 + force(field) * 1.5,
        radius = r * (1 + 0.31 * force(field));
      p.position.set(
        radius * Math.sin(angle),
        0.22 + phase * 3.62,
        radius * Math.cos(angle),
      );
      const intensity =
        Math.sin(phase * PI) * (0.64 + 0.36 * Math.sin(a + t * 3));
      p.material.opacity = intensity * (0.73 + animation[field] * 0.24);
      p.scale.setScalar(scale * (0.45 + intensity + force(field)));
    }
  }
  return { roots, update };
}
