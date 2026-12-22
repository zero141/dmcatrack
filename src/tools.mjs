// Англійські сторінки під вузькі запити. Обіцяємо лише те, що інструмент справді перевіряє.
const cta = { ctaH: 'Paid for a link on this page?', ctaP: 'Save it in DMCATrack. We remember how the page looks today, check it again every month and show what changed while the seller’s guarantee still lasts.' };
export const tools = [
{ slug: 'noindex-checker', tool: 'noindex', link: 'Noindex checker', ...cta,
  title: 'Noindex Checker: meta robots and X-Robots-Tag | DMCATrack',
  description: 'Free noindex checker. Paste a page address and see whether a meta robots tag or a hidden X-Robots-Tag header keeps the page out of Google.',
  h1: 'Noindex checker', go: 'Check noindex',
  lead: 'See whether a page asks Google not to index it. We read both places where the rule can hide: the meta tag in the page and the X-Robots-Tag header sent by the server.',
  body: `<h2>Two places where noindex can hide</h2>
<h3>The meta robots tag</h3><p>It sits in the page code and looks like this: <code>&lt;meta name="robots" content="noindex"&gt;</code>. You can find it yourself with “View page source”. A tag named <code>googlebot</code> works the same way, but only for Google.</p>
<h3>The X-Robots-Tag header</h3><p>The server can send the same rule outside the page: <code>X-Robots-Tag: noindex</code>. It is not in the page source, so people miss it. This tool shows the header exactly as the server sent it.</p>
<h2>What the result means</h2>
<ul class="t"><li><strong>Noindex found.</strong> The page asks Google to stay out of search. The value <code>none</code> means the same as <code>noindex, nofollow</code>.</li><li><strong>No noindex found.</strong> The page does not block indexing with these two rules. That is not proof that it is in Google: Google decides that itself.</li><li><strong>Canonical points elsewhere.</strong> The page tells Google that another address is the main version, so Google may show that one instead.</li></ul>
<h2>What this tool does not check</h2><p>We do not read robots.txt, and we do not see tags that a script adds after the page loads. For your own site, the URL Inspection tool in Google Search Console gives the final answer.</p>
<h2>Why it matters for a paid link</h2><p>A guest post can look perfectly normal and still be closed from Google. If you paid for a link, check the page on the day it goes live and again before the guarantee ends.</p>` },
{ slug: 'external-link-checker', tool: 'links', link: 'External link checker', ...cta, ctaH: 'Want to know who gets added later?',
  title: 'External Link Checker: list all outbound links | DMCATrack',
  description: 'Free external link checker. Paste a page address to list every outbound link with its domain, anchor text and dofollow or nofollow status. Copy the list.',
  h1: 'External link checker', go: 'Show external links',
  lead: 'Paste a page address and get every outbound link on it: where it goes, its anchor text, and whether it is dofollow or nofollow.',
  body: `<h2>What counts as an external link</h2><p>Any link from the page to another domain. Links to the same site and its subdomains are left out. We look at the whole page, including the menu, sidebar, comments and footer.</p>
<h2>What to look for before you buy a link</h2>
<ul class="t"><li><strong>How many sites are already linked.</strong> An article with dozens of unrelated outbound links is probably selling them to everyone.</li><li><strong>Who the neighbours are.</strong> Casino, loan and crypto links in an article about cooking are a bad sign.</li><li><strong>Whether links are marked.</strong> If every external link is nofollow, yours will most likely be too.</li></ul>
<h2>What to look for after you buy</h2><p>Sellers can add more links to the same article later. Keep a copy of the list from the first day: use “Copy the list”, or save the page in DMCATrack and we will compare it for you.</p>
<h2>Limits</h2><p>We read the page as the server sends it. Links that appear only after a script runs, such as many ads, are not in the list. Some sites block bots, and then we say so instead of guessing.</p>` },
{ slug: 'nofollow-link-checker', tool: 'follow', link: 'Nofollow checker', ...cta,
  title: 'Dofollow and Nofollow Link Checker | DMCATrack',
  description: 'Free dofollow and nofollow link checker. Paste a page address and see which outbound links are dofollow, nofollow, sponsored or ugc. No extension needed.',
  h1: 'Dofollow and nofollow link checker', go: 'Check links',
  lead: 'Paste a page address and see which outbound links are dofollow and which are nofollow, sponsored or ugc. No browser extension needed.',
  body: `<h2>Dofollow, nofollow, sponsored, ugc</h2>
<ul class="t"><li><strong>Dofollow</strong> is a normal link without a special mark. There is no “dofollow” tag in the code.</li><li><strong><code>rel="nofollow"</code></strong> tells Google that the site does not vouch for the link.</li><li><strong><code>rel="sponsored"</code></strong> marks a paid link or an ad.</li><li><strong><code>rel="ugc"</code></strong> marks links left by users, for example in comments.</li></ul>
<p>Google treats all three marks as hints, and asks sites to mark paid links as sponsored or nofollow. What your link should look like is between you and the seller, so agree on it in writing before you pay.</p>
<h2>A whole page can be nofollow</h2><p>One line, <code>&lt;meta name="robots" content="nofollow"&gt;</code>, or the same rule in the X-Robots-Tag header applies to every link on the page. The links themselves look normal. We check for this rule and show it separately.</p>
<h2>How to check one link by hand</h2><ol class="t"><li>Right-click the link and choose “Inspect”.</li><li>Find the <code>&lt;a&gt;</code> tag and look for <code>rel="…"</code>.</li><li>If there is no nofollow, sponsored or ugc in it, search the page source for a robots tag with nofollow.</li></ol>` },
{ slug: 'guest-post-link-removed', link: 'Guest post link removed?', ...cta, ctaH: 'Keep the proof from day one',
  title: 'Guest Post Link Removed? What to Do and an Email Template',
  description: 'The seller removed your guest post link or made it nofollow. How to make sure, what proof to collect, and an email template asking for a fix or refund.',
  h1: 'Guest post link removed: what to do',
  lead: 'You paid for a link and it is gone, or it is nofollow now. Here is what to check first, what to collect, and what to write to the seller.',
  body: `<h2>1. Make sure it is really gone</h2>
<ul class="t"><li>Open the page in a private window. A cached copy can show an old version.</li><li>Search the page source for your domain, not for the anchor text. The words may have changed.</li><li>If the site shows an error, wait an hour and look again. A server fault is not a removed link.</li><li>Check whether the address now redirects to another page.</li></ul>
<h2>2. Find out what exactly changed</h2>
<ul class="t"><li><strong>The link or the page is gone.</strong> The simplest case to prove.</li><li><strong>The link became nofollow.</strong> Use the <a href="/nofollow-link-checker/">nofollow checker</a>.</li><li><strong>The page is closed from Google.</strong> Use the <a href="/noindex-checker/">noindex checker</a>: the rule can hide in a server header.</li><li><strong>New links appeared next to yours.</strong> Use the <a href="/external-link-checker/">external link checker</a>.</li></ul>
<h2>3. Collect the proof before you write</h2>
<ul class="t"><li>The page address, the anchor and the address your link pointed to.</li><li>The date and amount of the payment, and the message where the terms were agreed.</li><li>What the page looked like after publication: a screenshot, your own saved copy, or a copy in the Wayback Machine at web.archive.org.</li><li>A screenshot of the page today, with the date.</li></ul>
<h2>4. Write to the seller</h2><p>Keep it short and polite. Often a site owner updated the article and did not notice your link. State the facts, say what you want and set a date.</p>
<textarea id="tpl" rows="15" aria-label="Email template">Subject: The link you placed for us on [page address]

Hi [name],

On [date] I paid [amount] for a link on [page address] with the anchor "[anchor]" to [your page].

On [date] I checked the page and [the link is no longer there / the link is now nofollow / the page is closed from Google].

Our agreement covers [guarantee period], until [date]. Could you please restore the link as it was, or offer an equal replacement, by [date]? If neither is possible, please refund the payment.

I can send screenshots from both dates.

Thank you,
[your name]</textarea><div class="row" style="margin-top:12px"><button class="pri" id="cp">Copy the email</button><span class="mut sm" id="cpd" role="status"></span></div>
<h2>5. If the seller does not answer</h2>
<ul class="t"><li>Send one reminder in the same thread after a few days.</li><li>If you bought through a marketplace, open a claim there. Check its rules: the time limit may be shorter than the seller’s promise.</li><li>If you paid by card or through a payment service, read its dispute rules and time limits. We cannot tell you whether your case will be accepted.</li><li>Note the seller’s name, so you do not buy from them again by accident.</li></ul>
<h2>How to avoid this next time</h2><ul class="t"><li>Agree in writing on dofollow, indexing, the anchor and the guarantee period.</li><li>Save the page on the day it goes live.</li><li>Check again before the guarantee ends, not after.</li></ul>`,
  script: `<script type="module">import{track}from'/assets/core.js';const t=document.getElementById('tpl'),d=document.getElementById('cpd');document.getElementById('cp').onclick=async()=>{try{await navigator.clipboard.writeText(t.value);d.textContent='Copied';track('template_copied')}catch{t.focus();t.select();d.textContent='Select the text and copy it yourself.'}}</script>` },
];
