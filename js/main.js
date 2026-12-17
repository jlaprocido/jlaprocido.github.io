/* Nav highlight, resume expand-all, photo strip buttons, copy email, live bot stats. */

/* Highlight the section in view */
const links = [...document.querySelectorAll('.nav a[href^="#"]')];
const spy = new IntersectionObserver(es => es.forEach(e => {
  if (e.isIntersecting) links.forEach(a => {
    if (a.hash === '#' + e.target.id) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
  });
}), { rootMargin: '-40% 0px -55% 0px' });
links.forEach(a => { const s = document.querySelector(a.hash); if (s) spy.observe(s); });

/* Resume: expand/collapse all */
const xps = [...document.querySelectorAll('.xp')];
const all = document.getElementById('xp-all');
all.addEventListener('click', () => {
  const open = all.textContent.startsWith('Expand');
  xps.forEach(x => { x.open = open; });
  all.textContent = open ? 'Collapse all' : 'Expand all';
});

/* Photo strip buttons */
const track = document.querySelector('.strip__track');
document.querySelectorAll('.strip__btns button').forEach(b => b.addEventListener('click', () =>
  track.scrollBy({ left: (b.dataset.dir === 'next' ? 1 : -1) * track.clientWidth * .7, behavior: 'smooth' })));

/* Copy email: instant visible feedback */
const copy = document.getElementById('copy'), msg = document.getElementById('copy-msg');
copy.addEventListener('click', async () => {
  try { await navigator.clipboard.writeText(copy.dataset.email); copy.textContent = 'Copied \u2713'; msg.textContent = 'Email address copied.'; }
  catch { msg.textContent = 'Could not copy automatically. Select the address above and press Ctrl+C.'; }
  setTimeout(() => { copy.textContent = 'Copy email'; msg.textContent = ''; }, 3000);
});

/* Live bot numbers: read the published dashboard, keep the snapshot in the HTML on failure */
(async () => {
  const box = document.getElementById('live');
  try {
    const res = await fetch(box.dataset.source, { cache: 'no-store' });
    if (!res.ok) throw new Error(res.status);
    const doc = new DOMParser().parseFromString(await res.text(), 'text/html');
    const stats = {};
    doc.querySelectorAll('.stat').forEach(s => { stats[s.querySelector('.label').textContent.trim()] = s.querySelector('.value').textContent.trim(); });
    let filled = 0;
    box.querySelectorAll('[data-key]').forEach(el => { const v = stats[el.dataset.key]; if (v) { el.textContent = v.replace('-', '\u2212'); filled++; } });
    if (!filled) throw new Error('no stats');
    box.classList.add('live--on');
    document.getElementById('live-status').textContent = 'Live from the dashboard';
    const u = (doc.querySelector('.updated')?.textContent || '').replace('Last updated:', '').trim();
    const t = new Date(u.replace(' UTC', 'Z').replace(' ', 'T'));
    if (u) document.getElementById('live-time').textContent = 'Updated ' + (isNaN(t) ? u
      : t.toLocaleString(undefined, { month: 'short', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit', timeZoneName: 'short' }));
  } catch { /* keep snapshot */ }
})();
