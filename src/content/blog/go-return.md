---
title: "return 后面还能改返回值吗"
description: "看代码看到 return，我一般就觉得这一段结束了。Go 说，别着急，还有几件临走前交代的事情没办。"
date: 2026-12-23
series: Go 实验室
part: 8
image: "/images/lab/go-return.svg"
imageAlt: "准备返回 1，命名返回值 2，普通局部变量 1"
author: "乌日其浪"
categories: [语言学习]
tags: ["Go", "函数"]
---

看代码看到 return，我一般就觉得这一段结束了。Go 说，别着急，还有几件临走前交代的事情没办。

## 对比两个函数

把下面两个函数的签名遮住，只看函数体，很容易觉得是同一个人复制粘贴出来的。

```go
package main

import (
	"fmt"
)

func a() (n int) {
	defer func() { n++ }()
	return 1
}
func b() int {
	n := 1
	defer func() { n++ }()
	return n
}
func main() { fmt.Println(a(), b()) }
```

```text
2 1
```

把 return 拆开理解。先把表达式的值交给返回值，再执行 defer，最后把结果交给调用方。

a 里的 n 就是那个返回值。赋成 1 以后，匿名函数又跑过去给它加了 1。b 里的 n 是局部变量，已经把自己的 1 交出去了，再改自己也没用。

## 什么时候能用上

比如写文件，正文写完似乎成功了，关闭文件的时候又返回一个错误。可以让 defer 检查 Close 的结果，前面没有错误的时候，把关闭错误交给命名返回值。

当然，如果函数已经长到要往上翻三屏才能看到返回值叫什么，我宁愿把这段逻辑单独提出来。
