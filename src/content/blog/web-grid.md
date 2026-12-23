---
title: "写一个会自己换行的九宫格"
description: "做一个卡片列表，电脑上一排三张，平板两张，手机一张。媒体查询写完，旁边的菜单展开了。屏幕宽度没变，卡片却放不下了。"
date: 2026-12-23
series: 前端拾遗
part: 16
image: "/images/lab/web-grid.svg"
imageAlt: "宽 320 1 列，宽 500 2 列，宽 640 3 列"
author: "乌日其浪"
categories: [前端拾遗]
tags: ["前端", "CSS"]
---

做一个卡片列表，电脑上一排三张，平板两张，手机一张。媒体查询写完，旁边的菜单展开了。屏幕宽度没变，卡片却放不下了。

## 到底应该看谁的宽度

卡片最窄 200px，间距 20px。给它准备一个可以随便改宽度的容器。

```js
const grid = document.createElement("div")
grid.style.cssText = `display:grid;gap:20px;
  grid-template-columns:repeat(auto-fit,minmax(min(100%,200px),1fr))`
grid.innerHTML = "<div>卡片</div>".repeat(9)
document.body.append(grid)
for (const w of [320, 500, 640]) {
  grid.style.width = w + "px"
  console.log(w, getComputedStyle(grid).gridTemplateColumns)
}
grid.remove()
```

320 时只有一列，500 时两列各 240，到了 640，正好塞下三个 200 和两道 20 的缝。

这里面我最喜欢的是 min(100%,200px)。把宽度改成 160 试试，这时候要是还坚持每张卡片至少 200，光一张就得撑出去了。

## 卡片不够怎么办

把 repeat(9) 改成 repeat(1)。auto-fit 会把空轨道折叠起来，剩下的这张卡片就独享了整行。要保留旁边两个空位，可以再试试 auto-fill。这两个单词，每次记混我就删掉八张卡片。
