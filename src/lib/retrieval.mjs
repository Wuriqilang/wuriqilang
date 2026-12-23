// Deterministic experiment on the original 30 posts. No model calls.
export const archive =
  "aiim bibao bibao2 code-interview cookie css-point database-rules databind fe-layout fuzadu go htmlpoint jiegou jshistory liulanqisanguo meta oh-my-zsh prompt-engineering python python-01 python-02 python-03 sort sqlinsert suanfazhimei virtualdom vuelivecycle webgl when-i-am-a-ceo xiangmu".split(
    " ",
  );
export const modes = [
  "整句查找",
  "标题切词",
  "全文切词",
  "名次融合",
  "查空再试",
];
const questions = [
  ["词云", "python-03"],
  ["闭包", "bibao2"],
  ["命名规范", "database-rules"],
  ["前端布局", "fe-layout"],
  ["SameSite", "cookie"],
  ["viewport", "meta"],
  ["defineProperty", "databind"],
  ["powerlevel10k", "oh-my-zsh"],
  ["Vue 双向绑定", "databind"],
  ["MySQL 字段名", "database-rules"],
  ["Go 接口", "go"],
  ["Python 生成词云", "python-03"],
  ["写个小程序表白", "python-01"],
  ["用小明解释词法作用域", "bibao2"],
  ["批量写入数据库", "sqlinsert"],
  ["渲染树怎么对比", "virtualdom"],
  ["生命周期", "vuelivecycle"],
  ["时间复杂度", "fuzadu"],
  ["浏览器内核", "liulanqisanguo"],
  ["排序算法", "sort"],
];
function split(s) {
  const pieces = s.toLowerCase().match(/[a-z0-9]+|[\u4e00-\u9fff]+/g) || [];
  return [
    ...new Set(
      pieces.flatMap((p) =>
        /[a-z0-9]/.test(p) || p.length < 2
          ? p
          : [...p].slice(1).map((c, i) => p[i] + c),
      ),
    ),
  ];
}
export function report(posts) {
  const corpus = archive.map((id) => {
    const item = posts.find((x) => x.slug === "blog/" + id);
    const {
      title,
      description = "",
      tags = [],
      categories = [],
    } = item.frontmatter;
    const fields = [
      title,
      description,
      tags.join(" "),
      categories.join(" "),
      item.content,
    ].map((s) => s.toLowerCase());
    return { id, title, fields };
  });
  return questions.map(([q, gold]) => {
    const tokens = split(q);
    const rank = (score) =>
      corpus
        .map(({ id, fields }) => [id, score(fields, id)])
        .filter((x) => x[1] > 0)
        .sort((a, b) => b[1] - a[1])
        .map(([id]) => id);
    const hits = (f) =>
      tokens.filter((t) => f.some((s) => s.includes(t))).length;
    const exact = rank((f) =>
      Number(f.some((s) => s.includes(q.toLowerCase()))),
    );
    const title = rank((f) => hits(f.slice(0, 1)));
    const full = rank(hits);
    const rrf = rank((_, id) =>
      [title, full].reduce((s, r) => {
        const i = r.indexOf(id);
        return i === -1 ? s : s + 1 / (60 + i + 1);
      }, 0),
    );
    const lists = [exact, title, full, rrf, exact.length ? exact : full];
    return {
      q,
      gold,
      tokens,
      lists,
      places: lists.map((l) => l.indexOf(gold) + 1),
    };
  });
}
