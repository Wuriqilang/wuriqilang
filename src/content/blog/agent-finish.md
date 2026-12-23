---
title: "写了这么多 Agent，最后给法师塔装个自动开窗器"
description: "这个系列第一篇，我偷偷把法师塔的窗户打开了。写到这里，终于可以理直气壮的问一句，能不能让 Agent 自己去开？"
date: 2026-12-23
series: Agent 演进
part: 33
image: "/images/lab/agent-finish.svg"
imageAlt: "读温度 31℃，规则判断 建议开窗，用户确认 生成计划"
author: "乌日其浪"
categories: [人工智能]
tags: ["Agent", "工作流"]
---

这个系列第一篇，我偷偷把法师塔的窗户打开了。写到这里，终于可以理直气壮的问一句，能不能让 Agent 自己去开？

## 先别给它窗户

把需求写详细一点。温度超过 28 度，外面没下雨，窗户还关着，先给我一个建议。等我同意，再生成一份操作计划。用几个假数据把这件事跑一遍。

```js
function plan(s, approvedVersion) {
  if (
    !Number.isFinite(s.temp) ||
    typeof s.rain !== "boolean" ||
    typeof s.open !== "boolean" ||
    !Number.isInteger(s.version)
  )
    return "补查数据"
  if (s.open || s.rain || s.temp <= 28) return "保持原状"
  if (approvedVersion !== s.version) return "建议开窗，请确认"
  return "生成开窗计划"
}
const room = { temp: 31, rain: false, open: false, version: 7 }
console.log(plan(room))
console.log(plan(room, 7))
console.log(plan({ ...room, version: 8, rain: true }, 7))
console.log(plan({ ...room, temp: null }, 7))
```

```text
建议开窗，请确认
生成开窗计划
保持原状
补查数据
```

我看建议的时候外面还没下雨，等我点完同意，外面已经开始下了。第三行特意用了新读到的数据。要是还拿第一次的结果接着往下跑，这篇博客大概就得改名叫《如何给法师塔拖地》了。

## 回头看一眼

从[读温度](/blog/agent-prompt)，到[查手册](/blog/agent-rag)，再到[等待确认](/blog/agent-approval)，看起来越来越像一个 Agent，最后这段核心逻辑却几乎全是 if。

模型可以帮我弄明白“塔里有点闷”跟哪些设备有关，可以把手册翻出来给我看。哪些条件允许执行、眼下的数据还算不算数、最后究竟执行成功没有，我希望程序都能给出可核对的答案。

以上代码只生成计划，没有接真窗户。至于窗户，写了这么久，我自己起来开一下，顺便活动活动。
