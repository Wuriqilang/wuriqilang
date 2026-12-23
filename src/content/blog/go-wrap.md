---
title: "错误信息加了个 %w，我顺手把数据库也写进了接口"
description: "两行完全相同的日志，errors.Is 给出相反结果。追踪一次缓存未命中，看底层错误怎样变成调用方依赖的行为。"
date: 2026-12-23
series: "前后端工程"
part: 15
image: "/images/lab/go-wrap.svg"
imageAlt: "日志看不出的区别。使用 %v 查配置失败 只能看到文字。使用 %w 查配置失败 能匹配底层错误。业务边界 配置不存在 保留业务语义"
author: "乌日其浪"
categories: ["后端工程"]
tags: ["工程实践", "Go", "错误处理"]
---

有一段代码评审意见我以前会直接点同意，“这里的 %v 换成 %w，方便上游判断”。

后来我开始想，上游究竟应该判断什么？

## 看起来一模一样

假设一个服务允许给不同设备设不同的采样间隔。查不到单独配置，就继承全局设置。先拿一个小例子代替真正的存储。

```go
package main

import (
	"errors"
	"fmt"
)

var miss = errors.New("row missing")
var absent = errors.New("设备没有单独配置")

func main() {
	a := fmt.Errorf("load 17: %v", miss)
	b := fmt.Errorf("load 17: %w", miss)
	c := fmt.Errorf("load 17: %w", absent)
	for _, err := range []error{a, b, c} {
		fmt.Println(err, errors.Is(err, miss), errors.Is(err, absent))
	}
}
```

```text
load 17: row missing false false
load 17: row missing true false
load 17: 设备没有单独配置 false true
```

前两行人读起来没差，程序已经能用 errors.Is 区分了。只要第二种错误从公开方法一路返回，别的包就可以据此选择回退到全局配置。[Go 关于错误包装的说明](https://go.dev/blog/go1.13-errors)专门谈到了这层接口承诺。

## 下个月加了一层缓存

现在查询先去缓存，没命中再去数据库。缓存也有自己的 miss。如果调用方一直认数据库的那种错误，有两种危险。

一种是改成文件存储以后，设备明明没配置，上游却再也识别不出来。另一种更隐蔽，缓存里查不到，数据库又临时连不上。为了把两处原因都留下来，我们把两个错误合并返回。上游只要匹配到其中一个 miss 就决定用默认值。问题是，它根本还不知道设备有没有自己的配置。

我会把“已经确认没有单独配置”定义成业务错误。只有负责把几层存储都查完的那段代码有权返回它。底层连接失败的具体信息留给排查用，别让设备因为数据库休息了一会儿，突然换了一套采样频率。

## 我会留两条互相顶着的测试

把存储替换成内存实现，确实没有配置，外面依然能认出来。缓存空、后端失败，外面必须认不出 absent。第二条专门防止有人出于好心，把能拿到的所有错误统统包回去。

一行日志里多留点信息一般是好事。一个函数允许别人据此做什么决定，值得单独想一次。
