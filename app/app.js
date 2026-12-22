import { API, api, cell, flag as mem, ask, esc, track, isUrl, cleanUrl, load, save, newLink, record, diff, proven, today, FREE_LINKS, HOUR } from '../assets/core.js';
import strings, { letters } from './strings.js';
import demo from './demo.js';

const $ = i => document.getElementById(i), LANGS = ['en', 'uk', 'ru'];
let lang = [new URLSearchParams(location.search).get('lang'), mem.get('dmcatrack-lang'), 'en'].find(x => LANGS.includes(x));
let me = null, loading = !!mem.get('dmcatrack-in'), local = [], loginToken = '';
let T, links = load(), busy = new Set(), F = { tab: 'all', q: '', proj: '', sort: 'g', scope: '', seller: '' }, shown = 50, addTab = 'one';

const languageNames = { en: 'English', uk: 'Українська', ru: 'Русский' };
const paths = {
  add: 'M5 12h14M12 5v14',
  link: 'M10 14a5 5 0 0 0 7 0l3-3a5 5 0 0 0-7-7l-2 2M14 10a5 5 0 0 0-7 0l-3 3a5 5 0 0 0 7 7l2-2',
  grid: 'M3 4h18v16H3ZM3 10h18M3 15h18M10 10v10',
  file: 'M5 2.5h9l5 5v14H5ZM14 3v5h5M9 12h6m-6 4h4',
  clock: 'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0ZM12 7v5l3 2',
  calendar: 'M4 5h16v16H4ZM8 3v4m8-4v4M4 10h16M8 14h2m3 0h3m-8 3h2',
  mail: 'M3 5h18v14H3ZM3 6l9 7 9-7',
  arrow: 'M4 12h16m-6-6 6 6-6 6',
  back: 'M20 12H4m6-6-6 6 6 6',
  out: 'M6 18 18 6M7 6h11v11',
  down: 'm6 9 6 6 6-6',
  close: 'm6 6 12 12M6 18 18 6',
  tick: 'm5 12 4 4L19 6',
  alert: 'M12 5v9m0 4v1',
  wait: 'M8 6v12M16 6v12',
  unknown: 'M6 12h12',
  refresh: 'M20 9a8 8 0 0 0-14-3L3 9m0-6v6h6m-5 6a8 8 0 0 0 14 3l3-3m0 6v-6h-6',
  search: 'M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0Zm-2 5 6 6',
  download: 'M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5',
  copy: 'M8 8h12v13H8ZM4 16V3h11',
  compare: 'M3 5h18v14H3ZM12 5v14M6 10h3m6 4h3',
  coin: 'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0ZM15 9.5c0-3.2-6-3-6 0 0 3.3 6 1.8 6 5 0 3-6 3.2-6 0M12 6v1m0 10v1',
};
const icon = k => `<svg class="app-icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${paths[k]}"/></svg>`;
const stateIcon = k => icon(({ok:'tick',act:'alert',wait:'wait',un:'unknown'})[k]);
const resetFilters = () => { shown = 50; Object.assign(F, { tab: 'all', q: '', proj: '', scope: '', seller: '' }) };
const demoNotice = () => `<div class="row example">${icon('grid')}<strong>${T.demoBar}</strong><button data-a="demoOff" class="plain">${T.demoOff}${icon('close')}</button></div>`;

// Слова й дати
const fmt = (s, v) => s.replace(/\{(\w)\}/g, (_, k) => v[k]);
const plural = (n, w) => { const r = new Intl.PluralRules(lang).select(n); return `${n} ${w[r === 'one' ? 0 : r === 'few' ? 1 : 2]}` };
const loc = l => ({ en: 'en-GB', uk: 'uk-UA', ru: 'ru-RU' })[l || lang];
// Дата без часу однакова в усіх поясах, тому рахуємо її в UTC.
const date = (d, l) => new Date(d).toLocaleDateString(loc(l), { day: 'numeric', month: 'short', year: 'numeric', ...(typeof d === 'number' || d.length === 10 ? { timeZone: 'UTC' } : {}) });
const money = n => '$' + Number(n || 0).toLocaleString('en-US');

// Стан ссилки
const host = l => l.url.split('/')[0];
// The API groups several link attributes under one status. Quote only the observed tokens.
const qualifier = l => l.cur?.pageNofollow ? 'nofollow' :
  [...new Set((l.cur?.mine || []).flatMap(x => String(x.rel || '').match(/\b(?:nofollow|sponsored|ugc)\b/g) || []))].join(', ') || 'nofollow';
const name = (l, k) => {
  const text = proven(l.base, k) ? T.k[k] : T.k0[k];
  return k === 'nofollow' ? fmt(text, { r: esc(qualifier(l)) }) : text;
};
const isBad = l => !['ok', 'new', 'blocked'].includes(l.kind);
const needs = l => isBad(l) && !l.claim;
const left = l => l.guar ? Math.round((Date.parse(l.bought) + l.guar * 864e5 - Date.parse(today())) / 864e5) : null;
const active = l => left(l) !== null && left(l) >= 0;
const until = (l, g) => date(Date.parse(l.bought) + l.guar * 864e5, g);
const unchecked = l => !isBad(l) && !l.pend && (l.kind === 'new' || l.last?.state === 'blocked');
// Перша перевірка: порівнювати ще ні з чим.
const fresh = l => l.base && l.last && Math.abs(Date.parse(l.last.at) - Date.parse(l.base.at)) < 6e4;
function status(l) {
  if (busy.has(l.id) && !l.last) return { c: 'none', t: fmt(T.checking, { n: '' }).trim(), s: '' };
  if (isBad(l)) return { c: l.claim ? 'wait' : 'bad', t: name(l, l.kind), s: l.claim === 'sent' ? T.sent : l.claim === 'fixed' ? T.fixed : '' };
  if (l.pend) return { c: 'wait', t: T.maybe + name(l, l.pend).replace(/^./, c => c.toLowerCase()), s: '' };
  if (unchecked(l)) return { c: 'none', t: l.last ? T.k.blocked : T.k.new, s: '' };
  return { c: 'good', t: fresh(l) ? T.first : T.k.ok, s: '' };
}
const tabOf = l => needs(l) ? 'act' : isBad(l) || l.pend ? 'wait' : unchecked(l) ? 'un' : 'ok';
const guarText = l => l.guar ? active(l) ? left(l) === 0 ? T.dueToday : fmt(T.gLeft, { n: plural(left(l), T.d) }) : T.gOver : T.gNone;

// Кружечок із літерою: колір завжди той самий для одного сайту.
const av = h => `<i class="av" aria-hidden="true" style="--h:${[...h].reduce((a, c) => (a * 31 + c.charCodeAt(0)) % 360, 7)}">${esc((h.replace(/^www\./, '')[0] || '?').toUpperCase())}</i>`;
const price = a => a.reduce((n, l) => n + Number(l.price || 0), 0);

