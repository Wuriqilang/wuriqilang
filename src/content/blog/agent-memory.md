---
title: "Agent 记住了我喜欢喝咖啡，然后天天给我点咖啡"
description: "我说平时爱喝咖啡，今天胃口不好，来杯白水。第二天它非常体贴的告诉我，已经记住了，您最爱喝白水。"
date: 2026-12-23
series: Agent 演进
part: 17
image: "/images/lab/agent-memory.svg"
imageAlt: "长期偏好 咖啡，今天的要求 白水，明天的偏好 仍是咖啡"
author: "乌日其浪"
categories: [人工智能]
tags: ["Agent", "记忆"]
---

我说平时爱喝咖啡，今天胃口不好，来杯白水。第二天它非常体贴的告诉我，已经记住了，您最爱喝白水。

## 把今天单独拎出来

聊天记录里提取出来的两句话，看上去都是“用户想喝什么”。但一个是习惯，一个只在今天有效。下面用手写的数据演示读取时怎么处理。

```js
const facts = [
  { value: "咖啡", scope: "profile" },
  { value: "白水", scope: "day", date: "12-23" },
]
function drink(date) {
  const today = facts.find((f) => f.scope === "day" && f.date === date)
  return today?.value ?? facts.find((f) => f.scope === "profile")?.value
}
console.log(drink("12-23"))
console.log(drink("12-24"))
```

```text
白水
咖啡
```

如果只做一个键值对，后写的覆盖先写的，明天就只能继续喝白水了。给信息加一个适用范围，冲突就消失了。实际存日期时还得把年份和用户所在时区考虑进去。

## 再多问一句

“帮小明点一杯拿铁”，能不能记成我喜欢喝拿铁？连主语都错了。再比如“以后别给我推荐咖啡了”，这是一次明确的修改，也不能当成今天的临时要求。

对这种会影响以后很多次回答的信息，我希望用户能看到原话、修改记录，也能随手把它删掉。
