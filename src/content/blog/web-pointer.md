---
title: "Canvas 点哪儿画哪儿，差了整整一倍"
description: "Canvas 里画一个跟着鼠标跑的小圆点。鼠标走到画布中间，小圆点还在四分之一处慢悠悠的晃荡。"
date: 2026-12-23
series: 前端拾遗
part: 18
image: "/images/lab/web-pointer.svg"
imageAlt: "离左边 75px，内外宽比 600 / 300，画布横坐标 150"
author: "乌日其浪"
categories: [前端拾遗]
tags: ["前端", "Canvas"]
---

Canvas 里画一个跟着鼠标跑的小圆点。鼠标走到画布中间，小圆点还在四分之一处慢悠悠的晃荡。

## 先别着急乘 devicePixelRatio

假设画布内部 600 × 300，CSS 大小 300 × 150。用一组固定的鼠标坐标算一下。

```js
const c = document.createElement("canvas")
c.width = 600
c.height = 300
c.style.cssText = "width:300px;height:150px;display:block"
document.body.append(c)
const r = c.getBoundingClientRect()
const clientX = r.left + 75
const x = ((clientX - r.left) * c.width) / r.width
console.log(x)
c.remove()
```

结果是 150。clientX 和 r.left 都是相对视口的，先做减法，得到离画布左边的距离。再乘以内外两把尺子的比值。这跟你手里的电脑是不是高清屏没什么必然联系。

## 我已经 scale 过了呢

假如初始化的时候已经执行过 `ctx.scale(2,2)`，画笔的一个单位会落在两个内部像素上。这时候再传 150，圆点又要往前跑一倍。直接传 75 就行。

上面的算式假设没有边框、内边距和旋转。为了让自己少做两道数学题，我一般把装饰性的边框画在外层 div 上。
