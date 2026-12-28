import { destinations, works, spells } from "./collection";
import { tour } from "../atrium/tour";
import { nightSky } from "./night";
import { rooms } from "../tower/rooms";
import { experiment, type Visit } from "../tower/experiments";

const root = document.querySelector<HTMLElement>(".quest")!;
const $ = <E extends HTMLElement = HTMLElement>(s: string) =>
  root.querySelector<E>(s)!;
const all = <E extends HTMLElement = HTMLElement>(s: string) =>
  Array.from(root.querySelectorAll<E>(s));
const screens = all("[data-screen]");
const back = $<HTMLAnchorElement>(".escape");
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
const relic = $<HTMLDialogElement>(".relic");
const mail = $<HTMLDialogElement>(".mail");
let zone = "gate",
  chosen = 4,
  busy = false,
  returnZone = "gate";
const points = all<HTMLAnchorElement>(".room-point");
const sound = $("button.sound");
let audio: AudioContext | undefined;
let audible = false;
function play(notes: number[]) {
  if (!audible || !audio) return;
  const ctx = audio;
  notes.forEach((note, i) => {
    const tone = ctx.createOscillator(),
      vol = ctx.createGain();
    const start = ctx.currentTime + i * 0.077;
    tone.type = "triangle";
    tone.frequency.value = note;
    vol.gain.setValueAtTime(0.0001, start);
    vol.gain.exponentialRampToValueAtTime(0.095, start + 0.012);
    vol.gain.exponentialRampToValueAtTime(0.0001, start + 0.29);
    tone.connect(vol).connect(ctx.destination);
    tone.start(start);
    tone.stop(start + 0.31);
  });
}
sound.onclick = () => {
  if (!window.AudioContext) return;
  audio ??= new AudioContext();
  void audio.resume();
  audible = !audible;
  sound.setAttribute("aria-pressed", String(audible));
  sound.title = audible ? "关闭音效" : "开启音效";
  sound.setAttribute("aria-label", sound.title);
  play([523, 659, 784]);
};
nightSky($(".landscape"), reduced, play);

