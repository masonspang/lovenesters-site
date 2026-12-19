{
  const places = window.PLACES || [];
  const more = window.MORE_VIDEOS || [];
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const canEmbed = !/claude|claudeusercontent/.test(location.hostname);
  const watchUrl = v => v.short ? 'https://www.youtube.com/shorts/' + v.id : 'https://www.youtube.com/watch?v=' + v.id + (v.t ? '&t=' + v.t + 's' : '');
  const mmss = t => Math.floor(t / 60) + ':' + String(t % 60).padStart(2, '0');
  const mapsUrl = p => 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(p.name + ', ' + p.town + ', ' + p.state);
  const NS = 'http://www.w3.org/2000/svg';
  const HEART = 'M0 0c-9-6-14-11-14-17a7 7 0 0 1 14-3 7 7 0 0 1 14 3c0 6-5 11-14 17z';

  // states shown on the map get their own chip; everything else is "Further afield"
  const MAPPED = ['Wisconsin', 'Minnesota', 'Michigan', 'Iowa', 'Illinois', 'Indiana', 'South Dakota', 'Ontario'];
  const region = p => MAPPED.includes(p.state) ? p.state : 'Further afield';
  const nVideos = new Set(places.flatMap(p => p.videos.map(v => v.id))).size;

  let selected = -1;
  let W = 1000, H = 600;
  let project = null;

  // ---- filters: one choice per group, groups combine ----
  const WINTER = /christmas|winter|snow|santa|holiday|lights|krampus|birkebeiner|nutcracker/i;
  const has = (p, t) => (p.tags || []).includes(t);
  const GROUPS = [
    { id: 'region', label: 'Region', opts: [['All', () => true], ...[...MAPPED, 'Further afield'].map(r => [r, p => region(p) === r])] },
    { id: 'act', label: 'Activity', opts: [['Any', () => true],
      ['Outdoors and hikes', p => has(p, 'outdoors')], ['On the water', p => has(p, 'water')], ['Food and drink', p => has(p, 'food')],
      ['Art', p => has(p, 'art')], ['History and museums', p => has(p, 'history')], ['Quirky', p => has(p, 'quirky')],
      ['Family fun', p => has(p, 'family')], ['Small towns', p => has(p, 'smalltown')], ['Shopping', p => has(p, 'shopping')], ['Rainy day', p => has(p, 'indoor')]] },
    { id: 'pace', label: 'Pace and budget', opts: [['Any', () => true],
      ['Active', p => has(p, 'outdoors')], ['Easygoing', p => !has(p, 'outdoors')], ['Free or cheap', p => has(p, 'free')], ['Splurge', p => has(p, 'splurge')]] },
    { id: 'season', label: 'Season', opts: [['Any time', () => true], ['Winter and holidays', p => p.videos.some(v => WINTER.test(v.title))]] }
  ];
  const pick = Object.fromEntries(GROUPS.map(g => [g.id, 0]));
  const test = (p, skip) => GROUPS.every(g => g.id === skip || g.opts[pick[g.id]][1](p));
  const visible = p => test(p);
  const filtered = () => GROUPS.some(g => pick[g.id] !== 0);
  const filtersEl = document.getElementById('filters');
  // compact dropdowns: built once, counts refreshed on every change
  filtersEl.innerHTML = GROUPS.map(g => `
    <label class="fsel"><span>${esc(g.label)}</span>
      <select data-g="${g.id}">${g.opts.map(([name], k) => `<option value="${k}">${esc(name)}</option>`).join('')}</select>
    </label>`).join('');
  function drawFilters() {
    for (const g of GROUPS) {
      const sel = filtersEl.querySelector(`select[data-g="${g.id}"]`);
      sel.value = String(pick[g.id]);
      g.opts.forEach(([name, fn], k) => {
        const n = places.filter(p => fn(p) && test(p, g.id)).length;
        const o = sel.options[k];
        o.textContent = name;
        o.disabled = k !== 0 && !n && pick[g.id] !== k;
      });
      sel.closest('.fsel').classList.toggle('on', pick[g.id] !== 0);
    }
    const n = places.filter(visible).length;
    document.getElementById('fsum').innerHTML = filtered()
      ? `<button type="button" class="linkbtn" id="freset">Clear filters</button>` : '';
  }
  filtersEl.addEventListener('change', e => {
    const sel = e.target.closest('select');
    if (!sel) return;
    pick[sel.dataset.g] = +sel.value;
    render();
  });
  document.getElementById('fsum').addEventListener('click', e => {
    if (e.target.id === 'freset') { for (const k in pick) pick[k] = 0; render(); }
  });

  // ---- detail panel ----
  const panel = document.getElementById('panel');
  function showPanel(i) {
    const p = places[i];
    if (!p) {
      panel.innerHTML = `<h3>Pick a heart</h3>
        <p>Choose a pin on the map or a state below to see the episodes and how to visit.</p>
        <p class="note">Use the filters above to narrow it down. The map zooms to what you pick.</p>
        <a class="btn btn-heart" href="plan.html">Plan a trip for me</a>`;
      return;
    }
    const vids = p.videos.map(v => `<li class="vrow"><a class="vid" href="${esc(watchUrl(v))}" target="_blank" rel="noopener" data-id="${esc(v.id)}" data-t="${v.t || ''}" data-short="${v.short ? 1 : ''}">
        <span class="vplay" aria-hidden="true">▶</span><span>${esc(v.title)}${v.t ? `<small class="vch">Starts at ${mmss(v.t)}${v.chapter ? ': ' + esc(v.chapter) : ''}</small>` : ''}</span></a>${window.LN_SHARE_BTN ? window.LN_SHARE_BTN(watchUrl(v), v.title) : ''}</li>`).join('');
    panel.innerHTML = `
      <p class="ptag">${esc(p.town)}, ${esc(p.state)}</p>
      <h3>${esc(p.name)}</h3>
      <p>${esc(p.blurb)}</p>
      <div class="pframe" id="pframe" hidden></div>
      <ul class="vlist">${vids}</ul>
      ${p.spots ? `<details class="pspots"${p.spots.length <= 6 ? ' open' : ''}><summary>Places we recommend here (${p.spots.length})</summary>
        <ul>${p.spots.map(([n, u]) => `<li><a href="${esc(u)}" target="_blank" rel="noopener">${esc(n)}</a></li>`).join('')}</ul></details>` : ''}
      <div class="pbtns">
        ${p.site ? `<a class="btn btn-heart" href="${esc(p.site)}" target="_blank" rel="noopener">Visit website</a>` : ''}
        <a class="btn btn-ghost" href="${esc(mapsUrl(p))}" target="_blank" rel="noopener">Directions</a>
      </div>`;
  }
  panel.addEventListener('click', e => {
    const a = e.target.closest('.vid');
    if (!a || !canEmbed || a.dataset.short) return;
    e.preventDefault();
    const box = document.getElementById('pframe');
    const f = document.createElement('iframe');
    f.src = 'https://www.youtube-nocookie.com/embed/' + encodeURIComponent(a.dataset.id) + '?autoplay=1' + (a.dataset.t ? '&start=' + a.dataset.t : '');
    f.title = a.textContent.trim();
    f.allow = 'autoplay; encrypted-media; picture-in-picture';
    f.allowFullscreen = true;
    box.replaceChildren(f);
    box.hidden = false;
  });

  function select(i, scroll) {
    selected = i;
    showPanel(i);
    for (const g of document.querySelectorAll('.pin')) g.classList.toggle('on', +g.dataset.i === i);
    for (const c of document.querySelectorAll('.pcard')) c.setAttribute('aria-pressed', +c.dataset.i === i);
    const pin = document.querySelector(`.pin[data-i="${i}"]`);
    if (pin) pin.parentNode.appendChild(pin); // bring the chosen pin to the front
    if (scroll && window.innerWidth < 860) panel.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }

  // ---- list ----
  const plist = document.getElementById('plist');
  // grouped by state; Wisconsin is split into its busiest areas plus the rest
  const AREAS = [
    ['Wisconsin Dells', 43.6, -89.78, 25],
    ['Madison area', 43.07, -89.4, 30],
    ['Milwaukee area', 43.04, -87.95, 35],
  ];
  const kmTo = (p, lat, lng) => {
    const r = Math.PI / 180, x = (lng - p.lng) * r * Math.cos((lat + p.lat) / 2 * r), y = (lat - p.lat) * r;
    return Math.hypot(x, y) * 6371;
  };
  const area = p => {
    if (p.state !== 'Wisconsin') return null;
    if (p.lat > 44.65 && p.lng > -87.75) return 'Door County';
    const hit = AREAS.find(([, lat, lng, km]) => kmTo(p, lat, lng) <= km);
    return hit ? hit[0] : p.lat >= 44.3 ? 'Northern Wisconsin' : 'Southern Wisconsin';
  };
  const AREA_ORDER = ['Wisconsin Dells', 'Madison area', 'Milwaukee area', 'Door County', 'Northern Wisconsin', 'Southern Wisconsin'];
  let curState = null, curArea = null;
  // a picture for each group: one of our own photos, or the thumbnail of a favorite episode there
  const yt = id => `https://i.ytimg.com/vi/${id}/hqdefault.jpg`;
  const PICS = {
    Wisconsin: yt('-hBEK6pmJ-w'), 'Wisconsin Dells': 'images/road-waterpark-800.jpg', 'Madison area': yt('qdTq6r9MJss'),
    'Milwaukee area': yt('hfk09UvIkBM'), 'Door County': yt('uycuHz1QF5o'), 'Northern Wisconsin': yt('sPDzRbHB6C0'),
    'Southern Wisconsin': yt('ev4AH2t1CyA'), Michigan: yt('im8XWh1IdfY'), Minnesota: yt('rDx9jnOFPuw'),
    'South Dakota': yt('9OMGOJWrZXU'), Iowa: yt('WqWYwPr7yJ4'), Illinois: yt('YUkQu_SfYbk'), Ontario: yt('LAcqRz0ojAs'),
    Florida: yt('q8xPtI6iz7g'), Kentucky: yt('s4ACaUJTaj8'), Georgia: yt('PlC6tWaHSH4'), Indiana: yt('8iQXtose3F4'), Tennessee: yt('QNxDhksnyCA')
  };
  const img = src => src ? `<img src="${esc(src)}" alt="" loading="lazy" onerror="this.style.visibility='hidden'">` : '';
  const scard = (key, attr, on) => `
      <button type="button" class="stcard" ${attr}="${esc(key)}" aria-pressed="${on}">
        <span class="sphoto">${img(PICS[key])}</span><b>${esc(key)}</b>
      </button>`;
  const card = ([p, i]) => `
      <button type="button" class="pcard" data-i="${i}" aria-pressed="${i === selected}">
        <span class="sphoto">${img(p.videos[0] ? yt(p.videos[0].id) : '')}</span>
        <b>${esc(p.name)}</b>
        <span>${esc(p.town)}, ${esc(p.state)}</span>
      </button>`;
  function renderList() {
    const vis = places.map((p, i) => [p, i]).filter(([p]) => visible(p));
    if (!vis.length) { plist.innerHTML = '<p class="note">No places match all of those filters yet. <button type="button" class="linkbtn" data-reset>Clear filters</button></p>'; return; }
    const byState = new Map();
    for (const x of vis) { const st = x[0].state; if (!byState.has(st)) byState.set(st, []); byState.get(st).push(x); }
    const states = [...byState.keys()].sort((a, b) => byState.get(b).length - byState.get(a).length || a.localeCompare(b));
    if (curState && !byState.has(curState)) { curState = null; curArea = null; }
    let html = `<div class="stgrid">${states.map(st => scard(st, 'data-st', st === curState)).join('')}</div>`;
    if (curState) {
      const items = byState.get(curState);
      html += `<div class="stdetail" id="stdetail"><h3>${esc(curState)}</h3>`;
      if (curState === 'Wisconsin') {
        const subs = AREA_ORDER.map(a => [a, items.filter(([p]) => area(p) === a)]).filter(([, l]) => l.length);
        if (curArea && !subs.some(([a]) => a === curArea)) curArea = null;
        html += `<p class="note">Pick an area.</p><div class="stgrid areas">${subs.map(([a]) => scard(a, 'data-area', a === curArea)).join('')}</div>`;
        if (curArea) html += `<h3 class="areahead">${esc(curArea)}</h3><div class="plist">${subs.find(([a]) => a === curArea)[1].map(card).join('')}</div>`;
      } else html += `<div class="plist">${items.map(card).join('')}</div>`;
      html += '</div>';
    }
    plist.innerHTML = html;
  }
  plist.addEventListener('click', e => {
    if (e.target.closest('[data-reset]')) { for (const k in pick) pick[k] = 0; render(); return; }
    const st = e.target.closest('[data-st]');
    if (st) {
      curState = curState === st.dataset.st ? null : st.dataset.st; curArea = null; renderList();
      const d = document.getElementById('stdetail'); if (d) d.scrollIntoView({ behavior: 'smooth', block: 'start' });
      return;
    }
    const ar = e.target.closest('[data-area]');
    if (ar) {
      curArea = curArea === ar.dataset.area ? null : ar.dataset.area; renderList();
      const h = plist.querySelector('.areahead'); if (h) h.scrollIntoView({ behavior: 'smooth', block: 'start' });
      return;
    }
    const c = e.target.closest('.pcard');
    if (c) { select(+c.dataset.i, false); (window.innerWidth < 860 ? panel : mapSvg.closest('section') || mapSvg).scrollIntoView({ behavior: 'smooth', block: 'start' }); }
  });

  // ---- videos without one spot ----
  const moreEl = document.getElementById('more');
  if (moreEl) {
    moreEl.innerHTML = more.map(v => `<li><a href="${esc(watchUrl(v))}" target="_blank" rel="noopener">${esc(v.title)}</a></li>`).join('');
  }

  // ---- map ----
  const mapSvg = document.getElementById('map');
  const pinsG = document.getElementById('pins');
  const note = document.getElementById('mapnote');
  let vb = [0, 0, W, H];
  let lastW = 0;
  const ro = new ResizeObserver(() => { const w = mapSvg.clientWidth; if (Math.abs(w - lastW) > 20) { lastW = w; renderPins(); } });
  ro.observe(mapSvg);

  const onMap = xy => xy && xy[0] > 5 && xy[0] < W - 5 && xy[1] > 5 && xy[1] < H - 5;

  function fitView() {
    if (!project) return;
    const pts = places.filter(visible).map(p => project([p.lng, p.lat])).filter(onMap);
    if (!filtered() || !pts.length) vb = [0, 0, W, H];
    else {
      let x0 = Math.min(...pts.map(p => p[0])), x1 = Math.max(...pts.map(p => p[0]));
      let y0 = Math.min(...pts.map(p => p[1])), y1 = Math.max(...pts.map(p => p[1]));
      let w = Math.max(x1 - x0 + 120, 260), h = Math.max(y1 - y0 + 120, 260 * H / W);
      if (w / h > W / H) h = w * H / W; else w = h * W / H;
      w = Math.min(w, W); h = Math.min(h, H);
      const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2 - 10;
      vb = [Math.max(0, Math.min(W - w, cx - w / 2)), Math.max(0, Math.min(H - h, cy - h / 2)), w, h];
    }
    mapSvg.setAttribute('viewBox', vb.map(n => n.toFixed(1)).join(' '));
    mapSvg.style.setProperty('--z', (vb[2] / W).toFixed(3));
    note.hidden = !(filtered() && !pts.length && places.some(visible));
  }

  function renderPins() {
    if (!project) return;
    pinsG.replaceChildren();
    const k = Math.min(2.4, Math.max(1, 640 / (mapSvg.clientWidth || 1000))) * 0.8 * (vb[2] / W) ** 0.85;
    places.forEach((p, i) => {
      if (!visible(p)) return;
      const xy = project([p.lng, p.lat]);
      if (!onMap(xy)) return;
      const g = document.createElementNS(NS, 'g');
      g.setAttribute('class', 'pin' + (i === selected ? ' on' : ''));
      g.setAttribute('transform', `translate(${xy[0].toFixed(1)} ${xy[1].toFixed(1)}) scale(${k.toFixed(3)})`);
      g.setAttribute('tabindex', '0');
      g.setAttribute('role', 'button');
      g.setAttribute('aria-label', p.name + ', ' + p.town);
      g.dataset.i = i;
      g.innerHTML = `<ellipse class="shadow" cx="0" cy="2" rx="7" ry="2.5"/><g class="hb"><path d="${HEART}"/></g><text class="plabel" x="0" y="-28">${esc(p.name)}</text>`;
      pinsG.appendChild(g);
    });
    const sel = pinsG.querySelector('.pin.on');
    if (sel) pinsG.appendChild(sel);
  }
  pinsG.addEventListener('click', e => {
    const g = e.target.closest('.pin');
    if (g) select(+g.dataset.i, true);
  });
  pinsG.addEventListener('keydown', e => {
    const g = e.target.closest('.pin');
    if (g && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); select(+g.dataset.i, true); }
  });

  function render() {
    drawFilters();
    if (selected >= 0 && !visible(places[selected])) select(-1);
    fitView();
    renderPins();
    renderList();
  }

  async function loadMap() {
    try {
      const r = await fetch('basemap.json');
      const m = await r.json();
      W = m.W; H = m.H;
      document.querySelector('#map .water').setAttribute('width', W);
      document.querySelector('#map .water').setAttribute('height', H);
      if (window.d3 && d3.geoConicConformal) {
        project = d3.geoConicConformal().parallels(m.proj.parallels).rotate(m.proj.rotate).scale(m.proj.scale).translate(m.proj.translate);
      }
      const at = (lng, lat) => project ? project([lng, lat]) : [-99, -99];
      const lbl = (xy, t, c, rot) => `<text class="${c}" x="${xy[0].toFixed(0)}" y="${xy[1].toFixed(0)}"${rot ? ` transform="rotate(${rot} ${xy[0].toFixed(0)} ${xy[1].toFixed(0)})"` : ''}>${esc(t)}</text>`;
      document.getElementById('base').innerHTML = `<path class="canada" d="${m.canada}"/>`
        + m.states.map(s => `<path class="state" d="${s.d}"/>`).join('')
        + m.lakes.map(d => `<path class="lake" d="${d}"/>`).join('')
        + m.states.filter(s => s.x > 40 && s.x < W - 40 && s.y > 30 && s.y < H - 20).map(s => lbl([s.x, s.y], s.name, 'slabel')).join('')
        + lbl(at(-89.5, 49.15), 'Ontario', 'slabel') + lbl(at(-87.6, 47.55), 'Lake Superior', 'wlabel')
        + lbl(at(-87.05, 43.7), 'Lake Michigan', 'wlabel', -82);
      document.getElementById('loading').remove();
      render();
    } catch (err) {
      document.getElementById('loading').textContent = 'The map could not load. The list below has every stop.';
    }
  }

  document.getElementById('yr').textContent = new Date().getFullYear();
  showPanel(-1);
  drawFilters();
  renderList();
  loadMap();
}
