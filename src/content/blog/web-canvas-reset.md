---
title: "给 Canvas 的宽度赋了个原值，画没了"
description: "为了让画布跟着容器走，每次刷新都顺手写一下宽高。容器大小没变，画布大小也没变，唯一发生变化的是画，没了。"
date: 2026-12-23
series: 前端拾遗
part: 19
image: "/images/lab/web-canvas-reset.svg"
imageAlt: "画一个红点 255，width = width 清空，透明度 0"
author: "乌日其浪"
categories: [前端拾遗]
tags: ["前端", "Canvas"]
---

为了让画布跟着容器走，每次刷新都顺手写一下宽高。容器大小没变，画布大小也没变，唯一发生变化的是画，没了。

## 一个像素就够了

不用往页面上挂元素，直接读回这个像素的透明度。顺便看看刚才设置的填充色还在不在。

```js
const c = document.createElement("canvas")
const ctx = c.getContext("2d")
ctx.fillStyle = "red"
ctx.fillRect(0, 0, 1, 1)
const alpha = () => ctx.getImageData(0, 0, 1, 1).data[3]
console.log(alpha(), ctx.fillStyle)
c.width = c.width
console.log(alpha(), ctx.fillStyle)
```

第一次是 255 和 #ff0000，第二次是 0 和 #000000。宽度赋值这一下，连画笔也给我重置了。平时喜欢用 width 清屏的同学，记得看看自己的字体、缩放矩阵和线宽。

## 那如何保留原来的画

如果只想避免无效刷新，赋值之前比较一下新旧宽高即可。确实需要改变大小，就把节点、路径、颜色这些数据单独存下来，设置完宽高后重新初始化画笔，再画一遍。

截图保存再拉伸回去也能看到原来的画。只是放大以后，想把某一个节点的字改大一点，你就知道留一份数据有多好了。
