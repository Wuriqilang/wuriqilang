---
title: "Array(5).map，给我变五颗星星出来"
description: "给评分组件画五颗星星，需要几行代码？一行。那这一行代码需要调试多久呢？这个就不好说了。"
date: 2026-12-23
series: 前端拾遗
part: 1
image: "/images/lab/web-holes.svg"
imageAlt: "Array(5) 长度 5，直接 map 调用 0 次，Array.from 调用 5 次"
author: "乌日其浪"
categories: [前端拾遗]
tags: ["前端", "JavaScript"]
---

给评分组件画五颗星星，需要几行代码？一行。那这一行代码需要调试多久呢？这个就不好说了。

## 一 五个 undefined？

我想当然的认为，new Array(5) 相当于往数组里塞了五个 undefined。既然如此，随便 map 一下就可以了。为了防止有人说是 CSS 把星星挡住了，咱们先把浏览器请出去。

```js
const a = Array(5)
let count = 0
const stars = a.map(() => {
  count++
  return "★"
})
console.log(a.length, count, stars.join(""))
console.log(0 in a, 0 in [undefined])
console.log(Array.from(a, () => "★").join(""))
```

```text
5 0
false true
★★★★★
```

**注意第二行。** a[0] 和 [undefined][0] 打印出来都是 undefined，前者连 0 这个属性都没有。map 在访问一个位置之前会判断该位置是否存在。这五个位置恰好都不存在，回调函数也就跟着放假了。

## 二 这跟画星星有什么关系

Array.from 可以按迭代器依次取值，普通数组的迭代器走到空位也会给出一个值。想画三颗实心两颗空心，再把回调换成 `(_, i) => i < 3 ? "★" : "☆"` 即可。

留一道题，执行 `a[4] = undefined` 再跑一遍上面的代码，count 是几？答 1 的同学可以收工了。
