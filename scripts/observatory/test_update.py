import tempfile
import unittest
from datetime import datetime
from pathlib import Path
from unittest.mock import patch

import update


NOW = datetime(2026, 12, 29, 13, 0, tzinfo=update.BEIJING)


def story(title, stamp="Mon, 28 Dec 2026 16:00:00 GMT", url="https://www.ithome.com/1/42.htm"):
    data = f"""<rss><channel><item>
       <title>{title}</title><pubDate>{stamp}</pubDate><link>{url}</link>
       <description><![CDATA[<script>bad</script>]]></description>
    </item></channel></rss>"""
    return update.articles("IT之家", data.encode(), NOW)


class BulletinTests(unittest.TestCase):
    def test_beijing(self):
        row = story("智能体测试")[0]
        self.assertEqual(row["published"], "2026-12-29T00:00:00+08:00")
        self.assertEqual(row["topic"], "智能体")
        self.assertNotIn("description", row)
        self.assertEqual(update.parse_date("2026-12-29 12:20:00  +0800").hour, 12)

    def test_filter(self):
        self.assertFalse(story("一则普通新闻"))
        self.assertFalse(story("AI 模型特训营报名"))
        self.assertFalse(story("AI 服务更新", url="javascript:alert(1)"))
        self.assertFalse(story("AI 服务更新", url="https://www.ithome.com.evil.invalid/42"))
        self.assertFalse(story("AI 服务更新", stamp="bad"))
        self.assertFalse(story("AI 服务更新", stamp="Mon, 04 Jan 2027 18:00:00 GMT"))
        with self.assertRaises(ValueError):
            update.articles("IT之家", b'<!DOCTYPE foo><rss/>', NOW)

    def test_seven_day_window_and_deduplication(self):
        self.assertFalse(story("AI 芯片", "Tue, 22 Dec 2026 15:59:59 GMT"))
        kept = story("AI 芯片", "Tue, 22 Dec 2026 16:00:00 GMT", "https://www.ithome.com/1/43.htm")
        old = kept + story("新款大模型！", url="https://www.ithome.com/1/44.htm")
        new = story("新款 大模型", url="https://www.ithome.com/1/42.htm?ref=rss")
        rows = update.merge(old, new, NOW)["items"]
        self.assertEqual([r["topic"] for r in rows], ["模型", "产业"])
        self.assertEqual(len(update.merge(rows, new, NOW)["items"]), 2)
        self.assertEqual(len(update.merge(rows, [], NOW.replace(day=30))["items"]), 1)

    def test_all_feeds_failed(self):
        with tempfile.TemporaryDirectory() as folder, patch.object(update, "fetch", return_value=[]):
            target = Path(folder) / "news.json"
            target.write_text("prior content", encoding="utf-8")
            with self.assertRaises(SystemExit):
                update.update(target)
            self.assertEqual(target.read_text(encoding="utf-8"), "prior content")


if __name__ == "__main__":
    unittest.main()
