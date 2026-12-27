// Site haritasi: her sayfa, iki dildeki karsiligiyla
import { adres, adresler } from '../veri/metin.js';
export function GET({ site }) {
  const tam = (y) => new URL(y, site).href;
  const url = Object.keys(adresler).flatMap((s) => ['tr', 'en'].map((d) => `  <url>
    <loc>${tam(adres(s, d))}</loc>
${['tr', 'en'].map((e) => `    <xhtml:link rel="alternate" hreflang="${e}" href="${tam(adres(s, e))}"/>`).join('\n')}
  </url>`));
  return new Response(`<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${url.join('\n')}
</urlset>
`, { headers: { 'Content-Type': 'application/xml' } });
}
