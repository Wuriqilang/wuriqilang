---
title: "找最大的三个数，何必把所有人都排一遍"
description: "一批设备不停的往上报温度，我只关心到目前为止最高的三次。每来一条都把历史数据重新排个序，多少有点兴师动众。"
date: 2026-12-23
series: Go 实验室
part: 32
image: "/images/lab/go-heap.svg"
imageAlt: "前三个 4 1 8，堆顶最小 1，新来 6 替换 1"
author: "乌日其浪"
categories: [语言学习]
tags: ["Go", "数据结构"]
---

一批设备不停的往上报温度，我只关心到目前为止最高的三次。每来一条都把历史数据重新排个序，多少有点兴师动众。

## 最大的三个数，为什么建小根堆

先把最容易被淘汰的那位放在门口。新来的连他都比不过，就不用进去了。

```go
package main

import (
	"container/heap"
	"fmt"
	"sort"
)

type H []int

func (h H) Len() int           { return len(h) }
func (h H) Less(i, j int) bool { return h[i] < h[j] }
func (h H) Swap(i, j int)      { h[i], h[j] = h[j], h[i] }
func (h *H) Push(x any)        { *h = append(*h, x.(int)) }
func (h *H) Pop() any          { a := *h; n := len(a) - 1; *h = a[:n]; return a[n] }
func main() {
	h := H{}
	for _, x := range []int{4, 1, 8, 6, 2, 9} {
		if len(h) < 3 {
			heap.Push(&h, x)
		} else if x > h[0] {
			h[0] = x
			heap.Fix(&h, 0)
		}
	}
	sort.Ints(h)
	fmt.Println(h)
}
```

```text
[6 8 9]
```

堆顶只保证是这三位里最小的一个，剩下的位置未必有序。所以最后展示时又给这三位排了一次队。把 3 换成 k，每条数据最坏调整 O(log k)，额外只留 k 个数。

有意思的是自己实现的 Pop 删的是最后一项。标准库的 heap.Pop 会先做交换和调整，再请我们收走末尾那个元素。直接调用 h.Pop，拿到的可不一定是最小值。
