---
title: "聊天记录太长，直接 slice(-4) 行吗"
description: "写聊天窗口，保留最近四条消息，往前的全删掉。普通聊天没什么问题，加了工具调用以后，偶尔会出现一条不知道在回答谁的工具结果。"
date: 2026-12-23
series: Agent 演进
part: 16
image: "/images/lab/agent-history.svg"
imageAlt: "模型发起调用 call 7，工具返回 result 7，模型回答 26℃"
author: "乌日其浪"
categories: [人工智能]
tags: ["Agent", "上下文"]
---

写聊天窗口，保留最近四条消息，往前的全删掉。普通聊天没什么问题，加了工具调用以后，偶尔会出现一条不知道在回答谁的工具结果。

## 消息的计量单位

用几个字符串代替真实消息。第二轮查了一个传感器，最后一轮用户只说了一句“谢谢”。

```js
const turns = [
  ["问好", "你好"],
  ["查温度", "call 7", "result 7", "26℃"],
  ["谢谢", "不客气"],
]
console.log(turns.flat().slice(-4).join(" / "))
const kept = []
let left = 4
for (const t of [...turns].reverse()) {
  if (t.length > left) break
  kept.unshift(t)
  left -= t.length
}
console.log(kept.flat().join(" / "))
```

```text
result 7 / 26℃ / 谢谢 / 不客气
谢谢 / 不客气
```

第一种写法把 call 7 切掉了，只留下 result 7。第二种把一轮对话当成整体，宁可空出两个位置也不切断它。这里为了方便数数，用了四条消息的预算，实际项目得按模型的输入限制来算。

## 那用户接着问“比昨天高吗”

刚才连 26℃ 一起删掉了，回答当然会受影响。可以另外保存一条带时间和设备编号的事实摘要，或者在追问时重新读取。

还有些内容一开始就该单独管理，比如系统指令、工具定义。把它们跟“谢谢”“不客气”放在一个数组里比谁更近，看着就有点危险。
