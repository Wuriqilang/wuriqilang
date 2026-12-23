---
title: "日志导了 317 行就结束了，谁说文件只有 317 行？"
description: "把扫描器的缓冲上限故意降到十六字节。提前停止、跳过坏行、保留最后一行，分别该由哪一层负责？"
date: 2026-12-23
series: "前后端工程"
part: 19
image: "/images/lab/go-scanner.svg"
imageAlt: "三行测试输入，第二行特别长。第一行 ok 正常读到。第二行 40 个连续字符 扫描停止。第三行 last 根本没轮到"
author: "乌日其浪"
categories: ["后端工程"]
tags: ["工程实践", "Go", "文件处理"]
---

我很怕看到一种导入结果，“共处理 317 行，成功 317 行，失败 0 行”。

假如源文件有十万行，这句报告里的除法从分母开始就错了。

## 把一条长日志缩到四十个字节

为了不往博客里塞一大段没用的文字，我把扫描器的缓冲上限也缩小。三行输入，中间那行四十个 x，最后一行没有换行符。

```go
package main

import (
	"bufio"
	"fmt"
	"strings"
)

func main() {
	text := "ok\n" + strings.Repeat("x", 40) + "\nlast"
	for _, limit := range []int{16, 64} {
		s := bufio.NewScanner(strings.NewReader(text))
		s.Buffer(make([]byte, 8), limit)
		for s.Scan() {
			fmt.Print(len(s.Text()), " ")
		}
		fmt.Println("err:", s.Err())
	}
}
```

```text
2 err: bufio.Scanner: token too long
2 40 4 err: <nil>
```

第一遍只收到了长度二的那一行。第二遍才知道后面原来还有四十和四。两次 for 都是正常退出，如果把循环后那句 Err 省掉，调用者很可能高高兴兴给前两字节办一张结业证。

[bufio.Scanner](https://pkg.go.dev/bufio#Scanner) 把正常结束和遇到错误都收进了 Scan 返回的那个 false。缓冲上限还得给分隔符留空间。别用刚好等于业务允许的正文长度去赌边界。

## 报错以后继续扫行不行

想跳过这条超长记录，保住后面的 last。新建一个 Scanner，接着读同一条底层流，行吗？

老扫描器可能已经预读了后面的字节，底层读取位置跟你最后处理完的位置并不一致。如果业务真的要求逐行恢复，我会换到能控制分片的 Reader。超过限制就停止积累内容，继续丢弃到本条记录的结束位置，记下坏行，再开始下一条。最后一个分片带着 EOF 回来，也别把手里那几个字节顺手扔了。

这套办法还有一个前提，每个换行就是一条记录的结束。换成允许引号内换行的 CSV，沿用这把刀，又会把一条记录切成两条。

导入报告最后我还想加个词，是否读完。哪怕只成功了一行，一个标着“中断”的一百分，也比看上去皆大欢喜的一百分有用。
