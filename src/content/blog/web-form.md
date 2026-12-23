---
title: "点的是发布，后端为什么收到一份草稿？"
description: "表单里两个提交按钮、一个禁用字段。只把 FormData 的构造时机挪一行，发出去的请求就变了。"
date: 2026-12-23
series: "前后端工程"
part: 3
image: "/images/lab/web-form.svg"
imageAlt: "同一个表单，三份请求体。没传按钮 title 空位。传了按钮 title action = publish。先禁用 title 空位"
author: "乌日其浪"
categories: ["前端拾遗"]
tags: ["工程实践", "前端", "表单", "DOM"]
---

一个后台编辑页，底下两个按钮，保存草稿、正式发布。为了防止用户连续点两次，前端在提交处理函数刚进来的时候就把按钮禁用了。

从此以后，两颗按钮都能用来保存草稿。

## 请在浏览器里试一下

```js
const form=document.createElement("form")
form.innerHTML=[
  '<input name="title" value="法师塔">',
  '<button name="action" value="draft">草稿</button>',
  '<button name="action" value="publish">发布</button>'
].join("")
const publish=form.querySelectorAll("button")[1]
const read=(btn)=>JSON.stringify([...new FormData(form,btn)])
console.log(read())
console.log(read(publish))
publish.disabled=true
console.log(read(publish))
```

第一份只有 title。第二份多了 action 和它的值 publish。第三份又只剩 title。没有发任何请求，问题已经重现了。

[FormData 构造函数](https://developer.mozilla.org/en-US/docs/Web/API/FormData/FormData)可以接收本次提交用的按钮。只拿 form，浏览器不会替我猜用户选了哪一个。把按钮明确传进去，还得赶在禁用它之前。禁用控件本来就不参与这次数据收集。

## 代码评审的时候特别容易漏

假设原来的提交是同步的。改成 fetch 以后，有人顺手把提交逻辑提成一个通用函数，参数里只留 form。又有同学抽出一份防重复提交的 hook，进来先加 loading，组件库把 loading 映射成 disabled。每份改动单看都很体贴，组合起来正好把用户的选择消掉两次。

我会在 submit 事件里先读取 event.submitter，立刻构造这一次提交的数据，再切换视觉状态。程序主动触发，想走发布按钮的行为，就显式调用 [requestSubmit](https://developer.mozilla.org/en-US/docs/Web/API/HTMLFormElement/requestSubmit) 并传那颗按钮。

## 再试一次回车

这里有个产品决定。标题输入框按回车，到底是发布、存草稿，还是只做校验？表单结构调整以后默认提交按钮可能跟着变。要是正式发布需要用户明确表达意愿，我宁愿让没有 action 的请求报一个能看懂的错误，也别让服务端猜。

验收时把鼠标点两次、键盘回车和程序触发都走一遍。别只看页面有没有弹出“操作成功”。这四个字太宽容了，连做错了事也可以操作成功。
