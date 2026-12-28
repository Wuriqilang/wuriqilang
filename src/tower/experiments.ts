import { trialRun, nightReport, panelMap, campers, suggestion } from "./decade";
// These miniature interactions use local example data, never a production endpoint.
export interface Visit {
  batch?: number;
  sample: number;
  threshold: number;
  decision?: { value: number; limit: number; warn: boolean };
  layout?: number[][];
  modules?: string[];
}

const curve = [26, 27, 25, 28, 29, 28, 35, 42, 37, 32, 30, 27];
const times = curve.map((_, i) => "14:" + String(i * 5).padStart(2, "0"));
const status = (warn: boolean) => (warn ? "发送告警" : "仅记录");
const opts = (names: string[]) =>
  names.map((t, i) => '<option value="' + i + '">' + t + "</option>").join("");

export function experiment(
  area: HTMLElement,
  section: number,
  index: number,
  memory: Visit,
  emit: (value: number, pulse?: boolean) => void,
  jump: (room: number, work: number) => void,
) {
  const $ = <E extends HTMLElement = HTMLElement>(s: string) =>
    area.querySelector<E>(s)!;

  area.replaceChildren();
  function next(label: string, section: number, tab: number) {
    const b = document.createElement("button");
    b.className = "continue";
    b.textContent = label + " →";
    b.onclick = () => jump(section, tab);
    area.appendChild(b);
    return b;
  }
  if (section === 0 && index === 0) {
    const x = (i: number) => 8 + i * 25;
    const y = (i: number) => 65 - (curve[i] - 23) * 2.9;
    area.innerHTML = `<div class="reading"><span id="stamp"></span><output></output></div>
      <svg class="trace" viewBox="0 0 291 71" aria-hidden="true">
       <path d="M8 65H283M8 34H283M8 4H283" fill="none" stroke="#f0f3ff20"/>
       <path d="M8 30.2H283" fill="none" stroke="#f7a06fb0" stroke-dasharray="4 6"/>
       <polyline points="${curve.map((v, i) => [x(i), y(i)].join(",")).join(" ")}" fill="none" stroke="#8edaff" stroke-width="2.5" stroke-linejoin="round" />
       <line id="line" stroke="currentColor" y1="4" y2="67"/><circle id="dot" fill="currentColor" r="4.6"/>
      </svg>
      <input type="range" min="0" max="11" aria-label="选择采样时刻" value="${memory.sample}"/>
      <div class="bench-caption"><span>14:00</span><span>参考上限 35°C</span><span>14:55</span></div>`;
    const slider = $<HTMLInputElement>("input");
    const read = (pulse: boolean) => {
      const i = Number(slider.value),
        v = curve[i],
        warn = v > 35;
      memory.sample = i;
      $("#stamp").textContent = "炉温 · " + times[i];
      $("output").textContent = v + "°C　" + (warn ? "超温" : "正常");
      slider.setAttribute("aria-valuetext", times[i] + "，" + v + " 摄氏度");
      $(".trace").style.color = $("output").style.color = warn
        ? "#ff987e"
        : "#97e5ff";
      $("#dot").setAttribute("cx", String(x(i)));
      $("#dot").setAttribute("cy", String(y(i)));
      for (const a of ["x1", "x2"]) $("#line").setAttribute(a, String(x(i)));
      emit(warn ? 1 : 0, pulse);
    };
    slider.oninput = () => read(true);
    read(false);
    next("交给 Workflow 判断", 1, 0);
  }
  if (section === 0 && index === 1) {
    const data = [
      ["炉温", "temperature", curve[memory.sample], "°C", 60],
      ["蒸汽压力", "pressure", 2.7, "bar", 4],
      ["储液量", "volume", 16, "L", 80],
    ] as const;
    area.innerHTML = `<select aria-label="选择仪表绑定字段">${opts(data.map((d) => d[0] + "  ·  " + d[1]))}</select>
      <div class="reading"><span>指针仪表</span><output></output></div><div class="level"><div></div></div><div class="bench-caption"><span>0</span><span id="scale"></span></div>`;
    const bind = () => {
      const [, , value, unit, max] =
        data[$<HTMLSelectElement>("select").selectedIndex];
      $("output").textContent = value + " " + unit;
      $("#scale").textContent = max + " " + unit;
      $(".level div").style.width = (value / max) * 100 + "%";
      emit(value / max);
    };
    $("select").onchange = bind;
    bind();
  }
  if (section === 0 && index === 2) {
    area.innerHTML =
      '<select aria-label="汇总时间跨度">' +
      opts(["每 5 分钟", "每 15 分钟均值", "每半小时均值"]) +
      '</select><div class="bars"></div><output></output>';
    const show = () => {
      const step = [1, 3, 6][$<HTMLSelectElement>("select").selectedIndex];
      const values = Array.from(
        { length: 12 / step },
        (_, i) =>
          curve.slice(i * step, (i + 1) * step).reduce((s, v) => s + v, 0) /
          step,
      );
      const peak = Math.max(...values);
      $(".bars").replaceChildren(
        ...values.map((v) => {
          const bar = document.createElement("i");
          bar.style.height = v * 2 + "%";
          bar.style.backgroundColor = v > 35 ? "#ff987e" : "#80cff9";
          bar.title = v.toFixed(1) + "°C";
          return bar;
        }),
      );
      $("output").textContent =
        "图中最高值 " + peak.toFixed(1) + "°C　·　原始峰值 42°C";
      emit(peak > 35 ? 1 : 0);
    };
    $("select").onchange = show;
    show();
  }
  if (section === 0 && index === 3) trialRun(area);
  if (section === 0 && index === 4)
    nightReport(area, (i) => {
      memory.batch = i;
      jump(0, 5);
    });
  if (section === 0 && index === 5) {
    panelMap(area, memory.batch ?? 2);
    memory.batch = undefined;
    next("追查一次设备异常", 0, 0);
  }
  if (section === 2 && index === 2) campers(area);
  if (section === 2 && index === 3) suggestion(area);
  if (section === 1 && index === 0) {
    const v = curve[memory.sample];
    area.innerHTML = `<label class="reading">高于阈值就告警 <output></output></label>
    <input type="range" min="20" max="45" value="${memory.threshold}" aria-label="温度阈值"/>
    <div class="pipeline"><span>读数 ${v}°C</span>→<span id="predicate">判断</span>→<span id="action">待执行</span></div>
    <div class="tools"><button type="button" class="cast">运行工作流</button><button type="button" id="choose">换个读数</button></div>`;
    const slider = $<HTMLInputElement>("input");
    const read = () => {
      memory.threshold = +slider.value;
      $("output").textContent = slider.value + "°C";
      $("#predicate").textContent = "> " + slider.value + "°C";
      $("#action").textContent = "待执行";
      $(".pipeline").removeAttribute("data-done");
      area.querySelector(".continue")?.remove();
    };
    slider.oninput = read;
    read();
    $("#choose").onclick = () => jump(0, 0);
    $(".cast").onclick = () => {
      const warn = v > memory.threshold;
      memory.decision = { value: v, limit: memory.threshold, warn };
      const chart = $(".pipeline");
      chart.dataset.done = warn ? "warn" : "normal";
      $("#action").textContent = status(warn);
      if (!matchMedia("(prefers-reduced-motion: reduce)").matches)
        chart
          .querySelectorAll("span")
          .forEach((el, i) =>
            el.animate(
              [
                { transform: "translateY(0)" },
                { transform: "translateY(-4px)", color: "#fff" },
                { transform: "translateY(0)" },
              ],
              { duration: 310, delay: 140 * i },
            ),
          );
      emit(warn ? 1 : 0);
      if (!area.querySelector(".continue")) next("在马良里查看运行结果", 2, 0);
    };
  }
  if (section === 1 && index === 1) {
    area.innerHTML = `<code>&lt;button&gt;设备离线&lt;/button&gt;</code>
    <div class="reading"><span>界面预览</span><output>设备离线</output></div>
    <div class="tools"><button type="button" class="cast">提取文案</button><button type="button" id="locale" disabled>切换英文</button></div>`;
    const locale = $<HTMLButtonElement>("#locale");
    $(".cast").onclick = () => {
      $("code").textContent = "device.offline  →  设备离线";
      locale.disabled = false;
      emit(0.6);
      $(".cast").textContent = "已提取";
      $<HTMLButtonElement>(".cast").disabled = true;
    };
    locale.onclick = () => {
      const en = locale.textContent === "切换英文";
      $("output").textContent = en ? "Device offline" : "设备离线";
      $("code").textContent = "device.offline  →  " + $("output").textContent;
      locale.textContent = en ? "切换中文" : "切换英文";
      emit(en ? 1 : 0);
    };
  }
  if (section === 2 && index === 0) {
    const result = memory.decision;
    const v = result?.value ?? curve[memory.sample];
    const warn = result?.warn ?? v > 35;
    area.innerHTML = `<div class="bench-caption"><span>${result ? "工作流上次运行" : "设备采样"} · ${v}°C</span><span>${result ? status(warn) : "参考上限 35°C"}</span></div>
      <div class="diagram"><svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"></svg></div>
      <div class="tools"><button type="button" class="cast">＋ 添加仪表</button><button type="button" id="undo">撤销</button><button type="button" id="reset">重置</button></div>`;
    const board = $(".diagram");
    const layout = [
      [18, 50],
      [60, 50],
      [82, 25],
      [82, 75],
    ];
    const history: number[][][] = [];
    let nodes = memory.layout ?? layout.slice(0, 2).map((p) => [...p]);
    const remember = () => history.push(nodes.map((p) => [...p]));
    const names = ["熔炉", v + "°C", warn ? "告警" : "正常", "记录"];
    const add = $<HTMLButtonElement>(".cast");
    const undo = $<HTMLButtonElement>("#undo");
    function draw() {
      memory.layout = nodes;
      add.disabled = nodes.length >= 4;
      add.textContent = ["", "", "＋ 指示灯", "＋ 记录器", "已装配"][
        nodes.length
      ];
      undo.disabled = !history.length;
      emit((nodes.length - 2) * 0.5, false);
      $("svg").innerHTML = nodes
        .slice(1)
        .map(([x, y], j) => {
          const [px, py] = nodes[j === 0 ? 0 : 1],
            bend = (px + x) * 0.5;
          return (
            '<path d="M' +
            px +
            " " +
            py +
            " H" +
            bend +
            " V" +
            y +
            " H" +
            x +
            '" vector-effect="non-scaling-stroke"/>'
          );
        })
        .join("");
      board.querySelectorAll<HTMLButtonElement>("button").forEach((b, i) => {
        b.style.left = nodes[i][0] + "%";
        b.style.top = nodes[i][1] + "%";
      });
    }
    function populate() {
      board.querySelectorAll("button").forEach((b) => b.remove());
      nodes.forEach((pos, i) => {
        const b = document.createElement("button");
        b.type = "button";
        b.textContent = names[i];
        b.title = "拖动或用方向键移动" + names[i];
        if (warn && (i === 2 || i === 1)) b.className = "warn";
        const place = (x: number, y: number) => {
          pos[0] = Math.min(89, Math.max(11, x));
          pos[1] = Math.min(83, Math.max(17, y));
          draw();
        };
        let active: number | null = null;
        b.onpointerdown = (e) => {
          if (!e.isPrimary) return;
          active = e.pointerId;
          b.setPointerCapture(active);
          remember();
        };
        b.onpointermove = (e) => {
          if (active !== e.pointerId) return;
          const r = board.getBoundingClientRect();
          place(
            (100 * (e.clientX - r.left)) / r.width,
            (100 * (e.clientY - r.top)) / r.height,
          );
        };
        b.onlostpointercapture = () => {
          active = null;
        };
        b.onkeydown = (e) => {
          if (!e.key.startsWith("Arrow")) return;
          e.preventDefault();
          remember();
          place(
            pos[0] +
              (e.key === "ArrowLeft" ? -5 : e.key === "ArrowRight" ? 5 : 0),
            pos[1] + (e.key === "ArrowUp" ? -5 : e.key === "ArrowDown" ? 5 : 0),
          );
        };
        board.append(b);
      });
      draw();
    }
    add.onclick = () => {
      remember();
      nodes.push([...layout[nodes.length]]);
      populate();
      emit((nodes.length - 2) * 0.5);
    };
    undo.onclick = () => {
      nodes = history.pop() ?? nodes;
      populate();
    };
    $("#reset").onclick = () => {
      remember();
      nodes = layout.slice(0, 2).map((p) => [...p]);
      populate();
    };
    populate();
  }
  if (section === 2 && index === 1) {
    const lines = memory.modules ?? ["关于塔主", "图书馆", "游乐场"];
    area.innerHTML =
      '<p class="bench-caption">点击上移，调整首页预览</p><div class="modules"></div>';
    const render = () => {
      memory.modules = lines;
      $(".modules").replaceChildren(
        ...lines.map((text, i) => {
          const b = document.createElement("button");
          b.textContent = i + 1 + "　" + text;
          b.disabled = i === 0;
          b.setAttribute("aria-label", "上移" + text);
          b.onclick = () => {
            lines.splice(i, 1);
            lines.splice(i - 1, 0, text);
            render();
            emit(i * 0.5);
          };
          return b;
        }),
      );
    };
    render();
  }
  return () => {
    area.replaceChildren();
  };
}
