// The originals, public examples and illustrated reconstructions each carry
// their own credit, including when the viewer is opened from the forge.
const cloud = {
  name: "阿里云工业组态文档",
  url: "https://help.aliyun.com/zh/iiot/user-guide/product-introduction",
};
const supet = { name: "supET 工业互联网平台", url: "https://supet.com/home" };
const journal = { name: "我的项目手记", url: "/blog/xiangmu/" };
const drawing = { name: "按回忆绘制 · 模拟数据", url: "" };
const screen = (
  file: string,
  [width, height]: [number, number],
  title: string,
  note: string,
  credit = journal,
) => ({
  title,
  width,
  height,
  note,
  credit,
  src: "/images/folio/" + file + ".webp",
  thumbnail: "/images/folio/" + file + "-sm.webp",
});
const factory = [
  screen(
    "trial",
    [1920, 1080],
    "面板试产 · 产线节拍",
    "一块面板接着一块走，整条线的节拍取决于最慢的那道工序。",
    drawing,
  ),
  screen(
    "shift",
    [1920, 1080],
    "夜班日报 · 批次良率",
    "交班前要把各批次的合格数和不良数汇总，算出这一班的良率。",
    drawing,
  ),
  screen(
    "aoi",
    [1920, 1080],
    "AOI 光学检测 · 缺陷分布",
    "缺陷如果总出现在同一列，就值得回到现场找一找原因。",
    drawing,
  ),
];
const production = [
  screen(
    "dashboard",
    [1458, 410],
    "数据透明化平台 · 生产看板",
    "我用 ECharts 和 D3 把每天重复做的统计画成了生产看板。",
  ),
  screen(
    "eyes",
    [1280, 850],
    "Industry Eyes · 桌面工作台",
    "我负责这套桌面系统。为了给 WinForms 换个样子，我还改了 MetroFramework。",
  ),
  screen(
    "process",
    [2488, 1136],
    "Industry Eyes · 工艺监控",
    "一批面板经过了哪些设备？把批次和曲线放在一起，才知道该看哪一段。",
  ),
  screen(
    "equipment",
    [2442, 1146],
    "Industry Eyes · 设备监控",
    "以前要来回翻几个监控窗口，后来让系统盯着数据，出了异常再通知人。",
  ),
  screen(
    "trace",
    [2454, 1152],
    "Industry Eyes · 不良调查",
    "从一批不良面板往回查，先看看它们有没有经过同一台设备。",
  ),
  screen(
    "architecture",
    [944, 552],
    "Industry Eyes · 系统架构",
    "当时为了分担服务器的压力，我把一部分计算放在了客户端。",
  ),
];
const studio = [
  screen(
    "mobile",
    [1736, 940],
    "企业小程序 · 移动端图表",
    "我改了微信小程序版的 ECharts，把现场的报表装进手机。",
  ),
  screen(
    "mini",
    [2758, 992],
    "企业小程序 · 界面合集",
    "从提案平台到学习系统，我把几款小程序共用的界面整理成了 XRUI 组件。",
  ),
  screen(
    "camper",
    [1280, 850],
    "房车情报 · 车型库与资讯首页",
    "这个网站已经下线了。当时从车型库到资讯首页，需求和开发都由我负责。",
  ),
];
const industrial = [
  screen(
    "editor",
    [2557, 1287],
    "工业组态编辑器 · 数字工厂",
    "左边是图层，右边是配置。中间的监控图，就是工程师在画布上搭出来的。",
    cloud,
  ),
  screen(
    "twin",
    [2054, 1158],
    "数字孪生 · 车间产线",
    "沿着标线看过去，可以把设备的读数和它在车间里的位置对上。",
    cloud,
  ),
  screen(
    "overview",
    [2306, 1298],
    "生产总览 · 设备监控",
    "上面看设备在产线上的位置，下面看它们的运行数据。",
    cloud,
  ),
  screen(
    "supet",
    [5764, 3000],
    "supET · 数字工厂全景",
    "从机械臂到传送带，沿着橙色的设备就能看出产线的走向。",
    supet,
  ),
  screen(
    "auto",
    [3068, 1726],
    "汽车产线 · 工位监控",
    "工位的编号贴在模型下方，方便对照现场查找设备。",
    cloud,
  ),
  screen(
    "console",
    [1916, 935],
    "组态编辑器 · 推料器控制",
    "把进度条、状态灯和操作按钮做成一个组件，三台推料器就能共用一套布局。",
    cloud,
  ),
  screen(
    "canvas",
    [3526, 2130],
    "工业生产管控可视化引擎",
    "把机械臂、管道和仪表做成图元，工程师就能自己拼出新的监控画面。",
    {
      name: "阿里云产品图",
      url: "https://img.alicdn.com/imgextra/i4/O1CN01xqXGFD1gPQEWQVrPH_!!6000000004134-2-tps-3526-2130.png",
    },
  ),
  screen(
    "cases",
    [2054, 1163],
    "工业可视化 · 应用案例集",
    "同一套组态工具，有人用它画厂区全景，也有人用它盯一条产线。",
    cloud,
  ),
];
export const albums = { factory, production, studio, industrial };
export type Album = keyof typeof albums;

