---
title: "第几行错了？别让我从报错里抠数字"
description: "导入 Excel，返回一句“第 17 行，设备名称不能为空”。前端说能不能把第 17 行标红？我差点就拿起了正则表达式。"
date: 2026-12-23
series: Go 实验室
part: 12
image: "/images/lab/go-as.svg"
imageAlt: "导入失败 包装错误，errors.As 定位类型，读取字段 第 17 行"
author: "乌日其浪"
categories: [语言学习]
tags: ["Go", "错误处理"]
---

导入 Excel，返回一句“第 17 行，设备名称不能为空”。前端说能不能把第 17 行标红？我差点就拿起了正则表达式。

## 让错误自己带上行号

实现一个很小的错误类型。这里的字段都是为了程序好取，Error 方法是为了人好读。

```go
package main

import (
	"errors"
	"fmt"
)

type RowError struct {
	Row   int
	Field string
}

func (e *RowError) Error() string {
	return fmt.Sprintf("第%d行，%s不能为空", e.Row, e.Field)
}
func main() {
	err := fmt.Errorf("导入失败 %w", &RowError{17, "设备名称"})
	var detail *RowError
	if errors.As(err, &detail) {
		fmt.Println(detail.Row, detail.Field)
	}
	fmt.Println(err)
}
```

```text
17 设备名称
导入失败 第17行，设备名称不能为空
```

第一次看到 &detail，我还数了一下，这里居然是个二级指针。想一想也合理，detail 自己是个指针，errors.As 要把找到的那个指针赋给它，自然得把它的地址传进去。

## 跟 Is 怎么选

想知道是不是约定好的那个错误，用[上一篇的 Is](/blog/go-wrap)。想知道里面有没有某一类错误，顺便读出字段，As 比较合适。

有了 Row 和 Field，接口层就能把行号单独返回。哪天提示语翻译成英文，前端的高亮功能也不至于跟着学外语。
