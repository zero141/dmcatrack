import { API, flag, ask, esc, track, isUrl, cleanUrl, load, save, newLink, record, FREE_LINKS } from './core.js';
const $ = i => document.getElementById(i), T = JSON.parse($('T').textContent);

// Мову лише пропонуємо, без переадресації.
const pref = (() => { try { return localStorage.getItem('dmcatrack-lang') } catch {} })();
const remember = l => { try { localStorage.setItem('dmcatrack-lang', l) } catch {} };
$('lang').onchange = e => { const o = e.target.selectedOptions[0]; remember(o.value); location.href = o.dataset.href };
document.querySelectorAll('footer a[hreflang]').forEach(a => a.onclick = () => remember(a.hreflang));
const want = (navigator.languages || []).map(x => x.slice(0, 2)).find(x => T.offer[x]);
if (!pref && want && want !== T.lang) {
  $('hintA').textContent = T.offer[want].text; $('hintA').href = T.offer[want].href; $('hint').hidden = false;
  $('hintA').onclick = () => remember(want); $('hintX').onclick = () => { remember(T.lang); $('hint').hidden = true };
}

// Хто вже ввійшов, тому потрібна лише кнопка в кабінет.
if (flag.get('dmcatrack-in')) { $('toSign').remove(); $('toApp').className = 'btn pri' }

// Small-screen navigation uses the same links as the desktop header.
const menu = $('menu'), sections = $('sections');
const toggleMenu = open => {
  menu.setAttribute('aria-expanded', String(open));
  sections.classList.toggle('expanded', open);
};
menu.hidden = false;
menu.onclick = () => toggleMenu(menu.getAttribute('aria-expanded') !== 'true');
document.addEventListener('click', e => { if (!menu.contains(e.target)) toggleMenu(false) });
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && sections.classList.contains('expanded')) {
    toggleMenu(false);
    menu.focus();
  }
});

// Безкоштовний сервер засинає: будимо його, щойно людина почала заповнювати форму.
let woken = false;
$('f').addEventListener('focusin', () => { if (!woken) { woken = true; fetch(API + '/up', { mode: 'no-cors' }).catch(() => {}) } });

const R = T.res, result = $('res');
function bad(message, field) {
  result.innerHTML = `<p class="bad" id="check-error" role="alert"><strong>${esc(message)}</strong></p>`;
  if (!field) return;
  field.setAttribute('aria-invalid', 'true');
  field.setAttribute('aria-errormessage', 'check-error');
  field.focus();
}
function clearValidation() {
  for (const input of [$('u'), $('t')]) {
    input.removeAttribute('aria-invalid');
    input.removeAttribute('aria-errormessage');
  }
}
$('f').oninput = () => {
  if (!$('go').disabled) {
    clearValidation();
    result.replaceChildren();
  }
};
// Стрічка Medium не показує rel і правил для Google: так і кажемо.
const F = { en: ['not visible in the Medium feed', 'Medium does not let bots open its pages, so we read this post from its public feed. Check nofollow yourself.'], uk: ['у стрічці Medium не видно', 'Medium не пускає ботів на сторінки, тому ми прочитали статтю з його публічної стрічки. Nofollow перевір самостійно.'], ru: ['в ленте Medium не видно', 'Medium не пускает ботов на страницы, поэтому мы прочитали статью из его публичной ленты. Nofollow проверь самостоятельно.'] }[T.lang];
$('f').onsubmit = async e => {
  e.preventDefault();
  if ($('go').disabled) return;
  clearValidation();
  const url = $('u').value.trim(), tgt = cleanUrl($('t').value);
  if (!isUrl(url)) return bad(R.badUrl, $('u'));
  if (tgt && !isUrl(tgt)) return bad(R.badTarget, $('t'));
  $('go').disabled = true;
  result.innerHTML = `<p class="mut">${esc(R.wait)}</p>`;
  track('check_run', { has_target: !!tgt });
  try {
    const c = await ask(url, tgt);
    // A slow response should never be attached to a different URL.
    if (url !== $('u').value.trim() || tgt !== cleanUrl($('t').value)) return result.replaceChildren();
    show(url, tgt, c);
    track('check_done', { state: c.state });
  } catch (x) {
    bad(x.message === 'limit' ? R.limit : R.offline);
    track('check_error', { reason: x.message });
  } finally { $('go').disabled = false }
};

