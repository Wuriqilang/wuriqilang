---
title: "Go 里的 nil 怎么还不等于 nil"
description: "写了一个返回 error 的函数，里面明明返回了一个空指针，外面 if err != nil 居然进去了。这个时候我特别想找一张纸，跟 Go 好好掰扯一下什么叫空。"
date: 2026-12-23
series: Go 实验室
part: 6
image: "/images/lab/go-nil-error.svg"
imageAlt: "动态类型 *Problem，动态值 nil，error 接口 非 nil"
author: "乌日其浪"
categories: [语言学习]
tags: ["Go", "接口"]
---

写了一个返回 error 的函数，里面明明返回了一个空指针，外面 if err != nil 居然进去了。这个时候我特别想找一张纸，跟 Go 好好掰扯一下什么叫空。

## 先看类型

故意把 Error 方法写成不访问任何字段的样子，免得空指针抢了今天的戏份。

```go
package main

import (
	"fmt"
)

type Problem struct{}

func (*Problem) Error() string { return "出错了" }
func check() error {
	var p *Problem
	fmt.Println(p == nil)
	return p
}
func main() {
	err := check()
	fmt.Printf("%T %v %v\n", err, err == nil, err)
}
```

```text
true
*main.Problem false 出错了
```

p 是一个类型为 *Problem 的空指针。把它装进 error 接口，动态值虽然是 nil，动态类型还在。判断接口是不是 nil，要看这两个位置是不是都空着。

## 怎么改

如果检查通过，直接 `return nil`。有问题再构造具体错误返回。不要先声明一个具体类型的错误指针，打算成功失败都从同一个出口返回，结果顺手给 nil 穿了件衣服。

有兴趣可以再把返回类型改成 *Problem。此时调用方直接比较指针，结果又变回了 true。变化就发生在装进接口的那一步。
