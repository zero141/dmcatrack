import { API, api, flag as mem, ask, esc, track, isUrl, cleanUrl, load, save, newLink, record, diff, proven, today, FREE_LINKS, HOUR } from '../assets/core.js';
import strings, { letters } from './strings.js';
import demo from './demo.js';

const $ = i => document.getElementById(i), LANGS = ['en', 'uk', 'ru'];
let lang = [new URLSearchParams(location.search).get('lang'), mem.get('dmcatrack-lang'), ...(navigator.languages || []).map(x => x.slice(0, 2)), 'en'].find(x => LANGS.includes(x));
let me = null, loading = !!mem.get('dmcatrack-in'), local = [], loginToken = '';
let T, links = load(), busy = new Set(), F = { tab: 'all', q: '', proj: '', sort: 'g' }, addTab = 'one';

// Слова й дати
const fmt = (s, v) => s.replace(/\{(\w)\}/g, (_, k) => v[k]);
const plural = (n, w) => { const r = new Intl.PluralRules(lang).select(n); return `${n} ${w[r === 'one' ? 0 : r === 'few' ? 1 : 2]}` };
const loc = l => ({ en: 'en-GB', uk: 'uk-UA', ru: 'ru-RU' })[l || lang];
// Дата без часу однакова в усіх поясах, тому рахуємо її в UTC.
const date = (d, l) => new Date(d).toLocaleDateString(loc(l), { day: 'numeric', month: 'short', year: 'numeric', ...(typeof d === 'number' || d.length === 10 ? { timeZone: 'UTC' } : {}) });
const money = n => '$' + Number(n || 0).toLocaleString('en-US');

// Стан ссилки
const host = l => l.url.split('/')[0];
const name = (l, k) => proven(l.base, k) ? T.k[k] : T.k0[k];
const isBad = l => !['ok', 'new', 'blocked'].includes(l.kind);
const needs = l => isBad(l) && !l.claim;
const left = l => l.guar ? Math.round((Date.parse(l.bought) + l.guar * 864e5 - Date.parse(today())) / 864e5) : null;
const active = l => left(l) !== null && left(l) >= 0;
const until = (l, g) => date(Date.parse(l.bought) + l.guar * 864e5, g);
const unchecked = l => !isBad(l) && !l.pend && (l.kind === 'new' || l.last?.state === 'blocked');
function status(l) {
  if (isBad(l)) return { c: l.claim ? 'wait' : 'bad', t: name(l, l.kind), s: l.claim === 'sent' ? T.sent : l.claim === 'fixed' ? T.fixed : '' };
  if (l.pend) return { c: 'wait', t: T.maybe + name(l, l.pend).replace(/^./, c => c.toLowerCase()), s: '' };
  if (unchecked(l)) return { c: 'none', t: l.last ? T.k.blocked : T.k.new, s: '' };
  return { c: 'good', t: T.k.ok, s: '' };
}
const tabOf = l => needs(l) ? 'act' : isBad(l) || l.pend ? 'wait' : unchecked(l) ? 'un' : 'ok';
const guarText = l => l.guar ? active(l) ? fmt(T.gLeft, { n: plural(left(l), T.d) }) : T.gOver : T.gNone;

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
  return `<h1>${T.account}</h1><div class="stack" style="max-width:640px;margin-top:20px;gap:24px"><dl class="facts" style="margin:0"><div><dt>${T.email}</dt><dd>${esc(me.email)}</dd></div><div><dt>${T.plan}</dt><dd>${T.plans[me.plan]}</dd></div><div><dt>${T.links}</dt><dd class="num">${links.length} / ${me.limit}</dd></div></dl>
  <p>${T.planP} <a href="${lang === 'en' ? '/' : `/${lang}/`}#pricing">${T.want}</a></p><label class="row" style="font-weight:400"><input type="checkbox" id="alerts" style="width:20px;height:20px;min-height:0"${me.alerts ? ' checked' : ''}> ${T.alerts}</label><div class="row"><button data-a="csv">${T.exp}</button><button data-a="logout">${T.out}</button></div>
  <div class="box"><h3>${T.delAcc}</h3><p class="mut">${T.delAccP}</p><div><button data-a="delAcc" class="bad">${T.delAcc}</button></div></div></div>`;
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

