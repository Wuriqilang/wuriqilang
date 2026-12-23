---
title: "Agent 跑到第八步断了，要从第一步再来吗"
description: "一个报表任务，查数据十分钟，生成文件两分钟。偏偏最后写文件的时候挂了。重新来一遍倒也不是不行，就怕第二次查出来的数据跟第一次不一样。"
date: 2026-12-23
series: Agent 演进
part: 21
image: "/images/lab/agent-resume.svg"
imageAlt: "已完成 读取、转换，中断位置 生成报表，继续 从报表开始"
author: "乌日其浪"
categories: [人工智能]
tags: ["Agent", "工作流"]
---

一个报表任务，查数据十分钟，生成文件两分钟。偏偏最后写文件的时候挂了。重新来一遍倒也不是不行，就怕第二次查出来的数据跟第一次不一样。

## 存档点

打游戏最怕打完一群小怪，站在 Boss 门口发现忘了存档。给工作流加个最简单的检查点看看。

```js
const steps = ["读取", "转换", "报表"]
let saved = { next: 0, artifacts: [] }
function run(stopAt) {
  for (let i = saved.next; i < steps.length; i++) {
    if (i === stopAt) return
    const file = steps[i] + ".v1"
    saved = { next: i + 1, artifacts: [...saved.artifacts, file] }
    console.log("完成", file)
  }
}
run(2)
console.log("重新进入")
run()
```

```text
完成 读取.v1
完成 转换.v1
重新进入
完成 报表.v1
```

这里的文件只是名字，saved 也只活在内存里。真正要跨进程恢复，得先把中间产物写到可靠的地方，再把版本、位置和下一步一起存下来。光记住跑到第八步，前七步的东西却找不着了，一样得重来。

## 卡在两个动作中间怎么办

假如工单已经创建，检查点还没写就断了，恢复以后还是会再执行一次创建。这个时候就要跟[上一篇的请求编号](/blog/agent-retry)配合使用。

还有，更新流程定义以后，第八步可能已经变成第九步了。存档时最好把当时用的流程版本也带上。
