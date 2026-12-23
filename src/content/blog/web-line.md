---
title: "一根 1px 的连线，如何让它好点一点"
description: "流程图里的连线只有 1px，想点中它，多少得练过一点暗器。把线画粗了设计师不同意，索性只把能点到的范围放大。"
date: 2026-12-23
series: 前端拾遗
part: 24
image: "/images/lab/web-line.svg"
imageAlt: "鼠标 P (6, 3)，最近点 Q (6, 0)，距离 3px"
author: "乌日其浪"
categories: [前端拾遗]
tags: ["前端", "图形学"]
---

流程图里的连线只有 1px，想点中它，多少得练过一点暗器。把线画粗了设计师不同意，索性只把能点到的范围放大。

## 初中数学还给老师多少了

从鼠标向直线做垂线，算一下距离。等等，流程图里画的是线段，垂足跑到线段外面怎么办？

```js
function distance([x, y], [a, b], [c, d]) {
  const dx = c - a,
    dy = d - b
  const len2 = dx * dx + dy * dy
  if (!len2) return Math.hypot(x - a, y - b)
  const t = Math.max(
    0,
    Math.min(1, ((x - a) * dx + (y - b) * dy) / len2),
  )
  return Math.hypot(x - a - t * dx, y - b - t * dy)
}
for (const p of [
  [6, 3],
  [15, 0],
  [0, 0],
]) {
  console.log(distance(p, [0, 0], [10, 0]))
}
```

```text
3
5
0
```

t 可以理解为从起点往终点走了几成。小于 0 退回起点，大于 1 停在终点。第二个点虽然在同一条直线上，离线段还有 5px。把容差设为 4，前后两个点能点中，中间这个不行。

折线就更简单了，挨段算，取最小值。至于起点终点重合的情况，代码里单独照顾了一下，否则刚按下鼠标还没开始拖，分母就已经是 0 了。