function toast(text, undo) {
  const b = $('toast'), u = b.lastElementChild; b.firstElementChild.textContent = text; u.hidden = !undo; u.textContent = T.undo;
  u.onclick = () => { undo(); b.hidden = true; commit() }; b.hidden = false; clearTimeout(toast.t); toast.t = setTimeout(() => b.hidden = true, 7000);
}
function commit() { if (!me && !save(links)) toast(T.noStore); draw() }
const swap = x => { const i = links.findIndex(l => l.id === x.id); if (i >= 0) links[i] = x; draw() };

// Акаунт. Поки людина не ввійшла, список живе в браузері, після входу на сервері.
function fail(e) {
  if (e.message === 'auth') { me = null; mem.set('dmcatrack-in', null); links = load(); draw(); return toast(T.eAuth) }
  toast(e.message === 'limit' ? T.eLimit : e.message === 'invalid' && e.data?.error === 'limit' ? fmt(T.limit, { n: plural(e.data.limit, T.l) }) : e.message === 'invalid' ? T.eInvalid : T.eOff);
}
async function enter(user) {
  mem.set('dmcatrack-in', '1'); loading = true; draw();
  try {
    me = user || await api('GET', '/me'); local = load().filter(l => !l.demo); links = await api('GET', '/links'); loading = false;
    const move = mem.get('dmcatrack-move'); mem.set('dmcatrack-move', null);
    if (move && local.some(l => l.id === move)) return moveLocal(move);
    draw();
  } catch (e) { loading = false; me = null; if (e.message === 'auth') { mem.set('dmcatrack-in', null); draw() } else { draw(); toast(T.eOff) } }
}
async function moveLocal(openId) {
  try {
    const at = local.findIndex(l => l.id === openId), made = await api('POST', '/links', { links: local });
    links.push(...made); save([]); local = []; if (at >= 0) location.hash = 'link-' + made[at].id;
    draw(); toast(fmt(T.added, { n: made.length }));
  } catch (e) { draw(); fail(e) }
}
async function leave(path, method) { try { await api(method, path); me = null; mem.set('dmcatrack-in', null); links = load(); location.hash = 'links'; draw() } catch (e) { fail(e) } }
const G = '<svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true"><path fill="#EA4335" d="M24 9.500c3.500 0 6.700 1.200 9.200 3.600l6.900-6.900C35.900 2.400 30.500 0 24 0 14.600 0 6.500 5.400 2.600 13.200l8 6.200C12.400 13.700 17.700 9.500 24 9.500z"/><path fill="#4285F4" d="M47 24.600c0-1.600-.1-3.100-.4-4.600H24v9h12.900c-.6 3-2.200 5.500-4.700 7.200l7.700 6c4.500-4.200 7.100-10.400 7.100-17.600z"/><path fill="#FBBC05" d="M10.500 28.600c-.5-1.500-.8-3-.8-4.600s.3-3.100.8-4.600l-8-6.200A24 24 0 0 0 0 24c0 3.900.9 7.500 2.600 10.800l7.900-6.200z"/><path fill="#34A853" d="M24 48c6.500 0 11.900-2.100 15.900-5.800l-7.700-6c-2.200 1.500-4.900 2.300-8.200 2.300-6.300 0-11.600-4.200-13.500-9.900l-8 6.200C6.500 42.600 14.600 48 24 48z"/></svg>';
async function openLogin() {
  openDlg(`<div class="stack"><h2 style="font-size:28px">${T.signH}</h2><p>${T.signP}</p><div id="gg" hidden><a class="btn" style="width:100%" href="${API}/auth/google?lang=${lang}">${G}${T.google}</a><p class="mut sm" style="text-align:center;margin:14px auto 0">${T.or}</p></div>
   <form data-f="login" class="stack" novalidate><label>${T.email}<input name="email" type="email" autocomplete="email" required placeholder="you@mail.com"></label><p class="bad" role="alert" data-err></p><div class="row"><button class="pri">${T.sendLink}</button><button type="button" class="plain" data-a="close">${T.cancel}</button></div></form><p class="mut sm">${T.signNote} <a href="${lang === 'en' ? '/' : `/${lang}/`}privacy/">${T.privacy}</a></p></div>`);
  track('login_open'); try { const o = await api('GET', '/auth/options'); if (o.google && $('gg')) $('gg').hidden = false } catch {}
}
const oldLink = x => openDlg(`<div class="stack"><h2 style="font-size:28px">${x.message === 'invalid' ? T.oldH : T.eOff}</h2><p>${x.message === 'invalid' ? T.oldP : ''}</p><div><button class="pri" data-a="${x.message === 'invalid' ? 'login' : 'askEnter'}">${x.message === 'invalid' ? T.sign : T.again}</button></div></div>`);
// Показуємо, у який акаунт веде посилання: воно могло прийти від сторонньої людини.
async function askEnter() {
  openDlg(`<p class="mut">${T.wait}</p>`);
  try { const { email } = await api('POST', '/auth/peek', { token: loginToken }); openDlg(`<div class="stack"><h2 style="font-size:28px">${T.hiH}</h2><p class="brk"><strong>${esc(email)}</strong></p><p>${T.hiP}</p><div class="row"><button class="pri" data-a="enter">${T.sign}</button><button class="plain" data-a="close">${T.cancel}</button></div></div>`) } catch (x) { oldLink(x) }
}
function vAccount() {
  const box = `<input type="checkbox" id="alerts"${me.alerts ? ' checked' : ''}>`;
  return `<h1>${T.account}</h1><div class="acc"><section class="panel"><div class="who">${av(me.email)}<div><b class="brk">${esc(me.email)}</b><small>${T.plan}: ${esc(T.plans[me.plan] || T.plans.free)}</small></div></div><label class="row sw">${box} ${T.alerts}</label><div class="row"><button data-a="csv">${T.exp}</button><button data-a="logout">${T.out}</button></div></section>
  <section class="panel"><h2>${T.links}: <span class="num">${links.length} / ${esc(me.limit)}</span></h2><div class="gb"><i style="width:${Math.min(100, links.length / me.limit * 100)}%"></i></div><p>${T.planP}</p><div><a class="btn" href="${lang === 'en' ? '/' : `/${lang}/`}#pricing">${T.want}</a></div></section>
  <section class="panel"><h2>${T.delAcc}</h2><p class="mut">${T.delAccP}</p><div><button data-a="delAcc" class="bad">${T.delAcc}</button></div></section></div>`;
}

