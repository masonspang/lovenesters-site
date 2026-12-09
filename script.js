{
  // ---- Settings to change when this goes live ----
  const CHANNEL_ID = 'UCCRDJuXPxbl6-imnFS16xlw';
  // Paste a Formspree (or similar) endpoint here to make the contact form deliver email.
  const FORM_ENDPOINT = '';

  // ---- States ("Where we roam") ----
  const states = [
    { name: 'Wisconsin', blurb: 'Madison, the Dells, Eau Claire, Lake Geneva and more.' },
    { name: 'Minnesota', blurb: 'Mall of America and the North Shore of Lake Superior.' },
    { name: 'Michigan', blurb: 'Mackinac Island and the Lake Superior shore.' },
    { name: 'Iowa', blurb: 'The Amana Colonies and the Great River Road.' },
    { name: 'And nearby', blurb: "Ontario's side of the Lake Superior Circle Tour." }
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
  facade.addEventListener('click', e => {
    if (!canEmbed) return; // preview sandbox blocks YouTube; let the link open the channel
    e.preventDefault();
    const f = document.createElement('iframe');
    f.src = 'https://www.youtube-nocookie.com/embed/videoseries?list=UU' + CHANNEL_ID.slice(2) + '&autoplay=1';
    f.title = 'Lovenesters latest videos';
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
      const r = await fetch(FORM_ENDPOINT, { method: 'POST', body: new FormData(form), headers: { Accept: 'application/json' } });
      if (!r.ok) throw new Error();
      form.reset();
      status.textContent = 'Thanks! Your message is on its way to Jeff and Debbye.';
    } catch {
      status.textContent = 'Sorry, that did not send. Please try again in a moment.';
    }
  });

  document.getElementById('yr').textContent = new Date().getFullYear();
}
