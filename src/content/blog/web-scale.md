---
title: "鼠标明明落在设备中心，拖出来的连线为什么偏了半个屏幕？"
description: "把画布坐标转换拆成三段，用一个可逆的算例检查缩放、平移和设备像素比到底各算几遍。"
date: 2026-12-23
series: "前后端工程"
part: 6
image: "/images/lab/web-scale.svg"
imageAlt: "从浏览器坐标走回编辑器。浏览器 指针 420 画布左边 100。逻辑画布 显示宽 800 逻辑宽 1600 得到 640。世界坐标 减去平移 40 除以缩放 1.5 得到 400"
author: "乌日其浪"
categories: ["前端拾遗"]
tags: ["工程实践", "前端", "Canvas"]
---

在工业大屏上摆一台泵，画根管子，从泵的出水口接到旁边的阀门。编辑器缩放到 50%，鼠标正好点在出水口，管子却从旁边的空地里长出来。

这种 Bug 最烦人的地方是，把缩放调回 100%，它又显得特别懂事。

## 先只算横坐标

设计稿宽 1600，预览区只有 800。画布的左边离视口左侧 100，鼠标 clientX 是 420。相对画布就是 320，按显示比例换回设计大小是 640。编辑器内部又有一台相机，先把世界坐标放大 1.5 倍，再向右挪 40。往回走，先减 40，再除以 1.5，得到 400。

```js
const left=100, view=800, logical=1600
const zoom=1.5, pan=40
const toWorld=x=>((x-left)*logical/view-pan)/zoom
const toClient=x=>(x*zoom+pan)*view/logical+left
for(const x of [100,420,900])
  console.log(x,toWorld(x).toFixed(2),toClient(toWorld(x)))
```

```text
100 -26.67 100
420 400.00 420
900 1040.00 900
```

## 那我的高清屏呢

这里我故意没写 [devicePixelRatio](https://developer.mozilla.org/en-US/docs/Web/API/Window/devicePixelRatio)。假如后台位图开到 3200，但绘图上下文已经把逻辑上的一个单位映射到两个位图像素，命中检测又是拿设计稿里的几何数据算，刚才那条路根本不用经过位图。

换成读颜色做拾取，去位图里问这个像素刷了什么颜色，才要走到 3200 那一层。混着用 canvas.width 和设计稿宽度，算出来经常刚好错一倍。

## 给这段代码补一条会失败的测试

上面三个点能往返，只说明两个函数彼此同意。两个函数都忘记了边框，照样能相安无事。拿 [getBoundingClientRect](https://developer.mozilla.org/en-US/docs/Web/API/Element/getBoundingClientRect) 量的是包含边框的矩形，给画布加四像素边框就能试出区别。这个简单公式还假设内容区没有旋转或倾斜。

我会在设计坐标 400 真的画个十字，再从浏览器一侧点 420，看选中的设备编号。测试的两头各找一个独立的参照物，终于不用让一对互相包庇的函数给自己判卷了。
