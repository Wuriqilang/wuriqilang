---
title: "一个人，两天，写了一个 JavaScript 引擎。然后呢？"
description: "OpenAI Voyager 公告里最值得前端同学追问的一句话。我们用十几行 JS 看看，兼容一个老语言到底难在哪。"
date: 2026-12-23
series: "AI 新闻解读"
part: 4
image: "/images/lab/voyager-js-engine.svg"
imageAlt: "一行 map 要回答的三个问题。读取长度 进入时取一次 后面不追长。查找元素 访问时检查 包含原型链。写入结果 沿用原下标 保留空位"
author: "乌日其浪"
categories: ["AI 新闻解读"]
tags: ["AI", "OpenAI", "JavaScript"]
---

12 月 21 日，OpenAI 在 [Voyager 的介绍](https://openai.com/index/voyager/)里提到，借助 GPT-Ada，一名工程师用两天时间写出了一个 JavaScript 引擎，已经在内部使用，正在为生产做准备。

我又回去读了一遍最后半句。

一个人、两天、一个 JS 引擎。这三个词放在一起很容易让人联想到 V8。原文这里可没说把 Chrome 里的 V8 给换了。Voyager 也是一个跟企业、研究机构合作的项目，别拿两天去给自己的下一个迭代排期。

## 1. 如果让我出道验收题

先不写 JIT，也别跑跑分软件。请实现一个大家熟得不能再熟的 map。

```js
const list = [10, , 30]
const proto = Object.create(Array.prototype)
proto[1] = 20
Object.setPrototypeOf(list, proto)
const seen = []
const result = list.map((v, i) => {
  seen.push(i)
  if (i === 0) {
    delete list[2]
    list.push(40)
  }
  return v * 2
})
console.log(seen.join(), result.length, 2 in result)
console.log(result.join("|"))
```

```text
0,1 3 false
20|40|
```

拿三个常见的实现来对照一下。

① 先把元素快照拷贝出来再循环。错在 30。轮到它的时候人家已经走了。

② 每一轮都判断 `i < list.length`。错在 40。它虽然来了，却没赶上报名。

③ 先用 Object.keys 把自己的数字属性排个序。中间那个 20 是从哪儿来的？

翻开 [ECMAScript 的 map 算法](https://tc39.es/ecma262/multipage/indexed-collections.html#sec-array.prototype.map)，长度在进入循环前取得，某个下标有没有属性则是到那一轮才问，问的时候还得算上原型链。三条看着都不复杂，组合到一起，三个看起来很合理的优化都得重新想一遍。

## 2. 写出来和敢替换，中间隔着多少事

假设这个引擎只用来执行内部的一套报表表达式。语法由编辑器生成，禁用动态代码，输入是固定类型的数据。只要把这套子集的语义、资源消耗和错误定位做扎实，它就可能非常值钱。为了能跑一个根本不许用户写的语法，把上线时间往后推一个月，反而不合算。

换成执行别人写了十年的页面脚本，情况就倒过来了。写脚本的人从来没答应过你，他不会在 map 里删数组元素。你嫌上面那个例子变态，线上总会有一个比它更变态的。

我不知道公告里的引擎具体服务于哪一种业务。判断它的工程份量，我希望先看到下面几样东西。

- 公开的语言范围，还有 [Test262](https://github.com/tc39/test262) 中哪些用例被排除了。分母和分子一样有用。
- 拿实际业务脚本在新旧引擎上各跑一次。比返回值，也比异常和可观察的副作用顺序。
- 一周以后再提一个需求。修掉一个兼容性问题，看看要改几个地方、引入几个回归。

## 3. 真正让我有点兴奋的地方

以前没有人愿意花三个月去证明一个内部小语言用两周就会被废弃。现在要是能用两天弄出一个能验证核心假设的版本，很多原来过不了立项的想法就可以先试试。

不过验证成本不会自动跟着实现成本一起降。手里有一套能描述老系统行为的测试、一批能回放的输入，突然就有了多试几种实现的本钱。

以后接手一个老项目，我可能先问这一句，咱们有没有办法知道，昨天跑对的那批东西，今天还对不对？
