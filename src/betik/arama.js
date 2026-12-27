// Akilli arama: Turkce harfleri ve ekleri hosgorur, bir harflik yazim hatasini anlar.
import { kayitlar } from '../veri/arama.js';
import { adres } from '../veri/metin.js';

const pencere = document.getElementById('arama'), girdi = pencere.querySelector('input'), liste = pencere.querySelector('.sonuclar'), durum = pencere.querySelector('[role=status]');
const dil = pencere.dataset.dil, yakin = JSON.parse(pencere.dataset.yakin); // bir, iki ve uc yanitin basligi
const HARF = { ı: 'i', ğ: 'g', ü: 'u', ş: 's', ö: 'o', ç: 'c', â: 'a', î: 'i' };
export const duz = (s) => s.toLocaleLowerCase(dil).replace(/[ığüşöçâî]/g, (h) => HARF[h]).replace(/[’'`]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
const BOS = new Set(['mi', 'mu', 'bir', 've', 'ne', 'bu', 'da', 'de', 'ile', 'icin', 'var', 'the', 'a', 'is', 'it', 'i', 'to', 'do', 'will', 'can', 'my', 'of', 'be']);

function yakinlik(a, b) { // iki sozcuk ne kadar benziyor (0-1)
  if (a === b) return 1;
  const n = Math.min(a.length, b.length); let k = 0; while (k < n && a[k] === b[k]) k++;
  if (k === n && n >= 2) return n >= 3 ? 0.9 : 0.5;      // biri digerinin basi: gel / gelemiyorum
  if (k >= 4 || (k === 3 && n <= 5)) return 0.55 + 0.05 * Math.min(k, 6); // ortak kok: aciyor / aciyacak
  if (n >= 4 && Math.abs(a.length - b.length) <= 1) {    // tek harf hatasi: rendevu / randevu
    let o = [...Array(b.length + 1).keys()];
    for (let i = 1; i <= a.length; i++) { const y = [i]; for (let j = 1; j <= b.length; j++) y[j] = Math.min(o[j] + 1, y[j - 1] + 1, o[j - 1] + (a[i - 1] !== b[j - 1])); o = y; }
    if (o[b.length] <= 1) return 0.7;
  }
  return 0;
}
const dizin = kayitlar[dil].map((k) => ({ k, baslik: duz(k[0]).split(' '), es: duz(k[5]).split(' '), metin: duz(k[1]).split(' ') }));

export function bul(soz) {
  const s = duz(soz).split(' ').filter(Boolean), onemli = s.filter((x) => !BOS.has(x)), sozler = onemli.length ? onemli : s;
  return dizin.map((d) => {
    let puan = 0;
    for (const x of sozler) puan += Math.max(...d.baslik.map((b) => yakinlik(x, b) * 1.15), ...d.es.map((e, i) => yakinlik(x, e) * (1 - Math.min(i, 8) * 0.03)), ...d.metin.map((m) => yakinlik(x, m) * 0.5));
    return { k: d.k, puan: puan / sozler.length };
  }).filter((r) => r.puan > 0.42).sort((a, b) => b.puan - a.puan).slice(0, 3).map((r) => r.k);
}

function goster() {
  const soz = girdi.value.trim(), sonuc = soz.length > 1 ? bul(soz) : kayitlar[dil].slice(0, 3);
  durum.textContent = soz.length > 1 ? (yakin[sonuc.length - 1] ?? pencere.dataset.yok) : pencere.dataset.sik;
  liste.replaceChildren(...sonuc.map(([b, m, yer, sayfa, ek], i) => {
    const li = document.createElement('li'), a = document.createElement('a');
    li.style.setProperty('--i', i); a.href = adres(sayfa, dil) + ek; if (!i && soz.length > 1) a.className = 'en-yakin';
    for (const [et, y] of [['strong', b], ['span', m], ['small', yer]]) { const e = document.createElement(et); e.textContent = y; a.append(e); }
    a.addEventListener('click', (e) => { // ayni sayfadaysa yeniden yukleme, yerine git
      if (a.pathname !== location.pathname) return;
      e.preventDefault(); pencere.close();
      const q = new URLSearchParams(a.search);
      if (q.has('adim')) dispatchEvent(new CustomEvent('mine:adim', { detail: q.get('adim') - 1 }));
      if (q.has('cekince')) dispatchEvent(new CustomEvent('mine:cekince', { detail: +q.get('cekince') }));
      if (location.hash === a.hash) document.querySelector(a.hash)?.scrollIntoView(); else location.hash = a.hash;
    });
    li.append(a); return li;
  }));
}
girdi.addEventListener('input', goster);
pencere.querySelector('form').addEventListener('submit', (e) => { e.preventDefault(); liste.querySelector('a')?.click(); });
pencere.querySelector('[data-ara-kapat]').addEventListener('click', () => pencere.close());
pencere.addEventListener('click', (e) => { if (e.target === pencere) { const k = pencere.getBoundingClientRect(); if (e.clientY > k.bottom || e.clientY < k.top) pencere.close(); } });

export function ac(ust) { pencere.style.setProperty('--ust-alt', `${ust}px`); if (!pencere.open) pencere.showModal(); goster(); girdi.focus(); girdi.select(); }
