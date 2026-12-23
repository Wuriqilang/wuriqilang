---
title: "同样是 id 为 1 的对象，Map 为什么六亲不认"
description: "写画布编辑器，给每个组件缓存一下计算好的坐标。保存、刷新、还原，组件一个不少，缓存一个不中。"
date: 2026-12-23
series: 前端拾遗
part: 8
image: "/images/lab/web-map-key.svg"
imageAlt: "原对象 a 命中，另造一个 b 未命中，把键改为 id 命中"
author: "乌日其浪"
categories: [前端拾遗]
tags: ["前端", "JavaScript"]
---

写画布编辑器，给每个组件缓存一下计算好的坐标。保存、刷新、还原，组件一个不少，缓存一个不中。

## 先看看这个 Map

这里说的刷新是重新取一份组件数据，页面本身还活着。否则 Map 都没了，这篇文章也就写完了。

```js
const a = { id: 1 }
const b = JSON.parse(JSON.stringify(a))
const positions = new Map([[a, 100]])
console.log(positions.get(a), positions.get(b))
a.id = 2
console.log(positions.get(a))
const byId = new Map([[b.id, 100]])
console.log(byId.get(1), byId.get("1"))
```

```text
100 undefined
100
100 undefined
```

拿对象做键，Map 认的是对象本身。b 长得再像 a 也没有用。反过来，把 a 的 id 都改了，Map 还能认出来。最后一行提醒我们，后台返回数字 1，路由里拿到字符串 1，这又是两回事。

## 用什么当 key

如果缓存的生命周期只跟着这个组件实例走，用对象挺合适，甚至可以考虑 WeakMap。如果希望换一批数据还能复用坐标，就得找一个稳定的标识。

到这里还没有完。组件没换，画布缩放了，屏幕坐标还有效吗？与其再往 key 上拼缩放比例，我更愿意缓存画布坐标，渲染的时候再做转换。
