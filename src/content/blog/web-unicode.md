---
title: "一个表情算几个字"
description: "昵称最多两个字，我给自己取了个名字叫 A👩‍💻。代码说长度为 6。难道程序员还附赠了几根头发？"
date: 2026-12-23
series: 前端拾遗
part: 33
image: "/images/lab/web-unicode.svg"
imageAlt: "字符串长度 6，按码点数 4，按字素簇数 2"
author: "乌日其浪"
categories: [前端拾遗]
tags: ["前端", "JavaScript"]
---

昵称最多两个字，我给自己取了个名字叫 A👩‍💻。代码说长度为 6。难道程序员还附赠了几根头发？

## 拆开看看

JavaScript 的字符串长度按 UTF-16 码元计算。用展开运算符可以按码点遍历。既然如此，写一个展开运算符应该就够了吧？

```js
const s = "A👩‍💻"
console.log(s.length, [...s].length)
console.log([...s].map((x) => x.codePointAt(0).toString(16)).join())
const it = new Intl.Segmenter("zh", { granularity: "grapheme" })
console.log([...it.segment(s)].map((x) => x.segment).join(" / "))
```

```text
6 4
41,1f469,200d,1f4bb
A / 👩‍💻
```

女人、一个看不见的连接符、电脑，这三个码点凑在一起，才变成了我们眼里的一个程序员。再加上 A，一共四个码点。前后两个表情码点各占两个码元，所以 length 等于 6。

## 截取前两个字

按字素簇把上面的结果切成数组，slice 以后再把 segment 拼回去。直接 s.slice(0,2) 甚至会把第一个表情的代理对从腰上砍断。

最后提醒一句，产品说两个字，数据库说最多多少字节，设计稿说宽度 80px，这三位同学给的是三道题。
