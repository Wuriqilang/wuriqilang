---
title: "一行 JSON 能把打字机效果测出多少个 Bug？"
description: "把两条工具消息从每一个字节位置剪开，再交给解析器。中文、换行和一个没来得及到达的右括号，各考一件事。"
date: 2026-12-23
series: "Agent 测评"
part: 23
image: "/images/lab/agent-stream.svg"
imageAlt: "一条消息，三套边界。传输 字节块 1 字节块 2 字节块 3。文字 一个“灯” 可能跨过两块。协议 看见换行 才提交整条消息"
author: "乌日其浪"
categories: ["Agent 测评"]
tags: ["Agent", "流式输出", "前端"]
---

做流式对话，有个特别容易放过的错误。文字一个字一个字蹦出来，最后也能拼成一句通顺的话，偶尔工具卡片却消失了。看服务端日志，明明发过。

我想测一下最底下那段代码。假定双方约好每行一条 JSON，必须用换行结束。跟模型说了什么无关，先看浏览器能不能把两条消息原样还给我。

## 把剪刀放到每个位置

```js
const s='{"id":1,"name":"灯"}\n{"id":2}\n'
const bytes=new TextEncoder().encode(s)
const counts=[0,0,0]
for(let i=0;i<=bytes.length;i++){
  const parts=[bytes.slice(0,i),bytes.slice(i)]
  const dec=new TextDecoder()
  const a=parts.map(p=>dec.decode(p)).join("")
  const b=parts.map(p=>dec.decode(p,{stream:true})).join("")+dec.decode()
  if(a===s) counts[0]++
  if(b===s) counts[1]++
  try{
    parts.filter(p=>p.length).forEach(p=>JSON.parse(dec.decode(p)))
    if(parts.every(p=>p.length)) counts[2]++
  }catch{}
}
console.log(bytes.length+1, counts)
```

```text
32 [ 30, 32, 2 ]
```

前两项比文字。每块单独解码，恰好剪在“灯”的三个字节中间就会出错。保留同一个解码器的状态，等最后再冲刷剩余字节，这些位置也能恢复。

第三项故意写了一个天真的实现，每块都当成一条完整消息。它居然能成功两次。刚好剪在第一条右括号后面，或者再往后挪一个换行，JSON 解析器都接受。开发环境固定一次写一行，测几百次也可能碰巧是这种情况。

## 工具卡片为什么比聊天气泡脆弱

聊天气泡少个字，读者能从前后文猜回来。一次调用的参数少个右括号，解析失败直接跳过，下面就再也没人记得这个调用。解码之后还得有一层行缓冲，循环取出所有完整行，最后半行留到下一块。

我会再断一次网，故意让最后一行少掉换行符。按开头的约定，即使手里已经凑出一个合法对象，也得报告未收完。聊天区可以先显示草稿，让工具真去执行之前，还是得等那一声说好的句号。
