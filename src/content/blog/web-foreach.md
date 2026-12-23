---
title: "await 了个寂寞，聊聊 forEach"
description: "批量保存两张图片，等都保存好了，弹一句“操作成功”。一觉醒来发现弹窗比保存还要快。明明写了两个 await 啊！"
date: 2026-12-23
series: 前端拾遗
part: 5
image: "/images/lab/web-foreach.svg"
imageAlt: "遍历两项 1、2，forEach 返回 undefined，异步回调 稍后完成"
author: "乌日其浪"
categories: [前端拾遗]
tags: ["前端", "JavaScript"]
---

批量保存两张图片，等都保存好了，弹一句“操作成功”。一觉醒来发现弹窗比保存还要快。明明写了两个 await 啊！

## 把网线拔掉也能复现

用一个自己控制的 Promise 模拟保存接口。什么时候放行，咱们自己说了算，免得又要怪网络。

```js
async function save() {
  let done
  const gate = new Promise((r) => {
    done = r
  })
  const result = await [1, 2].forEach(async (id) => {
    await gate
    console.log("已保存", id)
  })
  console.log("操作成功", result)
  done()
}
save()
```

```text
操作成功 undefined
已保存 1
已保存 2
```

forEach 拿到回调的返回值以后做了什么？什么也没做。两个 async 函数各自返回 Promise，外层拿到的却是 undefined。await 它当然等不到两张图片。

## 是同时保存，还是挨个保存

图片互不相干，可以用 `await Promise.all(ids.map(upload))`。map 把每次调用的返回值收集了起来，这才有东西可等。要是第一张图得先创建相册，第二张图依赖相册 id，老老实实写 for...of 就好了。

还有个细节，Promise.all 中途报错，已经发出去的请求仍然可能成功。想展示“成功 8 张，失败 2 张”，可以等 allSettled 再分别统计。
