{
  // Same form service as the contact form: paste a Formspree (or similar) URL here to receive inquiries by email.
  const FORM_ENDPOINT = 'https://formspree.io/f/mvkrbdzl';
  const EMAIL = 'lovenestersadventures@gmail.com';

  const places = window.PLACES || [];
  const more = window.MORE_VIDEOS || [];
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  // ---- quick facts, counted from the site's own data ----
  const vids = new Set([...places.flatMap(p => p.videos.map(v => v.id)), ...more.map(v => v.id)]).size;
  const states = new Set(places.map(p => p.state)).size;
  // Fallbacks from the media kit. data/stats.json replaces them once the weekly stats job has run
  // (.github/workflows/stats.yml, needs the YT_API_KEY secret). Monthly views appear after 4 weeks of history.
  const KIT = { subscribers: '12.6K', monthlyViews: '100K', totalViews: '2.5M', videos: Math.floor(vids / 10) * 10 + '+' };
  const short = n => n >= 1e6 ? (n / 1e6).toFixed(1).replace(/\.0$/, '') + 'M' : n >= 1e3 ? (n / 1e3).toFixed(1).replace(/\.0$/, '') + 'K' : String(n);
  const draw = k => {
    document.getElementById('facts').innerHTML = [
      [k.subscribers, 'YouTube subscribers'], [k.monthlyViews, k.monthlyLabel || 'average views a month'], [k.totalViews, 'total views'],
      [k.videos, 'videos published'], ['Weekly', 'new episodes']
    ].map(([n, l]) => `<li><b>${esc(n)}</b><span>${esc(l)}</span></li>`).join('');
  };
  draw(KIT);
  fetch('data/stats.json', { cache: 'no-cache' }).then(r => r.ok ? r.json() : null).then(s => {
    if (!s || !s.subscribers) return;
    draw({
      subscribers: short(s.subscribers), totalViews: short(s.totalViews), videos: s.videos,
      monthlyViews: s.monthlyViews ? short(s.monthlyViews) : KIT.monthlyViews,
      monthlyLabel: s.monthlyViews ? 'views in the last 30 days' : null
    });
    const u = document.getElementById('stats-updated');
    if (u) u.textContent = 'Channel numbers updated ' + new Date(s.updated + 'T12:00').toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }) + '.';
  }).catch(() => {});

  // ---- places we've featured (chosen by LoveNesters; edit this list to change it) ----
  const feat = [
    ['Wisconsin Dells', 'https://www.wisdells.com'], ['Kalahari Resort', 'https://www.kalahariresorts.com/wisconsin/'],
    ['Wilderness Resort', 'https://www.wildernessresort.com'], ["Noah's Ark Waterpark", 'https://www.noahsarkwaterpark.com/'],
    ['Mt. Olympus Water and Theme Park', 'https://www.mtolympuspark.com/'], ['Circus World and Baraboo', ''],
    ['Madison', ''], ['Epic Systems campus', ''], ['Taliesin', ''], ['Cave of the Mounds', ''],
    ['Canoe Bay Couples Resort', 'https://www.canoebay.com/'], ['Wall Drug', 'https://www.walldrug.com/'],
    ['Cranfest', 'https://www.cranfest.com/'], ['Galena', 'https://www.visitgalena.org/']
  ].map(([name, site]) => [name, site || ((places.find(p => p.name === name) || {}).site || '')]);
  document.getElementById('featured').innerHTML = feat.map(([n, u]) => u ? `<a href="${esc(u)}" target="_blank" rel="noopener">${esc(n)}</a>` : esc(n)).join(' · ');

  // ---- interest chips ----
  const INTERESTS = ['Featured episode', 'Part of a bigger trip', 'Hosted visit', 'Event coverage', 'Shorts and social', 'Not sure yet'];
  let picked = [];
  const ip = document.getElementById('p-interest');
  const drawChips = () => { ip.innerHTML = INTERESTS.map(t => `<button type="button" class="tchip" aria-pressed="${picked.includes(t)}">${esc(t)}</button>`).join(''); };
  drawChips();
  ip.addEventListener('click', e => {
    const b = e.target.closest('.tchip'); if (!b) return;
    const t = b.textContent;
    picked = picked.includes(t) ? picked.filter(x => x !== t) : [...picked, t];
    drawChips();
  });

  // ---- form ----
  const form = document.getElementById('pform');
  const status = document.getElementById('pstatus');
  const fb = document.getElementById('pfallback');
  const val = id => document.getElementById(id).value.trim();
  const summary = () => [
    'Business: ' + val('p-biz'), 'Contact: ' + val('p-name') + ' <' + val('p-email') + '>', 'Type: ' + val('p-type'),
    'Location: ' + (val('p-town') || 'not given'), 'Website: ' + (val('p-site') || 'not given'),
    'Interested in: ' + (picked.join(', ') || 'not sure yet'), '', val('p-msg')].join('\n');

  form.addEventListener('submit', async e => {
    e.preventDefault();
    fb.hidden = true;
    if (!val('p-biz') || !val('p-name') || !/^\S+@\S+\.\S+$/.test(val('p-email')) || !val('p-msg')) {
      status.textContent = 'Please add your business, name, a valid email and a short message.';
      return;
    }
    if (!FORM_ENDPOINT) {
      status.textContent = 'Our online form is not connected yet, so nothing was sent. You can email it to us instead:';
      document.getElementById('pmail').href = 'mailto:' + EMAIL + '?subject=' + encodeURIComponent('Working together: ' + val('p-biz')) + '&body=' + encodeURIComponent(summary());
      fb.hidden = false;
      return;
    }
    try {
      const data = new FormData(form);
      data.append('interests', picked.join(', '));
      data.append('_subject', 'Partnership inquiry from ' + val('p-biz'));
      const r = await fetch(FORM_ENDPOINT, { method: 'POST', body: data, headers: { Accept: 'application/json' } });
      if (!r.ok) throw new Error();
      form.reset(); picked = []; drawChips();
      status.textContent = "Thank you! Jeff and Debbye will get back to you within a few days.";
    } catch {
      status.textContent = 'Sorry, that did not send. Please email us at ' + EMAIL + '.';
    }
  });

  document.getElementById('pcopy').addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(summary()); status.textContent = 'Copied. Paste it into an email to ' + EMAIL + '.'; }
    catch { status.textContent = 'Copying is blocked here. Please email ' + EMAIL + '.'; }
  });

  document.getElementById('yr').textContent = new Date().getFullYear();
}
