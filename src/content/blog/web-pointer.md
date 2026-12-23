---
title: "拖拽到一半，手指滑出画布了，谁来收拾残局？"
description: "用五组输入重放拖拽。补上取消、丢失捕获和第二根手指，再决定一次操作应该留下几条撤销记录。"
date: 2026-12-23
series: "前后端工程"
part: 8
image: "/images/lab/web-pointer.svg"
imageAlt: "一次拖动只准有一个结局。按下 记住指针 7 保存起点。移动 7 更新预览 忽略 8。正常松手 提交一次 丢失捕获不再提交。意外中断 撤销预览 历史不增加"
author: "乌日其浪"
categories: ["前端拾遗"]
tags: ["工程实践", "前端", "交互设计"]
---

做拖拽，一开始大家都很有信心。按下的时候记个坐标，移动的时候加上差值，松开的时候把 dragging 改回 false。

触屏一上来，第二根手指往屏幕上一放。请问，dragging 现在是谁的？

## 先别急着画，拿事件序列做个测试

下面用 d、m、u、c、l 分别代表按下、移动、松开、取消、丢失捕获。后面的数字是指针编号。只考虑单指拖拽，第二根手指进来不接管。

```js
function replay(seq){
  let owner=null, moved=false, edits=0
  for(const token of seq.split(" ")){
    const op=token[0], id=token.slice(1)
    if(op==="d" && owner===null){ owner=id; moved=false }
    if(id!==owner) continue
    if(op==="m") moved=true
    if(op==="u" && moved) edits++
    if("ucl".includes(op)) owner=null
  }
  return [edits,owner]
}
for(const s of ["d7 u7","d7 m7 u7 l7","d7 m7 c7",
  "d7 m7 l7 u7","d7 d8 m7 u8 u7"]) console.log(s,replay(s))
```

```text
d7 u7 [ 0, null ]
d7 m7 u7 l7 [ 1, null ]
d7 m7 c7 [ 0, null ]
d7 m7 l7 u7 [ 0, null ]
d7 d8 m7 u8 u7 [ 1, null ]
```

普通松手后跟着一次丢失捕获，不能写两条历史。反过来，捕获先丢，我这里选择取消预览。最后那条里，八号松开的时候七号还在干活，不能一刀切掉整个手势。

## 把事件接回浏览器

按下时对真正负责拖动的元素调用 [setPointerCapture](https://developer.mozilla.org/en-US/docs/Web/API/Element/setPointerCapture)，后续指针跑到元素边界以外，仍能把这一串动作送回来。它不能替你决定浏览器什么时候接手滚动。触摸区域要结合 [Pointer Events](https://developer.mozilla.org/en-US/docs/Web/API/Pointer_events) 和 touch-action 设计，侧边栏能正常滚动跟画布能自由拖动都得保住。

上面的 moved 也只是一个占位。鼠标轻轻抖一下，再回到原处，真实编辑器应该比较吸附后的起点和终点。两边相同，什么也别往历史栈里塞。

我觉得一个拖拽功能做得好，最舒服的地方是，手一滑，按一次撤销，正好回到我下手之前。中间那一百多个 move，用户从来没想过要挨个撤一遍。
