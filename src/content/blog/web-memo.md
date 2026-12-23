---
title: "给搜索建议加一个会忘事的缓存"
description: "缓存写起来很简单，一个 Map 就够了。难的是老板说只能留三条，再来一条你准备把谁开除？"
date: 2026-12-23
series: 前端拾遗
part: 34
image: "/images/lab/web-memo.svg"
imageAlt: "缓存已满 A B C，再看一次 A B C A，加入 D C A D"
author: "乌日其浪"
categories: [前端拾遗]
tags: ["前端", "性能优化"]
---

缓存写起来很简单，一个 Map 就够了。难的是老板说只能留三条，再来一条你准备把谁开除？

## LRU

Least Recently Used，最近最少使用。拿浏览器里的搜索词举例，先搜 A、B、C，再回头搜一次 A。现在 A 虽然资格最老，却刚刚被用过。

```js
const cache = new Map()
function put(k, v) {
  cache.delete(k)
  cache.set(k, v)
  if (cache.size > 3) cache.delete(cache.keys().next().value)
}
function get(k) {
  if (!cache.has(k)) return
  const v = cache.get(k)
  put(k, v)
  return v
}
for (const k of "ABC") put(k, k.toLowerCase())
get("A")
put("D", "d")
console.log([...cache.keys()].join())
```

```text
C,A,D
```

Map 会记住键的插入顺序。有意思的是，对已经存在的键直接 set，值会更新，位置却不会动。上面那个看起来很浪费的 delete，正是用来重新排队的。

## 它到底解决了什么

只限制了条数。假设 A 是十年前搜的，期间也没再搜过别的东西，那今天打开 A 仍然有可能命中旧结果。想让数据过一段时间就作废，还得另外记录过期时间。

至于三条里面有一条占了 500M，那就得换一把尺子，按大小来淘汰了。
