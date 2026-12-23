---
title: "Agent 说网络不好，于是给我建了两张工单"
description: "工单服务已经把数据写进去了，偏偏响应回来的时候网络断了。Agent 一看没收到结果，非常负责任的又帮我提交了一次。"
date: 2026-12-23
series: Agent 演进
part: 20
image: "/images/lab/agent-retry.svg"
imageAlt: "创建请求 task-7，服务已写入 工单 1，重试时 返回 1"
author: "乌日其浪"
categories: [人工智能]
tags: ["Agent", "工具调用"]
---

工单服务已经把数据写进去了，偏偏响应回来的时候网络断了。Agent 一看没收到结果，非常负责任的又帮我提交了一次。

## 给这件事编个号

同一个创建意图在重试时沿用同一个编号。下面用一个 Map 模拟服务端的处理记录。为了看明白过程，暂时只在一个进程里同步执行。

```js
const tickets = []
const done = new Map()
function create(key, title) {
  if (done.has(key)) {
    const prev = done.get(key)
    if (prev.title !== title) throw Error("同一编号，内容不同")
    return prev.id
  }
  const row = { id: tickets.length + 1, title }
  tickets.push(row)
  done.set(key, row)
  return row.id
}
create("task-7", "修灯")
console.log(create("task-7", "修灯"), tickets.length)
console.log(create("task-8", "修灯"), tickets.length)
```

```text
1 1
2 2
```

同一件事重复递交，拿回第一次的工单号。第二天灯又坏了，虽然标题一样，却应该允许再开一张。所以拿标题去重显然不太靠谱。

## 两个请求同时到呢

换成数据库，先查有没有、再插一条，中间足够另一个请求也查一次。实际要把作用范围和请求编号一起做唯一约束，让业务写入和处理记录在同一事务里落地。

如果最后还要调用另一家的工单系统，就得看对方能不能认这个编号。光在自己这边记个小本子，管不到人家的数据库。
