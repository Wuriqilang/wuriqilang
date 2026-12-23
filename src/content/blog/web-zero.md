---
title: "0 折也是折，别随便给人家打九折"
description: "有个需求，后台没配折扣的时候，默认打九折。程序员看了一眼，顺手写下 discount || 0.9。直到有一天运营打算免费送。"
date: 2026-12-23
series: 前端拾遗
part: 7
image: "/images/lab/web-zero.svg"
imageAlt: "传入折扣 0，逻辑或 0.9，使用 ?? 0"
author: "乌日其浪"
categories: [前端拾遗]
tags: ["前端", "JavaScript"]
---

有个需求，后台没配折扣的时候，默认打九折。程序员看了一眼，顺手写下 discount || 0.9。直到有一天运营打算免费送。

## 到底什么叫没配

用一张小表格看看几个经常被我混着用的默认值写法。

```js
function price(rate = 0.9) {
  return [rate, rate || 0.9, rate ?? 0.9]
}
for (const x of [undefined, null, 0, 1, ""]) {
  console.log(String(x), JSON.stringify(price(x)))
}
```

```text
undefined [0.9,0.9,0.9]
null [null,0.9,0.9]
0 [0,0.9,0]
1 [1,1,1]
 ["",0.9,""]
```

第一列结果有点意思。默认参数只有在没传或者传 undefined 的时候才生效，传 null 也算传了。逻辑或运算符对 0 和空字符串一视同仁，统统送去打九折。空值合并运算符只照顾 null 和 undefined。

## 那以后都用两个问号？

再看最后一行。假设表单没填，传过来的是空字符串，两个问号会原封不动的把它还给你。更有意思的是 `Number("")` 等于 0，转换一下又变成了免费送。

我比较喜欢在表单这一层就把空输入处理掉，业务函数只收 0 到 1 的有限数字或者 undefined。至于 0 到底能不能填，记得问一下运营同学。
