import { chapterScroll } from "./scroll";
export interface Flight {
  active: boolean;
  still: boolean;
  progress: number;
  scenes: string[];
  hover: number;
  enter: number;
  yaw: number;
  lift: number;
}
const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(v, b));
export function tour(
  root: HTMLElement,
  reduced: MediaQueryList,
  points: HTMLElement[],
  room: (i: number) => void,
  change: (hall: boolean) => void,
) {
  const get = <T extends HTMLElement = HTMLElement>(s: string) =>
    root.querySelector<T>(s)!;
  const atlas = get(".atlas"),
    gate = get(".landscape"),
    hall = get(".floor"),
    story = get(".chronicle");
  const canvas = get<HTMLCanvasElement>(".vault canvas"),
    vault = get(".vault");
  const stops = [...story.querySelectorAll<HTMLElement>(".memory")];
  const buttons = [...story.querySelectorAll<HTMLButtonElement>("[data-stop]")];
  const end = stops.length + 1;
  const flight: Flight = {
    progress: 0,
    scenes: stops.map((s) => s.dataset.scene!),
    yaw: 0,
    lift: 0,
    active: false,
    hover: -1,
    enter: -1,
    still: reduced.matches,
  };
  let world: ReturnType<typeof import("./camera").mount> | undefined;
  let loaded = false,
    failed = false,
    chapter = -1,
    turned = false;
  const fallback = () => {
    failed = true;
    flight.active = false;
    root.removeAttribute("data-3d");
    root.setAttribute("data-static", "");
    points.forEach((p) => {
      p.style.left = "";
      p.style.top = "";
    });
  };
  function load() {
    if (loaded) return;
    loaded = true;
    import("./camera")
      .then((module) => {
        world = module.mount(canvas, flight, points, () =>
          root.setAttribute("data-3d", ""),
        );
      })
      .catch((error) => {
        console.warn("大厅切换到静态导览", error);
        fallback();
      });
  }
  // Let the initial image load first. Warm the code cache without allocating a GL context.
  if ("requestIdleCallback" in window) {
    window.requestIdleCallback(() => {
      if (!loaded && !reduced.matches && !atlas.hidden)
        void import("./camera").catch(() => {});
    });
  }
  canvas.addEventListener("webglcontextlost", fallback);
  const track = chapterScroll(atlas, end, reduced, (progress) => {
    const page =
      progress < 0.48
        ? 0
        : progress >= end - 0.12
          ? end
          : Math.min(end - 1, Math.round(progress));
    const isHall = page === end,
      reading = page > 0 && !isHall;
    if (progress > 0.005) load();
    flight.active = !failed && progress > 0.005;
    flight.progress = reduced.matches ? page : progress;
    world?.redraw();
    const departure = clamp(progress / 0.65);
    const mix = reduced.matches
      ? Number(page !== 0)
      : departure * departure * (3 - 2 * departure);
    gate.style.setProperty("--departure", String(mix));
    gate.style.opacity = String(1 - mix);
    gate.hidden = mix >= 1;
    gate.inert = page !== 0;
    gate.style.pointerEvents = page === 0 ? "" : "none";
    vault.style.opacity = String(clamp(mix * 1.4));
    if (!isHall) flight.enter = -1;
    if (page !== chapter) {
      chapter = page;
      root.toggleAttribute("data-reading", reading);
      hall.hidden = !isHall;
      story.hidden = !reading;
      stops.forEach((p, i) => (p.hidden = i + 1 !== page));
      buttons.forEach((b, i) =>
        b.setAttribute("aria-current", String(i + 1 === page)),
      );
      if (reading) {
        story.dataset.page = String(page);
        get(".trail output").textContent = "0" + page + " / 0" + stops.length;
      }
      change(isHall);
      const hash = page === 0 ? "gate" : isHall ? "tower" : "chapter-" + page;
      if ((location.hash || page) && location.hash !== "#" + hash)
        history.replaceState(history.state, "", "#" + hash);
    }
    if (reading) {
      const offset = progress - page;
      const fade = reduced.matches
        ? 1
        : clamp(
            ((page === end - 1 && offset > 0 ? 0.87 : 0.5) - Math.abs(offset)) /
              0.23,
          );
      const panel = stops[page - 1];
      panel.style.opacity = String(fade);
      // Text settles before the camera so its controls are stable under the pointer.
      panel.style.transform =
        fade === 1
          ? "none"
          : "translateY(" + -Math.sign(offset) * (1 - fade) * 15 + "px)";
      panel.inert = fade < 0.2;
    }
  });
  const { jump } = track;
  // Stop any residual movement before the project dialog takes focus.
  story.addEventListener(
    "click",
    (e) => {
      if ((e.target as Element).closest("[data-demo], [data-work]"))
        jump(chapter, false);
    },
    true,
  );
  reduced.addEventListener("change", () => {
    flight.still = reduced.matches;
    world?.redraw();
  });
  root
    .querySelectorAll<HTMLButtonElement>("[data-stop],[data-step]")
    .forEach((el) => {
      el.onclick = () =>
        jump(
          el.dataset.stop
            ? Number(el.dataset.stop)
            : chapter + Number(el.dataset.step),
        );
    });
  function pan(yaw: number, lift: number) {
    flight.yaw = clamp(yaw, -0.57, 0.57);
    flight.lift = clamp(lift, -2.3, 2.63);
    world?.redraw();
  }
  root.querySelectorAll<HTMLButtonElement>("[data-pan]").forEach((el) => {
    el.onclick = () => {
      const delta = Number(el.dataset.pan);
      if (delta === 0) pan(0, 0);
      else pan(flight.yaw + delta * 0.24, flight.lift);
    };
  });
  function hover(index: number) {
    flight.hover = index;
    points.forEach((p, i) => p.classList.toggle("lit", i === index));
    canvas.style.cursor = index === -1 ? "grab" : "pointer";
    world?.redraw();
  }
  points.forEach((p, i) => {
    p.addEventListener("pointerenter", () => hover(i));
    p.addEventListener("pointerleave", () => hover(-1));
  });
  let drag:
    | { x: number; y: number; yaw: number; lift: number; id: number }
    | undefined;
  canvas.onpointerdown = (e) => {
    if (chapter !== end || !e.isPrimary || e.button !== 0) return;
    drag = {
      x: e.clientX,
      y: e.clientY,
      yaw: flight.yaw,
      lift: flight.lift,
      id: e.pointerId,
    };
    canvas.setPointerCapture(e.pointerId);
    turned = false;
  };
  canvas.onpointermove = (e) => {
    if (!world || chapter !== end) return;
    if (!drag) {
      hover(world.over(e.clientX, e.clientY));
      return;
    }
    if (drag.id !== e.pointerId) return;
    const dx = e.clientX - drag.x,
      dy = e.clientY - drag.y;
    if (Math.hypot(dx, dy) > 5) turned = true;
    if (turned)
      pan(
        drag.yaw - (dx / atlas.clientWidth) * 1.92,
        drag.lift + (dy / atlas.clientHeight) * 5,
      );
  };
  canvas.onpointerup = (e) => {
    if (!drag || drag.id !== e.pointerId) return;
    drag = undefined;
    const hit = world?.over(e.clientX, e.clientY) ?? -1;
    if (!turned && hit !== -1) room(hit);
  };
  canvas.onpointercancel = () => {
    drag = undefined;
  };
  canvas.onpointerleave = () => hover(-1);
  function sync(dest: string, enabled: boolean) {
    track.cancel();
    atlas.hidden = !enabled;
    flight.enter = -1;
    if (!enabled) {
      root.removeAttribute("data-reading");
      flight.active = false;
      return;
    }
    const num = Number(/^chapter-([0-9]+)$/.exec(dest)?.[1] ?? 0);
    const page = dest === "tower" ? end : num < end ? num : 0;
    chapter = -1;
    hover(-1);
    pan(0, 0);
    jump(page, false);
    world?.cut();
    atlas.focus({ preventScroll: true });
  }
  return {
    sync,
    jump,
    at: () => chapter,
    enter(index: number) {
      if (!root.hasAttribute("data-3d")) return false;
      flight.enter = index;
      world?.redraw();
      return true;
    },
  };
}
