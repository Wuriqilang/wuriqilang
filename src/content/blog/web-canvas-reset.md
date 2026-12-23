---
title: "我只想让画布清晰一点，怎么把整张图清空了？"
description: "一次看似无害的宽度赋值，位图、变换矩阵和画笔同时回到初始状态。拿真实像素验证重绘顺序。"
date: 2026-12-23
series: "前后端工程"
part: 7
image: "/images/lab/web-canvas-reset.svg"
imageAlt: "执行一次 canvas.width = canvas.width。像素透明度 255 0。横向缩放 2 1。画笔颜色 红色 黑色"
author: "乌日其浪"
categories: ["前端拾遗"]
tags: ["工程实践", "前端", "Canvas"]
---

打个比方。你花半天画了一张厂区地图，最后发现字有点虚，准备调一下画布分辨率。写了两行代码，地图没了。撤掉一行，还是没了。

剩下的那行看起来像一句废话，`canvas.width = canvas.width`。

## 连数值都没变

```js
const canvas=document.createElement("canvas")
const ctx=canvas.getContext("2d")
ctx.scale(2,2)
ctx.fillStyle="red"
ctx.fillRect(0,0,10,10)
function probe(){
  console.log(ctx.getImageData(1,1,1,1).data[3],
    ctx.getTransform().a,ctx.fillStyle)
}
probe()
canvas.width=canvas.width
probe()
```

浏览器里第一次读到 255、2、#ff0000，第二次是 0、1、#000000。像素被清掉还比较好发现，矩阵也被重置这件事就很会躲。下一帧业务代码把地图重新画出来了，位置和文字大小却全不对。

[width 属性的说明](https://developer.mozilla.org/en-US/docs/Web/API/HTMLCanvasElement/width)里特意提到，赋成原值也会重置上下文。它长得像个普通属性，行为更像一个带副作用的命令。

## 当两个观察者同时很勤快

想象一个编辑器。布局变化时，ResizeObserver 负责调整位图大小。数据变化时，另一个订阅负责画图。两件事恰好赶在同一轮，先画后调，地图消失。下一条设备数据要五分钟才来，用户就得看五分钟白板。

我的办法是让两边只提交变化。渲染入口拿到最新的逻辑宽高、像素比和场景数据，先比较目标位图的整数尺寸。确实变了再赋值。两条边都处理完，设置绝对变换，按场景重新绘制。别在每帧都往旧矩阵上乘一次缩放。

## 重画所需的数据还在不在

地图里的设备、管道都有模型，随时能画。鼠标刚画了一半的自由曲线，要是只存在画布上，窗口大小一变，前半截也跟着没了。有人会在改尺寸之前把像素抄一份。临时救场可以，放大以后还是旧分辨率，撤销也不知道该撤哪一笔。

一张画布能不能放心清空，最后问到的竟然是数据模型。把半成品也当成需要保存的编辑状态，窗口尺寸才真的只是个显示问题。
