/* OOS website behaviour. No libraries. */
(() => {
const C = window.OOS_CONFIG || {};
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const J = id => { const el = document.getElementById(id); try { return el ? JSON.parse(el.textContent) : null } catch (e) { return null } };
const UI = J('ui') || {};
const lang = document.documentElement.lang === 'ar' ? 'ar' : 'en';
const store = { get(k, d) { try { const v = localStorage.getItem('oos.' + k); return v == null ? d : JSON.parse(v) } catch (e) { return d } },
                set(k, v) { try { localStorage.setItem('oos.' + k, JSON.stringify(v)) } catch (e) {} } };

/* ---------- analytics (GoatCounter, only when a code is set) ---------- */
function track(name) { try { window.goatcounter && window.goatcounter.count && window.goatcounter.count({ path: name, title: name, event: true }) } catch (e) {} }
if (C.GOATCOUNTER) { const s = document.createElement('script'); s.async = true; s.src = 'https://gc.zgo.at/count.js'; s.dataset.goatcounter = 'https://' + C.GOATCOUNTER + '.goatcounter.com/count'; document.head.appendChild(s) }

/* ---------- header, bands, rail and node field (same system as the home page) ---------- */
const top = $('.top'), mb = $('#mb'), mm = $('#mm');
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
if (RM) document.documentElement.classList.add('rm');
const pad2 = n => String(n).padStart(2, '0');
if (mb && mm) {
  mb.addEventListener('click', () => { const o = mm.hidden; mm.hidden = !o; mb.setAttribute('aria-expanded', o); if (o) top.classList.remove('clear') });
  $$('a', mm).forEach(a => a.addEventListener('click', () => { mm.hidden = true; mb.setAttribute('aria-expanded', 'false') }));
}
$$('[data-lang]').forEach(a => a.addEventListener('click', () => store.set('lang', a.dataset.lang)));
$$('[data-year]').forEach(el => el.textContent = new Date().getFullYear());
const bands = $$('main section[class*="t-"], .foot');
if (bands.length && top) {
  document.documentElement.classList.add('tone');
  const toneOf = b => (b.className.match(/t-(ink|soft|gold|ocean|white)/) || [0, 'soft'])[1];
  const named = bands.filter(b => b.tagName === 'SECTION');
  const nameOf = b => (b.dataset.name || ($('h1,h2', b) || {}).textContent || '').trim();
  const snl = $('#snl'), cur = $('#cur'), prog = $('#prog');
  if (snl) {
    snl.innerHTML = named.map((b, k) => { if (!b.id) b.id = 's' + (k + 1); return '<li><a href="#' + b.id + '"><span></span><i></i></a></li>' }).join('');
    $$('a span', snl).forEach((sp, k) => sp.textContent = nameOf(named[k]));
  }
  if ($('#snOf')) $('#snOf').textContent = '/ ' + pad2(named.length);
  if (named.length < 2) { if ($('.sn')) $('.sn').hidden = true; if (cur) cur.hidden = true }
  if ($('.qbar')) document.body.classList.add('qpage');
  let last = -1;
  const tick = () => {
    const vh = innerHeight, mid = vh * .45;
    let k = 0; bands.forEach((b, n) => { if (b.getBoundingClientRect().top <= mid) k = n });
    const b = bands[k], t = toneOf(b);
    if (document.body.dataset.tone !== t) document.body.dataset.tone = t;
    top.classList.toggle('clear', scrollY < 24 && (!mm || mm.hidden));
    const p = scrollY / Math.max(1, document.documentElement.scrollHeight - vh);
    if (prog) prog.style.transform = 'scaleX(' + Math.min(1, p) + ')';
    const nk = named.indexOf(b) >= 0 ? named.indexOf(b) : named.length - 1;
    if (nk !== last && snl) {
      last = nk; $$('a', snl).forEach((a, n) => a.setAttribute('aria-current', n === nk));
      if ($('#snN')) $('#snN').textContent = pad2(nk + 1); if ($('#snT')) $('#snT').textContent = nameOf(named[nk]);
    }
    if (!RM) $$('main .sec').forEach(s => { const r = s.getBoundingClientRect(); const e = Math.max(0, Math.min(1, (vh - r.top) / (vh * .55))); s.style.setProperty('--e', r.top < 0 ? 1 : e.toFixed(3)) });
  };
  addEventListener('scroll', tick, { passive: true }); addEventListener('resize', tick); tick();
}
/* node field: a quiet live trace of connected points, as on the home page */
const cv = $('#cv');
if (cv && cv.getContext && !RM) {
  const g = cv.getContext('2d'); let W = 0, H = 0, P = [];
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  const size = () => {
    W = cv.clientWidth; H = cv.clientHeight; cv.width = W * dpr; cv.height = H * dpr; g.setTransform(dpr, 0, 0, dpr, 0, 0);
    const n = Math.round(Math.min(46, W * H / 26000));
    P = Array.from({ length: n }, (_, i) => ({ x: Math.random() * W, y: Math.random() * H, vx: (Math.random() - .5) * .18, vy: (Math.random() - .5) * .18, g: i % 9 === 0 }));
  };
  size(); addEventListener('resize', size);
  const draw = () => {
    const fg = getComputedStyle(document.body).color;
    g.clearRect(0, 0, W, H);
    for (const p of P) { p.x += p.vx; p.y += p.vy; if (p.x < 0 || p.x > W) p.vx *= -1; if (p.y < 0 || p.y > H) p.vy *= -1 }
    g.lineWidth = 1; g.strokeStyle = fg;
    for (let i = 0; i < P.length; i++) for (let j = i + 1; j < P.length; j++) {
      const a = P[i], b = P[j], d = Math.hypot(a.x - b.x, a.y - b.y);
      if (d < 150) { g.globalAlpha = (1 - d / 150) * .14; g.beginPath(); g.moveTo(a.x, a.y); g.lineTo(b.x, b.y); g.stroke() }
    }
    for (const p of P) { g.globalAlpha = p.g ? .9 : .22; g.fillStyle = p.g ? '#E2A811' : fg; g.beginPath(); g.arc(p.x, p.y, p.g ? 3 : 1.8, 0, 7); g.fill() }
    g.globalAlpha = 1; requestAnimationFrame(draw);
  };
  requestAnimationFrame(draw);
}

/* ---------- release dates: a note goes live on its posting day ---------- */
const pad = n => String(n).padStart(2, '0');
const ymd = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
const START = (C.CAMPAIGN_START || '2027-01-03').split('-').map(Number);
const relDate = i => new Date(START[0], START[1] - 1, START[2] + Math.floor(i / 3) * 7 + [0, 2, 4][i % 3], 12);
const TODAY = ymd(new Date());
const live = (i, starter) => starter || ymd(relDate(i)) <= TODAY;
const dated = i => ymd(relDate(i)) <= TODAY;
const fmt = (d, long) => d.toLocaleDateString(lang === 'ar' ? 'ar-JO-u-nu-latn' : 'en-GB', long ? { weekday: 'long', day: 'numeric', month: 'long' } : { day: 'numeric', month: 'short', year: 'numeric' });
const order = (a, b) => { /* newest scheduled first, then the basics */
  const da = dated(+a.dataset.i) ? +a.dataset.i : -1, db = dated(+b.dataset.i) ? +b.dataset.i : -1;
  return db - da || (+a.dataset.i) - (+b.dataset.i) };
const prestart = TODAY < ymd(relDate(0));
$$('[data-prestart]').forEach(el => { el.hidden = !prestart; const s = $('[data-startdate]', el); if (s) s.textContent = fmt(relDate(0), true) });

function prepCards(cards) {
  cards.forEach(c => { const i = +c.dataset.i, ok = live(i, c.hasAttribute('data-starter')); c.hidden = !ok; c.dataset.live = ok ? '1' : '';
    const d = $('[data-date]', c); if (d) d.textContent = dated(i) ? fmt(relDate(i)) : '' });
  return cards.filter(c => c.dataset.live).sort(order);
}
/* home: latest notes */
$$('[data-latest]').forEach(box => {
  const n = +box.dataset.latest, cards = prepCards($$('[data-i]', box));
  cards.forEach((c, k) => { c.hidden = k >= n; c.style.order = k;
    if (k > 0) { c.classList.remove('feat'); const m = $('.mini', c); if (m) m.remove(); const l = $('.lead', c); if (l) { l.className = 'mut'; l.style.fontSize = '15px' } } });
  if (cards[0] && dated(+cards[0].dataset.i) && ymd(relDate(+cards[0].dataset.i)) >= ymd(new Date(Date.now() - 7 * 864e5))) {
    const m = $('.meta', cards[0]); if (m) m.insertAdjacentHTML('afterbegin', '<span class="tag" style="background:var(--gold);border-color:var(--gold);color:var(--ink)">' + (lang === 'ar' ? 'جديد' : 'New') + '</span>') }
});
/* library */
const lib = $('[data-lib]');
if (lib) {
  const cards = prepCards($$('[data-i]', lib)); cards.forEach((c, k) => c.style.order = k);
  const all = $$('[data-i]', lib), upcoming = all.filter(c => !c.dataset.live).map(c => +c.dataset.i).sort((a, b) => a - b);
  const soon = $('[data-soon]');
  if (upcoming.length && soon) { soon.hidden = false; $('[data-count]', soon).textContent = upcoming.length; $('[data-next]', soon).textContent = fmt(relDate(upcoming[0]), true) }
  const btns = $$('.filters button'), empty = $('[data-empty]');
  const apply = f => { let shown = 0; cards.forEach(c => { const ok = !f || c.dataset.series === f; c.hidden = !ok; if (ok) shown++ }); if (empty) empty.hidden = shown > 0 };
  btns.forEach(b => b.addEventListener('click', () => { btns.forEach(x => x.setAttribute('aria-pressed', x === b)); apply(b.dataset.f); history.replaceState(null, '', b.dataset.f ? '#' + b.dataset.f : location.pathname) }));
  const h = location.hash.slice(1); const hb = btns.find(b => b.dataset.f === h); if (hb) hb.click();
}

/* ---------- note page ---------- */
const art = $('[data-note]');
if (art) {
  const i = +art.dataset.i, nd = J('ndata'), ok = live(i, art.hasAttribute('data-starter'));
  $$('[data-unlocked]').forEach(el => el.hidden = !ok); $$('[data-locked]').forEach(el => el.hidden = ok);
  $$('[data-date]', art).forEach(el => el.textContent = dated(i) ? fmt(relDate(i)) : '');
  $$('[data-date-long]').forEach(el => el.textContent = fmt(relDate(i), true));
  /* previous / next */
  const pn = $('[data-pn]');
  if (pn && nd) {
    const isLive = k => live(k, nd.starter.includes(nd.slugs[k]));
    let p = -1, n = -1; for (let k = i - 1; k >= 0; k--) if (isLive(k)) { p = k; break }
    for (let k = i + 1; k < nd.slugs.length; k++) if (isLive(k)) { n = k; break }
    const pre = lang === 'ar' ? '/ar' : '', link = (k, lbl) => `<a href="${pre}/notes/${nd.slugs[k]}/"><span>${lbl}</span><b>${esc(nd.titles[k])}</b></a>`;
    let h = p >= 0 ? link(p, nd.L.prev) : '<span></span>';
    if (n >= 0) h += link(n, nd.L.next);
    else if (i + 1 < nd.slugs.length) h += `<a href="#join" onclick="return false" style="cursor:default"><span>${nd.L.next_on}</span><b>${fmt(relDate(Math.max(i + 1, firstFuture(nd))), true)}</b></a>`;
    pn.innerHTML = ok ? h : '';
  }
  /* checklists remember their ticks */
  const boxes = $$('[data-ck]'), prog = $('[data-prog]');
  const upd = () => { if (!prog || !boxes.length) return; const d = boxes.filter(b => b.checked).length; prog.hidden = false; $('[data-pc]', prog).textContent = d + '/' + boxes.length };
  boxes.forEach(b => { b.checked = !!store.get('ck.' + b.dataset.ck, false); b.addEventListener('change', () => { store.set('ck.' + b.dataset.ck, b.checked); upd(); if (boxes.every(x => x.checked)) track('checklist-done/' + art.dataset.slug) }) });
  upd();
  const rs = $('[data-reset]'); if (rs) rs.addEventListener('click', () => { boxes.forEach(b => { b.checked = false; store.set('ck.' + b.dataset.ck, false) }); upd() });
  /* polls */
  $$('[data-poll]').forEach(pl => { const bs = $$('button', pl), ans = $('.ans', pl);
    bs.forEach(b => b.addEventListener('click', () => { bs.forEach(x => x.setAttribute('aria-pressed', x === b)); ans.hidden = false; track('poll/' + art.dataset.slug) })) });
}
function firstFuture(nd) { for (let k = 0; k < nd.slugs.length; k++) if (!dated(k)) return k; return 0 }
function esc(s) { return String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])) }

