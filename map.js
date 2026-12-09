{
  const places = window.PLACES || [];
  const more = window.MORE_VIDEOS || [];
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const canEmbed = !/claude|claudeusercontent/.test(location.hostname);
  const watchUrl = v => v.short ? 'https://www.youtube.com/shorts/' + v.id : 'https://www.youtube.com/watch?v=' + v.id;
  const mapsUrl = p => 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(p.name + ', ' + p.town + ', ' + p.state);
  const NS = 'http://www.w3.org/2000/svg';
  const HEART = 'M0 0c-9-6-14-11-14-17a7 7 0 0 1 14-3 7 7 0 0 1 14 3c0 6-5 11-14 17z';

  // states shown on the map get their own chip; everything else is "Further afield"
  const MAPPED = ['Wisconsin', 'Minnesota', 'Michigan', 'Iowa', 'Illinois', 'Indiana', 'South Dakota', 'Ontario'];
  const region = p => MAPPED.includes(p.state) ? p.state : 'Further afield';
  const nVideos = new Set(places.flatMap(p => p.videos.map(v => v.id))).size;

  let filter = 'All';
  let selected = -1;
  let W = 1000, H = 600;
  let project = null;

  // ---- filter chips ----
  const counts = {};
  for (const p of places) counts[region(p)] = (counts[region(p)] || 0) + 1;
  const chipNames = ['All', ...[...MAPPED, 'Further afield'].filter(s => counts[s])];
  const chips = document.getElementById('chips');
  chips.innerHTML = chipNames.map(s => `<button type="button" class="chip" data-s="${esc(s)}" aria-pressed="${s === filter}">${esc(s)} <small>${s === 'All' ? places.length : counts[s]}</small></button>`).join('');
  chips.addEventListener('click', e => {
    const b = e.target.closest('.chip');
    if (!b) return;
    filter = b.dataset.s;
    for (const c of chips.children) c.setAttribute('aria-pressed', c.dataset.s === filter);
    render();
  });
  const visible = p => filter === 'All' || region(p) === filter;

  // ---- detail panel ----
  const panel = document.getElementById('panel');
  function showPanel(i) {
    const p = places[i];
    if (!p) {
      panel.innerHTML = `<h3>Pick a heart</h3>
        <p>${places.length} places and ${nVideos} videos so far. Choose a pin on the map or a card below to see the episodes and how to visit.</p>
        <p class="note">Pick a state above to zoom in.</p>
        <a class="btn btn-heart" href="plan.html">Plan a trip for me</a>`;
      return;
    }
    const vids = p.videos.map(v => `<li><a class="vid" href="${esc(watchUrl(v))}" target="_blank" rel="noopener" data-id="${esc(v.id)}" data-short="${v.short ? 1 : ''}">
        <span class="vplay" aria-hidden="true">▶</span><span>${esc(v.title)}</span></a></li>`).join('');
    panel.innerHTML = `
      <p class="ptag">${esc(p.town)}, ${esc(p.state)}</p>
      <h3>${esc(p.name)}</h3>
      <p>${esc(p.blurb)}</p>
      <div class="pframe" id="pframe" hidden></div>
      <ul class="vlist">${vids}</ul>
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
    f.src = 'https://www.youtube-nocookie.com/embed/' + encodeURIComponent(a.dataset.id) + '?autoplay=1';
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
  function renderList() {
    const vis = places.map((p, i) => [p, i]).filter(([p]) => visible(p));
    document.getElementById('count').textContent = '(' + vis.length + ')';
    plist.innerHTML = vis.map(([p, i]) => `
      <button type="button" class="pcard" data-i="${i}" aria-pressed="${i === selected}">
        <b>${esc(p.name)}</b>
        <span>${esc(p.town)}, ${esc(p.state)}</span>
        <small>${p.videos.length} ${p.videos.length > 1 ? 'videos' : 'video'}</small>
      </button>`).join('');
  }
  plist.addEventListener('click', e => {
    const c = e.target.closest('.pcard');
    if (c) select(+c.dataset.i, true);
  });

  // ---- videos without one spot ----
  const moreEl = document.getElementById('more');
  if (moreEl) {
    moreEl.innerHTML = more.map(v => `<li><a href="${esc(watchUrl(v))}" target="_blank" rel="noopener">${esc(v.title)}</a></li>`).join('');
    document.getElementById('morecount').textContent = '(' + more.length + ')';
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
    if (filter === 'All' || !pts.length) vb = [0, 0, W, H];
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
    note.hidden = !(filter !== 'All' && !pts.length);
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
  renderList();
  loadMap();
}
