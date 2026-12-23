---
title: "Reflexion，让 Agent 也有一本错题集"
description: "一个程序员把秒当成毫秒，踩过一次坑，下次写代码大概会长点记性。换成一个每次都从空白对话开始的 Agent 呢？"
date: 2026-12-23
series: Agent 演进
part: 6
image: "/images/lab/agent-reflexion.svg"
imageAlt: "第一次 单位弄错，反馈 需要毫秒，下一次 带上规则"
author: "乌日其浪"
categories: [人工智能]
tags: ["Agent", "记忆"]
---

一个程序员把秒当成毫秒，踩过一次坑，下次写代码大概会长点记性。换成一个每次都从空白对话开始的 Agent 呢？

## 错了以后留下什么

[Reflexion](https://arxiv.org/abs/2303.11366) 讨论了一种用语言反馈影响后续尝试的办法。这里最值得玩味的是，即使不更新模型参数，也能改变下一次尝试时能看到的东西。

拿一个假想的超时配置题试试。用测试结果生成一条人工写好的错题笔记，代替论文里复杂的反馈和反思过程。

```js
const memory = new Map()
function attempt(seconds) {
  const rule = memory.get("timeoutMs")
  return rule === "秒转毫秒" ? seconds * 1000 : seconds
}
const actual = attempt(3)
console.log("第一次", actual)
if (actual !== 3000) memory.set("timeoutMs", "秒转毫秒")
console.log("换道题", attempt(8))
console.log("通过", attempt(8) === 8000)
```

```text
第一次 3
换道题 8000
通过 true
```

## 记住 3000 有用吗

下一道题的输入换成了 8，记住上一次的答案就没用了。值得留下的是字段需要什么单位、输入又是什么单位。再换一个叫 timeoutSeconds 的字段，这条笔记就不应该拿出来。

还有个问题，谁来保证错题集是对的？如果只凭模型自己说“我懂了”，我多少有点不放心。这个例子里有一道换了数字的测试题。真碰到有确定换算公式的场景，最后我会把它写进代码。
