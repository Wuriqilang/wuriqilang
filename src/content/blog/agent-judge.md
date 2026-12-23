---
title: "让大模型当裁判，先把两份答案换个位置"
description: "两篇技术文章，想请模型评一评哪一篇写得好。第一篇胜出，理由充分，措辞严谨。把两篇文章的位置对调一下，第一篇又胜出了。"
date: 2026-12-23
series: Agent 演进
part: 31
image: "/images/lab/agent-judge.svg"
imageAlt: "同两份答案 甲和乙，甲放前面 甲胜，乙放前面 乙胜"
author: "乌日其浪"
categories: [人工智能]
tags: ["Agent", "评测"]
---

两篇技术文章，想请模型评一评哪一篇写得好。第一篇胜出，理由充分，措辞严谨。把两篇文章的位置对调一下，第一篇又胜出了。

## 先写一个明目张胆偏心的裁判

这个裁判永远选左边。用它来测试我们的评测程序能不能把位置带来的问题揪出来。这里没有调用真实的大模型。

```js
const samples = [
  { id: "甲", text: "简洁版" },
  { id: "乙", text: "详细版" },
]
function compare(judge) {
  const first = judge(...samples).id
  const second = judge(...[...samples].reverse()).id
  return first === second ? first : "需要复核"
}
console.log(compare((a, b) => a))
console.log(compare((a, b) => (a.text.length > b.text.length ? a : b)))
console.log(compare((a, b) => (a.id === "乙" ? a : b)))
```

```text
需要复核
需要复核
乙
```

第二个裁判也挺有意思。两个名字都是三个字，同样长的时候它选后面那个，所以也没通过。第三个永远认乙，倒是稳稳当当的通过了。

## 稳定就一定公平吗

显然还有偏爱某种文风、偏爱长答案等等可能。换位只能帮忙发现其中一种现象。即便两次结论不同，也有可能只是输出本身有波动，可以加一组相同顺序的重复测试作对照。

真正比较技术文章，我会先列出代码能不能跑、结论有没有反例这些能验证的项目，再请人或者模型看表达是否清楚。
