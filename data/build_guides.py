#!/usr/bin/env python3
"""Builds static destination guides in guides/ from places.js and events.js.

Run after build_places.py:  python3 data/build_guides.py
Static pages (not built in the browser) so search engines can read every guide.
To add Jeff and Debbye's own words to a guide, put them in TIPS below, keyed by the place name.
"""
import html, json, math, os, re

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.join(HERE, '..')
OUT = os.path.join(ROOT, 'guides')

# Their own tips, shown in a "Jeff and Debbye's tips" box. Leave empty until they write them.
TIPS = {
    # 'Door County': ['Go midweek in fall for the colors without the crowds.', '...'],
}

# Header photo for a guide, keyed by the place name. Values are classes in styles.css (ph-waterpark, ph-couple, ph-dragon);
# photos live in images/road-*.jpg. Add a new one by dropping in a photo and a matching .ph-* class.
PHOTOS = {
    'Wisconsin Dells': 'ph-jetboat',
    'Kalahari Resort': 'ph-indoorpark',
    'Custer State Park': 'ph-sylvanlake',
    'Dells resorts and unique stays': 'ph-dragonstatue',
}
INDEX_PHOTO = 'ph-indoorpark'

TAGS = {'outdoors': 'Outdoors and hikes', 'water': 'On the water', 'art': 'Art', 'food': 'Food and treats',
        'quirky': 'Quirky and one-of-a-kind', 'history': 'History and museums', 'family': 'Bringing the grandkids',
        'smalltown': 'Small-town charm', 'shopping': 'Shopping', 'indoor': 'Rainy days', 'free': 'Free or cheap fun',
        'splurge': 'A special splurge'}
WINTER = re.compile(r'christmas|winter|snow|santa|holiday|lights|krampus|birkebeiner|nutcracker', re.I)
SUMMER = re.compile(r'waterpark|slide|boat|cruise|dune|beach|island', re.I)


def load_js_array(path, var):
    src = open(path, encoding='utf-8').read()
    m = re.search(r'window\.' + var + r'\s*=\s*(\[.*?\]);', src, re.S)
    return json.loads(m.group(1))


def slug(s):
    return re.sub(r'[^a-z0-9]+', '-', s.lower().replace('&', 'and').replace("'", '')).strip('-')


def km(a, b):
    la1, lo1, la2, lo2 = map(math.radians, (a['lat'], a['lng'], b['lat'], b['lng']))
    h = math.sin((la2 - la1) / 2) ** 2 + math.cos(la1) * math.cos(la2) * math.sin((lo2 - lo1) / 2) ** 2
    return 12742 * math.asin(math.sqrt(h))


def fmt_hr(h):
    if h < 0.75:
        return f'{max(5, round(h * 60 / 5) * 5)} min'
    return f'{round(h * 2) / 2:g} hr'


e = html.escape
LOGO = '''<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs><symbol id="logo" viewBox="0 0 64 64">
<path d="M6 36c4 16 48 16 52 0" fill="#8a5a2b"/><path d="M6 36c8 6 44 6 52 0M9 42c10 5 36 5 46 0M14 48c8 3 28 3 36 0" stroke="#c48a4a" stroke-width="2.5" fill="none" stroke-linecap="round"/>
<path d="M32 34c-9-6-14-11-14-17a7 7 0 0 1 14-2 7 7 0 0 1 14 2c0 6-5 11-14 17z" fill="#e04a3f"/></symbol></defs></svg>'''
FAV = ('<link rel="icon" type="image/png" href="../images/icon-64.png">\n<link rel="apple-touch-icon" href="../images/icon-180.png">'
       '\n<meta name="theme-color" content="#0b5a87">\n<meta property="og:image" content="https://lovenesters.com/images/logo-512.png">')


