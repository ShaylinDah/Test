"""Turn raw Squarespace post bodies (lib/news-raw.json) into simple paragraphs (lib/news-full.json).

Paragraph format (same as the News and events tool):
  "## Heading", "- item" lines for lists, "![](image-url)" for pictures, [text](url) for links.
"""
import json, re, sys, html
from html.parser import HTMLParser

BASE = "https://www.aisc.org.nz"

def absu(u):
    u = html.unescape(u or "").strip()
    if u.startswith("//"): u = "https:" + u
    elif u.startswith("/"): u = BASE + u
    return u

class P(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.out = []; self.buf = []; self.kind = None; self.inli = 0; self.bold = 0; self.boldchars = 0; self.chars = 0; self.link = None; self.list = []; self.skip = 0; self.imgs = set()
    def flush(self):
        t = "".join(self.buf)
        t = re.sub(r"[ \t ​]+", " ", t)
        t = "\n".join(l.strip() for l in t.split("\n")).strip()
        self.buf = []
        if not t: return
        if t[:1] in "·•" and len(t) > 1:
            self.out.append("- " + t[1:].strip()); return
        allbold = self.chars > 0 and self.boldchars >= self.chars - 1 and len(t) <= 80 and "\n" not in t
        self.chars = self.boldchars = 0
        if self.inli: self.list.append("- " + t.replace("\n", " "))
        elif self.kind == "h" or (allbold and not t.endswith((".", ",", ":")) and not any(c in t for c in (":", "http", "[", "@"))): self.out.append("## " + t.replace("\n", " "))
        else: self.out.append(t)
    def end_list(self):
        if self.list: self.out.append("\n".join(self.list)); self.list = []
    def handle_starttag(self, tag, a):
        a = dict(a)
        if tag in ("script", "style", "noscript"): self.skip += 1; return
        if tag in ("p", "h1", "h2", "h3", "h4", "li", "blockquote", "pre", "figcaption"):
            self.flush(); self.kind = "h" if tag[0] == "h" and len(tag) == 2 else ("li" if tag == "li" else "p")
            if tag == "li": self.inli += 1
            elif not self.inli: self.end_list()
        elif tag == "br": self.buf.append("\n")
        elif tag in ("strong", "b"): self.bold += 1
        elif tag == "a":
            self.link = absu(a.get("href")); self.linkstart = len(self.buf)
        elif tag == "img":
            u = a.get("data-src") or a.get("data-image") or a.get("src") or ""
            u = absu(u).split("?")[0]
            if u and ("squarespace" in u) and u not in self.imgs:
                self.imgs.add(u); self.flush(); self.end_list(); self.out.append(f"![]({u}?format=1000w)")
    def handle_endtag(self, tag):
        if tag in ("script", "style", "noscript"): self.skip -= 1; return
        if tag in ("p", "h1", "h2", "h3", "h4", "li", "blockquote", "pre", "figcaption"):
            self.flush(); self.kind = None
            if tag == "li": self.inli = max(0, self.inli - 1)
        elif tag in ("ul", "ol"): self.flush(); self.end_list()
        elif tag in ("strong", "b"): self.bold = max(0, self.bold - 1)
        elif tag == "a" and self.link:
            text = "".join(self.buf[self.linkstart:]).strip()
            del self.buf[self.linkstart:]
            if text and self.link.startswith("http") and not self.link.startswith("mailto"):
                if text == self.link or text.replace("https://", "").replace("http://", "").rstrip("/") == self.link.replace("https://", "").replace("http://", "").rstrip("/"):
                    self.buf.append(self.link)
                else:
                    self.buf.append(f"[{text}]({self.link})")
            else:
                self.buf.append(text)
            self.link = None
    def handle_data(self, d):
        if not self.skip:
            self.buf.append(d); n = len(d.strip()); self.chars += n
            if self.bold: self.boldchars += n
    def done(self):
        self.flush(); self.end_list(); return self.out

from datetime import datetime
from zoneinfo import ZoneInfo
def nzdate(iso):
    if not iso: return ""
    return datetime.fromisoformat(iso.replace("Z", "+00:00")).astimezone(ZoneInfo("Pacific/Auckland")).date().isoformat()

raw = json.load(open(sys.argv[1]))
out = {}
for slug, it in raw.items():
    p = P(); p.feed(it.get("body") or ""); paras = p.done()
    # Join a lone "- " list that got split, and drop empties.
    paras = [x for x in paras if x.strip()]
    # Merge neighbouring lists, and runs of short lines such as team lists, so they read as one block.
    merged = []
    isl = lambda x: all(l.startswith("- ") for l in x.split("\n"))
    short = lambda x: len(x) <= 45 and "\n" not in x and not x.startswith(("## ", "![", "- ")) and not x.rstrip().endswith((".", ":", "!", "?"))
    for x in paras:
        # A bold job title straight after a name is a sign-off, not a heading.
        if x.startswith("## ") and merged and short(merged[-1].split("\n")[-1]) and not merged[-1].startswith(("## ", "![", "- ")) and len(x) < 50:
            merged[-1] += "\n" + x[3:]; continue
        if merged and isl(x) and isl(merged[-1]): merged[-1] += "\n" + x
        elif merged and short(x) and (short(merged[-1].split("\n")[-1]) and not merged[-1].startswith(("## ", "![", "- "))): merged[-1] += "\n" + x
        else: merged.append(x)
    paras = merged
    out[slug] = {"title": html.unescape(it.get("title", "")).replace(" ", " ").strip(), "date": nzdate(it.get("publishOn") or ""), "body": paras}
json.dump(out, open(sys.argv[2], "w"), ensure_ascii=False, indent=1)
print({k: len(v["body"]) for k, v in out.items()})
