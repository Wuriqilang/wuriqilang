---
title: "Go 的字符串到底能不能改"
description: "一边说 Go 的字符串不可变，一边又看见同事写 s += \"语言\"。这不是改得挺愉快的嘛？"
date: 2026-12-23
series: Go 实验室
part: 10
image: "/images/lab/go-bytes.svg"
imageAlt: "原字节 Go，转成字符串 Go，字节改为 No"
author: "乌日其浪"
categories: [语言学习]
tags: ["Go", "字符串"]
---

一边说 Go 的字符串不可变，一边又看见同事写 s += "语言"。这不是改得挺愉快的嘛？

## 做一个小实验

拿一份字节切片，转成字符串，再分别修改原来的切片和字符串变量。顺便留一个 old 当证人。

```go
package main

import (
	"fmt"
)

func main() {
	b := []byte("Go")
	s := string(b)
	old := s
	b[0] = 'N'
	fmt.Println(string(b), s)
	s += "语言"
	fmt.Println(old, s)
}
```

```text
No Go
Go Go语言
```

第一次改的是切片，已经得到的字符串仍然是 Go。第二次把新的字符串赋给变量 s，原来的 Go 还好端端的放在 old 里。变量可以重新赋值，字符串里的某个字节却不能直接改。想试的话把 `s[0] = 'N'` 写进去，编译器会先找你聊天。

## 经常拼接怎么办

举个例子，把一万个设备名称拼成一段文字，每次都在原来的结果后面接一段，前面的内容就可能被反复复制。分隔符固定可以直接用 strings.Join。中间夹着条件判断和不同的格式，可以试试 strings.Builder。

至于拼个名字加个后缀，我一般还是写加号。少写的那几行也是代码优化。
