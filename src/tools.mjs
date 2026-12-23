import { guides } from './guides.mjs';

// Спільні написи сторінок-інструментів і гайдів.
export const ui = {
  en: { on: 'On this page', tool: 'Free SEO tool', guide: 'Guest post guide', cta: 'Save the page and your seller’s guarantee in DMCATrack. Compare the first and latest checks whenever you like. Sign in for monthly checks and email alerts about confirmed problems.', ctaGo: 'Track a paid link for free', my: 'My links', sign: 'Sign in', ex: 'Example', crumbs: 'Breadcrumb', more: 'More resources', home: 'Paid backlink tracker', privacy: 'Privacy' },
  uk: { on: 'На цій сторінці', tool: 'Безкоштовний інструмент', guide: 'Гайд', cta: 'Збережи сторінку й гарантію продавця в DMCATrack. Порівнюй першу й останню перевірки, коли захочеш. Увійди, щоб отримувати щомісячні перевірки та листи про підтверджені проблеми.', ctaGo: 'Стежити за посиланням безкоштовно', my: 'Мої посилання', sign: 'Увійти', ex: 'Приклад', crumbs: 'Шлях', more: 'Ще корисне', home: 'Трекер куплених посилань', privacy: 'Приватність' },
  ru: { on: 'На этой странице', tool: 'Бесплатный инструмент', guide: 'Гайд', cta: 'Сохрани страницу и гарантию продавца в DMCATrack. Сравнивай первую и последнюю проверки, когда захочешь. Войди, чтобы получать ежемесячные проверки и письма о подтверждённых проблемах.', ctaGo: 'Следить за ссылкой бесплатно', my: 'Мои ссылки', sign: 'Войти', ex: 'Пример', crumbs: 'Путь', more: 'Ещё полезное', home: 'Трекер купленных ссылок', privacy: 'Приватность' },
};

// Editorial HTML stays local to this file. Each heading and its jump link share an ID.
const esc = value => String(value).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const resource = ({ sections, lang = 'en', ...page }) => {
  const w = ui[lang];
  const contents = sections.map(([id, label]) => `<li><a href="#${esc(id)}">${esc(label)}</a></li>`).join('\n');
  const chapters = sections.map(([id, , title, text]) =>
    `<section aria-labelledby="${esc(id)}"><h2 id="${esc(id)}" tabindex="-1">${esc(title)}</h2>${text}</section>`).join('\n');
  return {
    jump: ['#email-template', 'Go to the email template ↓'],
    kind: page.tool ? w.tool : w.guide,
    ...page,
    lang,
    body: `<nav class="contents" aria-label="${w.on}"><strong>${w.on}</strong><ol>${contents}</ol></nav>
    <article class="copy" aria-labelledby="resource-title">${chapters}
      <aside class="cta"><h2>${esc(page.ctaH)}</h2><p>${w.cta}</p>
      <a class="btn" href="/app/?lang=${lang}">${w.ctaGo} <span aria-hidden="true">→</span></a></aside>
    </article>`,
  };
};

