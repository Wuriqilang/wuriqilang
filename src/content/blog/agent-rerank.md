---
title: "重排模型再厉害，也找不到没进考场的同学"
description: "知识库里有三份手册，用户要找 T2，前两名里偏偏没有它。有人建议加个 Rerank。我仔细想了想，这位老师批卷子的时候，T2 的卷子在哪儿呢？"
date: 2026-12-23
series: Agent 演进
part: 13
image: "/images/lab/agent-rerank.svg"
imageAlt: "候选集 T1 T3，重排 T3 T1，目标 T2 仍然缺席"
author: "乌日其浪"
categories: [人工智能]
tags: ["Agent", "RAG"]
---

知识库里有三份手册，用户要找 T2，前两名里偏偏没有它。有人建议加个 Rerank。我仔细想了想，这位老师批卷子的时候，T2 的卷子在哪儿呢？

## 给重排一个开卷的机会

假设第二轮排序非常聪明，知道正确答案就是 T2。第一轮分别取两条和三条，比较一下结果。

```js
const results = ["T1", "T3", "T2"]
const score = { T1: 1, T3: 2, T2: 100 }
for (const k of [2, 3]) {
  const pool = results.slice(0, k)
  const hit = pool.includes("T2")
  pool.sort((a, b) => score[b] - score[a])
  console.log(k, hit, pool.join())
}
```

```text
2 false T3,T1
3 true T2,T3,T1
```

第一轮拿不到，再高的分也打不上去。第二轮拿到了，只是排得靠后，重排才有机会发挥作用。上面这个满分老师当然是我假装的，实际要用另一套相关性判断来打分。

## 两张成绩单

我会先记一张表，第一轮取前 k 条，有多少问题能把正确资料带回来。再在这些已经带回来的问题里，看看重排以后有多少能排到第一。

把 k 从 2 改成 200 会怎样？候选更多，后面需要逐条打分的工作量也多了。先找几条原来没答对的问题，看看问题到底卡在第几步，再决定钱花在哪儿。
