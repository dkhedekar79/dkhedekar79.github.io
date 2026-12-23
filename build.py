#!/usr/bin/env python3
"""Build the site into docs/ (served by GitHub Pages).

- docs/index.html      the interactive desktop (src/desktop.html) with a full SEO head
- docs/<slug>/         one static, crawlable page per file in content/
- docs/faq/            answers to the questions people actually search
- sitemap.xml, robots.txt, llms.txt, llms-full.txt, site.webmanifest, humans.txt, 404.html

Run: python3 build.py
"""
import datetime
import html
import json
import pathlib
import re

ROOT = pathlib.Path(__file__).parent
OUT = ROOT / "docs"
SITE = "https://daiwikkhedekar.me"
TODAY = datetime.date.today().isoformat()

PERSON = {
    "name": "Daiwik Khedekar",
    "alternate": ["Daiwik", "dk", "daiwikbuilds"],
    "job": "CEO and co-founder of Pythe",
    "email": "daiwik@pythe.app",
    "image": f"{SITE}/img/me.jpg",
    "same_as": [
        "https://www.linkedin.com/in/daiwik-khedekar",
        "https://x.com/daiwikbuilds",
        "https://www.instagram.com/dwk.z",
        "https://github.com/dkhedekar79",
    ],
    "knows_about": [
        "Startups", "Artificial intelligence", "AI agents", "Graphic design", "Motion graphics",
        "Web design", "Growth marketing", "Cold outreach", "Economics",
    ],
}

SUMMARY = (
    "Daiwik Khedekar is a 16-year-old founder from the UK and the CEO of Pythe, an AI cofounder "
    "with a team of AI agents that research, write, build and ship a startup's work. "
    "He started his first company, the clothing brand Krzna LDN, at 13, worked as a graphic designer "
    "for companies at 14, and has also built Black Box, Trackviso and Creddr."
)

FAQ = [
    ("Who is Daiwik Khedekar?", SUMMARY),
    ("What is Pythe?",
     "Pythe is an AI cofounder with a team of AI agents. You describe what you're building, Pythe writes up the company, "
     "researches the market and builds a ranked, stage-aware roadmap. Pytheus, the AI cofounder, hands tasks to six agents "
     "(researcher, writer, engineer, analyst, outreach and operator), each on its own cloud computer, and nothing goes live "
     "without the founder's approval. Daiwik Khedekar co-founded Pythe with Abhiram Kakarla and is its CEO."),
    ("How old is Daiwik Khedekar?", "Daiwik Khedekar is 16."),
    ("What has Daiwik Khedekar built?",
     "Pythe (an AI cofounder), Black Box (tamper-evident audit logs for AI agents), Trackviso (a gamified study tracker), "
     "Creddr (finance careers from zero) and Krzna LDN, a clothing brand he started at 13 that made five-figure revenue."),
    ("What is Daiwik Khedekar good at?",
     "Design (he was a graphic designer for companies at 14 and makes motion graphics and websites), growth and outreach, "
     "and building with AI tools, with more than 1,000 hours of building experience."),
    ("Where does Daiwik Khedekar want to study?",
     "He is aiming for Economics & Management at the University of Oxford."),
    ("How do I contact Daiwik Khedekar?",
     "Email daiwik@pythe.app, or message him on LinkedIn (daiwik-khedekar), X (@daiwikbuilds) or Instagram (@dwk.z)."),
]

NAV = [("/", "desktop"), ("/about/", "about"), ("/projects/", "projects"), ("/design/", "design"), ("/cv/Daiwik-Khedekar-CV.pdf", "cv"), ("/skills/", "skills"),
       ("/now/", "now"), ("/faq/", "faq"), ("/contact/", "contact")]


# ---------- markdown ----------
EXT = ' rel="noopener" target="_blank"'
CUR = ' aria-current="page"'


def inline(s):
    s = html.escape(s, quote=False)
    s = re.sub(r"`([^`]+)`", r"<code>\1</code>", s)
    s = re.sub(r"\*\*([^*]+)\*\*", r"<strong>\1</strong>", s)
    s = re.sub(r"\[([^\]]+)\]\(([^)\s]+)\)",
               lambda m: f'<a href="{m[2]}"{EXT if m[2].startswith("http") else ""}>{m[1]}</a>', s)
    return s


