---
title: "URL 里的加号跑哪去了"
description: "想在博客上搜一下 C++，搜索结果里全是 C 语言。虽然我对 C 语言也没有什么意见，两个加号总得还给我吧。"
date: 2026-12-23
series: 前端拾遗
part: 10
image: "/images/lab/web-url.svg"
imageAlt: "原始参数 C++，直接拼接 C 加两个空格，交给 set C%2B%2B"
author: "乌日其浪"
categories: [前端拾遗]
tags: ["前端", "JavaScript"]
---

想在博客上搜一下 C++，搜索结果里全是 C 语言。虽然我对 C 语言也没有什么意见，两个加号总得还给我吧。

## 一 手动拼个地址

把空格用中括号圈起来，否则肉眼还真不太好看出来。

```js
const key = "C++"
const a = new URLSearchParams("q=" + key)
console.log("[" + a.get("q") + "]")
const b = new URLSearchParams()
b.set("q", key)
b.append("tag", "Go")
b.append("tag", "前端")
console.log(b.toString())
console.log(b.getAll("tag").join())
```

```text
[C  ]
q=C%2B%2B&tag=Go&tag=%E5%89%8D%E7%AB%AF
Go,前端
```

URLSearchParams 解析表单风格的查询字符串时，加号会被还原成空格。而调用 set 传进去的是原始值，到输出字符串的时候，两个加号自然就变成了两个 %2B。

## 二 稍微用力过猛了一点

如果在 set 之前先手动 encodeURIComponent 一下呢？试试看，百分号又被编码成了 %25。接收方正常解一遍得到 C%2B%2B，离 C++ 又差了一步。

顺手还加了两个同名的 tag，给多选筛选条件用。取的时候记得用 getAll，换成 get 就只能拿到第一个了。
