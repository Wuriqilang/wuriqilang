---
title: "JSON.stringify 不是复印机"
description: "传给后台一个对象，前端同学截图为证，字段明明在。后台同学抓包为证，字段明明不在。两位同学都挺委屈的。"
date: 2026-12-23
series: 前端拾遗
part: 9
image: "/images/lab/web-json.svg"
imageAlt: "同一个值 undefined，放进对象 属性消失，放进数组 null"
author: "乌日其浪"
categories: [前端拾遗]
tags: ["前端", "JavaScript"]
---

传给后台一个对象，前端同学截图为证，字段明明在。后台同学抓包为证，字段明明不在。两位同学都挺委屈的。

## 消失的字段

打开控制台，拿下面这个对象做一下实验。注意区分对象里有什么，和它被序列化以后还剩下什么。

```js
const data = {
  nickname: undefined,
  avatar: null,
  scores: [undefined, NaN, Infinity],
  created: new Date(0),
}
console.log(Object.keys(data).join())
const str = JSON.stringify(data)
console.log(str)
console.log(typeof JSON.parse(str).created)
```

```text
nickname,avatar,scores,created
{"avatar":null,"scores":[null,null,null],"created":"1970-01-01T00:00:00.000Z"}
string
```

对象里值为 undefined 的属性被略过了。数组要是也这么干，后面的下标就全乱套了，所以这里补了个 null。Date 对象有自己的 toJSON 方法，转完再读回来，拿到的是字符串。

## 清空头像到底传什么

假设约定 PATCH 请求没传头像就保持原样，传 null 表示清空。这时候 `avatar: undefined` 和 `avatar: null` 描述的是两件完全不同的事。

所以碰到这类争执，我一般请两边一起看一下 Network 里的请求体。顺带一提，拿 JSON.parse 和 JSON.stringify 搭配着做深拷贝之前，也请先看一眼上面的 scores。