// Список
function vLinks() {
  const move = me && local.length ? `<div class="row help" style="margin-bottom:20px"><p style="flex:1 1 300px"><strong>${fmt(T.moveP, { n: local.length, m: esc(me.email) })}</strong></p><button class="pri" data-a="move">${T.move}</button></div>` : '';
  if (!links.length) return `${move}<div class="empty stack"><h1>${T.emptyH}</h1><p>${T.emptyP}</p>${addForm()}<div><button class="plain" data-a="demo" style="text-decoration:underline">${T.demo}</button></div></div>`;
  const claim = links.filter(l => needs(l) && active(l)), sum = claim.reduce((a, l) => a + l.price, 0), cnt = { all: links.length, act: 0, wait: 0, ok: 0, un: 0 }; links.forEach(l => cnt[tabOf(l)]++);
  const projs = [...new Set(links.map(l => l.proj).filter(Boolean))], real = links.some(l => !l.demo);
  return `${move}${links.some(l => l.demo) ? `<div class="row help" style="margin-bottom:20px;padding:10px 20px"><strong>${T.demoBar}</strong><button data-a="demoOff" class="plain" style="text-decoration:underline">${T.demoOff}</button></div>` : ''}
  ${sum ? `<div class="claim"><b class="num">${money(sum)}</b><div><strong>${T.claim}</strong><br>${fmt(T.nearest, { n: plural(Math.min(...claim.map(left)), T.d) })}</div><button class="btn" data-tab="act">${T.show}</button></div>` : ''}
  <div class="row" style="justify-content:space-between"><h1>${T.links}</h1><button data-a="all" ${busy.size || !real ? 'disabled' : ''}>${busy.size ? fmt(T.checking, { n: busy.size }) : T.checkAll}</button></div>
  <div class="tabs" style="margin-top:14px">${Object.keys(cnt).map(k => `<button data-tab="${k}" aria-pressed="${F.tab === k}">${T.tabs[k]} <span class="num">${cnt[k]}</span></button>`).join('')}</div>
  <div class="tools"><input id="q" type="search" placeholder="${T.search}" aria-label="${T.search}" value="${esc(F.q)}" style="border-color:var(--line)">
   ${projs.length ? `<select id="proj" aria-label="${T.projL}"><option value="">${T.allProj}</option>${projs.map(p => `<option${p === F.proj ? ' selected' : ''}>${esc(p)}</option>`).join('')}</select>` : ''}
   <select id="sort" aria-label="${T.sortL}">${Object.entries(T.sort).map(([k, v]) => `<option value="${k}"${k === F.sort ? ' selected' : ''}>${v}</option>`).join('')}</select><button data-a="csv" style="border-color:var(--line)">${T.exp}</button></div>
  <div class="th" aria-hidden="true">${T.th.map((x, i) => `<span${i === 5 ? ' style="text-align:right"' : ''}>${x}</span>`).join('')}</div><div id="rows">${rows()}</div>
  ${me ? '' : `<div class="row help" style="margin-top:28px"><p style="flex:1 1 300px">${T.local}</p><button data-a="login">${T.sign}</button></div>`}`;
}
const hay = l => [l.url, l.anchor, l.seller, l.proj].join(' ').toLowerCase();
const rank = l => (needs(l) ? 0 : l.pend ? 1e5 : unchecked(l) ? 2e5 : 3e5) + (active(l) ? left(l) : 9e4);
function rows() {
  const r = links.filter(l => (F.tab === 'all' || tabOf(l) === F.tab) && (!F.proj || l.proj === F.proj) && hay(l).includes(F.q.toLowerCase()))
    .sort((a, b) => F.sort === 'p' ? b.price - a.price : F.sort === 'n' ? b.bought.localeCompare(a.bought) : rank(a) - rank(b));
  return r.map(l => { const s = status(l), g = active(l), hot = g && needs(l) && left(l) < 15;
    return `<a class="ln" href="#link-${l.id}"><span><b>${esc(host(l))}</b><small>${esc(l.anchor || l.url.slice(host(l).length))}</small></span>
    <span><span class="st ${s.c}">${busy.has(l.id) ? fmt(T.checking, { n: '' }) : s.t}</span>${s.s ? `<small>${s.s}</small>` : ''}</span><span class="brk">${esc(l.seller)}</span><span class="num">${l.price ? money(l.price) : ''}</span>
    <span class="sm ${hot ? 'bad' : ''}">${guarText(l)}${g ? `<span class="gb${hot ? ' hot' : ''}" style="display:block"><i style="width:${Math.max(3, Math.min(100, left(l) / l.guar * 100))}%"></i></span>` : ''}</span><span class="chk">${l.last ? new Date(l.last.at).toLocaleDateString(loc(), { day: 'numeric', month: 'short' }) : T.never}</span></a>` }).join('') || `<p style="padding:28px 12px">${T.nothing}</p>`;
}

