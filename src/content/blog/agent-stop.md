---
title: "一直在努力的 Agent，怎么让它停下来"
description: "有一种 Agent 特别让人感动。第一次告诉你设备离线，第二次说正在重新检查，第三次说正在进一步确认。设备没通，它倒是一直在线。"
date: 2026-12-23
series: Agent 演进
part: 25
image: "/images/lab/agent-stop.svg"
imageAlt: "读取设备 离线，再次读取 仍离线，达到预算 暂停"
author: "乌日其浪"
categories: [人工智能]
tags: ["Agent", "工具调用"]
---

有一种 Agent 特别让人感动。第一次告诉你设备离线，第二次说正在重新检查，第三次说正在进一步确认。设备没通，它倒是一直在线。

## 先约定下班时间

下面模拟工具一直返回离线的情况。给整个任务五次机会，相同条件下连续两次拿到相同结果，就提前停下来。

```js
function run(read) {
  let prev
  for (let i = 1; i <= 5; i++) {
    const result = read("T2")
    console.log(i, result)
    if (result === "在线") return "完成"
    const key = JSON.stringify(["read", "T2", result])
    if (key === prev) return "无进展，暂停"
    prev = key
  }
  return "次数用完"
}
console.log(run(() => "离线"))
```

```text
1 离线
2 离线
无进展，暂停
```

第一道限制保证不会无限循环，第二道限制尽量别做重复劳动。要是每次工具都顺手返回当前时间，直接比较整个对象，恐怕每次都显得很有进展。所以用来判断的字段得挑一下。

## 所有重复都没有意义吗

等一个异步任务完成，连续查两次都是进行中，再正常不过了。此时应该规定轮询间隔、截止时间，有进度值就顺便记录。能收到完成通知的话，连轮询都省了。

最后，步数用完就是用完了。把已经查到的事实和没做完的事告诉用户，别临走前再补一句“已全部完成”。