// Перевірка: по дві одночасно, 429 зупиняє чергу
const errText = e => e.message === 'limit' ? T.eLimit : T.eOff;
async function check(list) {
  const queue = list.filter(l => !l.demo && !busy.has(l.id)); queue.forEach(l => busy.add(l.id)); draw(); let err = null;
  await Promise.all([0, 1].map(async () => {
    while (queue.length) {
      const l = queue.shift();
      if (!err) try {
        if (me) { const x = await api('POST', `/links/${l.id}/check`); busy.delete(l.id); swap(x) }
        else { const c = await ask(l.url, l.tgt); record(l, c); if (!l.anchor && c.mine?.[0]?.anchor) l.anchor = c.mine[0].anchor }
      } catch (e) { err = e }
      busy.delete(l.id); commit();
    }
  }));
  if (err) err.message === 'auth' ? fail(err) : toast(errText(err)); else if (list.some(l => !l.demo)) track('links_checked', { count: list.length });
}
const due = () => me ? [] : links.filter(l => !l.demo && l.pend && Date.now() - l.pendAt >= HOUR);
setInterval(() => { const d = due(); if (d.length && !busy.size) check(d) }, 6e4);

// Огляд: що можна повернути, скільки витрачено, які гарантії закінчуються
function overview(cnt) {
  const claim = links.filter(l => needs(l) && active(l)), soon = links.filter(active).sort((a, b) => left(a) - left(b)).slice(0, 3);
  const total = price(claim), nearest = Math.min(...claim.map(left));
  return `<div class="over">
  <section class="claim${claim.length ? '' : ' calm'}">${claim.length ? `<div><b class="num">${total ? money(total) : claim.length}</b><h2>${total ? T.claim : T.claimN}</h2></div><p>${icon('clock')}${nearest === 0 ? T.nearestToday : fmt(T.nearest, { n: plural(nearest, T.d) })}</p><div><button class="btn" data-tab="act" data-covered>${T.show}${icon('arrow')}</button></div>` : `${icon('tick')}<h2>${T.calm}</h2><p>${T.calmP}</p>`}</section>
  <section class="panel spent"><h2>${icon('coin')}${T.spent}</h2><b class="big num">${money(price(links))}</b><div class="hb" aria-hidden="true">${['ok', 'act', 'wait', 'un'].filter(k => cnt[k]).map(k => `<i class="${k}" style="flex:${cnt[k]}"></i>`).join('')}</div><p class="sm mut">${fmt(T.safe, { a: cnt.ok, b: cnt.all })}</p></section>
  <section class="panel ending"><h2>${icon('calendar')}${T.soon}</h2>${soon.length ? `<ul class="soon">${soon.map(l => `<li><a href="#link-${esc(l.id)}"><span>${esc(host(l))}</span><b class="${needs(l) ? 'bad' : ''}">${left(l) === 0 ? T.dueToday : plural(left(l), T.d)}</b>${icon('out')}</a></li>`).join('')}</ul>` : `<p class="sm mut">${T.noSoon}</p>`}</section></div>`;
}

function vLinks() {
  const move = me && local.length ? `<div class="row help"><p><strong>${fmt(T.moveP, { n: local.length, m: esc(me.email) })}</strong></p><button class="pri" data-a="move">${T.move}</button></div>` : '';
  if (!links.length) return `${move}<div class="start"><div class="panel"><div class="lead-icon">${icon('link')}</div><h1>${T.emptyH}</h1><p class="mut">${T.emptyP}</p>${addForm()}</div>
  <aside class="stack"><h2>${T.next}</h2><ol class="steps">${T.steps.map(([title, text], i) => `<li><i>${icon(['file','clock','mail'][i])}</i><b>${title}</b><span>${text}</span></li>`).join('')}</ol><div><button data-a="demo">${T.demo}${icon('arrow')}</button></div></aside></div>`;
  const cnt = { all: links.length, act: 0, wait: 0, ok: 0, un: 0 }; links.forEach(l => cnt[tabOf(l)]++);
  const projs = [...new Set(links.map(l => l.proj).filter(Boolean))], real = links.some(l => !l.demo);
  if (!projs.includes(F.proj)) F.proj = '';
  return `${move}${links.some(l => l.demo) ? demoNotice() : ''}
  <div class="row page-head"><h1>${T.links}</h1><button data-a="all" ${busy.size || !real ? 'disabled' : ''}>${icon('refresh')}${busy.size ? fmt(T.checking, { n: busy.size }) : T.checkAll}</button></div>
  ${overview(cnt)}
  <div class="panel list">
  <div class="tabs filters">${Object.keys(cnt).map(k => `<button data-tab="${k}" aria-pressed="${F.tab === k}">${k === 'all' ? '' : `<i class="dot ${k}"></i>`}${T.tabs[k]} <span class="num">${cnt[k]}</span></button>`).join('')}</div>
  ${F.scope ? `<div class="scope"><button data-a="clear" aria-label="${T.clear} · ${F.scope === 'covered' ? T.covered : esc(F.seller)}">${F.scope === 'covered' ? T.covered : esc(F.seller)}${icon('close')}</button></div>` : ''}
  <div class="tools"><label class="search">${icon('search')}<input id="q" type="search" placeholder="${T.search}" aria-label="${T.search}" value="${esc(F.q)}"></label>
   ${projs.length ? `<select id="proj" aria-label="${T.projL}"><option value="">${T.allProj}</option>${projs.map(p => `<option${p === F.proj ? ' selected' : ''}>${esc(p)}</option>`).join('')}</select>` : ''}
   <select id="sort" aria-label="${T.sortL}">${Object.entries(T.sort).map(([k, v]) => `<option value="${k}"${k === F.sort ? ' selected' : ''}>${v}</option>`).join('')}</select><button data-a="csv">${icon('download')}${T.exp}</button></div>
  <div class="th" aria-hidden="true">${T.th.map(x => `<span>${x}</span>`).join('')}</div><div id="rows">${rows()}</div></div>
  ${me ? '' : `<div class="row help local">${icon('mail')}<p>${T.local}</p><button data-a="login">${T.sign}</button></div>`}`;
}
const hay = l => [l.url, l.anchor, l.seller, l.proj].join(' ').toLowerCase();
const rank = l => (needs(l) ? 0 : l.pend ? 1e5 : unchecked(l) ? 2e5 : 3e5) + (active(l) ? left(l) : 9e4);
function rows() {
  const r = links.filter(l => (F.scope !== 'covered' || active(l)) && (F.scope !== 'seller' || l.seller === F.seller) && (F.tab === 'all' || tabOf(l) === F.tab) && (!F.proj || l.proj === F.proj) && hay(l).includes(F.q.toLowerCase()))
    .sort((a, b) => F.sort === 'p' ? b.price - a.price : F.sort === 'n' ? b.bought.localeCompare(a.bought) : rank(a) - rank(b));
  const more = r.length - shown;
  return r.slice(0, shown).map(l => { const s = status(l), g = active(l), hot = g && needs(l) && left(l) < 15;
    return `<a class="ln" href="#link-${esc(l.id)}"><span class="who">${av(host(l))}<span><b>${esc(host(l))}</b><small>${esc(l.anchor || l.url.slice(host(l).length))}</small></span></span>
    <span><span class="st ${s.c}">${busy.has(l.id) ? fmt(T.checking, { n: '' }) : s.t}</span>${s.s ? `<small>${s.s}</small>` : ''}</span><span class="brk seller"><span class="mobile">${T.th[2]} · </span>${esc(l.seller || T.unspecified)}</span><span class="num">${l.price ? money(l.price) : ''}</span>
    <span class="sm ${hot ? 'bad' : ''}">${guarText(l)}${g ? `<span class="gb${hot ? ' hot' : ''}" style="display:block"><i style="width:${Math.max(3, Math.min(100, left(l) / l.guar * 100))}%"></i></span>` : ''}</span><span class="chk"><span class="mobile">${T.th[5]} </span>${l.last ? new Date(l.last.at).toLocaleDateString(loc(), { day: 'numeric', month: 'short' }) : T.never}</span></a>` }).join('') + (more > 0 ? `<div class="more"><button data-a="more">${fmt(T.more, { n: Math.min(50, more) })}</button><span class="sm mut">${fmt(T.shown, { a: shown, b: r.length })}</span></div>` : '') || `<p style="padding:28px 20px">${T.nothing}</p>`;
}

