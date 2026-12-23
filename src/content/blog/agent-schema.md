---
title: "JSON 格式完全正确，订单还是下错了"
description: "我让模型给我返回一段 JSON。第一次它热情的在前面加了一句“当然可以”。好不容易把这句话去掉了，它又给我下了负三件商品。"
date: 2026-12-23
series: Agent 演进
part: 9
image: "/images/lab/agent-schema.svg"
imageAlt: "能解析 JSON，类型正确 整数，业务限制 1 到 10"
author: "乌日其浪"
categories: [人工智能]
tags: ["Agent", "工具调用"]
---

我让模型给我返回一段 JSON。第一次它热情的在前面加了一句“当然可以”。好不容易把这句话去掉了，它又给我下了负三件商品。

## 把三个问题拆开

能不能解析，字段对不对，业务上允不允许，这三件事情可以分别验证。下面是几条模拟工具参数，不会真的下单。

```js
function validate(raw) {
  let x
  try {
    x = JSON.parse(raw)
  } catch {
    return "语法错误"
  }
  if (!Number.isInteger(x?.qty)) return "数量必须是整数"
  if (x.qty < 1 || x.qty > 10) return "每次限 1 到 10 件"
  return "可以进入库存检查"
}
for (const raw of ["好的", '{"qty":"3"}', '{"qty":-3}', '{"qty":3}']) {
  console.log(validate(raw))
}
```

```text
语法错误
数量必须是整数
每次限 1 到 10 件
可以进入库存检查
```

第二条如果顺手 Number 一下也能过去。不过这样一来，空字符串、布尔值又要怎么算？接口既然约定收整数，我更喜欢把具体的字段错误返回去，让调用方按约定来。

## 限购 10 件写到哪里

可以把最小值和最大值一起写进工具参数的 JSON Schema，让模型在生成前就能看到。可是库存只剩两件、用户今天已经买过八件，这些条件随时在变。

所以最后一行我只敢打印“可以进入库存检查”。能把一份申请表填对，和仓库已经发货，中间还隔着好几道工序。
