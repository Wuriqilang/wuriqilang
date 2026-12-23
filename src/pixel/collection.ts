import { rooms } from "../tower/rooms";

export const destinations = [
  {
    key: "forge",
    title: "炼金造物",
    note: "项目陈列柜",
    x: 24,
    y: 35,
    color: "#baff95",
    spot: [24, 36],
  },
  {
    key: "spells",
    title: "咒语研究",
    note: "Prompt 与 Skill",
    x: 75,
    y: 35,
    color: "#f3b0ff",
    spot: [75, 33],
  },
  {
    key: "tools",
    title: "魔法研究",
    note: "AI 工具",
    x: 24,
    y: 85,
    color: "#8ceaff",
    spot: [24, 54],
  },
  {
    key: "library",
    title: "图书馆",
    note: "技术博客",
    x: 75,
    y: 85,
    color: "#ffe59b",
    spot: [75, 53],
  },
  {
    key: "portal",
    title: "传送门",
    note: "去游乐场",
    x: 50,
    y: 56,
    color: "#edceff",
    spot: [50, 46],
  },
];
const postImage = (id: string) =>
  "https://xrtech.oss-cn-shanghai.aliyuncs.com/uPic/2023-06/posts/" + id;
export const works = [
  {
    name: "Industry Eyes",
    short: "机械眼",
    x: 25.3,
    y: 48.2,
    role: "设备智能管理系统 · 项目负责人",
    detail:
      "工程师拿到一批有问题的面板，得沿着生产记录往回查。我做的这套桌面系统，把设备状态、工艺曲线和不良调查放在同一条时间线上。",
    pictures: [
      ["桌面端", postImage("1589154078440.png")],
      ["系统架构", rooms[0].projects[0].image!],
      ["设备监控", postImage("1589153107363.png")],
      ["工艺监控", postImage("1589153172425.png")],
      ["不良调查", postImage("1589153182823.png")],
    ],
    demo: [0, 0],
  },
  {
    name: "马良",
    short: "神笔",
    x: 49.6,
    y: 48.2,
    role: "工业可视化编辑器 · Canvas / MST",
    detail:
      "画一条管道容易，挪走一台泵还能接得上才有用。做马良时，我把设备、仪表和连接关系放到了画布上，让熟悉现场的人自己搭出一套监控界面。",
    pictures: [["编辑器", rooms[2].projects[0].image!]],
    demo: [2, 0],
  },
  {
    name: "数据透明化平台",
    short: "水晶簇",
    x: 74,
    y: 48.2,
    role: "工厂报表 · 前后端开发",
    detail:
      "值班时要盯住某个时刻的突变，交班时要看整班的趋势。我把反复要做的统计整理成报表，用 ECharts 和 D3 展示同一批数据的不同侧面。",
    pictures: [["报表看板", rooms[0].projects[2].image!]],
    demo: [0, 2],
  },
  {
    name: "房车情报",
    short: "旅行屋",
    x: 33.6,
    y: 89.7,
    role: "房车资讯与车型库 · 独立开发 · 已下线",
    detail:
      "一个用来查房车车型、读行业新闻的网站。需求和开发都由我负责。网站已经下线了，柜子里还留着它当时的样子。",
    pictures: [["网站主页", postImage("1589157977232.jpeg")]],
  },
  {
    name: "企业小程序",
    short: "齿轮方块",
    x: 65.5,
    y: 89.7,
    role: "智造之窗、提案平台等 · XRUI",
    detail:
      "从提案到学习系统，每个小程序都得找人、选部门、配页面。我把反复出现的界面做成 XRUI 组件，再把通用逻辑收回服务端。",
    pictures: [
      ["界面合集", postImage("1589385069512.png")],
      ["移动端图表", postImage("1589157404629.png")],
    ],
  },
];
export const spells = [
  {
    title: "让一条需求露出歧义",
    kind: "产品",
    body: "读下面的需求，先找出两种都说得通、实现结果却不同的理解。给它们同一组具体输入，写出各自的输出。选一个会影响工期或数据结构的分歧，只问我一个能消除它的问题。确认后把约定写成三个可执行的验收用例。\n\n需求：{粘贴原文}",
  },
  {
    title: "给故障找个反例",
    kind: "调试",
    body: "根据下面的故障记录，按时间列出观察到的事实。提出两种能解释所有事实的原因，分别预测下一条日志会是什么。找一个成本最低、只读、能区分这两种原因的检查。先给检查步骤，等我给结果再提出修复。不了解的环境请标清。\n\n环境与脱敏日志：{填入记录}",
  },
  {
    title: "核对一条 AI 新闻",
    kind: "研究",
    body: "我想核对这条消息。找到最早可访问的原始公告、论文或数据表，把标题中的主张拆开，逐项附原文链接和具体段落。若提到提升，列出原始分数、分母、对照、时间和测试预算。指出一个最可能误导我的省略条件。没有证据的地方保留空白。\n\n消息：{新闻或网址}",
  },
  {
    title: "给 Agent 出一对难题",
    kind: "评测",
    body: "为下面的任务设计一对几乎相同的测试。只改变一处事实，让一个任务应该执行，另一个应该停下来澄清。写出初始数据、可用工具、预期结束状态、禁止的副作用，以及怎样从事件记录判分。用模拟数据，不调用任何真实服务。\n\n任务：{描述场景}",
  },
  {
    title: "挑出代码里隐藏的约定",
    kind: "编程",
    body: "从调用者视角审查这段改动。找出一处会改变既有行为的隐含约定，给出可触发问题的最小输入和改动前后的结果。找不到就直说。附一条只在回归版本失败的测试，区分实际执行过的结果与推测。\n\n上下文与 diff：{粘贴片段}",
  },
  {
    title: "删掉技术文章里的空话",
    kind: "写作",
    body: "把下文压成一句可检验的主张。指出最缺证据的一步，给一个反例。选出可以删除且不损失信息的三句话，再用文中已有的代码、数字或现场细节重写开头。保留我的语气，禁止补造经历和测试结果。\n\n读者和草稿：{贴在这里}",
  },
];
const repo = "https://github.com/anthropics/skills/tree/main/skills/";
export const skills = [
  [
    "中文技术博客",
    "AI Technical Blog Writer",
    "写完技术原理，检查推导中跳过了哪一步、结论适用的前提有哪些。",
    "https://github.com/GRITJW/ai-writing-skills/blob/main/SKILL.md",
  ],
  [
    "实战教程",
    "article-skills",
    "把零散的调试记录整理成读者能自己跑一遍的最小例子。",
    "https://github.com/shengxinjing/article-skills",
  ],
  [
    "浏览器验收",
    "webapp-testing",
    "在本地 Web 应用中走一遍交互，记录页面状态、截图和错误。",
    repo + "webapp-testing",
  ],
  [
    "编写技能",
    "skill-creator",
    "把一套会重复执行的工作写成 Skill，再做触发测试和效果评估。",
    repo + "skill-creator",
  ],
  [
    "文档共创",
    "doc-coauthoring",
    "把口头讨论变成设计文档，从初次阅读者的角度检查缺失的信息。",
    repo + "doc-coauthoring",
  ],
  [
    "PDF 处理",
    "pdf",
    "提取表格、拆分资料、处理扫描页。关键数字记得回到原页复核。",
    repo + "pdf",
  ],
];
export const tools = [
  [
    "资料研究",
    "NotebookLM",
    "https://notebooklm.google/",
    "把几份资料放进同一个笔记本，追问每个说法各自来自哪一页。",
  ],
  [
    "资料研究",
    "ChatGPT",
    "https://chatgpt.com/",
    "丢进去两份格式不同的表格，先核对字段含义，再让它解释差异。",
  ],
  [
    "资料研究",
    "Claude",
    "https://claude.ai/",
    "对照两版需求，找出删掉的例外条件，顺手拟几条回归用例。",
  ],
  [
    "开发实验",
    "Google AI Studio",
    "https://aistudio.google.com/",
    "保留一组固定输入，试验 Gemini 提示词和结构化输出。",
  ],
  [
    "开发实验",
    "Cursor",
    "https://cursor.com/",
    "在编辑器里从调用方追到实现，改动后逐个文件看差异。",
  ],
  [
    "开发实验",
    "Hugging Face Spaces",
    "https://huggingface.co/spaces",
    "挑一个公开演示，用同一张样图比较几个模型的边缘细节。",
  ],
  [
    "本地运行",
    "Ollama",
    "https://ollama.com/",
    "从终端运行本地模型，把同一份测试集接进自己的脚本。",
  ],
  [
    "本地运行",
    "LM Studio",
    "https://lmstudio.ai/",
    "用图形界面试本地模型，调上下文长度时一起看内存变化。",
  ],
  [
    "图像创作",
    "ComfyUI",
    "https://github.com/Comfy-Org/ComfyUI",
    "把生成流程保存成节点图。固定种子，每次只换一个节点观察画面变化。",
  ],
  [
    "图像创作",
    "Qwen-Image-Layered",
    "https://huggingface.co/Qwen/Qwen-Image-Layered",
    "把一张图拆成可编辑的透明图层，移动前景，检查被遮挡的部分。",
  ],
];
