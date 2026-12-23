---
title: "附了参考资料，就能证明答案对吗"
description: "Agent 一本正经的告诉我，T2 的上限是 80℃，详见第三页。我翻到第三页，确实有个 80，旁边赫然写着 T1。"
date: 2026-12-23
series: Agent 演进
part: 15
image: "/images/lab/agent-citation.svg"
imageAlt: "回答 T2 上限 80℃，引用第 3 页 写的是 T1，引用第 7 页 型号数值相符"
author: "乌日其浪"
categories: [人工智能]
tags: ["Agent", "RAG"]
---

Agent 一本正经的告诉我，T2 的上限是 80℃，详见第三页。我翻到第三页，确实有个 80，旁边赫然写着 T1。

## 先做一个最笨的校验

假设手册里的表格已经抽取出来。把一句结论拆成型号、属性、数值和出处，逐个对照。

```js
const pages = {
  3: { model: "T1", max: 80 },
  7: { model: "T2", max: 80 },
}
function check({ model, max, page }) {
  const row = pages[page]
  if (!row) return "找不到这一页"
  if (row.model !== model) return "型号不符"
  return row.max === max ? "相符" : "数值不符"
}
for (const page of [3, 7, 9])
  console.log(check({ model: "T2", max: 80, page }))
```

```text
型号不符
相符
找不到这一页
```

这个例子里，正确的结论和错误的引用完全可以同时出现。只判断页码存在，第一条也会通过。只检查有没有 80，又会漏掉型号。

## 实际文档比这复杂得多

工作温度上限、存储温度上限，差两个字就可能差出几十度。再加上版本、单位、适用条件，光存一个 page 已经不够了。

我更喜欢把引用挂在具体的一句话旁边，点一下能展开原文、表头和版本。实在没法自动判断的地方，至少让查证这件事比从第一页翻到最后一页容易一点。
