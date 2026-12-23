---
title: "给 error 多加了几个字，怎么就认不出来了"
description: "库存服务返回一个缺货，到了订单服务总得补充一下，是哪个订单缺货吧。补完以后，原来处理缺货的分支再也没进去过。"
date: 2026-12-23
series: Go 实验室
part: 11
image: "/images/lab/go-wrap.svg"
imageAlt: "底层错误 缺货，用 %v 只有文字，用 %w 保留原因"
author: "乌日其浪"
categories: [语言学习]
tags: ["Go", "错误处理"]
---

库存服务返回一个缺货，到了订单服务总得补充一下，是哪个订单缺货吧。补完以后，原来处理缺货的分支再也没进去过。

## 看起来一模一样的错误

打印错误信息这件事，眼睛有时候还真靠不住。

```go
package main

import (
	"errors"
	"fmt"
)

func main() {
	stock := errors.New("缺货")
	a := fmt.Errorf("订单7 %v", stock)
	b := fmt.Errorf("订单7 %w", stock)
	fmt.Println(a, b)
	fmt.Println(errors.Is(a, stock), errors.Is(b, stock))
	fmt.Println(errors.Is(b, errors.New("缺货")))
}
```

```text
订单7 缺货 订单7 缺货
false true
false
```

%v 把文字印了上去，%w 还留了一条能找回原始错误的路。errors.Is 顺着这条路往里找，所以第二个判断成功了。

最后又 new 了一次缺货，文字一模一样，结果却是 false。对于这里的 errors.New，每调用一次都会产生一个不同的错误。要让调用方判断，就得共用同一个错误值。

## 什么都往外包？

也得看情况。今天用 A 数据库，明天换 B，如果上层已经开始判断 A 的具体错误，换起来就麻烦了。可以在数据访问层把它转成业务上约定的缺货，再往外传。

推荐读一下 [Working with Errors in Go](https://go.dev/blog/go1.13-errors)，里面关于什么时候包装错误的讨论很有意思。
