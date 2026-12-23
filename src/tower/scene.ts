import * as T from "three";
import { locations, workshop } from "./workshop";

export interface View {
  index: number;
  focus: boolean;
  turn: number;
  pitch: number;
  hover: number;
  energy: number;
  signal: number;
  still: boolean;
  lit: boolean;
  narrow: boolean;
}

export function mount(
  canvas: HTMLCanvasElement,
  view: View,
  anchor: (i: number, x: number, y: number) => void,
  fallback: () => void,
) {
  const renderer = new T.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: true,
    powerPreference: "low-power",
  });
  renderer.toneMapping = T.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.94;
  const camera = new T.PerspectiveCamera(34, 1, 0.1, 68);
  const scene = new T.Scene();
  const world = workshop(scene);
  const cam = {
    x: 0,
    y: 1.77,
    yaw: 0,
    tilt: 0.28,
    h: 8.45,
    lensX: 0,
    lensY: 0,
  };
  const ideal = { ...cam };
  const target = new T.Vector3();
  const hit = new T.Raycaster();
  const point = new T.Vector2();
  const orbs = locations.map(
    (x, i) =>
      new T.Sphere(
        new T.Vector3(x, i === 1 ? 1.43 : 1.69, 0),
        i === 1 ? 1.82 : 1.57,
      ),
  );
  const centers = locations.map((x) => new T.Vector3(x, 0, 0.26));
  let width = 0,
    height = 0,
    frame = 0,
    last = 0,
    active = true,
    destroyed = false,
    ready = false;
  let force = 0,
    previous = 0;
  const pointer = new T.Vector3();
  function over(x: number, y: number) {
    if (view.focus) return -1;
    const r = canvas.getBoundingClientRect();
    point.set(
      ((x - r.left) / r.width) * 2 - 1,
      1 - ((y - r.top) / r.height) * 2,
    );
    hit.setFromCamera(point, camera);
    return orbs.findIndex((o) => hit.ray.intersectsSphere(o));
  }
  function compose(dt: number, cut: boolean) {
    const aspect = width / height;
    const { focus, index, turn, pitch, narrow } = view;
    const side = narrow || focus ? locations[index] : 0;
    const panelWidth = Math.min(490, Math.max(385, width * 0.343));
    const pane =
      focus && !narrow
        ? Math.min(0.255, ((panelWidth + width * 0.04) / width) * 0.48)
        : 0;
    ideal.x = side;
    ideal.y = focus ? 1.64 : 1.77;
    ideal.tilt = (focus && index === 1 ? 0.47 : 0.292) + pitch;
    ideal.h = focus
      ? narrow
        ? Math.max(9.8, 4.84 / aspect)
        : Math.max(5.38, 5.56 / ((1 - 2 * pane) * aspect))
      : narrow
        ? Math.max(8.52, 4.96 / aspect)
        : Math.max(8.36, 14.6 / aspect);
    ideal.yaw = turn + (focus ? [0.32, -0.19, -0.29][index] : 0);
    ideal.lensX = pane;
    ideal.lensY = focus && narrow ? 0.265 : 0;
    const ratio = cut ? 1 : 1 - Math.exp(-7.3 * dt);
    for (const k of Object.keys(cam) as (keyof typeof cam)[])
      cam[k] += (ideal[k] - cam[k]) * ratio;
    const distance = cam.h / (2 * Math.tan((17 * Math.PI) / 180));
    const length = distance * Math.cos(cam.tilt);
    target.set(cam.x, cam.y, 0);
    camera.position.set(
      cam.x + Math.sin(cam.yaw) * length,
      cam.y + Math.sin(cam.tilt) * distance,
      Math.cos(cam.yaw) * length,
    );
    camera.lookAt(target);
    camera.setViewOffset(
      width,
      height,
      width * cam.lensX,
      height * cam.lensY,
      width,
      height,
    );
    camera.updateMatrixWorld();
    if (!focus && !narrow)
      centers.forEach((p, i) => {
        pointer.copy(p).project(camera);
        anchor(i, (pointer.x + 1) / 2, (1 - pointer.y) / 2);
      });
  }
  function render(now: number) {
    frame = 0;
    if (!active || destroyed || document.hidden || !height || !width) return;
    const elapsed = now - last;
    if (!view.still && ready && elapsed < 1000 / 40) {
      frame = requestAnimationFrame(render);
      return;
    }
    const dt = last ? Math.min(0.08, elapsed / 1000) : 0;
    last = now;
    compose(dt, view.still || !ready);
    if (view.signal !== previous) {
      force = 1;
      previous = view.signal;
    }
    force = Math.max(0, force - dt * 1.25);
    if (view.still) force = 0;
    world.update(
      view.still ? 0 : dt,
      view.focus ? view.index : -1,
      view.hover,
      view.energy,
      force,
      !view.still,
      view.lit,
    );
    renderer.toneMappingExposure = view.lit ? 1.28 : 0.94;
    renderer.render(scene, camera);
    if (!ready) {
      canvas.closest("mage-room")?.setAttribute("data-ready", "");
      ready = true;
    }
    if (!view.still) frame = requestAnimationFrame(render);
  }
  function redraw() {
    if (!frame && !destroyed && active) frame = requestAnimationFrame(render);
  }
  function resize() {
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    const cap = window.innerWidth < 800 ? 1.65 : 1.45;
    const density = Math.min(
      window.devicePixelRatio || 1,
      cap,
      Math.sqrt(2300000 / (width * height || 1)),
    );
    renderer.setPixelRatio(density);
    renderer.setSize(width, height, false);
    if (width && height) compose(0, true);
    redraw();
  }
  const size = new ResizeObserver(resize);
  const watching = new IntersectionObserver(([entry]) => {
    active = entry.isIntersecting;
    if (active) {
      last = 0;
      redraw();
    }
  });
  size.observe(canvas);
  watching.observe(canvas);
  document.addEventListener("visibilitychange", redraw);
  function lost() {
    active = false;
    fallback();
  }
  canvas.addEventListener("webglcontextlost", lost);
  resize();
  function stop() {
    destroyed = true;
    cancelAnimationFrame(frame);
    watching.disconnect();
    size.disconnect();
    document.removeEventListener("visibilitychange", redraw);
    canvas.removeEventListener("webglcontextlost", lost);
    world.release();
    renderer.dispose();
  }
  return { redraw, over, stop };
}