// Картка ссилки
const mine = x => { const y = x.mine?.[0]; return y ? y.anchor || T.noA : T.no };
const feedNo = { en: 'not visible in the Medium feed', uk: 'у стрічці Medium не видно', ru: 'в ленте Medium не видно' };
const rel = x => { const y = x.mine?.[0]; return y ? x.feed ? feedNo[lang] : x.pageNofollow ? 'nofollow' : /nofollow|ugc|sponsored/.test(y.rel) ? y.rel : 'dofollow' : '' };
const view = x => x.state === 'gone' ? { code: String(x.status) } : { mine: mine(x), rel: rel(x), url: x.mine?.[0]?.href || '', google: x.feed ? feedNo[lang] : x.noindex ? T.noidx : T.idx, out: String((x.out || []).length), title: x.title || '', final: x.moved ? x.final : '', code: String(x.status || '') };
const when = x => new Date(x.at).toLocaleString(loc(), { dateStyle: 'medium', timeStyle: 'short' });
// «Було / стало» в одній таблиці, щоб різницю було видно в рядку.
function compare(a, b) {
  const x = view(a), y = b && view(b), keys = ['code', 'mine', 'rel', 'url', 'google', 'out', 'title', 'final'].filter(k => (x[k] || y?.[k]) && (k !== 'code' || a.state === 'gone' || b?.state === 'gone'));
  // Show changed fields first, preserving the order of the others.
  if (y && b.state !== 'gone') keys.sort((i, j) => Number(x[j] !== y[j]) - Number(x[i] !== y[i]));
  return `<table class="cmp${y ? '' : ' one'}"><thead><tr><td></td><th scope="col">${T.was}<small>${when(a)}</small></th>${y ? `<th scope="col">${T.now}<small>${when(b)}</small></th>` : ''}</tr></thead><tbody>${keys.map(k => { const ch = y && (x[k] || '') !== (y[k] || '') && (b.state !== 'gone' || k === 'code');
    return `<tr${ch ? ' class="ch"' : ''}><th scope="row">${k === 'url' ? 'URL' : T.p[k]}</th><td data-h="${T.was}">${esc(x[k] || '–')}</td>${y ? `<td data-h="${T.now}">${ch ? `<mark>${esc(y[k] || '–')}</mark>` : esc(y[k] || '–')}</td>` : ''}</tr>` }).join('')}</tbody></table>`;
}
// Шкала від покупки до кінця гарантії
function timeline(l) {
  const s = Date.parse(l.bought), now = Date.now(), e = l.guar ? s + (l.guar + 1) * 864e5 - 1 : 0, end = Math.max(e, now, s + 864e5), pos = t => Math.max(0, Math.min(100, (t - s) / (end - s) * 100)), iso = t => new Date(t).toISOString();
  const ev = [['b', s, date(s)], ['f', l.base && Date.parse(l.base.at)], ['p', isBad(l) && l.found && Date.parse(l.found)], ['t', now], ['e', e, e && date(e)]].filter(x => x[1]).sort((a, b) => a[1] - b[1]);
  return `<section class="panel tl"><div class="row" style="justify-content:space-between"><h2>${icon('calendar')}${T.th[4]}</h2><strong class="${needs(l) && active(l) && left(l) < 15 ? 'bad' : ''}">${guarText(l)}</strong></div><div class="tb" aria-hidden="true"><i style="width:${pos(now)}%"></i>${ev.filter((x, i) => !i || pos(x[1]) - pos(ev[i - 1][1]) >= 4 || x[0] === 't').map(x => `<b class="m ${x[0]}" style="left:clamp(6px,${pos(x[1])}%,calc(100% - 6px))"></b>`).join('')}</div>
  <ul>${ev.map(x => `<li><i class="m ${x[0]}"></i><span>${T.tl[x[0]]}<b>${x[2] || date(iso(x[1]))}</b></span></li>`).join('')}</ul>${active(l) ? `<div><button data-a="ics">${icon('download')}${T.cal}</button></div>` : ''}</section>`;
}
const item = x => `<span>${esc(x.host)}<br><small>${esc(x.anchor || T.noA)}</small></span><small>${esc(x.rel)}</small>`;
function vLink(l) {
  const s = status(l), b = isBad(l), d = l.base && l.cur?.state === 'ok' ? diff(l.base, l.cur) : null, changed = d && d.added.length + d.removed.length + d.changed.length;
  const act = (a, t, p) => `<button data-a="${a}"${p ? ' class="pri"' : ''}>${a === 'copy' ? icon('copy') : ''}${t}</button>`;
  const help = needs(l) ? [active(l) ? T.doClaim : T.doOver, act('copy', T.copy, 1) + act('sent', T.iSent) + act('fine', T.falseA)]
    : l.claim === 'sent' ? [T.waitP, act('fixed', T.iFixed, 1) + act('reopen', T.reopen)] : l.pend ? [fmt(T.maybeP, { t: new Date(l.pendAt + HOUR).toLocaleTimeString(loc(), { hour: '2-digit', minute: '2-digit' }) }), '']
    : unchecked(l) ? l.last ? [T.blockP + (l.last.reason ? ` (${esc(l.last.reason)})` : ''), `<a class="btn pri" target="_blank" rel="noopener noreferrer" href="https://${esc(l.url)}">${T.open}</a>`] : [busy.has(l.id) ? T.wait : T.newP, ''] : l.kind === 'ok' ? [fresh(l) ? T.firstP : T.okP, ''] : null;
  const facts = [[T.th[3], l.price ? money(l.price) : ''], [T.f.seller, l.seller], [T.f.tgt, l.tgt], [T.f.anchor, l.anchor], [T.f.proj, l.proj], [T.lastC, l.last && date(l.last.at)]].filter(x => x[1]);
  const text = b ? `<div class="row" style="justify-content:space-between"><h3>${icon('mail')}${T.letter}</h3><select id="ll" aria-label="${T.letterL}">${LANGS.map(x => `<option value="${x}"${x === letterLang() ? ' selected' : ''}>${languageNames[x]}</option>`).join('')}</select></div><textarea id="lt" rows="11" aria-label="${T.letterT}">${esc(letter(l))}</textarea>` : '';
  return `${l.demo ? demoNotice() : ''}<a class="btn plain back" href="#links">${icon('back')}${T.back}</a>
  <div class="head">${av(host(l))}<div><h1 class="brk">${esc(host(l))}</h1><a class="brk" target="_blank" rel="noopener noreferrer" href="https://${esc(l.url)}">${esc(l.url)}${icon('out')}</a></div><button data-a="check" ${busy.has(l.id) ? 'disabled' : ''}>${icon('refresh')}${busy.has(l.id) ? fmt(T.checking, { n: '' }) : T.check}</button></div>
  <div class="card">
  <section class="panel proof">
  <div class="status"><div class="row"><span class="st ${s.c}">${s.t}</span>${s.s ? `<strong>${s.s}</strong>` : ''}</div>${(b || l.pend) && T.why[b ? l.kind : l.pend] ? `<p>${fmt(T.why[b ? l.kind : l.pend], { r: esc(qualifier(l)) })}${proven(l.base, b ? l.kind : l.pend) ? '' : ' ' + T.why0}</p>` : ''}
  ${help && !needs(l) ? `<p>${help[0]}</p>${help[1] ? `<div class="row">${help[1]}</div>` : ''}` : ''}
  </div>
  ${l.base || l.cur ? `<div class="comparison"><h2>${icon('compare')}${fresh(l) ? T.saved0 : T.vs}</h2>${compare(l.base || l.cur, l.base && l.cur && l.cur.at !== l.base.at ? l.cur : null)}</div>` : ''}</section>
  ${timeline(l)}
  <div class="stack follow-up">
  ${b ? `<section class="panel letter">${needs(l) ? `<h2>${T.todo}</h2><p>${help[0]}</p>${text}<div class="row">${help[1]}</div>` : `<details><summary>${T.letter}</summary><div class="stack">${text}</div></details>`}</section>` : ''}
  ${d ? `<section class="panel"><h2>${fresh(l) ? T.p.out : T.ch}</h2>${changed ? [[d.added, T.added2, x => `<li>${item(x)}</li>`], [d.removed, T.removed, x => `<li class="was">${item(x)}</li>`], [d.changed, T.changed, ([o, x]) => `<li><span>${esc(x.host)}<br><small><span class="was">${esc(o.anchor || T.noA)} ${esc(o.rel)}</span> → <mark>${esc(x.anchor || T.noA)} ${esc(x.rel)}</mark></small></span></li>`]].filter(x => x[0].length).map(([a, h, f]) => `<div><h3>${h}: ${a.length}</h3><ul class="links" style="margin-top:8px">${a.slice(0, 200).map(f).join('')}</ul></div>`).join('') : fresh(l) ? '' : `<p class="mut">${T.noCh}</p>`}
  <details><summary>${T.all}: ${l.cur.out.length}</summary><ul class="links">${l.cur.out.slice(0, 300).map(x => `<li>${item(x)}</li>`).join('')}</ul></details></section>` : ''}
  </div><aside class="panel purchase"><h2>${icon('file')}${T.det}</h2><dl class="facts">${facts.map(x => `<div><dt>${x[0]}</dt><dd>${esc(x[1])}</dd></div>`).join('')}</dl><div class="row">${act('edit', T.edit)}${`<button class="plain bad" data-a="del">${T.del}</button>`}</div></aside></div>`;
}
const letterLang = () => LANGS.includes(mem.get('dmcatrack-letter')) ? mem.get('dmcatrack-letter') : lang;
function letter(l, g = letterLang()) {
  const first = !proven(l.base, l.kind), original = l.base?.mine?.[0];
  // A first observation is not proof of a change. Only cite a dated baseline we actually have.
  const before = !first && original && l.base.at ? {
    date: date(l.base.at, g),
    link: [original.anchor, original.href, rel(l.base)].filter(Boolean).join(' · '),
  } : null;
  return letters[g]({
    ...l, first, before, qualifier: qualifier(l), bought: date(l.bought, g),
    found: l.found ? date(l.found, g) : l.cur?.at ? date(l.cur.at, g) : '',
    until: active(l) ? until(l, g) : '',
    hosts: l.kind === 'neigh' ? [...new Set(diff(l.base, l.cur).added.map(x => x.host))].slice(0, 20) : [],
  }).replace(/([рг]\.)\./g, '$1');
}

