// Her sayfada calisan davranislar: tema, menuler, serit, dil gecisi, randevu karti
import { az, oku, yaz } from './ortak.js';
const kok = document.documentElement, $ = (s, k = document) => k.querySelector(s), $$ = (s, k = document) => [...k.querySelectorAll(s)];

// ---------- tema ----------
function temaIsaretle() {
  const koyu = kok.dataset.tema === 'koyu';
  $$('[data-tema]').forEach((b) => b !== kok && b.setAttribute('aria-label', koyu ? b.dataset.acik : b.dataset.koyu));
  $$('[data-tema-sec]').forEach((b) => b.setAttribute('aria-pressed', (b.dataset.temaSec === 'koyu') === koyu));
  const cubuk = $('meta[name=theme-color]'); cubuk.dataset.acik ??= cubuk.content;
  cubuk.content = koyu ? getComputedStyle(kok).getPropertyValue('--tarayici').trim() : cubuk.dataset.acik;
}
function temaSec(t, e) {
  const uygula = () => { kok.dataset.tema = t; yaz('mine-tema', t); temaIsaretle(); };
  if (kok.dataset.tema === t) return;
  if (!document.startViewTransition || az()) return uygula();
  const k = e.currentTarget.getBoundingClientRect(); // yeni tema dugmeden acilan bir daireyle gelir
  kok.style.setProperty('--tx', `${k.left + k.width / 2}px`); kok.style.setProperty('--ty', `${k.top + k.height / 2}px`);
  kok.dataset.temaGecisi = '';
  document.startViewTransition(uygula).finished.finally(() => delete kok.dataset.temaGecisi);
}
$$('button[data-tema]').forEach((b) => b.addEventListener('click', (e) => temaSec(kok.dataset.tema === 'koyu' ? 'acik' : 'koyu', e)));
$$('[data-tema-sec]').forEach((b) => b.addEventListener('click', (e) => temaSec(b.dataset.temaSec, e)));
temaIsaretle();

// ---------- telefon menusu ----------
const menu = $('#mobil-menu');
$$('[data-menu-ac]').forEach((b) => b.addEventListener('click', () => menu.showModal()));
$('[data-menu-kapat]').addEventListener('click', () => menu.close());
matchMedia('(min-width: 1100px)').addEventListener('change', (e) => e.matches && menu.close());

// ---------- masaustu paneli ----------
const panel = $('#adim-paneli'), panelDugme = $('.panel-ac'), panelli = $('.panelli'), ust = $('.ust');
let zaman;
const panelAc = (v) => { clearTimeout(zaman); panel.hidden = !v; panelDugme.setAttribute('aria-expanded', v); };
panelDugme.addEventListener('click', () => panelAc(panel.hidden));
if (matchMedia('(hover: hover)').matches) {
  panelli.addEventListener('pointerenter', () => { zaman = setTimeout(() => panelAc(true), 220); });
  ust.addEventListener('pointerleave', () => { clearTimeout(zaman); zaman = setTimeout(() => panelAc(false), 200); });
  panel.addEventListener('pointerenter', () => clearTimeout(zaman));
  panelli.addEventListener('pointerleave', (e) => { if (panel.hidden) clearTimeout(zaman); });
}
document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !panel.hidden) { panelAc(false); panelDugme.focus(); } });
document.addEventListener('pointerdown', (e) => { if (!panel.hidden && !ust.contains(e.target)) panelAc(false); });
ust.addEventListener('focusout', (e) => { if (!panel.hidden && e.relatedTarget && !panel.contains(e.relatedTarget) && !panelli.contains(e.relatedTarget)) panelAc(false); });

