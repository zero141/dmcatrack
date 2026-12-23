// Повідомляє Bing, Yandex та іншим про нові сторінки: node indexnow.mjs /adresa/ ... Ключ публічний, так задумано.
const key = '0afb979aa2fabf23afffe34c4570fd3b', host = 'dmcatrack.com', urlList = process.argv.slice(2).map(p => 'https://' + host + p);
if (!urlList.length) throw Error('Вкажи адреси, наприклад /noindex-checker/');
const r = await fetch('https://api.indexnow.org/indexnow', { method: 'POST', headers: { 'Content-Type': 'application/json; charset=utf-8' }, body: JSON.stringify({ host, key, keyLocation: `https://${host}/${key}.txt`, urlList }) });
console.log(r.status, r.statusText, await r.text());
