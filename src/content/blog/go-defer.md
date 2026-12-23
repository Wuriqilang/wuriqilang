---
title: "文件都写完了，最后一个错误去哪儿了？"
description: "给导出程序接一个会在关闭时失败的假文件。看看 defer、命名返回值和 errors.Join 怎样决定用户最后收到什么。"
date: 2026-12-23
series: "前后端工程"
part: 16
image: "/images/lab/go-defer.svg"
imageAlt: "一次导出的三种失败。写入失败 Write 报错 关闭成功。收尾失败 Write 成功 Close 报错。两边失败 保留写错误 也保留关闭错误"
author: "乌日其浪"
categories: ["后端工程"]
tags: ["工程实践", "Go", "错误处理", "函数"]
---

写文件的例子，十有八九第一句打开，第二句 defer f.Close()。如果写的是个小工具，我也这么写。

可要是这个文件是用户点了“导出本月数据”以后拿到的唯一一份结果，我有点不放心。最后那次 Close 要是失败了，谁会告诉他？

## 不用等磁盘真的出问题

让一个假文件自己决定在哪一步失败。对照两个导出函数。一个只管执行关闭，另一个把关闭结果也带回去。

```go
package main

import (
	"errors"
	"fmt"
)

var writeErr = errors.New("write")
var closeErr = errors.New("close")

type file struct{ w, c error }

func (f file) Close() error { return f.c }
func naive(f file) error {
	defer f.Close()
	return f.w
}
func export(f file) (err error) {
	defer func() { err = errors.Join(err, f.Close()) }()
	return f.w
}
func main() {
	for _, f := range []file{{nil, closeErr}, {writeErr, closeErr}, {}} {
		err := export(f)
		fmt.Println(naive(f), errors.Is(err, writeErr), errors.Is(err, closeErr))
	}
}
```

```text
<nil> false true
write true true
<nil> false false
```

第一行最吓人。左边正常返回，右边清楚知道收尾失败了。第二行假如直接写 err = f.Close()，最初那个 write 又会丢。把两个错误都保留下来，至少排查时能沿着两处去找。

## return 到底结束了什么

[defer 的执行时机](https://go.dev/blog/defer-panic-and-recover)在这里刚好派上用场。return 后面的表达式先交给结果变量，然后才执行推迟的函数。闭包可以继续改这个有名字的结果。如果只是把一个局部 err 改掉，真正返回出去的又是另一份值，代码看起来很负责，调用方依然拿不到。

实际导出多半还包了一层缓冲写入器。要先把缓冲内容刷到下层，检查刷新结果，再关闭文件。下面那个文件已经关好了，上面的缓冲里还躺着最后半页报表，一样没法交付。

我倾向于先写临时文件，等该检查的操作都成功了，才把它交给下载接口。这个例子没讨论断电持久性，那是另一份存储约定。眼下最起码的要求是，程序自己已经知道没写成功的时候，别先给用户弹一个绿色的对勾。
