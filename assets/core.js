// Спільне для лендингу й кабінету: запит до API, порівняння двох знімків, сховище в браузері.
export const API = ['localhost', '127.0.0.1'].includes(location.hostname) ? 'http://localhost:8080' : 'https://api.dmcatrack.com';
export const FREE_LINKS = 25;
export const THRESHOLD = 2;
export const HOUR = 36e5;
const KEY = 'dmcatrack-2', OLD_KEY = 'dmcatrack-own-1';

export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
// Клітинка для Excel: без зайвих роздільників, у лапках, а формулу з чужої сторінки знешкоджено.
export const cell = v => `"${String(v ?? '').replace(/[\r\n\t;|]+/g, ' ').replace(/^(?=[\s"']*[=+\-@])/, "'").replace(/"/g, '""')}"`;
export const track = (name, data = {}) => { try { window.gtag?.('event', name, data) } catch {} };
export const cleanUrl = u => u.trim().replace(/^https?:\/\//i, '');
export const isUrl = u => /^[^\s\/]+\.[^\s\/]{2,}(\/\S*)?$/.test(cleanUrl(u));
export const today = () => new Date(Date.now() - new Date().getTimezoneOffset() * 6e4).toISOString().slice(0, 10);

// Сервер зайнятий іншими перевірками: чекаємо й пробуємо ще раз.
const wait = t => new Promise(r => setTimeout(r, t));
export async function ask(url, target, tries = 6) {
  let r;
  try {
    r = await fetch(API + '/check', { method: 'POST', headers: { 'content-type': 'application/json', accept: 'application/json' }, body: JSON.stringify({ url, target }) });
  } catch { throw Error('offline') }
  if (r.status === 503 && tries) { await wait(3000); return ask(url, target, tries - 1) }
  if (r.status === 429) throw Error('limit');
  if (!r.ok) throw Error('offline');
  return r.json();
}

// Запити від імені акаунта: cookie + захист від CSRF.
const cookie = n => document.cookie.split('; ').find(x => x.startsWith(n + '='))?.slice(n.length + 1);
export async function api(method, path, body, retry = true, tries = 6) {
  let r;
  try {
    if (method !== 'GET' && !cookie('XSRF-TOKEN')) await fetch(API + '/sanctum/csrf-cookie', { credentials: 'include' });
    r = await fetch(API + path, { method, credentials: 'include', headers: { accept: 'application/json', 'content-type': 'application/json', 'x-xsrf-token': decodeURIComponent(cookie('XSRF-TOKEN') || '') }, body: body && JSON.stringify(body) });
  } catch { throw Error('offline') }
  if (r.status === 419 && retry) { await fetch(API + '/sanctum/csrf-cookie', { credentials: 'include' }); return api(method, path, body, false) }
  if (r.status === 503 && tries) { await wait(3000); return api(method, path, body, retry, tries - 1) }
  if (r.status === 204) return null;
  const data = await r.json().catch(() => ({}));
  if (!r.ok) throw Object.assign(Error({ 401: 'auth', 404: 'missing', 422: 'invalid', 429: 'limit' }[r.status] || 'offline'), { data });
  return data;
}
export const flag = { get(k) { try { return localStorage.getItem(k) } catch { return null } }, set(k, v) { try { v === null ? localStorage.removeItem(k) : localStorage.setItem(k, v) } catch {} } };

// Та сама логіка, що Judge::compare у бекенді. Міняти разом.
const nofollow = x => x.pageNofollow || (x.mine.length > 0 && x.mine.every(m => /\b(nofollow|sponsored|ugc)\b/.test(m.rel)));
const key = h => { try { const u = new URL(h); return u.hostname.replace(/^www\./, '') + decodeURIComponent(u.pathname).toLowerCase().replace(/\/+$/, '') + u.search } catch { return h } };
const none = (a, b) => !a.some(x => b.includes(x));
export function judge(b, c, t = THRESHOLD) {
  if (c.state === 'gone') return 'gone';
  if (c.state !== 'ok') return 'blocked';
  const first = b === c;
  if (!c.mine.length) {
    if (c.moved && !b.moved) return 'redirect';
    const a = b.mine?.[0]?.anchor;
    return a && c.out.some(x => x.anchor === a) ? 'swap' : 'gone';
  }
  if (c.noindex && (first || !b.noindex)) return 'noindex';
  if (nofollow(c) && (first || !nofollow(b))) return 'nofollow';
  if (b.mine?.length) {
    const low = x => x.mine.map(m => (m.anchor || '').toLowerCase()), hrefs = x => x.mine.map(m => key(m.href || ''));
    if (none(low(b), low(c))) return 'anchor';
    if (b.mine[0].href && none(hrefs(b), hrefs(c))) return 'href';
  }
  const known = new Set((b.out || []).map(x => x.host));
  return new Set(c.out.map(x => x.host).filter(h => !known.has(h))).size >= t ? 'neigh' : 'ok';
}
// Чи бачили ми добрий стан до проблеми. Якщо ні, не можна казати «прибрали» чи «змінили».
export const proven = (b, k) => ['gone', 'redirect', 'swap'].includes(k) ? !!b?.mine?.length : k === 'noindex' ? !!b && !b.noindex : k === 'nofollow' ? !!b && !nofollow(b) : true;
export function diff(b, c) {
  const idx = l => { const m = new Map(); (l || []).forEach(x => { const k = x.href ? key(x.href) : x.host + '|' + x.anchor; if (!m.has(k)) m.set(k, x) }); return m };
  const a = idx(b?.out), d = idx(c?.out), r = { added: [], removed: [], changed: [] };
  d.forEach((x, k) => { const o = a.get(k); if (!o) r.added.push(x); else if ((o.anchor || '') !== (x.anchor || '') || (o.rel || '') !== (x.rel || '')) r.changed.push([o, x]) });
  a.forEach((x, k) => d.has(k) || r.removed.push(x));
  return r;
}

/** Записує перевірку. Проблема стає статусом лише після другої перевірки через годину. */
export function record(l, c, now = Date.now()) {
  l.last = { at: c.at, state: c.state, reason: c.reason || '' };
  if (c.state !== 'ok' && c.state !== 'gone') return;
  if (l.base && !l.base.mine?.length && c.mine?.length) l.base = null; // ссилка з'явилась пізніше
  if (!l.base && c.state === 'ok') l.base = c;
  l.cur = c;
  let k = judge(l.base || c, c);
  if (k === 'ok') { const own = judge(c, c); if (own !== 'ok' && [l.kind, l.pend, l.ignore].includes(own)) k = own }
  if (k === l.ignore) k = 'ok'; else if (k !== 'ok') l.ignore = null;
  if (k === 'ok' || k === l.kind) {
    if (k !== l.kind) Object.assign(l, { kind: 'ok', found: null, claim: '' });
    l.pend = l.pendAt = null;
  } else if (k !== l.pend) Object.assign(l, { pend: k, pendAt: now });
  else if (now - l.pendAt >= HOUR) Object.assign(l, { kind: k, found: new Date(l.pendAt).toISOString(), claim: '', pend: null, pendAt: null });
}

export const newLink = o => ({ id: Date.now().toString(36) + Math.random().toString(36).slice(2, 7), proj: '', url: '', tgt: '', anchor: '', price: 0, bought: today(), guar: 0, seller: '', kind: 'new', found: null, claim: '', pend: null, pendAt: null, ignore: null, base: null, cur: null, last: null, ...o });

export function load() {
  try { const s = JSON.parse(localStorage.getItem(KEY)); if (Array.isArray(s?.links)) return s.links } catch {}
  return fromOld();
}
export function save(links) { try { localStorage.setItem(KEY, JSON.stringify({ v: 2, links })); return true } catch { return false } }

// Перенесення з першої версії сайту. Старий запис не видаляємо.
function fromOld() {
  try {
    const o = JSON.parse(localStorage.getItem(OLD_KEY));
    if (!Array.isArray(o?.links)) return [];
    const back = n => new Date((o.d - n) * 864e5).toISOString();
    return o.links.map(l => newLink({
      proj: l.proj === 'Без проєкту' ? '' : l.proj, url: l.url, tgt: l.tgt || '', anchor: l.anchor === 'Анкор не вказано' ? '' : l.anchor, price: l.price, guar: l.guar,
      seller: l.seller === 'Не вказано' ? '' : l.seller, bought: back(l.ago).slice(0, 10), kind: l.kind === 'blocked' ? 'new' : l.kind,
      found: ['ok', 'new', 'blocked'].includes(l.kind) ? null : back(l.found), claim: l.st || '', base: l.base || null, cur: l.cur || null,
    }));
  } catch { return [] }
}
