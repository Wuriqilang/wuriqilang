---
title: "左边 240px，右边 1fr，怎么把整张网页撑到了两千像素？"
description: "在一条构建日志上实测 Grid 轨道和网格项的最小宽度。三种修法，滚动条落在三个不同的地方。"
date: 2026-12-23
series: "前后端工程"
part: 5
image: "/images/lab/web-grid.svg"
imageAlt: "宽 640 的面板，塞进一行 1200 的日志。预期 侧栏 240 正文 400。默认 侧栏 240 正文 1200。想要的 侧栏 240 400 内部滚动"
author: "乌日其浪"
categories: ["前端拾遗"]
tags: ["工程实践", "前端", "CSS"]
---

做后台页面，我挺喜欢一上来就写 `grid-template-columns: 240px 1fr`。左边菜单，右边干活。只要拿几行中文填充，怎么拖窗口都很听话。

然后接进来一行打包日志。整个系统突然多了一根横向滚动条，右上角的关闭按钮得滑半天才能找到。

## 固定住那行惹祸的文字

为了让结果跟字体无关，我用一个宽 1200 像素的元素代替不能断行的日志。在浏览器里记录三件事，右栏自己有多宽，整张网格需要多宽，右栏装了多宽的内容。

```js
const grid=document.createElement("div")
grid.style.cssText="display:grid;width:640px"
grid.innerHTML='<div></div><div><div style="width:1200px;height:20px"></div></div>'
document.body.append(grid)
const log=grid.lastElementChild
for(const [track,overflow] of [
  ["1fr","visible"],["minmax(0,1fr)","visible"],["1fr","auto"]
]){
  grid.style.gridTemplateColumns="240px "+track
  log.style.overflow=overflow
  console.log(log.clientWidth,grid.scrollWidth,log.scrollWidth)
}
grid.remove()
```

这里故意给日志留了 20px 高。第一次实跑时，我放了一个只有宽度的空 div。Chrome 量出的右栏宽度是对的，后两列滚动宽度却看不出预想的溢出。换成有实际高度的盒子，第一行是 1200、1440、1200，第二行 400、1440、1200，第三行才是 400、640、1200。

## 轨道能缩，内容还在

单独写在轨道上的 1fr，有一个自动最小值。碰到这种单跨、内容溢出可见的网格项，它的内容可能把下限撑得很大。把最小值明确写成零，[minmax](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Values/minmax) 允许轨道缩回四百。可是那一千二百像素并不会蒸发，它还可以画到容器外面去。

第三行让右栏自己负责滚动。这种情况下[网格项的自动最小宽度](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/min-width)也变了，右栏缩回去，超出的部分留在里面。

## 同一页可能要做两次决定

日志适合保留原始行，允许横向滚。报错信息里的长路径，可以考虑在必要时折行。表格右边还有一列操作按钮，又得问问同事，横向滚动的时候按钮要不要始终可见。

以前我会从出问题的那一行开始往上找，见一个父层加一个 overflow hidden。滚动条确实很快就消失了。隔天再看，日志最后那段真正有用的错误信息也消失了。
