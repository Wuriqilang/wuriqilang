---
title: "SWE-bench 给我的启发，修好 bug 只是考了一半"
description: "我给代码助手提了个需求，空数组求平均数不要再返回 NaN。它说改好了。跑一下，空数组果然返回了 0。再传个 [2,4]，怎么也是 0？"
date: 2026-12-23
series: Agent 演进
part: 30
image: "/images/lab/agent-swe.svg"
imageAlt: "新增测试 通过，旧功能测试 失败，整体验收 未通过"
author: "乌日其浪"
categories: [人工智能]
tags: ["Agent", "编程助手"]
---

我给代码助手提了个需求，空数组求平均数不要再返回 NaN。它说改好了。跑一下，空数组果然返回了 0。再传个 [2,4]，怎么也是 0？

## 给这位同学出两套题

[SWE-bench](https://arxiv.org/abs/2310.06770) 把真实仓库里的问题交给模型去修。这里借用其中修复与回归都要检查的思路，手写几个小函数演示，跟榜单分数无关。

```js
const sum = (a) => a.reduce((s, x) => s + x, 0)
const versions = {
  old: (a) => sum(a) / a.length,
  lazy: (a) => 0,
  fixed: (a) => (a.length ? sum(a) / a.length : 0),
}
for (const [name, avg] of Object.entries(versions)) {
  const bug = avg([]) === 0
  const normal = avg([2, 4]) === 3
  console.log(name, bug, normal, bug && normal)
}
```

```text
old false true false
lazy true false false
fixed true true true
```

旧版本第一题错，第二题对。偷懒的版本第一题对，第二题错。最后那个版本才把两道题都做对了。这里空数组返回 0 是我们约定的业务规则，数学老师看到请手下留情。

## 题目还得先拿旧版本跑一遍

如果声称能复现问题的测试，在旧代码上也一路绿灯，那它到底测到了什么？还有，原来就已经失败的用例，也不能简单的算到这次修改头上。

所以让 Agent 动手之前，我会先留一份测试结果。改完以后，两份放在一起看，哪儿好了，哪儿又坏了，一目了然。