def page(title, desc, search, body, cur, extra_head=''):
    nav = [('../index.html#videos', 'Videos'), ('../plan.html', 'Plan a trip'), ('../map.html', 'Adventure map'),
           ('index.html', 'Guides'), ('../events.html', 'Events'), ('../partners.html', 'Work with us'), ('../index.html#contact', 'Contact')]
    links = '\n      '.join(f'<a href="{h}"{" aria-current=\"page\"" if t == cur else ""}>{t}</a>' for h, t in nav)
    links += '\n      <a class="shoplink" href="https://lovenesters-shop.fourthwall.com/" target="_blank" rel="noopener">Shop</a>'
    return f'''<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<script>/* Google Analytics: only on lovenesters.com, never on preview copies */
if(/(^|\\.)lovenesters\\.com$/i.test(location.hostname)){{var ga=document.createElement('script');ga.async=true;ga.src='https://www.googletagmanager.com/gtag/js?id=G-DCG7NQ8D7D';document.head.appendChild(ga);window.dataLayer=window.dataLayer||[];window.gtag=function(){{dataLayer.push(arguments);}};gtag('js',new Date());gtag('config','G-DCG7NQ8D7D');}}</script>
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{e(title)}</title>
<meta name="claude:search" content="{e(search)}">
<meta name="description" content="{e(desc)}">
{FAV}
<meta property="og:type" content="article">
<meta property="og:title" content="{e(title)}">
<meta property="og:description" content="{e(desc)}">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Lilita+One&family=Nunito:wght@400;700;800&display=swap" rel="stylesheet">
<link rel="stylesheet" href="../styles.css?v=20261219c">
{extra_head}</head>
<body>
<a class="skip" href="#main">Skip to content</a>
{LOGO}
<nav class="nav" aria-label="Main">
  <div class="wrap">
    <a class="brand" href="../index.html"><img src="../images/logo-white-128.png" alt="" width="40" height="40">LoveNesters</a>
    <div class="links">
      {links}
    </div>
  </div>
</nav>
{body}
<footer id="site-footer"></footer>
<script src="../site.js?v=20261219c" data-root="../"></script>
<script>
{{ // play the featured video on the page where embeds are allowed; elsewhere the link opens YouTube
  const f = document.querySelector('.gplayer a[data-id]');
  if (f && !/claude|claudeusercontent/.test(location.hostname)) f.addEventListener('click', ev => {{
    ev.preventDefault();
    const i = document.createElement('iframe');
    i.src = 'https://www.youtube-nocookie.com/embed/' + f.dataset.id + '?autoplay=1' + (f.dataset.t ? '&start=' + f.dataset.t : '');
    i.title = f.getAttribute('aria-label'); i.allow = 'autoplay; encrypted-media; picture-in-picture'; i.allowFullscreen = true;
    f.parentNode.replaceChildren(i);
  }});
}}
</script>
</body>
</html>
'''


