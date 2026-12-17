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

/* Live numbers: read both published dashboards, keep the snapshot in the HTML on failure */
const liveFmt = { month: 'short', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit', timeZoneName: 'short' };
const num = v => parseFloat(String(v).replace(/[\u2212\u2013]/g, '-').replace(/[$,%+\s]/g, ''));
async function readDashboard(url) {
  const res = await fetch(url, { cache: 'no-store' });
  if (!res.ok) throw new Error(res.status);
  const doc = new DOMParser().parseFromString(await res.text(), 'text/html');
  const stats = {};
  doc.querySelectorAll('.stat').forEach(s => { const l = s.querySelector('.label'), v = s.querySelector('.value'); if (l && v) stats[l.textContent.trim()] = v.textContent.trim(); });
  return { stats, updated: (doc.querySelector('.updated')?.textContent || '').replace('Last updated:', '').trim() };
}
// fills the box only when the dashboard has a real Equity number; returns {equity, ret} or null
function fillBox(box, data, statusEl, timeEl) {
  if (!data || !isFinite(num(data.stats['Equity']))) return null;
  let filled = 0;
  box.querySelectorAll('[data-key]').forEach(el => { const v = data.stats[el.dataset.key]; if (v) { el.textContent = v.replace('-', '\u2212'); filled++; } });
  if (!filled) return null;
  box.classList.add('live--on');
  statusEl.textContent = 'Live from the dashboard';
  const t = new Date(data.updated.replace(/(\d{2})-(\d{2})-(\d{4}) /, '$3-$1-$2T').replace(' UTC', 'Z'));
  if (data.updated) timeEl.textContent = 'Updated ' + (isNaN(t) ? data.updated : t.toLocaleString(undefined, liveFmt));
  return { equity: num(data.stats['Equity']), ret: num(data.stats['Total PnL']) / 100 };
}
async function orbTestStatus(url) {
  const el = document.getElementById('orb-test');
  try {
    const res = await fetch(url, { cache: 'no-store' });
    if (!res.ok) throw new Error(res.status);
    const p = (await res.json())?.walkforward_mcpt?.p_value;
    if (typeof p !== 'number' || !isFinite(p)) return;
    const shown = p < 0.01 ? '< 0.01' : '= ' + p.toFixed(2);
    if (p < 0.05) { el.textContent = `Passed a permutation test (p ${shown})`; el.classList.add('strat__test--pass'); }
    else el.textContent = `In testing: permutation p ${shown}`;
  } catch { /* keep "in progress" */ }
}
(async () => {
  const sma = document.getElementById('live'), orb = document.getElementById('live-orb');
  orbTestStatus(orb.dataset.test);
  const [s, o] = await Promise.all([sma.dataset.source, orb.dataset.source].map(u => readDashboard(u).catch(() => null)));
  const a = fillBox(sma, s, document.getElementById('live-status'), document.getElementById('live-time'));
  const b = fillBox(orb, o, document.getElementById('orb-status'), document.getElementById('orb-time'));
  // combined row only when both are live: each start = equity / (1 + total return)
  if (a && b && [a.ret, b.ret].every(isFinite)) {
    const equity = a.equity + b.equity, r = equity / (a.equity / (1 + a.ret) + b.equity / (1 + b.ret)) - 1;
    document.getElementById('total-equity').textContent = equity.toLocaleString('en-US', { style: 'currency', currency: 'USD' });
    document.getElementById('total-return').textContent = (r >= 0 ? '+' : '\u2212') + Math.abs(r * 100).toFixed(2) + '%';
    document.getElementById('live-total').classList.replace('is-off', 'live--on');
  }
})();
