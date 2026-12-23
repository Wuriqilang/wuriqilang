---
title: "排序已经稳定了，第二页怎么还会出现第一页的人？"
description: "两个同分记录交换读取次序，做一次跨页复现。再插入一个新成员，看看加上 ID 以后还有哪种漂移。"
date: 2026-12-23
series: "前后端工程"
part: 11
image: "/images/lab/web-sort.svg"
imageAlt: "每页两人，同分刚好跨页。第一次 甲 99 乙 90 丙 90 丁 80。第二次 甲 99 丙 90 乙 90 丁 80。拼到页面 甲 乙 乙 丁"
author: "乌日其浪"
categories: ["前端拾遗"]
tags: ["工程实践", "前端", "分页", "排序"]
---

排行榜第一页，甲、乙。往下一滑，乙、丁。乙同学挺厉害，一个人占了两个名次。

后端说按分数排过了。前端说我们用的 sort 是稳定的。两边都能把对应的文档翻出来。

## 稳定地保留了两种顺序

```js
const scores={A:99,B:90,C:90,D:80}
const first=["A","B","C","D"], next=["D","C","B","A"]
const score=(a,b)=>scores[b]-scores[a]
const both=(a,b)=>score(a,b)||a.localeCompare(b,"en")
for(const cmp of [score,both]){
  const top=[...first].sort(cmp).slice(0,2)
  const rest=[...next].sort(cmp).slice(2)
  console.log([...top,...rest].join())
}
```

```text
A,B,B,D
A,B,C,D
```

[稳定排序](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/sort)保证的是这一次输入中，比较相等的两个人会保留原来的相对位置。第一次拿到的 B 在 C 前面，第二次恰好反过来。排序都很稳定，两次的输入顺序却根本没人承诺过。

加一个固定且唯一的次级排序键，分数相同的先后也定了。例子里只有四个大写英文字母，真实的跨端排序我更愿意约定明确的数字 ID 顺序。尤其在服务端截完页才返回的情况下，前端在两条记录里排出花来，也没法把从未返回的 C 找回来。

## 现在插进来一位满分选手

第一屏还是 A、B。下拉前，X 拿了一百分。顺序变成 X、A、B、C、D。跳过前两条从第三条取，第一位又是 B。次级排序键还在正常工作，这次是偏移量变了。

如果需求是接着 B 往后读，可以把 B 的分数和 ID 一起记在游标里，下一次找分数更低的，或者同分而 ID 更大的。刚才新来的 X 留给下次刷新。

再假设看第二页之前，C 也打到了一百分，跑到游标前面去了。这次滑到底照样看不到 C。实时榜允许刷新，期末成绩导出却不能少一个人。后者我会固定本次导出的数据版本。

所以有人提“排行榜翻页有重复”的时候，我会先问他看的是直播，还是在翻一本已经印好的成绩册。