// Картка ссилки
const snap = (x, other, head) => { if (!x) return ''; const P = T.p, m = x.mine?.[0], o = other?.mine?.[0], mk = (v, was) => was !== undefined && v !== was ? `<mark>${esc(v)}</mark>` : esc(v), row = (k, v) => `<div><dt>${k}</dt><dd>${v}</dd></div>`;
  const mt = y => y ? `${y.anchor || T.noA}${y.rel ? `, rel="${y.rel}"` : ''}` : T.no, idx = y => y.noindex ? T.noidx : T.idx, n = y => String((y.out || []).length);
  return `<div class="box"><h3>${head}</h3><span class="mut sm">${new Date(x.at).toLocaleString(loc(), { dateStyle: 'medium', timeStyle: 'short' })}</span><dl>${x.state === 'gone' ? row(P.code, `<mark>${esc(x.status)}</mark>`)
    : row(P.mine, mk(mt(m), other ? mt(o) : undefined)) + (m?.href ? row('URL', mk(m.href, o?.href)) : '') + row(P.google, mk(idx(x), other ? idx(other) : undefined)) + row(P.out, mk(n(x), other ? n(other) : undefined)) + row(P.title, mk(x.title || '', other?.title)) + (x.moved ? row(P.final, esc(x.final)) : '')}</dl></div>` };