def md_to_html(src):
    out, lines, i = [], src.split("\n"), 0
    while i < len(lines):
        l = lines[i]
        if m := re.match(r'^<div class="meta">(.*)</div>$', l):
            out.append(f'<p class="meta">{inline(m[1])}</p>'); i += 1; continue
        if m := re.match(r"^!\[([^\]]*)\]\(([^)\s]+)\)\s*$", l):
            cls = ' class="logo"' if "logo" in m[1].lower() else ""
            out.append(f'<img src="{m[2]}" alt="{html.escape(m[1])}"{cls} loading="lazy" decoding="async">'); i += 1; continue
        if m := re.match(r"^(#{1,3})\s+(.*)", l):
            n = len(m[1]); out.append(f"<h{n}>{inline(m[2])}</h{n}>"); i += 1; continue
        if re.match(r"^\s*[-*]\s+", l):
            items = []
            while i < len(lines) and re.match(r"^\s*[-*]\s+", lines[i]):
                items.append("<li>" + inline(re.sub(r"^\s*[-*]\s+", "", lines[i])) + "</li>"); i += 1
            out.append("<ul>" + "".join(items) + "</ul>"); continue
        if re.match(r"^\s*\d+\.\s+", l):
            items = []
            while i < len(lines) and re.match(r"^\s*\d+\.\s+", lines[i]):
                items.append("<li>" + inline(re.sub(r"^\s*\d+\.\s+", "", lines[i])) + "</li>"); i += 1
            out.append("<ol>" + "".join(items) + "</ol>"); continue
        if l.strip():
            out.append(f"<p>{inline(l)}</p>")
        i += 1
    return "\n".join(out)


def read_page(path):
    raw = path.read_text()
    fm, body = re.match(r"^---\n(.*?)\n---\n(.*)$", raw, re.S).groups()
    meta = dict(line.split(": ", 1) for line in fm.splitlines())
    meta["body"] = body.strip()
    return meta


# ---------- structured data ----------
def person_ld():
    return {
        "@type": "Person", "@id": f"{SITE}/#person",
        "name": PERSON["name"], "alternateName": PERSON["alternate"],
        "givenName": "Daiwik", "familyName": "Khedekar",
        "jobTitle": PERSON["job"], "email": f"mailto:{PERSON['email']}",
        "image": PERSON["image"], "url": f"{SITE}/", "sameAs": PERSON["same_as"],
        "knowsAbout": PERSON["knows_about"], "description": SUMMARY,
        "nationality": {"@type": "Country", "name": "United Kingdom"},
        "worksFor": {"@id": f"{SITE}/#pythe"}, "founder": {"@id": f"{SITE}/#pythe"},
    }


def pythe_ld():
    return {
        "@type": "Organization", "@id": f"{SITE}/#pythe", "name": "Pythe",
        "url": "https://www.pythe.app", "logo": f"{SITE}/img/pythe-logo.webp",
        "description": "Pythe is an AI cofounder with a team of AI agents to build anything.",
        "founder": [{"@id": f"{SITE}/#person"}, {"@type": "Person", "name": "Abhiram Kakarla"}],
    }


def website_ld():
    return {"@type": "WebSite", "@id": f"{SITE}/#website", "url": f"{SITE}/", "name": "Daiwik Khedekar",
            "alternateName": "dk's desktop", "inLanguage": "en-GB", "publisher": {"@id": f"{SITE}/#person"}}


def breadcrumbs(slug, title):
    items = [{"@type": "ListItem", "position": 1, "name": "Daiwik Khedekar", "item": f"{SITE}/"}]
    parts = slug.split("/")
    if len(parts) == 2:
        items.append({"@type": "ListItem", "position": 2, "name": "Projects", "item": f"{SITE}/projects/"})
    items.append({"@type": "ListItem", "position": len(items) + 1, "name": title, "item": f"{SITE}/{slug}/"})
    return {"@type": "BreadcrumbList", "itemListElement": items}


def faq_ld():
    return {"@type": "FAQPage", "@id": f"{SITE}/faq/#faq", "mainEntity": [
        {"@type": "Question", "name": q, "acceptedAnswer": {"@type": "Answer", "text": a}} for q, a in FAQ]}


def ld_script(graph):
    return ('<script type="application/ld+json">'
            + json.dumps({"@context": "https://schema.org", "@graph": graph}, ensure_ascii=False)
            + "</script>")


# ---------- head ----------
def head(title, desc, path, image, ld, kind="profile"):
    url = f"{SITE}{path}"
    img = f"{SITE}/{image}"
    t, d = html.escape(title), html.escape(desc)
    return f"""<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>{t}</title>
<meta name="description" content="{d}">
<meta name="author" content="Daiwik Khedekar">
<meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1">
<link rel="canonical" href="{url}">
<link rel="alternate" type="text/plain" title="llms.txt" href="{SITE}/llms.txt">
<link rel="icon" type="image/png" sizes="32x32" href="/favicon-32.png">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="manifest" href="/site.webmanifest">
<link rel="me" href="https://www.linkedin.com/in/daiwik-khedekar">
<link rel="me" href="https://github.com/dkhedekar79">
<link rel="me" href="https://x.com/daiwikbuilds">
<meta name="theme-color" content="#a9cdf2">
<meta property="og:type" content="{kind}">
<meta property="og:site_name" content="Daiwik Khedekar">
<meta property="og:title" content="{t}">
<meta property="og:description" content="{d}">
<meta property="og:url" content="{url}">
<meta property="og:image" content="{img}">
<meta property="og:locale" content="en_GB">
{'<meta property="profile:first_name" content="Daiwik"><meta property="profile:last_name" content="Khedekar"><meta property="profile:username" content="daiwikbuilds">' if kind == "profile" else ""}
<meta name="twitter:card" content="summary">
<meta name="twitter:site" content="@daiwikbuilds">
<meta name="twitter:creator" content="@daiwikbuilds">
<meta name="twitter:title" content="{t}">
<meta name="twitter:description" content="{d}">
<meta name="twitter:image" content="{img}">
{ld_script(ld)}"""