/* copy, print, share */
function toast(msg, btn) { if (!btn) return; const t = btn.textContent; btn.textContent = msg; setTimeout(() => btn.textContent = t, 1600) }
async function copy(text, btn) { try { await navigator.clipboard.writeText(text); toast(UI.copied || 'Copied', btn) } catch (e) { prompt('', text) } }
$$('[data-print]').forEach(b => b.addEventListener('click', () => { track('print' + location.pathname); window.print() }));
$$('[data-share]').forEach(b => b.addEventListener('click', async () => {
  const url = location.origin + location.pathname, title = document.title; track('share' + location.pathname);
  if (navigator.share) { try { await navigator.share({ title, url }) } catch (e) {} } else { try { await navigator.clipboard.writeText(url); toast(UI.linkc || 'Link copied', b) } catch (e) { prompt('', url) } } }));
$$('[data-copy]').forEach(b => b.addEventListener('click', () => {
  let text;
  if ($('[data-risks]')) text = riskText();
  else { const h = $('h1').innerText; const body = $('.body [data-unlocked]') || $('.body'); text = h + '\n\n' + body.innerText.replace(/\n{3,}/g, '\n\n') }
  copy(text.trim() + '\n\n' + location.origin + location.pathname + '\nOOS — Order of Systems', b); track('copy' + location.pathname) }));

