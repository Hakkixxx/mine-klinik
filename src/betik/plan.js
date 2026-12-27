// Tedavini Gor sayfasi: kaldigi adim, parca notu ve hekime soru
import { oku, yaz } from './ortak.js';
const kok = document.querySelector('[data-sahne=plan]'), $ = (s) => kok.querySelector(s);
const kaldi = $('[data-kaldi]'), kaldiMetin = JSON.parse(kaldi.dataset.kaldi), gun = $('[data-gun]'), gunler = JSON.parse(gun.dataset.gun);
const form = $('#soru-formu'), soru = $('#soru'), durum = $('#soru-durumu'), acan = $('.sor-ac');
const metin = JSON.parse($('[data-metin]').textContent).adimlar;
let secili = 1, elleYazildi = false;

const saatler = () => { const k = document.querySelector('[data-randevu-karti]'), s = oku('mine-saat'); return s === null ? gunler[1] : JSON.parse(k.dataset.saatler)[s][1]; };
const gunYaz = () => (gun.textContent = secili === 1 ? saatler() : gunler[secili]);
kok.addEventListener('parca', ({ detail: { i, p } }) => {
  secili = i; $('[data-not]').textContent = p.not; gunYaz();
  if (!elleYazildi) soru.value = p.soru;
  temizle();
});
kok.addEventListener('adim', (e) => { kaldi.textContent = kaldiMetin[e.detail]; });
document.addEventListener('click', (e) => { if (e.target.closest('.onayla, .geri')) gunYaz(); });

function temizle() { durum.textContent = ''; durum.classList.remove('tamam'); soru.removeAttribute('aria-invalid'); }
soru.addEventListener('input', () => { elleYazildi = soru.value.trim() !== ''; temizle(); });
acan.addEventListener('click', () => { const v = form.classList.toggle('acik'); acan.setAttribute('aria-expanded', v); if (v) { form.scrollIntoView({ block: 'center' }); soru.focus({ preventScroll: true }); } });

form.addEventListener('submit', (e) => {
  e.preventDefault(); temizle();
  if (!soru.value.trim()) { durum.textContent = durum.dataset.bos; soru.setAttribute('aria-invalid', 'true'); soru.focus(); return; }
  durum.classList.add('tamam'); durum.textContent = durum.dataset.tamam.replace('%', metin[secili].ad);
  yaz('mine-soru', secili); kok.motor?.igne(secili); elleYazildi = false;
});
kok.addEventListener('motor-hazir', () => { const s = oku('mine-soru'); if (s !== null) kok.motor.igne(+s); });
// betik sirasi: sahne.js once calisir, ilk durumu burada esitle
{ const i = [...kok.querySelectorAll('[data-adim]')].findIndex((b) => b.hasAttribute('aria-current')); secili = i; kaldi.textContent = kaldiMetin[i]; $('[data-not]').textContent = metin[i].not; soru.value = metin[i].soru; gunYaz(); }
