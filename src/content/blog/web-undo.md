---
title: "不写一遍总是记不住，撤销和重做"
description: "快捷键里最能给程序员安全感的，除了保存，大概就是撤销了。下面用两个数组，给法师塔安一颗后悔药。"
date: 2026-12-23
series: 前端拾遗
part: 25
image: "/images/lab/web-undo.svg"
imageAlt: "撤销前 A B C，撤销一次 A B，再写 D A B D"
author: "乌日其浪"
categories: [前端拾遗]
tags: ["前端", "编辑器"]
---

快捷键里最能给程序员安全感的，除了保存，大概就是撤销了。下面用两个数组，给法师塔安一颗后悔药。

## 一 两摞稿纸

past 存以前的稿子，future 存刚刚撤销的稿子，手里拿着正在看的那张。

```js
const past = [],
  future = []
let now = "A"
function edit(value) {
  past.push(now)
  now = value
  future.length = 0
}
function move(from, to) {
  if (!from.length) return
  to.push(now)
  now = from.pop()
}
edit("B")
edit("C")
move(past, future)
console.log(now, future.join())
edit("D")
move(future, past)
console.log(now, future.length)
```

```text
B C
D 0
```

## 二 C 到哪儿去了

从 C 退回 B，接着写 D。此时再点重做，我到底是想去 C，还是留在 D？我们平时用的线性历史会把 C 这条岔路丢掉。上面最容易忘的就是 edit 里的最后一行。

换成真正的编辑器，还有两个问题。一个是存对象时要当心[几张稿纸共用一份样式](/blog/web-preview)。另一个是鼠标拖了两秒，别给我存一百次。一次按下、移动、松开，用户只觉得自己干了一件事。
