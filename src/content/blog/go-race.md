---
title: "给计数器加一把锁，究竟锁在哪儿"
description: "两个 goroutine 各给计数器加一次，最后结果有可能是 1。即使给读和写分别加了锁，也有可能是 1。第二句听起来就有点不讲道理了。"
date: 2026-12-23
series: Go 实验室
part: 33
image: "/images/lab/go-race.svg"
imageAlt: "读取 n = 0，计算 n + 1，写回 n = 1"
author: "乌日其浪"
categories: [语言学习]
tags: ["Go", "并发"]
---

两个 goroutine 各给计数器加一次，最后结果有可能是 1。即使给读和写分别加了锁，也有可能是 1。第二句听起来就有点不讲道理了。

## 手动安排一下顺序

不用反复运行碰运气，把两个人读写的先后顺序摊开。一人读一次，各自在自己的小本子上加 1，再依次写回去。

```go
package main

import (
	"fmt"
	"sync"
)

type Counter struct {
	mu sync.Mutex
	n  int
}

func (c *Counter) Get() int  { c.mu.Lock(); defer c.mu.Unlock(); return c.n }
func (c *Counter) Set(n int) { c.mu.Lock(); defer c.mu.Unlock(); c.n = n }
func (c *Counter) Add()      { c.mu.Lock(); defer c.mu.Unlock(); c.n++ }
func main() {
	var c Counter
	a := c.Get()
	b := c.Get()
	c.Set(a + 1)
	c.Set(b + 1)
	fmt.Println(c.Get())
	var d Counter
	d.Add()
	d.Add()
	fmt.Println(d.Get())
}
```

```text
1
2
```

第一次读到 0，第二次读到的还是 0。两个 Set 都非常守规矩的写了个 1。每次访问都有锁，依旧丢掉了一次更新。

## 到底想让谁不能被打断

这里要一起保护的是读、加一、写回这三步。把整个过程放到 Add 里面，一次拿锁一次释放，调用方就不用自己拼装了。

所以哪怕数据竞争检查没报错，也值得想一下业务操作有没有被拆开。换成先查库存再扣库存，这道题就眼熟多了。
