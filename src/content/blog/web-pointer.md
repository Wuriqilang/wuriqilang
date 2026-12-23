---
title: "点了一次星盘，为什么打开了第三个项目"
description: "一次真实的触屏回归。沿着 pointerup 和 click 的目标往下查，看看新弹出的按钮怎样接走了同一根手指的点击。"
date: 2026-12-23
series: "塔主精选"
part: 7
image: "/images/lab/web-pointer.svg"
imageAlt: "一次拖动只准有一个结局。按下 记住指针 7 保存起点。移动 7 更新预览 忽略 8。正常松手 提交一次 丢失捕获不再提交。意外中断 撤销预览 历史不增加"
author: "乌日其浪"
categories: ["前端拾遗"]
tags: ["工程实践", "前端", "交互设计"]
---

上一版法师塔的桌上放着星盘、咒书和炼金瓶。手机上先看到咒书，往右划，星盘转到正中间。点它应该打开第一个项目 Industry Eyes。

有一轮测试一直等不到温度曲线。截图里星盘端端正正，单看屏幕我以为射线没打中球。把事件目标和当前项目一起记下来，才发现面板开了，打开的是第三个项目“数据透明化平台”。

这是当时 Chrome 触屏模拟里的一段记录。我把无关的列去掉了，坐标用 CSS 像素。

```text
pointerdown    workbench    195 423
pointerup      workbench    195 423
click          （无 id）    195 423
面板可见        true         数据透明化平台
```

同一对坐标，前两个事件落在画布上，最后那个事件换了目标。看过手机布局就懂了。面板从下面弹出来，第三个标签正好盖在手指离开的地方。

## 为什么此前的测试都过了

桌面版的作品面板从右边出现，离鼠标还远。更要命的是，我给测试浏览器配了手机尺寸和触摸能力，最后点画布那一下却用了 `mouse.click`。屏幕确实变窄了，输入设备还是鼠标。

换成 `touchscreen.tap`，横滑之后的第一次点按就能把问题带出来。再把每次命中后的项目标题记下来，才能看清页面已经往前走了两步。这条记录只说明当时的浏览器和布局确实出现了这个序列，换设备仍值得单独测。

## 抬手的时候，先别把新按钮塞进来

原来的 `pointerup` 既判断手势，又立即改界面。修复时把它们分开。抬手只保留命中哪件法器，等画布收到这次 [click](https://developer.mozilla.org/en-US/docs/Web/API/Element/click_event) 再打开面板。事件已经有了目标，新插入的按钮就接不到这次点击了。

下面把[当时的实现](https://github.com/Wuriqilang/wuriqilang/blob/e898309/src/tower/controller.ts)缩到只剩这次交接。真实版本还会按指针编号跟踪位移，识别横滑并处理浏览器取消手势。

```js
let pending = -1
function begin() { pending = -1 }
function release(moved, hit) {
  if (!moved) pending = hit
}
function click() {
  if (pending < 0) return
  const room = pending
  pending = -1
  console.log("打开", room)
}
begin(); release(false, 0); click(); click()
begin(); release(true, 2); click()
```

这两行调用只应打印一次“打开 0”。清空放在执行动作之前，第二次 click 就没有可消费的命中。真机上如果浏览器为了滚动发出 [pointercancel](https://developer.mozilla.org/en-US/docs/Web/API/Element/pointercancel_event)，要清理正在跟踪的指针，别替用户提交一次拖动。

## 这条测试我想多留一句断言

“点击星盘，面板可见”在出错的版本也成立。更有用的写法是，滑到星盘，用触摸点中心，等交互结束，读当前项目的名称，再确认旁边两个标签都没有被选中。

后来我把首页换成了像素塔，桌子撤了。这个用例还值得留。点一下陈列柜里的机械眼，弹出的应该是设备监控的第一张原图。至于手指下面多出来的“下一张”，那得等我再点一次。
