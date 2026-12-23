---
title: "三个 Agent 开会，最后谁来拍板"
description: "一个 Agent 负责库存，一个负责报价，再安排一位经理做总结。看上去组织架构非常完整。现在库存同学拿的是昨天的表，报价同学拿的是今天的表。"
date: 2026-12-23
series: Agent 演进
part: 32
image: "/images/lab/agent-multi.svg"
imageAlt: "查库存 版本 7，查价格 版本 8，汇总 请求重查"
author: "乌日其浪"
categories: [人工智能]
tags: ["Agent", "多智能体"]
---

一个 Agent 负责库存，一个负责报价，再安排一位经理做总结。看上去组织架构非常完整。现在库存同学拿的是昨天的表，报价同学拿的是今天的表。

## 给交接单加两个字段

假设库存和价格来自同一份有版本的商品快照。先用两个普通对象代替两个 Agent 的交付物。

```js
const stock = { sku: "T2", version: 7, count: 20 }
const price = { sku: "T2", version: 8, cents: 500 }
function merge(s, p) {
  if (s.sku !== p.sku) return "商品不同"
  if (s.version !== p.version) return "版本不同，重新查询"
  return s.count * p.cents + " 分"
}
console.log(merge(stock, price))
const fresh = { sku: "T2", version: 8, count: 12 }
console.log(merge(fresh, price))
```

```text
版本不同，重新查询
6000 分
```

直接拿 20 乘 500，算术完全正确，算出来的 10000 分却未必对应任何一个真实时刻。重新拿到第 8 版的库存，结果变成了 6000 分。

## 有必要招这么多同事吗

这道题只需要两次查询和一个乘法，普通函数就能干。换成两份很长的手册，需要分别阅读、提取依据、互相核对时，再考虑把工作拆给不同的 Agent。

拆开之前先写清楚交接单。假如两个系统的版本号各算各的，那上面的等号也就没用了，还得另外约定同一个统计时点。
