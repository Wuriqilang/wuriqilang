"""Build a rolling index of AI headlines. No article bodies, credentials or LLM calls."""
import argparse
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime, timedelta, timezone
from email.utils import parsedate_to_datetime
from html import unescape
from http.client import HTTPException
import json
import os
from pathlib import Path
import re
import sys
from tempfile import NamedTemporaryFile
import unicodedata
from urllib.parse import urlsplit
from urllib.request import Request, urlopen
import xml.etree.ElementTree as ET


BEIJING = timezone(timedelta(hours=8))
FEEDS = {
    "量子位": "https://www.qbitai.com/feed",
    "雷峰网": "https://www.leiphone.com/feed",
    "IT之家": "https://www.ithome.com/rss/",
    "爱范儿": "https://www.ifanr.com/feed",
    "36氪": "https://www.36kr.com/feed",
    "OpenAI": "https://openai.com/news/rss.xml",
}
AGENTS = re.compile(r"智能体|Agent(?:ic|s)?|Codex|Claude\s*Code|Cursor|Copilot|OpenClaw|MCP\b|AI\s*编程", re.I)
MODEL = re.compile(r"模型|大语言|多模态|LLM|推理|训练|权重|参数|基准测试|开源|蒸馏|微调|算子|评测|benchmark|reasoning", re.I)
INDUSTRY = re.compile(r"融资|上市|股价|市值|收购|合并|估值|合规|算力|芯片|数据中心|算卡|诉讼|投资|监管|法律|政策|禁令|法案|人才|创始人|GPU|IPO|CEO", re.I)
AI = re.compile(
    r"(?<![a-z])ai(?![a-z])|人工智能|大模型|多模态|神经网络|机器学习|深度学习|具身智能|生成式|文生[图视]"
    r"|语言模型|视频模型|扩散模型|基础模型|世界模型|开源模型|机器视觉|强化学习|LLM|VLM"
    r"|OpenAI|Anthropic|DeepSeek|智谱|月之暗面|百川智能|豆包|千问|通义|大语言|阶跃星辰|字节跳动Seed"
    r"|Claude|GPT|Gemini|Qwen|DeepMind|Mistral|Kimi|MiniMax|Grok|Seedance|Midjourney|Llama|Hugging\s*Face", re.I
)
SKIP = re.compile(r"早报|晚报|8点1氪|早8点|早八点|大汇总|速览丨|报名|抢票|折扣|优惠券|限时特惠|立减|好价|领券|到手价|值得买|抽奖|培训班|特训营|闭门会|入群|峰会邀约|投资有风险")
LIMIT = 3 * 1024 * 1024


def topic(title, source):
    if SKIP.search(title):
        return None
    if AGENTS.search(title):
        return "智能体"
    if source != "OpenAI" and not AI.search(title):
        return None
    if INDUSTRY.search(title):
        return "产业"
    if MODEL.search(title):
        return "模型"
    return "应用"


def parse_date(value):
    # 36Kr uses numeric local timestamps. The other publishers use RFC 2822.
    if value[:4].isdigit():
        stamp = datetime.strptime(value, "%Y-%m-%d %H:%M:%S %z")
    else:
        stamp = parsedate_to_datetime(value)
    if not stamp or stamp.tzinfo is None:
        raise ValueError("No UTC offset")
    return stamp.astimezone(BEIJING)


def article_url(source, value):
    parts = urlsplit(value)
    host = urlsplit(FEEDS[source]).hostname
    if (parts.scheme not in ("https", "http") or
            parts.netloc not in (host, host.removeprefix("www.")) or
            not parts.path.strip("/") or "\\" in value or len(value) > 1024):
        return None
    # All six feeds identify articles by path. Drop fragments and RSS tracking.
    return "https://" + parts.netloc + parts.path


def articles(source, raw, now):
    if len(raw) > LIMIT or b"<!DOCTYPE" in raw.upper() or b"<!ENTITY" in raw.upper():
        raise ValueError("Unexpected XML")
    items = ET.fromstring(raw).findall("./channel/item")
    if not items:
        raise ValueError("Empty RSS")
    rows = []
    for item in items:
        title = " ".join(unescape(item.findtext("title", "")).split())
        category = topic(title, source)
        if not category or not 4 <= len(title) <= 144:
            continue
        try:
            link = article_url(source, item.findtext("link", "").strip())
            stamp = parse_date(item.findtext("pubDate", "").strip())
        except (ValueError, TypeError, OverflowError):
            continue
        if link and stamp <= now and (now.date() - stamp.date()).days < 7:
            rows.append(dict(title=title, url=link, source=source, topic=category,
                             published=stamp.isoformat(timespec="seconds")))
    return rows


def fetch(source, now):
    request = Request(FEEDS[source], headers={
        "User-Agent": "Wuriqilang Observatory RSS reader/1.0 (+https://wuriqilang.com/)",
        "Accept": "application/rss+xml, application/xml, text/xml, */*",
    })
    try:
        with urlopen(request, timeout=12) as response:
            rows = articles(source, response.read(LIMIT + 1), now)
        print(f"{source}: {len(rows)}", file=sys.stderr)
        return rows
    except (HTTPException, OSError, ValueError, ET.ParseError, LookupError) as error:
        print(f"{source}: {error}", file=sys.stderr)
        return []


def merge(previous, current, now):
    # A single RSS window can cover only a few hours. Retain earlier polls,
    # including data from sources that temporarily failed.
    cutoff = (now.date() - timedelta(days=6)).isoformat()
    links = {item["url"]: item for item in previous + current
             if item["published"][:10] >= cutoff}
    seen = set()
    rows = []
    for item in sorted(links.values(), key=lambda row: row["published"], reverse=True):
        key = re.sub(r"[\W_]+", "", unicodedata.normalize("NFKC", item["title"])).lower()
        if key and key not in seen:
            rows.append(item)
            seen.add(key)
    return {"updated": now.isoformat(timespec="seconds"), "items": rows}


def update(target):
    now = datetime.now(BEIJING)
    with ThreadPoolExecutor(max_workers=4) as pool:
        rows = [row for batch in pool.map(lambda name: fetch(name, now), FEEDS) for row in batch]
    if not rows:
        raise SystemExit("No news received. Preserving the last successful file.")
    old = json.loads(target.read_text(encoding="utf-8"))["items"] if target.exists() else []
    data = merge(old, rows, now)
    target.parent.mkdir(parents=True, exist_ok=True)
    with NamedTemporaryFile(mode="w", dir=target.parent, encoding="utf-8", delete=False) as out:
        json.dump(data, out, ensure_ascii=False, separators=(",", ":"))
    os.chmod(out.name, 0o644)
    os.replace(out.name, target)
    print(f'{data["updated"]}: {len(data["items"])} articles', file=sys.stderr)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("target", type=Path, nargs="?", default=Path("public/observatory/news.json"))
    update(parser.parse_args().target)
