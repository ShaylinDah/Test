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
        self.out = []; self.buf = []; self.kind = None; self.link = None; self.list = []; self.skip = 0; self.imgs = set()
    def flush(self):
        t = "".join(self.buf)
        t = re.sub(r"[ \t ​]+", " ", t)
        t = "\n".join(l.strip() for l in t.split("\n")).strip()
        self.buf = []
        if not t: return
        if self.kind == "h": self.out.append("## " + t.replace("\n", " "))
        elif self.kind == "li": self.list.append("- " + t.replace("\n", " "))
        else: self.out.append(t)
    def end_list(self):
        if self.list: self.out.append("\n".join(self.list)); self.list = []
    def handle_starttag(self, tag, a):
        a = dict(a)
        if tag in ("script", "style", "noscript"): self.skip += 1; return
        if tag in ("p", "h1", "h2", "h3", "h4", "li", "blockquote", "pre", "figcaption"):
            self.flush(); self.kind = "h" if tag[0] == "h" and len(tag) == 2 else ("li" if tag == "li" else "p")
            if tag != "li": self.end_list()
        elif tag == "br": self.buf.append("\n")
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
        elif tag in ("ul", "ol"): self.flush(); self.end_list()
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
        if not self.skip: self.buf.append(d)
    def done(self):
        self.flush(); self.end_list(); return self.out

raw = json.load(open(sys.argv[1]))
out = {}
for slug, it in raw.items():
    p = P(); p.feed(it.get("body") or ""); paras = p.done()
    # Join a lone "- " list that got split, and drop empties.
    paras = [x for x in paras if x.strip()]
    out[slug] = {"title": html.unescape(it.get("title", "")).replace(" ", " ").strip(), "date": (it.get("publishOn") or "")[:10], "body": paras}
json.dump(out, open(sys.argv[2], "w"), ensure_ascii=False, indent=1)
print({k: len(v["body"]) for k, v in out.items()})