// Продавці
function vSellers() {
  const m = Object.create(null); links.forEach(l => (m[l.seller || ''] ??= []).push(l));
  const r = Object.entries(m).map(([s, a]) => { const b = a.filter(l => isBad(l) && l.claim !== 'fixed'); return { s, a, b, p: b.length / a.length } }).sort((x, y) => y.p - x.p || y.a.length - x.a.length);
  return `${links.some(l => l.demo) ? demoNotice() : ''}<h1>${T.sellers}</h1><p style="margin:10px 0 14px">${T.sellP}</p>${r.length ? `<ul class="row sm mut leg">${['ok', 'act', 'wait', 'un'].map(k => `<li><i class="swatch ${k}">${stateIcon(k)}</i>${T.tabs[k]}</li>`).join('')}</ul>` : ''}${r.map(x => `<div class="panel sl">${av(x.s || '?')}<div><h2 class="brk">${esc(x.s || T.noSeller)}</h2><span class="sm">${fmt(T.spoiled, { a: x.b.length, b: x.a.length })}${x.a.length < 3 ? `. <span class="mut">${T.few}</span>` : ''}</span></div><div class="sq">${x.a.slice(0, 60).map(l => `<a class="${tabOf(l)}" href="#link-${esc(l.id)}" title="${esc(host(l))}: ${esc(status(l).t)}" aria-label="${esc(host(l))}: ${esc(status(l).t)}">${stateIcon(tabOf(l))}</a>`).join('')}${x.a.length > 60 ? `<span class="sm mut">+${x.a.length - 60}</span>` : ''}</div><span class="lost"><b class="num">${money(price(x.b))}</b><small class="mut">${fmt(T.lostOf, { n: money(price(x.a)) })}</small></span>${x.s ? `<button data-seller="${esc(x.s)}">${T.show}${icon('arrow')}</button>` : ''}</div>`).join('') || `<div class="panel"><p>${T.noData}</p></div>`}`;
}

