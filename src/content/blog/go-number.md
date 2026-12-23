---
title: "订单号的最后一位是谁改的"
description: "订单号在数据库里好好的，经过一个 Go 写的转发服务，最后一位变了。这个锅先别急着甩给 JavaScript，咱们在 Go 里也能表演一下。"
date: 2026-12-23
series: Go 实验室
part: 15
image: "/images/lab/go-number.svg"
imageAlt: "JSON 整数 2⁵³ + 1，解到 any 2⁵³，UseNumber 保留原文"
author: "乌日其浪"
categories: [语言学习]
tags: ["Go", "JSON"]
---

订单号在数据库里好好的，经过一个 Go 写的转发服务，最后一位变了。这个锅先别急着甩给 JavaScript，咱们在 Go 里也能表演一下。

## 一个大一点的整数

为了偷懒，连结构体也不定义了，直接解到 any 里面。问题恰好就出在这个偷懒上。

```go
package main

import (
	"encoding/json"
	"fmt"
	"strings"
)

func main() {
	const raw = "9007199254740993"
	var a, b any
	if err := json.Unmarshal([]byte(raw), &a); err != nil {
		panic(err)
	}
	d := json.NewDecoder(strings.NewReader(raw))
	d.UseNumber()
	if err := d.Decode(&b); err != nil {
		panic(err)
	}
	fmt.Printf("%T %.0f\n", a, a)
	fmt.Printf("%T %v\n", b, b)
}
```

```text
float64 9007199254740992
json.Number 9007199254740993
```

encoding/json 默认把解到空接口里的数字放到 float64 里。到了这个数量级，相邻两个整数已经不一定都能精确表示。UseNumber 把原始数字保留下来，后面需要用到整数时再调 Int64，记得处理越界错误。

## 如果事先知道是订单号

值在范围内，直接用 int64 字段接更省事。不过这个订单号最终还要交给网页展示，光是 Go 这一站没丢还不够。既然订单号既不用加也不用减，前后端干脆约定用字符串。还有个好处，开头那几个 0 也保住了。
