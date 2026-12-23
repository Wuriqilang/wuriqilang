---
title: "搜索框里是杭州，列表里怎么全是上海"
description: "在搜索框里输入上海，想了想又改成杭州。最后输入框显示杭州，下面第一条西湖，过了一会儿西湖变成了外滩。"
date: 2026-12-23
series: 前端拾遗
part: 6
image: "/images/lab/web-stale-search.svg"
imageAlt: "先搜上海 编号 1，再搜杭州 编号 2，上海晚到 丢弃 1"
author: "乌日其浪"
categories: [前端拾遗]
tags: ["前端", "JavaScript"]
---

在搜索框里输入上海，想了想又改成杭州。最后输入框显示杭州，下面第一条西湖，过了一会儿西湖变成了外滩。

## 防抖能解决吗

假设我停下来思考了两秒，第一个请求早就发出去了。给防抖函数加到三秒？老板可能先把我抖掉。

下面把网络请求简化成两个回调，先发的后回来。

```js
let version = 0
let list = ""
function search(keyword) {
  const mine = ++version
  return () => {
    if (mine !== version) return
    list = keyword
  }
}
const sh = search("上海")
const hz = search("杭州")
hz()
sh()
console.log(list)
```

```text
杭州
```

这里用到了以前写过的[闭包](/blog/bibao)。每一次 search 都会保存自己的 mine，version 则是大家共用的。上海回来时看了一眼，自己的号码已经过期了。

## 再加一个清空按钮

搜完杭州马上清空输入框，此时压根不发请求。那 version 还需要加 1 吗？需要。用户的意图已经变了，旧响应一样得作废。

实际使用的时候，我会把列表、报错提示、loading 的更新都放在同一个判断下面。否则上海虽然没抢走西湖，却有可能提前关掉杭州的 loading。
