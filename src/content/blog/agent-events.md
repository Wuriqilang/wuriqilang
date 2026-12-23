---
title: "刷新以后，Agent 的回答多了半段"
description: "Agent 说“今天气温”，网络断了一下，回来接着说“气温 26 度”。拼起来就成了“今天气温气温 26 度”。这大概是最容易被误会成模型口吃的一种情况。"
date: 2026-12-23
series: Agent 演进
part: 24
image: "/images/lab/agent-events.svg"
imageAlt: "已显示 1、2，重连收到 2、3，去重以后 1、2、3"
author: "乌日其浪"
categories: [人工智能]
tags: ["Agent", "前端"]
---

Agent 说“今天气温”，网络断了一下，回来接着说“气温 26 度”。拼起来就成了“今天气温气温 26 度”。这大概是最容易被误会成模型口吃的一种情况。

## 文本能不能拿来去重

不能。用户让它写一句“好好学习”，两个好字删掉哪个都不合适。给同一次任务里的每条事件排个号。

```js
let last = 0,
  text = ""
function accept(seq, delta) {
  if (seq <= last) return
  if (seq !== last + 1) throw Error("缺少第 " + (last + 1) + " 条")
  text += delta
  last = seq
}
accept(1, "今天")
accept(2, "气温")
accept(2, "气温")
accept(3, " 26 度")
console.log(last, text)
```

```text
3 今天气温 26 度
```

这里约定事件从 1 开始，按连续的序号到达。重连时又看到了 2，直接忽略。要是 2 后面来了个 5，别着急把 last 改成 5，先把缺的 3 和 4 要回来。

## 真刷新页面呢

内存里的 last 和 text 一起没了。要么从头回放，要么拿一份带序号的正文快照，再从那个位置往后接。只记住序号没有正文，刷新完就只剩后半句话。

还有，第二次提问也可能从 1 开始。序号得跟着任务编号一起存，不能全站共用一个 last。
