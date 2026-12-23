---
title: "明明只排了一下序，购物车怎么也变了"
description: "产品说，推荐列表按价格从低到高展示，购物车保持添加顺序。我心想这年头还有这种好事，给我半分钟。"
date: 2026-12-23
series: 前端拾遗
part: 2
image: "/images/lab/web-sort.svg"
imageAlt: "原数组 3, 11, 2，默认 sort 11, 2, 3，按差值排序 2, 3, 11"
author: "乌日其浪"
categories: [前端拾遗]
tags: ["前端", "JavaScript"]
---

产品说，推荐列表按价格从低到高展示，购物车保持添加顺序。我心想这年头还有这种好事，给我半分钟。

## 半分钟以后

一共三个商品，价格分别是 3、11、2。排完序，11 块钱的排在了最前面，购物车倒是跟推荐列表保持了高度一致。

```js
const cart = [3, 11, 2]
const list = cart.sort()
console.log(list.join(), list === cart)
const cheap = [...cart].sort((a, b) => a - b)
console.log(cheap.join(), cart.join())
```

```text
11,2,3 true
2,3,11 11,2,3
```

这里埋了两个雷。

1. 不传比较函数，sort 会按字符串的顺序比较这几个数字。11 的第一个字符是 1，当然排在 2 前面。
2. sort 在原数组上动刀。list 和 cart 连地址都没换，我给人家起了个艺名而已。

## 拷贝这一步放在哪

看第二行输出，购物车恢复了没有？没有。等到第一次 sort 结束，添加顺序已经丢了。所以要删掉第一次排序，在刚拿到 cart 的时候就用第二种写法。支持 toSorted 的环境也可以直接用 `cart.toSorted((a,b) => a-b)`。

如果商品换成对象，再偷偷改一下 cheap[0].price 试试。数组是新的，里面那几个商品可还是老熟人。
