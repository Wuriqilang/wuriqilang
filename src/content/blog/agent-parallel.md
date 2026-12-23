---
title: "Agent 慢，先看看哪两个请求可以一起发"
description: "每次问 Agent 一个问题，它都很认真的回答我“正在查询库存”，过一会儿“正在查询运费”，然后“正在为您整理”。我倒是挺愿意让它少汇报两次的。"
date: 2026-12-23
series: Agent 演进
part: 19
image: "/images/lab/agent-parallel.svg"
imageAlt: "查库存 300ms，查运费 500ms，汇总再用 100ms"
author: "乌日其浪"
categories: [人工智能]
tags: ["Agent", "工作流"]
---

每次问 Agent 一个问题，它都很认真的回答我“正在查询库存”，过一会儿“正在查询运费”，然后“正在为您整理”。我倒是挺愿意让它少汇报两次的。

## 一共需要多久

假设商品、数量和地址都齐了，查库存和估算运费互不依赖，最后的汇总要等两边都回来。下面用一张小表演算，单位毫秒，不计排队和网络抖动。

```js
const tasks = [
  { id: "库存", cost: 300, needs: [] },
  { id: "运费", cost: 500, needs: [] },
  { id: "汇总", cost: 100, needs: ["库存", "运费"] },
]
const end = {}
for (const t of tasks) {
  const start = Math.max(0, ...t.needs.map((id) => end[id]))
  end[t.id] = start + t.cost
  console.log(t.id, start, end[t.id])
}
console.log(
  "串行",
  tasks.reduce((s, t) => s + t.cost, 0),
)
```

```text
库存 0 300
运费 0 500
汇总 500 600
串行 900
```

这张表已经按依赖排过序。两项查询从 0 开始，汇总最早从 500 开始，总共 600。看似省了一个请求的时间，实际上三个活儿一个也没少干。

## 改一个条件

假设要先查出从哪个仓库发货，才能算运费。给运费的 needs 加一个库存，刚才省下的 300 就没了。

所以看到一串工具调用，我会先画一下[依赖关系](/blog/web-topology)。能提前知道的参数就别重复问模型，真有依赖的也别为了看起来快一点，拿个猜出来的仓库去算。
