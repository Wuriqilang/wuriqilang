---
title: "Go 的 copy 拷贝了个寂寞"
description: "为了避免 append 扩容，我习惯先 make 一下，容量留足。没想到容量是留足了，copy 进去的数据却一条都没了。"
date: 2026-12-23
series: Go 实验室
part: 2
image: "/images/lab/go-copy.svg"
imageAlt: "源切片 3 项，目标 len 为 0 拷贝 0 项，目标 len 为 3 拷贝 3 项"
author: "乌日其浪"
categories: [语言学习]
tags: ["Go", "切片"]
---

为了避免 append 扩容，我习惯先 make 一下，容量留足。没想到容量是留足了，copy 进去的数据却一条都没了。

## 这两种初始化差在哪

把 copy 的返回值打印出来，这个平时被我忽略的数字，这次终于有机会出场了。

```go
package main

import (
	"fmt"
)

func main() {
	src := []int{7, 8, 9}
	dst := make([]int, 0, len(src))
	n := copy(dst, src)
	fmt.Println(n, dst, len(dst), cap(dst))
	dst = dst[:cap(dst)]
	n = copy(dst, src)
	fmt.Println(n, dst)
}
```

```text
0 [] 0 3
3 [7 8 9]
```

copy 最多拷贝源和目标中**长度较小**的那么多项。第一次目标长度为 0，函数勤勤恳恳的拷贝了 0 项。第二次把切片伸到容量那么长，才真正写了进去。

## 和 append 正好反过来

如果写的是一个过滤函数，最后到底能留下多少条不知道，我会从长度为 0 的切片开始 append。已经知道要一项不落的复制过来，直接 `make([]int,len(src))` 就好。

换过来试试，先 make 一个长度为 3 的切片，再 append 三个数字。恭喜你，前面还白送三个 0。
