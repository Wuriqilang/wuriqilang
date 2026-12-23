---
title: "读文件的时候，最后几个字去哪儿了"
description: "写一个循环，Read，判断 err，不为 nil 就退出。这么熟悉的写法，有一天居然把最后一段数据给吃掉了。"
date: 2026-12-23
series: Go 实验室
part: 24
image: "/images/lab/go-reader.svg"
imageAlt: "本次读到 3 字节，同时返回 io.EOF，处理顺序 先读再停"
author: "乌日其浪"
categories: [语言学习]
tags: ["Go", "文件处理"]
---

写一个循环，Read，判断 err，不为 nil 就退出。这么熟悉的写法，有一天居然把最后一段数据给吃掉了。

## 自己实现一个 Reader

为了稳定复现，写一个只提供三个字节的 Reader。最后一次把数据和 EOF 一起交出去。

```go
package main

import (
	"fmt"
	"io"
)

type Reader struct{ data []byte }

func (r *Reader) Read(p []byte) (int, error) {
	n := copy(p, r.data)
	r.data = r.data[n:]
	if len(r.data) == 0 {
		return n, io.EOF
	}
	return n, nil
}
func main() {
	r := Reader{[]byte("abc")}
	buf := make([]byte, 8)
	for {
		n, err := r.Read(buf)
		fmt.Println(n, err)
		if n > 0 {
			fmt.Println(string(buf[:n]))
		}
		if err == io.EOF {
			break
		}
		if err != nil {
			panic(err)
		}
	}
}
```

```text
3 EOF
abc
```

注意第一行，n 大于 0，err 也不是 nil。这俩并不冲突。先把 buf[:n] 这段有效数据拿走，再判断是不是应该停下来。

## 为什么以前一直好好的

有的 Reader 会先把最后几个字节交给你，等你下一次再来读才说 EOF。两种做法都符合 [io.Reader 的约定](https://pkg.go.dev/io#Reader)。

如果只是把文件内容原封不动的写到另外一个地方，先看看 io.Copy 能不能解决。少写一个循环，少背一条容易忘记的规则。