const item = x => `<span>${esc(x.host)}<br><small>${esc(x.anchor || T.noA)}</small></span><small>${esc(x.rel)}</small>`;
function vLink(l) {
  const s = status(l), b = isBad(l), d = l.base && l.cur?.state === 'ok' ? diff(l.base, l.cur) : null, changed = d && d.added.length + d.removed.length + d.changed.length;
  const act = (a, t, p) => `<button data-a="${a}"${p ? ' class="pri"' : ''}>${t}</button>`;
  const help = needs(l) ? [active(l) ? T.doClaim : T.doOver, act('copy', T.copy, 1) + act('sent', T.iSent) + act('fine', T.falseA)]
    : l.claim === 'sent' ? [T.waitP, act('fixed', T.iFixed, 1) + act('reopen', T.reopen)] : l.pend ? [fmt(T.maybeP, { t: new Date(l.pendAt + HOUR).toLocaleTimeString(loc(), { hour: '2-digit', minute: '2-digit' }) }), '']
    : unchecked(l) ? l.last ? [T.blockP + (l.last.reason ? ` (${esc(l.last.reason)})` : ''), `<a class="btn pri" target="_blank" rel="noopener noreferrer" href="https://${esc(l.url)}">${T.open}</a>`] : [T.newP, ''] : l.kind === 'ok' ? [T.okP, ''] : null;
  const facts = [[T.th[3], l.price ? money(l.price) : ''], [T.th[4], l.guar ? `${guarText(l)}, ${until(l)}` : T.gNone], [T.f.seller, l.seller], [T.f.bought, date(l.bought)], [T.f.tgt, l.tgt], [T.f.anchor, l.anchor], [T.f.proj, l.proj]].filter(x => x[1]);
  return `<a class="btn plain" href="#links" style="margin:0 0 12px -10px">← ${T.back}</a><h1><span class="${s.c === 'bad' ? 'bad' : ''}">${s.t}</span></h1>${s.s ? `<p style="margin-top:6px"><strong>${s.s}</strong></p>` : ''}
  <p class="brk" style="margin-top:10px"><a target="_blank" rel="noopener noreferrer" href="https://${esc(l.url)}">${esc(l.url)}</a></p>
  <div class="row" style="margin-top:16px"><button data-a="check" ${busy.has(l.id) ? 'disabled' : ''}>${busy.has(l.id) ? fmt(T.checking, { n: '' }) : T.check}</button>${act('edit', T.edit)}${act('del', T.del)}</div>
  <dl class="facts">${facts.map(x => `<div><dt>${x[0]}</dt><dd>${esc(x[1])}</dd></div>`).join('')}</dl>
  ${(b || l.pend) && T.why[l.pend || l.kind] ? `<p style="margin-bottom:20px;font-size:17px">${T.why[b ? l.kind : l.pend]}${proven(l.base, b ? l.kind : l.pend) ? '' : ' ' + T.why0}</p>` : ''}
  ${help ? `<div class="${needs(l) ? 'todo' : 'help stack'}">${needs(l) ? `<h2 style="font-size:20px">${T.todo}</h2>` : ''}<p>${help[0]}</p>${help[1] ? `<div class="row">${help[1]}</div>` : ''}</div>` : ''}
  ${l.base || l.cur ? `<div class="two">${snap(l.base, null, T.was)}${l.cur && l.cur.at !== l.base?.at ? snap(l.cur, l.base, T.now) : ''}</div>` : ''}
  ${d ? `<section class="sec"><h2 style="font-size:24px">${T.ch}</h2>${changed ? [[d.added, T.added2, x => `<li>${item(x)}</li>`], [d.removed, T.removed, x => `<li class="was">${item(x)}</li>`], [d.changed, T.changed, ([o, x]) => `<li><span>${esc(x.host)}<br><small><span class="was">${esc(o.anchor || T.noA)} ${esc(o.rel)}</span> → <mark>${esc(x.anchor || T.noA)} ${esc(x.rel)}</mark></small></span></li>`]].filter(x => x[0].length).map(([a, h, f]) => `<div><h3>${h}: ${a.length}</h3><ul class="links" style="margin-top:8px">${a.slice(0, 200).map(f).join('')}</ul></div>`).join('') : `<p class="mut">${T.noCh}</p>`}
  <details><summary>${T.all}: ${l.cur.out.length}</summary><ul class="links">${l.cur.out.slice(0, 300).map(x => `<li>${item(x)}</li>`).join('')}</ul></details></section>` : ''}
  ${b ? `<section class="sec" id="letter"><h2 style="font-size:24px">${T.letter}</h2><label style="max-width:260px">${T.letterL}<select id="ll">${LANGS.map(x => `<option value="${x}"${x === letterLang() ? ' selected' : ''}>${$('lang').querySelector(`[value=${x}]`).textContent.slice(5)}</option>`).join('')}</select></label><label>${T.letterT}<textarea id="lt" rows="16">${esc(letter(l))}</textarea></label></section>` : ''}`;
}
const letterLang = () => mem.get('dmcatrack-letter') || lang;
const letter = l => { const g = letterLang(); return letters[g]({ ...l, bought: date(l.bought, g), found: date(l.found || new Date().toISOString(), g), first: !proven(l.base, l.kind), until: active(l) ? until(l, g) : '', hosts: l.kind === 'neigh' ? [...new Set(diff(l.base, l.cur).added.map(x => x.host))].slice(0, 20) : [] }) };

