---
title: "第一次拉配置失败，sync.Once 会给第二次机会吗？"
description: "同一份初始化函数，分别让它返回错误和发生 panic。再试一次最容易写错的局部 err，看看下一位调用者听到了什么。"
date: 2026-12-23
series: "前后端工程"
part: 23
image: "/images/lab/go-once.svg"
imageAlt: "一次失败沿着两次调用传递。第一次 实际请求 1 次 返回超时。第二次 实际请求 0 次 局部 err 为空。共享结果 不再请求 仍然报告第一次错误"
author: "乌日其浪"
categories: ["后端工程"]
tags: ["工程实践", "Go"]
---

懒加载一份配置，第一次有人来用的时候才去取。并发请求怕取多次，顺手加个 sync.Once。接口写起来很舒服，直到第一次拉配置刚好碰上网络超时。

第一位用户说系统报错了，第二位用户说没报错，可配置怎么全是空的？

```go
package main

import (
	"errors"
	"fmt"
	"sync"
)

func main() {
	var once sync.Once
	var value string
	get := func() (string, error) {
		var err error
		once.Do(func() { err = errors.New("timeout") })
		return value, err
	}
	for i := 0; i < 2; i++ {
		v, err := get()
		fmt.Printf("%q %v\n", v, err)
	}
	var other sync.Once
	func() {
		defer func() { fmt.Println(recover()) }()
		other.Do(func() { panic("broken") })
	}()
	other.Do(func() { fmt.Println("retry") })
	fmt.Println("end")
}
```

```text
"" timeout
"" <nil>
broken
end
```

## 谁的生命周期比较长

value 和 once 住在外面，err 每次进入 get 都重新领一份。第一次调用的闭包把超时写进自己的 err。第二次进入，初始化函数没再执行，新领到的那份 err 就一直是零值。

把 err 也放在外面，至少两位用户听到了同一个坏消息。想让失败以后自动再来一次呢？看看后面那段，连 panic 以后再调用 Do 都不会打印 retry。[sync.Once](https://pkg.go.dev/sync#Once) 管的是那一次执行机会。它根本不知道一份合法的业务配置长什么样。

## 三种配置，我会写三种取法

跟程序一起打包的静态字典，解析失败基本只能修程序。初始化一次，把结果和错误一起保存，很合适。

启动必需的远端配置，拿不到就不应该开始接请求。我宁愿把加载放在启动流程里，限制等待时间，失败原因清楚地写出来。

允许短时间用旧版本的开关，就得有当前可用值、刷新时间和正在刷新这几个状态。刷新失败保留旧值，下一次什么时候试，过多久必须停止使用旧值，分别约定。也不能让每个等着的请求醒来都马上重试一遍。

看上去同样叫“只加载一次”，有时说的是进程一生一次，有时只是希望同一时刻别让十个人一起去取。一个 Once 要同时猜中这两层意思，实在有点为难它了。
