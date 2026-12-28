// Illustrations for the memoir. All batches, cycle times and vehicles are fictional.
export function trialRun(area: HTMLElement) {
  const stages = ["清洗", "曝光", "检测"];
  const start = [55, 90, 70];
  area.innerHTML = `<div class="readouts"><div>稳态产量<output></output></div><div>目标<em>60 片 / 时</em></div></div>
    <div class="cycle">${stages.map((name, i) => `<label><span>${name}</span><input aria-label="${name}节拍，单位为秒" type="range" min="40" max="100" step="5" value="${start[i]}"><output></output></label>`).join("")}</div>
    <div class="tools"><button type="button" class="cast">重置</button><span role="status"></span></div>`;
  const controls = Array.from(area.querySelectorAll("input"));
  const update = () => {
    const times = controls.map((s) => +s.value);
    const max = Math.max(...times);
    const rate = Math.floor(3600 / max);
    area.querySelector("output")!.textContent = rate + " 片 / 时";
    controls.forEach((s, i) => {
      s.nextElementSibling!.textContent = times[i] + " 秒";
      s.parentElement!.toggleAttribute("data-slowest", times[i] === max);
    });
    area.querySelector('[role="status"]')!.textContent =
      rate >= 60
        ? "达标了！每道工序都在 60 秒以内。"
        : stages.filter((_, i) => times[i] === max).join("、") +
          "最慢，试试缩短用时。";
  };
  controls.forEach((s) => (s.oninput = update));
  area.querySelector("button")!.onclick = () => {
    controls.forEach((s, i) => (s.value = String(start[i])));
    update();
  };
  update();
}

const cols = 12,
  panels = cols * 6;
const batches = [
  { time: "22:00", defects: [18, 32] },
  { time: "00:00", defects: [13, 44, 59] },
  { time: "02:00", defects: [6, 18, 30, 42, 54, 66, 58] },
  { time: "04:00", defects: [9, 21, 39, 70] },
];
const percent = (bad: number, total: number) =>
  ((1 - bad / total) * 100).toFixed(1) + "%";
const worst = (selected: typeof batches) =>
  selected.reduce((a, b) => (a.defects.length > b.defects.length ? a : b));
export function nightReport(area: HTMLElement, inspect: (id: number) => void) {
  area.innerHTML = `<div class="shift">
    <div><span>批次</span><span>送检</span><span>不良</span><span>良率</span></div>
    ${batches.map((b) => `<label><span><input type="checkbox" checked aria-label="统计 ${b.time} 批次"> ${b.time}</span><span>${panels}</span><span>${b.defects.length}</span><span>${percent(b.defects.length, panels)}</span></label>`).join("")}
    </div><button type="button" class="cast">汇总选中批次</button>
    <output class="report" aria-live="polite"></output><button type="button" class="continue" hidden></button>`;
  const inputs = Array.from(area.querySelectorAll("input"));
  const output = area.querySelector("output")!;
  const summarize = area.querySelector<HTMLButtonElement>(".cast")!;
  const more = area.querySelector<HTMLButtonElement>(".continue")!;
  const selection = () => batches.filter((_, i) => inputs[i].checked);
  inputs.forEach(
    (input) =>
      (input.onchange = () => {
        more.hidden = true;
        summarize.disabled = !selection().length;
        output.textContent = summarize.disabled
          ? "至少选一个批次。"
          : "选择已更新，请重新汇总。";
      }),
  );
  summarize.onclick = () => {
    const rows = selection();
    const total = rows.length * panels,
      bad = rows.reduce((sum, r) => sum + r.defects.length, 0);
    const focus = worst(rows);
    output.textContent = `送检 ${total} 片，合格 ${total - bad} 片，良率 ${percent(bad, total)}。交班提醒：${focus.time} 这批有 ${focus.defects.length} 片不良，建议复查。`;
    more.hidden = false;
    more.textContent = "看 " + focus.time + " 的缺陷分布 →";
    more.onclick = () => inspect(batches.indexOf(focus));
  };
}

