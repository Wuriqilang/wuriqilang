---
title: "用户都走了，goroutine 还在等谁"
description: "有一个很勤快的 goroutine，一直往外面发数据。调用方只需要第一条，拿完就走了。剩下的故事有点伤感，第二条消息再也等不到接收它的人。"
date: 2026-12-23
series: Go 实验室
part: 18
image: "/images/lab/go-cancel.svg"
imageAlt: "准备发送 第 2 条，下游不再接收 阻塞，收到取消信号 退出"
author: "乌日其浪"
categories: [语言学习]
tags: ["Go", "并发"]
---

有一个很勤快的 goroutine，一直往外面发数据。调用方只需要第一条，拿完就走了。剩下的故事有点伤感，第二条消息再也等不到接收它的人。

## 给发送操作留个出口

下面的 done 只用来证明生产者确实退出了，省得每次都靠 sleep 猜。

```go
package main

import (
	"context"
	"fmt"
)

func main() {
	ctx, cancel := context.WithCancel(context.Background())
	defer cancel()
	out := make(chan int)
	done := make(chan struct{})
	go func() {
		defer close(done)
		defer close(out)
		for i := 1; ; i++ {
			select {
			case out <- i:
			case <-ctx.Done():
				return
			}
		}
	}()
	fmt.Println(<-out)
	cancel()
	<-done
	fmt.Println(ctx.Err())
}
```

```text
1
context canceled
```

只在循环开始之前判断一次 ctx.Err() 够不够？不够。判断的时候用户还在，下一行发消息的时候人家走了，照样卡住。所以要把可能阻塞的发送操作和取消信号一起放进 select。

## cancel 是一声招呼

它不会强行把任意一段 Go 代码拦腰斩断。正在执行的工作也得愿意检查这个信号。上面特意等了 done，取消和退出是两个时刻。

这个例子可以配合官方的 [Pipelines and cancellation](https://go.dev/blog/pipelines) 一起看。
