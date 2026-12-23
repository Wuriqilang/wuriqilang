---
title: "Go 里查无此人和余额为零是一回事吗"
description: "用 map 保存游戏人物的金币数量，新用户送 100 个金币。判断了一下，金币为 0 的送 100 个。这个游戏很快就要出现一批勤俭持家、每次都把钱花光的玩家。"
date: 2026-12-23
series: Go 实验室
part: 4
image: "/images/lab/go-map-zero.svg"
imageAlt: "查余额 m[key]，小明有账户 0, true，小红没开户 0, false"
author: "乌日其浪"
categories: [语言学习]
tags: ["Go", "Map"]
---

用 map 保存游戏人物的金币数量，新用户送 100 个金币。判断了一下，金币为 0 的送 100 个。这个游戏很快就要出现一批勤俭持家、每次都把钱花光的玩家。

## 第二个返回值

同一个表达式，左边放一个变量和两个变量，拿到的信息还真不一样。

```go
package main

import (
	"fmt"
)

func main() {
	coins := map[string]int{"小明": 0}
	for _, name := range []string{"小明", "小红"} {
		n, ok := coins[name]
		fmt.Println(name, n, ok)
		if !ok {
			coins[name] = 100
		}
	}
	fmt.Println(coins["小明"], coins["小红"])
}
```

```text
小明 0 true
小红 0 false
0 100
```

键不存在时读出来的是值类型的零值。刚好 int 的零值也是一个合法的余额，所以只拿 n 根本没法分辨这两种情况。第二个布尔值就派上用场了。

## 再换个题目

如果只是统计一段话里每个字出现了几次，还需要每次先判断这个字在不在吗？直接 `count[ch]++`，第一次读出来是 0，正合我意。

注意得先把 map 初始化好。声明一个 nil map 用来读也能拿到零值，一旦准备写第一笔账，就要 panic 了。