// Продавці
function vSellers() {
  const m = {}; links.filter(l => isBad(l) || l.kind === 'ok').forEach(l => (m[l.seller || ''] ??= []).push(l));
  const r = Object.entries(m).map(([s, a]) => { const b = a.filter(l => isBad(l) && l.claim !== 'fixed'); return { s, a, b, p: b.length / a.length } }).sort((x, y) => y.p - x.p || y.a.length - x.a.length);
  return `<h1>${T.sellers}</h1><p class="mut" style="margin:10px 0 24px">${T.sellP}</p>${r.map(x => `<div class="sl"><b class="brk">${esc(x.s || T.noSeller)}</b><div><span class="sm">${fmt(T.spoiled, { a: x.b.length, b: x.a.length })}${x.a.length < 3 ? `. <span class="mut">${T.few}</span>` : ''}</span><div class="gb hot"><i style="width:${x.p * 100}%"></i></div></div><span><b class="num">${money(x.b.reduce((a, l) => a + l.price, 0))}</b><br><small class="mut">${T.lostS}</small></span></div>`).join('') || `<p>${T.noData}</p>`}`;
}

// Додавання і зміна
const field = (k, v = '', x = '') => `<label>${T.f[k]}<input name="${k}" value="${esc(v)}" ${x}></label>`, noauto = 'autocapitalize="off" autocomplete="off" spellcheck="false"';
const fields = (l = {}) => `${field('url', l.url, `required inputmode="url" placeholder="blog.com/post" ${noauto}`)}${field('tgt', l.tgt, `required inputmode="url" placeholder="mysite.com" ${noauto}`)}
 <div class="g2">${field('price', l.price || '', 'type="number" min="0" step="any" inputmode="decimal"')}${field('guar', l.guar || '', 'type="number" min="0" max="3650" inputmode="numeric"')}${field('bought', l.bought || today(), `type="date" max="${today()}"`)}${field('seller', l.seller, 'list="dls"')}${field('anchor', l.anchor)}${field('proj', l.proj, 'list="dlp"')}</div>
 ${['seller', 'proj'].map((k, i) => `<datalist id="dl${i ? 'p' : 's'}">${[...new Set(links.map(x => x[k]).filter(Boolean))].map(x => `<option value="${esc(x)}">`).join('')}</datalist>`).join('')}`;
const addForm = () => `<div class="tabs"><button type="button" data-add="one" aria-pressed="${addTab === 'one'}">${T.one}</button><button type="button" data-add="many" aria-pressed="${addTab === 'many'}">${T.many}</button></div>
 <form data-f="add" class="stack" novalidate>${addTab === 'one' ? fields() + `<p class="mut sm">${T.opt}</p>` : `<label for="bulk">${T.bulkP}</label><textarea id="bulk" name="bulk" rows="8" ${noauto} placeholder="blog.com/post, mysite.com, best shoes, 120, LinkBay, 90, 2026-12-01"></textarea>`}
 <p class="bad" role="alert" data-err></p><div class="row"><button class="pri">${T.saveGo}</button>${links.length ? `<button type="button" class="plain" data-a="close">${T.cancel}</button>` : ''}</div></form>`;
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
  if (f.dataset.f === 'edit') {
    const l = links.find(x => x.id === f.dataset.id), n = norm(o), bad = invalid([n]); if (bad) return err.textContent = bad;
    if (!me && (n.url !== l.url || n.tgt !== l.tgt)) Object.assign(l, { base: null, cur: null, last: null, kind: 'new', pend: null, pendAt: null, ignore: null, claim: '', found: null });
    if (me) return api('PATCH', '/links/' + l.id, n).then(x => { $('dlg').close(); swap(x); toast(T.saved) }, fail);
    Object.assign(l, n); $('dlg').close(); commit(); return toast(T.saved);
  }
  const raw = (addTab === 'one' ? [o] : (o.bulk || '').split('\n').filter(x => x.trim()).map(x => { const [url, tgt, anchor, price, seller, guar, when] = cells(x); return { url, tgt, anchor, price, seller, guar, bought: isoDate(when) } }));
  // Без дати покупки відлік гарантії був би вигаданий.
  const noDate = addTab === 'many' ? raw.findIndex(x => (parseInt(x.guar) > 0 || x.bought === null) && !x.bought) : -1; if (noDate >= 0) return err.textContent = fmt(T.eDate, { n: noDate + 1 });
  const list = raw.map(norm);
  const bad = list.length ? invalid(list) : fmt(T.eUrl, { n: 1 }); if (bad) return err.textContent = bad;
  const mine = links.filter(l => !l.demo), max = me ? me.limit : FREE_LINKS;
  if (mine.length + list.length > max) { track('limit_hit'); err.innerHTML = `${fmt(T.limit, { n: plural(max, T.l) })} <a href="${lang === 'en' ? '/' : `/${lang}/`}#pricing">${T.want}</a>`; return }
  if (me) {
    const b = f.querySelector('.pri'); b.disabled = true;
    return api('POST', '/links', { links: list }).then(add => { links.push(...add); $('dlg').close(); F.tab = 'all'; track('links_added', { count: add.length }); location.hash = add.length === 1 ? 'link-' + add[0].id : 'links'; draw(); check(add) }, x => { b.disabled = false; fail(x) });
  }
  const add = list.map(newLink); links = [...mine, ...add]; $('dlg').close(); F.tab = 'all'; track('links_added', { count: add.length });
  if (add.length === 1) location.hash = 'link-' + add[0].id; else location.hash = 'links';
  commit(); toast(fmt(T.added, { n: add.length })); check(add);
});
const openDlg = html => { $('dlg').innerHTML = html; if (!$('dlg').open) $('dlg').showModal() };
const openAdd = () => openDlg(`<div class="stack"><h2 style="font-size:26px">${T.add}</h2>${addForm()}</div>`);

