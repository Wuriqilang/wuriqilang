---
title: "允许把名字清空以后，Go 里的 *string 够用吗？"
description: "一个部分更新接口，要同时表达保持、删除、写空串。拿四份 JSON 比较指针和自定义字段，再找出复用对象带来的第五种状态。"
date: 2026-12-23
series: "前后端工程"
part: 18
image: "/images/lab/go-patch-json.svg"
imageAlt: "名字有几种改法。不出现 保持 指针 nil。值为 null 移除 指针也是 nil。空字符串 更新 指向空串。新名字 更新 指向新值"
author: "乌日其浪"
categories: ["后端工程"]
tags: ["工程实践", "Go", "JSON"]
---

给设备改个别名，最初很简单。请求里没带 name，别碰这个字段。带了 name，哪怕传个空串，也照着改。

Go 同学用了一个 *string，大家都挺满意。

后来产品加了一个小功能，恢复使用出厂名称。约定传 null 表示取消别名。之前的空串还得留着，它表示大屏上干脆不显示名称。这个时候要不要再加一颗星号？

## 缺少的是字段出现过的证据

```go
package main

import (
	"encoding/json"
	"fmt"
)

type Name struct {
	Present bool
	Value   *string
}

func (n *Name) UnmarshalJSON(raw []byte) error {
	n.Present = true
	return json.Unmarshal(raw, &n.Value)
}
func main() {
	for _, s := range []string{`{}`, `{"name":null}`, `{"name":""}`, `{"name":"一号泵"}`} {
		var p struct{ Name *string }
		var q struct{ Name Name }
		if err := json.Unmarshal([]byte(s), &p); err != nil {
			panic(err)
		}
		if err := json.Unmarshal([]byte(s), &q); err != nil {
			panic(err)
		}
		v := "<nil>"
		if q.Name.Value != nil {
			v = fmt.Sprintf("%q", *q.Name.Value)
		}
		fmt.Println(p.Name == nil, q.Name.Present, v)
	}
}
```

```text
true false <nil>
true true <nil>
false true ""
false true "一号泵"
```

普通指针在前两行全是空的。新写的字段用一个非指针的外壳接住解码过程。键没出现，方法没有调用。键出现了，哪怕内容是 null，外壳也有机会记一次到访。内层指针才负责表示那个值。具体规则见 [Unmarshal](https://pkg.go.dev/encoding/json#Unmarshal)。

## 把 var 往上挪一行试试

把 q 的声明提到循环外，再把空对象挪到最后。你会发现一号泵还在，Present 也还是 true。没有调用的另一层含义是，没有人替你把上次的结果清掉。

所以这类请求我宁愿每次从零值开始解码。真打算放进对象池，测试里至少加一组先有名字、再什么也不传的连续请求。只看单次解码很难发现这个问题。

最后还得跟写前端的人约好。用户打开编辑页，没动名字，点保存。表单框架如果习惯把所有空控件都组装成 null，后端分得再清也没用。最值得留的一条端到端测试，恰好是只改了设备颜色，第二天来一看，名字还跟昨天一模一样。
