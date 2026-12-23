---
title: "给 HTTP 接口加了一行访问日志，流式输出怎么不动了？"
description: "用 httptest 做一个最小复现。把 ResponseWriter 包进结构体以后，Flush 的能力为什么看不见了？"
date: 2026-12-23
series: "前后端工程"
part: 24
image: "/images/lab/go-middleware.svg"
imageAlt: "一个响应经过三层包装。原始对象 Write Flush。日志包装 Write 直接断言失败。控制器 通过 Unwrap 找到 Flush"
author: "乌日其浪"
categories: ["后端工程"]
tags: ["工程实践", "Go", "HTTP"]
---

我想统计一下每个接口返回了多少字节。做法很朴素，写一个结构体，里面嵌一个 http.ResponseWriter，重写 Write，每次把返回的 n 累加。

普通接口很正常。聊天接口说自己不支持流式输出了。加日志以前还支持的。

## 把网络先拿掉

```go
package main

import (
	"fmt"
	"net/http"
	"net/http/httptest"
)

type meter struct {
	http.ResponseWriter
	n int
}

func (m *meter) Write(p []byte) (int, error) {
	n, err := m.ResponseWriter.Write(p)
	m.n += n
	return n, err
}
func (m *meter) Unwrap() http.ResponseWriter { return m.ResponseWriter }
func main() {
	raw := httptest.NewRecorder()
	m := &meter{ResponseWriter: raw}
	_, a := any(raw).(http.Flusher)
	_, b := any(m).(http.Flusher)
	fmt.Println(a, b)
	_, _ = fmt.Fprint(m, "hello")
	err := http.NewResponseController(m).Flush()
	fmt.Println(err, raw.Flushed, m.n)
}
```

```text
true false
<nil> true 5
```

底下的记录器确实能 Flush。包一层以后，直接断言失败。嵌进去的字段类型是 ResponseWriter，提升上来的方法受这份接口限制。运行时放进去的具体对象还会多少别的本事，外面的结构体不会自动跟着学。

## 多出来的 Unwrap 是给谁看的

[ResponseController](https://pkg.go.dev/net/http#ResponseController) 在寻找相应能力时，能沿着这样的 Unwrap 继续往下找。所以上面最后一行有一个 true。把 Unwrap 那行拿掉再跑，看看控制器还找不找得到原来的记录器。

有个兼容问题别漏了。业务代码要是仍然直接断言 http.Flusher，刚才那个 false 一点也没变。能改调用点就一起改。不能改，要考虑包装器如何准确保留底层确实支持的可选接口。给所有包装器都硬添一个空 Flush，断言终于过了，消息还是出不去。

## 测到这里，离屏幕还有多远

记录器里的 Flushed 只能说明这次调用到达了记录器。线上压缩层有没有攒数据，代理有没有缓冲，前端有没有等到整段响应才读，一件都没测。

我会再留一个端到端用例。服务端先发第一个片段，等客户端确认已经读到，才允许它发送第二个。中间加一个超时。这样谁把第一段扣到最后才放，测试就会卡在那个位置，没法靠最终五个字节全都到齐来蒙混过关。
