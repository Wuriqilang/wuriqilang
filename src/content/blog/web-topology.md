---
title: "四个节点四根线，工作流到底先跑谁"
description: "画布上的节点从左到右排得整整齐齐。用户为了美观，把结束节点拖到了左边。现在怎么办，倒着跑吗？"
date: 2026-12-23
series: 前端拾遗
part: 28
image: "/images/lab/web-topology.svg"
imageAlt: "库存检查 B，地址检查 C，两边都完成 D"
author: "乌日其浪"
categories: [前端拾遗]
tags: ["前端", "工作流"]
---

画布上的节点从左到右排得整整齐齐。用户为了美观，把结束节点拖到了左边。现在怎么办，倒着跑吗？

## 看一下入度

假设 A 读取订单，B 查库存，C 检查地址，D 在两项检查都结束以后汇总。拿一个数组记一下当前还有几位前辈没干完活。

```js
const next = { A: ["B", "C"], B: ["D"], C: ["D"], D: [] }
const degree = Object.fromEntries(Object.keys(next).map((k) => [k, 0]))
for (const list of Object.values(next)) {
  for (const v of list) degree[v]++
}
let ready = Object.keys(next).filter((k) => !degree[k])
while (ready.length) {
  console.log(ready.join())
  const batch = ready
  ready = []
  for (const u of batch) {
    for (const v of next[u]) if (--degree[v] === 0) ready.push(v)
  }
}
```

```text
A
B,C
D
```

读完 A，B、C 的入度都变成 0，这俩从依赖上讲可以同时进行。B 结束的时候 D 还有一个前置条件，所以要等 C 也结束。

## 一个小坑

把 D 的后继改成 A，控制台突然安静了。所有节点都在等别人先干活。循环退出既有可能是全干完了，也有可能是没人能干。记一下处理过的节点数，跟总数比较一下就知道了。

这里演示的是排顺序。真正发请求时，应该在前驱满足完成条件之后再扣减计数，不能刚发出去就减。
