---
title: "一万行数据的表格，可不可以只画十几行"
description: "给表格塞一万条数据，先别管框架选哪个好，想一下用户的显示器得有多长，才能一眼看完这一万条。"
date: 2026-12-23
series: 前端拾遗
part: 31
image: "/images/lab/web-window.svg"
imageAlt: "滚动距离 105px，第一行下标 5，可见区间 [5, 16)"
author: "乌日其浪"
categories: [前端拾遗]
tags: ["前端", "性能优化"]
---

给表格塞一万条数据，先别管框架选哪个好，想一下用户的显示器得有多长，才能一眼看完这一万条。

## 一 拿尺子量一下

假设行高固定 20px，可视区域高 200px。心算一下，屏幕里刚好能放 10 行。真的只需要画 10 行吗？

```js
function range(top, height, row, total) {
  const first = Math.floor(top / row)
  const end = Math.min(total, Math.ceil((top + height) / row))
  return [first, end, end - first]
}
console.log(range(100, 200, 20, 10000))
console.log(range(105, 200, 20, 10000))
```

```text
[ 5, 15, 10 ]
[ 5, 16, 11 ]
```

多滚动了 5px，最上面只剩大半行，最下面又冒出一小截。两头都要照顾到，结果得画 11 行。end 是不包含在内的，刚好可以交给 slice。

## 二 滚动条怎么办

外层容器固定高度，里面放一个高度为总行数乘行高的占位元素，再把渲染出来的这几行放到 first × row 的位置。为了快速滚动时少露白，可以向上下各多拿几条，偏移量也要跟着调整。

现在产品说，备注允许换行。好了，刚才那把尺子不管用了，咱们[下篇再说](/blog/web-prefix)。
