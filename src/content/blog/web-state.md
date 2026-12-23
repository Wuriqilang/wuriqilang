---
title: "一个保存按钮，为什么要写三个 boolean"
description: "isSaving、isSaved、isError，三个变量描述保存按钮。排列组合一下，居然能描述出八种情况。比如一边正在保存，一边已经保存，一边还报了个错。"
date: 2026-12-23
series: 前端拾遗
part: 29
image: "/images/lab/web-state.svg"
imageAlt: "编辑中 idle，点保存 saving，失败 error"
author: "乌日其浪"
categories: [前端拾遗]
tags: ["前端", "工作流"]
---

isSaving、isSaved、isError，三个变量描述保存按钮。排列组合一下，居然能描述出八种情况。比如一边正在保存，一边已经保存，一边还报了个错。

## 先画条路出来

假设这几个状态互斥，保存的时候不允许重复提交。正常路径、失败重试分别写出来。

```js
const table = {
  idle: { submit: "saving" },
  saving: { ok: "saved", fail: "error" },
  error: { submit: "saving" },
  saved: { edit: "idle" },
}
let state = "idle"
for (const event of [
  "submit",
  "submit",
  "fail",
  "submit",
  "ok",
  "edit",
]) {
  state = table[state][event] ?? state
  console.log(event, state)
}
```

```text
submit saving
submit saving
fail error
submit saving
ok saved
edit idle
```

第二次 submit，在 saving 这一行里找不到对应的去处，状态保持不变。失败以后再提交，才会重新进入 saving。

## 是不是所有的布尔值都该合并

假如允许边保存边编辑，情况就变了。正在保存第 5 版和本地已经编辑到第 6 版，这两件事完全可以同时成立。硬把它们塞进一个状态里，枚举值恐怕得越写越多。

我会给文档加一个版本号，保存时记下提交的版本。请求回来，比较一下当前版本，再决定要不要把“有修改”这几个字去掉。