export function mountGallery(root: HTMLElement, dialog: HTMLDialogElement) {
  const get = <T extends HTMLElement = HTMLElement>(selector: string) =>
    dialog.querySelector<T>(selector)!;
  const image = get<HTMLImageElement>(".plate img"),
    full = get<HTMLAnchorElement>(".plate"),
    credit = get<HTMLAnchorElement>(".credit"),
    strip = get(".negatives");
  let pictures = factory,
    index = 0;
  function show(n: number) {
    index = (n + pictures.length) % pictures.length;
    const item = pictures[index];
    get("#project-title").textContent = item.title;
    get(".caption").textContent = item.note;
    get(".folio-count").textContent = index + 1 + " / " + pictures.length;
    credit.textContent = item.credit.name + (item.credit.url ? " ↗" : "");
    if (item.credit.url) credit.href = item.credit.url;
    else credit.removeAttribute("href");
    full.href = item.src;
    get<HTMLAnchorElement>(".original").href = item.src;
    image.alt = item.title;
    image.src = item.src;
    const selected = strip.children[index] as HTMLButtonElement;
    for (const el of strip.children)
      el.setAttribute("aria-pressed", String(el === selected));
    strip.scrollLeft =
      selected.offsetLeft - (strip.clientWidth - selected.offsetWidth) / 2;
  }
  root.querySelectorAll<HTMLButtonElement>("[data-album]").forEach((button) => {
    button.onclick = () => {
      pictures = albums[button.dataset.album as Album];
      strip.replaceChildren(
        ...pictures.map((p, i) => {
          const b = document.createElement("button");
          b.type = "button";
          b.setAttribute("aria-label", p.title);
          b.title = p.title;
          const thumb = new Image();
          thumb.src = p.thumbnail;
          thumb.alt = "";
          b.append(thumb);
          b.onclick = () => show(i);
          return b;
        }),
      );
      dialog.showModal();
      show(Number(button.dataset.photo ?? 0));
    };
  });
  get(".previous-photo").onclick = () => show(index - 1);
  get(".next-photo").onclick = () => show(index + 1);
  dialog.onkeydown = (e) => {
    if (!["ArrowLeft", "ArrowRight"].includes(e.key)) return;
    e.preventDefault();
    show(index + (e.key === "ArrowLeft" ? -1 : 1));
    if (strip.contains(document.activeElement))
      (strip.children[index] as HTMLButtonElement).focus({
        preventScroll: true,
      });
  };
  dialog.onclick = (e) => {
    if (e.target === dialog) dialog.close();
  };
}
