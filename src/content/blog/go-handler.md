---
title: "测一个 Go 接口，要不要先把服务跑起来"
description: "以前改完一个接口，启动服务，打开浏览器，换参数，再来一次。后来发现，对于下面这种小函数，端口都不用占一个。"
date: 2026-12-23
series: Go 实验室
part: 27
image: "/images/lab/go-handler.svg"
imageAlt: "构造请求 GET /hello，执行 handler，检查结果 400 或 200"
author: "乌日其浪"
categories: [语言学习]
tags: ["Go", "HTTP"]
---

以前改完一个接口，启动服务，打开浏览器，换参数，再来一次。后来发现，对于下面这种小函数，端口都不用占一个。

## httptest

写个没有什么技术含量的接口，名字必填，有名字就打声招呼。

```go
package main

import (
	"fmt"
	"net/http"
	"net/http/httptest"
)

func hello(w http.ResponseWriter, r *http.Request) {
	name := r.URL.Query().Get("name")
	if name == "" {
		http.Error(w, "少了名字", 400)
		return
	}
	fmt.Fprintf(w, "你好 %s", name)
}
func main() {
	for _, path := range []string{"/hello", "/hello?name=Go"} {
		req := httptest.NewRequest("GET", path, nil)
		w := httptest.NewRecorder()
		hello(w, req)
		fmt.Printf("%d %q\n", w.Code, w.Body.String())
	}
}
```

```text
400 "少了名字\n"
200 "你好 Go"
```

一个负责伪造请求，一个负责把响应记下来，中间调用的还是原来那个函数。第一行后面还有个换行符，平时在浏览器里看不大出来，用 %q 一打印就露馅了。

## 能测到哪儿

这里直接调 hello，所以哪怕路由注册成了 /helllo，照样测试通过。想把路由也测进去，可以把 mux 拿过来，调用它的 ServeHTTP。

再往外，想看看自己的 HTTP 客户端会怎么处理这些返回值，就可以用 httptest.NewServer。测到哪一层，取决于你怀疑哪一层出了问题。
