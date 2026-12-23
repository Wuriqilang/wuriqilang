---
title: "请求两秒钟就超时了，为什么数据库还忙了半分钟？"
description: "给一个假查询挂上两扇门，分别观察调用方返回和工作协程退出。把超时传到最后一步，才知道到底省下了什么。"
date: 2026-12-23
series: "前后端工程"
part: 21
image: "/images/lab/go-cancel.svg"
imageAlt: "一次取消，两个结束时间。调用方 收到取消 结束等待。旧查询 仍在等待资源 放行后退出。新查询 观察到取消 主动退出"
author: "乌日其浪"
categories: ["后端工程"]
tags: ["工程实践", "Go"]
---

给一个慢接口包一层超时，其实很容易。开个 goroutine 在里面查，外面 select，一边等结果，一边等两秒钟。时间到了，给前端返回一句“系统繁忙”。

改完监控就漂亮了。原来要等三十秒的接口，现在只要两秒。那二十八秒上哪儿去了？

## 让慢查询等我发话

这里不用真实数据库，也不 sleep。用一扇一直关着的门模拟查询还没结束。主函数取消上下文以后，先看看工作协程能不能自己退出来。

```go
package main

import (
	"context"
	"fmt"
)

func main() {
	for _, aware := range []bool{false, true} {
		ctx, cancel := context.WithCancel(context.Background())
		gate := make(chan struct{})
		done := make(chan string, 1)
		go func() {
			if !aware {
				<-gate
				done <- "正常结束"
				return
			}
			select {
			case <-gate:
				done <- "正常结束"
			case <-ctx.Done():
				done <- "主动退出"
			}
		}()
		cancel()
		<-ctx.Done()
		if !aware {
			select {
			case <-done:
				panic("门还没开")
			default:
				fmt.Println("调用方已返回，查询仍在等")
			}
			close(gate)
		}
		fmt.Println(<-done)
	}
}
```

```text
调用方已返回，查询仍在等
正常结束
主动退出
```

第一遍，外面已经知道不用等了，门里面那位还在老老实实干活。第二遍才把停止信号接到了真正等待的地方。最后读 done 是为了确认退出路径，别让程序一结束就把实验现场带走。

## 信号走到哪一层断了

在 HTTP 处理函数里拿到请求上下文，往服务层传，再传给查询接口。途中只要有人为了省事换成 Background，下面的工作就跟上面断了联系。[context 包的文档](https://pkg.go.dev/context)把取消定义成一个信号，调用 cancel 本身并不等待工作完成。

接进真实数据库，还要看驱动怎么处理取消，服务端执行有没有结束，连接什么时候能重新借出去。只翻一下 Go 函数的参数表，很难替这三件事作保证。

我会另外留两条曲线，请求已经结束但还没退出的任务数，和连接池里的在用连接数。假如超时变短以后，客户端重试得更勤快，服务端每个旧查询还在跑，漂亮的响应时间甚至可能是下一轮拥堵的开始。
