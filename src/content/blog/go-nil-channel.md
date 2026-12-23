---
title: "nil channel 是个挺好用的开关"
description: "上篇说到，从一个已经关闭的 channel 读数据，会立刻返回。那 select 里监听了两个 channel，其中一个先关了，如何让它安静一会儿？"
date: 2026-12-23
series: Go 实验室
part: 17
image: "/images/lab/go-nil-channel.svg"
imageAlt: "select 两路输入，已经读完 设为 nil，还有数据 继续接收"
author: "乌日其浪"
categories: [语言学习]
tags: ["Go", "并发"]
---

上篇说到，从一个已经关闭的 channel 读数据，会立刻返回。那 select 里监听了两个 channel，其中一个先关了，如何让它安静一会儿？

## 从两个篮子里捡球

红球、蓝球各一个，先捡哪个不重要。为了看清结果，只打印最后的数量。

```go
package main

import (
	"fmt"
)

func main() {
	a, b := make(chan int, 1), make(chan int, 1)
	a <- 2
	b <- 3
	close(a)
	close(b)
	total := 0
	for a != nil || b != nil {
		select {
		case n, ok := <-a:
			if !ok {
				a = nil
				continue
			}
			total += n
		case n, ok := <-b:
			if !ok {
				b = nil
				continue
			}
			total += n
		}
	}
	fmt.Println(total)
}
```

```text
5
```

同样是没数据，关掉并且取空的 channel 随时可以读，nil channel 则一直等不到。于是把已经处理完的那一路设为 nil，对应的 case 就不再被选中了。

## 外面那个判断能不能省

两个篮子都设成 nil 以后，select 里面没有 default，所有分支都等不到了。所以外面还要有一个结束条件。

这里改的是本地变量 a、b。如果另外一个函数手里也握着这个通道，它不会因为我把变量设成 nil 就跟着失忆。
