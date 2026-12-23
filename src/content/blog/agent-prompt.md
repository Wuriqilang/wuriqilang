---
title: "从 Prompt 到 Agent，先给法师塔装一个温度计"
description: "以前写 Prompt Engineering 的时候，举了一个如何画圆的例子。今天换个问题，法师塔里现在多少度？"
date: 2026-12-23
series: Agent 演进
part: 1
image: "/images/lab/agent-prompt.svg"
imageAlt: "用户提问 塔里热吗，读传感器 31℃，按约定判断 热"
author: "乌日其浪"
categories: [人工智能]
tags: ["Agent", "大语言模型"]
---

以前写 [Prompt Engineering](/blog/prompt-engineering) 的时候，举了一个如何画圆的例子。今天换个问题，法师塔里现在多少度？

## 一 提示词还不够长？

你可以告诉大模型，它是一位有三十年工作经验的气象专家，精通物理学、地理学、占星术。可我刚才偷偷把窗户打开了，这件事它上哪儿知道去。

我们给它留一个能读温度的接口。为了看看程序到底干了什么，先用一个固定对象代替模型提出的调用，用内存里的数字代替真正的温度计。

```js
const sensors = new Map([
  ["塔顶", 31],
  ["地下室", 18],
])
const request = { tool: "readTemperature", room: "塔顶" }
function answer(req) {
  if (req.tool !== "readTemperature") return "不认识这个工具"
  const value = sensors.get(req.room)
  if (value === undefined) return "没装温度计"
  return value + "℃，" + (value > 28 ? "热" : "不热")
}
console.log(answer(request))
console.log(answer({ ...request, room: "阁楼" }))
```

```text
31℃，热
没装温度计
```

## 二 谁干了什么

理解“楼顶是不是有点热”，选择读哪一个传感器，这部分可以交给模型。到底有几度，得问传感器。超过 28 度算热，是我刚刚定的规矩，写个大于号就行。

这几行代码只演示了一次工具调用。假如塔顶的温度计坏了，接下来要问用户、找备用设备，还是看昨天的记录？当程序允许模型根据上一步得到的结果，决定下一步怎么走的时候，故事才开始有意思。