function show(url, tgt, c) {
  if (c.state === 'bad_url') return bad(R.badUrl, $('u'));
  const mine = c.mine || [], first = mine[0];
  const marked = c.pageNofollow || mine.every(x => /\b(nofollow|sponsored|ugc)\b/i.test(x.rel));
  const [title, cls] = c.state === 'gone' ? [R.gone, 'bad']
    : c.state !== 'ok' ? [R.blocked, ''] : !tgt ? [R.opens, '']
    : !first ? [R.none, 'bad'] : c.noindex ? [R.noindex, 'bad']
    : marked ? [R.nofollow, 'bad'] : [R.found, 'good'];
  const ours = new Set(mine.map(x => x.href));
  const others = (c.out || []).filter(x => !ours.has(x.href)), facts = [];
  if (c.status) facts.push([R.code, c.status]);
  if (c.state === 'ok') {
    if (first) facts.push([R.anchor, first.anchor || R.noAnchor], ['rel', c.feed ? F[0] : first.rel || 'dofollow']);
    if (c.pageNofollow) facts.push([R.pageRule, 'nofollow']);
    facts.push([R.google, c.feed ? F[0] : c.noindex ? R.closed : R.open], [R.others, others.length]);
  }
  result.innerHTML = `<section class="card" aria-labelledby="check-title">
    <h2 id="check-title" tabindex="-1" class="${cls}">${esc(title)}</h2>
    <p class="mut sm brk">${esc(url)}</p>
    ${c.state === 'blocked' ? `<p>${esc(R.blockedP)}</p>` : ''}
    ${c.feed ? `<p>${esc(F[1])}</p>` : ''}
    ${c.incomplete ? `<p>${esc(R.incomplete)}</p>` : ''}
    ${facts.length ? `<dl class="facts">${facts.map(([k,v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>` : ''}
    ${c.moved ? `<p class="sm brk">${esc(R.moved)} ${esc(c.final)}</p>` : ''}
    ${others.length ? `<details><summary>${esc(R.list)} (${others.length})</summary><ul class="links"></ul><button type="button" id="show-more">${esc(R.more)}</button></details>` : ''}
    ${tgt ? `<div class="row"><button class="pri" id="keep">${esc(R.keep)}</button>${c.state === 'ok' ? `<span class="mut sm">${esc(R.keepP)}</span>` : ''}</div>` : `<p class="sm mut">${esc(R.addTarget)}</p>`}
  </section>`;
  if (others.length) {
    const list = result.querySelector('ul'), more = $('show-more');
    const append = () => {
      const at = list.children.length;
      list.insertAdjacentHTML('beforeend', others.slice(at, at + 100).map(x =>
        `<li><span>${esc(x.host)}<br><small>${esc(x.anchor || R.noAnchor)}</small></span><small>${esc(x.rel)}</small></li>`).join(''));
      more.hidden = list.children.length >= others.length;
      if (at) { list.children[at].tabIndex = -1; list.children[at].focus() }
    };
    result.querySelector('details').ontoggle = e => {
      if (e.target.open && !list.children.length) append();
    };
    more.onclick = append;
  }
  if (document.activeElement === document.body || $('f').contains(document.activeElement)) $('check-title').focus();
  if (tgt) $('keep').onclick = () => {
    const links = load().filter(l => !l.demo);
    if (links.length >= FREE_LINKS) return openLead('Solo');
    const l = newLink({ url: cleanUrl(url), tgt, anchor: first?.anchor || '' });
    record(l, c);
    links.push(l);
    if (!save(links)) return bad(R.noStore);
    flag.set('dmcatrack-move', flag.get('dmcatrack-in') ? l.id : null);
    track('link_saved');
    location.href = `/app/?lang=${T.lang}#link-${l.id}`;
  };
}

const openLead = plan => {
  $('plan').value = plan;
  $('dT').textContent = T.lead.h2 + ' · ' + T.planNames[plan];
  $('lm').textContent = '';
  $('dlg').showModal();
  track('plan_click', { plan });
};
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
