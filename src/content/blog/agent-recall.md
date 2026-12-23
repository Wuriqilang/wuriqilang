---
title: "检索命中率 100%，为什么还在漏资料"
description: "问题是“比较三台设备的工作温度”，检索拿回了第一台的手册。负责评测的同学说命中了，负责写报告的同学说还差两本。谁说得对？"
date: 2026-12-23
series: Agent 演进
part: 28
image: "/images/lab/agent-recall.svg"
imageAlt: "应该找到 A B C，实际前两条 A D，找回比例 1 / 3"
author: "乌日其浪"
categories: [人工智能]
tags: ["Agent", "评测"]
---

问题是“比较三台设备的工作温度”，检索拿回了第一台的手册。负责评测的同学说命中了，负责写报告的同学说还差两本。谁说得对？

## 先把分母写出来

假设三本相关手册分别叫 A、B、C，D 是一本凑热闹的安装指南。

```js
const expected = new Set(["A", "B", "C"])
const ranking = ["A", "D", "B", "C"]
for (const k of [1, 2, 4]) {
  const top = ranking.slice(0, k)
  const good = top.filter((id) => expected.has(id)).length
  console.log(
    k,
    Number(good > 0),
    good / top.length,
    (good / expected.size).toFixed(2),
  )
}
```

```text
1 1 1 0.33
2 1 0.5 0.33
4 1 0.75 1.00
```

第一列是拿了几本书。第二列只问有没有找到至少一本相关的，第三列算拿回来的书里几成有用，第四列算需要的书找全了多少。分别对应这道题的命中标记、Precision 和 Recall。

## 为什么看起来都挺有道理

问“T2 的上限是多少”，有一本权威手册就够了。问“三台设备有什么区别”，只拿到其中一本，即便排在第一也凑不出一张完整的表。

还有个小坑，同一本手册切出十段，别当成找回了十本。评测前约定好按段落、按文档还是按设备算，代码里也要按这个单位去重。