// ---------- kaydirilmis serit ve okunan bolum ----------
const serit = $('[data-serit]'), baglar = $$('.serit-nav a'), bolumler = baglar.map((a) => $(a.hash));
let bekle = false;
function kaydir() {
  bekle = false;
  const acik = scrollY > Math.min(innerHeight * 0.7, 480);
  if (acik !== serit.classList.contains('acik')) { serit.classList.toggle('acik', acik); serit.inert = !acik; if (acik) panelAc(false); }
  const cizgi = innerHeight * 0.38;
  let simdiki = 0; bolumler.forEach((b, i) => { if (b && b.getBoundingClientRect().top <= cizgi) simdiki = i; });
  baglar.forEach((a, i) => (i === simdiki ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current')));
}
addEventListener('scroll', () => { if (!bekle) { bekle = true; requestAnimationFrame(kaydir); } }, { passive: true });
kaydir();

// ---------- arama: kodu ilk acilista iner ----------
$$('[data-ara-ac]').forEach((b) => b.addEventListener('click', async () => {
  menu.close();
  const alt = serit.classList.contains('acik') ? serit.offsetHeight : Math.max(0, ust.getBoundingClientRect().top + 96);
  const { ac } = await import('./arama.js'); ac(alt);
}));
document.addEventListener('keydown', (e) => { if (e.key === '/' && !e.target.closest('input, textarea, select, dialog')) { e.preventDefault(); $('[data-ara-ac]').click(); } });

// ---------- dil degisince ayni yerde kal ----------
// adresteki # tasinmaz: tarayicinin kendi kaydirmasi burada verilen konumla yarisirdi
$$('[data-dil]').forEach((a) => a.addEventListener('click', () => { try { sessionStorage.setItem('mine-yer', JSON.stringify({ oran: scrollY / (document.body.scrollHeight - innerHeight || 1), acik: $$('main details').map((s) => s.open) })); } catch { /* yok */ } }));
try {
  const yer = JSON.parse(sessionStorage.getItem('mine-yer')); sessionStorage.removeItem('mine-yer');
  if (yer) { $$('main details').forEach((s, i) => (s.open = !!yer.acik[i])); scrollTo({ top: yer.oran * (document.body.scrollHeight - innerHeight), behavior: 'instant' }); }
} catch { /* yok */ }

// ---------- gelemiyorum ----------
const pencere = $('#randevu-penceresi');
$$('[data-gelemiyorum-ac]').forEach((b) => b.addEventListener('click', () => pencere.showModal()));
$('[data-pencere-kapat]')?.addEventListener('click', () => pencere.close());
pencere?.addEventListener('click', (e) => { if (e.target === pencere) pencere.close(); });

const kartlar = $$('[data-randevu-karti]');
function randevuGoster(hareketli) {
  const s = oku('mine-saat');
  kartlar.forEach((k) => {
    const saatler = JSON.parse(k.dataset.saatler), tarih = s === null ? k.dataset.ilk : saatler[s]?.[1] ?? k.dataset.ilk;
    const t = $('[data-tarih]', k); t.textContent = '';
    t.append(...tarih.split(' ').flatMap((s, i) => { const e = document.createElement('span'); e.textContent = s; e.style.setProperty('--i', i); return i ? [' ', e] : [e]; }));
    $('.durum', k).textContent = s === null ? '' : $('.durum', k).dataset.tamam; $('.geri', k).hidden = s === null;
    if (hareketli) { k.classList.remove('degisti'); void k.offsetWidth; k.classList.add('degisti'); }
    $$('[data-randevu-tarihi]').forEach((e) => (e.textContent = e.hasAttribute('data-kisa') ? tarih.split(',')[0] : tarih));
  });
}
kartlar.forEach((k) => {
  $('.gelemiyorum', k).addEventListener('click', () => { // secenekleri goster, odagi oraya tasi
    k.classList.remove('bak'); void k.offsetWidth; k.classList.add('bak');
    $('.durum', k).textContent = $('.durum', k).dataset.secin; $('input:checked', k).focus();
  });
  $('.onayla', k).addEventListener('click', () => { yaz('mine-saat', $('input:checked', k).value); randevuGoster(true); });
  $('.geri', k).addEventListener('click', () => { yaz('mine-saat', null); randevuGoster(true); $('.gelemiyorum', k).focus(); });
});
if (kartlar.length) randevuGoster(false);

// ---------- baglantiyla gelinen soru acik gelsin ----------
const soruAc = () => { const h = location.hash && document.getElementById(location.hash.slice(1)); if (h?.tagName === 'DETAILS') h.open = true; };
addEventListener('hashchange', soruAc); soruAc();

// yazdirirken acik tema kullanilir ve sorularin hepsi acilir; sonra her sey eski haline doner
let yazdirmaOncesi;
addEventListener('beforeprint', () => {
  const kok = document.documentElement;
  const sorular = [...document.querySelectorAll('details')].map((d) => [d, d.open, d.getAttribute('name')]);
  yazdirmaOncesi = { tema: kok.dataset.tema, sorular };
  kok.dataset.tema = 'acik';
  sorular.forEach(([d]) => { d.removeAttribute('name'); d.open = true; });
});
addEventListener('afterprint', () => {
  if (!yazdirmaOncesi) return;
  document.documentElement.dataset.tema = yazdirmaOncesi.tema;
  yazdirmaOncesi.sorular.forEach(([d, acik, ad]) => { d.open = acik; if (ad) d.setAttribute('name', ad); });
  yazdirmaOncesi = null;
});
