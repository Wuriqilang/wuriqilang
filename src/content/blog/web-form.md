---
title: "表单明明填了，提交的时候少了一项"
description: "产品说订单号只允许看，不允许改。加了个 disabled，样式也灰了，鼠标也点不动了。过了一会儿后台说，订单号必填。"
date: 2026-12-23
series: 前端拾遗
part: 13
image: "/images/lab/web-form.svg"
imageAlt: "订单号 A001，readonly A001，disabled 没有这个键"
author: "乌日其浪"
categories: [前端拾遗]
tags: ["前端", "DOM"]
---

产品说订单号只允许看，不允许改。加了个 disabled，样式也灰了，鼠标也点不动了。过了一会儿后台说，订单号必填。

## 抓包之前

浏览器有个现成的 FormData，先看看它打算给我们提交什么。

```js
const form = document.createElement("form")
form.innerHTML = `
  <input name="id" value="A001" disabled>
  <input name="title" value="法师塔" readonly>
  <input value="我没有名字">
  <input name="vip" type="checkbox">
`
console.log([...new FormData(form).entries()])
form.elements.id.disabled = false
form.elements.id.readOnly = true
console.log(new FormData(form).get("id"))
```

第一次只收到了 title。一个被禁用，一个没有 name，还有一个复选框没有勾选。四位选手只剩了一位。把订单号改成只读，再取一次就能看到 A001 了。

## 注意取值的时机

假如提交的时候为了防止用户连点，把整个 fieldset 禁用了，然后才 new FormData，会发生什么？可以把这几个 input 包进 fieldset 试一下。比较省事的做法是先取数据，再切换页面状态。

另外，readonly 在文本输入框上好用，换成 select 可就没有这个待遇了。至于订单究竟允许谁改，还得由服务端判断。
