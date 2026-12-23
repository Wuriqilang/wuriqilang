---
title: "订单号还没到浏览器，Go 网关已经替它改了一位"
description: "用三种方式读同一段 JSON。通用日志脱敏、协议转发和按字段计算，为什么不该共用一份 map。"
date: 2026-12-23
series: "前后端工程"
part: 17
image: "/images/lab/go-number.svg"
imageAlt: "同一串数字，经过三条路径。进入网关 9007199254740993。通用 map 9007199254740992。保留数字文本 9007199254740993。原始消息 9007199254740993"
author: "乌日其浪"
categories: ["后端工程"]
tags: ["工程实践", "Go", "JSON"]
---

[前端那篇](/blog/web-json)说过，订单号到了 JavaScript 里有可能丢最后一位。于是我们打开浏览器的网络面板，看原始响应。坏消息，里面就已经错了。

去问负责订单的同学，他拿出一份服务日志。尾数明明是 3。

中间还有谁碰过它？

## 写一个什么也不干的网关

```go
package main

import (
	"bytes"
	"encoding/json"
	"fmt"
)

func main() {
	raw := []byte(`{"id":9007199254740993,"name":"a"}`)
	var a, b map[string]any
	var c map[string]json.RawMessage
	if err := json.Unmarshal(raw, &a); err != nil {
		panic(err)
	}
	d := json.NewDecoder(bytes.NewReader(raw))
	d.UseNumber()
	if err := d.Decode(&b); err != nil {
		panic(err)
	}
	if err := json.Unmarshal(raw, &c); err != nil {
		panic(err)
	}
	for _, v := range []any{a, b, c} {
		out, err := json.Marshal(v)
		if err != nil {
			panic(err)
		}
		fmt.Println(string(out))
	}
}
```

```text
{"id":9007199254740992,"name":"a"}
{"id":9007199254740993,"name":"a"}
{"id":9007199254740993,"name":"a"}
```

第一行已经改成了 2。程序连 id 字段叫什么都不知道，更没给它做过加减法。问题出在目标类型上。[encoding/json](https://pkg.go.dev/encoding/json) 把数字放进空接口，默认选用 float64。到序列化那一步，只能忠实地把手头这个近似值再写出来。

## 很少有网关真的什么也不干

加一个追踪字段，过滤内部备注，或者为了记一份日志先解析再复用。同一个小动作放在所有接口前面，影响范围就比一段订单业务大多了。

只关心顶层字段，可以把值保留成 RawMessage。需要按数字类型继续判断，UseNumber 让你把决定往后推。后面一旦又随手调了 Float64，刚才省下来的精度就全交回去了。明确知道它是范围内的整数，用有类型的结构体接，超出范围让解码报错，往往最省事。

这三种办法解决了网关改值的问题。输出的 JSON 里编号仍然是个裸数字，浏览器还有机会再错一次。要跨语言保住一个纯标识符，我倾向于把协议改成字符串，连样例也换成一串足够长的编号。

还有一个边界，保住字段值跟保住原文的每个字节不一样。业务如果约定透明转发，解析一份副本做观察就好，真正发出去的那份原文别动。
