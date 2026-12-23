---
title: "日志里明明写着 nil，为什么请求还是进了错误分支？"
description: "一个指针穿过 error 接口，普通打印和类型打印给了我两份证词。沿着中间件走一遍，看修复该落在哪一层。"
date: 2026-12-23
series: "前后端工程"
part: 14
image: "/images/lab/go-nil-error.svg"
imageAlt: "同一根空指针，装进两个返回值。具体指针 类型 *Issue 值 nil。接口返回 动态类型 *Issue 动态值 nil。直接返回 nil 无动态类型 接口为空"
author: "乌日其浪"
categories: ["后端工程"]
tags: ["工程实践", "Go", "错误处理", "接口"]
---

这大概是 Go 初学者最容易怀疑编译器的一刻。

日志里明明打印的是 nil，if err != nil 还进去了。把同一句日志挪到函数里面，判断又是对的。中间什么也没干，只 return 了一下。

```go
package main

import (
	"fmt"
)

type Issue struct{ Msg string }

func (e *Issue) Error() string {
	if e == nil {
		return "<nil>"
	}
	return e.Msg
}
func check() error {
	var problem *Issue
	fmt.Println("inside", problem == nil)
	return problem
}
func main() {
	err := check()
	fmt.Printf("outside %v %T %v\n", err, err, err == nil)
	var empty error
	fmt.Printf("empty %v %T %v\n", empty, empty, empty == nil)
}
```

```text
inside true
outside <nil> *main.Issue false
empty <nil> <nil> true
```

## 日志有没有撒谎

为了把现场固定住，上面特意让 Error 在接到空指针时返回那几个字符。打印出来的文本只是这个方法选择如何描述自己。%T 才把两行之间的差别说出来。

problem 是一个确定类型的空指针。把它交给 error 接口，接口仍然知道它的动态类型是 *Issue。下面那个从来没装过东西的 empty，连动态类型也没有。可以对照 [Go 规范里接口值的说明](https://go.dev/ref/spec#Variables)看。

## 真正出问题的地方可能离这里很远

假设校验中间件只负责把 err 往上递。统一错误处理发现非空，记一次失败指标，返回 400。日志采集又把它转成字符串，聚合面板上出现一整排“空错误”。有人觉得既然是空的就别报，准备在统一入口里加反射。

我更愿意让 check 在没有问题的时候直接 return nil。拿到的如果已经是底层库给的 *Issue，就在把它转成 error 的地方先判断。离开这个地方，后面的代码根本不知道这种类型的空指针按业务应该表示什么。

还有个挺有意思的测试写法。给一个完全正确的表单，调用最外层那个返回 error 的公开函数，断言结果等于 nil。只测里面负责找错误的函数，或者只对着最终那段描述文本写快照，恰好绕开了类型发生变化的一步。
