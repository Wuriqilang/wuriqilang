---
title: "flex 都写 1 了，为什么右边的按钮还是被挤跑了"
description: "中文标题好好的，测试同学粘贴了一长串订单号，操作按钮跑到了屏幕外面。看样子浏览器对订单号颇为尊重。"
date: 2026-12-23
series: 前端拾遗
part: 15
image: "/images/lab/web-flex.svg"
imageAlt: "容器 240px，按钮占用 60px，标题可用 180px"
author: "乌日其浪"
categories: [前端拾遗]
tags: ["前端", "CSS"]
---

中文标题好好的，测试同学粘贴了一长串订单号，操作按钮跑到了屏幕外面。看样子浏览器对订单号颇为尊重。

## 最小宽度

先给标题设置一个不允许换行的长字符串，看看 flex 到底给它分了多少宽度。

```js
const row = document.createElement("div")
row.style.cssText = "display:flex;width:240px"
row.innerHTML =
  '<div style="flex:1;white-space:nowrap"></div><div style="flex:none;width:60px">编辑</div>'
const title = row.firstChild
title.textContent = "W".repeat(80)
document.body.append(row)
console.log(title.offsetWidth > 180)
title.style.minWidth = "0"
console.log(title.offsetWidth)
row.remove()
```

先打印 true，再打印 180。flex item 的 min-width 默认值是 auto。在这个例子里，整串不能断开的 W 参与了最小宽度的计算。你让它缩，它说我已经到下限了。

## 还有半个问题

min-width 改成 0，量出来的盒子确实只有 180 了。可里面的字怎么办？删掉最后一行看看，字可能还在往外冒。

希望省略显示，再给标题补上 `overflow:hidden; text-overflow:ellipsis`，配合前面的 nowrap 一起用。希望订单号完整展示，就允许换行并考虑 overflow-wrap。两种效果问清楚再写，能少改一遍。
