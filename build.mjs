// node build.mjs: збирає сторінки з src/ у корінь. Без залежностей. Результат комітимо, GitHub Pages віддає його як є.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { strings, privacy } from './src/strings.mjs';
import { tools } from './src/tools.mjs';

const SITE = 'https://dmcatrack.com', NAMES = { en: 'English', uk: 'Українська', ru: 'Русский' }, LANGS = Object.keys(NAMES);
const home = l => l === 'en' ? '/' : `/${l}/`;
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
// Аналітика чекає завантаження сторінки, щоб не гальмувати перший показ.
const GA = `<script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}gtag('js',new Date());gtag('config','G-0PYMB2RCR5');addEventListener('load',()=>setTimeout(()=>{const s=document.createElement('script');s.src='https://www.googletagmanager.com/gtag/js?id=G-0PYMB2RCR5';s.async=true;document.head.append(s)},1500))</script>`;
// Світла тема для всіх. Темну вмикає сама людина кнопкою внизу сторінки, вибір живе в її браузері.
const THEME = `<script>(()=>{const r=document.documentElement,k='dmcatrack-theme',W={en:['Dark theme','Light theme'],uk:['Темна тема','Світла тема'],ru:['Тёмная тема','Светлая тема']};try{if(localStorage.getItem(k)==='dark')r.dataset.theme='dark'}catch{}addEventListener('DOMContentLoaded',()=>{const b=document.createElement('button'),t=()=>{b.textContent=(W[r.lang]||W.en)[+(r.dataset.theme==='dark')]};b.type='button';b.id='theme';b.className='plain';b.onclick=()=>{const d=r.dataset.theme!=='dark';d?r.dataset.theme='dark':delete r.dataset.theme;try{d?localStorage.setItem(k,'dark'):localStorage.removeItem(k)}catch{}t()};new MutationObserver(t).observe(r,{attributeFilter:['lang']});t();document.body.append(b)})})()</script>`;
const css = readFileSync(new URL('./assets/site.css', import.meta.url), 'utf8').trim();
const common = l => `<link rel="icon" href="/assets/icon.svg" type="image/svg+xml">\n${(l === 'en' ? ['latin'] : ['latin', 'cyrillic']).map(x => `<link rel="preload" href="/assets/manrope-${x}.woff2" as="font" type="font/woff2" crossorigin>`).join('\n')}\n<style>\n${css}\n</style>\n${THEME}\n${GA}`;
// У кабінеті в аналітику йде лише загальна назва, без адрес ссилок.
const appHead = () => common('en').replace("gtag('config','G-0PYMB2RCR5')", "gtag('config','G-0PYMB2RCR5',{page_title:'App',page_location:location.origin+'/app/'})");
const head = (l, path, t) => `<link rel="canonical" href="${SITE}${home(l)}${path}">
${LANGS.map(x => `<link rel="alternate" hreflang="${x}" href="${SITE}${home(x)}${path}">`).join('\n')}
<link rel="alternate" hreflang="x-default" href="${SITE}/${path}">
<meta property="og:type" content="website"><meta property="og:site_name" content="DMCATrack"><meta property="og:title" content="${esc(t.title)}"><meta property="og:description" content="${esc(t.description)}"><meta property="og:url" content="${SITE}${home(l)}${path}"><meta property="og:image" content="${SITE}/assets/og.png"><meta name="twitter:card" content="summary_large_image">
${common(l)}`;
// Лише те, що вже є: назва, мова й безкоштовний план. Рейтингів і відгуків нема, тому й у розмітці їх нема.
const ld = (l, s) => `<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@graph': [
  { '@type': 'WebSite', '@id': SITE + '/#site', name: 'DMCATrack', url: SITE + '/' },
  { '@type': 'WebApplication', name: 'DMCATrack', url: SITE + home(l), description: s.description, inLanguage: l, applicationCategory: 'BusinessApplication', operatingSystem: 'Any', isPartOf: { '@id': SITE + '/#site' }, offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' } },
] }).replace(/</g, '\\u003c')}</script>`;
const LANG_WORD = { en: 'Language', uk: 'Мова', ru: 'Язык' };
const langs = (l, path) => `<select id="lang" class="lang" aria-label="${LANG_WORD[l]}">${LANGS.map(x => `<option value="${x}" lang="${x}" data-href="${home(x)}${path}"${x === l ? ' selected' : ''}>${x === 'uk' ? 'UA' : x.toUpperCase()} · ${NAMES[x]}</option>`).join('')}</select>`;
const fill = (tpl, v) => tpl.replace(/\{\{([\w.]+)\}\}/g, (_, k) => {
  const r = k.split('.').reduce((o, p) => o?.[p], v);
  if (typeof r !== 'string') throw Error('Нема тексту: ' + k);
  return ['head', 'langs', 'letters', 'uses', 'steps', 'plans', 'faqs', 'json', 'sections', 'tools', 'tool', 'body'].includes(k) ? r : esc(r);
});
const out = (file, text) => { mkdirSync(new URL('./' + file.replace(/[^/]*$/, ''), import.meta.url), { recursive: true }); writeFileSync(new URL('./' + file, import.meta.url), text) };
const read = f => readFileSync(new URL('./src/' + f, import.meta.url), 'utf8');

