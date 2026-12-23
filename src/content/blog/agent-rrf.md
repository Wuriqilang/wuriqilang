---
title: "关键词搜一遍，向量再搜一遍，然后呢"
description: "关键词检索给了 18 分，向量相似度给了 0.91 分。直接加一下？这就跟把高考成绩和百米赛跑成绩加起来评三好学生差不多。"
date: 2026-12-23
series: Agent 演进
part: 12
image: "/images/lab/agent-rrf.svg"
imageAlt: "关键词排序 A B C，向量排序 B C A，按名次合并 B A C"
author: "乌日其浪"
categories: [人工智能]
tags: ["Agent", "RAG"]
---

关键词检索给了 18 分，向量相似度给了 0.91 分。直接加一下？这就跟把高考成绩和百米赛跑成绩加起来评三好学生差不多。

## 先不管具体分数

给法师塔的三份手册起个简称 A、B、C。两种检索分别排好名次，按名次的倒数给分。为了方便手算，这里给名次加个很小的常数 2。

```js
const lists = [
  ["A", "B", "C"],
  ["B", "C", "A"],
]
const scores = new Map()
for (const list of lists) {
  list.forEach((id, i) => {
    const rank = i + 1
    scores.set(id, (scores.get(id) ?? 0) + 1 / (2 + rank))
  })
}
for (const [id, s] of [...scores].sort((a, b) => b[1] - a[1])) {
  console.log(id, s.toFixed(3))
}
```

```text
B 0.583
A 0.533
C 0.450
```

B 在两边分别拿了第二和第一，最后出线。这种按排名倒数合并的做法叫 Reciprocal Rank Fusion，简称 RRF。常数越大，第一名和第二名分到的分数就越接近。

## 有没有丢东西

有。原来第一名遥遥领先和只领先 0.001，现在统统当成领先一个名次。还有一种很有意思的情况，接了三个检索器，其中两个用的其实是同一份结果。相当于某一位评委偷偷投了两次票。

所以加一个检索器之前，我会先看看，它到底能不能找回原来漏掉的那几本书。
