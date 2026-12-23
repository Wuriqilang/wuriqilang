---
title: "少了八个小时，time.Parse 干的好事？"
description: "前端传了个早上八点，后端一格式化，下午四点。要不直接减八个小时？先忍住，看看是谁给这段文字安排了一个时区。"
date: 2026-12-23
series: Go 实验室
part: 22
image: "/images/lab/go-zone.svg"
imageAlt: "同一串文字 早上 8 点，按 UTC 解析 当地 16 点，按东八区解析 当地 8 点"
author: "乌日其浪"
categories: [语言学习]
tags: ["Go", "时间"]
---

前端传了个早上八点，后端一格式化，下午四点。要不直接减八个小时？先忍住，看看是谁给这段文字安排了一个时区。

## 两种解析方法

为了不依赖各位电脑上的系统设置，下面直接创建一个固定的东八区。

```go
package main

import (
	"fmt"
	"time"
)

func main() {
	const layout = "2006-01-02 15:04"
	const s = "2024-05-06 08:00"
	zone := time.FixedZone("UTC+8", 8*3600)
	a, err := time.Parse(layout, s)
	if err != nil {
		panic(err)
	}
	b, err := time.ParseInLocation(layout, s, zone)
	if err != nil {
		panic(err)
	}
	fmt.Println(a.In(zone), b.In(zone))
	fmt.Println(a.Sub(b))
}
```

```text
2024-05-06 16:00:00 +0800 UTC+8 2024-05-06 08:00:00 +0800 UTC+8
8h0m0s
```

输入只有年月日时分，没有时区。Parse 在这里按 UTC 理解，ParseInLocation 则按传进去的地点理解。等我们再把两者都放到同一个时区展示，才发现它们说的压根不是同一刻。

## 约个时间为什么这么麻烦

如果是记录按钮按下的那一刻，我希望接口把偏移量也带上，比如用 RFC3339。如果是每天当地早上八点执行一次，还得知道当地是哪儿。碰上有夏令时的地方，一个固定偏移量描述不了全年。

这两件事混在一起，靠加减八个小时修补，迟早还会再见面。
