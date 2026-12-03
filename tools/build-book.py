#!/usr/bin/env python3
"""Build the web edition of the novel into book/.

Sources:  book/text/NN_章名.txt (chapter text, blank-line paragraphs,
          ＊　＊　＊ scene breaks), book/meta.json, book/notes.json.
Output:   book/index.html, book/NN.html, book/notes.html.
Run:      python3 tools/build-book.py
"""
import hashlib, html, json, re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
BOOK = ROOT / 'book'
META = json.loads((BOOK / 'meta.json').read_text())
NOTES = json.loads((BOOK / 'notes.json').read_text())
BASE = META['base']
NUM = '一二三四五六七八九十'


def cn(n):
    if n <= 10:
        return NUM[n - 1]
    t, o = divmod(n, 10)
    return (NUM[t - 1] if t > 1 else '') + '十' + (NUM[o - 1] if o else '')


def ver(name):
    return hashlib.sha1((BOOK / name).read_bytes()).hexdigest()[:8]


def esc(s):
    return html.escape(s, quote=True)


# ---------- chapters ----------
chapters = []
for f in sorted((BOOK / 'text').glob('*.txt')):
    n = int(f.name[:2])
    blocks = f.read_text().strip().split('\n\n')
    head = blocks.pop(0).strip()
    title = head.split('　', 1)[1] if '　' in head else head
    chars = sum(len(re.sub(r'\s', '', b)) for b in blocks)
    chapters.append({'n': n, 'title': title, 'blocks': blocks, 'chars': chars})
assert [c['n'] for c in chapters] == list(range(1, len(chapters) + 1))
TOTAL = len(chapters)


def part_of(n):
    return [p for p in META['parts'] if p['first'] <= n][-1]


def body_html(blocks):
    out = []
    for b in blocks:
        b = b.strip()
        if b.replace('　', '').replace(' ', '') == '＊＊＊':
            out.append('<div class="brk" role="separator" aria-label="场景转换"><img src="assets/divider.svg" alt=""></div>')
            continue
        txt = '<br>'.join(esc(line) for line in b.split('\n'))
        cls = ' class="q"' if b.startswith('“') and b.endswith('”') and len(b) < 40 else ''
        out.append(f'<p{cls}>{txt}</p>')
    return '\n'.join(out)


CSS = f'book.css?v={ver("book.css")}'
JS = f'book.js?v={ver("book.js")}'
FONTS = ('<link rel="preconnect" href="https://fonts.googleapis.com">'
         '<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>'
         '<link href="https://fonts.googleapis.com/css2?family=Noto+Serif+SC:wght@400;600&display=swap" rel="stylesheet">')


def page(title, desc, path, body, cls, extra_head=''):
    url = BASE + path
    img = BASE + 'assets/og.jpg'
    return f'''<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{esc(title)}</title>
<meta name="description" content="{esc(desc)}">
<meta name="theme-color" content="#f6f4ee" media="(prefers-color-scheme: light)">
<meta name="theme-color" content="#101b25" media="(prefers-color-scheme: dark)">
<link rel="canonical" href="{url}">
<meta property="og:type" content="book">
<meta property="og:site_name" content="月色与雪色之外">
<meta property="og:title" content="{esc(title)}">
<meta property="og:description" content="{esc(desc)}">
<meta property="og:url" content="{url}">
<meta property="og:image" content="{img}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="{esc(title)}">
<meta name="twitter:description" content="{esc(desc)}">
<meta name="twitter:image" content="{img}">
<meta itemprop="name" content="{esc(title)}">
<meta itemprop="description" content="{esc(desc)}">
<meta itemprop="image" content="{img}">
<link rel="icon" href="assets/double-moon.svg" type="image/svg+xml">
{FONTS}
<link rel="stylesheet" href="{CSS}">
{extra_head}<script>try{{var s=localStorage.getItem('ms-size');if(s)document.documentElement.dataset.size=s}}catch(e){{}}</script>
</head>
<body class="{cls}">
{body}
<script src="{JS}" defer></script>
</body>
</html>
'''


def topbar(label, n=None):
    prog = '<div class="prog" aria-hidden="true"><i></i></div>' if n else ''
    pos = f'<span class="pos">{n} / {TOTAL}</span>' if n else ''
    return f'''<header class="bar">
  <a class="home" href="./">月色与雪色之外</a>
  <span class="where">{esc(label)}</span>
  <nav class="tools">{pos}<button type="button" class="size" data-d="-1" aria-label="缩小字号">A−</button><button type="button" class="size" data-d="1" aria-label="放大字号">A+</button><a href="./#toc">目录</a></nav>
  {prog}
</header>'''


def part_opener(p):
    return f'''<section class="opener" aria-label="{p['label']}　{esc(p['title'])}">
  <div class="strip" aria-hidden="true"><img class="moon" src="assets/moon-disc.webp" alt=""></div>
  <div class="num" aria-hidden="true">{p['n']}</div>
  <p class="plabel">{p['label']}</p>
  <h2>{esc(p['title'])}</h2>
  <p class="pdate">{esc(p['date'])}</p>
</section>'''