// Додавання і зміна
const field = (k, v = '', x = '') => `<label>${T.f[k]}<input name="${k}" value="${esc(v)}" ${x}></label>`, noauto = 'autocapitalize="off" autocomplete="off" spellcheck="false"';
const fields = (l = {}) => `${field('url', l.url, `required inputmode="url" placeholder="blog.example/post" ${noauto}`)}${field('tgt', l.tgt, `required inputmode="url" placeholder="mysite.example" ${noauto}`)}
 <details class="extra"${l.id ? ' open' : ''}><summary><span>${T.extra}<small>${T.extraHint}</small></span>${icon('down')}</summary><div class="g2">${field('price', l.price || '', 'type="number" min="0" step="any" inputmode="decimal"')}${field('guar', l.guar || '', 'type="number" min="0" max="3650" inputmode="numeric"')}${field('bought', l.bought || today(), `type="date" max="${today()}"`)}${field('seller', l.seller, 'list="dls"')}${field('anchor', l.anchor)}${field('proj', l.proj, 'list="dlp"')}</div></details>
 ${['seller', 'proj'].map((k, i) => `<datalist id="dl${i ? 'p' : 's'}">${[...new Set(links.map(x => x[k]).filter(Boolean))].map(x => `<option value="${esc(x)}">`).join('')}</datalist>`).join('')}`;
const addForm = () => `<div class="tabs"><button type="button" data-add="one" aria-pressed="${addTab === 'one'}">${icon('link')}${T.one}</button><button type="button" data-add="many" aria-pressed="${addTab === 'many'}">${icon('grid')}${T.many}</button></div>
 <form data-f="add" class="stack" novalidate>${addTab === 'one' ? fields() + `<p class="mut sm">${T.opt}</p>` : `<label for="bulk">${T.bulkP}</label><textarea id="bulk" name="bulk" rows="8" ${noauto} placeholder="travelhub.example/post, myvpn.example, safe Wi-Fi, 180, LinkBay, 90, 2026-09-30"></textarea>`}
 <p class="bad" role="alert" data-err></p><div class="row"><button class="pri">${T.saveGo}${icon('arrow')}</button>${links.length ? `<button type="button" class="plain" data-a="close">${T.cancel}</button>` : ''}</div></form>`;
const norm = o => ({ url: cleanUrl(o.url || ''), tgt: cleanUrl(o.tgt || '').replace(/\/$/, ''), anchor: (o.anchor || '').trim(), seller: (o.seller || '').trim(), proj: (o.proj || '').trim(), price: Math.max(0, parseFloat(String(o.price || '').replace(/[^\d.]/g, '')) || 0), guar: Math.min(3650, Math.max(0, parseInt(o.guar) || 0)), bought: /^\d{4}-\d\d-\d\d$/.test(o.bought || '') ? o.bought : today() });
// Рядок таблиці: табуляція, крапка з комою або кома, лапки як у CSV.
function cells(row) {
  const sep = row.includes('\t') ? '\t' : row.includes(';') ? ';' : ',', out = ['']; let q = false;
  for (let i = 0; i < row.length; i++) {
    const c = row[i], n = out.length - 1;
    if (q) { if (c !== '"') out[n] += c; else if (row[i + 1] === '"') { out[n] += c; i++ } else q = false }
    else if (c === '"' && !out[n].trim()) { q = true; out[n] = '' } else if (c === sep) out.push(''); else out[n] += c;
  }
  return out.map(x => x.trim());
}
// 2026-12-01 або 01.12.2026. Порожньо: '', незрозуміло чи в майбутньому: null.
function isoDate(v) {
  if (!v) return '';
  const m = v.match(/^(\d{4})-(\d\d?)-(\d\d?)$/), e = v.match(/^(\d\d?)\.(\d\d?)\.(\d{4})$/), p = m ? [m[1], m[2], m[3]] : e ? [e[3], e[2], e[1]] : null; if (!p) return null;
  const s = `${p[0]}-${p[1].padStart(2, '0')}-${p[2].padStart(2, '0')}`, d = new Date(s);
  return isNaN(d) || d.toISOString().slice(0, 10) !== s || s > today() ? null : s;
}
function invalid(list) { for (const [i, x] of list.entries()) { if (!isUrl(x.url)) return fmt(T.eUrl, { n: i + 1 }); if (!isUrl(x.tgt)) return fmt(T.eTgt, { n: i + 1 }) } return '' }
document.addEventListener('submit', e => {
  const f = e.target; if (!f.dataset.f) return; e.preventDefault(); const err = f.querySelector('[data-err]'), o = Object.fromEntries(new FormData(f));
  if (f.dataset.f === 'login') {
    if (!/^\S+@\S+\.\S+$/.test(o.email)) return err.textContent = T.eMail;
    const b = f.querySelector('button'); b.disabled = true;
    return api('POST', '/auth/email', { email: o.email.trim(), lang }).then(() => { track('login_email'); openDlg(`<div class="stack"><h2 style="font-size:28px">${T.sentH}</h2><p>${fmt(T.sentP, { n: `<strong class="brk">${esc(o.email)}</strong>` })}</p><div><button data-a="close">${T.ok}</button></div></div>`) },
      x => { b.disabled = false; err.textContent = x.message === 'limit' ? T.eMails : x.message === 'invalid' ? T.eMail : T.eOff });
  }
  if ('bought' in o && ((o.bought && !isoDate(o.bought)) || (!o.bought && Number(o.guar) > 0))) {
    f.querySelector('.extra').open = true; f.elements.bought.focus();
    return err.textContent = fmt(T.eDate, { n: 1 });
  }
  if (f.dataset.f === 'edit') {
    const l = links.find(x => x.id === f.dataset.id), n = norm(o), bad = invalid([n]); if (bad) return err.textContent = bad;
    if ((!me || l.demo) && (n.url !== l.url || n.tgt !== l.tgt)) Object.assign(l, { base: null, cur: null, last: null, kind: 'new', pend: null, pendAt: null, ignore: null, claim: '', found: null });
    if (me && !l.demo) return api('PATCH', '/links/' + l.id, n).then(x => { $('dlg').close(); swap(x); toast(T.saved) }, fail);
    Object.assign(l, n); $('dlg').close(); commit(); return toast(T.saved);
  }
  const raw = (addTab === 'one' ? [o] : (o.bulk || '').split('\n').filter(x => x.trim()).map(x => { const [url, tgt, anchor, price, seller, guar, when] = cells(x); return { url, tgt, anchor, price, seller, guar, bought: isoDate(when) } }));
  // Без дати покупки відлік гарантії був би вигаданий.
  const noDate = addTab === 'many' ? raw.findIndex(x => (parseInt(x.guar) > 0 || x.bought === null) && !x.bought) : -1; if (noDate >= 0) return err.textContent = fmt(T.eDate, { n: noDate + 1 });
  const list = raw.map(norm);
  const bad = list.length ? invalid(list) : fmt(T.eUrl, { n: 1 }); if (bad) return err.textContent = bad;
  const mine = links.filter(l => !l.demo), max = me ? me.limit : FREE_LINKS;
  if (mine.length + list.length > max) { track('limit_hit'); err.innerHTML = `${fmt(T.limit, { n: esc(plural(max, T.l)) })} <a href="${lang === 'en' ? '/' : `/${lang}/`}#pricing">${T.want}</a>`; return }
  if (me) {
    const b = f.querySelector('.pri'); b.disabled = true;
    return api('POST', '/links', { links: list }).then(add => { links = [...mine, ...add]; $('dlg').close(); resetFilters(); track('links_added', { count: add.length }); location.hash = add.length === 1 ? 'link-' + add[0].id : 'links'; draw(); check(add) }, x => { b.disabled = false; fail(x) });
  }
  const add = list.map(newLink); links = [...mine, ...add]; $('dlg').close(); resetFilters(); track('links_added', { count: add.length });
  if (add.length === 1) location.hash = 'link-' + add[0].id; else location.hash = 'links';
  commit(); toast(fmt(T.added, { n: add.length })); check(add);
});
const openDlg = html => {
  const d = $('dlg');
  d.innerHTML = html + `<button class="plain close" type="button" aria-label="${T.close}" data-a="close">${icon('close')}</button>`;
  const title = d.querySelector('h2, p');
  if (title) { title.id = 'dialog-title'; d.setAttribute('aria-labelledby', title.id) }
  if (!d.open) d.showModal();
  else d.querySelector('input,button')?.focus();
};
const openAdd = () => openDlg(`<div class="stack"><h2 style="font-size:26px">${T.add}</h2>${addForm()}</div>`);

