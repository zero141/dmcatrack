// Гайди без інструмента: англійські та переклади. Збирає їх tools.mjs.
const copy = (ok, fail) => `<script type="module">import{track}from'/assets/core.js';const t=document.getElementById('tpl'),d=document.getElementById('cpd');t.oninput=()=>{d.textContent=''};document.getElementById('cp').onclick=async()=>{try{await navigator.clipboard.writeText(t.value);d.textContent='${ok}';track('template_copied')}catch{t.focus();t.select();d.textContent='${fail}'}}</script>`;
const box = (label, rows, text, go) => `<div class="email"><label for="tpl">${label}</label><textarea id="tpl" rows="${rows}">${text}</textarea>
  <div class="row"><button type="button" class="pri" id="cp">${go}</button><span class="mut sm" id="cpd" role="status"></span></div></div>`;

export const guides = [
  {
    slug: 'guest-post-checklist', link: 'Guest post checklist',
    title: 'Guest Post Checklist: What to Record and Recheck | DMCATrack',
    description: 'A checklist for guest posts you paid for: agree the terms, record the page on day one, recheck before the guarantee ends. Includes a sheet to copy.',
    h1: 'Guest post checklist for link buyers',
    lead: 'What to agree before you pay, what to record when the post goes live and when to look again. Copy the sheet and use it for every placement.',
    jump: ['#sheet', 'Go to the tracking sheet ↓'],
    sample: { label: 'Day-one record', page: 'travelhub.example/airport-wifi', rows: [['Link type', 'dofollow'], ['Outbound links', '3'], ['Guarantee ends', '10 Apr 2027']] },
    ctaH: 'Let the checklist run itself',
    script: copy('Copied. Paste it into a spreadsheet.', 'Text selected. Use your device’s Copy command.'),
    sections: [
      ['before', 'Before you pay', 'Agree these points before you pay', `
        <p>A dispute is short when the terms are written down. Get the seller to confirm each line in an email or in the marketplace order.</p>
        <ul>
          <li><strong>Destination and anchor.</strong> The exact URL, including the trailing slash and any parameters, and the exact words of the link.</li>
          <li><strong>Link attributes.</strong> Whether the link will carry <code>sponsored</code>, <code>nofollow</code> or no attribute. Google asks sites to mark paid links with <code>sponsored</code> or <code>nofollow</code>, so know which one you are buying.</li>
          <li><strong>Indexing.</strong> That the article will not have a noindex rule.</li>
          <li><strong>Other links.</strong> How many other outbound links the article may contain, now and later.</li>
          <li><strong>Guarantee.</strong> How long the link stays, which day the period starts and what you get if it changes: a fix, a replacement or a refund.</li>
        </ul>`],
      ['day-one', 'Publication day', 'What to check on the day the post goes live', `
        <ol>
          <li>Open the article in a private window. Confirm the final address is the one you were sent.</li>
          <li>Click your link. Check that it opens the right page, not a redirect or an old address.</li>
          <li>Look at the link attributes with the <a href="/nofollow-link-checker/">nofollow link checker</a>.</li>
          <li>Look for a noindex rule in the page and in the server headers with the <a href="/noindex-checker/">noindex checker</a>.</li>
          <li>Copy the full list of outbound links with the <a href="/external-link-checker/">external link checker</a>. Without this list you can’t show later which links were added.</li>
          <li>Find the article from the site itself: the homepage, its category or the blog list. An article nobody links to is harder for readers and crawlers to find.</li>
        </ol>`],
      ['sheet', 'Tracking sheet', 'Guest post tracking sheet to copy', `
        <p>The columns are separated by tabs, so the text lands in separate cells when you paste it into Google Sheets or Excel. The second row is a made-up example.</p>
        ${box('Tracking sheet', 5, 'Article URL\tTarget URL\tAnchor\tAttributes\tNoindex\tOutbound links\tSeller\tPrice\tPaid on\tGuarantee days\tGuarantee ends\tLast check\tResult\nhttps://travelhub.example/airport-wifi\thttps://myvpn.example/\tsafe Wi-Fi\tnone\tno\t3\tLinkBay\t180\t2027-01-10\t90\t2027-04-10\t2027-01-11\tOK', 'Copy the sheet')}`],
      ['dates', 'Recheck dates', 'When to recheck a guest post', `
        <p>Count from the end of the guarantee, not from today. Say you paid on 10 January 2027 and the seller promises 90 days. The guarantee ends on 10 April 2027.</p>
        <ul>
          <li><strong>11 January:</strong> save the first record.</li>
          <li><strong>Once a month:</strong> compare the page with that record.</li>
          <li><strong>27 March, two weeks before the end:</strong> do a careful check. You still have time to write, wait for an answer and send a reminder.</li>
          <li><strong>3 April:</strong> the last sensible day to check again if the seller promised a fix.</li>
        </ul>
        <p>If something looks wrong, check a second time an hour or more later. Sites go down for maintenance, and a page that failed once is not proof that your link is gone.</p>`],
      ['problem', 'If it changed', 'What to do when a check fails', `
        <p>Save the current page next to the day-one record and write to the seller while the guarantee is active. The guide <a href="/guest-post-link-removed/">Guest post link removed?</a> explains how to confirm the change and has an email you can adapt.</p>
        <p>If you bought a link inside an article that was already online, use the <a href="/link-insertion-checklist/">link insertion checklist</a>: the risks are different.</p>`],
    ],
  },
  {
    slug: 'link-insertion-checklist', link: 'Link insertion checklist',
    title: 'Link Insertion (Niche Edit) Checklist for Buyers | DMCATrack',
    description: 'Check an existing article before you buy a link insertion, confirm the edit went live and spot new paid links added next to yours later.',
    h1: 'Link insertion checklist',
    lead: 'A link insertion, or niche edit, goes into an article that already exists. Check the article before you pay, then make sure the edit stays the way you bought it.',
    jump: ['#before', 'Start with the article ↓'],
    sample: { label: 'Outbound domains', page: 'homeblog.example/kitchen-scales', rows: [['Before your link', '4 domains'], ['After your link', '5 domains'], ['Two months later', '9 domains']] },
    ctaH: 'See which links were added after yours',
    sections: [
      ['before', 'Before you pay', 'Check the article before you buy', `
        <ul>
          <li><strong>Outbound links.</strong> List them with the <a href="/external-link-checker/">external link checker</a>. Several unrelated commercial anchors in one article suggest that it sells links often, and yours may not be the last.</li>
          <li><strong>Indexing rules.</strong> Run the <a href="/noindex-checker/">noindex checker</a>. Look at the canonical address too: if it points to another page, check that page as well.</li>
          <li><strong>Existing link attributes.</strong> If every outbound link is already nofollow, yours will probably be too. Ask before you pay.</li>
          <li><strong>The paragraph itself.</strong> Ask which sentence will carry your link. It should make sense to someone who doesn’t know the link was paid for.</li>
        </ul>`],
      ['live', 'After the edit', 'Confirm the edit went live', `
        <ol>
          <li>Open the article without logging in and reload it. A cached copy can show the old text for a while.</li>
          <li>Check the exact destination, anchor and attributes against your order.</li>
          <li>Save the outbound link list again, now with your link in it. This is the version you will compare with later.</li>
          <li>Write down the date of the edit and the date you paid. A guarantee may count from either, so ask which one applies.</li>
        </ol>`],
      ['later', 'Later changes', 'What can change after a link insertion', `
        <ul>
          <li><strong>The article is rewritten.</strong> An editor updates old text, and the sentence with your link disappears.</li>
          <li><strong>More links are sold.</strong> New outbound domains appear next to yours. Compare the list of domains rather than the total: a removed link and an added one leave the total the same.</li>
          <li><strong>The destination is swapped.</strong> Your anchor stays, but the address belongs to someone else. A quick look at the page won’t show this.</li>
          <li><strong>A plugin changes every link.</strong> One setting can add <code>nofollow</code> to all outbound links on the site. In that case the seller may not know it happened.</li>
        </ul>`],
      ['compare', 'Read the difference', 'How to read a changed link list', `
        <p>Take a made-up article with four outbound domains before your order and five after it. Two months later there are nine. First check where the four new links are.</p>
        <ul>
          <li><strong>In the menu, footer or sidebar:</strong> the whole site changed. This says little about your article.</li>
          <li><strong>In a comment:</strong> a visitor may have left them.</li>
          <li><strong>In the text near your link:</strong> the article itself was edited. Compare that with what the seller promised about other links.</li>
        </ul>
        <p>If your terms say nothing about other links, you can still ask, but you have no agreement to point to. Add that line to your next order.</p>`],
      ['act', 'Contact the seller', 'If the insertion no longer matches your order', `
        <p>Send the seller both dated versions and name the one thing that changed. The <a href="/guest-post-link-removed/#email-template">email template</a> works for link insertions too. For a new article written for you, use the <a href="/guest-post-checklist/">guest post checklist</a>.</p>`],
    ],
  },
  {
    slug: 'linkody-alternative', link: 'Linkody and LinkCheck compared', kind: 'Comparison',
    title: 'Linkody Alternative? Linkody, LinkCheck and DMCATrack Compared',
    description: 'Linkody, LinkCheck and DMCATrack compared for paid links: price, number of links, how often they check, and who covers guarantees. Checked 23 December 2026.',
    h1: 'Linkody, LinkCheck and DMCATrack compared',
    lead: 'We make DMCATrack, so read this with that in mind. The facts about the other two come from their own sites, checked on 23 December 2026.',
    jump: ['#table', 'See the comparison ↓'],
    sample: { real: true, label: 'Free limits', page: 'Checked 23 Dec 2026', rows: [['Linkody', '30-day trial'], ['LinkCheck', '5,000 links'], ['DMCATrack', '25 links']] },
    ctaH: 'Bought links with a guarantee?',
    sections: [
      ['short', 'Short answer', 'Which one should you choose?', `
        <ul>
          <li><strong>Choose Linkody</strong> if you want to follow your whole backlink profile and your competitors, with a check every 24 hours.</li>
          <li><strong>Choose LinkCheck</strong> if you have a long list of links to watch and no budget. Its free account covers far more links than ours.</li>
          <li><strong>Choose DMCATrack</strong> if you pay sellers for a small number of links and want the price, the guarantee deadline, the before-and-after comparison and a draft letter in one place.</li>
        </ul>`],
      ['table', 'Comparison', 'Prices, limits and features', `
        <div class="scroll" tabindex="0" role="region" aria-label="Comparison table"><table>
          <thead><tr><th scope="col">What</th><th scope="col">Linkody</th><th scope="col">LinkCheck</th><th scope="col">DMCATrack</th></tr></thead>
          <tbody>
            <tr><th scope="row">Free use</th><td>30-day trial, no card</td><td>Free account, no card</td><td>Free plan, no card</td></tr>
            <tr><th scope="row">Links for free</th><td>During the trial only</td><td>Up to 5,000 on up to 25 domains</td><td>25</td></tr>
            <tr><th scope="row">Paid plans</th><td>From €13.90 a month for 500 links</td><td>Not shown on its home page</td><td>None yet</td></tr>
            <tr><th scope="row">How often it checks</th><td>Every 24 hours</td><td>No fixed interval, depends on the link</td><td>Once a month with an account, or when you press the button</td></tr>
            <tr><th scope="row">Finds links you didn’t add</th><td>Yes, reports new links</td><td>Not stated</td><td>No</td></tr>
            <tr><th scope="row">Nofollow</th><td>Yes</td><td>Yes</td><td>Yes</td></tr>
            <tr><th scope="row">Anchor changes</th><td>Not stated</td><td>Yes</td><td>Yes</td></tr>
            <tr><th scope="row">New outbound links on the page</th><td>Not stated</td><td>Not stated</td><td>Yes</td></tr>
            <tr><th scope="row">Seller guarantee countdown</th><td>Not stated</td><td>Not stated</td><td>Yes</td></tr>
            <tr><th scope="row">Draft letter to the seller</th><td>Not stated</td><td>Not stated</td><td>Yes</td></tr>
            <tr><th scope="row">Competitor links</th><td>Yes</td><td>Not stated</td><td>No</td></tr>
          </tbody></table></div>
        <p>“Not stated” means we did not find it on the pages listed below. The product may still have it, so ask before you decide.</p>`],
      ['weak', 'Our weak sides', 'Where DMCATrack is weaker', `
        <ul>
          <li>We check once a month automatically. If you need to know within a day, Linkody is the better choice.</li>
          <li>We track 25 links for now. Larger plans are not open yet.</li>
          <li>We don’t discover backlinks. You add the pages you paid for.</li>
          <li>We read the HTML that the server sends. Links added by scripts can be missing, and some sites refuse our checker.</li>
          <li>The service is new. Keep your own copy of the list: there is a CSV export for that.</li>
        </ul>`],
      ['sources', 'Sources', 'Where these facts come from', `
        <ul>
          <li>Linkody: <a href="https://linkody.com/en/plans" rel="nofollow noopener">plans page</a> and home page. Prices are for monthly billing; yearly billing is cheaper.</li>
          <li>LinkCheck: <a href="https://linkcheck.app/" rel="nofollow noopener">home page</a>.</li>
          <li>DMCATrack: what works on this site today.</li>
        </ul>
        <p>Prices and limits change. Check the original pages before you pay. Still deciding what to track? Start with the <a href="/guest-post-checklist/">guest post checklist</a>.</p>`],
    ],
  },
  {
    slug: 'guest-post-link-removed', lang: 'uk', link: 'Продавець прибрав посилання?',
    title: 'Продавець прибрав посилання зі статті: що робити | DMCATrack',
    description: 'Як перевірити, що куплене посилання справді зникло, зібрати докази «було і стало» та написати продавцю. Є готовий лист, який можна скопіювати.',
    h1: 'Продавець прибрав посилання зі статті. Що робити?',
    lead: 'Перевір, що саме змінилося, збери докази й напиши продавцю, поки діє гарантія. Готовий лист є нижче.',
    jump: ['#email-template', 'Перейти до листа ↓'],
    sample: { label: 'гостьова стаття', page: 'workshop.example/basic-tools', rows: [['Анкор', 'ручні інструменти'], ['Остання перевірка', 'Посилання нема'], ['Гарантія', 'Ще 7 днів']] },
    ctaH: 'Збережи сторінку в перший же день',
    script: copy('Скопійовано. Встав у свою пошту.', 'Текст виділено. Скопіюй його вручну.'),
    sections: [
      ['confirm', 'Перевір сторінку', 'Спершу переконайся, що посилання справді нема', `
        <p>Відкрий адресу, яку продавець надіслав після публікації, у приватному вікні. Подивись, чи не перекидає вона на іншу статтю або на головну.</p>
        <ul>
          <li>Пошукай у коді сторінки свій домен. Анкор могли переписати, тож пошук за старими словами може нічого не дати.</li>
          <li>Подивись, куди веде посилання. Слова могли лишитися ті самі, а адреса вже чужа.</li>
          <li>Якщо сторінка не відкрилась, спробуй ще раз через годину або пізніше. Збій на сайті ще не означає, що посилання прибрали.</li>
        </ul>`],
      ['diagnose', 'Що змінилося', 'Визнач, що саме змінилося', `
        <ul>
          <li><strong>Стаття є, а посилання нема.</strong> Подивись і на саму сторінку, і на її код: деякі сайти додають посилання скриптом.</li>
          <li><strong>Посилання є, але стало nofollow.</strong> Перевір його <a href="/nofollow-link-checker/" hreflang="en">інструментом для nofollow</a> (англійською).</li>
          <li><strong>На сторінці з’явився noindex.</strong> Він може бути в коді або в заголовках сервера. Обидва місця дивиться <a href="/noindex-checker/" hreflang="en">перевірка noindex</a> (англійською).</li>
          <li><strong>Поруч додали чужі посилання.</strong> Скопіюй їхній список <a href="/external-link-checker/" hreflang="en">перевіркою зовнішніх посилань</a> (англійською) і подивись, вони у статті чи в меню сайту.</li>
        </ul>`],
      ['proof', 'Збери докази', 'Постав поруч «було» і «стало»', `
        <p>Знайди підтвердження оплати, листування з умовами, дату покупки й дату, коли закінчується гарантія. Уточни, від чого її рахують: від оплати чи від публікації.</p>
        <p>До старого знімка сторінки додай новий. Вкажи адресу статті, адресу посилання й анкор. Якщо змінився лише атрибут, додай фрагмент коду: на скріншоті різниці не буде видно.</p>
        <p>Якщо старої копії нема, так і скажи. Опиши те, що бачиш сьогодні, і попроси продавця підтвердити, коли він розмістив посилання.</p>`],
      ['email-template', 'Лист продавцю', 'Готовий лист продавцю', `
        <p>Заповни місця в дужках і прибери те, чого не було у ваших умовах. Дату відповіді постав до кінця гарантії.</p>
        ${box('Лист', 15, `Тема: Посилання на [адреса статті]

Вітаю, [ім’я]!

[дата оплати] я заплатив(-ла) [сума] за посилання на [адреса статті]. Ми домовились про анкор «[анкор]» і адресу [твоя адреса].

[дата перевірки] я побачив(-ла), що [що змінилося]. Додаю стару й нову версії сторінки.

Гарантія діє до [дата]. Поверніть, будь ласка, посилання на домовлених умовах або запропонуйте рівноцінну заміну до [дата відповіді]. Якщо це неможливо, прошу повернути гроші.

Дякую!
[твоє ім’я]`, 'Скопіювати лист')}`],
      ['follow-up', 'Якщо мовчить', 'Якщо продавець не відповідає', `
        <p>Напиши коротке нагадування в тому ж листуванні. Якщо купував(-ла) через біржу, одразу подивись її правила: термін для скарги там може бути коротший за гарантію продавця.</p>
        <p>Коли продавець напише, що все виправив, відкрий сторінку ще раз і перевір адресу, анкор та атрибути.</p>`],
      ['prevent', 'Наступна покупка', 'Як підстрахуватися наступного разу', `
        <p>До оплати письмово домовся про адресу, анкор, атрибути, індексацію й строк гарантії. У день публікації збережи сторінку. У <a href="/uk/">трекері куплених посилань</a> можна додати дату покупки й гарантію та завантажити нагадування в календар.</p>`],
    ],
  },
  {
    slug: 'guest-post-link-removed', lang: 'ru', link: 'Продавец убрал ссылку?',
    title: 'Продавец убрал ссылку из статьи: что делать | DMCATrack',
    description: 'Как проверить, что купленная ссылка действительно пропала, собрать доказательства «было и стало» и написать продавцу. Есть готовое письмо.',
    h1: 'Продавец убрал ссылку из статьи. Что делать?',
    lead: 'Проверь, что именно изменилось, собери доказательства и напиши продавцу, пока действует гарантия. Готовое письмо есть ниже.',
    jump: ['#email-template', 'Перейти к письму ↓'],
    sample: { label: 'гостевая статья', page: 'workshop.example/basic-tools', rows: [['Анкор', 'ручные инструменты'], ['Последняя проверка', 'Ссылки нет'], ['Гарантия', 'Ещё 7 дней']] },
    ctaH: 'Сохрани страницу в первый же день',
    script: copy('Скопировано. Вставь в свою почту.', 'Текст выделен. Скопируй его вручную.'),
    sections: [
      ['confirm', 'Проверь страницу', 'Сначала убедись, что ссылки действительно нет', `
        <p>Открой адрес, который продавец прислал после публикации, в приватном окне. Посмотри, не перекидывает ли он на другую статью или на главную.</p>
        <ul>
          <li>Поищи в коде страницы свой домен. Анкор могли переписать, и поиск по старым словам ничего не даст.</li>
          <li>Посмотри, куда ведёт ссылка. Слова могли остаться прежними, а адрес уже чужой.</li>
          <li>Если страница не открылась, попробуй ещё раз через час или позже. Сбой на сайте ещё не значит, что ссылку убрали.</li>
        </ul>`],
      ['diagnose', 'Что изменилось', 'Определи, что именно изменилось', `
        <ul>
          <li><strong>Статья есть, а ссылки нет.</strong> Посмотри и на саму страницу, и на её код: некоторые сайты добавляют ссылки скриптом.</li>
          <li><strong>Ссылка есть, но стала nofollow.</strong> Проверь её <a href="/nofollow-link-checker/" hreflang="en">инструментом для nofollow</a> (на английском).</li>
          <li><strong>На странице появился noindex.</strong> Он может быть в коде или в заголовках сервера. Оба места смотрит <a href="/noindex-checker/" hreflang="en">проверка noindex</a> (на английском).</li>
          <li><strong>Рядом добавили чужие ссылки.</strong> Скопируй их список <a href="/external-link-checker/" hreflang="en">проверкой внешних ссылок</a> (на английском) и посмотри, они в статье или в меню сайта.</li>
        </ul>`],
      ['proof', 'Собери доказательства', 'Поставь рядом «было» и «стало»', `
        <p>Найди подтверждение оплаты, переписку с условиями, дату покупки и дату окончания гарантии. Уточни, от чего её считают: от оплаты или от публикации.</p>
        <p>К старому снимку страницы добавь новый. Укажи адрес статьи, адрес ссылки и анкор. Если изменился только атрибут, добавь фрагмент кода: на скриншоте разницы не будет видно.</p>
        <p>Если старой копии нет, так и скажи. Опиши то, что видишь сегодня, и попроси продавца подтвердить, когда он разместил ссылку.</p>`],
      ['email-template', 'Письмо продавцу', 'Готовое письмо продавцу', `
        <p>Заполни места в скобках и убери то, чего не было в ваших условиях. Дату ответа поставь до конца гарантии.</p>
        ${box('Письмо', 15, `Тема: Ссылка на [адрес статьи]

Здравствуйте, [имя]!

[дата оплаты] я заплатил(а) [сумма] за ссылку на [адрес статьи]. Мы договорились об анкоре «[анкор]» и адресе [твой адрес].

[дата проверки] я увидел(а), что [что изменилось]. Прилагаю старую и новую версии страницы.

Гарантия действует до [дата]. Верните, пожалуйста, ссылку на оговорённых условиях или предложите равноценную замену до [дата ответа]. Если это невозможно, прошу вернуть деньги.

Спасибо!
[твоё имя]`, 'Скопировать письмо')}`],
      ['follow-up', 'Если молчит', 'Если продавец не отвечает', `
        <p>Напиши короткое напоминание в той же переписке. Если покупка была через биржу, сразу посмотри её правила: срок для жалобы там может быть короче гарантии продавца.</p>
        <p>Когда продавец напишет, что всё исправил, открой страницу ещё раз и проверь адрес, анкор и атрибуты.</p>`],
      ['prevent', 'Следующая покупка', 'Как подстраховаться в следующий раз', `
        <p>До оплаты письменно договорись об адресе, анкоре, атрибутах, индексации и сроке гарантии. В день публикации сохрани страницу. В <a href="/ru/">трекере купленных ссылок</a> можно добавить дату покупки и гарантию и скачать напоминание в календарь.</p>`],
    ],
  },
];
