{
  // Home page: "Right now" picks that change with the season, plus the next few events.
  // Preview another season by adding #season-summer (or holiday, winter, spring, fall) to the address.
  const places = window.PLACES || [];
  const more = window.MORE_VIDEOS || [];
  const SEASONS = window.SEASONS || [];
  const EVENTS = window.EVENTS || [];
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

  const today = new Date();
  const md = (m, d) => m * 100 + d;
  const now = md(today.getMonth() + 1, today.getDate());
  const forced = (location.hash.match(/^#season-(\w+)$/) || [])[1];
  // a season can wrap past New Year (winter runs Dec 25 to Mar 1)
  const inSeason = s => { const a = md(...s.from), b = md(...s.to); return a <= b ? now >= a && now <= b : now >= a || now <= b; };
  const season = SEASONS.find(s => s.id === forced) || SEASONS.find(inSeason) || SEASONS[0];
  document.documentElement.dataset.season = season.id;

  // every video with the place it belongs to
  const all = [];
  for (const p of places) for (const v of p.videos) all.push({ ...v, place: p });
  for (const v of more) all.push({ ...v, place: null });
  const seen = new Set();
  // newest uploads first (n = 0 is the newest, from data/videos.txt), at most 2 per town so the picks cover different trips
  const matches = all.filter(v => season.match.test(v.title) && !(season.skip && season.skip.test(v.title)) && !(season.skipIds || []).includes(v.id) && (!season.onlyIds || season.onlyIds.includes(v.id)) && !seen.has(v.id) && seen.add(v.id))
    .sort((a, b) => (a.n ?? 9999) - (b.n ?? 9999));
  const perTown = new Map(), picks = [];
  for (const v of matches) {
    const k = v.place ? v.place.town : v.id, c = perTown.get(k) || 0;
    if (c < (season.perTown || 2) && picks.length < (season.limit || 6)) { perTown.set(k, c + 1); picks.push(v); }
  }

  const box = document.getElementById('season');
  if (box && picks.length) {
    box.innerHTML = `
      <div class="wrap">
        <div class="shead">
          <div><p class="seasontag">Seasonal Suggestions</p><h2>${esc(season.title)}</h2><p>${esc(season.intro)}</p></div>
          <a class="btn btn-ghost" href="events.html">See the events calendar</a>
        </div>
        <div class="sgrid2">${picks.map(v => `
          <div class="scard">
            <a class="scard-link" href="https://www.youtube.com/${v.short ? 'shorts/' : 'watch?v='}${esc(v.id)}" target="_blank" rel="noopener">
              <span class="thumb"><img src="https://i.ytimg.com/vi/${esc(v.id)}/mqdefault.jpg" alt="" loading="lazy" onerror="this.remove()"><span class="tplay" aria-hidden="true">▶</span></span>
              <b>${esc(v.title)}</b>
              ${v.place ? `<small>${esc(v.place.town)}, ${esc(v.place.state)}</small>` : ''}
            </a>
            ${window.LN_SHARE_BTN ? window.LN_SHARE_BTN('https://www.youtube.com/watch?v=' + v.id, v.title) : ''}
          </div>`).join('')}</div>
      </div>`;
    box.hidden = false;
  }

  // next events, starting with anything happening this month
  const m0 = today.getMonth() + 1;
  const ahead = m => (m - m0 + 12) % 12;
  // outside the holiday season (Nov 1 to Dec 24), Christmas events wait for next season
  const hol = SEASONS.find(s => s.id === 'holiday');
  const isHoliday = e => hol && hol.match.test(e.name + ' ' + (e.when || ''));
  const dist = (e, m) => {
    if (season.id === 'holiday' || !isHoliday(e)) return ahead(m);
    if (m < 11) return 99; // a January tail of a Christmas event: skip it
    return ahead(m) || 12; // December, after Dec 24: next year's
  };
  const upcoming = EVENTS.map(e => ({ e, d: Math.min(...e.months.map(m => dist(e, m))) })).filter(x => x.d < 99).sort((a, b) => a.d - b.d).slice(0, 4);
  const up = document.getElementById('upcoming');
  if (up && upcoming.length) {
    up.innerHTML = upcoming.map(({ e, d }) => `
      <li><span class="when ${d === 0 ? 'now' : ''}">${d === 0 ? 'This month' : esc(MONTHS[(m0 - 1 + d) % 12])}</span>
        <b>${esc(e.name)}</b><small>${esc(e.town)} · ${esc(e.when)}</small></li>`).join('');
  }
}
