---
title: "虚拟列表的行高不固定了，二分查找来救场"
description: "上篇里拿 scrollTop 除以行高就找到了第一行。现在三行数据，分别高 20、50、30，拿什么除？"
date: 2026-12-23
series: 前端拾遗
part: 32
image: "/images/lab/web-prefix.svg"
imageAlt: "第 0 行 [0,20)，第 1 行 [20,70)，第 2 行 [70,100)"
author: "乌日其浪"
categories: [前端拾遗]
tags: ["前端", "性能优化"]
---

[上篇](/blog/web-window)里拿 scrollTop 除以行高就找到了第一行。现在三行数据，分别高 20、50、30，拿什么除？

## 先算出每一行的下边界

往下滚动 20px，第一行刚好消失。所以我们要找第一个**严格大于**滚动距离的下边界。

```js
const bottoms = []
let sum = 0
for (const h of [20, 50, 30]) bottoms.push((sum += h))
function first(top) {
  let l = 0,
    r = bottoms.length
  while (l < r) {
    const m = Math.floor((l + r) / 2)
    if (bottoms[m] <= top) l = m + 1
    else r = m
  }
  return l
}
console.log([0, 19, 20, 69, 70, 100].map(first).join())
```

```text
0,0,1,1,2,3
```

看最后一个结果，3 已经超出数组下标了，意思是从这里往下没有可见行。第 i 行从哪里开始？拿前一行的下边界就可以了，第 0 行单独返回 0。

## 天下没有免费的午餐

查一次只需要 O(log n)，但第一行里的一张图片加载完成，高度多出 30，后面所有的下边界都得加 30。大量行同时变化时，可以收集完这批变化，从最早受影响的位置开始统一重算。

如果用的还是预估高度，别忘了记录当前看到的那一行。上面长高多少就补多少滚动距离，省得用户读着读着串行了。
