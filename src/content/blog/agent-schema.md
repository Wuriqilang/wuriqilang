---
title: "工具参数全都合法，为什么把我的周报清空了？"
description: "让三种用户意图穿过同一个可选字段。比较参数校验、序列化和实际写入之后，还有几种意图能区分。"
date: 2026-12-23
series: "Agent 测评"
part: 18
image: "/images/lab/agent-schema.svg"
imageAlt: "一条备注的三种命运。只改标题 没有 note 键 保留。清空备注 note 为 null 移除。写个空串 note 为 \"\" 保留空文本"
author: "乌日其浪"
categories: ["Agent 测评"]
tags: ["Agent", "工具调用", "接口设计"]
---

“把周报标题改成第四十二周。”

助手调用了更新文档工具，title 对，note 是 null。接口返回成功。标题变了，花了半小时写的备注也没了。

这道题如果只检查有没有选中 updateDocument，再判断参数能不能通过类型校验，可能从头到尾都是绿的。

## 把出题顺序倒过来

我给这个虚构接口定三条规矩。没有 note 字段就保持原值，传 null 表示移除，传字符串就原样替换，包括空串。接下来让三条正确指令走一遍两个很常见的包装函数。

```js
const cases=[{}, {note:null}, {note:""}]
function save(p) {
  const wire=JSON.parse(JSON.stringify(p))
  if (!Object.hasOwn(wire,"note")) return "原文"
  return wire.note===null?"已移除":JSON.stringify(wire.note)
}
for(const pack of [x=>({note:x.note??null}),
                   x=>({note:x.note||undefined}), x=>x])
  console.log(cases.map(x=>save(pack(x))).join(" / "))
```

```text
已移除 / 已移除 / ""
原文 / 原文 / 原文
原文 / 已移除 / ""
```

第一种写法热心地给缺省字段补了一个值，第二种更勤快，把三个动作全变成了不操作。到达模型评分程序之前，真正的错误很可能已经被工具作者写死在这里了。

我会给每道题留三份小样，模型返回的原始参数、经过 SDK 后送出去的请求体、读回来的备注。三列并排看，哪两列之间第一次丢了区别，就先找谁。

## 多说一个动词

有的调用约定要求每个键都出现。这种时候，靠一个可空字符串传递三种意图，接收端得自己猜。我更愿意把备注拆成 keep、remove、replace 三种操作，只有最后一种带内容。虽然多了一层，工具描述反而好写了。

测的时候别忘了把原来的备注从“有文字”换成“本来就空”。同一段有缺陷的包装函数碰上空数据，也许看不出任何伤害。这也是我不太喜欢拿新注册的空账号做所有写入测评的原因。什么都没有的时候，清空一切看起来格外正确。
