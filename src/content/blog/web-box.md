---
title: "宽度写了 100，浏览器偏要给我 124"
description: "两个宽度 50% 的 div 并排放，给它们加了点内边距，第二个就掉下去了。这道题要从小学的加减法说起。"
date: 2026-12-23
series: 前端拾遗
part: 14
image: "/images/lab/web-box.svg"
imageAlt: "指定宽度 100px，content-box 124px，border-box 100px"
author: "乌日其浪"
categories: [前端拾遗]
tags: ["前端", "CSS"]
---

两个宽度 50% 的 div 并排放，给它们加了点内边距，第二个就掉下去了。这道题要从小学的加减法说起。

## 量一量

打开一个空白网页，把下面的代码丢进控制台。给宽度写个具体值，省得一边讲盒模型一边算百分比。

```js
const el = document.createElement("div")
el.style.cssText = "width:100px;padding:10px;border:2px solid"
document.body.append(el)
for (const mode of ["content-box", "border-box"]) {
  el.style.boxSizing = mode
  console.log(mode, el.clientWidth, el.offsetWidth)
}
el.remove()
```

第一行是 120、124。内容区 100，左右各 10 的 padding，加起来 120。边框再占 4，得 124。第二行则是 96、100，边框和内边距都在 100 里分，留给文字的只有 76。

## 那 margin 呢

哪种算法都没算外边距。用 border-box 把两个盒子限定在 50% 以后，再给它俩中间加个 10px 的缝，算术题又不及格了。

这种两等分带间隔的布局，我现在比较喜欢写 Grid，`grid-template-columns: repeat(2, minmax(0, 1fr))` 配合 gap，让浏览器先把缝扣掉再分钱。
