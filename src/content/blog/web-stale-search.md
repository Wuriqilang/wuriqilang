---
title: "输入框里的字又变回了 A，第一次的 A 能用吗？"
description: "构造一次 A、AB、A 的搜索，用三个手动结束的 Promise 重放旧结果和加载状态的两场竞赛。"
date: 2026-12-23
series: "前后端工程"
part: 1
image: "/images/lab/web-stale-search.svg"
imageAlt: "同一个 A，两次完全不同的搜索。发出顺序 A · 第一次 AB A · 第三次。返回顺序 AB 第三次 A 第一次 A。最终显示 只比文字会选旧 A 按请求编号保留新 A"
author: "乌日其浪"
categories: ["前端拾遗"]
tags: ["工程实践", "前端", "异步"]
---

联想搜索的面试题，大家应该都写过。请求 A 先出去，AB 后出去，AB 先回来。为了防止 A 把 AB 冲掉，回来时判断一下输入框里是不是还写着 A。

现在请按一下退格键。

## 让旧请求挑最不合适的时候回来

同一个 A，第一次搜索时我还没切换项目，第三次已经切到另一个项目了。下面故意不用 setTimeout。什么时候返回，这次由我说了算。

```js
let current, revision=0, byWord, byId
function search(word) {
  current=word
  const id=++revision
  let send
  const p=new Promise(r=>{send=r})
  p.then(value=>{
    if(word===current) byWord=value
    if(id===revision) byId=value
  })
  return send
}
const a=search("A"), b=search("AB"), c=search("A")
b("中间结果")
c("新项目")
a("旧项目")
queueMicrotask(()=>console.log(byWord,byId))
```

```text
旧项目 新项目
```

两个判断都认出了当前关键词，只有一个知道现在轮到谁说话。拿编号做比较，也不必猜哪些条件将来会加入筛选器。

## 再把 loading 放回来

旧请求在新请求之前失败，catch 里弹出红色提示。旧请求在新请求进行中结束，finally 把转圈的小图标关掉。数据没乱，页面已经开始撒谎了。结果、异常、加载态，三个地方取得写权限的条件应该一致。

再抠一个细节。用户清空输入，函数第一行看到空串直接 return。没发新请求，revision 也没增长，上一次结果回来仍然合法。计数器应该跟着**用户意图失效**走，先改编号，再决定这次要不要查。输入防抖期间，旧页面是否继续可选，也值得在交互稿里画出来。

## 已经能取消请求了，还要编号吗

[AbortSignal](https://developer.mozilla.org/en-US/docs/Web/API/AbortSignal) 能帮忙中止支持取消的工作。可我的搜索可能先取缓存，再做异步高亮，还要等一份本地词典。并非每一步都认识这个信号。能省下来的请求当然要省，最终提交结果时我还是会再看一眼编号。

如果同一个项目的两次 A 确实可以共享结果，我会把它写成明确的缓存规则。答应五分钟之内可复用，跟谁最后回到浏览器谁就赢，是两回事。
