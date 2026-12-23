---
title: "扁平的组件列表，如何长成一棵树"
description: "接口给了一个数组，产品要一棵组件树。第一反应是递归，每找一个儿子就把数组从头到尾翻一遍。这个故事怎么有点像挨家挨户查户口。"
date: 2026-12-23
series: 前端拾遗
part: 30
image: "/images/lab/web-canvas-tree.svg"
imageAlt: "页面 1，标题 2，图表 3"
author: "乌日其浪"
categories: [前端拾遗]
tags: ["前端", "编辑器"]
---

接口给了一个数组，产品要一棵组件树。第一反应是递归，每找一个儿子就把数组从头到尾翻一遍。这个故事怎么有点像挨家挨户查户口。

## 先给每个人发个门牌号

特意把父节点放到最后，看看还能不能找到它。

```js
const rows = [
  { id: 2, pid: 1, name: "标题" },
  { id: 3, pid: 1, name: "图表" },
  { id: 1, pid: null, name: "页面" },
]
const dict = new Map(rows.map((r) => [r.id, { ...r, children: [] }]))
const roots = []
for (const node of dict.values()) {
  if (node.pid === null) roots.push(node)
  else dict.get(node.pid).children.push(node)
}
console.log(roots[0].name, roots[0].children.map((n) => n.name).join())
```

```text
页面 标题,图表
```

第一遍只负责把对象建好，第二遍负责牵线。把标题挂到页面下面时，页面自己挂没挂到根上都无所谓，因为大家手里拿的是同一个对象。假设 Map 平均查找时间是常数，两遍下来就是 O(n)。

## 接口如果不那么老实

两个 id 相同，后一个会把前一个覆盖掉。pid 找不到，取 children 的时候直接报错。还有一种更隐蔽，两个节点互相认了对方当爹，结果谁也不在根下面。

所以在画布导入环节，除了查重复、查父节点，还可以从根走一遍，数一数到底收到了几个组件。
