---
title: "我写了个 5 秒超时，怎么一眨眼就过了"
description: "接口超时时间配了 5，怎么看都很宽裕。仔细一瞧，五纳秒，别说查数据库了，打个喷嚏都来不及。"
date: 2026-12-23
series: Go 实验室
part: 23
image: "/images/lab/go-duration.svg"
imageAlt: "裸数字 5 5ns，乘毫秒 5ms，乘秒 5s"
author: "乌日其浪"
categories: [语言学习]
tags: ["Go", "时间"]
---

接口超时时间配了 5，怎么看都很宽裕。仔细一瞧，五纳秒，别说查数据库了，打个喷嚏都来不及。

## 数字旁边少了点东西

不用真的 sleep 五秒，直接打印 Duration，就知道程序准备给我们多长时间。

```go
package main

import (
	"fmt"
	"time"
)

func main() {
	n := 5
	d := time.Duration(n)
	fmt.Println(d, d*time.Millisecond, d*time.Second)
	v, err := time.ParseDuration("1m30s")
	if err != nil {
		panic(err)
	}
	fmt.Println(v.Seconds())
	_, err = time.ParseDuration("5")
	fmt.Println(err)
}
```

```text
5ns 5ms 5s
90
time: missing unit in duration "5"
```

time.Duration 的底层是 int64，用纳秒计数。类型转换只把 n 变成这种类型，顺便帮忙乘十亿这种事还得自己来。

## 配置文件里写什么

如果已经约定配置项叫 timeoutSeconds，读取后乘 time.Second，剩下的函数统一收 time.Duration。最怕变量名叫 timeout，A 同学以为单位是秒，B 同学又乘了一遍毫秒。

我更喜欢配置里直接写 5s 或者 500ms，解析失败就在启动的时候告诉我。最后再判断一下是不是允许 0 和负数，能解析跟符合业务要求毕竟是两回事。
