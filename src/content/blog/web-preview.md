---
title: "弹窗上那个取消按钮，有点多余"
description: "做一个颜色选择器，点确定保存，点取消放弃。现在我遇到了一个灵异事件，用户还没点确定呢，颜色已经保存好了。"
date: 2026-12-23
series: 前端拾遗
part: 3
image: "/images/lab/web-preview.svg"
imageAlt: "页面配置 style，编辑草稿 style，同一份对象 红色"
author: "乌日其浪"
categories: [前端拾遗]
tags: ["前端", "JavaScript"]
---

做一个颜色选择器，点确定保存，点取消放弃。现在我遇到了一个灵异事件，用户还没点确定呢，颜色已经保存好了。

## 先把 Vue 和 React 都去掉

这类问题比较容易引起两个框架的粉丝吵架。把问题缩小到下面几行，大家就能心平气和的交流了。

```js
const page = { title: "法师塔", style: { color: "蓝色" } }
const draft = { ...page }
draft.title = "酒馆"
draft.style.color = "红色"
console.log(page.title, page.style.color)
console.log(page === draft, page.style === draft.style)
```

```text
法师塔 红色
false true
```

展开运算符忠实的拷贝了两个属性的值，title 的值是字符串，style 的值是对象的引用。修改标题相当于换了一张门牌，改颜色则是跑到两家共用的房子里刷了层漆。

## 我一般怎么改

如果只允许编辑颜色，弹窗只保留一个字符串 `let color = page.style.color` 就够了。点确定的时候再赋值，点取消什么都不用干。为了改一个颜色把整棵组件树拷贝一遍，未免太看得起这个颜色了。

如果弹窗真的要编辑一组样式，可以在打开时写成 `{...page, style: {...page.style}}`。再往下还有渐变色数组？好，划清楚到底要改哪一层，题目又回来了。