function csv() {
  const text = '\ufeff' + [['Page', 'Site', 'Anchor', 'Price', 'Seller', 'Guarantee days', 'Bought', 'Project', 'Status', 'Checked'], ...links.map(l => ['https://' + l.url, l.tgt, l.anchor, l.price, l.seller, l.guar, l.bought, l.proj, status(l).t, l.last?.at || ''])].map(r => r.map(cell).join(',')).join('\r\n');
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type: 'text/csv' })); a.download = `dmcatrack-${today()}.csv`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1e3);
}

// Подія на останній день гарантії, з нагадуванням завчасно
function ics(l) {
  const day = n => new Date(Date.parse(l.bought) + (l.guar + n) * 864e5).toISOString().slice(0, 10).replace(/-/g, ''), t = v => v.replace(/[\\;,]/g, '\\$&').replace(/[\r\n]+/g, ' ');
  const text = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//DMCATrack//EN', 'BEGIN:VEVENT', `UID:${l.id}-${day(0)}@dmcatrack.com`, `DTSTAMP:${new Date().toISOString().replace(/[-:]|\.\d+/g, '')}`, `DTSTART;VALUE=DATE:${day(0)}`, `DTEND;VALUE=DATE:${day(1)}`, `SUMMARY:${t(fmt(T.calT, { n: host(l) }))}`, `DESCRIPTION:${t('https://' + l.url)}`, 'BEGIN:VALARM', 'ACTION:DISPLAY', `DESCRIPTION:${t(fmt(T.calT, { n: host(l) }))}`, `TRIGGER:-P${left(l) > 7 ? 7 : 1}D`, 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR'].join('\r\n') + '\r\n';
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type: 'text/calendar' })); a.download = `guarantee-${host(l)}.ics`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1e3); track('calendar_added');
}

