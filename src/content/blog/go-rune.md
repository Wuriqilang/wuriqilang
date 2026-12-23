---
title: "Go 里截两个汉字，为什么要先数到 6"
description: "前端传过来一个“汉字A”，Go 同学说长度是 7。上次[算表情长度](/blog/web-unicode)的账还没算完，这次又多了四个字。"
date: 2026-12-23
series: Go 实验室
part: 9
image: "/images/lab/go-rune.svg"
imageAlt: "汉 字节 0..2，字 字节 3..5，A 字节 6"
author: "乌日其浪"
categories: [语言学习]
tags: ["Go", "字符串"]
---

前端传过来一个“汉字A”，Go 同学说长度是 7。上次[算表情长度](/blog/web-unicode)的账还没算完，这次又多了四个字。

## 下标为什么跳着走

把长度、字符数、每次 range 拿到的下标一起打印出来。

```go
package main

import (
	"fmt"
	"unicode/utf8"
)

func main() {
	s := "汉字A"
	fmt.Println(len(s), utf8.RuneCountInString(s))
	for i, r := range s {
		fmt.Printf("%d %c\n", i, r)
	}
	fmt.Println(utf8.ValidString(s[:2]))
	fmt.Println(string([]rune(s)[:2]))
}
```

```text
7 3
0 汉
3 字
6 A
false
汉字
```

len 数的是字节。这里两个汉字用 UTF-8 编码各占 3 个字节，最后一个 A 占 1 个。range 依次解码，给出的下标是当前码点起始的字节位置。直接截前两个字节，连第一个汉字都不够。

## 都换成 rune 就好了？

只需要按码点取前两项，转换成 rune 切片确实直观，前提是先判断长度。字符串很长又只想拿开头一小段，遍历到第三个码点的起始位置就能停，不必把后面全转一遍。

如果是带组合符号的昵称，一个人眼里看到的字还可能对应多个码点。这个坑，前后端倒是很有默契。
