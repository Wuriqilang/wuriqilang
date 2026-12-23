---
title: "点的是删除按钮，怎么把一行都打开了"
description: "给表格加个删除按钮，点文字一切正常，点旁边的小图标就跳详情。前端的 bug 有时候还挺挑地方。"
date: 2026-12-23
series: 前端拾遗
part: 11
image: "/images/lab/web-bubble.svg"
imageAlt: "点击图标 SPAN，找到按钮 BUTTON，监听位置 DIV"
author: "乌日其浪"
categories: [前端拾遗]
tags: ["前端", "DOM"]
---

给表格加个删除按钮，点文字一切正常，点旁边的小图标就跳详情。前端的 bug 有时候还挺挑地方。

## 事件委托

假设整张表只在外面绑了一个 click，下面这几行在浏览器控制台里就可以运行，不用真的建一张表。

```js
const row = document.createElement("div")
row.innerHTML = '<button data-action="remove"><span>×</span></button>'
row.onclick = (e) => {
  const btn = e.target.closest("button[data-action]")
  console.log(e.target.tagName, btn?.tagName, e.currentTarget.tagName)
  if (btn && row.contains(btn)) return console.log(btn.dataset.action)
  console.log("打开详情")
}
row.querySelector("span").click()
```

第一行依次是 SPAN、BUTTON、DIV。target 是事件最初落到的地方，currentTarget 是当前监听器挂载的位置。要是直接判断 target.dataset.action，此时拿到的是图标的属性，当然什么都没有。

## 为什么又多了一个 contains

closest 会一路往上找，走到 row 也不会自动刹车。万一整行外面还套着别的操作区域，就有可能找到不属于这一行的按钮。

还有一个办法，给按钮单独绑事件，阻止冒泡。不过这里本来就是想把一堆监听器收成一个，绕了一圈又给加回去了。
