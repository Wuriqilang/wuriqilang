---
title: "我点确认的时候，确认的到底是哪一版"
description: "Agent 帮我写了一封邮件，我从头看到尾，点了一下确认。就在我读到最后一句的时候，它又觉得标题不太合适，偷偷润色了一下。"
date: 2026-12-23
series: Agent 演进
part: 22
image: "/images/lab/agent-approval.svg"
imageAlt: "预览草稿 第 3 版，内容被改 第 4 版，旧确认 重新预览"
author: "乌日其浪"
categories: [人工智能]
tags: ["Agent", "工作流"]
---

Agent 帮我写了一封邮件，我从头看到尾，点了一下确认。就在我读到最后一句的时候，它又觉得标题不太合适，偷偷润色了一下。

## 一个 approved 够不够

把发送动作换成打印文字，下面的代码不会真的发邮件。先看看旧的确认能不能跟着新草稿走。

```js
const draft = { id: "mail-7", version: 3, title: "周报" }
const approval = { id: draft.id, version: draft.version }
function ready(a, d) {
  return a.id === d.id && a.version === d.version
}
console.log(ready(approval, draft))
draft.title = "月报"
draft.version++
console.log(ready(approval, draft))
```

```text
true
false
```

用户看见的是第 3 版，授权的范围也应该停留在第 3 版。改完标题，之前的确认就不够用了。再想想收件人、附件、抄送列表，这几个地方变了，比改个标题更值得再看一次。

## 比较以后又变了呢

如果先检查版本，再按 id 重新查出最新的草稿去发送，两个动作之间还有一道缝。可以把用户看过的内容存成不可变的版本，后续操作只引用这个版本，同时在服务端检查操作者和确认记录是否仍然有效。

要是点两次确认呢？恭喜，刚写完的[幂等处理](/blog/agent-retry)又可以拿出来用了。
