# 占星台

打开 /#observatory 时，浏览器向同站的 /observatory/news.json 读一次最新索引。保持在占星台时，前台标签页每五分钟检查一次。刷新按钮重新读取索引。所有日期均按北京时间计算。

数据来自公开 RSS。只保留近七个自然日的标题、原文地址、来源、分类与发布时间。标题按关键词筛选和分类，按地址及标准化标题去重。新站历史取决于各订阅源当前返回的条数。单个源失效时保留它之前的记录，全部失效时保留上一次的文件和同步时间。页面超过两小时没有成功同步会提示延迟。

## 本地预览

从仓库根目录运行以下命令。采集器只需要 Python 3.10 或更新版本的标准库。索引不提交到 Git。

```sh
python3 -m unittest discover -s scripts/observatory
python3 scripts/observatory/update.py
npm run dev
```

## 生产环境

采集作业独立于 Astro 构建。脚本安装在 /usr/local/lib/wuriqilang-observatory/update.py，两个同名 systemd 单元安装在 /etc/systemd/system。定时器每小时的第 0 和 30 分钟运行一次。服务以 www-data 执行，在站点中只可写 dist/observatory。

替换 dist 目录时，在切换前把线上 observatory/news.json 复制到新版本同路径，并给新版本的 observatory 子目录设置 www-data 所有者和 0755 权限。保留历史文件可避免丢失上次收录的消息。首次部署创建空目录后手动运行一次服务即可。

```sh
systemctl daemon-reload
systemctl start wuriqilang-observatory.service
systemctl enable --now wuriqilang-observatory.timer
systemctl list-timers wuriqilang-observatory.timer
journalctl -u wuriqilang-observatory.service -n 15
```

如回滚至不含占星台的版本，可先用 `systemctl disable --now wuriqilang-observatory.timer` 停止更新。