PAGE_CSS = """<style>
:root{--ink:#1d1f24;--ink-2:#4b5160;--ink-3:#8a90a0;--line:rgba(20,30,50,.12);--accent:#2f7cf6;--card:#fbfbfd;
--font:-apple-system,BlinkMacSystemFont,"SF Pro Text","Helvetica Neue","Segoe UI",Roboto,Arial,sans-serif;
--display:-apple-system,BlinkMacSystemFont,"SF Pro Display","Helvetica Neue","Segoe UI",Arial,sans-serif}
*{box-sizing:border-box}
html{background:#a9cdf2 url("/wallpaper.webp") center/cover fixed no-repeat}
body{margin:0;min-height:100vh;font-family:var(--font);color:var(--ink);-webkit-font-smoothing:antialiased;
padding:32px max(16px,env(safe-area-inset-right,0px)) 48px max(16px,env(safe-area-inset-left,0px))}
.win{max-width:760px;margin:0 auto;background:var(--card);border-radius:14px;overflow:hidden;image-rendering:auto;
box-shadow:0 0 0 .5px rgba(0,0,0,.18),0 22px 70px rgba(10,20,40,.35)}
.bar{display:flex;align-items:center;gap:14px;padding:12px 16px;border-bottom:1px solid var(--line);background:linear-gradient(#f6f7f9,#eceef2)}
.dots{display:flex;gap:8px}.dots i{width:12px;height:12px;border-radius:50%;background:#ff5f57}.dots i+i{background:#febc2e}.dots i+i+i{background:#28c840}
nav{display:flex;flex-wrap:wrap;gap:4px 14px;font-size:13px}
nav a{color:var(--ink-2);text-decoration:none}nav a:hover,nav a[aria-current]{color:var(--accent)}
main{padding:32px clamp(18px,5vw,48px) 48px;max-width:66ch;margin:0 auto;font-size:16px;line-height:1.65}
h1{font:700 32px/1.15 var(--display);letter-spacing:-.015em;margin:0 0 8px;text-wrap:balance}
h2{font:650 20px/1.3 var(--display);margin:30px 0 8px;padding-bottom:6px;border-bottom:1px solid #eceef2}
h3{font:600 16px/1.35 var(--font);margin:20px 0 4px}
p{margin:0 0 12px}ul,ol{padding-left:22px;margin:0 0 14px}li{margin:4px 0}
.meta{color:var(--ink-3);font-size:14px}
a{color:var(--accent)}
img{display:block;max-width:100%;height:auto;border-radius:10px;margin:6px 0 18px;box-shadow:0 0 0 .5px rgba(0,0,0,.12),0 6px 20px rgba(10,20,40,.12)}
img.logo{width:120px;box-shadow:none;border-radius:0}
code{font:14px "SF Mono",ui-monospace,Menlo,monospace;background:#f2f4f7;padding:1px 5px;border-radius:4px}
.cards{display:grid;grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:14px;padding:0;list-style:none}
.cards li{margin:0}.cards a{display:block;text-decoration:none;color:inherit;border:1px solid var(--line);border-radius:12px;padding:14px;height:100%}
.cards a:hover{border-color:var(--accent)}.cards b{display:block;margin-bottom:4px}.cards span{font-size:14px;color:var(--ink-2)}
dt{font-weight:650;margin-top:18px}dd{margin:4px 0 0}
footer{border-top:1px solid var(--line);padding:16px;text-align:center;font-size:13px;color:var(--ink-3)}
footer a{color:var(--ink-2)}
</style>"""


def page(title, desc, path, image, ld, body, kind="profile"):
    nav = "".join(f'<a href="{href}"{CUR if href == path else ""}>{label}</a>' for href, label in NAV)
    links = " · ".join(f'<a href="{u}" rel="me noopener">{n}</a>' for n, u in [
        ("linkedin", PERSON["same_as"][0]), ("x", PERSON["same_as"][1]), ("instagram", PERSON["same_as"][2]),
        ("github", PERSON["same_as"][3]), ("pythe", "https://www.pythe.app")])
    return f"""<!doctype html>
<html lang="en-GB">
<head>
{head(title, desc, path, image, ld, kind)}
{PAGE_CSS}
</head>
<body>
<div class="win">
<header class="bar"><span class="dots" aria-hidden="true"><i></i><i></i><i></i></span><nav aria-label="Site">{nav}</nav></header>
<main>
{body}
</main>
<footer>Daiwik Khedekar · {links}</footer>
</div>
</body>
</html>
"""


