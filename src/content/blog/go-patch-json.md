---
title: "把库存改成 0 到底有多难"
description: "一个更新商品的接口，不传库存就不改，传 0 就清空。用 int 接了一下，没传也是 0。于是一个修改商品名称的需求，顺手就能把库存清空。"
date: 2026-12-23
series: Go 实验室
part: 14
image: "/images/lab/go-patch-json.svg"
imageAlt: "没传 qty nil，传 0 指向 0，传 8 指向 8"
author: "乌日其浪"
categories: [语言学习]
tags: ["Go", "JSON"]
---

一个更新商品的接口，不传库存就不改，传 0 就清空。用 int 接了一下，没传也是 0。于是一个修改商品名称的需求，顺手就能把库存清空。

## 用指针多表示一种情况

这次每次循环都新建一个结构体，注意这一点，后面有用。

```go
package main

import (
	"encoding/json"
	"fmt"
)

type Patch struct {
	Qty *int `json:"qty"`
}

func main() {
	for _, raw := range []string{`{}`, `{"qty":0}`, `{"qty":8}`, `{"qty":null}`} {
		var p Patch
		if err := json.Unmarshal([]byte(raw), &p); err != nil {
			panic(err)
		}
		if p.Qty == nil {
			fmt.Println("不更新")
			continue
		}
		fmt.Println("更新为", *p.Qty)
	}
}
```

```text
不更新
更新为 0
更新为 8
不更新
```

现在能区分 0 和没传了。不过第一行和最后一行还是一样。假如业务上还规定 null 要表示删除，就要再记录一次这个键到底出现过没有，比如先解到 map[string]json.RawMessage，配合 ok 判断。

## 把 var p 提到循环外面呢

把空对象放到 8 后面再跑一次。缺席的字段不会主动帮你擦掉上一次的值。原本打算节省一点初始化的工作，最后很有可能花半天排查这 8 件商品是从哪儿冒出来的。