function csv() {
  // Excel сприймає формулу й після іншого роздільника, тому їх прибираємо, а кожне поле беремо в лапки.
  const c = v => `"${String(v ?? '').replace(/[\r\n\t;|]+/g, ' ').replace(/^(?=\s*[=+\-@])/, "'").replace(/"/g, '""')}"`;
  const text = '\ufeff' + [['Page', 'Site', 'Anchor', 'Price', 'Seller', 'Guarantee days', 'Bought', 'Project', 'Status', 'Checked'], ...links.map(l => ['https://' + l.url, l.tgt, l.anchor, l.price, l.seller, l.guar, l.bought, l.proj, status(l).t, l.last?.at || ''])].map(r => r.map(c).join(',')).join('\r\n');
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type: 'text/csv' })); a.download = `dmcatrack-${today()}.csv`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1e3);
}

document.addEventListener('click', async e => {
  const b = e.target.closest('[data-a],[data-tab],[data-add]'); if (!b) return;
  if (b.dataset.tab) { F.tab = b.dataset.tab; return draw() }
  if (b.dataset.add) { addTab = b.dataset.add; return $('dlg').open ? ($('dlg').close(), openAdd()) : draw() }
  const l = links.find(x => '#link-' + x.id === location.hash), a = b.dataset.a, set = o => { if (me) return api('PATCH', '/links/' + l.id, o).then(x => { swap(x); toast(T.saved) }, fail); const old = { ...l }; Object.assign(l, o); commit(); toast(T.saved, () => Object.assign(l, old)) };
  if (a === 'close') { $('dlg').open ? $('dlg').close() : draw() } else if (a === 'demo') { links = demo(); commit() } else if (a === 'demoOff') { links = links.filter(x => !x.demo); commit() }
  else if (a === 'all') check(links); else if (a === 'csv') csv();
  else if (a === 'login') openLogin()
  else if (a === 'enter') { b.disabled = true; try { const u = await api('POST', '/auth/verify', { token: loginToken, lang }); $('dlg').close(); track('login_done', { method: 'email' }); enter(u) } catch (x) { oldLink(x) } }
  else if (a === 'askEnter') askEnter()
  else if (a === 'move') { b.disabled = true; moveLocal() } else if (a === 'logout') leave('/auth/logout', 'POST')
  // Видалення на сервері не повернути, тому питаємо другим натисканням.
  else if (a === 'delAcc' || (a === 'del' && me && l)) { if (!b.dataset.sure) { b.dataset.sure = 1; b.textContent = T.sure; b.classList.add('bad'); return } if (a === 'delAcc') return leave('/me', 'DELETE'); try { await api('DELETE', '/links/' + l.id); links = links.filter(x => x !== l); location.hash = 'links'; draw(); toast(T.deleted) } catch (x) { fail(x) } }
  else if (!l) return;
  else if (a === 'check') l.demo ? toast(T.demoNo) : check([l])
  else if (a === 'edit') openDlg(`<div class="stack"><h2 style="font-size:26px">${T.edit}</h2><form data-f="edit" data-id="${l.id}" class="stack" novalidate>${fields(l)}<p class="bad" role="alert" data-err></p><div class="row"><button class="pri">${T.saved.replace(/.*/, { en: 'Save', uk: 'Зберегти', ru: 'Сохранить' }[lang])}</button><button type="button" class="plain" data-a="close">${T.cancel}</button></div></form></div>`)
  else if (a === 'del') { const i = links.indexOf(l); links.splice(i, 1); location.hash = 'links'; commit(); toast(T.deleted, () => links.splice(i, 0, l)) }
  else if (a === 'copy') { const t = $('lt'); try { await navigator.clipboard.writeText(t.value); toast(T.copied); track('letter_copied', { kind: l.kind }) } catch { t.focus(); t.select(); toast(T.noCopy) } }
  else if (a === 'sent' || a === 'fixed') set({ claim: a }); else if (a === 'reopen') set({ claim: '' })
  // «Усе гаразд»: нинішній вигляд стає зразком, а ця проблема більше не рахується.
  else if (a === 'fine' && me) api('POST', `/links/${l.id}/accept`).then(x => { swap(x); toast(T.saved) }, fail)
  else if (a === 'fine') set({ ignore: l.kind, kind: 'ok', found: null, claim: '', base: l.cur?.state === 'ok' ? l.cur : l.base });
});
document.addEventListener('input', e => { if (e.target.id === 'q') { F.q = e.target.value; $('rows').innerHTML = rows() } });
document.addEventListener('change', e => { const { id, value } = e.target; if (id === 'proj') F.proj = value; else if (id === 'sort') F.sort = value; else if (id === 'alerts') return api('PATCH', '/me', { alerts: e.target.checked }).then(u => { me = u; toast(T.saved) }, x => { draw(); fail(x) }); else if (id === 'll') mem.set('dmcatrack-letter', value); else return; draw() });
$('lang').onchange = e => { lang = e.target.value; mem.set('dmcatrack-lang', lang); history.replaceState(null, '', location.pathname + location.hash); draw() };
$('add').onclick = () => links.length ? openAdd() : ($('view').querySelector('input,textarea')?.focus());

