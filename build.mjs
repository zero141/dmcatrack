// node build.mjs: збирає сторінки з src/ у корінь. Без залежностей. Результат комітимо, GitHub Pages віддає його як є.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { strings, privacy } from './src/strings.mjs';
import { tools, ui } from './src/tools.mjs';

const SITE = 'https://dmcatrack.com', NAMES = { en: 'English', uk: 'Українська', ru: 'Русский' }, LANGS = Object.keys(NAMES);
const home = l => l === 'en' ? '/' : `/${l}/`;
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
// Аналітика чекає завантаження сторінки, щоб не гальмувати перший показ.
// Не рахуємо локальні запуски, автотести й власника: він один раз відкриває /?me=1 (назад /?me=0).
const GA = `<script>(()=>{const k='dmcatrack-me',m=new URLSearchParams(location.search).get('me');try{if(m==='1')localStorage.setItem(k,'1');if(m==='0')localStorage.removeItem(k);if(localStorage.getItem(k))window['ga-disable-G-0PYMB2RCR5']=true}catch{}if(navigator.webdriver||location.hostname!=='dmcatrack.com')window['ga-disable-G-0PYMB2RCR5']=true})();window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}gtag('js',new Date());gtag('config','G-0PYMB2RCR5');addEventListener('load',()=>setTimeout(()=>{if(window['ga-disable-G-0PYMB2RCR5'])return;const s=document.createElement('script');s.src='https://www.googletagmanager.com/gtag/js?id=G-0PYMB2RCR5';s.async=true;document.head.append(s)},1500))</script>`;
// Світла тема для всіх. Темну вмикає сама людина кнопкою внизу сторінки, вибір живе в її браузері.
const THEME = `<script>(()=>{const r=document.documentElement,k='dmcatrack-theme',W={en:['Dark theme','Light theme'],uk:['Темна тема','Світла тема'],ru:['Тёмная тема','Светлая тема']};try{if(localStorage.getItem(k)==='dark')r.dataset.theme='dark'}catch{}addEventListener('DOMContentLoaded',()=>{const b=document.createElement('button'),t=()=>{b.textContent=(W[r.lang]||W.en)[+(r.dataset.theme==='dark')]};b.type='button';b.id='theme';b.className='plain';b.onclick=()=>{const d=r.dataset.theme!=='dark';d?r.dataset.theme='dark':delete r.dataset.theme;try{d?localStorage.setItem(k,'dark'):localStorage.removeItem(k)}catch{}t()};new MutationObserver(t).observe(r,{attributeFilter:['lang']});t();document.body.append(b)})})()</script>`;
// Keep native selectors. Compact the visible labels without losing the spoken names.
const languageLabels = `<script>addEventListener('DOMContentLoaded',()=>{
 const el=document.getElementById('lang');if(!el)return;
 const small=matchMedia('(max-width: 760px)'), opts=Array.from(el.options,o=>[o,o.textContent]);
 const fit=()=>opts.forEach(([o,name])=>{o.setAttribute('aria-label',name);o.textContent=small.matches?name.slice(0,2):name});
 fit();small.addEventListener('change',fit)
})</script>`;
const css = readFileSync(new URL('./assets/site.css', import.meta.url), 'utf8').trim();
const common = l => `<link rel="icon" href="/assets/icon.svg" type="image/svg+xml">\n${(l === 'en' ? ['latin'] : ['latin', 'cyrillic']).map(x => `<link rel="preload" href="/assets/manrope-${x}.woff2" as="font" type="font/woff2" crossorigin>`).join('\n')}\n<style>\n${css}\n</style>\n${THEME}\n${languageLabels}\n${GA}`;
// У кабінеті в аналітику йде лише загальна назва, без адрес ссилок.
const appHead = () => common('en').replace("gtag('config','G-0PYMB2RCR5')", "gtag('config','G-0PYMB2RCR5',{page_title:'App',page_location:location.origin+'/app/'})");
const head = (l, path, t) => `<link rel="canonical" href="${SITE}${home(l)}${path}">
${LANGS.map(x => `<link rel="alternate" hreflang="${x}" href="${SITE}${home(x)}${path}">`).join('\n')}
<link rel="alternate" hreflang="x-default" href="${SITE}/${path}">
<meta property="og:type" content="website"><meta property="og:site_name" content="DMCATrack"><meta property="og:title" content="${esc(t.title)}"><meta property="og:description" content="${esc(t.description)}"><meta property="og:url" content="${SITE}${home(l)}${path}"><meta property="og:image" content="${SITE}/assets/og.png"><meta name="twitter:card" content="summary_large_image">
${common(l)}`;
const json = data => JSON.stringify(data).replace(/</g, '\\u003c');
const siteId = SITE + '/#site';
const schema = graph => `<script type="application/ld+json">${json({ '@context':'https://schema.org', '@graph':graph })}</script>`;
const website = { '@type':'WebSite', '@id':siteId, name:'DMCATrack', url:SITE + '/', inLanguage:LANGS };
const page = (t, url, lang, extra = {}) => ({
  '@type':'WebPage', '@id':url+'#page', url, name:t.title, description:t.description, inLanguage:lang,
  isPartOf:{ '@id':siteId }, ...extra,
});
const product = (name, t, url, lang) => ({
  '@type':'WebApplication', '@id':url+'#app', name, url, description:t.description, inLanguage:lang,
  applicationCategory:'BusinessApplication', operatingSystem:'Any', isPartOf:{ '@id':siteId },
  offers:{ '@type':'Offer', price:'0', priceCurrency:'USD' },
});
function ld(lang, t) {
  const url = SITE + home(lang);
  return schema([website, page(t, url, lang, { mainEntity:{ '@id':url+'#app' } }), product('DMCATrack', t, url, lang)]);
}
function toolSchema(t, url) {
  const item = t.tool ? product(t.h1, t, url, 'en') : {
    '@type':'Article', '@id':url+'#article', headline:t.h1, description:t.description, url,
    inLanguage:t.lang, mainEntityOfPage:{ '@id':url+'#page' },
  };
  const crumbs = { '@type':'BreadcrumbList', '@id':url+'#breadcrumbs', itemListElement:[
    { '@type':'ListItem', position:1, name:'DMCATrack', item:SITE+home(t.lang) },
    { '@type':'ListItem', position:2, name:t.h1, item:url },
  ] };
  return schema([website, page(t, url, t.lang, { breadcrumb:{ '@id':crumbs['@id'] }, mainEntity:{ '@id':item['@id'] } }), crumbs, item]);
}
const LANG_WORD = { en: 'Language', uk: 'Мова', ru: 'Язык' };
const langs = (l, path) => `<select id="lang" class="lang" aria-label="${LANG_WORD[l]}">${LANGS.map(x => `<option value="${x}" lang="${x}" data-href="${home(x)}${path}"${x === l ? ' selected' : ''}>${x === 'uk' ? 'UA' : x.toUpperCase()} · ${NAMES[x]}</option>`).join('')}</select>`;
const fill = (tpl, v) => tpl.replace(/\{\{([\w.]+)\}\}/g, (_, k) => {
  const r = k.split('.').reduce((o, p) => o?.[p], v);
  if (typeof r !== 'string') throw Error('Нема тексту: ' + k);
  return ['head', 'langs', 'letters', 'steps', 'plans', 'faqs', 'json', 'sections', 'tools', 'tool', 'body', 'languages', 'styles', 'resources', 'symbols'].includes(k) ? r : esc(r);
});
const out = (file, text) => { mkdirSync(new URL('./' + file.replace(/[^/]*$/, ''), import.meta.url), { recursive: true }); writeFileSync(new URL('./' + file, import.meta.url), text) };
const read = f => readFileSync(new URL('./src/' + f, import.meta.url), 'utf8');

