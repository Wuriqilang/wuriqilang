---
title: "上下文还有一千，为什么放不下八百字的文档"
description: "写前端的时候给一个 div 设置了 100% 宽度，还得算 padding。写 Agent 的时候给模型塞资料，又想起了当年被盒模型支配的恐惧。"
date: 2026-12-23
series: Agent 演进
part: 18
image: "/images/lab/agent-budget.svg"
imageAlt: "总额度 1000，预留与固定项 650，可放资料 350"
author: "乌日其浪"
categories: [人工智能]
tags: ["Agent", "上下文"]
---

写前端的时候给一个 div 设置了 100% 宽度，还得算 padding。写 Agent 的时候给模型塞资料，又想起了当年被盒模型支配的恐惧。

## 先记一笔账

下面是一个虚构的共享上下文窗口。单位统一用 token，数字都是为了方便口算，跟任何具体模型的报价和限制无关。

```js
const limit = 1000
const fixed = { rules: 100, tools: 180, question: 70, output: 300 }
let left = limit - Object.values(fixed).reduce((a, b) => a + b, 0)
console.log(left)
const picked = []
for (const size of [220, 160, 100]) {
  if (size > left) continue
  picked.push(size)
  left -= size
}
console.log(picked.join(), left)
```

```text
350
220,100 30
```

想放 160 的时候只剩 130，跳过去，后面的 100 又放得下。这个算法简单粗暴，默认资料已经按优先级排好了队。如果 160 那一段恰好藏着最重要的一句话，就该考虑重新切片了。

## 八百字是多少 token

得看模型的分词器。字符数、UTF-8 字节数、token 数，拿其中一个当另外一个用，换一段代码或者中英文混排就可能差很多。

实际组装完请求，我还会把最终输入重新算一遍。标题、引用编号、工具的参数说明，这些东西一项看着不多，加在一起还挺能吃。