function draw() {
  T = strings[lang]; document.documentElement.lang = lang; $('lang').value = lang; $('logo').href = lang === 'en' ? '/' : `/${lang}/`; $('add').innerHTML = T.add.replace(/ (.*)/, '<span class="wide">$1</span>');
  const h = location.hash.slice(1), l = h.startsWith('link-') && links.find(x => 'link-' + x.id === h), sellers = h === 'sellers', acc = h === 'account' && me;
  $('nav').innerHTML = [['links', T.links], ['sellers', T.sellers], ...(me ? [['account', T.account]] : [])].map(([k, t]) => `<a href="#${k}"${k === (acc ? 'account' : sellers ? 'sellers' : 'links') ? ' aria-current="page"' : ''}>${t}</a>`).join('') + (me || loading ? '' : `<button class="plain" data-a="login" style="margin-left:auto;font-weight:600">${T.sign}</button>`);
  // Не стираємо форму, яку людина саме заповнює.
  const typed = $('view').querySelector('form[data-f=add]') && !links.length && draw.k === lang + addTab + h;
  if (!typed) { $('view').innerHTML = loading ? `<p class="mut" style="padding:40px 0">${T.loading}</p>` : l ? vLink(l) : acc ? vAccount() : sellers ? vSellers() : vLinks(); }
  draw.k = lang + addTab + h; document.title = (sellers ? T.sellers : acc ? T.account : T.links) + ' | DMCATrack';
}
addEventListener('hashchange', () => { route(); scrollTo(0, 0) });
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