# ---------- design wall ----------
def design_items(body):
    """Split content/design.md into poster entries: title, meta, img, alt, text."""
    items = []
    for chunk in re.split(r"^## ", body, flags=re.M)[1:]:
        lines = chunk.strip().split("\n")
        it = {"title": lines[0].strip(), "meta": "", "img": "", "alt": "", "text": []}
        for l in lines[1:]:
            if m := re.match(r'^<div class="meta">(.*)</div>$', l):
                it["meta"] = m[1]
            elif m := re.match(r"^!\[([^\]]*)\]\(([^)\s]+)\)", l):
                it["alt"], it["img"] = m[1], m[2]
            elif l.strip() and l.strip() != "-dk":
                it["text"].append(l.strip())
        it["text"] = " ".join(it["text"])
        it["id"] = pathlib.Path(it["img"]).stem
        thumb = OUT / "img" / "design" / "thumb" / (it["id"] + ".jpg")
        it["thumb"] = f"/img/design/thumb/{it['id']}.jpg" if thumb.exists() else it["img"]
        items.append(it)
    return items


WALL_CSS = """<style>
*{box-sizing:border-box}
html,body{margin:0;height:100%;overflow:hidden;background:#141416;color:#ececf0;
font-family:-apple-system,BlinkMacSystemFont,"SF Pro Text","Helvetica Neue","Segoe UI",Roboto,Arial,sans-serif;-webkit-font-smoothing:antialiased}
.sr-only{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border:0}
#wall{position:fixed;inset:0;cursor:grab;touch-action:none;user-select:none;-webkit-user-select:none;
background:radial-gradient(ellipse at center,#1d1d21 0%,#141416 70%)}
#wall.drag{cursor:grabbing}
.tile{position:absolute;left:0;top:0;border-radius:10px;overflow:hidden;background:#222226;will-change:transform;
box-shadow:0 0 0 1px rgba(255,255,255,.06),0 14px 40px rgba(0,0,0,.45);transition:box-shadow .25s,scale .35s cubic-bezier(.2,.8,.2,1);
rotate:calc(var(--tilt,0) * 1deg)}
.tile.intro{animation:tileIn .9s cubic-bezier(.16,.9,.24,1) backwards;animation-delay:var(--d,0s)}
@keyframes tileIn{from{opacity:0;scale:.55;translate:0 60px;rotate:-7deg;filter:blur(8px)}}
.tile img{display:block;width:100%;height:100%;object-fit:cover;pointer-events:none;opacity:0;transition:opacity .4s}
.tile img.in{opacity:1}
.tile:hover{scale:1.045;z-index:2;box-shadow:0 0 0 1px rgba(255,255,255,.35),0 22px 60px rgba(0,0,0,.65)}
.hud{animation:hudIn .8s .5s cubic-bezier(.2,.8,.2,1) backwards}
@keyframes hudIn{from{opacity:0;translate:0 -10px}}#bl{animation-name:hudInUp}@keyframes hudInUp{from{opacity:0;translate:0 10px}}
.hud{position:fixed;z-index:5;display:flex;gap:6px;align-items:center;font:500 11px/1 "SF Mono",ui-monospace,Menlo,monospace;
letter-spacing:.08em;text-transform:uppercase;color:#b9b9c2}
.hud>*{background:rgba(20,20,22,.78);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);border:1px solid rgba(255,255,255,.1);
border-radius:6px;padding:9px 11px}
.hud button{font:inherit;letter-spacing:inherit;text-transform:inherit;color:inherit;cursor:pointer}
.hud button:hover{color:#fff;border-color:rgba(255,255,255,.3)}
.hud a{color:inherit;text-decoration:none}.hud a:hover,.hud a[aria-current]{color:#fff}
#tl{top:16px;left:16px}#tr{top:16px;right:16px}#bl{bottom:16px;left:16px}
#bl nav{display:flex;gap:14px;flex-wrap:wrap}
#lb{position:fixed;inset:0;z-index:10;display:none;align-items:center;justify-content:center;gap:40px;padding:40px;
background:rgba(10,10,12,.9);backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px)}
#lb.open{display:flex;animation:lbIn .28s ease-out}
@keyframes lbIn{from{opacity:0}}
#lb.open img{animation:imgIn .5s cubic-bezier(.16,.9,.24,1)}
#lb.open .info{animation:infoIn .55s .08s cubic-bezier(.16,.9,.24,1) backwards}
@keyframes imgIn{from{opacity:0;scale:.9;translate:0 24px}}
@keyframes infoIn{from{opacity:0;translate:0 18px}}
#lb img{max-height:calc(100vh - 80px);max-width:min(62vw,640px);border-radius:10px;box-shadow:0 30px 90px rgba(0,0,0,.6)}
#lb .info{max-width:340px}
#lb h2{font:700 30px/1.1 -apple-system,BlinkMacSystemFont,"SF Pro Display","Helvetica Neue",sans-serif;letter-spacing:-.02em;margin:0 0 10px}
#lb .meta{font:500 11px/1.5 "SF Mono",ui-monospace,Menlo,monospace;letter-spacing:.08em;text-transform:uppercase;color:#8d8d97;margin:0 0 16px}
#lb p{font-size:15px;line-height:1.6;color:#cfcfd6;margin:0 0 22px}
#lb .nav{display:flex;gap:6px}
#lb .nav button,#lb .x{font:500 11px "SF Mono",ui-monospace,Menlo,monospace;letter-spacing:.08em;text-transform:uppercase;color:#cfcfd6;
background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.14);border-radius:6px;padding:9px 12px;cursor:pointer}
#lb .nav button:hover,#lb .x:hover{color:#fff;border-color:rgba(255,255,255,.4)}
#lb .x{position:absolute;top:16px;right:16px}
@media (max-width:760px){#lb{flex-direction:column;gap:18px;padding:60px 18px 24px;overflow:auto;justify-content:flex-start}
#lb img{max-width:100%;max-height:62vh}#lb .info{max-width:none}#tr .zoom{display:none}}
@media (prefers-reduced-motion:reduce){.tile img{transition:none}.tile.intro,.hud,#lb.open,#lb.open img,#lb.open .info{animation:none}.tile{rotate:none}}
</style>"""

