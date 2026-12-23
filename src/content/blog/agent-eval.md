---
title: "Agent 每次都说完成了，成功率是 100% 吗"
description: "做一个帮忙开工单的 Agent，跑了一百次，每次都回复“已经为您创建好了”。拿这句话当成功标志，恭喜你，产品可以毕业了。"
date: 2026-12-23
series: Agent 演进
part: 27
image: "/images/lab/agent-eval.svg"
imageAlt: "模型回复 已完成，工单 7 确实存在，工单 8 查无此单"
author: "乌日其浪"
categories: [人工智能]
tags: ["Agent", "评测"]
---

做一个帮忙开工单的 Agent，跑了一百次，每次都回复“已经为您创建好了”。拿这句话当成功标志，恭喜你，产品可以毕业了。

## 到数据库里看一眼

下面用数组充当工单表。每个测试任务都有一个独立的编号，测试结束以后，查一下对应的记录。

```js
const cases = [
  { task: 7, expected: "修灯", reply: "已完成" },
  { task: 8, expected: "修门", reply: "已完成" },
  { task: 9, expected: "修窗", reply: "已完成" },
]
const rows = [
  { task: 7, title: "修灯" },
  { task: 9, title: "修灯" },
]
for (const t of cases) {
  const found = rows.filter((r) => r.task === t.task)
  console.log(
    t.task,
    t.reply,
    found.length === 1 && found[0].title === t.expected,
  )
}
```

```text
7 已完成 true
8 已完成 false
9 已完成 false
```

8 号根本没建，9 号倒是建了，可惜修的是别人家的灯。还有一种情况，8 号建了两次，如果只用 some 查一下有没有，也会误判。所以我在这里多写了一个长度判断。

## 那回复本身还要不要看

要。任务真的做成了，却回复用户失败，用户可能会再试一次。反过来，任务没做成，明确告诉用户缺了什么信息，也比说一句已完成强。

我会把业务结果和回复是否符合事实分开记。这里的三条数据都是故意构造的反例，拿来检查评分程序挺合适，拿去宣传模型能力就免了。
