---
title: "2020 年的 RAG，给大模型发一本开卷考试的书"
description: "昨天给法师塔装了个温度计，今天又多了一个问题，31℃ 到底算不算超出设备工作范围？这个问题连我自己都得去翻说明书。"
date: 2026-12-23
series: Agent 演进
part: 2
image: "/images/lab/agent-rag.svg"
imageAlt: "设备型号 T2，找到手册 T2 第 7 页，读出上限 80℃"
author: "乌日其浪"
categories: [人工智能]
tags: ["Agent", "RAG"]
---

昨天给法师塔装了个温度计，今天又多了一个问题，31℃ 到底算不算超出设备工作范围？这个问题连我自己都得去翻说明书。

## 把知识放在哪儿

2020 年的 [Retrieval-Augmented Generation](https://arxiv.org/abs/2005.11401) 把生成模型和可检索的外部资料结合起来。论文里涉及检索器和生成器的训练。本文先把那个容易讲清楚的部分拆出来，看看资料换了，答案会不会跟着换。

下面这两本手册是我编的，型号也是假设的。用精确匹配代替检索器，用填空代替生成。

```js
const manuals = [
  { model: "T1", page: 3, max: 30 },
  { model: "T2", page: 7, max: 80 },
]
function check(model, t) {
  const m = manuals.find((x) => x.model === model)
  if (!m) return "缺少手册"
  return (
    model +
    " 第" +
    m.page +
    "页，" +
    t +
    "℃" +
    (t > m.max ? "超上限" : "未超上限")
  )
}
for (const id of ["T1", "T2", "T3"]) console.log(check(id, 31))
```

```text
T1 第3页，31℃超上限
T2 第7页，31℃未超上限
缺少手册
```

同一个 31，拿错书就能给出完全相反的答案。更麻烦的是，这两个答案看起来都有根有据，连页码都对得上。

## 我会先查哪一步

把问题、实际取回的文档、最终答案排成三列。如果第二列里全是 T1，先去看型号有没有提取错。第二列明明写着 T2 的 80，最后却说超过上限，再去看生成和计算。

至于只有两个型号，答案又都是结构化数字的情况，保留上面这几行代码挺好，用不着特意买一张显卡。
