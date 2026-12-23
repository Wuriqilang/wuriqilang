---
title: "流程图上这根线到底能不能连"
description: "画流程图，A 连 B，B 连 C，手一抖又从 C 连回了 A。运行起来应该很热闹。假如这个编辑器不允许有环，能不能在松开鼠标的时候就给个提示？"
date: 2026-12-23
series: 前端拾遗
part: 27
image: "/images/lab/web-cycle.svg"
imageAlt: "已有路径 A → B，已有路径 B → C，想再连 C → A ?"
author: "乌日其浪"
categories: [前端拾遗]
tags: ["前端", "工作流"]
---

画流程图，A 连 B，B 连 C，手一抖又从 C 连回了 A。运行起来应该很热闹。假如这个编辑器不允许有环，能不能在松开鼠标的时候就给个提示？

## 换个方向想

准备从 u 连到 v。只要原来的图里有一条从 v 回到 u 的路，接上这一根线就能兜一圈。

```js
const edges = { A: ["B"], B: ["C"], C: [] }
function reachable(from, to, seen = new Set()) {
  if (from === to) return true
  if (seen.has(from)) return false
  seen.add(from)
  return (edges[from] ?? []).some((next) => reachable(next, to, seen))
}
const canLink = (u, v) => !reachable(v, u)
console.log(canLink("C", "A"), canLink("A", "C"), canLink("B", "B"))
```

```text
false true false
```

C 想连 A，先从 A 出发，一路走到了 C，驳回。A 想连 C，从 C 出发无路可走，通过。最后一个自己连自己，第一行判断就把它拦下来了。

## 连上以后还得检查吗

这里只判断新增的边会不会形成环，前提是老图本身没问题。导入一份别人画的 JSON，就得把整张图再查一遍。至于能不能重复连线、输入输出类型配不配，那是另外两条规则，别都塞给这个函数。
