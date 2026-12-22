import { API, ask, esc, track, isUrl, cleanUrl } from './core.js';
const $ = i => document.getElementById(i), f = $('f'), tool = f.dataset.tool;
let woken = false;
f.addEventListener('focusin', () => { if (!woken) { woken = true; fetch(API + '/up', { mode: 'no-cors' }).catch(() => {}) } });
const E = { limit: 'Too many checks. Try again in a minute.', offline: 'The checking server did not respond. Try again a little later.' };
const bad = m => $('res').innerHTML = `<p class="bad" role="alert"><strong>${esc(m)}</strong></p>`;
const facts = a => `<dl class="facts">${a.map(x => `<div><dt>${x[0]}</dt><dd>${esc(x[1])}</dd></div>`).join('')}</dl>`;
const card = (h, cls, body, c) => $('res').innerHTML = `<section class="card"><h2 class="${cls}">${h}</h2><p class="mut sm brk">${esc(c.final || c.url)}</p>${c.moved ? '<p class="sm">The address you entered redirects to this page.</p>' : ''}${body}</section>`;
const marks = (l, c) => (l.rel.match(/\b(nofollow|sponsored|ugc)\b/g) || []).concat(c.pageNofollow && !/\bnofollow\b/.test(l.rel) ? ['nofollow (whole page)'] : []);
const same = (a, b) => { try { const k = x => { const u = new URL(x); return u.hostname.replace(/^www\./, '') + u.pathname.replace(/\/+$/, '') + u.search }; return k(a) === k(b) } catch { return true } };

function noindex(c) {
  const r = c.rules || { meta: [], header: [] }, other = c.canonical && !same(c.canonical, c.final);
  card(c.noindex ? 'Noindex found: the page is closed from Google' : 'No noindex found', c.noindex ? 'bad' : 'good',
    facts([['Meta robots tag', r.meta.join(' | ') || 'none'], ['X-Robots-Tag header', r.header.join(' | ') || 'none'], ['Canonical', c.canonical || 'none']])
    + (other ? '<p>The canonical address is different from this page, so Google may show that address instead.</p>' : '')
    + (c.noindex ? '' : '<p class="mut sm">The page does not block indexing with these two rules. Whether it is in Google is a separate question.</p>'), c);
}
function list(c) {
  const all = c.out.map(x => ({ ...x, m: marks(x, c) })), no = all.filter(x => x.m.length), hosts = new Set(all.map(x => x.host)).size;
  let show = 'all', n = 100;
  const pick = () => show === 'no' ? no : show === 'do' ? all.filter(x => !x.m.length) : all;
  const draw = () => {
    const a = pick();
    card(all.length ? `${all.length} external ${all.length === 1 ? 'link' : 'links'} to ${hosts} ${hosts === 1 ? 'domain' : 'domains'}` : 'No external links found', '',
      (c.pageNofollow ? '<p class="bad"><strong>The whole page is nofollow: one rule applies to every link on it.</strong></p>' : '')
      + (c.incomplete ? '<p>This page is very large or is built by a script, so the list may be incomplete.</p>' : '')
      + (all.length ? `<div class="fl">${[['all', 'All', all.length], ['do', 'Dofollow', all.length - no.length], ['no', 'Nofollow, sponsored, ugc', no.length]].map(([k, t, q]) => `<button type="button" data-s="${k}" aria-pressed="${show === k}">${t} ${q}</button>`).join('')}</div>
      <ul class="links">${a.slice(0, n).map(x => `<li><span>${esc(x.href)}<br><small>${esc(x.anchor || 'no text (often a picture)')}</small></span><strong class="${x.m.length ? 'bad' : 'good'}">${esc(x.m.join(', ') || 'dofollow')}</strong></li>`).join('') || '<li>Nothing here.</li>'}</ul>
      <div class="row">${a.length > n ? `<button type="button" data-more>Show ${Math.min(100, a.length - n)} more</button>` : ''}<button type="button" data-copy>Copy the list</button><span class="mut sm" role="status" id="cd"></span></div>` : ''), c);
  };
  $('res').onclick = async e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.s) { show = b.dataset.s; n = 100; draw(); $('res').querySelector(`[data-s=${show}]`).focus() }
    else if ('more' in b.dataset) { n += 100; draw() }
    // Таблиця для Excel: формулу з чужої сторінки не пускаємо.
    else { const t = v => String(v).replace(/[\t\r\n]+/g, ' ').replace(/^(?=\s*[=+\-@])/, "'"); try { await navigator.clipboard.writeText(['URL\tDomain\tAnchor\tType', ...pick().map(x => [x.href, x.host, x.anchor, x.m.join(', ') || 'dofollow'].map(t).join('\t'))].join('\n')); $('cd').textContent = 'Copied. Paste it into a spreadsheet.'; track('tool_copy', { tool }) } catch { $('cd').textContent = 'The browser did not allow copying.' } }
  };
  draw();
}
f.onsubmit = async e => {
  e.preventDefault(); const url = $('u').value.trim(); $('res').onclick = null;
  if (!isUrl(url)) { bad('Enter a public page address, for example blog.com/post'); return $('u').focus() }
  $('go').disabled = true; $('res').innerHTML = '<p class="mut" style="margin-top:16px">Opening the page. Usually a few seconds; the first check after a quiet period can take up to a minute.</p>'; track('tool_run', { tool });
  try {
    const c = await ask(url.includes('://') ? url : cleanUrl(url), '');
    track('tool_done', { tool, state: c.state });
    if (c.state === 'bad_url') bad('Enter a public page address, for example blog.com/post');
    else if (c.state === 'gone') card('The page is gone', 'bad', `<p>The server answered with code ${esc(c.status)}.</p>`, c);
    else if (c.state === 'blocked') card('Could not check', '', '<p>The site did not let our bot read the page, or it is not a web page. This says nothing about its links or indexing: open it yourself.</p>', c);
    else tool === 'noindex' ? noindex(c) : list(c);
  } catch (x) { bad(E[x.message] || E.offline) }
  $('go').disabled = false;
};
