---
title: "为了撤销一个字，保存整张画布划算吗"
description: "一张画布里有一万个组件，改了其中一个组件的标题，然后把这一万个组件又存了一遍。这就跟改了一页错别字，顺手把整套书又印了一遍差不多。"
date: 2026-12-23
series: 前端拾遗
part: 26
image: "/images/lab/web-patch.svg"
imageAlt: "一次改名 标题 A → B，执行 写入 B，撤销 写回 A"
author: "乌日其浪"
categories: [前端拾遗]
tags: ["前端", "编辑器"]
---

一张画布里有一万个组件，改了其中一个组件的标题，然后把这一万个组件又存了一遍。这就跟改了一页错别字，顺手把整套书又印了一遍差不多。

## 记一下改了什么

给上篇的[撤销](/blog/web-undo)换个存法。假设组件只有一个标题可以改，先把问题简单化。

```js
const nodes = new Map([[7, { title: "A" }]])
const change = { id: 7, before: "A", after: "B" }
function apply(c, reverse = false) {
  const node = nodes.get(c.id)
  if (!node) throw Error("节点不存在")
  node.title = reverse ? c.before : c.after
}
apply(change)
console.log(nodes.get(7).title)
apply(change, true)
console.log(nodes.get(7).title)
```

```text
B
A
```

这条记录的大小跟另外 9999 个组件没关系。注意这里记的是组件 id。要是记数组下标，中间有个人给组件排了个序，再撤销就有可能改到隔壁去了。

## 删掉一个节点试试

只记 id 肯定不够了。节点的内容、原来的层级、跟它相关的连线，想恢复什么就得记住什么。碰上一次性导入整张画布的操作，老老实实存一份快照反倒省事。

至于两个人同时改同一个标题，直接写回 A 会把别人的修改也抹掉。那已经是另外一道题了。
