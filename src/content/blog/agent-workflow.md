---
title: "有了 Agent，还要不要画流程图"
description: "有一阵子我特别想把拖拖拽拽画出来的流程图换成一句人话。等真把人话写出来，又发现其中一大半是 if else。"
date: 2026-12-23
series: Agent 演进
part: 5
image: "/images/lab/agent-workflow.svg"
imageAlt: "用户请求 查订单，明确单号 固定流程，只记得昨天 补充查询"
author: "乌日其浪"
categories: [人工智能]
tags: ["Agent", "工作流"]
---

有一阵子我特别想把拖拖拽拽画出来的流程图换成一句人话。等真把人话写出来，又发现其中一大半是 if else。

## 先把两种需求摆在一起

① 查一下 7 号订单什么时候发货。② 昨天买的那个蓝色的东西怎么还没到？

第一句有单号，第二句连用户自己都懒得回忆买的是什么。我们模拟一下上游已经提取完的条件。

```js
const orders = [
  { id: 7, day: "昨天", color: "蓝", state: "待发货" },
  { id: 8, day: "昨天", color: "蓝", state: "运输中" },
]
function route(q) {
  const rows = orders.filter((o) =>
    Object.entries(q).every(([k, v]) => o[k] === v),
  )
  if (!rows.length) return "换个条件"
  if (rows.length > 1) return "请选单号 " + rows.map((o) => o.id).join()
  return rows[0].state
}
console.log(route({ id: 7 }))
console.log(route({ day: "昨天", color: "蓝" }))
```

```text
待发货
请选单号 7,8
```

## 让谁决定下一步

把“那个蓝色的东西”翻译成查询条件，可以请模型帮忙。查到了两条，究竟给用户展示哪一个，我倒希望它停下来问一下。选定单号以后，查状态、拿物流、展示结果，流程也很明确。

[Building effective agents](https://www.anthropic.com/research/building-effective-agents) 里把预先规定执行路径的工作流，和由模型动态安排步骤的 Agent 分开讨论。落到一个页面里，两种做法完全可以做邻居。

顺便说一句，上面的例子连模型都没接。先把能写清楚的分支写完，剩下的地方才好估算需要多少智能。
