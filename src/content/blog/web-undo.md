---
title: "一根管道接错了，按一次撤销应该回到哪里？"
description: "把一次拖拽拆成坐标、吸附、端口绑定三种变化，试着为可视化编辑器划出一条合理的历史边界。"
date: 2026-12-23
series: "前后端工程"
part: 9
image: "/images/lab/web-undo.svg"
imageAlt: "一根线从 A 改接到 B。按下 端口 A 坐标 20。拖动 经过 30 经过 40 吸附 50。松开 一次提交 端口 B 坐标 50。撤销 端口 A 坐标 20"
author: "乌日其浪"
categories: ["前端拾遗"]
tags: ["工程实践", "前端", "编辑器"]
---

可视化编辑器里，撤销功能写到第一版，通常会让人很有成就感。把状态存起来，按下快捷键，回去。然后你兴冲冲地拖动一台设备，按一下撤销，它向左挪了一个像素。

再按五十下，终于差不多回来了。

## 从操作录像里找一个句号

一根管道从 A 端口拖到 B。中间移动三十次，靠近 B 的时候出现吸附效果，松手后更新端口关系，顺便重算管线路径。对数据层来说发生了几十件事。对我来说，只做了一件，接错了。

```js
let line={port:"A",x:20}
const history=[]
function connect(points,target){
  const before=structuredClone(line)
  let preview={...line}
  for(const x of points) preview.x=x
  if(!target) return
  history.push(before)
  line={...preview,port:target.id,x:target.x}
}
connect([30,40,48],{id:"B",x:50})
connect([60,70],null)
console.log(line,history.length)
line=history.pop()
console.log(line)
```

```text
{ port: 'B', x: 50 } 1
{ port: 'A', x: 20 }
```

第二次拖到空地上取消，没有留下历史。第一笔撤销时，坐标和端口一起回去。这段程序故意把预览从真正的文档里剥了出来。

## 一次深拷贝解决不了的事情

[structuredClone](https://developer.mozilla.org/en-US/docs/Web/API/Window/structuredClone) 很适合先验证小模型。整张工厂图里要是有一万台设备，每挪一个标签都拷整张图，历史长度再乘一百，内存很快会替你提意见。可以只记变化前后的字段，但得先想清楚哪些字段是一组。

比如连线的拐点由自动布线算出来，环境相同就能重算，那就只记端点。假如用户曾经亲手绕开一段墙，那个拐点已经是设计的一部分。撤销时重新跑一次最短路径，线接回去了，墙又被穿了。

还有个界限我很在意。拖完以后我把画面放大，看清楚确实接错了，才按撤销。希望线回去，镜头别动。我需要留在刚才那个位置，看清这次到底有没有改对。
