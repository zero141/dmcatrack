import { API, ask, cell, esc, track, isUrl, cleanUrl } from './core.js';

const $ = id => document.getElementById(id);
const f = $('f'), tool = f.dataset.tool, input = $('u'), res = $('res');
const errors = {
  limit: 'Too many checks. Try again in a minute.',
  offline: 'The checking server did not respond. Try again a little later.',
};
let woken = false;
f.addEventListener('focusin', () => {
  if (woken) return;
  woken = true;
  fetch(API + '/up', { mode: 'no-cors' }).catch(() => {});
});

function bad(message) {
  res.innerHTML = `<p class="bad" role="alert" id="tool-error"><strong>${esc(message)}</strong></p>`;
}
function invalid() {
  bad('Enter a public page address, for example blog.example/post.');
  input.setAttribute('aria-invalid', 'true');
  input.setAttribute('aria-errormessage', 'tool-error');
  input.focus();
}
input.addEventListener('input', () => {
  if (input.hasAttribute('aria-invalid')) {
    input.removeAttribute('aria-invalid');
    input.removeAttribute('aria-errormessage');
    res.replaceChildren();
  }
});

const facts = pairs => `<dl class="facts">${pairs.map(([key, value]) =>
  `<div><dt>${esc(key)}</dt><dd>${esc(value)}</dd></div>`).join('')}</dl>`;
function card(title, cls, body, c) {
  res.innerHTML = `<section class="card" aria-labelledby="result-title">
    <h2 id="result-title" class="${cls}" tabindex="-1">${esc(title)}</h2>
    <p class="mut sm brk">${esc(c.final || c.url)}</p>
    ${c.moved ? '<p class="sm">The address you entered redirects to this page.</p>' : ''}
    ${body}</section>`;
}

function differentCanonical(c) {
  if (!c.canonical) return false;
  try {
    const current = new URL(c.final || c.url);
    const canonical = new URL(c.canonical, current);
    current.hash = canonical.hash = '';
    return current.href !== canonical.href;
  } catch { return false }
}
function noindex(c) {
  const { meta = [], header = [] } = c.rules || {};
  const note = c.noindex
    ? 'A noindex directive asks crawlers to exclude this page. The check cannot tell you whether the page has already disappeared from search.'
    : 'We found no noindex rule in these sources. Google may still choose not to index the page.';
  card(c.noindex ? 'Noindex found' : 'Noindex directive not found', c.noindex ? 'bad' : 'good',
    facts([['Meta robots tag', meta.join(' | ') || 'Not found'], ['X-Robots-Tag header', header.join(' | ') || 'Not found'], ['Canonical', c.canonical || 'Not specified']])
    + `<p>${note}</p>`
    + (c.incomplete ? '<p>The response may be incomplete. Check the source and response headers in a browser.</p>' : '')
    + (differentCanonical(c) ? '<p>The canonical URL differs from the page we checked. Google may show that address instead.</p>' : '')
    + '<a href="#results">How to read this result</a>', c);
}

function marks(link, c) {
  const values = (link.rel || '').toLowerCase().split(/\s+/).filter(token => ['nofollow', 'sponsored', 'ugc'].includes(token));
  if (c.pageNofollow && !values.includes('nofollow')) values.push('nofollow (whole page)');
  return values;
}
function list(c) {
  const all = c.out.map(x => ({ ...x, m: marks(x, c) }));
  const groups = { all, do: all.filter(x => !x.m.length), no: all.filter(x => x.m.length) };
  const hosts = new Set(all.map(x => x.host)).size;
  const title = all.length
    ? `${all.length} external ${all.length === 1 ? 'link' : 'links'} to ${hosts} ${hosts === 1 ? 'domain' : 'domains'}`
    : 'No external links found';
  let show = 'all', n = 100;
  const draw = () => {
    const items = groups[show];
    const filters = [['all', 'All'], ['do', 'Dofollow'], ['no', 'Nofollow, sponsored, UGC']].map(([key, label]) =>
      `<button type="button" data-s="${key}" aria-pressed="${show === key}">${label} ${groups[key].length}</button>`).join('');
    const rows = items.slice(0, n).map(x => `<li><span>${esc(x.href)}<br><small>${esc(x.anchor || 'No anchor text')}</small></span>
      <strong>${esc(x.m.join(', ') || 'dofollow')}</strong></li>`).join('');
    card(title, '',
      (c.pageNofollow ? '<p><strong>A page-wide nofollow rule applies to every link.</strong></p>' : '')
      + (c.incomplete ? '<p>The page is very large or relies on scripts, so this list may be incomplete.</p>' : '')
      + (all.length ? `<div class="fl" role="group" aria-label="Filter links by type">${filters}</div>
        <ul class="links">${rows || '<li>No links match this filter.</li>'}</ul>
        <div class="row">
          ${items.length > n ? `<button type="button" data-more>Show ${Math.min(100, items.length - n)} more</button>` : ''}
          <button type="button" data-copy ${items.length ? '' : 'disabled'}>Copy the list</button>
          <span class="mut sm" role="status" id="cd"></span>
        </div>` : '<p>No outbound links appeared in the HTML we received. Links added by scripts may still appear in your browser.</p>'), c);
  };
  res.onclick = async e => {
    const button = e.target.closest('button');
    if (!button) return;
    if (button.dataset.s) {
      show = button.dataset.s;
      n = 100;
      draw();
      res.querySelector('[aria-pressed=true]').focus();
    } else if ('more' in button.dataset) {
      const firstNew = n;
      n += 100;
      draw();
      const next = res.querySelector('.links').children[firstNew];
      next.tabIndex = -1;
      next.focus();
    } else if ('copy' in button.dataset) {
      const status = $('cd');
      try {
        const rows = groups[show].map(x => [x.href, x.host, x.anchor, x.m.join(', ') || 'dofollow'].map(cell).join('\t'));
        await navigator.clipboard.writeText(['URL\tDomain\tAnchor\tType', ...rows].join('\n'));
        status.textContent = 'Copied. Paste it into a spreadsheet.';
        track('tool_copy', { tool });
      } catch { status.textContent = 'The browser did not allow copying.' }
    }
  };
  draw();
}

f.onsubmit = async e => {
  e.preventDefault();
  if ($('go').disabled) return;
  const url = input.value.trim();
  res.onclick = null;
  $('tool-status').textContent = '';
  if (!isUrl(url)) return invalid();
  $('go').disabled = true;
  res.innerHTML = '<p class="mut" role="status">Checking the page… The first check after a quiet period can take up to a minute.</p>';
  track('tool_run', { tool });
  try {
    const c = await ask(url.includes('://') ? url : cleanUrl(url), '');
    track('tool_done', { tool, state: c.state });
    if (c.state === 'bad_url') invalid();
    else if (c.state === 'gone') card('Page unavailable', 'bad', `<p>The server returned HTTP ${esc(c.status)}. Confirm the address and try again before concluding that the page was removed.</p>`, c);
    else if (c.state === 'blocked') card('Could not check this page', '', '<p>The site blocked the request or returned a non-HTML response. Open the page in a browser to verify it.</p>', c);
    else if (tool === 'noindex') noindex(c);
    else list(c);

    // Announce a short summary without reading an entire results list on each filter change.
    const heading = $('result-title');
    if (heading) {
      if (document.activeElement === document.body || f.contains(document.activeElement)) heading.focus();
      else $('tool-status').textContent = heading.textContent;
    }
  } catch (x) { bad(errors[x.message] || errors.offline) }
  finally { $('go').disabled = false }
};
