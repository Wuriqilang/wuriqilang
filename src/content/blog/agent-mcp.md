---
title: "MCP 到底给我省了哪几根线"
description: "给编辑器接一个查设备的工具，给聊天页面再接一次，换个桌面客户端还得接一次。设备没多卖出去几台，胶水代码倒是越写越多。"
date: 2026-12-23
series: Agent 演进
part: 8
image: "/images/lab/agent-mcp.svg"
imageAlt: "宿主里的客户端 列出工具，工具服务 返回描述，客户端 发起调用"
author: "乌日其浪"
categories: [人工智能]
tags: ["Agent", "MCP"]
---

给编辑器接一个查设备的工具，给聊天页面再接一次，换个桌面客户端还得接一次。设备没多卖出去几台，胶水代码倒是越写越多。

## 先看两条消息

按 [MCP 的架构说明](https://modelcontextprotocol.io/docs/learn/architecture)，宿主可以通过客户端跟服务端交互。拿工具举例，先了解对方提供什么，再按约定调用。

下面只构造两条 JSON-RPC 请求，省略连接、初始化和响应，并没有真的连到哪台设备。

```js
function request(id, method, params) {
  return JSON.stringify({ jsonrpc: "2.0", id, method, params })
}
console.log(request(1, "tools/list", {}))
console.log(
  request(2, "tools/call", {
    name: "read_temperature",
    arguments: { deviceId: "T7" },
  }),
)
```

```text
{"jsonrpc":"2.0","id":1,"method":"tools/list","params":{}}
{"jsonrpc":"2.0","id":2,"method":"tools/call","params":{"name":"read_temperature","arguments":{"deviceId":"T7"}}}
```

## 少写了什么

假如写三个应用，接四种工具服务，两两单独适配，最笨的办法能写出十二份对接代码。大家都遵循同一套接口约定，三个应用各自处理客户端部分，四个服务各自暴露自己的能力。这里数的是适配实现，真正建立的连接仍然可能有十二条。

至于 T7 到底是什么设备、谁能读它、读出来的数字是什么单位，协议不会帮业务同学回答。还有，第一条请求的 id 是 1，第二条是 2，别拿它们当设备编号，它们只负责让响应找得到自己的请求。
