---
title: "列表没有数据，Go 为什么有时返回 null"
description: "前端同学写了个 list.map，接口有数据的时候好好的，一到空列表就报错。按理说空数组最多循环 0 次，怎么还报错呢？"
date: 2026-12-23
series: Go 实验室
part: 13
image: "/images/lab/go-empty-json.svg"
imageAlt: "长度 0 []int，nil 切片 null，已初始化 []"
author: "乌日其浪"
categories: [语言学习]
tags: ["Go", "JSON"]
---

前端同学写了个 list.map，接口有数据的时候好好的，一到空列表就报错。按理说空数组最多循环 0 次，怎么还报错呢？

## 两个长度都是 0 的切片

用 Go 标准库 encoding/json 做个实验，暂时不加任何标签。

```go
package main

import (
	"encoding/json"
	"fmt"
)

func main() {
	var a []int
	b := []int{}
	for _, s := range [][]int{a, b} {
		data, err := json.Marshal(s)
		if err != nil {
			panic(err)
		}
		fmt.Println(len(s), s == nil, string(data))
	}
}
```

```text
0 true null
0 false []
```

在 Go 里这俩都能 range，都能 append，结果到了 JSON 里，一个成了 null，一个成了 []。JavaScript 那头拿着 null 去调 map，当然有意见。

## 在哪儿处理比较好

假如接口约定永远返回数组，构造返回对象的时候就把结果初始化成 `make([]int,0)`。后面一条都没查到，也能按约定交差。如果上游还有可能重新赋一个 nil，就在输出边界再检查一下。

再给结构体字段加上 omitempty 试试。上面两个长度都是 0，这回连字段都可能不见了。具体规则见 [encoding/json](https://pkg.go.dev/encoding/json#Marshal)。