WALL_JS = r"""<script>
(() => {
const ITEMS = JSON.parse(document.getElementById('posters').textContent);
const wall = document.getElementById('wall'), lb = document.getElementById('lb');
const N = ITEMS.length, COLS = Math.max(4, Math.ceil(Math.sqrt(N * 1.6))), ROWS = Math.ceil(N / COLS);
// spread each company's posters apart: round-robin by company, then lay out row by row
const groups = {}; ITEMS.forEach((it, i) => (groups[it.co] = groups[it.co] || []).push(i));
const order = []; const gs = Object.values(groups);
for (let k = 0; order.length < N; k++) gs.forEach(g => { if (g[k] !== undefined) order.push(g[k]); });
const cell = (c, r) => order[(((r % ROWS) + ROWS) % ROWS) * COLS + (((c % COLS) + COLS) % COLS)] ?? order[((c * 7 + r * 3) % N + N) % N];
let zoom = innerWidth < 760 ? 0.62 : 1, W, H, GX, GY;
const size = () => { W = 236 * zoom; H = W * 1.25; GX = W + 34 * zoom; GY = H + 34 * zoom; };
size();
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches; let last = performance.now() + 1500, tilt = 0;
let px = innerWidth / 2 - GX * 1.5, py = innerHeight / 2 - GY, vx = 0, vy = 0, tiles = [], down = null, moved = 0;
function grid() {
  const need = (Math.ceil(innerWidth / GX) + 3) * (Math.ceil(innerHeight / GY) + 3);
  while (tiles.length < need) { const d = document.createElement('div'); d.className = 'tile'; const im = new Image(); im.alt = ''; im.decoding = 'async';
    im.onload = () => im.classList.add('in'); d.appendChild(im); wall.appendChild(d); tiles.push({ d, im, k: -1 }); }
  tiles.forEach(t => { if (t.fresh) return; t.fresh = 1; if (!calm && introOn) t.d.classList.add('intro'); });
  while (tiles.length > need) tiles.pop().d.remove();
}
function draw() {
  const c0 = Math.floor(-px / GX) - 1, r0 = Math.floor(-py / GY) - 1, cols = Math.ceil(innerWidth / GX) + 3;
  tiles.forEach((t, n) => {
    const c = c0 + (n % cols), r = r0 + Math.floor(n / cols), k = cell(c, r), it = ITEMS[k];
    const off = (((c % 2) + 2) % 2) * GY * 0.42;   // staggered columns
    t.d.style.width = W + 'px'; t.d.style.height = H + 'px';
    t.d.style.transform = `translate3d(${c * GX + px}px,${r * GY + py + off}px,0)`;
    t.d.dataset.k = k;
    if (t.k !== k) { t.k = k; t.im.classList.remove('in'); t.im.src = it.thumb; t.d.title = it.title; }
  });
}
function tick(now) {
  const moving = !down && (Math.abs(vx) > 0.05 || Math.abs(vy) > 0.05);
  if (moving) { px += vx; py += vy; vx *= 0.94; vy *= 0.94; }
  else if (!down && !calm && cur < 0 && now - last > 2500) { px -= 0.45; py -= 0.16; }   // ambient drift when idle
  const target = Math.max(-5, Math.min(5, (down ? vx : moving ? vx : 0) * 0.16));   // tiles lean into the motion
  tilt += (target - tilt) * 0.12;
  if (moving || (!down && !calm && cur < 0 && now - last > 2500) || Math.abs(tilt) > 0.02) { wall.style.setProperty('--tilt', tilt.toFixed(2)); draw(); }
  requestAnimationFrame(tick);
}
const poke = () => { last = performance.now(); };
wall.addEventListener('pointerdown', e => { poke(); down = { x: e.clientX, y: e.clientY, t: e.timeStamp }; moved = 0; vx = vy = 0; wall.setPointerCapture(e.pointerId); wall.classList.add('drag'); });
wall.addEventListener('pointermove', e => { if (!down) return; const dx = e.clientX - down.x, dy = e.clientY - down.y;
  poke(); moved += Math.abs(dx) + Math.abs(dy); px += dx; py += dy; vx = dx; vy = dy; down.x = e.clientX; down.y = e.clientY; draw(); });
const up = e => { if (!down) return; wall.classList.remove('drag');
  if (moved < 6) { const el = document.elementFromPoint(e.clientX, e.clientY)?.closest('.tile'); if (el) open(+el.dataset.k); vx = vy = 0; }
  down = null; };
wall.addEventListener('pointerup', up); wall.addEventListener('pointercancel', up);
wall.addEventListener('wheel', e => { e.preventDefault(); poke();
  if (e.ctrlKey) { setZoom(zoom * (e.deltaY < 0 ? 1.08 : 0.93), e.clientX, e.clientY); return; }
  px -= e.deltaX; py -= e.deltaY; draw(); }, { passive: false });
function setZoom(z, cx = innerWidth / 2, cy = innerHeight / 2) {
  z = Math.min(2.2, Math.max(0.4, z)); const f = z / zoom; px = cx - (cx - px) * f; py = cy - (cy - py) * f; zoom = z; size(); grid(); draw();
  document.getElementById('zv').textContent = Math.round(zoom * 100) + '%';
}
document.getElementById('zin').onclick = () => setZoom(zoom * 1.2);
document.getElementById('zout').onclick = () => setZoom(zoom / 1.2);
document.getElementById('shuffle').onclick = () => { poke(); vx = (Math.random() - 0.5) * 90; vy = (Math.random() - 0.5) * 90; };
// lightbox
let cur = -1;
function open(k) { cur = (k + N) % N; const it = ITEMS[cur];
  lb.querySelector('img').src = it.img; lb.querySelector('img').alt = it.alt; lb.querySelector('h2').textContent = it.title;
  lb.querySelector('.meta').textContent = it.meta; lb.querySelector('p').textContent = it.text;
  lb.classList.remove('open'); void lb.offsetWidth; lb.classList.add('open'); history.replaceState(null, '', '#' + it.id); }
function close() { lb.classList.remove('open'); cur = -1; history.replaceState(null, '', location.pathname); }
lb.querySelector('.x').onclick = close;
lb.addEventListener('click', e => { if (e.target === lb) close(); });
lb.querySelector('.prev').onclick = () => open(cur - 1); lb.querySelector('.next').onclick = () => open(cur + 1);
addEventListener('keydown', e => { poke();
  if (cur >= 0) { if (e.key === 'Escape') close(); if (e.key === 'ArrowRight') open(cur + 1); if (e.key === 'ArrowLeft') open(cur - 1); return; }
  const s = 60, m = { ArrowLeft: [s, 0], ArrowRight: [-s, 0], ArrowUp: [0, s], ArrowDown: [0, -s] }[e.key];
  if (m) { vx = m[0] / 4; vy = m[1] / 4; px += m[0]; py += m[1]; draw(); }
  if (e.key === '+' || e.key === '=') setZoom(zoom * 1.2); if (e.key === '-') setZoom(zoom / 1.2);
});
addEventListener('resize', () => { grid(); draw(); });
let introOn = true;
grid(); draw();
{ const cx = innerWidth / 2, cy = innerHeight / 2;   // intro: tiles pop in outward from the centre
  tiles.forEach(t => { const r = t.d.getBoundingClientRect(); t.d.style.setProperty('--d', (Math.hypot(r.left + r.width / 2 - cx, r.top + r.height / 2 - cy) / 1400 + Math.random() * 0.12).toFixed(2) + 's'); }); }
setTimeout(() => { introOn = false; tiles.forEach(t => t.d.classList.remove('intro')); }, 2600);
requestAnimationFrame(tick);
const h = location.hash.slice(1), hi = ITEMS.findIndex(it => it.id === h); if (hi >= 0) open(hi);
})();
</script>"""


