// Yapay zeka arama motorlari icin sitenin kisa ozeti; metinler tek kaynaktan gelir
import { adres, metin } from '../veri/metin.js';
export function GET({ site }) {
  const tam = (y) => new URL(y, site).href, m = metin.tr, e = metin.en;
  const sayfalar = (d) => ['ana', 'tedavi', 'randevu'].map((s) => `- [${metin[d][s].title}](${tam(adres(s, d))}): ${metin[d][s].desc}`).join('\n');
  const sorular = (d) => metin[d].tedavi.sorular.map(([, s, c]) => `- ${s} ${c}`).join('\n');
  return new Response(`# Mine

> ${m.ana.desc} ${m.alt.not}

Mine, implant tedavisini hastaya üç boyutlu anlatan kurgusal bir diş kliniğinin sitesidir. Öğrenci projesidir; gerçek bir sağlık hizmeti sunmaz.

## Sayfalar (Türkçe)
${sayfalar('tr')}

## Pages (English)
${sayfalar('en')}

## Tedavinin adımları
${m.adimlar.map((a, i) => `${i + 1}. ${a.ad}: ${a.uzun}`).join('\n')}

## Sık sorulanlar
${sorular('tr')}

## Common questions
${sorular('en')}

## İletişim
Örnek Sokak 12, Kaleiçi, Antalya. 0242 000 00 00. merhaba@mine.example
`, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
}
