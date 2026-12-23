import type { View } from "./scene";
import { rooms } from "./rooms";
import { experiment } from "./experiments";

function start(home: HTMLElement) {
  const $ = <E extends HTMLElement = HTMLElement>(s: string) =>
    home.querySelector<E>(s)!;
  const room = $("#tower");
  const canvas = $<HTMLCanvasElement>("#workbench");
  const locations = Array.from(
    home.querySelectorAll<HTMLButtonElement>("[data-room]"),
  );
  const panel = $("#project");
  const size = matchMedia("(max-width:760px), (max-aspect-ratio:11/10)");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const cleanup = new AbortController();
  const { signal } = cleanup;
  const view: View = {
    index: 1,
    focus: false,
    turn: 0,
    pitch: 0,
    hover: -1,
    energy: 0,
    signal: 0,
    still: reduced.matches,
    lit: false,
    narrow: size.matches,
  };
  let scene: ReturnType<typeof import("./scene").mount> | undefined;
  let inactive = false;
  let unmount: undefined | (() => void);
  const memory = { sample: 4, threshold: 35 };
  let returnTo: HTMLElement | undefined;
  let galleryUrl = "";
  const fallback = () => {
    inactive = true;
    home.removeAttribute("data-ready");
    home.setAttribute("data-static", "");
    $(".instructions span").textContent = "点击法器名称，探索作品";
    $("#motion").hidden = true;
    refresh();
  };
  function refresh() {
    room.classList.toggle("lit", view.lit);
    room.toggleAttribute("data-focus", view.focus);
    room.dataset.selected = String(view.index);
    const move = view.focus || view.narrow ? (1 - view.index) * 2.6 : 0;
    room.style.setProperty("--angle", move - view.turn * 4 + "%");
    room.style.setProperty("--lift", view.pitch * 12 + "%");
    for (const [i, button] of locations.entries()) {
      button.toggleAttribute("data-hover", view.hover === i);
      button.toggleAttribute("data-current", i === view.index);
      button.setAttribute(
        "aria-expanded",
        String(view.focus && view.index === i),
      );
    }
    const motion = $("#motion");
    motion.setAttribute("aria-pressed", String(view.still));
    motion.title = view.still ? "播放动态效果" : "暂停动态效果";
    motion.setAttribute("aria-label", motion.title);
    if (!inactive) scene?.redraw();
  }
  const anchor = (i: number, x: number, y: number) => {
    const b = locations[i];
    const left = (x * 100).toFixed(2) + "%";
    const top = Math.min(72, y * 100).toFixed(2) + "%";
    if (b.style.getPropertyValue("--x") !== left)
      b.style.setProperty("--x", left);
    if (b.style.getPropertyValue("--y") !== top)
      b.style.setProperty("--y", top);
  };
  function reset() {
    view.turn = 0;
    view.pitch = 0;
    view.hover = -1;
    canvas.style.cursor = "";
  }
  function open(index: number, part = 0) {
    if (!view.focus) returnTo = document.activeElement as HTMLElement;
    unmount?.();
    const group = rooms[index],
      p = group.projects[part];
    reset();
    view.index = index;
    view.focus = true;
    view.energy = 0;
    panel.hidden = false;
    panel.style.setProperty("--gem", group.color);
    $("#room-title").textContent = group.title;
    $("#work-name").textContent = p.name;
    $(".work-tag").textContent = p.tag;
    $(".work-story").textContent = p.text;
    galleryUrl = p.image ?? "";
    $("#original").hidden = !galleryUrl;
    $(".project-index").replaceChildren(
      ...group.projects.map((e, i) => {
        const tab = document.createElement("button");
        tab.textContent = e.name;
        tab.setAttribute("aria-pressed", String(i === part));
        tab.onclick = () => {
          open(index, i);
          $('.project-index button[aria-pressed="true"]').focus({
            preventScroll: true,
          });
        };
        return tab;
      }),
    );
    const emit = (value: number, pulse = true) => {
      view.energy = value;
      if (pulse) view.signal++;
      scene?.redraw();
    };
    unmount = experiment($("#experiment"), index, part, memory, emit, open);
    $(".sheet").scrollTop = 0;
    if (room.getBoundingClientRect().top < 0)
      room.scrollIntoView({ block: "start", behavior: "instant" });
    refresh();
    $(".back").focus({ preventScroll: true });
  }
  function close() {
    if (!view.focus) return;
    unmount?.();
    unmount = undefined;
    view.focus = false;
    reset();
    panel.hidden = true;
    refresh();
    const trigger =
      returnTo && returnTo.matches("[data-room]")
        ? returnTo
        : locations[view.index];
    trigger.focus({ preventScroll: true });
  }
  function step(amount: number) {
    const next = (view.index + amount + rooms.length) % rooms.length;
    if (view.focus) open(next);
    else {
      reset();
      view.index = next;
      refresh();
    }
  }
  function browse() {
    view.narrow = size.matches;
    reset();
    refresh();
  }
  size.addEventListener("change", browse, { signal });
  reduced.addEventListener(
    "change",
    () => {
      view.still = reduced.matches;
      refresh();
    },
    { signal },
  );
  $(".back").onclick = close;
  home
    .querySelectorAll<HTMLButtonElement>("[data-step]")
    .forEach((b) => (b.onclick = () => step(Number(b.dataset.step))));
  home.querySelectorAll<HTMLButtonElement>("[data-jump]").forEach((b) => {
    b.onclick = () => {
      const [i, j] = b.dataset.jump!.split("-").map(Number);
      open(i, j);
    };
  });
  for (const [i, b] of locations.entries()) {
    b.onclick = () => open(i);
    b.onpointerenter = () => {
      view.hover = i;
      refresh();
    };
    b.onpointerleave = () => {
      view.hover = -1;
      refresh();
    };
  }
  const snap = $<HTMLDialogElement>("#snapshot");
  $("#original").onclick = () => {
    const photo = $<HTMLImageElement>("#snapshot img");
    $("#snapshot p").textContent = "正在载入原图…";
    $<HTMLAnchorElement>("#snapshot a").href = galleryUrl;
    photo.alt = $("#work-name").textContent + " 项目截图";
    photo.onload = () => {
      $("#snapshot p").textContent = "";
    };
    photo.onerror = () => {
      $("#snapshot p").textContent = "原图暂时无法载入，请在新窗口查看。";
    };
    photo.src = galleryUrl;
    snap.showModal();
  };
  snap.onclick = (e) => {
    if (e.target === snap) snap.close();
  };
  document.addEventListener(
    "keydown",
    (e) => {
      if (snap.open || document.querySelector(".search-modal.show")) return;
      if (e.key === "Escape") {
        close();
        return;
      }
      if ((e.target as Element).matches("input,textarea,select,button,a"))
        return;
      if (room.getBoundingClientRect().bottom < innerHeight * 0.5) return;
      if (e.key === "ArrowLeft" || e.key === "ArrowRight")
        step(e.key === "ArrowRight" ? 1 : -1);
    },
    { signal },
  );
  $("#motion").onclick = () => {
    view.still = !view.still;
    refresh();
  };
  $("#light").onclick = () => {
    view.lit = !view.lit;
    const button = $("#light");
    button.setAttribute("aria-pressed", String(view.lit));
    button.title = view.lit ? "收起星光" : "点亮星空";
    button.setAttribute("aria-label", button.title);
    refresh();
  };
  let drag: {
    id: number;
    x: number;
    y: number;
    turn: number;
    pitch: number;
    moved: boolean;
  } | null = null;
  // Opening on pointerup lets a touch browser send its click to a newly
  // revealed tab or control under the finger. Consume the click on canvas.
  let pendingRoom = -1;
  canvas.onclick = () => {
    if (pendingRoom < 0) return;
    const selected = pendingRoom;
    pendingRoom = -1;
    open(selected);
  };
  canvas.onpointerdown = (e) => {
    if (!e.isPrimary || e.button !== 0) return;
    pendingRoom = -1;
    canvas.setPointerCapture(e.pointerId);
    drag = {
      id: e.pointerId,
      x: e.clientX,
      y: e.clientY,
      turn: view.turn,
      pitch: view.pitch,
      moved: false,
    };
    canvas.style.cursor = "grabbing";
  };
  canvas.onpointermove = (e) => {
    if (!drag) {
      if (e.pointerType !== "mouse") return;
      const i = scene?.over(e.clientX, e.clientY) ?? -1;
      if (i !== view.hover) {
        view.hover = i;
        canvas.style.cursor = i >= 0 ? "pointer" : "";
        refresh();
      }
      return;
    }
    if (drag.id !== e.pointerId) return;
    const dx = e.clientX - drag.x,
      dy = e.clientY - drag.y;
    if (Math.hypot(dx, dy) < 5 && !drag.moved) return;
    drag.moved = true;
    view.hover = -1;
    const limit = view.focus ? 0.93 : 0.44;
    view.turn = Math.min(
      limit,
      Math.max(-limit, drag.turn - (dx / room.clientWidth) * 1.74),
    );
    view.pitch = Math.min(
      0.19,
      Math.max(-0.14, drag.pitch + (dy / room.clientHeight) * 0.52),
    );
    refresh();
  };
  canvas.onpointerup = (e) => {
    if (!drag || drag.id !== e.pointerId) return;
    const { moved, x } = drag;
    drag = null;
    canvas.style.cursor = "";
    if (view.narrow && moved && Math.abs(e.clientX - x) > 57 && !view.focus) {
      step(e.clientX < x ? 1 : -1);
      return;
    }
    if (moved || view.focus) return;
    const hit = inactive ? -1 : (scene?.over(e.clientX, e.clientY) ?? -1);
    if (hit >= 0) pendingRoom = hit;
    else if (
      (inactive || !scene) &&
      e.offsetY / room.clientHeight > 0.31 &&
      e.offsetY / room.clientHeight < 0.72
    )
      pendingRoom = view.narrow
        ? view.index
        : Math.min(2, Math.floor((3 * e.offsetX) / room.clientWidth));
    else {
      reset();
      refresh();
    }
  };
  canvas.onpointercancel = canvas.onlostpointercapture = (e) => {
    if (drag?.id === e.pointerId) {
      drag = null;
      canvas.style.cursor = "";
    }
  };
  canvas.onpointerleave = () => {
    view.hover = -1;
    refresh();
  };
  const draw = $<HTMLButtonElement>("#draw");
  const bank = JSON.parse(draw.dataset.notes!) as [string, string][];
  let pool = bank.slice();
  draw.onclick = () => {
    if (!pool.length) pool = bank.slice();
    const [id, title] = pool.splice(
      Math.floor(Math.random() * pool.length),
      1,
    )[0];
    const a = $<HTMLAnchorElement>("#picked");
    a.href = "/blog/" + id;
    a.textContent = title + "　↗";
  };
  refresh();
  import("./scene")
    .then(({ mount }) => {
      if (!signal.aborted) scene = mount(canvas, view, anchor, fallback);
    })
    .catch(fallback);
  return () => {
    cleanup.abort();
    unmount?.();
    scene?.stop();
  };
}
class MageRoom extends HTMLElement {
  private dispose?: () => void;
  connectedCallback() {
    this.dispose = start(this);
  }
  disconnectedCallback() {
    this.dispose?.();
  }
}
if (!customElements.get("mage-room"))
  customElements.define("mage-room", MageRoom);
