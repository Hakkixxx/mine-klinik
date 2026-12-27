// Tedavini Gor sayfasi: kaldigi adim, parca notu ve hekime soru
import { az, oku, yaz } from './ortak.js';
const kok = document.querySelector('[data-sahne=plan]'), $ = (s) => kok.querySelector(s);
const kaldi = $('[data-kaldi]'), kaldiMetin = JSON.parse(kaldi.dataset.kaldi), gun = $('[data-gun]'), gunler = JSON.parse(gun.dataset.gun);
const form = $('#soru-formu'), soru = $('#soru'), durum = $('#soru-durumu'), acan = $('.sor-ac'), soruNotu = $('#soru-notu'), soruNotlari = JSON.parse(soruNotu.dataset.notlar);
const metin = JSON.parse($('[data-metin]').textContent).adimlar;
let secili = 1, elleYazildi = false;

const saatler = () => { const k = document.querySelector('[data-randevu-karti]'), s = oku('mine-saat'); return s === null ? gunler[1] : JSON.parse(k.dataset.saatler)[s][1]; };
const gunYaz = () => (gun.textContent = secili === 1 ? saatler() : gunler[secili]);
kok.addEventListener('parca', ({ detail: { i, p } }) => {
  secili = i; $('[data-not]').textContent = p.not; soruNotu.textContent = soruNotlari[i]; gunYaz();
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
  if (kok.motor && !az()) ucur(soru.value.trim(), secili);
});

// soru formdan kalkar, yay cizerek parcanin ustundeki igneye konar
let ucan = null;
function ucur(yazi, i) {
  const kap = $('[data-kap]'), igne = $('[data-igne]'), k = soru.getBoundingClientRect(), s = kap.getBoundingClientRect();
  ucan?.remove(); const not = (ucan = document.createElement('span')); not.className = 'ucan-not'; not.setAttribute('aria-hidden', 'true'); not.textContent = yazi; document.body.append(not);
  igne.classList.remove('kondu'); igne.classList.add('bekler');
  if (s.top < 0 || s.bottom > innerHeight) kap.scrollIntoView({ block: 'center' }); // telefonda sahne yukarida kalir
  const bas = performance.now(), boy = Math.min(k.height, 76);
  const ciz = (simdi) => {
    if (ucan !== not) return;
    const t = Math.min(1, (simdi - bas) / 1050), e = t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2, r = igne.getBoundingClientRect(), h = r.width ? r : kap.getBoundingClientRect();
    const ara = (a, b) => a + (b - a) * e, en = r.width || 140;
    not.style.setProperty('--e', e.toFixed(3)); not.style.width = `${ara(k.width, en)}px`; not.style.height = `${ara(boy, 32)}px`; not.style.padding = `${ara(12, 3)}px ${ara(16, 12)}px`;
    not.style.translate = `${ara(k.left, h.left)}px ${ara(k.top, h.top) - Math.sin(e * Math.PI) * 90}px`; not.style.rotate = `${Math.sin(e * Math.PI) * -5}deg`;
    if (t < 1) return requestAnimationFrame(ciz);
    not.remove(); ucan = null; igne.classList.remove('bekler'); igne.classList.add('kondu'); kok.motor.parlat(i);
  };
  requestAnimationFrame(ciz);
}
kok.addEventListener('motor-hazir', () => { const s = oku('mine-soru'); if (s !== null) kok.motor.igne(+s); });
// betik sirasi: sahne.js once calisir, ilk durumu burada esitle
{ const i = [...kok.querySelectorAll('[data-adim]')].findIndex((b) => b.hasAttribute('aria-current')); secili = i; kaldi.textContent = kaldiMetin[i]; $('[data-not]').textContent = metin[i].not; soruNotu.textContent = soruNotlari[i]; soru.value = metin[i].soru; gunYaz(); }