const shape = (o, p = '') => Object.entries(o).flatMap(([k, v]) => v && typeof v === 'object' ? shape(v, p + k + '.') : [p + k]);
for (const l of LANGS) for (const set of [strings, privacy]) if (shape(set[l]).join() !== shape(set.en).join()) throw Error('Різні ключі в перекладі ' + l);

const toolLinks = skip => tools.filter(t => t.slug !== skip).map(t => `<a href="/${t.slug}/">${esc(t.link)}</a>`).join('');
const offer = Object.fromEntries(LANGS.map(l => [l, { text: strings[l].offer.text, href: home(l) }]));
for (const l of LANGS) {
  const s = strings[l];
  out(home(l).slice(1) + 'index.html', fill(read('landing.html'), { ...s, lang: l, home: home(l), head: head(l, '', s) + '\n' + ld(l, s), langs: langs(l, ''), tools: l === 'en' ? toolLinks() : '',
    letters: s.letters.map(x => `<li><b aria-hidden="true">${x[0]}</b><h3>${esc(x[1])}</h3><p>${esc(x[2])}</p></li>`).join('\n'),
    uses: s.uses.map(x => `<li><h3>${esc(x[0])}</h3><p class="mut">${esc(x[1])}</p></li>`).join('\n'),
    steps: s.steps.map(x => `<li><h3>${esc(x[0])}</h3><p class="mut">${esc(x[1])}</p></li>`).join('\n'),
    plans: s.plans.map(p => `<div class="plan"><h3>${esc(p.name)}</h3><div class="p">${p.price} <small>${s.month}</small></div><ul>${p.items.map(i => `<li>${esc(i)}</li>`).join('')}</ul>${p.id === 'free' ? `<a class="btn pri" href="/app/?lang=${l}">${esc(p.go)}</a>` : `<button type="button" data-plan="${p.id}">${esc(p.go)}</button>`}</div>`).join('\n'),
    faqs: s.faqs.map(x => `<details><summary>${esc(x[0])}</summary><p>${esc(x[1])}</p></details>`).join('\n'),
    json: JSON.stringify({ lang: l, res: s.res, lead: s.lead, offer }).replace(/</g, '\\u003c') }));
  const p = privacy[l];
  out(home(l).slice(1) + 'privacy/index.html', fill(read('privacy.html'), { ...p, lang: l, home: home(l), head: head(l, 'privacy/', p), langs: langs(l, 'privacy/'),
    sections: p.s.map(x => `<section class="stack" style="gap:8px"><h2 style="font-size:22px">${esc(x[0])}</h2><p>${esc(x[1])}</p></section>`).join('\n') }));
}
// Сторінки під вузькі запити. Лише англійською: українською й російською такого попиту в підказках Google не видно.
for (const t of tools) {
  const url = `${SITE}/${t.slug}/`;
  const meta = `<link rel="canonical" href="${url}">\n<meta property="og:type" content="website"><meta property="og:site_name" content="DMCATrack"><meta property="og:title" content="${esc(t.title)}"><meta property="og:description" content="${esc(t.description)}"><meta property="og:url" content="${url}"><meta property="og:image" content="${SITE}/assets/og.png"><meta name="twitter:card" content="summary_large_image">\n${common('en')}`;
  const app = t.tool ? `\n<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@type': 'WebApplication', name: t.h1, url, description: t.description, inLanguage: 'en', applicationCategory: 'BusinessApplication', operatingSystem: 'Any', offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' } }).replace(/</g, '\\u003c')}</script>` : '';
  const form = t.tool ? `<form id="f" data-tool="${t.tool}" class="tf" novalidate><label for="u">Page address<input id="u" name="url" inputmode="url" autocapitalize="off" autocomplete="off" spellcheck="false" placeholder="blog.com/post"></label><button class="pri" id="go">${esc(t.go)}</button></form><p class="mut sm">Free, no sign-up. We open the page once and do not store the result.</p><div id="res" aria-live="polite"></div>` : '';
  out(t.slug + '/index.html', fill(read('tool.html'), { ...t, head: meta + app, tool: form, body: t.body, tools: toolLinks(t.slug) }) .replace('{script}', t.tool ? '<script type="module" src="/assets/tools.js"></script>' : t.script || ''));
}
out('app/index.html', fill(read('app.html'), { head: appHead() }));
// GitHub Pages показує цей файл на будь-яку неіснуючу адресу.
out('404.html', `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Page not found | DMCATrack</title><meta name="robots" content="noindex">
${common('en')}
</head><body><header class="top wrap"><a class="logo" href="/">DMCA<span>Track</span></a></header>
<main class="wrap stack" style="padding-block:64px"><h1>Page not found</h1><p>This address does not exist. You can still check a backlink you paid for.</p><div><a class="btn pri" href="/">Check a backlink</a></div><p class="mut"><a href="/uk/" lang="uk">Українською</a> · <a href="/ru/" lang="ru">На русском</a></p></main></body></html>
`);
out('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${['', 'privacy/'].flatMap(p => LANGS.map(l => `<url><loc>${SITE}${home(l)}${p}</loc></url>`)).concat(tools.map(t => `<url><loc>${SITE}/${t.slug}/</loc></url>`)).join('\n')}\n</urlset>\n`);
out('robots.txt', `User-agent: *\nAllow: /\n\nSitemap: ${SITE}/sitemap.xml\n`);
console.log('Готово:', LANGS.join(', '));
