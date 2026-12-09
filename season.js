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
  const season = SEASONS.find(s => s.id === forced) || SEASONS.find(s => now >= md(...s.from) && now <= md(...s.to)) || SEASONS[0];
  document.documentElement.dataset.season = season.id;

  // every video with the place it belongs to
  const all = [];
  for (const p of places) for (const v of p.videos) all.push({ ...v, place: p });
  for (const v of more) all.push({ ...v, place: null });
  const seen = new Set();
  // one video per town in turn, so the picks cover different trips; the starting point shifts each week
  const matches = all.filter(v => season.match.test(v.title) && !(season.skip && season.skip.test(v.title)) && !seen.has(v.id) && seen.add(v.id));
  const byTown = new Map();
  for (const v of matches) { const k = v.place ? v.place.town : v.id; if (!byTown.has(k)) byTown.set(k, []); byTown.get(k).push(v); }
  const towns = [...byTown.values()];
  const week = Math.floor((today - new Date(today.getFullYear(), 0, 1)) / 6048e5);
  const shift = towns.length ? week % towns.length : 0;
  const order = [...towns.slice(shift), ...towns.slice(0, shift)];
  const picks = [];
  for (let round = 0; picks.length < 6 && order.some(t => t[round]); round++)
    for (const t of order) if (t[round] && picks.length < 6) picks.push(t[round]);

  const box = document.getElementById('season');
  if (box && picks.length) {
    const kick = document.querySelector('.hero .kicker');
    if (kick) kick.textContent = season.kicker;
    box.innerHTML = `
      <div class="wrap">
        <div class="shead">
          <div><p class="seasontag">Right now · ${esc(MONTHS[today.getMonth()])}</p><h2>${esc(season.title)}</h2><p>${esc(season.intro)}</p></div>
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
  const upcoming = EVENTS.map(e => ({ e, d: Math.min(...e.months.map(ahead)) })).sort((a, b) => a.d - b.d).slice(0, 4);
  const up = document.getElementById('upcoming');
  if (up && upcoming.length) {
    up.innerHTML = upcoming.map(({ e, d }) => `
      <li><span class="when ${d === 0 ? 'now' : ''}">${d === 0 ? 'This month' : esc(MONTHS[(m0 - 1 + d) % 12])}</span>
        <b>${esc(e.name)}</b><small>${esc(e.town)} · ${esc(e.when)}</small></li>`).join('');
  }
}
