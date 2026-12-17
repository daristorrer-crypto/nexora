// Nexora – Abruf-Dienst für echte Nachrichten (Netlify Function, gratis).
// Holt die Meldungen seriöser Sender aus aller Welt und gibt sie als JSON an die Website.
// Die Antwort wird 60 s im Netlify-CDN zwischengespeichert: Die Sender werden also höchstens
// einmal pro Minute abgerufen – egal wie viele Leute Nexora offen haben (bleibt im Gratis-Plan).

// Nur öffentlich-rechtliche Sender, große Qualitätszeitungen und Nachrichtenagenturen.
export const FEEDS = [
  {src: 'Tagesschau (ARD)', land: 'DE', lang: 'de', url: 'https://www.tagesschau.de/infoservices/alle-meldungen-100~rss2.xml'},
  {src: 'ZDF heute', land: 'DE', lang: 'de', url: 'https://www.zdf.de/rss/zdf/nachrichten'},
  {src: 'Deutschlandfunk', land: 'DE', lang: 'de', url: 'https://www.deutschlandfunk.de/nachrichten-100.rss'},
  {src: 'Deutsche Welle', land: 'DE', lang: 'de', url: 'https://rss.dw.com/xml/rss-de-all'},
  {src: 'SRF', land: 'CH', lang: 'de', url: 'https://www.srf.ch/news/bnf/rss/1646'},
  {src: 'NZZ', land: 'CH', lang: 'de', url: 'https://www.nzz.ch/recent.rss'},
  {src: 'ORF', land: 'AT', lang: 'de', url: 'https://rss.orf.at/news.xml'},
  {src: 'BBC News', land: 'GB', lang: 'en', url: 'https://feeds.bbci.co.uk/news/world/rss.xml'},
  {src: 'France 24', land: 'FR', lang: 'en', url: 'https://www.france24.com/en/rss'},
  {src: 'RFI', land: 'FR', lang: 'en', url: 'https://www.rfi.fr/en/rss'},
  {src: 'Le Monde', land: 'FR', lang: 'en', url: 'https://www.lemonde.fr/en/rss/une.xml'},
  {src: 'Euronews', land: 'EU', lang: 'en', url: 'https://www.euronews.com/rss?level=theme&name=news'},
  {src: 'El País', land: 'ES', lang: 'en', url: 'https://feeds.elpais.com/mrss-s/pages/ep/site/english.elpais.com/portada'},
  {src: 'ANSA', land: 'IT', lang: 'en', url: 'https://www.ansa.it/english/news/english_nr_rss.xml'},
  {src: 'NOS', land: 'NL', lang: 'nl', url: 'https://feeds.nos.nl/nosnieuwsalgemeen'},
  {src: 'DW English', land: 'DE', lang: 'en', url: 'https://rss.dw.com/xml/rss-en-all'},
  {src: 'NPR', land: 'US', lang: 'en', url: 'https://feeds.npr.org/1004/rss.xml'},
  {src: 'PBS NewsHour', land: 'US', lang: 'en', url: 'https://www.pbs.org/newshour/feeds/rss/world'},
  {src: 'CBC News', land: 'CA', lang: 'en', url: 'https://www.cbc.ca/webfeed/rss/rss-world'},
  {src: 'ABC News Australia', land: 'AU', lang: 'en', url: 'https://www.abc.net.au/news/feed/2942460/rss.xml'},
  {src: 'RNZ', land: 'NZ', lang: 'en', url: 'https://www.rnz.co.nz/rss/world.xml'},
  {src: 'Yonhap', land: 'KR', lang: 'en', url: 'https://en.yna.co.kr/RSS/news.xml'},
  {src: 'CNA', land: 'SG', lang: 'en', url: 'https://www.channelnewsasia.com/api/v1/rss-outbound-feed?_format=xml'},
  {src: 'Al Jazeera', land: 'QA', lang: 'en', url: 'https://www.aljazeera.com/xml/rss/all.xml'},
  {src: 'The Hindu', land: 'IN', lang: 'en', url: 'https://www.thehindu.com/news/international/feeder/default.rss'},
  {src: 'SABC News', land: 'ZA', lang: 'en', url: 'https://www.sabcnews.com/sabcnews/feed/'},
  {src: 'Buenos Aires Times', land: 'AR', lang: 'en', url: 'https://www.batimes.com.ar/feed'},
  {src: 'UN News', land: 'UN', lang: 'en', url: 'https://news.un.org/feed/subscribe/en/news/all/rss.xml'}
];

