{
  // ---- Settings to change when this goes live ----
  const CHANNEL_ID = 'UCCRDJuXPxbl6-imnFS16xlw';
  // Paste a Formspree (or similar) endpoint here to make the contact form deliver email.
  const FORM_ENDPOINT = 'https://formspree.io/f/mvkrbdzl';

  // ---- States ("Where we roam") ----
  const states = [
    { name: 'Wisconsin', blurb: 'The Dells, Door County, Madison, Milwaukee and dozens of small towns.' },
    { name: 'Minnesota', blurb: 'Mall of America, New Ulm, Stillwater and the North Shore.' },
    { name: 'Michigan', blurb: 'Mackinac, Pictured Rocks, Sleeping Bear and the Keweenaw.' },
    { name: 'Iowa', blurb: 'Decorah, Dubuque, Pella and the Amana Colonies.' },
    { name: 'And nearby', blurb: "South Dakota's Black Hills, Galena and Lake Superior's Canadian shore." }
  ];
  const yt = q => 'https://www.youtube.com/@Lovenesters/search?query=' + encodeURIComponent(q);
  document.getElementById('sgrid').innerHTML = states.map(s => `
    <a class="stop" href="${s.name === 'And nearby' ? 'https://www.youtube.com/@Lovenesters/videos' : yt(s.name)}" target="_blank" rel="noopener">
      <svg aria-hidden="true"><use href="#pin"/></svg>
      <strong>${s.name}</strong><span>${s.blurb}</span>
    </a>`).join('');

  // ---- Latest videos player ----
  // Click-to-load: the YouTube player only loads when someone presses play (faster page).
  // The "UU" uploads playlist always plays the channel's newest videos first.
  const facade = document.getElementById('facade');
  const canEmbed = !/claude|claudeusercontent/.test(location.hostname);
  // show the newest video's thumbnail and title (data/latest.json is refreshed daily by a GitHub Action)
  let latest = null;
  fetch('data/latest.json?d=' + new Date().toISOString().slice(0, 10)).then(r => r.ok ? r.json() : null).then(v => {
    if (!v || !v.id) return;
    latest = v;
    const img = new Image();
    img.className = 'fthumb'; img.alt = ''; img.decoding = 'async';
    img.onerror = () => { if (!img.src.includes('hqdefault')) img.src = 'https://i.ytimg.com/vi/' + v.id + '/hqdefault.jpg'; else img.remove(); };
    img.src = 'https://i.ytimg.com/vi/' + v.id + '/maxresdefault.jpg';
    facade.querySelector('svg.bg')?.remove();
    facade.prepend(img);
    facade.href = 'https://www.youtube.com/watch?v=' + v.id;
    const cap = facade.querySelector('.cap');
    if (cap) cap.textContent = 'Newest episode: ' + v.title;
  }).catch(() => {});
  facade.addEventListener('click', e => {
    if (!canEmbed) return; // preview sandbox blocks YouTube; let the link open the channel
    e.preventDefault();
    const f = document.createElement('iframe');
    f.src = latest ? 'https://www.youtube-nocookie.com/embed/' + latest.id + '?list=UU' + CHANNEL_ID.slice(2) + '&autoplay=1'
      : 'https://www.youtube-nocookie.com/embed/videoseries?list=UU' + CHANNEL_ID.slice(2) + '&autoplay=1';
    f.title = 'LoveNesters latest videos';
    f.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture';
    f.allowFullscreen = true;
    document.getElementById('player').replaceChildren(f);
  });

  // ---- Contact form ----
  const form = document.getElementById('form');
  const status = document.getElementById('status');
  form.addEventListener('submit', async e => {
    e.preventDefault();
    const name = document.getElementById('f-name').value.trim();
    const email = document.getElementById('f-email').value.trim();
    const msg = document.getElementById('f-msg').value.trim();
    if (!name || !/^\S+@\S+\.\S+$/.test(email) || !msg) {
      status.textContent = 'Please fill in your name, a valid email and a message.';
      return;
    }
    if (!FORM_ENDPOINT) {
      status.textContent = 'Thanks! This draft form is not connected yet, so nothing was sent.';
      return;
    }
    try {
      const fd = new FormData(form); fd.append('_subject', 'Website message from ' + name);
      const r = await fetch(FORM_ENDPOINT, { method: 'POST', body: fd, headers: { Accept: 'application/json' } });
      if (!r.ok) throw new Error();
      form.reset();
      status.textContent = 'Thanks! Your message is on its way to Jeff and Debbye.';
    } catch {
      status.textContent = 'Sorry, that did not send. Please try again in a moment.';
    }
  });

  document.getElementById('yr').textContent = new Date().getFullYear();
}

// ---- hero: the animated logo plays once, then fades to a photo slideshow ----
(() => {
  const v = document.querySelector('.intro'), b = document.querySelector('.replay');
  const slides = [...document.querySelectorAll('.slides img')];
  if (!v) return;
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let timer = 0, i = 0;
  const show = n => { slides[i]?.classList.remove('on'); i = n % slides.length; slides[i]?.classList.add('on'); };
  const toPhotos = () => {
    clearTimeout(fallback);
    v.classList.add('gone'); b.hidden = false;
    clearInterval(timer);
    if (!still && slides.length > 1) timer = setInterval(() => show(i + 1), 5500);
  };
  // If the video can't autoplay (or fails to load), go straight to the photos.
  const fallback = setTimeout(() => { if (v.paused || v.ended) toPhotos(); }, 2500);
  v.addEventListener('ended', () => setTimeout(toPhotos, 600));
  v.addEventListener('error', toPhotos);
  if (still) { v.removeAttribute('autoplay'); v.pause(); toPhotos(); }
  b.addEventListener('click', () => {
    clearInterval(timer); b.hidden = true; show(0);
    v.classList.remove('gone'); v.currentTime = 0; v.play().catch(toPhotos);
  });
})();
