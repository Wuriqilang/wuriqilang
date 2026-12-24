const desk = document.querySelector<HTMLElement>(".codex")!;
const get = <T extends HTMLElement = HTMLElement>(s: string) =>
  desk.querySelector<T>(s)!;
const article = get(".leaves");
const turn = get(".turn");
const mode = get<HTMLButtonElement>("[data-mode]");
const light = get("[data-light]");
const ribbon = get(".ribbon");
const index = get<HTMLDialogElement>(".book-index");
const plate = get<HTMLDialogElement>(".plate");
const range = get<HTMLInputElement>(".folio-range input");
const back = get<HTMLButtonElement>("[data-back]");
const forward = get<HTMLButtonElement>("[data-forward]");
const numbers = [...desk.querySelectorAll(".folio-no")];
const key = "tower:leaf:" + desk.dataset.book;
function read(name: string) {
  try {
    return localStorage.getItem(name);
  } catch {
    return null;
  }
}
function save(name: string, value: string) {
  try {
    localStorage.setItem(name, value);
    return true;
  } catch {
    return false;
  }
}
let toast: number;
function say(text: string) {
  const status = get(".announcer");
  status.textContent = text;
  clearTimeout(toast);
  toast = window.setTimeout(() => (status.textContent = ""), 2100);
}
function setNight(on: boolean) {
  desk.toggleAttribute("data-night", on);
  light.setAttribute("aria-pressed", String(on));
  light.title = on ? "切换羊皮纸" : "切换夜读";
  light.setAttribute("aria-label", light.title);
}
setNight(read("tower:ink") === "night");
light.onclick = () => {
  const on = !desk.hasAttribute("data-night");
  setNight(on);
  save("tower:ink", on ? "night" : "paper");
};

// Reserve a stable frame for each illustration in paged mode.
function magnify(src: string, alt: string) {
  const img = get<HTMLImageElement>(".plate img");
  img.src = src;
  img.alt = alt || "文章插图";
  get<HTMLAnchorElement>(".plate a").href = src;
  plate.showModal();
}
for (const img of article.querySelectorAll("img")) {
  if (img.closest("a")) continue;
  img.tabIndex = 0;
  img.setAttribute("role", "button");
  img.setAttribute("aria-label", "放大插图 " + (img.alt || ""));
  img.onclick = () => magnify(img.src, img.alt);
  img.onkeydown = (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      img.click();
    }
  };
}
const cover = get<HTMLAnchorElement>("[data-plate]");
if (cover)
  cover.onclick = (e) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    magnify(cover.href, "封面原图");
  };
for (const pre of article.querySelectorAll("pre")) {
  pre.removeAttribute("tabindex");
  const bar = document.createElement("div");
  bar.className = "code-tools";
  bar.textContent = pre.dataset.language || "Code";
  const copy = document.createElement("button");
  copy.textContent = "复制代码";
  copy.onclick = async () => {
    try {
      await navigator.clipboard.writeText(pre.textContent ?? "");
      copy.textContent = "已复制";
    } catch {
      const r = document.createRange();
      r.selectNodeContents(pre);
      const sel = window.getSelection();
      sel?.removeAllRanges();
      sel?.addRange(r);
      copy.textContent = "请手动复制";
    }
    setTimeout(() => (copy.textContent = "复制代码"), 1800);
  };
  bar.append(copy);
  pre.before(bar);
}

// References into the source text survive font, window and layout changes.
// Keep individual highlighted lines as anchors for very long snippets.
const anchors = [
  ...article.querySelectorAll<HTMLElement>(
    "header, h1, h2, h3, h4, h5, h6, p, li, .line, table, img, iframe, .next-book, .shelve",
  ),
];
let bookmark = read(key) ? Number(read(key)) : -1;
const hasMark = () => !!anchors[bookmark];
let paged = false,
  columns = 1,
  count = 1,
  first = 0,
  step = 0,
  current = 0;
const rect = (el: Element) =>
  el.getClientRects()[0] || el.getBoundingClientRect();
const visibleStart = () => {
  const box = article.getBoundingClientRect();
  const top = paged ? box.top : get(".deskbar").getBoundingClientRect().bottom;
  const x = box.left;
  // The ordered anchor list follows the writing direction, then the next leaf.
  let lo = 0,
    hi = anchors.length;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    const box = rect(anchors[mid]);
    if (paged ? box.left < x - 1 : box.top < top - 1) lo = mid + 1;
    else hi = mid;
  }
  // A long paragraph may start above the toolbar and still fill the screen.
  if (!paged && lo > 0 && rect(anchors[lo - 1]).bottom > top + 12)
    return lo - 1;
  return Math.min(lo, anchors.length - 1);
};
const pageOf = (el: Element) =>
  Math.max(
    0,
    Math.floor(
      (article.scrollLeft +
        rect(el).left -
        article.getBoundingClientRect().left +
        1) /
        step,
    ),
  );
