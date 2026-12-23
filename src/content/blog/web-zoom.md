---
title: "鼠标滚轮放大画布，如何把鼠标下的点钉住"
description: "地图用多了，会觉得鼠标指到哪儿就应该朝哪儿放大。等自己写一个缩放功能，才发现地图的作者是个多么体贴的人。"
date: 2026-12-23
series: 前端拾遗
part: 21
image: "/images/lab/web-zoom.svg"
imageAlt: "画布坐标 100，放大 2 倍 200，平移 -50 150"
author: "乌日其浪"
categories: [前端拾遗]
tags: ["前端", "图形学"]
---

地图用多了，会觉得鼠标指到哪儿就应该朝哪儿放大。等自己写一个缩放功能，才发现地图的作者是个多么体贴的人。

## 一 先把 y 轴砍掉

假设一个点在画布上的位置是 100，整张画布往右拖了 50，屏幕上看到的就是 150。现在鼠标指着它，要放大两倍。

```js
const mouse = 150
const oldScale = 1,
  oldOffset = 50
const point = (mouse - oldOffset) / oldScale
const scale = 2
const offset = mouse - point * scale
console.log(point, offset)
console.log(point * scale + offset)
```

```text
100 -50
150
```

## 二 倒推一下

我们只需要一个式子，**屏幕位置 = 画布位置 × 缩放比例 + 平移量**。

缩放之前，已知鼠标位置，反过来求出它压着的那个画布坐标。缩放以后，那个点不能动，鼠标也没动，唯一能动的就剩平移量了。把它挪到等号左边，代码就写完了。

现在把 y 轴捡回来，同理再算一次。还有个细节，假如缩放上限是 4 倍，先把新比例限制到 4 以内再求偏移。否则滚到头以后，画布还会偷偷往旁边溜。
