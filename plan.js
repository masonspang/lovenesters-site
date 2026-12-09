{
  const places = window.PLACES || [];
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  // ---- options (edit freely) ----
  const TAGS = {
    outdoors: 'Outdoors and hikes', water: 'On the water', art: 'Art', food: 'Food and treats',
    quirky: 'Quirky and one-of-a-kind', history: 'History and museums', family: 'Bring the grandkids',
    smalltown: 'Small towns', shopping: 'Shopping', indoor: 'Rainy-day friendly', free: 'Free or cheap'
  };
  const LENGTHS = [
    { id: 'day', label: 'Day trip', sub: 'up to 2 hr drive', maxHr: 2.25, stops: 2, budget: 7 },
    { id: 'night', label: 'Overnight', sub: 'up to 4 hr', maxHr: 4.25, stops: 3, budget: 12 },
    { id: 'weekend', label: 'Long weekend', sub: 'up to 7 hr', maxHr: 7.5, stops: 4, budget: 18 },
    { id: 'big', label: 'Big adventure', sub: 'anywhere', maxHr: 99, stops: 5, budget: 28 }
  ];
  const STARTS = [
    ['Milwaukee, WI', 43.0389, -87.9065], ['Madison, WI', 43.0731, -89.4012], ['Green Bay, WI', 44.5133, -88.0133],
    ['Appleton, WI', 44.2619, -88.4154], ['Wausau, WI', 44.9591, -89.6301], ['Eau Claire, WI', 44.8113, -91.4985],
    ['La Crosse, WI', 43.8014, -91.2396], ['Chicago, IL', 41.8781, -87.6298], ['Rockford, IL', 42.2711, -89.094],
    ['Minneapolis–St. Paul, MN', 44.9778, -93.265], ['Duluth, MN', 46.7867, -92.1005], ['Des Moines, IA', 41.5868, -93.625],
    ['Iowa City, IA', 41.6611, -91.5302], ['Grand Rapids, MI', 42.9634, -85.6681], ['Detroit, MI', 42.3314, -83.0458],
    ['Sioux Falls, SD', 43.5446, -96.7311], ['Rapid City, SD', 44.0805, -103.231]
  ];

  // ---- helpers ----
  const toRad = d => d * Math.PI / 180;
  const km = (a, b) => {
    const dLat = toRad(b[0] - a[0]), dLng = toRad(b[1] - a[1]);
    const h = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(a[0])) * Math.cos(toRad(b[0])) * Math.sin(dLng / 2) ** 2;
    return 12742 * Math.asin(Math.sqrt(h));
  };
  // Lake Michigan is in the way between Wisconsin and west Michigan: route those trips around it via Chicago
  const CHI = [41.8781, -87.6298];
  const acrossLake = (a, b) => {
    const west = p => p[1] < -87.4 && p[0] > 41.9, eastLP = p => p[1] > -87.0 && p[0] < 45.75 && p[0] > 41.7;
    return (west(a) && eastLP(b)) || (west(b) && eastLP(a));
  };
  const roadKm = (a, b) => acrossLake(a, b) ? km(a, CHI) + km(CHI, b) : km(a, b);
  const driveHr = (a, b) => roadKm(a, b) * 1.25 / 88; // road factor and highway speed: a rough estimate
  const fmtHr = h => h < 0.75 ? Math.max(5, Math.round(h * 60 / 5) * 5) + ' min' : (Math.round(h * 2) / 2) + ' hr';
  const ll = p => [p.lat, p.lng];
  const watchUrl = v => v.short ? 'https://www.youtube.com/shorts/' + v.id : 'https://www.youtube.com/watch?v=' + v.id;
  const placeQuery = p => p.name + ', ' + p.town + ', ' + p.state;
  const mapsUrl = p => 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(placeQuery(p));
  const haystack = p => [p.name, p.town, p.state, p.blurb, ...(p.tags || []).map(t => (TAGS[t] || '') + ' ' + t), ...p.videos.map(v => v.title)].join(' ').toLowerCase();

  // ---- state (remembered between visits when the browser allows) ----
  let state = { start: 0, length: 'day', tags: [], q: '', here: null, skip: 0 };
  try { Object.assign(state, JSON.parse(localStorage.getItem('ln-plan') || '{}'), { here: null, skip: 0 }); } catch {}
  const save = () => { try { localStorage.setItem('ln-plan', JSON.stringify({ start: state.start, length: state.length, tags: state.tags, q: state.q })); } catch {} };

  // ---- form ----
  const startSel = document.getElementById('start');
  startSel.innerHTML = STARTS.map((s, i) => `<option value="${i}">${esc(s[0])}</option>`).join('');
  startSel.value = String(state.start);
  startSel.addEventListener('change', () => { state.start = +startSel.value; state.here = null; document.getElementById('lochint').textContent = ''; });

  const lengthEl = document.getElementById('length');
  const drawLengths = () => {
    lengthEl.innerHTML = LENGTHS.map(l => `<button type="button" data-l="${l.id}" aria-pressed="${l.id === state.length}"><b>${esc(l.label)}</b><small>${esc(l.sub)}</small></button>`).join('');
  };
  drawLengths();
  lengthEl.addEventListener('click', e => { const b = e.target.closest('button'); if (b) { state.length = b.dataset.l; drawLengths(); } });

  const tagsEl = document.getElementById('tags');
  const drawTags = () => {
    tagsEl.innerHTML = Object.entries(TAGS).map(([k, v]) => `<button type="button" class="tchip" data-t="${k}" aria-pressed="${state.tags.includes(k)}">${esc(v)}</button>`).join('');
  };
  drawTags();
  tagsEl.addEventListener('click', e => {
    const b = e.target.closest('.tchip'); if (!b) return;
    const t = b.dataset.t;
    state.tags = state.tags.includes(t) ? state.tags.filter(x => x !== t) : [...state.tags, t];
    drawTags();
  });

  const q = document.getElementById('q');
  q.value = state.q || '';

  document.getElementById('locate').addEventListener('click', () => {
    const hint = document.getElementById('lochint');
    if (!navigator.geolocation) { hint.textContent = 'Location is not available here, so pick the nearest city.'; return; }
    hint.textContent = 'Finding you…';
    navigator.geolocation.getCurrentPosition(
      pos => { state.here = [pos.coords.latitude, pos.coords.longitude]; hint.textContent = 'Starting from your location.'; },
      () => { hint.textContent = 'We could not get your location, so pick the nearest city.'; },
      { timeout: 8000, maximumAge: 600000 });
  });

  // ---- planning ----
  function plan() {
    const L = LENGTHS.find(l => l.id === state.length) || LENGTHS[0];
    const origin = state.here || [STARTS[state.start][1], STARTS[state.start][2]];
    const originName = state.here ? 'your location' : STARTS[state.start][0];
    const SYN = { waterfall: 'falls', waterfalls: 'falls', hike: 'outdoors', hikes: 'outdoors', hiking: 'outdoors', trail: 'outdoors', trails: 'outdoors',
      museum: 'history', museums: 'history', kids: 'grandkids', grandkids: 'grandkids', lake: 'water', boat: 'water', canoe: 'water',
      pie: 'food', treats: 'food', eat: 'food', restaurant: 'food', dessert: 'food', sculpture: 'art', murals: 'art', cheap: 'free', rain: 'rainy' };
    const words = [...new Set(state.q.toLowerCase().split(/[^a-z0-9']+/).filter(w => w.length > 2).map(w => SYN[w] || w))];

    const scored = places.map(p => {
      const hay = haystack(p);
      const tagHits = state.tags.filter(t => (p.tags || []).includes(t));
      const wordHits = words.filter(w => hay.includes(w) || hay.includes(w.replace(/s$/, '')));
      const hr = driveHr(origin, ll(p));
      let score = tagHits.length * 3 + wordHits.length * 6 + p.videos.length * 0.3 - hr * ({ day: 0.35, night: 0.2, weekend: 0.1, big: 0.03 }[L.id] || 0.2);
      return { p, hr, tagHits, wordHits, score };
    });

    let pool = scored.filter(s => s.hr <= L.maxHr);
    if (words.length) pool = pool.filter(s => s.wordHits.length) ;
    else if (state.tags.length) pool = pool.filter(s => s.tagHits.length);
    pool.sort((a, b) => b.score - a.score);
    if (!pool.length) return { empty: true, L, originName, near: scored.sort((a, b) => a.hr - b.hr)[0] };

    // anchor: best match (or the next ones on "Show me another")
    const anchor = pool[state.skip % pool.length];
    const picked = [anchor];
    let hours = anchor.p.hours || 3;
    const others = scored
      .filter(s => s !== anchor && s.hr <= L.maxHr && roadKm(ll(s.p), ll(anchor.p)) < (L.id === 'day' ? 90 : L.id === 'night' ? 150 : L.id === 'weekend' ? 220 : 400))
      .map(s => ({ ...s, score: s.score + (s.tagHits.length || s.wordHits.length ? 2 : 0) - roadKm(ll(s.p), ll(anchor.p)) / 50 }))
      .sort((a, b) => b.score - a.score);
    const filtered = words.length || state.tags.length;
    const matches = s => (state.tags.length && s.tagHits.length) || (words.length && s.wordHits.length >= anchor.wordHits.length && s.wordHits.length);
    // matching stops first; unrelated ones only to round out a trip that would otherwise be a single stop
    for (const pass of [true, false]) {
      for (const s of others) {
        if (picked.length >= L.stops || (!pass && picked.length >= 2)) break;
        if (picked.includes(s) || (filtered && pass && !matches(s))) continue;
        const h = s.p.hours || 3;
        if (hours + h > L.budget) continue;
        picked.push(s); hours += h;
      }
    }

    // order stops as a simple route from the start
    const route = [];
    let cur = origin, rest = picked.slice(), drive = 0;
    while (rest.length) {
      rest.sort((a, b) => roadKm(cur, ll(a.p)) - roadKm(cur, ll(b.p)));
      const n = rest.shift();
      n.leg = driveHr(cur, ll(n.p)); drive += n.leg;
      route.push(n); cur = ll(n.p);
    }
    return { L, origin, originName, route, hours, drive, total: pool.length };
  }

  // ---- result ----
  const out = document.getElementById('result');
  function render(r) {
    if (!r) {
      out.innerHTML = `<div class="tk-empty">
        <svg viewBox="0 0 64 64" aria-hidden="true"><use href="#logo"/></svg>
        <h2>Your adventure will appear here</h2>
        <p>Every stop is a place Jeff and Debbye have visited, so you know it's worth the drive.</p></div>`;
      return;
    }
    if (r.empty) {
      out.innerHTML = `<div class="tk-empty">
        <h2>No match yet</h2>
        <p>We haven't filmed a ${esc(r.L.label.toLowerCase())} that matches from ${esc(r.originName)}. Try more time, fewer picks, or a different word.</p>
        ${r.near ? `<p>Closest Lovenesters stop: <b>${esc(r.near.p.name)}</b>, about ${esc(fmtHr(r.near.hr))} away.</p>` : ''}
        <a class="btn btn-ghost" href="index.html#contact">Suggest a place we should visit</a></div>`;
      return;
    }
    const a = r.route.reduce((best, s) => (s.score > best.score ? s : best), r.route[0]);
    const why = s => {
      const bits = [...s.tagHits.map(t => TAGS[t]), ...s.wordHits.map(w => '"' + w + '"')];
      return bits.length ? 'Matches ' + bits.join(', ') : '';
    };
    const stops = r.route.map((s, i) => `
      <li class="stop-item">
        <div class="leg">${i === 0 ? 'From ' + esc(r.originName) : 'Then'} · about ${esc(fmtHr(s.leg))} drive</div>
        <div class="stop-card">
          <span class="num" aria-hidden="true">${i + 1}</span>
          <div>
            <h3>${esc(s.p.name)}</h3>
            <p class="where">${esc(s.p.town)}, ${esc(s.p.state)} · plan ${esc(fmtHr(s.p.hours || 3))} here</p>
            <p>${esc(s.p.blurb)}</p>
            ${why(s) ? `<p class="why">${esc(why(s))}</p>` : ''}
            <div class="links2">
              ${s.p.videos.map(v => `<a href="${esc(watchUrl(v))}" target="_blank" rel="noopener">▶ Watch: ${esc(v.title.length > 60 ? v.title.slice(0, 57) + '…' : v.title)}</a>`).join('')}
              ${s.p.site ? `<a href="${esc(s.p.site)}" target="_blank" rel="noopener">Website</a>` : ''}
              <a href="${esc(mapsUrl(s.p))}" target="_blank" rel="noopener">Directions</a>
            </div>
          </div>
        </div>
      </li>`).join('');
    const dest = r.route[r.route.length - 1].p;
    const way = r.route.slice(0, -1).map(s => placeQuery(s.p)).join('|');
    const routeUrl = 'https://www.google.com/maps/dir/?api=1&origin=' + encodeURIComponent(r.origin.join(',')) +
      '&destination=' + encodeURIComponent(placeQuery(dest)) + (way ? '&waypoints=' + encodeURIComponent(way) : '') + '&travelmode=driving';
    const title = `${r.L.label} to ${a.p.town}`;
    out.innerHTML = `
      <div class="tk-top">
        <div class="stamp" aria-hidden="true"><svg viewBox="0 0 64 64"><use href="#logo"/></svg><span>Lovenesters<br>approved</span></div>
        <div>
          <p class="tk-kicker">Your Lovenesters-approved adventure</p>
          <h2>${esc(title)}</h2>
          <p class="tk-sum">${r.route.length} ${r.route.length > 1 ? 'stops' : 'stop'} · about ${esc(fmtHr(r.drive))} of driving to reach them all · ${esc(fmtHr(r.hours))} of exploring</p>
        </div>
      </div>
      <ol class="stops-list">${stops}</ol>
      <div class="tk-actions">
        <a class="btn btn-heart" href="${esc(routeUrl)}" target="_blank" rel="noopener">Open the route in Google Maps</a>
        <button type="button" class="btn btn-ghost" id="copy">Copy this plan</button>
        ${r.total > 1 ? `<button type="button" class="btn btn-ghost" id="again">Show me another</button>` : ''}
      </div>
      <p class="hint" id="copyhint">Drive times are rough estimates. Check hours and seasons on each website before you go.</p>`;
    out.querySelector('#again')?.addEventListener('click', () => { state.skip++; render(plan()); out.scrollIntoView({ behavior: 'smooth', block: 'start' }); });
    out.querySelector('#copy').addEventListener('click', async () => {
      const text = [title + ' (a Lovenesters-approved adventure)', ...r.route.map((s, i) =>
        `${i + 1}. ${s.p.name}, ${s.p.town}, ${s.p.state}` + (s.p.videos[0] ? `\n   Watch: ${watchUrl(s.p.videos[0])}` : '') + (s.p.site ? `\n   ${s.p.site}` : '')), 'Route: ' + routeUrl].join('\n');
      const hint = document.getElementById('copyhint');
      try { await navigator.clipboard.writeText(text); hint.textContent = 'Copied. Paste it into a text or email to your travel buddy.'; }
      catch { hint.textContent = 'Copying is blocked here. Select the plan above and copy it by hand.'; }
    });
  }

  document.getElementById('planner').addEventListener('submit', e => {
    e.preventDefault();
    state.q = q.value.trim();
    state.skip = 0;
    save();
    render(plan());
    if (window.innerWidth < 860) out.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });

  document.getElementById('yr').textContent = new Date().getFullYear();
  render(null);
}
