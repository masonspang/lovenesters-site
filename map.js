{
  const places = window.PLACES || [];
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const canEmbed = !/claude|claudeusercontent/.test(location.hostname);
  const watchUrl = v => v.short ? 'https://www.youtube.com/shorts/' + v.id : 'https://www.youtube.com/watch?v=' + v.id;
  const mapsUrl = p => 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(p.name + ', ' + p.town + ', ' + p.state);
  const NS = 'http://www.w3.org/2000/svg';
  const HEART = 'M0 0c-9-6-14-11-14-17a7 7 0 0 1 14-3 7 7 0 0 1 14 3c0 6-5 11-14 17z';

  let filter = 'All';
  let selected = -1;

  // ---- filter chips ----
  const states = ['All', ...new Set(places.map(p => p.state))];
  const chips = document.getElementById('chips');
  chips.innerHTML = states.map(s => `<button type="button" class="chip" data-s="${esc(s)}" aria-pressed="${s === filter}">${esc(s)}</button>`).join('');
  chips.addEventListener('click', e => {
    const b = e.target.closest('.chip');
    if (!b) return;
    filter = b.dataset.s;
    for (const c of chips.children) c.setAttribute('aria-pressed', c.dataset.s === filter);
    render();
  });

  const visible = p => filter === 'All' || p.state === filter;

  // ---- detail panel ----
  const panel = document.getElementById('panel');
  function showPanel(i) {
    const p = places[i];
    if (!p) {
      const eps = places.filter(x => x.kind === 'episode').length;
      panel.innerHTML = `<h3>Pick a heart</h3>
        <p>${places.length} places so far, ${eps} with their own episode. Choose a pin on the map or a card below to see the video and how to visit.</p>
        <p class="note">New trips get added after each episode.</p>`;
      return;
    }
    const vids = p.videos.length
      ? p.videos.map(v => `<li><a class="vid" href="${esc(watchUrl(v))}" target="_blank" rel="noopener" data-id="${esc(v.id)}" data-short="${v.short ? 1 : ''}">
            <span class="vplay" aria-hidden="true">▶</span><span>${esc(v.title)}</span></a></li>`).join('')
      : `<li class="note">Video link coming soon. <a href="https://www.youtube.com/@Lovenesters/search?query=${encodeURIComponent(p.name)}" target="_blank" rel="noopener">Search the channel</a></li>`;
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
    if (scroll && window.innerWidth < 860) panel.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }

  // ---- list ----
  const plist = document.getElementById('plist');
  function renderList() {
    const vis = places.map((p, i) => [p, i]).filter(([p]) => visible(p));
    document.getElementById('count').textContent = '(' + vis.length + ')';
    plist.innerHTML = vis.map(([p, i]) => `
      <button type="button" class="pcard ${p.kind}" data-i="${i}" aria-pressed="${i === selected}">
        <b>${esc(p.name)}</b>
        <span>${esc(p.town)}, ${esc(p.state)}</span>
        <small>${p.videos.length ? p.videos.length + (p.videos.length > 1 ? ' videos' : ' video') : 'Video to add'}</small>
      </button>`).join('');
  }
  plist.addEventListener('click', e => {
    const c = e.target.closest('.pcard');
    if (c) select(+c.dataset.i, true);
  });

  // ---- map ----
  let project = null;
  const pinsG = document.getElementById('pins');
  const mapSvg = document.getElementById('map');
  let lastW = 0;
  const ro = new ResizeObserver(() => { const w = mapSvg.clientWidth; if (Math.abs(w - lastW) > 20) { lastW = w; renderPins(); } });
  ro.observe(mapSvg);
  function renderPins() {
    if (!project) return;
    pinsG.replaceChildren();
    places.forEach((p, i) => {
      if (!visible(p)) return;
      const xy = project([p.lng, p.lat]);
      if (!xy) return;
      const g = document.createElementNS(NS, 'g');
      g.setAttribute('class', 'pin ' + p.kind + (i === selected ? ' on' : ''));
      const k = Math.min(2.4, Math.max(1, 640 / (mapSvg.clientWidth || 1000)));
      g.setAttribute('transform', `translate(${xy[0].toFixed(1)} ${xy[1].toFixed(1)}) scale(${k.toFixed(2)})`);
      g.setAttribute('tabindex', '0');
      g.setAttribute('role', 'button');
      g.setAttribute('aria-label', p.name + ', ' + p.town);
      g.dataset.i = i;
      g.innerHTML = `<ellipse class="shadow" cx="0" cy="2" rx="7" ry="2.5"/><g class="hb"><path d="${HEART}"/></g><text class="plabel" x="0" y="-28">${esc(p.name)}</text>`;
      pinsG.appendChild(g);
    });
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
    renderPins();
    renderList();
    if (selected >= 0 && !visible(places[selected])) select(-1);
  }

  async function loadMap() {
    try {
      const r = await fetch('basemap.json');
      const m = await r.json();
      const base = document.getElementById('base');
      const lbl = (x, y, t, c) => `<text class="${c}" x="${x}" y="${y}">${esc(t)}</text>`;
      base.innerHTML = `<path class="canada" d="${m.canada}"/>`
        + m.states.map(s => `<path class="state" d="${s.d}"/>`).join('')
        + m.lakes.map(d => `<path class="lake" d="${d}"/>`).join('')
        + m.states.filter(s => s.x > 40 && s.x < 960 && s.y > 40 && s.y < 690).map(s => lbl(s.x, s.y, s.name, 'slabel')).join('')
        + lbl(380, 45, 'Ontario', 'slabel') + lbl(640, 160, 'Lake Superior', 'wlabel') + '<text class="wlabel" x="668" y="470" transform="rotate(-78 668 470)">Lake Michigan</text>';
      if (window.d3 && d3.geoConicConformal) {
        project = d3.geoConicConformal().parallels(m.proj.parallels).rotate(m.proj.rotate).scale(m.proj.scale).translate(m.proj.translate);
      }
      document.getElementById('loading').remove();
      renderPins();
    } catch (err) {
      document.getElementById('loading').textContent = 'The map could not load. The list below has every stop.';
    }
  }

  document.getElementById('yr').textContent = new Date().getFullYear();
  showPanel(-1);
  renderList();
  loadMap();
}