def main():
    places = load_js_array(os.path.join(ROOT, 'places.js'), 'PLACES')
    events = load_js_array(os.path.join(ROOT, 'events.js'), 'EVENTS') if False else []
    ev_src = open(os.path.join(ROOT, 'events.js'), encoding='utf-8').read()
    # events.js is plain JS, not JSON: pull name, town, when and video ids with a regex
    for m in re.finditer(r"\{ name: '((?:[^'\\]|\\.)*)', town: '([^']*)', months: \[[^\]]*\],\s*when: '([^']*)', videos: \[([^\]]*)\]", ev_src):
        events.append({'name': m.group(1).replace("\\'", "'"), 'town': m.group(2), 'when': m.group(3),
                       'videos': re.findall(r"'([^']+)'", m.group(4))})
    os.makedirs(OUT, exist_ok=True)
    for f in os.listdir(OUT):
        if f.endswith('.html'):
            os.remove(os.path.join(OUT, f))

    guides = [p for p in places if len(p['videos']) >= 2 or len(p.get('spots', [])) >= 4 or p['name'] in TIPS]
    guides.sort(key=lambda p: (-len(p['videos']), p['name']))
    for p in guides:
        p['slug'] = slug(p['name'])
    cards = []
    for p in guides:
        vids = p['videos']
        first = vids[0]
        near = sorted((q for q in places if q is not p), key=lambda q: km(p, q))[:5]
        near = [q for q in near if km(p, q) < 250][:4]
        ids = {v['id'] for v in vids}
        evs = [ev for ev in events if ids & set(ev['videos'])]
        good = [TAGS[t] for t in p['tags'] if t in TAGS]
        seasons = []
        if any(WINTER.search(v['title']) for v in vids):
            seasons.append('Winter and the holidays')
        if any(SUMMER.search(v['title']) for v in vids) or 'water' in p['tags']:
            seasons.append('Summer')
        tips = TIPS.get(p['name'], [])
        title = f"{p['name']} travel guide | LoveNesters"
        desc = f"{p['blurb']} Jeff and Debbye's guide to {p['name']}, {p['state']}, with {len(vids)} videos, what to see and do, and nearby stops."
        search = (f"LoveNesters travel guide to {p['name']} in {p['town']}, {p['state']}: a page with the couple's videos from there, "
                  f"what kind of trip it suits, how long to plan, nearby stops and links to plan a visit. A destination guide or travel blog post.")
        ld = {'@context': 'https://schema.org', '@type': 'TouristDestination', 'name': p['name'], 'description': p['blurb'],
              'address': {'@type': 'PostalAddress', 'addressLocality': p['town'], 'addressRegion': p['state']},
              'geo': {'@type': 'GeoCoordinates', 'latitude': p['lat'], 'longitude': p['lng']}}
        if p.get('site'):
            ld['url'] = p['site']
        maps = 'https://www.google.com/maps/search/?api=1&query=' + re.sub(r'\s', '+', f"{p['name']}, {p['town']}, {p['state']}")
        tq = lambda v: f'&amp;t={v["t"]}s' if v.get('t') else ''
        ch = lambda v: (f' <small class="vch">starts at {v["t"] // 60}:{v["t"] % 60:02d}' + (f': {e(v["chapter"])}' if v.get('chapter') else '') + '</small>') if v.get('t') else ''
        vlist = '\n'.join(
            f'<li><a href="https://www.youtube.com/{"shorts/" if v.get("short") else "watch?v="}{e(v["id"])}{tq(v)}" target="_blank" rel="noopener">▶ {e(v["title"])}</a>{ch(v)}'
            f' <button type="button" class="sharebtn" data-share="https://www.youtube.com/watch?v={e(v["id"])}" data-title="{e(v["title"])}">Share</button></li>' for v in vids)
        nearby = '\n'.join(
            f'<li><span>{fmt_hr(km(p, q) * 1.25 / 88)}</span><span class="nb"><a href="{e(q.get("slug") or "")}.html">{e(q["name"])}</a><small>{e(q["town"])}</small></span></li>'
            if q in guides else
            f'<li><span>{fmt_hr(km(p, q) * 1.25 / 88)}</span><span class="nb"><a href="../map.html">{e(q["name"])}</a><small>{e(q["town"])}</small></span></li>'
            for q in near)
        body = f'''
<header class="band pagehead ghead{(' photohead ' + PHOTOS[p['name']]) if p['name'] in PHOTOS else ''}">
  <div class="wrap">
    <p class="kicker"><a href="index.html">Travel guides</a> · {e(p['town'])}, {e(p['state'])}</p>
    <h1>{e(p['name'])} travel guide</h1>
    <p>{e(p['blurb'])}</p>
  </div>
</header>
<main class="band" id="main">
  <div class="wrap ggrid">
    <article class="gmain">
      <div class="gplayer player">
        <a class="facade" href="https://www.youtube.com/watch?v={e(first['id'])}{tq(first)}" target="_blank" rel="noopener" data-id="{e(first['id'])}" data-t="{first.get('t') or ''}" aria-label="Play: {e(first['title'])}">
          <img src="https://i.ytimg.com/vi/{e(first['id'])}/hqdefault.jpg" alt="" loading="lazy" onerror="this.remove()">
          <span class="play"><svg width="34" height="34" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z" fill="#fff"/></svg></span>
          <span class="cap">{e(first['title'])}</span>
        </a>
      </div>
      <h2>What we covered</h2>
      <p>We've made {len(vids)} videos here. Watch them before you go to see exactly what to expect.</p>
      <ul class="gvids">{vlist}</ul>
      {("<h2>Places we visited and recommend</h2><p>Every spot we linked in these episodes, straight from our video descriptions.</p><ul class='gspots'>" + "".join(f"<li><a href='{e(u)}' target='_blank' rel='noopener'>{e(n)}</a></li>" for n, u in p['spots']) + "</ul>") if p.get('spots') else ""}
      {"<h2>Jeff and Debbye's tips</h2><ul class='gtips'>" + "".join(f"<li>{e(t)}</li>" for t in tips) + "</ul>" if tips else ""}
      {("<h2>Events here</h2><ul class='gvids'>" + "".join(f"<li><b>{e(ev['name'])}</b> · {e(ev['when'])}</li>" for ev in evs) + "</ul><p><a href='../events.html'>See the full events calendar</a></p>") if evs else ""}
    </article>
    <aside class="gside">
      <div class="gbox">
        <h3>Good to know</h3>
        <dl>
          <dt>Great for</dt><dd>{e(', '.join(good) or 'Anyone looking for a fun day out')}</dd>
          <dt>Plan for</dt><dd>About {fmt_hr(p['hours'])} here</dd>
          {f"<dt>We've filmed it in</dt><dd>{e(', '.join(seasons))}</dd>" if seasons else ""}
        </dl>
        <div class="pbtns">
          {f'<a class="btn btn-heart" href="{e(p["site"])}" target="_blank" rel="noopener">Official website</a>' if p.get('site') else ''}
          <a class="btn btn-ghost" href="{e(maps)}" target="_blank" rel="noopener">Directions</a>
        </div>
      </div>
      {f'<div class="gbox nearby"><h3>Nearby stops we love</h3><ul>{nearby}</ul></div>' if near else ''}
      <div class="gbox"><h3>More guides coming soon</h3><p>Tell us what guides you'd like: <a href="mailto:lovenestersadventures@gmail.com?subject=Guide%20idea">lovenestersadventures@gmail.com</a></p></div>
      <div class="gbox gcta"><h3>Make it a trip</h3><p>Build a LoveNesters-approved itinerary that includes this stop.</p><a class="btn btn-heart" href="../plan.html">Plan my trip</a></div>
    </aside>
  </div>
</main>
<section class="band nlband"><div class="wrap nlwrap"><div><h2>Get our weekly Midwest pick</h2><p>New guides and adventures in your inbox once a week.</p></div><div data-nl-slot></div></div></section>
'''
        extra = '<script type="application/ld+json">' + json.dumps(ld) + '</script>\n'
        open(os.path.join(OUT, p['slug'] + '.html'), 'w', encoding='utf-8').write(page(title, desc, search, body, 'Guides', extra))
        cards.append(p)

    states = []
    for p in cards:
        if p['state'] not in states:
            states.append(p['state'])
    grid = '\n'.join(
        f'''<section class="gstate"><h2>{e(st)}</h2><div class="gcards">''' + ''.join(
            f'<a class="gcard" href="{p["slug"]}.html"><b>{e(p["name"])}</b><span>{e(p["blurb"])}</span><small>{len(p["videos"])} video{'s' if len(p["videos"]) != 1 else ''} · {e(p["town"])}</small></a>'
            for p in cards if p['state'] == st) + '</div></section>' for st in states)
    body = f'''
<header class="band pagehead ghead photohead {INDEX_PHOTO}">
  <div class="wrap">
    <h1>Travel guides</h1>
    <p>Destination guides built from our videos, with what to see, how long to plan and nearby stops, are on the way.</p>
  </div>
</header>
<main class="band" id="main"><div class="wrap">
<aside class="soon"><div><h2>Guides coming soon</h2><p>What would help you plan your next adventure? Weekend itineraries, food tours, hobby trips, rainy-day ideas? Tell us what guides you'd like and we'll make them.</p></div><a class="btn btn-heart" href="mailto:lovenestersadventures@gmail.com?subject=Guide%20idea">Email lovenestersadventures@gmail.com</a></aside>
</div></main>
'''
    open(os.path.join(OUT, 'index.html'), 'w', encoding='utf-8').write(page(
        'Travel guides | LoveNesters', f'{len(cards)} Midwest destination guides from Jeff and Debbye of LoveNesters.',
        'Index of LoveNesters destination travel guides grouped by state, each a card linking to a guide page with videos, tips and nearby stops. A travel blog guides index.',
        body, 'Guides'))
    print(len(cards), 'guides written')


main()
