// Вигадані приклади. Проходять через той самий показ, що й справжні ссилки.
import { newLink } from '../assets/core.js';
const ago = n => new Date(Date.now() - n * 864e5).toISOString();
const a = (host, anchor, rel = '', path = '/') => ({ href: `https://${host}${path}`, host, anchor, rel });
const page = (n, title, mine, out, x = {}) => ({ state: 'ok', status: 200, at: ago(n), reason: '', final: '', moved: false, title, noindex: false, pageNofollow: false, canonical: '', mine, out: [...mine, ...out], ...x });
const common = [a('wikipedia.org', 'Wikipedia'), a('youtube.com', 'YouTube')];
export default () => [
  ['techdaily.example/best-vpn', 'myvpn.example', 'VPN comparison', 220, 76, 90, 'LinkBay', 'VPN', 'neigh', 2, m => [m, [...common, a('lucky-spin.example', 'best online casino'), a('fast-loans.example', 'payday loan'), a('coin-x100.example', 'crypto in 5 minutes')]]],
  ['travelhub.example/airport-wifi', 'myvpn.example', 'safe Wi-Fi', 180, 83, 90, 'LinkBay', 'VPN', 'nofollow', 4, m => [[{ ...m[0], rel: 'nofollow' }], common]],
  ['sportpulse.example/first-10k', 'fitshop.example', 'running shoes', 340, 151, 180, 'Marta PR', 'Fit Shop', 'swap', 1, m => [[], [...common, a('other-shop.example', m[0].anchor)]]],
  ['homeblog.example/smart-kitchen', 'fitshop.example', 'kitchen scales', 95, 210, 180, 'LinkBay', 'Fit Shop', 'gone', 12, () => [[], common]],
  ['mumtimes.example/yoga-home', 'fitshop.example', 'yoga mat', 120, 45, 90, 'GuestPostNow', 'Fit Shop', 'noindex', 3, m => [m, common, { noindex: true }], 'sent'],
  ['devjournal.example/remote-tools', 'myvpn.example', 'VPN for remote work', 310, 98, 365, 'Marta PR', 'VPN', 'ok', 0, m => [m, common]],
  ['runnersclub.example/gear', 'fitshop.example', 'heart rate monitor', 150, 61, 180, 'Marta PR', 'Fit Shop', 'ok', 0, m => [m, common]],
  ['cityguide.example/evening-out', 'myvpn.example', 'streaming abroad', 280, 30, 180, 'OutreachPro', 'VPN', 'ok', 0, m => [m, common], '', 'HTTP 403'],
].map(([url, tgt, anchor, price, bought, guar, seller, proj, kind, found, now, claim = '', blocked = '']) => {
  const title = url.split('/')[1].replace(/-/g, ' ').replace(/^./, c => c.toUpperCase()), mine = [a(tgt, anchor)], [m, out, x] = now(mine);
  const cur = page(found ? 0 : 1, title, m, out, x);
  return newLink({ demo: 1, url, tgt, anchor, price, guar, seller, proj, kind, claim, bought: ago(bought).slice(0, 10), found: found ? ago(found) : null, base: page(bought, title, mine, common), cur, last: { at: cur.at, state: blocked ? 'blocked' : 'ok', reason: blocked } });
});
