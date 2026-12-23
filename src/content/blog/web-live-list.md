---
title: "删掉所有的 li，怎么还剩一半"
description: "写了一个 for 循环，打算把列表清空。跑一遍剩两条，再跑一遍剩一条。照这个进度，再点两下就可以下班了。"
date: 2026-12-23
series: 前端拾遗
part: 12
image: "/images/lab/web-live-list.svg"
imageAlt: "初始列表 A B C D，删下标 0 B C D，再删下标 1 B D"
author: "乌日其浪"
categories: [前端拾遗]
tags: ["前端", "DOM"]
---

写了一个 for 循环，打算把列表清空。跑一遍剩两条，再跑一遍剩一条。照这个进度，再点两下就可以下班了。

## 数组还是集合

先做一个脱离页面的 ul，这样大家可以放心大胆的删。

```js
const ul = document.createElement("ul")
ul.innerHTML = "<li>A</li><li>B</li><li>C</li><li>D</li>"
const live = ul.children
const snapshot = ul.querySelectorAll("li")
for (let i = 0; i < live.length; i++) {
  live[i].remove()
}
console.log(ul.textContent, live.length, snapshot.length)
```

答案是 BD、2、4。

第一次删除 A，原来排在第二位的 B 立刻补了上来，变成了第 0 项。这个时候 i 自作聪明的加了 1，于是第二刀落在了 C 身上。

children 拿到的是动态集合。querySelectorAll 则给了我们一份当时的名单，里面的元素即便离开了 ul，依然能从名单里找到。

## 那我倒着删行不行

可以。从最后一个往前删，前面的下标不会受影响。如果需求仅仅是清空，直接 `ul.replaceChildren()` 即可。写到这里突然觉得，刚才那个 for 循环多少有点画蛇添足。