# ---------- chapter pages ----------
for c in chapters:
    n = c['n']
    p = part_of(n)
    obj = META['objects'][str(n)]
    obj_src = f'assets/{obj}.webp' if obj == 'sketch-and-pen' else f'assets/{obj}.svg'
    prev = chapters[n - 2] if n > 1 else None
    nxt = chapters[n] if n < TOTAL else None
    opener = part_opener(p) if p['first'] == n else ''
    nav = '<nav class="pager">'
    nav += (f'<a class="prev" href="{prev["n"]:02d}.html"><small>上一章</small>{esc(prev["title"])}</a>'
            if prev else '<a class="prev" href="./"><small>回到</small>封面与目录</a>')
    nav += (f'<a class="next" href="{nxt["n"]:02d}.html"><small>下一章</small>{esc(nxt["title"])}</a>'
            if nxt else '<a class="next" href="notes.html"><small>卷末</small>创作说明</a>')
    nav += '</nav>'
    mins = max(1, round(c['chars'] / 450))
    body = f'''{topbar(f"第{cn(n)}章　{c['title']}", n)}
<img class="leaf" src="assets/leaf-shadow.webp" alt="" aria-hidden="true">
<main class="chapter" data-ch="{n}">
{opener}
<div class="chead">
  <div class="emblem" aria-hidden="true"><img class="moon" src="assets/moon-disc.webp" alt=""><img class="obj obj-{obj}" src="{obj_src}" alt=""></div>
  <p class="kicker">{p['label']}<span>第{cn(n)}章</span></p>
  <h1>{esc(c['title'])}</h1>
  <p class="meta">约 {c['chars']:,} 字 · {mins} 分钟</p>
</div>
<article class="text">
{body_html(c['blocks'])}
</article>
<p class="fin">第{cn(n)}章完</p>
{nav}
</main>
<footer class="foot"><img src="assets/window-shadow.webp" alt="" aria-hidden="true" loading="lazy"><p>{esc(META['title'])} · {esc(META['author'])} 著</p></footer>'''
    desc = f"《{META['title']}》第{cn(n)}章。" + re.sub(r'\s+', '', ''.join(c['blocks']))[:60] + '……'
    (BOOK / f'{n:02d}.html').write_text(page(f"第{cn(n)}章 {c['title']} · {META['title']}", desc, f'{n:02d}.html', body, 'is-chapter'))

# ---------- index ----------
toc = []
for p in META['parts']:
    rows = []
    for c in chapters:
        if part_of(c['n']) is p:
            rows.append(f'<li><a href="{c["n"]:02d}.html"><span class="cn">第{cn(c["n"])}章</span><span class="ct">{esc(c["title"])}</span><span class="cm">{max(1, round(c["chars"] / 450))} 分钟</span></a></li>')
    toc.append(f'''<section class="part">
  <div class="phead"><span class="pn" aria-hidden="true">{p['n']}</span><div><p class="plabel">{p['label']} · {esc(p['date'])}</p><h3>{esc(p['title'])}</h3></div><i class="pstrip" aria-hidden="true"></i></div>
  <ol>{''.join(rows)}</ol>
</section>''')

total_chars = sum(c['chars'] for c in chapters)
index_body = f'''<img class="leaf" src="assets/leaf-shadow.webp" alt="" aria-hidden="true">
<main class="home-page">
<section class="hero">
  <div class="hero-text">
    <p class="kicker">半纪实小说<span>{esc(META['author'])} 著</span></p>
    <h1>月色与<br><span>雪色之外</span></h1>
    <img class="arc" src="assets/moon-arc.svg" alt="" aria-hidden="true">
    <p class="lede">一个新生和一位学姐，从一张校园卡开始的两年。五部，三十二章，约 {total_chars // 10000} 万字。</p>
    <div class="cta"><a class="btn primary" href="01.html">从第一章读起</a><a class="btn resume" href="#" hidden></a></div>
  </div>
  <figure class="cover"><img src="assets/cover.webp" width="640" height="960" alt="《月色与雪色之外》封面：灰蓝色的月亮、深蓝竖带与窗边的叶影"></figure>
</section>
<aside class="notice"><img src="assets/divider.svg" alt="" aria-hidden="true"><p>{esc(META['notice'])}</p></aside>
<section id="toc" class="toc" aria-label="目录">
<h2>目录</h2>
{''.join(toc)}
<p class="after"><a href="notes.html">卷末 · 创作说明</a></p>
</section>
</main>
<footer class="foot"><img src="assets/window-shadow.webp" alt="" aria-hidden="true" loading="lazy"><p>{esc(META['title'])} · {esc(META['author'])} 著</p></footer>'''
(BOOK / 'index.html').write_text(page(
    f"{META['title']} · {META['author']} 著",
    '半纪实小说。一个新生和一位学姐，从一张校园卡开始的两年。五部，三十二章。',
    '', index_body, 'is-home'))

# ---------- notes ----------
items = []
for x in NOTES:
    if x['kind'] == 'heading':
        items.append(f'<h3>{esc(x["text"])}</h3>')
    else:
        items.append(f'<p>{esc(x["text"])}</p>')
notes_body = f'''{topbar('卷末 · 创作说明')}
<img class="leaf" src="assets/leaf-shadow.webp" alt="" aria-hidden="true">
<main class="chapter notes">
<div class="chead"><p class="kicker">卷末</p><h1>创作说明</h1></div>
<article class="text plain">
<p class="lead">{esc(META['notice'])}</p>
<p class="lead">{esc(META['revision'])}</p>
{''.join(items)}
</article>
<nav class="pager"><a class="prev" href="{TOTAL:02d}.html"><small>上一章</small>{esc(chapters[-1]['title'])}</a><a class="next" href="./"><small>回到</small>封面与目录</a></nav>
</main>
<footer class="foot"><img src="assets/window-shadow.webp" alt="" aria-hidden="true" loading="lazy"><p>{esc(META['title'])} · {esc(META['author'])} 著</p></footer>'''
(BOOK / 'notes.html').write_text(page(f"创作说明 · {META['title']}", '《月色与雪色之外》卷末创作说明与版本说明。', 'notes.html', notes_body, 'is-chapter is-notes'))

print(f'built {TOTAL} chapters, {total_chars} chars')