export const tools = [
  {
    slug: 'noindex-checker', tool: 'noindex', link: 'Noindex checker',
    title: 'Free Noindex Checker for Meta Robots & X-Robots-Tag | DMCATrack',
    description: 'Check a URL for noindex in the robots meta tag and X-Robots-Tag header. See the canonical URL and learn what each signal means for a guest post.',
    h1: 'Noindex checker', go: 'Check for noindex',
    lead: 'Find out if a page asks search engines to leave it out of results. Check both the HTML and the HTTP response headers in one go.',
    sample: { label: 'Indexing rules', page: 'recipes.example/meal-prep', rows: [
      ['Meta robots tag', 'index, follow'], ['Canonical', 'Same URL'], ['X-Robots-Tag', 'noindex'],
    ] },
    ctaH: 'Catch a new noindex rule on a paid post',
    sections: [
      ['directives', 'Where to look', 'Where to find a noindex directive', `
        <p>A guest post can look unchanged to readers while a new rule asks search engines to exclude it. That rule can appear in two places.</p>
        <h3>In the HTML</h3>
        <p>Open the page source and search for <code>noindex</code>. A tag such as <code>&lt;meta name="robots" content="noindex"&gt;</code> applies to crawlers that support it. A tag named <code>googlebot</code> specifically addresses Google’s crawler.</p>
        <h3>In the HTTP headers</h3>
        <p>Open the Network panel in your browser’s developer tools, reload the page and select the document request. Look for <code>X-Robots-Tag</code> under response headers. You won’t see that header in the HTML.</p>
        <p>For example, the HTML may allow indexing while the header says <code>noindex</code>. For Google the more restrictive rule wins when both apply.</p>`],
      ['results', 'Read the result', 'What does the noindex result mean?', `
        <ul>
          <li><strong>Noindex found.</strong> An applicable rule asks a crawler to exclude the page. The directive <code>none</code> combines <code>noindex</code> and <code>nofollow</code>.</li>
          <li><strong>Noindex directive not found.</strong> Neither source contained that restriction in the response we received. This alone can’t tell you whether Google has indexed the URL.</li>
          <li><strong>A different canonical URL.</strong> The page suggests another address as its preferred version. Open that address and check whether it contains your link.</li>
        </ul>`],
      ['limits', 'Indexing limits', 'Can this confirm a page is in Google?', `
        <p>No. A crawler has to reach a page to read its directives. We don’t test <code>robots.txt</code> or execute JavaScript, so the rendered page may contain additional rules. If you manage the site, use URL Inspection in Google Search Console to check its indexing status.</p>
        <p>If the server blocks the check, try opening the URL yourself. A blocked request leaves the page’s indexing rules unknown.</p>`],
      ['next', 'Check your link', 'What to check on a paid guest post', `
        <p>Record the page URL, date and exact rule. Compare them with your original check and the seller’s terms. If a new restriction conflicts with what you agreed, send both results using the <a href="/guest-post-link-removed/#email-template">seller email template</a>.</p>
        <p>A page can allow indexing while qualifying its outbound links. Use the <a href="/nofollow-link-checker/">nofollow link checker</a> to inspect your link separately.</p>`],
    ],
  },
  {
    slug: 'external-link-checker', tool: 'links', link: 'External link checker',
    title: 'Free External Link Checker – URLs, Anchors & Rel | DMCATrack',
    description: 'List outbound links found in a page’s HTML, with destination URLs, anchor text and link attributes. Filter results and copy them to a spreadsheet.',
    h1: 'External link checker', go: 'Show external links',
    lead: 'See where a page links out. Check destination URLs, anchor text and link attributes, then copy the list into a spreadsheet.',
    sample: { label: 'Outbound links', page: 'travelhub.example/airport-wifi', rows: [
      ['maps.example', 'Terminal map'], ['rail.example', 'Train times'], ['myvpn.example', 'Safe Wi-Fi'],
    ] },
    ctaH: 'See which outbound links appear later',
    sections: [
      ['external', 'What gets counted', 'What counts as an external link?', `
        <p>An external link points from the page you checked to a different site. We exclude links to the same site and its subdomains. The results cover the HTML we receive, including menus, sidebars, comments and footers.</p>
        <p>One domain can appear several times. For example, a second link to maps.example would raise the link count while the number of domains stayed the same.</p>`],
      ['read', 'Read the list', 'How to read the outbound link list', `
        <ul>
          <li><strong>Destination.</strong> Look for the full URL you paid for. Two links to the same domain may point to different pages.</li>
          <li><strong>Anchor text.</strong> Compare the clickable words with the agreed wording. A link without text might wrap an image.</li>
          <li><strong>Link attributes.</strong> Filter for ordinary links or for <code>nofollow</code>, <code>sponsored</code> and <code>ugc</code>. The <a href="/nofollow-link-checker/">nofollow checker</a> explains how page-wide rules affect the result.</li>
        </ul>
        <p>Choose “Copy the list” to copy the filtered results, including rows beyond the ones currently visible. Paste into a spreadsheet to keep a dated record.</p>`],
      ['compare', 'Compare checks', 'How to spot changes after a guest post goes live', `
        <ol>
          <li>Save the original list, the checked URL and the date as soon as your post is published.</li>
          <li>Check the same page again before the seller’s guarantee ends. Compare destinations, anchors and attributes side by side.</li>
          <li>Locate new links on the live page. A footer update can change a whole site at once. A new link inside your paragraph may deserve a closer look.</li>
        </ol>
        <p>If your placement has disappeared, follow the <a href="/guest-post-link-removed/">guest post recovery guide</a> to document it before contacting the seller.</p>`],
      ['limits', 'Missing links', 'Why might an outbound link be missing?', `
        <p>Links inserted by JavaScript after load can be absent from the server’s HTML. A large response may be incomplete, and some sites block automated requests. Open the page in a browser and compare the visible link with its source before drawing conclusions.</p>
        <p>To check whether the page also asks search engines to exclude it from results, run the <a href="/noindex-checker/">noindex checker</a>.</p>`],
    ],
  },
  {
    slug: 'nofollow-link-checker', tool: 'follow', link: 'Nofollow checker',
    title: 'Free Dofollow and Nofollow Link Checker | DMCATrack',
    description: 'Check a page for dofollow, nofollow, sponsored and UGC links. Inspect each outbound link and see whether a page-wide nofollow directive applies.',
    h1: 'Dofollow and nofollow link checker', go: 'Check link types',
    lead: 'Enter the page where your backlink appears. See how each external link is marked and whether a nofollow rule covers the whole page.',
    sample: { label: 'Link types', page: 'travelhub.example/airport-wifi', rows: [
      ['maps.example', 'dofollow'], ['rail.example', 'sponsored'], ['myvpn.example', 'nofollow'],
    ] },
    ctaH: 'See when your link attributes change',
    sections: [
      ['attributes', 'Link attributes', 'What do dofollow, nofollow, sponsored and UGC mean?', `
        <ul>
          <li><strong>Dofollow</strong> is shorthand for a regular link with none of the three qualifications below. You don’t need a <code>rel="dofollow"</code> attribute.</li>
          <li><strong><code>rel="nofollow"</code></strong> signals that the publisher doesn’t want to endorse the destination.</li>
          <li><strong><code>rel="sponsored"</code></strong> identifies a paid placement or advertisement.</li>
          <li><strong><code>rel="ugc"</code></strong> identifies user-generated content, such as a forum reply or comment.</li>
        </ul>
        <p>More than one value can apply to a link. For example, <code>rel="sponsored nofollow"</code> carries both qualifications. Google treats these attributes as hints and recommends qualifying paid links with <code>sponsored</code> or <code>nofollow</code>. The labels alone can’t predict a ranking change.</p>`],
      ['whole-page', 'Page-wide rules', 'Why a link can be nofollow without a rel attribute', `
        <p>A publisher can place <code>&lt;meta name="robots" content="nofollow"&gt;</code> in the page or send <code>X-Robots-Tag: nofollow</code> as an HTTP response header. The rule applies across the page. The checker flags it separately so you can distinguish it from an attribute on one link.</p>
        <p>A <code>noindex</code> rule concerns whether the page itself can appear in search results. Use the <a href="/noindex-checker/">noindex checker</a> to inspect that separately.</p>`],
      ['inspect', 'Manual check', 'How to inspect one backlink by hand', `
        <ol>
          <li>Right-click the link and choose “Inspect”. Find the surrounding <code>&lt;a&gt;</code> element.</li>
          <li>Check the <code>href</code> destination, the anchor text and any <code>rel</code> values.</li>
          <li>Look for page-wide directives in the HTML source and the document’s response headers. Compare what you see with the result above.</li>
        </ol>
        <p>The checker reads the server response. A script may change a link after the page loads, and a site may block the request. A missing result alone doesn’t establish a removal.</p>`],
      ['changed', 'If a link changed', 'What if a paid link changed?', `
        <p>Compare the current attributes with the first check and your written agreement. Record both dates and the destination URL. If what you see conflicts with the agreed terms, adapt the <a href="/guest-post-link-removed/#email-template">email to the seller</a>.</p>
        <p>To review the other destinations on the same article, copy the list from the <a href="/external-link-checker/">external link checker</a>.</p>`],
    ],
  },
  {
    slug: 'guest-post-link-removed', link: 'Guest post link removed?',
    title: 'Guest Post Link Removed? Seller Email Template | DMCATrack',
    description: 'Verify a missing or changed guest post link, collect before-and-after evidence and use an editable email template to request a fix, replacement or refund.',
    h1: 'Guest post link removed? Here’s what to do',
    lead: 'Check what changed, collect the evidence and contact the seller while the guarantee is still active. Use the editable email below to ask for a fix.',
    sample: { label: 'Guest post check', page: 'workshop.example/basic-tools', rows: [
      ['Original anchor', 'Hand tools'], ['Latest check', 'Link missing'], ['Guarantee', '7 days left'],
    ] },
    ctaH: 'Keep a record from the first day',
    sections: [
      ['confirm', 'Verify the page', 'First, confirm the link is missing', `
        <p>Start with the page URL the seller sent after publication. Open it in a private window and check the final address. A redirect may take you to a different article or the site’s homepage.</p>
        <ul>
          <li>Search the page source for your destination domain. If the publisher changed the wording, searching for the old anchor can miss the link.</li>
          <li>Inspect any matching link’s <code>href</code>. The original words might now send readers elsewhere.</li>
          <li>If you see an error, retry later and record both attempts. A temporary outage or a blocked checker leaves the link’s status uncertain.</li>
        </ul>`],
      ['diagnose', 'Identify the change', 'Identify exactly what changed', `
        <ul>
          <li><strong>The article loads but your URL is absent.</strong> Check the rendered page as well as the HTML. Some sites insert links with JavaScript.</li>
          <li><strong>The link still works but its attributes changed.</strong> Use the <a href="/nofollow-link-checker/">nofollow link checker</a> and compare the result with the original terms.</li>
          <li><strong>The article now carries a noindex directive.</strong> Check the HTML and HTTP header with the <a href="/noindex-checker/">noindex checker</a>.</li>
          <li><strong>Other links appeared.</strong> Copy the current destinations with the <a href="/external-link-checker/">external link checker</a> and verify whether they’re in the article or a shared menu.</li>
        </ul>`],
      ['proof', 'Collect evidence', 'Put the original and current checks side by side', `
        <p>Collect the receipt, the seller’s message confirming the terms, the purchase date and the guarantee end date. If the agreement measures coverage from publication, confirm when the article went live.</p>
        <p>Pair your original screenshot, saved HTML or dated check with a current one. Include the page URL, exact destination and anchor. For a change to a link attribute, include the relevant HTML because a screenshot of the article may look identical.</p>
        <p>If you have no original copy, ask the seller to confirm the placement. Describe what you can verify today and avoid claiming a removal date you can’t establish.</p>`],
      ['email-template', 'Email template', 'Email template for a missing or changed link', `
        <p>Fill in the brackets, choose the one change you verified and delete any terms that don’t apply. Set a reply date inside the guarantee period. Copy the finished message into your email app and attach your evidence.</p>
        <div class="email">
          <label for="tpl">Email to the seller</label>
          <textarea id="tpl" rows="16">Subject: Please check our link on [page URL]

Hi [name],

On [purchase date] I paid [amount] for a link on [page URL]. The agreed anchor was “[anchor text]” and the destination was [your URL].

When I checked on [date], I found [describe the change]. I’ve attached [the original record and the latest check].

Our agreed guarantee runs until [end date]. Could you please restore the agreed placement or offer an equivalent replacement by [reply date]? If neither is possible, could you refund the payment?

Thank you,
[your name]</textarea>
          <div class="row"><button type="button" class="pri" id="cp">Copy the email</button><span class="mut sm" id="cpd" role="status"></span></div>
        </div>`],
      ['follow-up', 'Follow up', 'If the seller doesn’t answer', `
        <p>Send a short reminder in the same thread. If you used a marketplace, check its claim process promptly. Its deadline may come before the seller’s guarantee expires. Keep a copy of your correspondence and any promised replacement date.</p>
        <p>Once a seller confirms a fix, revisit the page, verify the destination and save the new result. Update your record with the resolution.</p>`],
      ['prevent', 'Next purchase', 'Before your next purchase', `
        <p>Agree on the destination, anchor, link attributes, indexing requirements and guarantee in writing. Record the page as soon as it goes live. In the <a href="/">paid backlink tracker</a>, add the purchase date and guarantee length, then download a calendar reminder so you can check again before coverage expires.</p>`],
    ],
    script: `<script type="module">import{track}from'/assets/core.js';const t=document.getElementById('tpl'),d=document.getElementById('cpd');t.oninput=()=>{d.textContent=''};document.getElementById('cp').onclick=async()=>{try{await navigator.clipboard.writeText(t.value);d.textContent='Copied. Paste it into your email app.';track('template_copied')}catch{t.focus();t.select();d.textContent='Text selected. Use your device’s Copy command.'}}</script>`,
  },
  ...guides,
].map(resource);
