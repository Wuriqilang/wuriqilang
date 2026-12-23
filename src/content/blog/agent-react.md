---
title: "ReAct 和写页面的 React 有什么关系"
description: "搜 ReAct 的时候，前端同学大概会有一种故地重游的感觉。可惜这次看不到组件，也用不上 Hooks。"
date: 2026-12-23
series: Agent 演进
part: 3
image: "/images/lab/agent-react.svg"
imageAlt: "选择动作 查设备，执行工具 读取温度，观察结果 改查备用"
author: "乌日其浪"
categories: [人工智能]
tags: ["Agent", "ReAct"]
---

搜 ReAct 的时候，前端同学大概会有一种故地重游的感觉。可惜这次看不到组件，也用不上 Hooks。

## 一 上一步的结果有用吗

[ReAct 论文](https://arxiv.org/abs/2210.03629) 讨论了如何让推理和行动交替进行。对于写程序的我而言，最直观的变化是多了一个循环。每次做完事情，把观察到的结果交回去，下一步就有机会改变。

拿两个假传感器举例。decide 用几条规则模拟决策，方便大家断点调试。

```js
const rooms = { 主传感器: null, 备用: 26 }
function decide(history) {
  if (!history.length) return "主传感器"
  if (history.at(-1).value === null && history.length === 1)
    return "备用"
  return "结束"
}
const history = []
for (let i = 0; i < 3; i++) {
  const name = decide(history)
  if (name === "结束") break
  history.push({ name, value: rooms[name] })
}
console.log(JSON.stringify(history))
```

```text
[{"name":"主传感器","value":null},{"name":"备用","value":26}]
```

## 二 把 null 改成 25

这次备用设备就不会被访问了。提前把两个工具调用都列好，一股脑儿执行，没法省下第二次查询。反过来，两台设备本来就都得读，那还不如同时发出去。

注意我限制了最多三轮。决策函数换成真正的模型以后，碰到工具一直失败，还真有可能反复问同一个问题。程序得知道什么时候该收工。
