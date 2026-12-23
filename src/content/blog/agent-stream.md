---
title: "Agent 流式输出，一个“塔”字分两次到了"
description: "做打字机效果，英文流畅得很，切到中文偶尔蹦出来几个问号。把整段响应下载下来又是好的。难道这个模型打字比我还快，把字打碎了？"
date: 2026-12-23
series: Agent 演进
part: 23
image: "/images/lab/agent-stream.svg"
imageAlt: "UTF-8 编码 3 字节，第一包 1 字节，下一包 2 字节"
author: "乌日其浪"
categories: [人工智能]
tags: ["Agent", "前端"]
---

做打字机效果，英文流畅得很，切到中文偶尔蹦出来几个问号。把整段响应下载下来又是好的。难道这个模型打字比我还快，把字打碎了？

## 手动切一个字

用 TextEncoder 把一个塔字转成字节，在第一个字节后面剪一刀。

```js
const bytes = new TextEncoder().encode("塔")
const chunks = [bytes.slice(0, 1), bytes.slice(1)]
console.log(chunks.map((c) => new TextDecoder().decode(c)).join(""))
const decoder = new TextDecoder()
let text = ""
for (const c of chunks) {
  text += decoder.decode(c, { stream: true })
}
text += decoder.decode()
console.log(text)
```

```text
���
塔
```

第一种写法每次都认为手里这点数据就是全部内容。第一包里只有个开头，第二包里又缺了开头。第二种写法复用同一个解码器，告诉它后面还有，等凑够了再给我一个完整的字。最后再调用一次 decode 收尾。

## 到这里就能 JSON.parse 了吗

字是完整的，消息可不一定。一条事件可能分好几次才到，一次读到的数据里也可能塞了好几条事件。用 SSE 的话，还需要按事件格式处理空行、多行 data 等情况。

换句话说，先把字节变成文字，再把文字还原成消息，最后才轮到界面上那个一闪一闪的光标。
