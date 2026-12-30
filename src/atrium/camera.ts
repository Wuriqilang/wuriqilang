import * as T from "three";
import { buildHall, stations } from "./architecture";
import { balcony, buildLoft, telescope } from "./loft";
import type { Flight } from "./tour";

export function mount(
  canvas: HTMLCanvasElement,
  flight: Flight,
  points: HTMLElement[],
  ready: () => void,
) {
  const renderer = new T.WebGLRenderer({
    canvas,
    antialias: true,
    powerPreference: "low-power",
  });
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(48, 1, 0.08, 65);
  renderer.toneMapping = T.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.01;
  const advance = buildHall(scene);
  const loft = buildLoft(scene);
  const ray = new T.Raycaster(),
    mouse = new T.Vector2(),
    tmp = new T.Vector3();
  const anchors = stations.map(
    ([x, y, z], i) => new T.Vector3(x, y - 0.12, z + (i === 4 ? 2.06 : 1.42)),
  );
  anchors.push(balcony);
  const hits = stations.map(
    ([x, y, z], i) =>
      new T.Sphere(
        new T.Vector3(x, y + (i === 4 ? 2.58 : 1.5), z),
        i === 4 ? 2.64 : 1.64,
      ),
  );
  const mix = T.MathUtils.lerp;
  let stairSide = 1;
  function over(x: number, y: number, select = false) {
    const rect = canvas.getBoundingClientRect();
    mouse.set(
      ((x - rect.left) / rect.width) * 2 - 1,
      1 - ((y - rect.top) / rect.height) * 2,
    );
    ray.setFromCamera(mouse, camera);
    const room = hits.findIndex((s) => ray.ray.intersectsSphere(s));
    if (room !== -1) return room;
    const target = loft.hit(ray.ray);
    if (!target) return -1;
    // Use the chosen stair on both legs, even if the visitor reverses mid-flight.
    if (select && Math.abs(target.center.x) > 2.6)
      stairSide = Math.sign(target.center.x);
    return stations.length;
  }
  let width = 0,
    height = 0,
    frame = 0,
    last = 0,
    first = true,
    yaw = 0,
    lift = 0,
    zoom = 0;
  const hallPage = flight.scenes.length + 1;
  const subject: Record<string, number> = {
    globe: 2,
    flask: 0,
    prism: 1,
    book: 3,
    portal: 4,
  };
  function pose(page: number, mobile: boolean, aspect: number) {
    if (page === hallPage + 1) {
      // The reading desk occupies the right half in landscape and sits below the lens in portrait.
      const portrait = height > 490 && (width <= 760 || aspect <= 0.8);
      const short = height <= 490;
      // Reserve enough horizontal room for both ends of the tube during its sweep.
      const span = short ? 8.66 : 7.8;
      const distance = portrait
        ? 12.6
        : Math.min(13, Math.max(9.68, span / (0.404 * aspect)));
      const angle = 0.14 + yaw * 0.68;
      const fov = (halfWidth: number) =>
        (Math.atan(halfWidth / (aspect * distance)) * 360) / Math.PI;
      return [
        Math.sin(angle) * distance,
        telescope.y + 1.22 + lift * 0.46,
        telescope.z + Math.cos(angle) * distance,
        0,
        telescope.y - 0.18,
        telescope.z,
        portrait ? 0 : short ? 0.322 : 0.287,
        portrait ? 0.284 : 0.069,
        portrait
          ? Math.max(height < 680 ? 65 : 55, fov(3.54))
          : Math.max(44, fov(span)),
      ];
    }
    if (page === 0 || page === hallPage) {
      const distance = mobile ? 14.65 : Math.max(14.6, 5.2 + 15 / aspect);
      const a = page === 0 ? -0.12 : yaw;
      const fov = mobile
        ? Math.max(57, (Math.atan(7.51 / (aspect * distance)) * 360) / Math.PI)
        : 56;
      return [
        Math.sin(a) * distance,
        (mobile ? 8.85 : 8.35) + lift,
        Math.cos(a) * distance,
        0,
        mobile ? 4.05 : 3.81,
        -1.9,
        0,
        0,
        fov,
      ];
    }
    const focus = flight.scenes[page - 1];
    if (focus === "keeper") {
      const d = 4.45 * (mobile ? Math.max(1.17, 0.69 / aspect) : 1);
      return [
        0.32 * d,
        1.15 + 0.26 * d,
        3.25 + 0.96 * d,
        0,
        1.24,
        3.25,
        mobile ? 0 : -0.185,
        mobile ? 0.193 : 0,
        42,
      ];
    }
    const index = subject[focus] ?? 4,
      [x, y, z] = stations[index];
    const angle = [0.39, -0.37, 0.57, -0.49, 0.13][index];
    const dist =
      (index === 4 ? 9 : 6.72) * (mobile ? Math.max(1.14, 0.779 / aspect) : 1);
    return [
      x + dist * Math.sin(angle),
      y + dist * (index === 3 ? 0.53 : 0.38),
      z + dist * Math.cos(angle),
      x,
      y + (index === 4 ? 2.62 : 1.53),
      z,
      mobile ? 0 : -0.196,
      mobile ? 0.205 : 0,
      42,
    ];
  }
  function compose(dt: number) {
    const aspect = width / height,
      mobile = aspect < 1.07;
    const r = first || flight.still ? 1 : 1 - Math.exp(-dt * 12);
    yaw = mix(yaw, flight.yaw, r);
    lift = mix(lift, flight.lift, r);
    zoom = mix(zoom, flight.enter === -1 ? 0 : 1, r);
    const travel = flight.progress;
    const start = Math.min(hallPage, Math.floor(travel)),
      t = travel - start;
    const a = pose(start, mobile, aspect),
      b = pose(start + 1, mobile, aspect);
    // A shallow arc clears the plinths when crossing between alcoves.
    const p = a.map((v, j) => mix(v, b[j], t));
    const bow = Math.sin(t * Math.PI) ** 2;
    if (start === hallPage) {
      p[0] += stairSide * bow * 4.4;
      p[1] += bow * 1.38;
      p[2] -= bow * 2.6;
      p[3] += stairSide * bow * 1.8;
    } else {
      p[1] += bow * 0.89;
      p[2] += bow * 1.15;
    }
    p[0] += Math.sin(travel * Math.PI * 2) * 0.32;
    if (flight.enter >= 0) {
      const [x, y, z] = stations[flight.enter];
      p[0] = mix(p[0], x * 0.7, zoom);
      p[1] = mix(p[1], y + 3.2, zoom);
      p[2] = mix(p[2], z + 5.7, zoom);
      p[3] = mix(p[3], x, zoom);
      p[4] = mix(p[4], y + 1.27, zoom);
      p[5] = mix(p[5], z, zoom);
      p[8] = mix(p[8], 37, zoom);
    }
    camera.fov = p[8];
    camera.setViewOffset(
      width,
      height,
      width * p[6],
      height * p[7],
      width,
      height,
    );
    camera.position.set(p[0], p[1], p[2]);
    camera.lookAt(p[3], p[4], p[5]);
    camera.updateMatrixWorld();
    if (travel > hallPage - 0.5 && travel < hallPage + 0.45) {
      // Reserve the bottom row for the compass and keep labels inside the glass.
      const edge = Math.max(
        0.085,
        (mobile ? Math.max(49, width * 0.08) : 64) / width,
      );
      const bottom = mobile
        ? 0.815
        : Math.min(0.86, 1 - (height < 566 ? 60 : 112) / height);
      anchors.forEach((a, i) => {
        tmp.copy(a).project(camera);
        const x = Math.max(edge, Math.min(1 - edge, (1 + tmp.x) / 2)),
          y = Math.max(0.15, Math.min(bottom, (1 - tmp.y) / 2));
        points[i].style.left = (100 * x).toFixed(2) + "%";
        points[i].style.top = (100 * y).toFixed(2) + "%";
      });
    }
  }
  function render(now: number) {
    frame = 0;
    if (document.hidden || !flight.active || !width || !height) return;
    if (!flight.still && !first && now - last < 23) {
      redraw();
      return;
    }
    const dt = last ? Math.min(0.12, (now - last) / 1000) : 0;
    last = now;
    compose(dt);
    advance(flight.still ? 0 : dt, flight.hover, zoom);
    loft.update(flight.still ? 0 : dt, flight.hover === stations.length);
    renderer.render(scene, camera);
    if (first) {
      first = false;
      ready();
    }
    if (!flight.still) redraw();
  }
  function redraw() {
    if (!frame && flight.active) frame = requestAnimationFrame(render);
  }
  function resize() {
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    if (!width || !height) return;
    renderer.setPixelRatio(
      Math.min(devicePixelRatio, 1.6, Math.sqrt(1800000 / (width * height))),
    );
    renderer.setSize(width, height, false);
    first = true;
    redraw();
  }
  const ro = new ResizeObserver(resize);
  ro.observe(canvas);
  document.addEventListener("visibilitychange", redraw);
  resize();
  return {
    redraw,
    over,
    cut() {
      zoom = 0;
      yaw = flight.yaw;
      lift = flight.lift;
      redraw();
    },
  };
}
