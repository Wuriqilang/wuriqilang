---
title: "用 strings.Split 解析 CSV，差一点就成功了"
description: "产品经理发来一个 CSV，三列，设备编号、安装地点、负责人。拿逗号一切，前面几千行都没问题，直到某个设备被装在了“A 区, 二楼”。"
date: 2026-12-23
series: Go 实验室
part: 26
image: "/images/lab/go-csv.svg"
imageAlt: "一行记录 含引号，按逗号切 4 列，按 CSV 读 3 列"
author: "乌日其浪"
categories: [语言学习]
tags: ["Go", "文件处理"]
---

产品经理发来一个 CSV，三列，设备编号、安装地点、负责人。拿逗号一切，前面几千行都没问题，直到某个设备被装在了“A 区, 二楼”。

## 引号里还有逗号

造一行数据，比较一下两个做法的结果。

```go
package main

import (
	"encoding/csv"
	"fmt"
	"strings"
)

func main() {
	line := `7,"A区,二楼",小明`
	fmt.Println(len(strings.Split(line, ",")))
	r := csv.NewReader(strings.NewReader(line))
	row, err := r.Read()
	if err != nil {
		panic(err)
	}
	fmt.Println(len(row), row[1])
}
```

```text
4
3 A区,二楼
```

对 Split 而言，三个逗号一视同仁。CSV 解析器则得记住自己现在是不是处在引号里面。碰到两个连续的双引号，还有可能是在描述一个真的双引号。

## 我先按换行切，再一行行交给 csv.Reader 呢

偏偏引号里的字段也可以有换行。一个人手滑在备注里按了回车，你读到的两行文本可能还是同一条记录。

所以导入文件的时候，直接把文件交给 csv.NewReader，循环调用 Read。要是业务规定必须有三列，记得把 FieldsPerRecord 设成 3，别让第一行碰巧缺了一列的数据替你定规矩。
