---
title: "读日志用 Scanner，一行太长会怎样"
description: "按行读日志，一共三行，程序只打印了第一行。没有报错，没有崩溃，准确的说，是我没给它报错的机会。"
date: 2026-12-23
series: Go 实验室
part: 25
image: "/images/lab/go-scanner.svg"
imageAlt: "第一行 ok，第二行 超过上限，第三行 没读到"
author: "乌日其浪"
categories: [语言学习]
tags: ["Go", "文件处理"]
---

按行读日志，一共三行，程序只打印了第一行。没有报错，没有崩溃，准确的说，是我没给它报错的机会。

## 人为把上限调小

总不能为了写篇博客，真的在这里贴一大段日志。让 Scanner 最多使用 16 字节的缓冲区，事情就简单多了。

```go
package main

import (
	"bufio"
	"fmt"
	"strings"
)

func main() {
	text := "ok\n" + strings.Repeat("x", 30) + "\nend"
	s := bufio.NewScanner(strings.NewReader(text))
	s.Buffer(make([]byte, 4), 16)
	for s.Scan() {
		fmt.Println(s.Text())
	}
	fmt.Println(s.Err())
}
```

```text
ok
bufio.Scanner: token too long
```

Scan 返回 false，既可能是读完了，也可能是读不下去了。把循环后面的 Err 去掉，刚才那 30 个 x 和最后一行 end 就会悄无声息的消失。

## 把上限改大一点？

知道单行的合理大小，可以在第一次 Scan 之前设置 Buffer，记得给换行符也留点位置。对于长度完全没谱的输入，我更愿意先规定超长行如何处理，再考虑用 bufio.Reader 分段读。

不要指望这一次 Scan 失败以后，再把限制放宽接着扫。扫描器已经停下来了，底下的 Reader 还可能比想象中多读了一截。