document.addEventListener('click', async e => {
  const b = e.target.closest('[data-a],[data-tab],[data-add],[data-seller]'); if (!b) return;
  if (b.dataset.seller) { resetFilters(); Object.assign(F, { scope: 'seller', seller: b.dataset.seller }); location.hash = 'links'; return }
  if (b.dataset.tab) {
    const covered = b.hasAttribute('data-covered');
    if (covered) { resetFilters(); F.scope = 'covered' }
    else if (F.scope === 'covered') F.scope = '';
    shown = 50; F.tab = b.dataset.tab; draw();
    if (covered) { const filters = document.querySelector('.filters'); filters?.scrollIntoView({ block: 'start' }); filters?.querySelector('[aria-pressed=true]')?.focus({ preventScroll: true }) }
    return;
  }
  if (b.dataset.a === 'clear') { F.scope = F.seller = ''; shown = 50; draw(); $('q')?.focus(); return }
  if (b.dataset.add) {
    if (addTab === b.dataset.add) return;
    addTab = b.dataset.add;
    $('dlg').open ? openAdd() : draw();
    document.querySelector('[data-add][aria-pressed=true]')?.focus();
    return;
  }
  const l = links.find(x => '#link-' + x.id === location.hash), a = b.dataset.a, set = o => { if (me && !l.demo) return api('PATCH', '/links/' + l.id, o).then(x => { swap(x); toast(T.saved) }, fail); const old = { ...l }; Object.assign(l, o); commit(); toast(T.saved, () => Object.assign(l, old)) };
  if (a === 'more') { const at = shown; shown += 50; $('rows').innerHTML = rows(); return $('rows').children[at]?.focus() }
  if (a === 'close') { $('dlg').open ? $('dlg').close() : draw() } else if (a === 'demo') { resetFilters(); links = demo(); commit(); focusHeading() } else if (a === 'demoOff') { resetFilters(); links = links.filter(x => !x.demo); if (l) location.hash = 'links'; commit(); focusHeading() }
  else if (a === 'all') check(links); else if (a === 'csv') csv();
  else if (a === 'login') openLogin()
  else if (a === 'enter') { b.disabled = true; try { const u = await api('POST', '/auth/verify', { token: loginToken, lang }); $('dlg').close(); track('login_done', { method: 'email' }); enter(u) } catch (x) { oldLink(x) } }
  else if (a === 'askEnter') askEnter()
  else if (a === 'move') { b.disabled = true; moveLocal() } else if (a === 'logout') leave('/auth/logout', 'POST')
  // Видалення на сервері не повернути, тому питаємо другим натисканням.
  else if (a === 'delAcc' || (a === 'del' && me && l && !l.demo)) { if (!b.dataset.sure) { b.dataset.sure = 1; b.textContent = T.sure; b.classList.add('bad'); return } if (a === 'delAcc') return leave('/me', 'DELETE'); try { await api('DELETE', '/links/' + l.id); links = links.filter(x => x !== l); location.hash = 'links'; draw(); toast(T.deleted) } catch (x) { fail(x) } }
  else if (!l) return;
  else if (a === 'ics') ics(l)
  else if (a === 'check') l.demo ? toast(T.demoNo) : check([l])
  else if (a === 'edit') openDlg(`<div class="stack"><h2 style="font-size:26px">${T.edit}</h2><form data-f="edit" data-id="${esc(l.id)}" class="stack" novalidate>${fields(l)}<p class="bad" role="alert" data-err></p><div class="row"><button class="pri">${T.save}</button><button type="button" class="plain" data-a="close">${T.cancel}</button></div></form></div>`)
  else if (a === 'del') { const i = links.indexOf(l); links.splice(i, 1); location.hash = 'links'; commit(); toast(T.deleted, () => links.splice(i, 0, l)) }
  else if (a === 'copy') { const t = $('lt'); try { await navigator.clipboard.writeText(t.value); toast(T.copied); track('letter_copied', { kind: l.kind }) } catch { t.focus(); t.select(); toast(T.noCopy) } }
  else if (a === 'sent' || a === 'fixed') set({ claim: a }); else if (a === 'reopen') set({ claim: '' })
  // «Усе гаразд»: нинішній вигляд стає зразком, а ця проблема більше не рахується.
  else if (a === 'fine' && me && !l.demo) api('POST', `/links/${l.id}/accept`).then(x => { swap(x); toast(T.saved) }, fail)
  else if (a === 'fine') set({ ignore: l.kind, kind: 'ok', found: null, claim: '', base: l.cur?.state === 'ok' ? l.cur : l.base });
});
document.addEventListener('input', e => { if (e.target.id === 'q') { shown = 50; F.q = e.target.value; $('rows').innerHTML = rows() } });
document.addEventListener('change', e => { const { id, value } = e.target; if (id === 'proj') { F.proj = value; shown = 50 } else if (id === 'sort') { F.sort = value; shown = 50 } else if (id === 'alerts') return api('PATCH', '/me', { alerts: e.target.checked }).then(u => { me = u; toast(T.saved) }, x => { draw(); fail(x) }); else if (id === 'll') {
  mem.set('dmcatrack-letter', value);
  const l = links.find(x => '#link-' + x.id === location.hash);
  if (l) $('lt').value = letter(l, value);
  return;
} else return; draw() });
$('lang').onchange = e => { lang = e.target.value; mem.set('dmcatrack-lang', lang); history.replaceState(null, '', location.pathname + location.hash); draw() };
$('add').onclick = () => {
  const field = $('view').querySelector('form[data-f=add] input, form[data-f=add] textarea');
  if (field) field.focus(); else openAdd();
};
function focusHeading() {
  const heading = $('view').querySelector('h1');
  if (heading) { heading.tabIndex = -1; heading.focus({ preventScroll: true }); scrollTo(0, 0) }
}

function draw() {
  const activeEl = document.activeElement || document.body;
  // Restore focus when a view refresh replaces the active control.
  const focusKey = activeEl.closest('#view') && (activeEl.id && ['proj','sort','ll','q'].includes(activeEl.id) ? '#' + activeEl.id
    : activeEl.dataset.tab ? `.filters [data-tab="${activeEl.dataset.tab}"]` : activeEl.dataset.a ? `[data-a="${activeEl.dataset.a}"]` : '');
  T = strings[lang]; document.documentElement.lang = lang; $('lang').value = lang; $('logo').href = lang === 'en' ? '/' : `/${lang}/`; $('lang').setAttribute('aria-label', T.language); $('add').setAttribute('aria-label', T.add); $('add').innerHTML = icon('add') + T.add.replace(/ (.*)/, '<span class="wide">$1</span>');
  const h = location.hash.slice(1), l = h.startsWith('link-') && links.find(x => 'link-' + x.id === h), sellers = h === 'sellers', acc = h === 'account' && me;
  $('nav').innerHTML = [['links', T.links], ['sellers', T.sellers], ...(me ? [['account', T.account]] : [])].map(([k, t]) => `<a href="#${k}"${k === (acc ? 'account' : sellers ? 'sellers' : 'links') ? ' aria-current="page"' : ''}>${t}</a>`).join('') + (me || loading ? '' : `<button class="plain" data-a="login" style="margin-left:auto;font-weight:600">${T.sign}</button>`);
  // Не стираємо форму, яку людина саме заповнює.
  const typed = $('view').querySelector('form[data-f=add]') && !links.length && draw.k === lang + addTab + h;
  if (!typed) { $('view').innerHTML = loading ? `<p class="mut" style="padding:40px 0">${T.loading}</p>` : l ? vLink(l) : acc ? vAccount() : sellers ? vSellers() : vLinks(); }
  if (focusKey && !activeEl.isConnected) {
    const target = $('view').querySelector(focusKey) || $('view').querySelector('.status button, .letter button, [data-a="check"]');
    target?.focus({ preventScroll: true });
  }
  draw.k = lang + addTab + h; document.title = (sellers ? T.sellers : acc ? T.account : T.links) + ' | DMCATrack';
}
addEventListener('hashchange', () => { route(); if (!$('dlg').open) focusHeading() });
addEventListener('storage', () => { if (!me && !busy.size && !$('dlg').open) { links = load(); draw() } });
// Код для входу одразу прибираємо з адреси, щоб він не лишився в історії чи аналітиці.
function route() {
  const h = location.hash;
  if (/^#(login=|login-failed|login-email|signed-in|signin)/.test(h)) history.replaceState(null, '', location.pathname + '#links');
  draw();
  if (h.startsWith('#login=')) { loginToken = h.slice(7); askEnter() }
  else if (h === '#signed-in') { track('login_done', { method: 'google' }); enter() }
  else if (h === '#login-failed') toast(T.eLogin);
  else if (h === '#login-email') { openLogin(); document.querySelector('#dlg [data-err]').textContent = T.eGmail }
  else if (h === '#signin' && !me && !loading) openLogin();
  return h;
}
if (route() !== '#signed-in' && loading) enter();
if (due().length) check(due());
