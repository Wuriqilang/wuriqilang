---
title: "洋葱模型，拿 Go 剥一遍"
description: "中间件的文章里经常能看到一颗洋葱。每次看图都懂，真到项目里要把日志放在鉴权前面还是后面，又得想一会儿。"
date: 2026-12-23
series: Go 实验室
part: 28
image: "/images/lab/go-middleware.svg"
imageAlt: "外层进入 A，内层进入 B，业务处理 handler"
author: "乌日其浪"
categories: [语言学习]
tags: ["Go", "HTTP"]
---

中间件的文章里经常能看到一颗洋葱。每次看图都懂，真到项目里要把日志放在鉴权前面还是后面，又得想一会儿。

## 做两个会说话的中间件

两个中间件做的事完全一样，进入的时候喊一声，离开的时候再喊一声。

```go
package main

import (
	"fmt"
	"net/http"
	"net/http/httptest"
)

func wrap(name string, next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		fmt.Println(name, "进")
		defer fmt.Println(name, "出")
		next.ServeHTTP(w, r)
	})
}
func main() {
	h := http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) { fmt.Println("业务") })
	wrap("A", wrap("B", h)).ServeHTTP(httptest.NewRecorder(), httptest.NewRequest("GET", "/", nil))
}
```

```text
A 进
B 进
业务
B 出
A 出
```

外面包着 A，A 里面包着 B。请求先路过 A 再路过 B，返回时则是 B 先结束，最后才轮到 A。用函数调用栈就能讲清楚，洋葱可以留着晚上炒肉。

## 再把 B 换成鉴权

如果 B 判断用户没有权限，写完状态码直接 return，里面的业务函数就不会执行。希望连这些被拒绝的请求也记录一笔，日志就得包在 B 外面。

反过来，如果日志依赖鉴权拿到的用户信息，还得想清楚这份信息什么时候、通过什么方式传给记录日志的人。