/* ---------- offerings (home) ---------- */
const od = J('odata'), opan = $('#opan');
if (od && opan) {
  const tabs = $$('.otab');
  const pick = (k, focus) => { tabs.forEach((t, j) => { t.setAttribute('aria-selected', j === k); t.tabIndex = j === k ? 0 : -1 }); if (focus) tabs[k].focus();
    const o = od.o[k];
    opan.innerHTML = `<div class="ocard"><h3>${esc(o.h)}<i class="d">.</i></h3><div><p class="kick" style="margin-bottom:8px">${esc(od.typ)}</p><p class="lead">${esc(o.lead)}</p></div><div><p class="kick" style="margin-bottom:10px">${esc(od.look)}</p><ul>${o.items.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div><p class="rel">${esc(od.sf)} <a href="${o.url}">${esc(o.rel)}</a></p></div>`;
    if (matchMedia('(max-width:860px)').matches) tabs[k].after(opan); else $('.offers').appendChild(opan) };
  tabs.forEach((t, k) => { t.addEventListener('click', () => pick(k)); t.addEventListener('keydown', ev => {
    const dir = document.dir === 'rtl' ? -1 : 1; let n = null;
    if (ev.key === 'ArrowDown' || ev.key === (dir > 0 ? 'ArrowRight' : 'ArrowLeft')) n = (k + 1) % tabs.length;
    if (ev.key === 'ArrowUp' || ev.key === (dir > 0 ? 'ArrowLeft' : 'ArrowRight')) n = (k - 1 + tabs.length) % tabs.length;
    if (n != null) { ev.preventDefault(); pick(n, true) } }) });
  pick(0);
}

