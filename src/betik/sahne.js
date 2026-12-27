// Sahnenin cevresi: adim listesi, surgu, parca bilgisi, kaldigi yeri hatirlama.
// 3D motoru (three.js) yalnizca sahne ekrana yaklasinca indirilir.
import { az, oku, yaz } from './ortak.js';

document.querySelectorAll('[data-sahne]').forEach(kur);

function kur(kok) {
  const kap = kok.querySelector('[data-kap]'), poster = kok.querySelector('[data-poster]');
  const metin = JSON.parse(kok.querySelector('[data-metin]').textContent);
  const adimlar = [...kok.querySelectorAll('[data-adim]')], surgu = kok.querySelector('[data-surgu]');
  const ayirDugme = kok.querySelector('[data-ayir]');
  const ad = kok.querySelector('[data-parca-ad]'), bilgi = kok.querySelector('[data-parca-bilgi]');
  const istenen = Number(new URLSearchParams(location.search).get('adim')) - 1;
  let adim = [0, 1, 2, 3].includes(istenen) ? istenen : Number(oku('mine-adim') ?? kap.dataset.baslangic);
  let ayrik = false, motor = null;

  function parcaYaz(i, uzun = 'plan' === kok.dataset.sahne) {
    const p = metin.adimlar[i];
    ad.textContent = ayrik && i === null ? metin.ayrikAd : p.ad;
    bilgi.textContent = ayrik && i === null ? metin.ayrikBilgi : uzun ? p.uzun : p.bilgi;
    kok.dispatchEvent(new CustomEvent('parca', { detail: { i: i ?? adim, p: metin.adimlar[i ?? adim] } }));
  }
  function surguYaz(t) { surgu.value = t; surgu.style.setProperty('--p', `${(t / 3) * 100}%`); surgu.setAttribute('aria-valuetext', metin.adimlar[Math.round(t)].ad); }
  function isaretle(i) {
    adimlar.forEach((b, n) => (n === i ? b.setAttribute('aria-current', 'step') : b.removeAttribute('aria-current')));
    poster.querySelectorAll('[data-gorsel]').forEach((p, n) => p.toggleAttribute('data-acik', n === i));
  }
  function sec(i, { kaydet = true, hemen = false } = {}) {
    adim = i; if (ayrik) ayir(false);
    isaretle(i); surguYaz(i); parcaYaz(i); motor?.ilerle(i, hemen);
    if (kaydet) yaz('mine-adim', i);
    kok.dispatchEvent(new CustomEvent('adim', { detail: i }));
  }
  function ayir(v) {
    ayrik = v; motor?.ayir(v); ayirDugme.setAttribute('aria-pressed', v);
    const e = ayirDugme.querySelector('[data-etiket]') ?? ayirDugme; e.textContent = v ? ayirDugme.dataset.birlestir : ayirDugme.dataset.ayirMetin;
    parcaYaz(v ? null : adim);
  }

  adimlar.forEach((b, i) => b.addEventListener('click', () => sec(i)));
  surgu.addEventListener('input', () => { const t = +surgu.value; if (ayrik) ayir(false); surguYaz(t); motor?.ilerle(t, true); const i = Math.round(t); if (i !== adim) { adim = i; isaretle(i); parcaYaz(i); } });
  surgu.addEventListener('change', () => sec(Math.round(+surgu.value)));
  surgu.addEventListener('keydown', (e) => { // klavyede her tus bir adim
    const y = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1, Home: -3, End: 3 }[e.key];
    if (y) { e.preventDefault(); sec(Math.min(3, Math.max(0, adim + y))); }
  });
  ayirDugme.addEventListener('click', () => ayir(!ayrik));
  kok.querySelector('[data-yakin]').addEventListener('click', () => motor?.yakinlas(1.3));
  kok.querySelector('[data-uzak]').addEventListener('click', () => motor?.yakinlas(1 / 1.3));
  addEventListener('mine:adim', (e) => sec(e.detail));

  sec(adim, { kaydet: false });

  async function baslat() {
    try {
      const { motorKur } = await import('./sahne3d.js');
      motor = await motorKur(kap, poster, { adim, sade: az(), parcaSecildi: (i) => { parcaYaz(i); motor.parlat(i); } });
      motor.ilerle(adim); motor.ayir(ayrik); kok.motor = motor;
      kok.dispatchEvent(new CustomEvent('motor-hazir'));
    } catch (e) { kap.classList.add('duz'); console.warn('3D acilamadi, gorseller kullaniliyor.', e); }
  }
  const izle = new IntersectionObserver(([e]) => {
    if (!e.isIntersecting) return; izle.disconnect();
    const basla = () => (window.requestIdleCallback ?? setTimeout)(baslat, { timeout: 1500 });
    document.readyState === 'complete' ? basla() : addEventListener('load', basla, { once: true });
  }, { rootMargin: '300px' });
  izle.observe(kap);
}
