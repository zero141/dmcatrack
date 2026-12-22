import { API, flag, ask, esc, track, isUrl, cleanUrl, load, save, newLink, record, FREE_LINKS } from './core.js';
const $ = i => document.getElementById(i), T = JSON.parse($('T').textContent);

// Мову лише пропонуємо, без переадресації.
const pref = (() => { try { return localStorage.getItem('dmcatrack-lang') } catch {} })();
const remember = l => { try { localStorage.setItem('dmcatrack-lang', l) } catch {} };
$('lang').onchange = e => { const o = e.target.selectedOptions[0]; remember(o.value); location.href = o.dataset.href };
const want = (navigator.languages || []).map(x => x.slice(0, 2)).find(x => T.offer[x]);
if (!pref && want && want !== T.lang) {
  $('hintA').textContent = T.offer[want].text; $('hintA').href = T.offer[want].href; $('hint').hidden = false;
  $('hintA').onclick = () => remember(want); $('hintX').onclick = () => { remember(T.lang); $('hint').hidden = true };
}

// Хто вже ввійшов, тому потрібна лише кнопка в кабінет.
if (flag.get('dmcatrack-in')) { $('toSign').remove(); $('toApp').className = 'btn' }

// Безкоштовний сервер засинає: будимо його, щойно людина почала заповнювати форму.
let woken = false;
$('f').addEventListener('focusin', () => { if (!woken) { woken = true; fetch(API + '/up', { mode: 'no-cors' }).catch(() => {}) } });

const R = T.res;
// Стрічка Medium не показує rel і правил для Google: так і кажемо.
const F = { en: ['not visible in the Medium feed', 'Medium does not let bots open its pages, so we read this post from its public feed. Check nofollow yourself.'], uk: ['у стрічці Medium не видно', 'Medium не пускає ботів на сторінки, тому ми прочитали статтю з його публічної стрічки. Nofollow перевір самостійно.'], ru: ['в ленте Medium не видно', 'Medium не пускает ботов на страницы, поэтому мы прочитали статью из его публичной ленты. Nofollow проверь самостоятельно.'] }[T.lang];
const bad = m => $('res').innerHTML = `<p class="bad" role="alert"><strong>${esc(m)}</strong></p>`;
$('f').onsubmit = async e => {
  e.preventDefault();
  const url = $('u').value.trim(), tgt = cleanUrl($('t').value);
  if (!isUrl(url)) { bad(R.badUrl); $('u').focus(); return }
  if (tgt && !isUrl(tgt)) { bad(R.badTarget); $('t').focus(); return }
  $('go').disabled = true; $('res').innerHTML = `<p class="mut">${R.wait}</p>`; track('check_run', { has_target: !!tgt });
  try { const c = await ask(url, tgt); show(url, tgt, c); track('check_done', { state: c.state }) }
  catch (x) { bad(R[x.message] || R.offline); track('check_error', { reason: x.message }) }
  $('go').disabled = false;
};
function show(url, tgt, c) {
  if (c.state === 'bad_url') return bad(R.badUrl);
  const m = c.mine[0], nf = c.pageNofollow || (c.mine.length && c.mine.every(x => /nofollow|sponsored|ugc/.test(x.rel)));
  const [h, cls] = c.state === 'gone' ? [R.gone, 'bad'] : c.state === 'blocked' ? [R.blocked, ''] : !tgt ? [R.opens, ''] : !m ? [R.none, 'bad'] : c.noindex ? [R.noindex, 'bad'] : nf ? [R.nofollow, 'bad'] : [R.found, 'good'];
  const others = c.out.filter(x => !c.mine.some(y => y.href === x.href)), f = [];
  if (c.status) f.push([R.code, c.status]);
  if (c.state === 'ok') {
    if (m) f.push([R.anchor, m.anchor || R.noAnchor], ['rel', c.feed ? F[0] : m.rel || 'dofollow']);
    f.push([R.google, c.feed ? F[0] : c.noindex ? R.closed : R.open], [R.others, others.length]);
  }
  $('res').innerHTML = `<div class="card"><h3 class="${cls}">${h}</h3><p class="mut sm brk">${esc(url)}</p>${c.state === 'blocked' ? `<p>${R.blockedP}</p>` : c.feed ? `<p>${F[1]}</p>` : ''}
   <dl class="facts">${f.map(x => `<div><dt>${x[0]}</dt><dd>${esc(x[1])}</dd></div>`).join('')}</dl>
   ${c.moved ? `<p class="sm brk">${R.moved} ${esc(c.final)}</p>` : ''}
   ${others.length ? `<details><summary>${R.list}</summary><ul class="links">${others.slice(0, 100).map(x => `<li><span>${esc(x.host)}<br><small>${esc(x.anchor || R.noAnchor)}</small></span><small>${esc(x.rel)}</small></li>`).join('')}</ul></details>` : ''}
   ${tgt ? `<div class="row"><button class="pri" id="keep">${R.keep}</button>${c.state === 'blocked' ? '' : `<span class="mut sm">${R.keepP}</span>`}</div>` : `<p class="sm mut">${R.addTarget}</p>`}</div>`;
  if (tgt) $('keep').onclick = () => {
    const links = load();
    if (links.length >= FREE_LINKS) return openLead('Solo');
    const l = newLink({ url: cleanUrl(url), tgt, anchor: m?.anchor || '' });
    record(l, c); links.push(l);
    if (!save(links)) return bad(R.noStore);
    flag.set('dmcatrack-move', flag.get('dmcatrack-in') ? l.id : null); track('link_saved'); location.href = `/app/?lang=${T.lang}#link-${l.id}`;
  };
}

const openLead = plan => { $('plan').value = plan; $('lm').textContent = ''; $('dlg').showModal(); track('plan_click', { plan }) };
document.querySelectorAll('[data-plan]').forEach(b => b.onclick = () => openLead(b.dataset.plan));
$('dX').onclick = () => $('dlg').close();
$('lead').onsubmit = async e => {
  e.preventDefault(); const f = e.target, b = f.querySelector('button'); b.disabled = true; let ok = false;
  try { ok = (await fetch(f.action, { method: 'POST', body: new FormData(f), headers: { Accept: 'application/json' } })).ok } catch {}
  $('lm').textContent = ok ? T.lead.ok : T.lead.fail; b.disabled = false;
  if (ok) { track('generate_lead', { plan: $('plan').value }); $('em').value = '' }
};
// Старі адреси кабінету з першої версії сайту.
if (/^#(links|sellers|alerts|link-|proof-)/.test(location.hash)) location.replace('/app/?lang=' + T.lang);
