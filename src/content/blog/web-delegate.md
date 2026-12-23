---
title: "一个 DOM 节点能不能同时出现在两个地方"
description: "做拖拽搭建的时候，左边是组件库，右边是画布。拖一个按钮过去，左边就少一个。照这么拖下去，组件库迟早有用完的一天。"
date: 2026-12-23
series: 前端拾遗
part: 20
image: "/images/lab/web-delegate.svg"
imageAlt: "左边容器 1 个节点，右边 append 移动原件，左边容器 0 个节点"
author: "乌日其浪"
categories: [前端拾遗]
tags: ["前端", "DOM"]
---

做拖拽搭建的时候，左边是组件库，右边是画布。拖一个按钮过去，左边就少一个。照这么拖下去，组件库迟早有用完的一天。

## append 到底干了什么

先不写拖拽，准备两个空的 div 和一个按钮。

```js
const left = document.createElement("div")
const right = document.createElement("div")
const btn = document.createElement("button")
btn.textContent = "提交"
btn.addEventListener("click", () => console.log("点到了"))
left.append(btn)
right.append(btn)
console.log(left.childElementCount, right.firstChild === btn)
left.append(btn.cloneNode(true))
left.firstChild.click()
right.firstChild.click()
```

打印 0 和 true。后面明明点了两次，只收到一次“点到了”。同一个 DOM 节点换了个爹，之前的监听器还在。cloneNode(true) 把子树也拷贝过来了，却没有把用 addEventListener 注册的监听器带过来。

## 组件库到底该放什么

如果是我，会在左边放组件的描述，比如类型、默认文案、默认宽高。每次拖进画布，根据描述创建一个新实例，顺便给它分配一个新的 id。

这样一来，拖拽和从 JSON 还原画布可以共用同一个创建函数。哪天想做个复制粘贴，又省了一点事。