/* ---------- community links from config ---------- */
const SOC = [['LINKEDIN', 'LinkedIn'], ['INSTAGRAM', 'Instagram'], ['YOUTUBE', 'YouTube'], ['TIKTOK', 'TikTok']].filter(([k]) => C[k]);
$$('[data-socials]').forEach(el => { el.innerHTML = SOC.map(([k, n]) => `<a href="${esc(C[k])}" target="_blank" rel="noopener">${n}</a>`).join('') });
$$('[data-follow]').forEach(el => el.hidden = !SOC.length);
$$('[data-wa]').forEach(el => { if (C.WHATSAPP_CHANNEL) { el.hidden = false; $('a', el).href = C.WHATSAPP_CHANNEL; $('a', el).addEventListener('click', () => track('whatsapp-click')) } });

/* ---------- starter kit: one short form opens every download ---------- */
let kitWant = '';
function kitOpen(now) {
  if (now) store.set('kit', 1);
  if (!store.get('kit', 0)) return;
  $$('[data-kit-locked]').forEach(el => el.hidden = true); $$('[data-kit-open]').forEach(el => el.hidden = false);
  if (now && kitWant) { const a = document.createElement('a'); a.href = kitWant; a.download = ''; document.body.appendChild(a); a.click(); a.remove(); kitWant = '' }
}
kitOpen(false);
document.addEventListener('click', ev => {
  const a = ev.target.closest && ev.target.closest('[data-kit-dl]'); if (!a) return;
  if (store.get('kit', 0)) { track('kit/' + a.getAttribute('href').split('/').pop()); return }
  ev.preventDefault(); kitWant = a.getAttribute('href'); const g = document.getElementById('get');
  if (g) { g.scrollIntoView({ behavior: 'smooth', block: 'center' }); setTimeout(() => { const i = g.querySelector('input[name=name]'); i && i.focus({ preventScroll: true }) }, 500) }
});