function syncMark() {
  const on =
    hasMark() &&
    (paged
      ? Math.floor(pageOf(anchors[bookmark]) / columns) * columns === first
      : bookmark === current);
  ribbon.setAttribute("aria-pressed", String(on));
  ribbon.title = on ? "移除此书签" : "在此页夹书签";
  ribbon.setAttribute("aria-label", ribbon.title);
}
function display() {
  const last = Math.min(count, first + columns);
  numbers.forEach(
    (n, i) => (n.textContent = first + i < count ? String(first + i + 1) : ""),
  );
  get(".folio-range output").textContent =
    (last > first + 1 ? first + 1 + "–" + last : String(last)) + " / " + count;
  range.max = String(Math.ceil(count / columns));
  range.value = String(1 + first / columns);
  range.style.setProperty(
    "--progress",
    (100 * (Number(range.value) - 1)) / Math.max(1, Number(range.max) - 1) +
      "%",
  );
  back.disabled = first === 0;
  forward.disabled = last === count;
  current = visibleStart();
  syncMark();
}
function pageTo(page: number, animate = false) {
  const to =
    Math.floor(Math.max(0, Math.min(count - 1, page)) / columns) * columns;
  if (
    animate &&
    first !== to &&
    !matchMedia("(prefers-reduced-motion: reduce)").matches
  ) {
    const direction = to > first ? 1 : -1;
    turn.getAnimations().forEach((a) => a.cancel());
    turn.style.display = "flex";
    const degrees = columns === 1 ? [-90, 0] : [-180, 0];
    if (direction > 0) degrees.reverse();
    const flip = turn.animate(
      degrees.map((deg) => ({ transform: "rotateY(" + deg + "deg)" })),
      {
        duration: 410,
        easing: "cubic-bezier(.35,.1,.23,1)",
      },
    );
    flip.onfinish = () => (turn.style.display = "");
  }
  first = to;
  article.scrollLeft = Math.round(first * step);
  display();
}
function locate(target: HTMLElement, animate = false) {
  if (paged) pageTo(pageOf(target), animate);
  else {
    if (target.id === "frontispiece") document.body.scrollTop = 0;
    else target.scrollIntoView({ block: "start" });
    current = visibleStart();
    syncMark();
  }
}
function measure(target: HTMLElement) {
  if (paged) {
    article.removeAttribute("data-odd");
    article.removeAttribute("data-short");
    const css = getComputedStyle(article);
    columns = Number(css.columnCount);
    const gap = parseFloat(css.columnGap);
    step = (article.getBoundingClientRect().width + gap) / columns;
    count = Math.max(1, Math.round((article.scrollWidth + gap) / step));
    // Columns report at least the viewport width, even when the right leaf is empty.
    if (columns === 2 && count === 2 && pageOf(get(".shelve")) === 0)
      article.setAttribute("data-short", "");
    article.toggleAttribute("data-odd", columns === 2 && count % 2 === 1);
  }
  locate(target);
}
function setMode(wantPages: boolean, target: HTMLElement) {
  paged = wantPages;
  desk.toggleAttribute("data-paged", paged);
  get("[data-mode] span").textContent = paged ? "连续阅读" : "翻页阅读";
  if (paged) {
    article.before(ribbon);
    document.body.scrollTop = 0;
  } else {
    get(".book-tools").prepend(ribbon);
    article.scrollLeft = 0;
  }
  measure(target);
}
mode.onclick = () => {
  const target = anchors[visibleStart()];
  preferPages = !paged;
  setMode(preferPages, target);
  save("tower:layout", paged ? "pages" : "scroll");
};
ribbon.onclick = () => {
  bookmark =
    ribbon.getAttribute("aria-pressed") === "true" ? -1 : visibleStart();
  const ok = save(key, hasMark() ? String(bookmark) : "");
  say(
    hasMark()
      ? ok
        ? "已夹书签，可从目录返回"
        : "书签仅本次有效"
      : "已移除书签",
  );
  syncMark();
};
function fragment(hash: string) {
  try {
    return document.getElementById(decodeURIComponent(hash.slice(1)));
  } catch {
    return null;
  }
}
const resume = get<HTMLButtonElement>(".saved");
resume.onclick = () => {
  index.close();
  if (hasMark()) locate(anchors[bookmark], true);
};
const links = [...index.querySelectorAll<HTMLAnchorElement>("nav a")];
get("[data-index]").onclick = () => {
  resume.hidden = !hasMark();
  if (hasMark())
    resume.textContent =
      "✦ 回到书签" +
      (paged ? " · 第 " + (pageOf(anchors[bookmark]) + 1) + " 页" : "");
  let active;
  for (const link of links) {
    const target = fragment(link.hash);
    if (!target) continue;
    link.removeAttribute("aria-current");
    link.querySelector("span")!.textContent = paged
      ? String(1 + pageOf(target))
      : "";
    if (
      paged
        ? pageOf(target) <= first
        : target.getBoundingClientRect().top < innerHeight / 3
    )
      active = link;
  }
  active?.setAttribute("aria-current", "location");
  index.showModal();
};
for (const dialog of [index, plate]) {
  dialog.onclick = (e) => {
    if (e.target !== dialog) return;
    const b = dialog.getBoundingClientRect();
    if (
      e.clientX < b.left ||
      e.clientX > b.right ||
      e.clientY < b.top ||
      e.clientY > b.bottom
    )
      dialog.close();
  };
}
desk.addEventListener("click", (e) => {
  const a = (e.target as Element).closest<HTMLAnchorElement>('a[href^="#"]');
  if (!a || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
  const target = fragment(a.hash);
  if (!target || !article.contains(target)) return;
  e.preventDefault();
  if (index.open) index.close();
  history.replaceState(history.state, "", a.hash);
  locate(target, true);
});
window.addEventListener("hashchange", () => {
  const target = fragment(location.hash);
  if (target && article.contains(target)) locate(target);
});
back.onclick = () => pageTo(first - columns, true);
forward.onclick = () => pageTo(first + columns, true);
range.oninput = () => pageTo((Number(range.value) - 1) * columns);
const blocked = () =>
  !paged ||
  index.open ||
  plate.open ||
  !!document.querySelector(".search-modal.show");
window.addEventListener("keydown", (e) => {
  if (
    blocked() ||
    e.metaKey ||
    e.ctrlKey ||
    e.altKey ||
    (e.target as Element).closest("textarea,input,select")
  )
    return;
  if (e.key === " " && (e.target as Element).closest("button,a,[role=button]"))
    return;
  const jump: Record<string, number> = {
    ArrowRight: columns,
    PageDown: columns,
    " ": columns,
    ArrowLeft: -columns,
    PageUp: -columns,
    Home: -count,
    End: count,
  };
  if (Object.hasOwn(jump, e.key)) {
    e.preventDefault();
    pageTo(first + jump[e.key], true);
  }
});
let wheelTime = -Infinity;
desk.addEventListener(
  "wheel",
  (e) => {
    if (blocked() || e.ctrlKey || (e.target as Element).closest("table"))
      return;
    const delta = Math.abs(e.deltaY) > Math.abs(e.deltaX) ? e.deltaY : e.deltaX;
    if (Math.abs(delta) < 8 && e.deltaMode === 0) return;
    e.preventDefault();
    const now = performance.now();
    if (now - wheelTime > 380) pageTo(first + Math.sign(delta) * columns, true);
    wheelTime = now;
  },
  { passive: false },
);
let start: Touch | null = null;
article.addEventListener(
  "touchstart",
  (e) => {
    start =
      e.touches.length === 1 && !(e.target as Element).closest("table")
        ? e.touches[0]
        : null;
  },
  { passive: true },
);
article.addEventListener("touchend", (e) => {
  if (!start || blocked() || window.getSelection()?.type === "Range") return;
  const x = start.clientX - e.changedTouches[0].clientX;
  const y = start.clientY - e.changedTouches[0].clientY;
  if (Math.abs(x) > 48 && Math.abs(x) > Math.abs(y))
    pageTo(first + Math.sign(x) * columns, true);
  start = null;
});
document.body.addEventListener(
  "scroll",
  () => {
    if (!paged) {
      current = visibleStart();
      syncMark();
    }
  },
  { passive: true },
);
article.addEventListener("focusin", (e) => {
  const target = e.target as HTMLElement;
  if (paged) pageTo(pageOf(target));
});
let preferPages = read("tower:layout") !== "scroll";
const canPage = () => preferPages && innerHeight >= 480;
setMode(canPage(), fragment(location.hash) || anchors[0]);
let resizeFrame = 0;
const reflow = () => {
  cancelAnimationFrame(resizeFrame);
  resizeFrame = requestAnimationFrame(() => {
    if (canPage() !== paged) setMode(canPage(), anchors[current]);
    else if (paged) measure(anchors[current]);
  });
};
window.addEventListener("resize", reflow);
document.fonts.ready.then(reflow);
