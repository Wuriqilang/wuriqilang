type Article = {
  source: string;
  title: string;
  url: string;
  published: string;
  topic: string;
};
type Edition = { updated: string; items: Article[] };

const dayMs = 86400000;
const beijingDate = (instant: number) =>
  new Date(instant + 8 * 3600000).toISOString().slice(0, 10);
const dateLabel = (day: string) =>
  day.slice(0, 4) +
  " 年 " +
  Number(day.slice(5, 7)) +
  " 月 " +
  Number(day.slice(8)) +
  " 日";

export function mountObservatory(root: HTMLElement) {
  const get = <T extends HTMLElement = HTMLElement>(selector: string) =>
    root.querySelector<T>(selector)!;
  const date = get<HTMLTimeElement>(".sky-date");
  const week = get(".sky-week");
  const filters = [
    ...root.querySelectorAll<HTMLButtonElement>(".sky-topics button"),
  ];
  const list = get(".sky-list");
  const notice = get(".sky-notice");
  const empty = get(".sky-empty");
  const action = get<HTMLButtonElement>(".sky-empty button");
  const sync = get<HTMLButtonElement>(".sync");
  let edition: Edition | undefined;
  let chosen = "",
    today = "",
    filter = "全部";
  let active = false,
    failed = false,
    pending = false;
  let lastCheck = 0,
    timer = 0;

  function calendar(now: number) {
    today = beijingDate(now);
    const days = Array.from({ length: 7 }, (_, i) =>
      beijingDate(now - (6 - i) * dayMs),
    );
    if (!days.includes(chosen)) chosen = today;
    week.replaceChildren(
      ...days.map((day) => {
        const b = document.createElement("button");
        const label = document.createElement("span");
        b.dataset.day = day;
        b.setAttribute("aria-label", dateLabel(day));
        label.textContent =
          day === today
            ? "今天"
            : "周" + "日一二三四五六"[new Date(day).getUTCDay()];
        b.append(label, day.slice(8));
        b.onclick = () => select(day, "全部");
        return b;
      }),
    );
  }

  function entry(item: Article) {
    const row = document.createElement("li");
    const link = document.createElement("a");
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.href = item.url;
    const published = document.createElement("time");
    published.dateTime = item.published;
    published.textContent = item.published.slice(11, 16);
    const tag = document.createElement("span");
    tag.dataset.topic = item.topic;
    tag.textContent = item.topic;
    const meta = document.createElement("small");
    meta.append(published, tag, item.source);
    const title = document.createElement("span");
    title.textContent = item.title;
    link.append(meta, title);
    row.append(link);
    return row;
  }

  function select(day: string, topic: string) {
    chosen = day;
    filter = topic;
    render();
    list.scrollTop = 0;
  }

  function render() {
    const rows = (edition?.items ?? []).filter((a) =>
      a.published.startsWith(chosen),
    );
    const matches =
      filter === "全部" ? rows : rows.filter((a) => a.topic === filter);
    date.dateTime = chosen;
    date.textContent = dateLabel(chosen);
    for (const b of week.querySelectorAll("button")) {
      const day = b.dataset.day!;
      b.setAttribute("aria-pressed", String(day === chosen));
      const count = edition?.items.filter((a) =>
        a.published.startsWith(day),
      ).length;
      b.toggleAttribute("data-empty", count === 0);
      b.title =
        count === undefined
          ? dateLabel(day)
          : dateLabel(day) + " · " + count + " 条";
    }
    for (const b of filters) {
      b.setAttribute("aria-pressed", String(b.dataset.topic === filter));
      const count =
        b.dataset.topic === "全部"
          ? rows.length
          : rows.filter((a) => a.topic === b.dataset.topic).length;
      b.querySelector("small")!.textContent = edition ? String(count) : "";
    }
    sync.disabled = pending;
    const stamp = edition?.updated ?? "";
    const stale = edition && Date.now() - Date.parse(stamp) > 2 * 3600000;
    get(".sync span").textContent = pending
      ? "同步中"
      : !stamp
        ? "重试"
        : (stamp.startsWith(today) ? "" : stamp.slice(5, 10) + " ") +
          stamp.slice(11, 16) +
          " 更新";
    notice.textContent =
      edition && (failed || stale)
        ? "同步有延迟，当前显示上次收录的资讯。"
        : "";
    notice.hidden = !notice.textContent;
    // Keep keyboard focus and scroll position when a background check changes nothing.
    if (list.dataset.edition !== stamp + chosen + filter) {
      list.dataset.edition = stamp + chosen + filter;
      list.replaceChildren(...matches.map(entry));
    }
    list.hidden = !matches.length;
    empty.hidden = !!matches.length;
    if (matches.length) return;
    const recent = edition?.items
      .find(
        (a) => a.published.slice(0, 10) >= beijingDate(Date.now() - 6 * dayMs),
      )
      ?.published.slice(0, 10);
    get(".sky-empty p").textContent =
      !edition && pending
        ? "正在同步资讯…"
        : !edition
          ? "暂时无法获取资讯"
          : rows.length
            ? "这一天没有该分类的消息"
            : chosen === today
              ? "今天还没有新消息"
              : "这一天没有收录消息";
    action.hidden = pending && !edition;
    if (rows.length) {
      action.textContent = "查看全部分类";
      action.onclick = () => select(chosen, "全部");
    } else if (recent) {
      action.textContent = "查看最近一期 · " + recent.slice(5);
      action.onclick = () => select(recent, "全部");
    } else {
      action.textContent = "重新获取";
      action.onclick = () => void refresh();
    }
  }

  async function refresh() {
    if (pending || !active) return;
    pending = true;
    const now = Date.now();
    if (today !== beijingDate(now)) {
      if (chosen === today) chosen = beijingDate(now);
      calendar(now);
    }
    render();
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 12000);
    try {
      const response = await fetch("/observatory/news.json", {
        cache: "no-store",
        signal: controller.signal,
      });
      if (!response.ok) throw Error();
      const data: Edition = await response.json();
      if (
        !Number.isFinite(Date.parse(data.updated)) ||
        !Array.isArray(data.items)
      )
        throw Error();
      data.items = data.items.filter(
        (a) =>
          a &&
          [a.source, a.title, a.url, a.topic, a.published].every(
            (v) => typeof v === "string",
          ) &&
          /^https:\/\/[^/]+\//i.test(a.url) &&
          Number.isFinite(Date.parse(a.published)),
      );
      if (!data.items.length) throw Error();
      edition = data;
      failed = false;
    } catch {
      failed = true;
    } finally {
      clearTimeout(timeout);
      pending = false;
      lastCheck = Date.now();
      render();
    }
  }
  filters.forEach((b) => (b.onclick = () => select(chosen, b.dataset.topic!)));
  sync.onclick = () => void refresh();
  function check() {
    if (
      !document.hidden &&
      active &&
      (beijingDate(Date.now()) !== today || Date.now() - lastCheck >= 5 * 60000)
    )
      void refresh();
  }
  document.addEventListener("visibilitychange", check);
  return {
    setActive(on: boolean) {
      if (on === active) return;
      active = on;
      clearInterval(timer);
      if (on) {
        calendar(Date.now());
        select(today, "全部");
        if (!edition || failed || Date.now() - lastCheck > 60000)
          void refresh();
        timer = window.setInterval(check, 60000);
      }
    },
  };
}
