---
title: "一百个任务，我只想同时跑三个"
description: "写 Go 以后，有些事情变得非常有诱惑力。比如在一个循环里，给函数前面加两个字母 go。至于下游服务能不能扛得住，那是另一个故事。"
date: 2026-12-23
series: Go 实验室
part: 19
image: "/images/lab/go-workers.svg"
imageAlt: "任务队列 1 到 6，三个工人 依次领取，全部完成 等待结束"
author: "乌日其浪"
categories: [语言学习]
tags: ["Go", "并发"]
---

写 Go 以后，有些事情变得非常有诱惑力。比如在一个循环里，给函数前面加两个字母 go。至于下游服务能不能扛得住，那是另一个故事。

## 开三个窗口

把任务换成求平方，先看一下怎么把同时干活的人数控制在三个以内。

```go
package main

import (
	"fmt"
	"sync"
)

func main() {
	jobs := make(chan int)
	result := make([]int, 6)
	var wg sync.WaitGroup
	for i := 0; i < 3; i++ {
		wg.Add(1)
		go func() {
			defer wg.Done()
			for j := range jobs {
				result[j] = (j + 1) * (j + 1)
			}
		}()
	}
	for j := range result {
		jobs <- j
	}
	close(jobs)
	wg.Wait()
	fmt.Println(result)
}
```

```text
[1 4 9 16 25 36]
```

只有三个 goroutine 负责计算，一个干完再领下一个。任务的完成顺序没有保证，结果却是排好队的。因为每个下标只发出去一次，大家各填各的格子，主函数等全部结束以后才读。

## 能不能直接 append

三个 goroutine 同时往同一个切片 append，就有可能同时修改切片头和底层数组。要么加锁，要么让一个专门收结果的人负责 append。

还有个容易混淆的概念，同时开三个窗口，限制的是并发数。每秒能接多少个客人还要看每个人办事有多快。
