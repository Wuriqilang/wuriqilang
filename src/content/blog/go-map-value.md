---
title: "为什么不能直接写 users[id].Age++"
description: "切片里改一个人的年龄，写 users[0].Age++，没毛病。把切片换成 map，编译器突然不答应了。都是中括号，待遇怎么差这么多。"
date: 2026-12-23
series: Go 实验室
part: 5
image: "/images/lab/go-map-value.svg"
imageAlt: "读出结构体 u := m[1]，修改副本 u.Age++，放回去 m[1] = u"
author: "乌日其浪"
categories: [语言学习]
tags: ["Go", "Map"]
---

切片里改一个人的年龄，写 users[0].Age++，没毛病。把切片换成 map，编译器突然不答应了。都是中括号，待遇怎么差这么多。

## 取出来再放回去

把不能通过编译的那一行注释掉，大家可以自己放开看一下报错。

```go
package main

import (
	"fmt"
)

type User struct{ Age int }

func main() {
	users := map[int]User{1: {Age: 18}}
	// users[1].Age++
	u := users[1]
	u.Age++
	fmt.Println(users[1].Age)
	users[1] = u
	fmt.Println(users[1].Age)
}
```

```text
18
19
```

Go 允许给 map 的某一项整体赋值，但 map 的索引表达式不可寻址。想直接把其中一个字段当作可以修改的变量，这条路走不通。换成切片，切片元素是可以取地址的。

## 那 map 里放指针呢

`map[int]*User` 当然可以，拿到指针就能改它指向的对象。不过以前没查到人，拿到的是 User 的零值，现在是 nil，直接访问 Age 就得出事。

还有个容易漏掉的问题，第一种写法查一个不存在的 id，取出来加完年龄再放回去，相当于凭空多了个一岁的用户。记得看看[第二个返回值](/blog/go-map-zero)。
