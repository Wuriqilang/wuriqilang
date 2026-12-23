---
title: "Go 里的 append 到底改没改原数组"
description: "在[一个小时学习 Go](/blog/go)里，切片这个东西很容易给前端同学造成一种亲切感。这不就是数组嘛，追加一个元素多简单。"
date: 2026-12-23
series: Go 实验室
part: 1
image: "/images/lab/go-append.svg"
imageAlt: "原数组 1 2 3，剩余容量够 1 2 9，限制容量后 1 2 3"
author: "乌日其浪"
categories: [语言学习]
tags: ["Go", "切片"]
---

在[一个小时学习 Go](/blog/go)里，切片这个东西很容易给前端同学造成一种亲切感。这不就是数组嘛，追加一个元素多简单。

## 先看两段长得差不多的代码

为了不让第一次实验影响第二次，咱们把数组重新初始化一下。注意看中括号里多出来的那个 2。

```go
package main

import (
	"fmt"
)

func main() {
	a := [3]int{1, 2, 3}
	x := append(a[:2], 9)
	fmt.Println(a, x)
	b := [3]int{1, 2, 3}
	y := append(b[:2:2], 9)
	fmt.Println(b, y)
}
```

```text
[1 2 9] [1 2 9]
[1 2 3] [1 2 9]
```

第一个切片的长度是 2，容量是 3。append 一看，后面还有空位，直接把原来的 3 给覆盖了。第二个切片用第三个下标把容量也限制在了 2，再追加就得另外找地方了。

## 那我以后都加一个冒号？

如果只是希望对方 append 时别覆盖后面的数据，可以这么干。但把 `b[:2:2]` 交给别人，别人直接改第 0 项，b 还是会跟着变。想彻底分家，还得复制已有元素。

官方这篇 [Go Slices](https://go.dev/blog/slices-intro) 里有几张图，配合代码看比背定义舒服得多。