const ENT = {amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' '};
const decode = s => s.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (m, e) =>
  e[0] === '#' ? String.fromCodePoint(e[1] === 'x' || e[1] === 'X' ? parseInt(e.slice(2), 16) : +e.slice(1)) : (ENT[e.toLowerCase()] ?? m));
const clean = s => decode(decode((s || '').replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')).replace(/<[^>]*>/g, ' ')).replace(/\s+/g, ' ').trim();
const tag = (block, names) => {
  for (const n of names) {
    const m = block.match(new RegExp(`<${n}(?:\\s[^>]*)?>([\\s\\S]*?)</${n}>`, 'i'));
    if (m && m[1].trim()) return m[1];
  }
  return '';
};

// RSS und Atom ohne Zusatz-Bibliothek lesen
export function parseFeed(xml, feed, now = Date.now()) {
  const out = [];
  const blocks = xml.match(/<item[\s>][\s\S]*?<\/item>|<entry[\s>][\s\S]*?<\/entry>/gi) || [];
  for (const b of blocks.slice(0, 40)) {
    const titel = clean(tag(b, ['title']));
    let link = clean(tag(b, ['link', 'guid']));
    if (!/^https:\/\//.test(link)) { const h = b.match(/<link[^>]*href="([^"]+)"/i); link = h ? decode(h[1]) : ''; }
    const text = clean(tag(b, ['description', 'summary', 'content:encoded', 'content'])).slice(0, 420);
    const t = Date.parse(clean(tag(b, ['pubDate', 'dc:date', 'published', 'updated'])));
    if (!titel || !/^https:\/\//.test(link) || !t || t > now + 36e5 || now - t > 48 * 36e5) continue;
    out.push({titel, text: text === titel ? '' : text, link, t, sender: feed.src, land: feed.land, lang: feed.lang});
  }
  return out;
}

// Alle Sender parallel abrufen; ein langsamer oder kaputter Sender bremst die anderen nicht
export async function collect(fetchFn = fetch) {
  const now = Date.now();
  const res = await Promise.all(FEEDS.map(async f => {
    try {
      const r = await fetchFn(f.url, {headers: {'User-Agent': 'Nexora-News/1.0 (RSS reader)'}, signal: AbortSignal.timeout(7000)});
      if (!r.ok) return {f, items: [], ok: false};
      return {f, items: parseFeed(await r.text(), f, now), ok: true};
    } catch (e) { return {f, items: [], ok: false}; }
  }));
  const seen = new Set(), items = [];
  for (const {items: list} of res) for (const n of list) {
    const k = n.link.replace(/[?#].*$/, '');
    if (!seen.has(k)) { seen.add(k); items.push(n); }
  }
  items.sort((a, b) => b.t - a.t);
  return {stand: now, quellen: res.map(r => ({name: r.f.src, land: r.f.land, ok: r.ok})), items};
}

export default async () => {
  const data = await collect();
  return new Response(JSON.stringify(data), {
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Access-Control-Allow-Origin': '*',
      // Browser: immer frisch fragen; Netlify-CDN: 60 s für alle teilen → max. 1 Abruf pro Minute
      'Cache-Control': 'public, max-age=0, must-revalidate',
      'Netlify-CDN-Cache-Control': 'public, durable, s-maxage=60, stale-while-revalidate=120'
    }
  });
};

export const config = {path: '/api/news'};
