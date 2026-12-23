---
title: "文档切片，一刀下去把答案切成了两半"
description: "做知识库经常碰到一个问题，每段文字到底切多长？有人说 500，有人说 1000。我想先问一下，能不能别把同一句话从中间劈开。"
date: 2026-12-23
series: Agent 演进
part: 10
image: "/images/lab/agent-chunk.svg"
imageAlt: "手册原文 T2 上限 80℃，步长 8 分成两段，步长 4 同一段命中"
author: "乌日其浪"
categories: [人工智能]
tags: ["Agent", "RAG"]
---

做知识库经常碰到一个问题，每段文字到底切多长？有人说 500，有人说 1000。我想先问一下，能不能别把同一句话从中间劈开。

## 拿把八个字的刀

沿用[上次那本假手册](/blog/agent-rag)，为了好数，这次按字符切，先不考虑模型的分词方式。

```js
const doc = "设备说明：T2上限80℃请留意"
function split(step) {
  const chunks = []
  for (let i = 0; i < doc.length; i += step)
    chunks.push(doc.slice(i, i + 8))
  return chunks
}
for (const step of [8, 4]) {
  const parts = split(step)
  console.log(parts.join(" / "))
  console.log(parts.some((s) => s.includes("T2") && s.includes("80℃")))
}
```

```text
设备说明：T2上 / 限80℃请留意
false
设备说明：T2上 / ：T2上限80℃ / 限80℃请留意 / 请留意
true
```

第一刀切完，型号在上一段，数字在下一段。假如检索只拿回带型号的那一段，生成模型就是把它读一百遍，也读不出 80。把步长缩小，两段中间有了重叠，这次恰好救回了一句话。

## 重叠一半是不是就够了

如果型号在表格标题里，参数在两页以后的第 37 行呢？给每行补上表头和型号，比把半本手册都重叠一遍省事。

所以我会先把设备手册、聊天记录、源代码分开处理。标题、一次完整的问答、一个函数，本身就给了我们一些比数字更有用的分界线。
