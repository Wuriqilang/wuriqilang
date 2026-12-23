---
title: "for range 里明明改了值，出了循环又变回去了"
description: "批量给用户加一分，循环里打日志，分都加上了。再把用户列表打印出来，积分纹丝不动。这个 bug 对公司而言还是挺省钱的。"
date: 2026-12-23
series: Go 实验室
part: 3
image: "/images/lab/go-range.svg"
imageAlt: "遍历结构体 User，修改变量 u 副本加 1，按下标修改 原值加 1"
author: "乌日其浪"
categories: [语言学习]
tags: ["Go", "切片"]
---

批量给用户加一分，循环里打日志，分都加上了。再把用户列表打印出来，积分纹丝不动。这个 bug 对公司而言还是挺省钱的。

## 打印两个分数

先别扯指针，只有一个用户，一个字段。就看看第二个循环变量究竟是什么。

```go
package main

import (
	"fmt"
)

type User struct{ Score int }

func main() {
	users := []User{{10}}
	for i, u := range users {
		u.Score++
		fmt.Println(u.Score, users[i].Score)
	}
	for i := range users {
		users[i].Score++
	}
	fmt.Println(users)
}
```

```text
11 10
[{11}]
```

range 把这一项的值赋给了 u。这里的值是个结构体，拷贝以后，各自的 Score 也就各管各的了。第二个循环直接找到切片里的那一项，效果立竿见影。

## 改成指针会怎么样

把类型改为 `[]*User`，第一种写法也能改到分数。此时复制过去的是指针，顺着两份指针找到的是同一个 User。但在循环里把 u 重新指向一个新用户，又不会替换掉原来那一项。

绕晕的时候就把 range 在脑子里换成一句 `u := users[i]`，再接着往下读。
