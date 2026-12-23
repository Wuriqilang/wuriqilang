---
title: "一道面试题，Promise 到底插了谁的队"
description: "以前看事件循环的文章，看到宏任务、微任务的时候我觉得我懂了。直到面试官又在 then 后面加了一个 then。"
date: 2026-12-23
series: 前端拾遗
part: 4
image: "/images/lab/web-event-loop.svg"
imageAlt: "当前脚本 A B F，微任务 C E D，下一个任务 G"
author: "乌日其浪"
categories: [前端拾遗]
tags: ["前端", "JavaScript"]
---

以前看事件循环的文章，看到宏任务、微任务的时候我觉得我懂了。直到面试官又在 then 后面加了一个 then。

## 一 拿张纸出来

先别急着往下翻。把你认为的顺序写在纸上，尤其是 D 和 E，看看谁先执行。

```js
console.log("A")
new Promise((resolve) => {
  console.log("B")
  resolve()
})
  .then(() => console.log("C"))
  .then(() => console.log("D"))
queueMicrotask(() => console.log("E"))
setTimeout(() => console.log("G"), 0)
console.log("F")
```

```text
A
B
F
C
E
D
G
```

## 二 第二个 then 在等谁

Promise 的构造函数会立即调用传进去的函数，所以 B 紧跟 A。执行到 F 时，C 和 E 对应的微任务已经排好了队。

D 呢？这里有个容易忽略的细节，第一个 then 又返回了一个 Promise。第二个 then 挂在它身上。得等 C 打印完，回调正常返回，才轮到 D 入队。此时 E 已经等候多时了。

至于 G，定时器写 0 也没什么特权。

试着把链式调用拆开，对同一个已经兑现的 Promise 连续注册两个 then，再注册 E。此时 C、D 都能直接排队，刚才那张纸又用上了。
