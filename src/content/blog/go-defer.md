---
title: "defer 到底是什么时候算的"
description: "第一次看 defer，觉得这玩意儿简直是给我这种记性不好的人量身定做的。看到下面这两行的时候，我又有点不确定了。"
date: 2026-12-23
series: Go 实验室
part: 7
image: "/images/lab/go-defer.svg"
imageAlt: "注册时 i = 1，返回前 i = 2，执行顺序 闭包先执行"
author: "乌日其浪"
categories: [语言学习]
tags: ["Go", "函数"]
---

第一次看 defer，觉得这玩意儿简直是给我这种记性不好的人量身定做的。看到下面这两行的时候，我又有点不确定了。

## 猜一下会打印几个 2

一行直接调用 Println，另一行多套了一个匿名函数。它俩执行的时候，i 都已经变成了 2。

```go
package main

import (
	"fmt"
)

func main() {
	i := 1
	defer fmt.Println("参数", i)
	defer func() { fmt.Println("闭包", i) }()
	i = 2
	fmt.Println("正文", i)
}
```

```text
正文 2
闭包 2
参数 1
```

执行到第一条 defer 时，函数和参数就已经求值了。可以把它理解成拿着一张写好了 1 的小纸条，等函数退出时照着念。

第二条登记的是一个没有参数的函数。真正去读 i 的那一行在函数体里，所以读到 2。还有一个细节，后登记的先执行，闭包抢到了前面。

## 如何让匿名函数也打印 1

给匿名函数加一个参数，改成 `defer func(n int){fmt.Println(n)}(i)`。这次 i 又回到了参数的位置。

注意参数如果换成指针，提前存下来的是那个指针。等真正执行的时候，指针指向的数据可能早就变了。
