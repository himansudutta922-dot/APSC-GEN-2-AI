
import json
import datetime
import urllib.request
import xml.etree.ElementTree as ET

FEEDS = [
    "https://www.thehindu.com/news/national/feeder/default.rss",
    "https://assamtribune.com/feed",
    "https://www.thehindu.com/news/international/feeder/default.rss"
]

items = []

for url in FEEDS:
    try:
        req = urllib.request.Request(
            url,
            headers={"User-Agent": "APSC2030NewsBot/1.0"}
        )
        root = ET.fromstring(
            urllib.request.urlopen(req, timeout=20).read()
        )

        for item in root.findall(".//item")[:8]:
            title = item.findtext("title", "").strip()
            link = item.findtext("link", "").strip()
            pub = item.findtext("pubDate", "")

            if title and link:
                items.append({
                    "title": title,
                    "url": link,
                    "source": url.split("/")[2],
                    "date": pub
                })

    except Exception as e:
        print("Feed skipped:", url, e)

seen = set()
clean = []

for item in items:
    if item["url"] not in seen:
        seen.add(item["url"])
        clean.append(item)

with open("news.json", "w", encoding="utf-8") as f:
    json.dump(clean[:30], f, ensure_ascii=False, indent=2)

print("Saved", len(clean[:30]), "headlines at",
      datetime.datetime.now(datetime.timezone.utc).isoformat())
