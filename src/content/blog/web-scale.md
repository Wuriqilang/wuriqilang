---
title: "放大两倍以后，offsetWidth 为什么纹丝不动"
description: "做一个可以缩放的流程图。节点宽 120，放大两倍，连接线还是画在原来那个地方。看了一眼 offsetWidth，好家伙，居然还是 120。"
date: 2026-12-23
series: 前端拾遗
part: 17
image: "/images/lab/web-scale.svg"
imageAlt: "布局宽度 120px，offsetWidth 120px，视觉包围盒 240px"
author: "乌日其浪"
categories: [前端拾遗]
tags: ["前端", "CSS"]
---

做一个可以缩放的流程图。节点宽 120，放大两倍，连接线还是画在原来那个地方。看了一眼 offsetWidth，好家伙，居然还是 120。

## 先请两把尺子上场

这里把变换原点放在左上角，避免缩放以后左边的位置跟着跑。

```js
const node = document.createElement("div")
node.style.cssText = `width:120px;height:40px;
  transform-origin:0 0;transform:scale(2)`
document.body.append(node)
console.log(node.offsetWidth, node.getBoundingClientRect().width)
node.style.transform = "rotate(90deg)"
console.log(Math.round(node.getBoundingClientRect().width))
node.remove()
```

第一行是 120 和 240。offsetWidth 量的是布局，transform 发生在这之后。第二把尺子量的是变换后包住元素的、边平行于坐标轴的矩形。所以转 90 度以后，宽度干脆变成了原来的高度 40。

## 那连线该用哪个

假如节点和线都画在同一个可缩放的父容器中，直接用内部坐标，交给父容器统一缩放。假如线画在覆盖整个窗口的 SVG 上，就要把节点的连接点换算到视口坐标。

尤其是旋转，包围盒的右侧中点未必还是节点自己的右侧中点。这时候得把连接点也跟着转一下。
