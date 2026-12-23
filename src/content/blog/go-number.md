---
title: "同一个订单号，经过 Go 网关以后少了 1"
description: "追踪 9007199254740993 走过的三条路径，看看哪一次类型转换先丢了信息，以及为什么给前端加 BigInt 已经太晚。"
date: 2026-12-23
series: "塔主精选"
part: 9
image: "/images/lab/go-number.svg"
imageAlt: "同一串数字，经过三条路径。进入网关 9007199254740993。通用 map 9007199254740992。保留数字文本 9007199254740993。原始消息 9007199254740993"
author: "乌日其浪"
categories: ["后端工程"]
tags: ["工程实践", "Go", "JSON"]
---

假设客服发过来一张截图。订单详情页末尾是 92，仓库贴纸末尾是 93。更糟的是，末尾 92 的那张订单也存在。

听上去像前端面试题。JavaScript 的 Number 不能精确表示所有大整数，把订单号改成字符串就行。

我想先请浏览器休息一下。下面这段程序只要有 Go 就能跑。

```go
package main

import (
    "bytes"
    "encoding/json"
    "fmt"
)

func main() {
    input := []byte(`{"id":9007199254740993}`)
    for _, mode := range []string{"any", "number", "raw"} {
        d := json.NewDecoder(bytes.NewReader(input))
        var dst any = &map[string]any{}
        if mode == "number" { d.UseNumber() }
        if mode == "raw" { dst = &map[string]json.RawMessage{} }
        if err := d.Decode(dst); err != nil { panic(err) }
        b, err := json.Marshal(dst)
        if err != nil { panic(err) }
        fmt.Printf("%s %s\n", mode, b)
    }
}
```

第一行末尾是 92，后面两行是 93。常见的网关插件为了往消息里加一个追踪字段，会把整段 JSON 拆成通用 map，改一处，再拼回去。哪怕一行代码都没读过 id，它也可能被改掉。

## 信息第一次丢在哪里

[encoding/json](https://pkg.go.dev/encoding/json#Unmarshal) 解码到空接口时，默认把 JSON 数字放进 float64。上面的整数刚好是 2 的 53 次方加一。在这个区间里，相邻的两个可表示整数是 9007199254740992 和 9007199254740994。中间那个落在正中央，按就近取偶的规则舍入到了前者。

这一刻以后，92 和 93 进来，都可能得到同一份内存值。再转 int64、转字符串、发给支持大整数的客户端，谁也猜不出原来是哪一个。

## 三个不同的接口约定

**知道字段类型。** 如果这是订单服务自己的接口，订单号不参与算术，我更愿意把它定义成字符串。从产出方就加引号，前导零也能留下。已经有客户端按数字接收，就需要约定迁移时间，不能只改服务端结构体。

**还不知道这个数的用途。** 解到通用结构里用 [UseNumber](https://pkg.go.dev/encoding/json#Decoder.UseNumber)，先保留数字文本。确实要加减的时候再解析，检查范围。转回 JSON 仍是数字，浏览器如果照常 JSON.parse，问题会在下一站重演。

**只负责转交。** 原样转发时可以直接保留请求体。需要读外层、内层不想过早解释时，RawMessage 可以延迟解码。但重新编码整个对象可能改变空白和字段顺序，别拿它承诺字节完全相同。

## 回归测试里多放一个邻居

只测一张大单，断言“查到了订单”，有可能一路绿灯。让末尾 92 和 93 两张单一起经过网关，给它们不同的收件人，再把返回结果按订单号建索引。最后检查索引里有两项，每个人还拿着自己的单。

我更喜欢这个断言。以后谁把错误从 Go 挪到了浏览器，这个测试照样能抓到。
