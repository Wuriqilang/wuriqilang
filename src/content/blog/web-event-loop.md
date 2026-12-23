---
title: "我已经 await 了一百次，进度条为什么只动了一次？"
description: "拿导入大表格为例，分清回调执行、进度值变动和浏览器真正画出一帧的时机。"
date: 2026-12-23
series: "前后端工程"
part: 2
image: "/images/lab/web-event-loop.svg"
imageAlt: "导入文件时发生了什么。一次任务 点击 显示进度 0。微任务队列 1 → 2 → 3 继续补进新任务。绘制机会 队列清空 可能只看见 100"
author: "乌日其浪"
categories: ["前端拾遗"]
tags: ["工程实践", "前端", "性能"]
---

为了给一个很慢的导入功能加进度条，先把十万行切成一百批。每处理完一批，改一下进度，再来一句 `await Promise.resolve()`。调试器里，百分之一、百分之二，挺好。眼睛一眨，百分之百。

有人要是建议把批次再切小点，我会先请他看下面这个小程序。

```js
let pct=0
async function work(){
  for(let i=1;i<=4;i++){
    pct=i*25
    console.log("修改",pct)
    await Promise.resolve()
  }
}
setTimeout(()=>console.log("下一轮任务",pct),0)
work()
console.log("当前调用栈",pct)
```

```text
修改 25
当前调用栈 25
修改 50
修改 75
修改 100
下一轮任务 100
```

这几行用来观察执行次序，Node 跑出的日志不代表浏览器真的画了几帧。回到浏览器，[微任务队列](https://developer.mozilla.org/en-US/docs/Web/API/HTML_DOM_API/Microtask_guide)有一个重要特点，执行过程中加进去的微任务，也要接着处理。给一个已经兑现的 Promise 加上后续步骤，完全可以一直给这条队伍续人。

## 那就每次都等下一帧

我也喜欢用 requestAnimationFrame，不过它的回调在[下一次重绘之前](https://developer.mozilla.org/en-US/docs/Web/API/Window/requestAnimationFrame)执行。要是回调刚开始就埋头解析五十毫秒的 Excel，这一帧还得等着。把大循环搬进回调，用户一样会觉得卡。

我会先问一句，进度值表示已经读了多少字节，还是已经有多少行可以使用？读取完文件只是一半，剩下的类型推断、校验、构建索引可能更慢。前半程很顺，最后一分钟卡在 99%，进度条越精确越让人烦。

## 怎么验收一个不会卡的进度条

找一份有超长单元格的表。导入开始后马上点取消，测从点击到逻辑停止接收下一批的间隔。只按行数分批，碰上一行特别贵，照样会超时。主线程分批时可以按已经花掉的时间主动让出执行机会，重计算能移到 Worker 就移出去，回传的进度也别逐行刷屏。

最后我想显示两行，“已读完文件，正在校验第 8372 行”。哪怕下面那根蓝条没那么顺滑，也比一根早就跑到头、还不知道要等到什么时候的进度条有用。
