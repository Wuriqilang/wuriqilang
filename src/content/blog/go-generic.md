---
title: "写了三个去重函数以后，我想学一下 Go 泛型"
description: "先给设备编号去重，写一个 UniqueInt。然后给设备名称去重，复制一份改成 UniqueString。第三次有人拿着 int64 过来的时候，我觉得得停一下了。"
date: 2026-12-23
series: Go 实验室
part: 29
image: "/images/lab/go-generic.svg"
imageAlt: "输入 3 1 3 2，查重 map[T]bool，保留首次 3 1 2"
author: "乌日其浪"
categories: [语言学习]
tags: ["Go", "泛型"]
---

先给设备编号去重，写一个 UniqueInt。然后给设备名称去重，复制一份改成 UniqueString。第三次有人拿着 int64 过来的时候，我觉得得停一下了。

## 把类型提成参数

要求保留第一次出现的顺序。所以不能先扔到 map 里，再把 map 的键遍历一遍。

```go
package main

import (
	"fmt"
)

func Unique[T comparable](items []T) []T {
	seen := make(map[T]bool)
	out := make([]T, 0, len(items))
	for _, v := range items {
		if seen[v] {
			continue
		}
		seen[v] = true
		out = append(out, v)
	}
	return out
}
func main() {
	fmt.Println(Unique([]int{3, 1, 3, 2}))
	fmt.Println(Unique([]string{"塔", "灯", "塔"}))
}
```

```text
[3 1 2]
[塔 灯]
```

方括号里的 T 是个类型参数，调用的时候，编译器可以从传进去的切片推断出 T 是什么。这里为什么不写 any？因为里面偷偷拿 T 当了 map 的键，需要满足可比较的约束。

## 如果用户对象里有个切片字段

整个结构体就不能直接当键了。况且两个用户是不是同一个人，通常也没必要把头像、昵称和兴趣爱好挨个比一遍。给函数再传一个取键的方法，拿用户 id 去重就好。

写泛型之前先把“重复”这两个字说清楚，往往比把 T 写出来更费时间。