// Use the library as the single source for both the lucky link and letters.
const books = all<HTMLAnchorElement>(".book");
const picks = books.filter((b) => b.dataset.group === "picks");
function randomArticle() {
  const link = $<HTMLAnchorElement>(".random-read");
  link.href = books[Math.floor(Math.random() * books.length)].href;
}
randomArticle();
$(".reading-paths a[href='#library']").onclick = () => {
  $<HTMLInputElement>("#find-book").value = "";
  $("[data-filter='picks']").click();
};
let unread: HTMLAnchorElement[] = [];
function readLetter() {
  if (!unread.length) unread = [...picks];
  const [book] = unread.splice(Math.floor(Math.random() * unread.length), 1);
  mail.querySelector("small")!.textContent =
    book.querySelector("small")!.textContent;
  $("#mail-title").textContent = book.querySelector("b")!.textContent;
  mail.querySelector("p")!.textContent =
    book.querySelector("p")?.textContent ?? "";
  mail.querySelector("a")!.href = book.href;
  if (!mail.open) mail.showModal();
  play([659, 784, 988]);
}
$(".window-light").onclick = readLetter;
$(".mail-actions button").onclick = readLetter;
mail.onclick = (e) => {
  if (e.target !== mail) return;
  const { left, right, top, bottom } = mail.getBoundingClientRect();
  if (
    e.clientX < left ||
    e.clientX > right ||
    e.clientY < top ||
    e.clientY > bottom
  )
    mail.close();
};
const journey = tour(root, reduced, points, walk, (inHall) => {
  if (busy) {
    busy = false;
    root.removeAttribute("data-transit");
    points.forEach((p) => p.classList.remove("chosen"));
  }
  zone = inHall ? "tower" : "gate";
  root.dataset.zone = zone;
  $(".where").textContent = inHall ? "塔内大厅" : "";
  document.title = (inHall ? "塔内大厅 · " : "") + "乌日其浪的魔法塔";
  if (inHall) {
    back.href = "#gate";
    $("a.escape span").textContent = "回到塔外";
  }
});
function screen() {
  const dest = location.hash.slice(1);
  const previous = zone;
  zone = screens.some((s) => s.dataset.screen === dest) ? dest : "gate";
  if (zone === "about" && previous !== "about")
    returnZone =
      previous === "gate" && journey.at() > 0
        ? "chapter-" + journey.at()
        : previous;
  busy = false;
  root.removeAttribute("data-transit");
  if (relic.open) relic.close();
  if (mail.open) mail.close();
  root.dataset.zone = zone;
  screens.forEach((s) => (s.hidden = s.dataset.screen !== zone));
  const parent =
    zone === "about" ? returnZone : zone === "tower" ? "gate" : "tower";
  back.href = "#" + parent;
  $("a.escape span").textContent = parent.startsWith("chapter-")
    ? "继续阅读"
    : parent === "gate"
      ? "回到塔外"
      : parent === "tower"
        ? "返回大厅"
        : "返回房间";
  const label =
    destinations.find((d) => d.key === zone)?.title ??
    (
      { gate: "", about: "关于塔主", tower: "塔内大厅" } as Record<
        string,
        string
      >
    )[zone];
  $(".where").textContent = zone === "tower" || zone === "forge" ? label : "";
  document.title = (label ? label + " · " : "") + "乌日其浪的魔法塔";
  const active = $('[data-screen="' + zone + '"]');
  active.tabIndex = -1;
  active.focus({ preventScroll: true });
  if (zone === "tower") {
    const old = destinations.findIndex((d) => d.key === previous);
    chosen = old >= 0 ? old : 4;
    points.forEach((p) => p.classList.remove("chosen"));
  }
  journey.sync(dest, zone === "gate" || zone === "tower");
  document.body.scrollTop = 0;
  if (!reduced.matches && zone !== previous) {
    active.animate(
      [
        { opacity: 0.25, transform: "scale(.971)" },
        { opacity: 1, transform: "scale(1)" },
      ],
      { duration: 300, easing: "ease-out" },
    );
  }
}
window.addEventListener("hashchange", screen);
window.addEventListener("pageshow", (e) => {
  if (e.persisted) {
    randomArticle();
    screen();
  }
});
function arrive(id: string) {
  if (id === "portal") location.assign("/game/");
  else location.hash = id;
}
async function walk(index: number) {
  if (busy || zone !== "tower") return;
  busy = true;
  chosen = index;
  const { key } = destinations[index];
  points.forEach((p, i) => p.classList.toggle("chosen", i === index));
  play(index === 4 ? [392, 523, 659, 784, 1047] : [523, 784]);
  if (!reduced.matches && journey.enter(index)) {
    root.dataset.transit = key;
    await new Promise((resolve) => setTimeout(resolve, 570));
  }
  if (busy && zone === "tower") arrive(key);
}
all<HTMLAnchorElement>("[data-walk]").forEach(
  (link) =>
    (link.onclick = (e) => {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      e.preventDefault();
      void walk(Number(link.dataset.walk));
    }),
);
all<HTMLAnchorElement>(".approach,.enter").forEach(
  (a) =>
    (a.onclick = (e) => {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      e.preventDefault();
      if (busy) return;
      busy = true;
      play([392, 523, 659, 784]);
      root.dataset.transit = "gate";
      window.setTimeout(
        () => {
          if (busy && zone === "gate") arrive("tower");
        },
        reduced.matches ? 0 : 410,
      );
    }),
);
window.addEventListener("keydown", (e) => {
  if (
    relic.open ||
    mail.open ||
    document.querySelector(".search-modal.show") ||
    e.altKey ||
    e.metaKey ||
    e.ctrlKey
  )
    return;
  const editing = (e.target as Element).matches("input,textarea,select");
  if (e.key === "Escape" && zone !== "gate") {
    if (editing) {
      (e.target as HTMLElement).blur();
      return;
    }
    e.preventDefault();
    back.click();
    return;
  }
  if (editing || busy) return;
  if (zone === "gate" && journey.at() > 0) {
    if (e.key === "Escape") {
      journey.jump(0);
      return;
    }
    if (
      [
        "ArrowDown",
        "ArrowUp",
        "PageDown",
        "PageUp",
        "ArrowRight",
        "ArrowLeft",
      ].includes(e.key)
    ) {
      e.preventDefault();
      journey.jump(
        journey.at() +
          (["ArrowDown", "PageDown", "ArrowRight"].includes(e.key) ? 1 : -1),
      );
    }
    return;
  }
  if (zone === "gate" && ["ArrowDown", "PageDown"].includes(e.key)) {
    e.preventDefault();
    journey.jump(1);
    return;
  }
  if (
    e.key === "Enter" &&
    zone === "gate" &&
    !(e.target as Element).closest("button,a")
  ) {
    e.preventDefault();
    $(".enter").click();
    return;
  }
  if (zone !== "tower") return;
  if (e.key === "PageUp") {
    e.preventDefault();
    journey.jump(journey.at() - 1);
    return;
  }
  const move = (
    {
      ArrowUp: 0,
      ArrowRight: 1,
      ArrowDown: 2,
      ArrowLeft: 3,
      w: 0,
      d: 1,
      s: 2,
      a: 3,
    } as Record<string, number>
  )[e.key];
  if (move != null) {
    e.preventDefault();
    const focus = points.indexOf(document.activeElement as HTMLAnchorElement);
    if (focus >= 0) chosen = focus;
    chosen = [
      [2, 1, 4, 1],
      [3, 0, 4, 0],
      [4, 3, 0, 3],
      [4, 2, 1, 2],
      [0, 1, 3, 2],
    ][chosen][move];
    points[chosen].focus({ preventScroll: true });
  } else if (e.key === "Enter" && !(e.target as Element).closest("button,a")) {
    e.preventDefault();
    void walk(chosen);
  }
});
const memory: Visit = { sample: 4, threshold: 35 };
let clearDemo: (() => void) | undefined;
let work = -1;
function showDialog(
  name: string,
  detail: string,
  role: string,
  original: boolean,
) {
  $("#project-title").textContent = name;
  $(".role").textContent = role;
  $(".story").textContent = detail;
  $("#originals").hidden = !original;
  $("#demonstrator").hidden = original;
  if (!relic.open) relic.showModal();
  $(".relic-body").scrollTop = 0;
  play([659, 988]);
}
function gallery(i: number) {
  clearDemo?.();
  const w = works[i];
  work = i;
  showDialog(w.name, w.detail, w.role, true);
  const more = $("[data-demo].chip");
  more.hidden = !w.demo;
  more.dataset.demo = w.demo?.join("-") ?? "";
  function show(n: number) {
    const [title, src] = w.pictures[n];
    const image = $<HTMLImageElement>(".shot img");
    const status = $(".status");
    status.textContent = "正在载入项目原图…";
    image.alt = w.name + " · " + title;
    image.onload = () => (status.textContent = "");
    image.onerror = () =>
      (status.textContent = "图片暂时无法载入，可以在新窗口查看原图。");
    image.src = src;
    for (const a of all<HTMLAnchorElement>(".zoomlink,.shot")) a.href = src;
    all(".photos button").forEach((b, j) =>
      b.setAttribute("aria-pressed", String(n === j)),
    );
  }
  $(".photos").replaceChildren(
    ...w.pictures.map(([name], j) => {
      const b = document.createElement("button");
      b.textContent = name;
      b.onclick = () => show(j);
      return b;
    }),
  );
  show(0);
}
const choose = $<HTMLSelectElement>("#demonstrator select");
function run(i: number, j: number) {
  clearDemo?.();
  const p = rooms[i].projects[j];
  const text = p.text;
  showDialog(p.name, text, p.tag, false);
  choose.value = i + "-" + j;
  const original = works.findIndex((w) => w.demo?.join("-") === choose.value);
  $(".to-original").hidden = original < 0;
  $(".to-original").onclick = () => gallery(original);
  clearDemo = experiment($("#experiment"), i, j, memory, () => {}, run);
}
function demo(key: string) {
  const [i, j] = key.split("-").map(Number);
  run(i, j);
}
choose.onchange = () => demo(choose.value);
all("[data-demo]").forEach((b) => (b.onclick = () => demo(b.dataset.demo!)));
all("[data-work]").forEach(
  (b) => (b.onclick = () => gallery(Number(b.dataset.work))),
);
relic.onclick = (e) => {
  if (e.target === relic) relic.close();
};
relic.onclose = () => {
  clearDemo?.();
  work = -1;
};
relic.onkeydown = (e) => {
  if (
    work < 0 ||
    $("#originals").hidden ||
    !["ArrowLeft", "ArrowRight"].includes(e.key)
  )
    return;
  const photos = all(".photos button");
  const current = photos.findIndex(
    (b) => b.getAttribute("aria-pressed") === "true",
  );
  photos[
    (current + (e.key === "ArrowRight" ? 1 : -1) + photos.length) %
      photos.length
  ].click();
};
for (const room of all(".wing")) {
  const tabs = Array.from(
    room.querySelectorAll<HTMLButtonElement>("[data-filter]"),
  );
  if (!tabs.length) continue;
  const entries = Array.from(
    room.querySelectorAll<HTMLElement>("[data-group]"),
  );
  const input = room.querySelector<HTMLInputElement>("input");
  const filter = () => {
    const choice = tabs.find((b) => b.getAttribute("aria-pressed") === "true")!
      .dataset.filter;
    const query = input?.value.toLowerCase().trim() ?? "";
    for (const a of entries) {
      const match = (a.textContent + " " + (a.dataset.tags || ""))
        .toLowerCase()
        .includes(query);
      a.hidden = !(match && (choice === "全部" || choice === a.dataset.group));
    }
    if (input) $(".none").hidden = entries.some((a) => !a.hidden);
    room.querySelector(".scroll")!.scrollTop = 0;
  };
  tabs.forEach(
    (b) =>
      (b.onclick = () => {
        tabs.forEach((t) => t.setAttribute("aria-pressed", String(t === b)));
        filter();
        play([587]);
      }),
  );
  if (input) input.oninput = filter;
}
for (const [i, entry] of all(".spell").entries()) {
  const box = entry.querySelector("textarea")!;
  const copy = entry.querySelector<HTMLButtonElement>("[data-copy]")!;
  const reset = () => (copy.textContent = "复制咒语");
  box.oninput = reset;
  entry.querySelector<HTMLButtonElement>("[data-reset]")!.onclick = () => {
    box.value = spells[i].body;
    reset();
  };
  copy.onclick = async () => {
    try {
      await navigator.clipboard.writeText(box.value);
      copy.textContent = "已复制 ✓";
      play([784, 1047]);
      setTimeout(reset, 2200);
    } catch {
      box.focus();
      box.select();
      copy.textContent = "已选中，请手动复制";
    }
  };
}
screen();