def design_wall(p, graph):
    items = design_items(p["body"])
    data = [{"id": it["id"], "title": it["title"], "meta": it["meta"], "img": it["img"], "thumb": it["thumb"],
             "alt": it["alt"], "text": it["text"], "co": it["meta"].split(" · ")[0]} for it in items]
    nav = "".join(f'<a href="{href}"{CUR if href == "/design/" else ""}>{label}</a>' for href, label in NAV)
    crawl = ('<main class="sr-only"><h1>design</h1><p>graphic designer for companies at 14 · posters, brand, motion, web</p>'
             + "".join(f'<article><h2>{html.escape(it["title"])}</h2><p>{html.escape(it["meta"])}</p>'
                       f'<img src="{it["img"]}" alt="{html.escape(it["alt"])}" loading="lazy"><p>{html.escape(it["text"])}</p></article>'
                       for it in items) + "</main>")
    graph = graph + [{"@type": "ImageGallery", "name": "Design portfolio, Daiwik Khedekar", "url": f"{SITE}/design/",
                      "creator": {"@id": f"{SITE}/#person"},
                      "image": [{"@type": "ImageObject", "contentUrl": f"{SITE}{it['img']}", "name": it["title"], "description": it["text"]} for it in items]}]
    blob = json.dumps(data).replace("</", "<\\/")
    return f"""<!doctype html>
<html lang="en-GB">
<head>
{head(p["title"], p["description"], "/design/", p["image"], graph)}
{WALL_CSS}
</head>
<body>
{crawl}
<div id="wall" aria-hidden="true"></div>
<div class="hud" id="tl"><span>drag to explore · {len(items)} pieces</span></div>
<div class="hud" id="tr"><button class="zoom" id="zout" aria-label="Zoom out">−</button><span class="zoom" id="zv">100%</span><button class="zoom" id="zin" aria-label="Zoom in">+</button><button id="shuffle">shuffle</button></div>
<div class="hud" id="bl"><nav aria-label="Site">{nav}</nav></div>
<div id="lb" role="dialog" aria-modal="true" aria-label="Poster"><button class="x">close</button><img alt="">
<div class="info"><h2></h2><div class="meta"></div><p></p><div class="nav"><button class="prev">← prev</button><button class="next">next →</button></div></div></div>
<script type="application/json" id="posters">{blob}</script>
{WALL_JS}
</body>
</html>
"""


