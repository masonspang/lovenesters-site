{
  // Shared by every page: footer, newsletter signup and share buttons.
  // Settings to change when the site goes live:
  const NEWSLETTER_ENDPOINT = 'https://formspree.io/f/mvkrbdzl'; // e.g. a Mailchimp, Kit or Beehiiv form URL, or a Formspree URL
  const EMAIL = 'lovenestersadventures@gmail.com';

  const me = document.currentScript;
  const root = (me && me.dataset.root) || '';
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  const nlForm = (id, big) => `
    <form class="nl ${big ? 'nl-big' : ''}" data-nl novalidate>
      <label class="nl-row"><span class="sr">Email address</span>
        <input type="email" name="email" placeholder="you@example.com" autocomplete="email" required>
        <button class="btn btn-heart" type="submit">Notify me</button>
      </label>
      <p class="nl-status" role="status"></p>
    </form>`;

  // ---- social icons in the top banner ----
  const navWrap = document.querySelector('.nav .wrap');
  if (navWrap && !navWrap.querySelector('.navsocial')) {
    const d = document.createElement('div');
    d.className = 'navsocial';
    d.innerHTML = `<a href="https://www.youtube.com/@Lovenesters" target="_blank" rel="noopener" aria-label="LoveNesters on YouTube"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="1" y="4" width="22" height="16" rx="5" fill="#FF0000"/><path d="M10 8.5v7l6-3.5z" fill="#fff"/></svg></a><a href="https://www.facebook.com/LoveNesters/" target="_blank" rel="noopener" aria-label="LoveNesters on Facebook"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="11" fill="#1877F2"/><path d="M13.3 23v-8.2h2.8l.4-3.3h-3.2V9.4c0-.9.3-1.6 1.6-1.6h1.7V4.9a22 22 0 0 0-2.5-.1c-2.5 0-4.2 1.5-4.2 4.3v2.4H7.1v3.3h2.8V23z" fill="#fff"/></svg></a><a href="https://www.instagram.com/Lovenesters/" target="_blank" rel="noopener" aria-label="LoveNesters on Instagram"><svg viewBox="0 0 24 24" aria-hidden="true"><defs><linearGradient id="ig-nav" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stop-color="#F77737"/><stop offset=".45" stop-color="#E1306C"/><stop offset="1" stop-color="#C13584"/></linearGradient></defs><rect x="1" y="1" width="22" height="22" rx="6.5" fill="url(#ig-nav)"/><rect x="5.5" y="5.5" width="13" height="13" rx="4" fill="none" stroke="#fff" stroke-width="1.8"/><circle cx="12" cy="12" r="3.2" fill="none" stroke="#fff" stroke-width="1.8"/><circle cx="16.3" cy="7.7" r="1" fill="#fff"/></svg></a>`;
    navWrap.appendChild(d);
  }

  // ---- footer ----
  const foot = document.getElementById('site-footer');
  if (foot) {
    foot.innerHTML = `
      <div class="wrap fgrid2">
        <div class="fcol fnl">
          <a class="brand" href="${root}index.html"><img src="${root}images/logo-white-128.png" alt="" width="44" height="44">LoveNesters</a>
          <p>Get an email when a new video drops. No spam.</p>
          ${nlForm('foot')}
        </div>
        <nav class="fcol" aria-label="Explore"><b>Explore</b>
          <a href="${root}index.html#videos">Videos</a><a href="${root}plan.html">Plan a trip</a><a href="${root}map.html">Adventure map</a>
          <a href="${root}events.html">Events</a><a href="${root}resources.html">Trip resources</a></nav>
        <nav class="fcol" aria-label="About"><b>About</b>
          <a href="${root}index.html#about">Our story</a><a href="${root}partners.html">Work with us</a><a href="${root}index.html#contact">Contact</a></nav>
        <nav class="fcol" aria-label="Follow"><b>Follow</b>
          <a href="https://www.youtube.com/@Lovenesters" target="_blank" rel="noopener">YouTube</a>
          <a href="https://www.facebook.com/LoveNesters/" target="_blank" rel="noopener">Facebook</a>
          <a href="https://www.instagram.com/Lovenesters/" target="_blank" rel="noopener">Instagram</a>
          <a href="https://lovenesters-shop.fourthwall.com/" target="_blank" rel="noopener">Merch shop</a></nav>
      </div>
      <div class="wrap femail">Email us: <a href="mailto:${EMAIL}">${EMAIL}</a></div>
      <div class="wrap flegal">
        <p>© ${new Date().getFullYear()} LoveNesters · Jeff and Debbye · Made in the Midwest<span id="yr" hidden></span></p>
        <p>Some links on this site may be affiliate links. If you buy through them we may earn a small commission at no extra cost to you. Hosted or sponsored visits are always disclosed in our videos.</p>
      </div>`;
  }
  for (const slot of document.querySelectorAll('[data-nl-slot]')) slot.innerHTML = nlForm('slot', true);

  // ---- newsletter submit ----
  document.addEventListener('submit', async e => {
    const f = e.target.closest('[data-nl]');
    if (!f) return;
    e.preventDefault();
    const status = f.querySelector('.nl-status');
    const email = f.email.value.trim();
    if (!/^\S+@\S+\.\S+$/.test(email)) { status.textContent = 'Please enter a valid email address.'; return; }
    if (!NEWSLETTER_ENDPOINT) {
      const body = 'Please add me to the LoveNesters email list: ' + email;
      status.innerHTML = `Our sign-up list isn't connected yet, so nothing was sent. <a href="mailto:${EMAIL}?subject=${encodeURIComponent('Add me to your email list')}&body=${encodeURIComponent(body)}">Email us to join</a>.`;
      return;
    }
    try {
      const fd = new FormData(f); fd.append('_subject', 'New video alert signup');
      const r = await fetch(NEWSLETTER_ENDPOINT, { method: 'POST', body: fd, headers: { Accept: 'application/json' } });
      if (!r.ok) throw new Error();
      f.reset();
      status.textContent = "You're in! We'll email you when a new video drops.";
    } catch {
      status.textContent = 'Sorry, that did not go through. Please try again later.';
    }
  });

  // ---- share buttons: <button data-share="url" data-title="..."> ----
  document.addEventListener('click', async e => {
    const b = e.target.closest('[data-share]');
    if (!b) return;
    e.preventDefault();
    e.stopPropagation();
    const url = b.dataset.share, title = b.dataset.title || 'LoveNesters';
    const say = t => { const old = b.textContent; b.textContent = t; setTimeout(() => { b.textContent = old; }, 1800); };
    try {
      if (navigator.share) { await navigator.share({ title, url }); return; }
    } catch (err) { if (err && err.name === 'AbortError') return; }
    try { await navigator.clipboard.writeText(url); say('Link copied'); }
    catch { window.prompt ? say('Copy: ' + url.replace(/^https?:\/\//, '')) : say('Copy blocked'); }
  }, true);
  window.LN_SHARE_BTN = (url, title) => `<button type="button" class="sharebtn" data-share="${esc(url)}" data-title="${esc(title)}" aria-label="Share ${esc(title)}">Share</button>`;
}
