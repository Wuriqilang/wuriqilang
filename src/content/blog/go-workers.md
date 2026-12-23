---
title: "并发限制已经设成十，为什么还开了一万个 goroutine？"
description: "把领取令牌的位置从协程里面挪到外面，用一扇关着的门数清楚执行中的任务和排队的任务。"
date: 2026-12-23
series: "前后端工程"
part: 22
image: "/images/lab/go-workers.svg"
imageAlt: "一万个任务，十个执行名额。先启动 10 个在执行 9990 个在等。先拿令牌 最多占 10 个名额 生产者等在入口。固定工人 10 个常驻 队列另设上限"
author: "乌日其浪"
categories: ["后端工程"]
tags: ["工程实践", "Go"]
---

一个导出任务，要给一万条记录分别补上设备名称。怕把下游压垮，拿一个容量十的 channel 做信号量。过了几天去看，查设备的请求确实最多十个，goroutine 却涨了一万。

这把锁到底锁住了什么？

## 数一下门外有多少人

把一万缩到一百，十缩到四。所有任务先报到，拿到令牌的再报一次。没有我的通知，谁都不许把令牌还回去。

```go
package main

import (
	"fmt"
	"sync"
)

func main() {
	sem := make(chan struct{}, 4)
	ready := make(chan struct{}, 100)
	entered := make(chan struct{}, 100)
	gate := make(chan struct{})
	var wg sync.WaitGroup
	for i := 0; i < 100; i++ {
		wg.Add(1)
		go func() {
			defer wg.Done()
			ready <- struct{}{}
			sem <- struct{}{}
			entered <- struct{}{}
			<-gate
			<-sem
		}()
	}
	for i := 0; i < 100; i++ {
		<-ready
	}
	for i := 0; i < 4; i++ {
		<-entered
	}
	fmt.Println("已启动", 100, "已获令牌", len(sem))
	close(gate)
	wg.Wait()
}
```

```text
已启动 100 已获令牌 4
```

门打开之前，一百个都报过到，只有四个进了临界区。剩下九十六个无论是正在等调度，还是已经卡在发送语句上，都已经创建了。假如每个闭包还带着一份大对象，队伍本身就挺占地方。

## 把压力传回读取端

让生产者先拿令牌，再启动任务，结束时归还。发到第五个，生产者就在门口等着。这里别直接照搬上面的实验，把开门的语句留在生产循环后面，那样生产者自己也到不了开门的位置。

另一种办法是固定四个工人读任务，前面留一条有界队列。谁来关闭输入，取消时还没被消费的结果往哪儿发，都得一起设计。[Go 的流水线文章](https://go.dev/blog/pipelines)把下游提前离开时的问题讲得很清楚。

我还会往前看一眼，那一万份原始记录是不是已经一次性全读进来了？如果是，限制启动数量只能省掉后面这段。想把内存真正限制在一个可估计的范围，数据库分批读取、排队、执行和结果汇总，需要一段一段算。尤其别忘了最后那个看起来人畜无害的结果切片。
