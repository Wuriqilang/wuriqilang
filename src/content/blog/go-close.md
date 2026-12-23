---
title: "关掉 channel 以后，里面的数据还在吗"
description: "给 channel 里放了两条消息，紧接着调用 close。接收方还没来得及上班呢，这两条消息会不会就这么没了？"
date: 2026-12-23
series: Go 实验室
part: 16
image: "/images/lab/go-close.svg"
imageAlt: "写入 0、7 close，取完缓冲 ok 为 true，再次读取 0, false"
author: "乌日其浪"
categories: [语言学习]
tags: ["Go", "并发"]
---

给 channel 里放了两条消息，紧接着调用 close。接收方还没来得及上班呢，这两条消息会不会就这么没了？

## 关门以后再来取

故意把整个过程写在一个 goroutine 里，免得一会儿又要猜谁先执行。

```go
package main

import (
	"fmt"
)

func main() {
	ch := make(chan int, 2)
	ch <- 0
	ch <- 7
	close(ch)
	for i := 0; i < 4; i++ {
		n, ok := <-ch
		fmt.Println(n, ok)
	}
}
```

```text
0 true
7 true
0 false
0 false
```

第一个 0 是我正儿八经发进去的，后面两个 0 是通道已经关闭并且没有剩余数据以后，接收操作拿到的零值。看第二个返回值就能把它们区分开。

## 那平时怎么写

如果只是想把消息消费完，直接 `for n := range ch`。读完缓冲区且通道已经关闭，循环自然就结束了。

反过来，如果只写一个死循环，不管 ok，一直从关闭的通道读，会怎么样？没有消息也不需要等，程序可以勤勤恳恳的每秒处理一大堆根本不存在的 0。