/* ---------- forms (FormSubmit) ---------- */
const okEmail = v => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v);
async function send(payload) {
  if (!C.FORM_TO) throw new Error('off');
  const r = await fetch('https://formsubmit.co/ajax/' + C.FORM_TO, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify(Object.assign({ _template: 'table', _captcha: 'false', page: location.href, language: lang }, payload)) });
  const j = await r.json().catch(() => ({})); if (!r.ok || j.success === 'false' || j.success === false) throw new Error('HTTP ' + r.status);
}
const src = () => { const q = new URLSearchParams(location.search); return ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content'].map(k => q.get(k) || store.get(k, '')).filter(Boolean).join(' / ') };
/* remember where a visitor first came from, so sign-ups show which post brought them */
(() => { const q = new URLSearchParams(location.search); ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content'].forEach(k => { if (q.get(k)) store.set(k, q.get(k)) }) })();
$$('form[data-form]').forEach(f => f.addEventListener('submit', async ev => {
  ev.preventDefault(); const st = $('.st', f), kind = f.dataset.form, btn = $('button[type=submit]', f), fd = new FormData(f);
  const v = k => (fd.get(k) || '').toString().trim(); const fail = m => { st.className = 'st err'; st.textContent = m };
  if (v('_honey')) return;
  if ((kind === 'talk' || kind === 'kit') && !v('name')) return fail(UI.err_name);
  if (!okEmail(v('email'))) return fail(UI.err_email);
  if (kind === 'talk' && v('message').length < 3) return fail(UI.err_msg);
  let payload;
  if (kind === 'talk') payload = { _subject: 'New message from the OOS website', name: v('name'), email: v('email'), company: v('company'), message: v('message'), came_from: src() };
  else if (kind === 'kit') payload = { _subject: 'New Starter Kit lead: ' + v('name'), name: v('name'), email: v('email'), whatsapp: v('whatsapp'), business: v('business'), team_size: v('team'), biggest_time_sink: v('pain'), came_from: src(), _autoresponse: UI.kit_auto };
  else if (kind === 'join') payload = { _subject: 'New community sign-up', email: v('email'), signed_up_on: f.dataset.where, came_from: src(), _autoresponse: UI.join_auto };
  else payload = Object.assign({ _subject: 'Systems check result', email: v('email'), came_from: src(), _autoresponse: UI.join_auto + '\n\n' + (window.__oosResult || '') }, window.__oosResultData || {});
  st.className = 'st'; st.textContent = UI.sending; btn.disabled = true;
  try { await send(payload); st.className = 'st ok'; st.textContent = kind === 'talk' ? UI.sent : kind === 'join' ? UI.join_ok : kind === 'kit' ? UI.kit_ok : UI.res_ok; f.reset(); track('form/' + kind); if (kind === 'kit') kitOpen(true) }
  catch (e) { if (kind === 'kit') { kitOpen(true); return } fail(e.message === 'off' ? UI.off_form : UI.err_send + ' ' + (C.FORM_TO.includes('@') ? C.FORM_TO : 'the email on this page')) }
  finally { btn.disabled = false }
}));

/* ---------- systems check ---------- */
const cd = J('cdata'), quiz = $('[data-quiz]');
if (cd && quiz) {
  const ans = store.get('check', Array(10).fill(null)), see = $('[data-see]'), nEl = $('[data-n]'), res = $('[data-result]'), mail = $('[data-mail]');
  const qis = $$('.qi', quiz);
  const sync = () => { qis.forEach((q, k) => $$('button', q).forEach(b => b.setAttribute('aria-pressed', ans[k] === +b.dataset.v)));
    const n = ans.filter(a => a !== null).length; nEl.textContent = n; see.disabled = n < 10; store.set('check', ans) };
  qis.forEach((q, k) => $$('button', q).forEach(b => b.addEventListener('click', () => { ans[k] = +b.dataset.v; sync();
    if (k === 0 && ans.filter(a => a !== null).length === 1) track('check/start');
    const nx = qis.find((x, j) => ans[j] === null); if (nx && innerWidth < 760) nx.scrollIntoView({ behavior: 'smooth', block: 'center' }) })));
  const show = () => {
    const score = ans.reduce((s, a) => s + (a || 0), 0), area = [0, 0, 0, 0, 0];
    ans.forEach((a, k) => area[cd.area[k]] += a || 0);
    const band = cd.band[score <= 4 ? 0 : score <= 7 ? 1 : 2];
    const weak = area.map((v, k) => [v, k]).sort((a, b) => a[0] - b[0] || a[1] - b[1]).filter(x => x[0] < 2).slice(0, 2).map(x => x[1]);
    const pick = weak.length ? weak : [area.indexOf(Math.min(...area))];
    let fixes = '';
    pick.forEach(k => cd.notes[k].forEach(n => { const ok = live(n.i, false) || ['order-of-systems', 'def-sop', 'def-risk', 'def-digital-enablement', 'def-workflow'].includes(n.slug);
      fixes += ok ? `<a href="${n.url}?utm_source=check&utm_medium=tool"><b>${esc(n.t)}</b><span>${esc(cd.areas[k])} →</span></a>`
                  : `<a href="${n.url}" style="opacity:.6"><b>${esc(n.t)}</b><span>${fmt(relDate(n.i))}</span></a>` }));
    res.innerHTML = `<div class="res"><div style="display:flex;flex-wrap:wrap;gap:8px 28px;align-items:end"><div class="score">${score}<small> ${esc(cd.L.score_of)}</small></div><div style="display:grid;gap:8px;max-width:46ch"><h2>${esc(band[0])}<i class="d">.</i></h2><p style="color:var(--mut)">${esc(band[1])}</p></div></div>
      <div class="areas">${cd.areas.map((a, k) => `<div><span>${esc(a)}${pick.includes(k) ? ' · <b style="color:var(--gold)">' + esc(cd.L.weakest) + '</b>' : ''}</span><span class="m"><i class="${area[k] > 0 ? 'on' : ''}"></i><i class="${area[k] > 1 ? 'on' : ''}"></i></span></div>`).join('')}</div>
      <div style="display:grid;gap:12px"><p class="kick">${esc(cd.L.fix_h)}</p><div class="fix">${fixes}</div></div>
      <p style="color:var(--mut);font-size:15px">${esc(cd.L.rel_off)} <b style="color:#fff">${esc(cd.offer[pick[0]])}</b> ${esc(cd.L.rel_off2)} <a href="${lang === 'ar' ? '/ar/' : '/'}#talk" style="color:var(--gold)">→</a></p></div>`;
    res.hidden = false; mail.hidden = false; quiz.hidden = true; $('[data-qbar]').hidden = true;
    window.__oosResult = `Score: ${score}/10 (${band[0]}). Start with: ${pick.map(k => cd.areas[k]).join(', ')}.`;
    window.__oosResultData = { score: score + '/10', result: band[0], weakest: pick.map(k => cd.areas[k]).join(', ') };
    res.scrollIntoView({ behavior: 'smooth', block: 'start' }); track('check/done-' + score);
  };
  see.addEventListener('click', show);
  $('[data-retake]').addEventListener('click', () => { ans.fill(null); sync(); res.hidden = true; mail.hidden = true; quiz.hidden = false; $('[data-qbar]').hidden = false; scrollTo({ top: 0, behavior: 'smooth' }) });
  sync();
}

/* ---------- risk list ---------- */
const rd = J('rdata'), rbox = $('[data-risks]');
let riskText = () => '';
if (rd && rbox) {
  let rows = store.get('risks', null) || rd.ex.map((n, k) => ({ n, l: [2, 2, 1][k], i: [3, 2, 3][k], o: '' }));
  const sc = r => r.l * r.i, cls = s => s >= 9 ? 'h' : s >= 6 ? 'm' : 'l';
  const opt = (arr, v) => arr.map((t, k) => `<option value="${k + 1}"${k + 1 === v ? ' selected' : ''}>${esc(t)}</option>`).join('');
  const draw = () => { rows.sort((a, b) => sc(b) - sc(a));
    rbox.innerHTML = rows.map((r, k) => `<div class="rk" data-k="${k}"><input class="nm" value="${esc(r.n)}" placeholder="${esc(rd.ph)}" aria-label="${esc(rd.cols[0])}"><select data-f="l" aria-label="${esc(rd.cols[1])}">${opt(rd.lv, r.l)}</select><select data-f="i" aria-label="${esc(rd.cols[2])}">${opt(rd.iv, r.i)}</select><input class="ow" value="${esc(r.o)}" placeholder="${esc(rd.own)}" aria-label="${esc(rd.cols[3])}"><span class="sc ${cls(sc(r))}" aria-label="${esc(rd.cols[4])}">${sc(r)}</span><button class="del noprint" type="button" aria-label="×">×</button></div>`).join('');
    store.set('risks', rows) };
  rbox.addEventListener('input', ev => { const row = ev.target.closest('.rk'); if (!row) return; const r = rows[+row.dataset.k];
    if (ev.target.classList.contains('nm')) r.n = ev.target.value; else if (ev.target.classList.contains('ow')) r.o = ev.target.value; store.set('risks', rows) });
  rbox.addEventListener('change', ev => { if (ev.target.tagName !== 'SELECT') return; const r = rows[+ev.target.closest('.rk').dataset.k]; r[ev.target.dataset.f] = +ev.target.value; draw(); track('risk/edit') });
  rbox.addEventListener('click', ev => { if (!ev.target.classList.contains('del')) return; rows.splice(+ev.target.closest('.rk').dataset.k, 1); draw() });
  $('[data-add]').addEventListener('click', () => { rows.push({ n: '', l: 2, i: 2, o: '' }); draw(); const ins = $$('.rk .nm', rbox); const blank = ins.find(x => !x.value); blank && blank.focus() });
  riskText = () => rd.cols.slice(0, 1).concat(['Score']).join(' | ') + '\n' + rows.filter(r => r.n).map(r => `${sc(r)} · ${r.n}${r.o ? ' (' + r.o + ')' : ''}`).join('\n');
  draw();
}

/* ---------- start page: this week's note ---------- */
const sd = J('sdata'), ll = $('[data-latest-link]');
if (sd && ll) {
  let k = -1; for (let j = sd.slugs.length - 1; j >= 0; j--) if (dated(j)) { k = j; break }
  if (k < 0) k = sd.slugs.indexOf(sd.starter[0]);
  ll.href = sd.pre + '/notes/' + sd.slugs[k] + '/' + location.search; $('[data-latest-title]').textContent = sd.titles[k];
  if (C.WHATSAPP_CHANNEL) $('[data-join-link]').href = C.WHATSAPP_CHANNEL;
}

/* ---------- gentle reveal ---------- */
if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const io = new IntersectionObserver(es => es.forEach(x => { if (x.isIntersecting) { x.target.classList.add('in'); io.unobserve(x.target) } }), { rootMargin: '0px 0px -8% 0px' });
  $$('.hd, .card:not([hidden]), .prin li, .step, .blk, .quote, .defb, .stats li').forEach(el => { el.classList.add('rv'); io.observe(el) });
}
})();
