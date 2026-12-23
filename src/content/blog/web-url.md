---
title: "分享出去的筛选条件，怎么只剩最后一个标签了？"
description: "一条查询串从地址栏走到普通对象再回来。重复键、加号和空值分别在哪一步丢了信息？"
date: 2026-12-23
series: "前后端工程"
part: 4
image: "/images/lab/web-url.svg"
imageAlt: "同一份查询串的三种样子。原始 tag=Go tag=AI q=C%2B%2B。读第一个 Go 空位 C++。变成对象 空位 AI C++"
author: "乌日其浪"
categories: ["前端拾遗"]
tags: ["工程实践", "前端", "接口设计"]
---

我选了 Go 和 AI 两个标签，把搜索页链接发给同事。他点开只有 AI。我自己刷新了一下，嗯，我这儿也只有 AI 了。

最容易背锅的是路由组件。先把它从现场请出去，看看这条地址在 JavaScript 里能活几轮。

```js
const a=new URLSearchParams("tag=Go&tag=AI&q=C%2B%2B&flag")
console.log(a.get("tag"), a.getAll("tag").join("/"))
const b=new URLSearchParams(Object.fromEntries(a))
console.log(b.toString())
console.log(JSON.stringify(new URLSearchParams("q=C++").get("q")))
console.log(a.has("flag"),a.get("flag")==="",a.get("absent"))
```

```text
Go Go/AI
tag=AI&q=C%2B%2B&flag=
"C  "
true true null
```

[URLSearchParams](https://developer.mozilla.org/en-US/docs/Web/API/URLSearchParams) 保留同名键。get 拿第一个，转成普通对象时后一次赋值又把前一次覆盖了。同一个地址栏，前端拿到 Go，后端要是也做了一次对象化，有可能拿到 AI。两边的调试截图还都是真的。

## 加号是第二个坑

标签没了可以一眼看见。搜 C++ 的人偶尔搜出来一堆 C，排查起来就麻烦了。把裸的加号拼进查询串，在这里会被解成空格。结果还是一个非常像正常搜索词的字符串，后面再来一次 trim，现场干干净净。

我更愿意给 URLSearchParams 传未编码的值，重复条件逐个 append，让它负责最后一步编码。接收时先按字段定义读取，多值拿 getAll，单值如果重复要约好是拒绝还是选一个。flag 这种只关心有没有出现的字段，用 has 问，别拿空串的真假来猜。

## 筛选器的顺序也有业务含义

如果两个标签是“同时满足”，Go、AI 跟 AI、Go 算同一份搜索。生成缓存键前可以排序去重。换成多字段排序，先按部门再按工号，跟先按工号再按部门，结果完全不同。不能为了让网址看起来整齐，把两种参数一起排了。

我给分享按钮留的测试很简单。选好条件，生成地址，在没有任何本地状态的新页面打开，然后再生成一次地址。先比较恢复后的业务条件，再看第二次生成的链接能不能稳定下来。光对比地址字符串，有时候连自己丢过一次数据都发现不了。
