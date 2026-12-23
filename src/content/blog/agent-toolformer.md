---
title: "Toolformer，谁教会了模型按计算器"
description: "大模型会用计算器，听起来像一句废话。可仔细想一下，什么地方掏出计算器，按哪几个键，算完把结果插在哪儿，这些事情又是谁教的？"
date: 2026-12-23
series: Agent 演进
part: 4
image: "/images/lab/agent-toolformer.svg"
imageAlt: "候选一 不调用，候选二 算 7 × 8，比较 后文损失"
author: "乌日其浪"
categories: [人工智能]
tags: ["Agent", "工具调用"]
---

大模型会用计算器，听起来像一句废话。可仔细想一下，什么地方掏出计算器，按哪几个键，算完把结果插在哪儿，这些事情又是谁教的？

## 2023 年的一种做法

[Toolformer](https://arxiv.org/abs/2302.04761) 里我觉得很巧妙的一点，是先提出可能的 API 调用，再看把调用结果放进去以后，对预测后面的文字有没有帮助。筛选出有用的例子，拿去训练模型。

举个例子，后面要接“共 56 个”，在前面补一个 7 乘 8 的计算结果，可能就有用了。下面拿几组假设的损失值演示筛选，数字越小越好。

```js
const candidates = [
  { name: "乘法", none: 5, callOnly: 4, withResult: 1 },
  { name: "查日期", none: 5, callOnly: 3, withResult: 3 },
  { name: "无关搜索", none: 2, callOnly: 6, withResult: 4 },
]
for (const c of candidates) {
  const gain = Math.min(c.none, c.callOnly) - c.withResult
  console.log(c.name, gain, gain >= 1)
}
```

```text
乘法 3 true
查日期 0 false
无关搜索 -2 false
```

## 为什么还比一次只写调用

第二行特别有意思。如果只跟什么都不放比，5 降到 3，好像还挺有用。再看看只有调用没有结果的对照组，也是 3。到底是查询结果帮了忙，还是调用那几个字本身就给了提示？

这里把论文里的计算压缩成了几个数字，阈值也是随手选的。跟在 Prompt 里给工具写一段使用说明相比，这篇文章讨论的事情往前走了一步，走到了训练数据是怎么来的。