const shape = (o, p = '') => Object.entries(o).flatMap(([k, v]) => v && typeof v === 'object' ? shape(v, p + k + '.') : [p + k]);
for (const l of LANGS) for (const set of [strings, privacy]) if (shape(set[l]).join() !== shape(set.en).join()) throw Error('Різні ключі в перекладі ' + l);

const localeLinks = (l, path = '') => LANGS.map(k =>
  `<a href="${home(k)}${path}" hreflang="${k}" lang="${k}"${l === k ? ' aria-current="page"' : ''}>${esc(NAMES[k])}</a>`).join('');
// Сторінки своєю мовою. Переклад має ту саму адресу після /uk/ чи /ru/.
const toolLinks = (skip, l = 'en') => tools.filter(t => t.lang === l && t.slug !== skip).map(t => `<a href="${home(l)}${t.slug}/">${esc(t.link)}</a>`).join('');
const versions = slug => LANGS.filter(l => tools.some(t => t.slug === slug && t.lang === l));
const local = (slug, l) => versions(slug).includes(l) ? l : 'en';
const offer = Object.fromEntries(LANGS.map(l => [l, { text: strings[l].offer.text, href: home(l) }]));
const styles = readFileSync(new URL('./assets/landing.css', import.meta.url), 'utf8').trim();
const icon = k => `<svg class="ic" aria-hidden="true" focusable="false"><use href="#i-${k}"/></svg>`;
const href = (slug, l = 'en') => `${home(local(slug, l))}${slug}/`;
const resources = ['nofollow-link-checker','noindex-checker','external-link-checker','guest-post-link-removed','guest-post-checklist','link-insertion-checklist'];
const resourceIcon = ['link','eye','tree','mail','save','edit'];
function renderPlan(p, s, l) {
  const live = p.id === 'free';
  const action = live
    ? `<a class="btn pri" href="/app/?lang=${l}">${esc(p.go)}${icon('arrow')}</a>`
    : `<button type="button" data-plan="${esc(p.id)}">${icon('mail')}${esc(p.go)}</button>`;
  return `<article class="plan${live?' live':''}">
    <div class="row"><h3>${esc(p.name)}</h3><span class="availability">${esc(live ? s.price.live : s.price.soon)}</span></div>
    <div class="p">${esc(p.price)} <small>${esc(s.month)}</small></div>
    <ul>${p.items.map(i => `<li>${icon(live ? 'check' : 'dash')}${esc(i)}</li>`).join('')}</ul>${action}</article>`;
}
for (const l of LANGS) {
  const s = strings[l];
  const faqTools = {0:'nofollow-link-checker', 2:'noindex-checker', 4:'guest-post-link-removed'};
  const learn = slug => slug && local(slug, l) === l ? ` <a href="${href(slug, l)}">${esc(tools.find(t => t.slug === slug && t.lang === l).link)}</a>` : '';
  out(home(l).slice(1) + 'index.html', fill(read('landing.html'), {
    ...s, lang:l, home:home(l), head:head(l, '', s) + '\n' + ld(l, s), langs:langs(l, ''),
    styles, symbols:read('icons.svg'), languages:localeLinks(l), tools:toolLinks('', l),
    letters:s.letters.map(([letter, name, text], i) => `<li>
      <div class="letter-head"><b aria-hidden="true">${esc(letter)}</b>${icon(['broken','edit','tree','eye'][i])}</div>
      <h3>${esc(name)}</h3>${i===3 ? `<span class="coming">${esc(s.price.soon)}</span>` : ''}
      <p>${esc(text)}${i===2 ? learn('external-link-checker') : ''}</p></li>`).join('\n'),
    steps:s.steps.map(([title, text], i) => `<li>${icon(['save','compare','mail'][i])}<div><h3>${esc(title)}</h3><p class="mut">${esc(text)}</p></div></li>`).join('\n'),
    resources:s.uses.map(([title, text], i) => `<li><a href="${href(resources[i], l)}" hreflang="${local(resources[i], l)}">
      ${icon(resourceIcon[i])}<h3>${esc(title)}</h3>${icon('diagonal')}<p class="mut">${esc(text)}</p></a></li>`).join('\n'),
    plans:s.plans.map(p => renderPlan(p, s, l)).join('\n'),
    faqs:s.faqs.map(([q, a], i) => `<details><summary>${esc(q)}${icon('plus')}</summary><p>${esc(a)}${learn(faqTools[i])}</p></details>`).join('\n'),
    json:json({ lang:l, res:s.res, lead:s.lead, planNames:Object.fromEntries(s.plans.map(p => [p.id, p.name])), offer })
  }));
  const p = privacy[l], url = SITE+home(l)+'privacy/';
  out(home(l).slice(1) + 'privacy/index.html', fill(read('privacy.html'), {
    ...p, lang:l, home:home(l), head:head(l, 'privacy/', p)+'\n'+schema([website,page(p,url,l)]),
    langs:langs(l, 'privacy/'), languages:localeLinks(l,'privacy/'),
    sections:p.s.map(([title, text]) => `<section><h2>${esc(title)}</h2><p>${esc(text)}</p></section>`).join('\n')
  }));
}
for (const t of tools) {
  const l = t.lang, path = `${home(l)}${t.slug}/`, url = SITE + path, all = versions(t.slug);
  const alternates = all.length > 1 ? all.concat('x-default').map(x => `<link rel="alternate" hreflang="${x}" href="${SITE}${x === 'x-default' ? '/' : home(x)}${t.slug}/">`).join('\n') + '\n' : '';
  const meta = `<link rel="canonical" href="${url}">\n${alternates}<meta property="og:type" content="${t.tool ? 'website' : 'article'}"><meta property="og:site_name" content="DMCATrack"><meta property="og:title" content="${esc(t.title)}"><meta property="og:description" content="${esc(t.description)}"><meta property="og:url" content="${url}"><meta property="og:image" content="${SITE}/assets/og.png"><meta name="twitter:card" content="summary_large_image">\n${common(l)}`;
  const app = '\n' + toolSchema(t, url);
  const form = t.tool ? `<form id="f" data-tool="${esc(t.tool)}" class="tf" novalidate><label for="u">Page address<input id="u" name="url" required inputmode="url" autocapitalize="off" autocomplete="off" spellcheck="false" placeholder="blog.example/post"></label><button class="pri" id="go">${esc(t.go)}</button></form><p class="mut sm">Free, no sign-up. We don’t save this check.</p>` : `<a href="${esc(t.jump[0])}" class="btn pri jump">${esc(t.jump[1])}</a>`;
  const others = all.filter(x => x !== l).map(x => `<a href="${home(x)}${t.slug}/" hreflang="${x}" lang="${x}">${esc(NAMES[x])}</a>`).join('');
  out(path.slice(1) + 'index.html', fill(read('tool.html'), { ...t, ui: ui[l], home: home(l), languages: others, caption: t.sample.real ? t.sample.label : `${ui[l].ex} · ${t.sample.label}`, head: meta + app, tool: form, body: t.body, tools: toolLinks(t.slug, l) }) .replace('{script}', t.tool ? '<script type="module" src="/assets/tools.js"></script>' : t.script || ''));
}
out('app/index.html', fill(read('app.html'), { head: appHead() }));
// GitHub Pages показує цей файл на будь-яку неіснуючу адресу.
out('404.html', `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Page not found | DMCATrack</title><meta name="robots" content="noindex">
${common('en')}
</head><body><header class="top wrap"><a class="logo" href="/">DMCA<span>Track</span></a></header>
<main class="wrap stack" style="padding-block:64px"><h1>Page not found</h1><p>This address does not exist. You can still check a backlink you paid for.</p><div><a class="btn pri" href="/">Check a backlink</a></div><p class="mut"><a href="/uk/" lang="uk">Українською</a> · <a href="/ru/" lang="ru">На русском</a></p></main></body></html>
`);
out('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${['', 'privacy/'].flatMap(p => LANGS.map(l => `<url><loc>${SITE}${home(l)}${p}</loc></url>`)).concat(tools.map(t => `<url><loc>${SITE}${home(t.lang)}${t.slug}/</loc></url>`)).join('\n')}\n</urlset>\n`);
out('robots.txt', `User-agent: *\nAllow: /\n\nSitemap: ${SITE}/sitemap.xml\n`);
console.log('Готово:', LANGS.join(', '));
