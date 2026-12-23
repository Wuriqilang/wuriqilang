---
title: "前端同学在 Go 里写了一个 groupBy"
description: "设备列表按车间分组，工单列表按状态分组。两段代码摆在一起，就差一个字段名。作为一个前端，我开始怀念 groupBy 了。"
date: 2026-12-23
series: Go 实验室
part: 30
image: "/images/lab/go-group.svg"
imageAlt: "设备列表 A B C，一车间 A C，二车间 B"
author: "乌日其浪"
categories: [语言学习]
tags: ["Go", "泛型"]
---

设备列表按车间分组，工单列表按状态分组。两段代码摆在一起，就差一个字段名。作为一个前端，我开始怀念 groupBy 了。

## 变化的地方交给函数

这次有两个类型参数。T 管数组里装了什么，K 管最后按什么分组。

```go
package main

import (
	"fmt"
)

type Device struct{ Name, Room string }

func GroupBy[T any, K comparable](items []T, key func(T) K) map[K][]T {
	groups := make(map[K][]T)
	for _, v := range items {
		k := key(v)
		groups[k] = append(groups[k], v)
	}
	return groups
}
func main() {
	devices := []Device{{"A", "一"}, {"B", "二"}, {"C", "一"}}
	groups := GroupBy(devices, func(d Device) string { return d.Room })
	fmt.Println(groups["一"], groups["二"])
}
```

```text
[{A 一} {C 一}] [{B 二}]
```

第一次碰到一车间，groups[k] 拿到的是 nil 切片，直接 append 就能用，省掉了判断分组是否存在的那几行。K 拿来做键，约束跟[去重函数](/blog/go-generic)一样，T 只管往切片里放，any 就够了。

## 前端要按车间出现的顺序展示

同一个车间里的设备顺序保住了，车间之间却不能指望遍历 map 的顺序。可以在遇到新车间的时候，再把它的名字追加到一个切片里。返回给页面时按这份名单组装，事情就简单了。
