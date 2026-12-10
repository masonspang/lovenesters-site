{
  // Same form service as the contact form: paste a Formspree (or similar) URL here to receive inquiries by email.
  const FORM_ENDPOINT = '';
  const EMAIL = 'lovenestersadventures@gmail.com';

  const places = window.PLACES || [];
  const more = window.MORE_VIDEOS || [];
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  // ---- quick facts, counted from the site's own data ----
  const vids = new Set([...places.flatMap(p => p.videos.map(v => v.id)), ...more.map(v => v.id)]).size;
  const states = new Set(places.map(p => p.state)).size;
  // From the media kit. Update these from YouTube Studio when they change.
  const KIT = { subscribers: '12.6K', monthlyViews: '100K', totalViews: '2.5M' };
  document.getElementById('facts').innerHTML = [
    [KIT.subscribers, 'YouTube subscribers'], [KIT.monthlyViews, 'average views a month'], [KIT.totalViews, 'total views'],
    [Math.floor(vids / 10) * 10 + '+', 'videos published'], [places.length, 'places on our map'], ['Weekly', 'new episodes']
  ].map(([n, l]) => `<li><b>${esc(n)}</b><span>${esc(l)}</span></li>`).join('');

  // ---- a sample of featured places (the ones with a website link) ----
  const feat = places.filter(p => p.site && p.state !== 'Ontario').slice(0, 14);
  document.getElementById('featured').innerHTML = feat.map(p => `<a href="${esc(p.site)}" target="_blank" rel="noopener">${esc(p.name)}</a>`).join(' · ');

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
