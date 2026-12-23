---
title: "sync.Once 第一次失败了，还会不会再来一次"
description: "一个配置文件只需要加载一次，用 sync.Once，听上去简直是量身定做。现在配置中心第一次没连上，第二次恢复了，程序能自己好吗？"
date: 2026-12-23
series: Go 实验室
part: 20
image: "/images/lab/go-once.svg"
imageAlt: "第一次 Do 加载失败，第二次 Do 跳过，调用次数 1"
author: "乌日其浪"
categories: [语言学习]
tags: ["Go", "并发"]
---

一个配置文件只需要加载一次，用 sync.Once，听上去简直是量身定做。现在配置中心第一次没连上，第二次恢复了，程序能自己好吗？

## 先把网络去掉

模拟一个第一次失败、第二次成功的初始化函数，连续调用三次。

```go
package main

import (
	"errors"
	"fmt"
	"sync"
)

func main() {
	var once sync.Once
	var err error
	count := 0
	load := func() {
		count++
		if count == 1 {
			err = errors.New("加载失败")
			return
		}
		err = nil
	}
	for i := 0; i < 3; i++ {
		once.Do(load)
		fmt.Println(count, err)
	}
}
```

```text
1 加载失败
1 加载失败
1 加载失败
```

sync.Once 只知道传进去的函数已经执行过了。至于你在里面给 err 赋了个什么值，它压根就没问过。第一次函数正常返回，后面两次都没有机会执行。

## 如果我想要的是成功一次呢

给初始化过程加一把互斥锁，拿到锁以后先看是否已经有可用的配置。有就直接返回，没有才加载，加载成功再记录。下一次进来，失败的那次就不会挡路了。

这么写有个代价，网络慢的时候，后面拿锁的人都得等。至于失败以后立刻再试还是隔一会儿再试，又值得单独考虑一下。