export function panelMap(area: HTMLElement, initial: number) {
  area.innerHTML = `<div class="lots">${batches.map((b) => `<button type="button">${b.time}</button>`).join("")}</div>
    <div class="inspection" aria-hidden="true" style="grid-template-columns: repeat(${cols},1fr)">${"<i></i>".repeat(panels)}</div>
    <div class="bench-caption"><span>蓝色合格　橙色 × 不良</span><span>${panels} 片 / 批</span></div><output class="report" aria-live="polite"></output>`;
  const buttons = area.querySelectorAll("button");
  function show(index: number) {
    const { defects } = batches[index];
    buttons.forEach((el, i) =>
      el.setAttribute("aria-pressed", String(i === index)),
    );
    area.querySelectorAll("i").forEach((tile, i) => {
      const bad = defects.includes(i);
      tile.toggleAttribute("data-defect", bad);
      tile.textContent = bad ? "×" : "";
    });
    const column = defects.find(
      (n) =>
        defects.filter((k) => k % cols === n % cols).length === panels / cols,
    );
    area.querySelector("output")!.textContent =
      `不良 ${defects.length} 片，良率 ${percent(defects.length, panels)}。` +
      (column === undefined
        ? "没有整列异常。"
        : "第 " + (1 + (column % cols)) + " 列全部异常，值得追查。");
  }
  buttons.forEach((el, i) => (el.onclick = () => show(i)));
  show(initial);
}

export function campers(area: HTMLElement) {
  const vans = [
    { name: "溪流", beds: 2, h: 235, color: "#8ae7db" },
    { name: "松林", beds: 4, h: 275, color: "#ffcc7e" },
    { name: "远山", beds: 6, h: 310, color: "#c2aeff" },
  ];
  area.innerHTML = `<div class="van-filters">
    <label>几人过夜<select aria-label="几人过夜">${[2, 4, 6].map((n) => `<option value="${n}">${n} 人</option>`).join("")}</select></label>
    <label>车库限高<select aria-label="车库限高">${[320, 300, 250].map((n) => `<option value="${n}">${n / 100} 米</option>`).join("")}</select></label>
    </div><div class="models"></div><output class="report" aria-live="polite"></output>`;
  const [guests, clearance] = area.querySelectorAll("select");
  const update = () => {
    const matched = vans.filter(
      (v) => v.beds >= +guests.value && v.h < +clearance.value,
    );
    const list = area.querySelector(".models")!;
    list.innerHTML = matched
      .map(
        (v) => `<div>
      <svg aria-hidden="true" viewBox="0 0 96 51" fill="${v.color}">
        <path d="M4 40V${17 - 1.5 * v.beds}H64V15H77L90 29V40Z"/>
        <path d="M10 17H27V26H10ZM32 17H47V26H32ZM68 18H75L83 28H68Z" fill="#262142"/>
        <path d="M5 32H50M54 40V17H61V40" fill="none" stroke="#453552" stroke-width="3"/>
        <circle cx="21" cy="40" r="7" stroke="#171329" stroke-width="5"/><circle cx="75" cy="40" r="7" stroke="#171329" stroke-width="5"/>
      </svg><span>${v.name} ${v.beds} 号</span><span>${v.beds} 床</span><span>${(v.h / 100).toFixed(2)} 米</span></div>`,
      )
      .join("");
    area.querySelector("output")!.textContent = matched.length
      ? `共 ${matched.length} 款符合人数和车高条件。`
      : "没有合适的车型，换个限高更宽松的车库试试。";
  };
  guests.onchange = clearance.onchange = update;
  update();
}

export function suggestion(area: HTMLElement) {
  const ideas = [
    "把夜班报表自动发给接班人",
    "在报警记录里加一张缺陷图",
    "为设备贴上报修二维码",
  ];
  area.innerHTML = `<div class="proposal"><select aria-label="改善提案">${ideas.map((idea) => `<option>${idea}</option>`).join("")}</select>
   <ol><li>草稿</li><li>待审批</li><li>已通过</li></ol>
   <output class="report" aria-live="polite"></output><div class="tools"><button type="button" class="cast"></button><button type="button">退回修改</button></div></div>`;
  const choice = area.querySelector("select")!,
    [action, back] = area.querySelectorAll("button");
  function show(step: number, returned = false) {
    choice.disabled = step !== 0;
    area
      .querySelectorAll("li")
      .forEach((item, i) =>
        item.setAttribute("aria-current", step === i ? "step" : "false"),
      );
    area.querySelector("output")!.textContent = returned
      ? "审批人已退回，重新选择一项改善建议后再提交。"
      : [
          "提案人 · 选一条希望解决的问题。",
          "审批人 · 收到新提案「" + choice.value + "」。",
          "提案人 · 你的建议通过了，等待安排实施。",
        ][step];
    back.hidden = step !== 1;
    action.textContent = ["提交提案", "批准", "再提一条"][step];
    action.onclick = () => show((step + 1) % 3);
    back.onclick = () => show(0, true);
  }
  show(0);
}