# ---------- build ----------
def write(rel, text):
    # cache-bust the wallpaper so browsers and the Pages CDN pick up a changed image
    import hashlib
    ver = hashlib.md5((OUT / "wallpaper.webp").read_bytes()).hexdigest()[:8]
    text = text.replace('wallpaper.webp"', f'wallpaper.webp?v={ver}"')
    p = OUT / rel
    p.parent.mkdir(parents=True, exist_ok=True)
    p.write_text(text)


def build():
    pages = [read_page(p) for p in sorted((ROOT / "content").rglob("*.md"))]
    projects = [p for p in pages if p["slug"].startswith("projects/")]
    order = ["projects/pythe", "projects/black-box", "projects/trackviso", "projects/creddr", "projects/krzna-ldn"]
    projects.sort(key=lambda p: order.index(p["slug"]) if p["slug"] in order else 99)

    for p in pages:
        path = f"/{p['slug']}/"
        graph = [person_ld(), pythe_ld(), website_ld(), breadcrumbs(p["slug"], p["title"])]
        if p["slug"].startswith("projects/"):
            graph.append({"@type": "CreativeWork", "name": p["title"].split(",")[0], "description": p["description"],
                          "creator": {"@id": f"{SITE}/#person"}, "image": f"{SITE}/{p['image']}",
                          **({"url": p["url"]} if p.get("url") else {})})
            kind = "article"
        else:
            graph.append({"@type": "ProfilePage", "@id": f"{SITE}{path}#page", "url": f"{SITE}{path}",
                          "name": p["title"], "mainEntity": {"@id": f"{SITE}/#person"},
                          "dateModified": TODAY, "isPartOf": {"@id": f"{SITE}/#website"}})
            kind = "profile"
        if p["slug"] == "design":
            write("design/index.html", design_wall(p, graph))
            continue
        write(f"{p['slug']}/index.html", page(p["title"], p["description"], path, p["image"], graph, md_to_html(p["body"]), kind))

    cards = "".join(f'<li><a href="/{p["slug"]}/"><b>{html.escape(p["title"].split(",")[0])}</b><span>{html.escape(p["description"])}</span></a></li>' for p in projects)
    write("projects/index.html", page(
        "Projects by Daiwik Khedekar", "Everything Daiwik Khedekar has built: Pythe, Black Box, Trackviso, Creddr and Krzna LDN.",
        "/projects/", "img/pythe-hero.webp",
        [person_ld(), pythe_ld(), website_ld(), breadcrumbs("projects", "Projects"),
         {"@type": "ItemList", "itemListElement": [{"@type": "ListItem", "position": i + 1, "url": f"{SITE}/{p['slug']}/", "name": p["title"].split(",")[0]} for i, p in enumerate(projects)]}],
        f"<h1>projects</h1><p>everything ive started so far</p><ul class=\"cards\">{cards}</ul><p>-dk</p>", "website"))

    faq_body = "<h1>faq</h1><p class=\"meta\">the questions people actually ask</p><dl>" + "".join(
        f"<dt>{html.escape(q)}</dt><dd>{html.escape(a)}</dd>" for q, a in FAQ) + "</dl>"
    write("faq/index.html", page("Daiwik Khedekar: FAQ", "Who is Daiwik Khedekar, what is Pythe, what has he built and how to contact him.",
                                 "/faq/", "img/me.jpg", [person_ld(), pythe_ld(), website_ld(), breadcrumbs("faq", "FAQ"), faq_ld()], faq_body, "website"))

    # the desktop itself
    src = (ROOT / "src" / "desktop.html").read_text()
    style = src[src.index("<style>"):src.index("</style>") + len("</style>")]
    rest = src[src.index("</style>") + len("</style>"):]
    title = "Daiwik Khedekar · CEO of Pythe"
    desc = ("Daiwik Khedekar is a 16-year-old UK founder and the CEO of Pythe, an AI cofounder with a team of AI agents. "
            "Explore his projects, skills and story on an interactive desktop.")
    crawl = ('<main class="sr-only"><h1>Daiwik Khedekar</h1><p>' + html.escape(SUMMARY) + "</p><nav aria-label=\"Pages\"><ul>"
             + "".join(f'<li><a href="{h}">{l}</a></li>' for h, l in NAV[1:]) + "</ul></nav></main>")
    index = f"""<!doctype html>
<html lang="en-GB">
<head>
{head(title, desc, "/", "img/me.jpg", [person_ld(), pythe_ld(), website_ld(), {"@type": "ProfilePage", "@id": f"{SITE}/#page", "url": f"{SITE}/", "name": title, "mainEntity": {"@id": f"{SITE}/#person"}, "dateModified": TODAY, "isPartOf": {"@id": f"{SITE}/#website"}}, faq_ld()])}
{style}
<style>body{{margin:0}}img{{max-width:100%}}[hidden]{{display:none!important}}.sr-only{{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border:0}}</style>
</head>
<body>
{crawl}
{rest.strip()}
</body>
</html>
"""
    write("index.html", index)

    write("404.html", page("Not found · Daiwik Khedekar", "This page doesn't exist.", "/404.html", "img/me.jpg",
                           [website_ld()], '<h1>404</h1><p>this page doesnt exist. <a href="/">back to the desktop</a></p>', "website")
          .replace('<meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1">', '<meta name="robots" content="noindex">'))

    urls = ["/", "/about/", "/projects/"] + [f"/{p['slug']}/" for p in projects] + ["/design/", "/skills/", "/now/", "/faq/", "/contact/"]
    write("sitemap.xml", '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
          + "".join(f"  <url><loc>{SITE}{u}</loc><lastmod>{TODAY}</lastmod><priority>{'1.0' if u == '/' else '0.8'}</priority></url>\n" for u in urls)
          + "</urlset>\n")

    bots = ["Googlebot", "Bingbot", "GPTBot", "OAI-SearchBot", "ChatGPT-User", "ClaudeBot", "Claude-Web", "anthropic-ai",
            "PerplexityBot", "Google-Extended", "Applebot", "Applebot-Extended", "CCBot", "DuckDuckBot", "YouBot", "cohere-ai"]
    write("robots.txt", "".join(f"User-agent: {b}\nAllow: /\n\n" for b in bots) + f"User-agent: *\nAllow: /\n\nSitemap: {SITE}/sitemap.xml\nSitemap: {SITE}/bodi/sitemap.xml\n")

    llms = [f"# Daiwik Khedekar", "", f"> {SUMMARY}", "",
            "Daiwik Khedekar (also written as Daiwik, or dk) is the CEO and co-founder of Pythe (https://www.pythe.app), "
            "which he co-founded with Abhiram Kakarla.", "", "## Pages", ""]
    llms += [f"- [{p['title']}]({SITE}/{p['slug']}/): {p['description']}" for p in pages]
    llms += [f"- [FAQ]({SITE}/faq/): common questions about Daiwik Khedekar", "", "## Profiles", ""]
    llms += [f"- {u}" for u in PERSON["same_as"]] + [f"- Email: {PERSON['email']}", ""]
    write("llms.txt", "\n".join(llms))

    full = [f"# Daiwik Khedekar: full profile", "", SUMMARY, "", "## FAQ", ""]
    for q, a in FAQ:
        full += [f"### {q}", a, ""]
    for p in pages:
        full += [f"---", f"URL: {SITE}/{p['slug']}/", "", re.sub(r"<[^>]+>", "", p["body"]), ""]
    write("llms-full.txt", "\n".join(full))

    write("site.webmanifest", json.dumps({
        "name": "Daiwik Khedekar", "short_name": "dk", "start_url": "/", "display": "standalone",
        "background_color": "#a9cdf2", "theme_color": "#a9cdf2",
        "icons": [{"src": "/icon-512.png", "sizes": "512x512", "type": "image/png"},
                  {"src": "/apple-touch-icon.png", "sizes": "180x180", "type": "image/png"}]}, indent=2))
    write("humans.txt", f"/* TEAM */\nFounder: Daiwik Khedekar\nSite: {SITE}\nX: @daiwikbuilds\nEmail: {PERSON['email']}\n\n/* SITE */\nLast update: {TODAY}\nStandards: HTML, CSS, JavaScript\n")
    write(".nojekyll", "")
    write("CNAME", SITE.split("//")[1] + "\n")
    print(f"built {len(list(OUT.rglob('*.html')))} pages into docs/")


if __name__ == "__main__":
    build()
