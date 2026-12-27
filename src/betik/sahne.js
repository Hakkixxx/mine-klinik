// Sahnenin cevresi: adim listesi, surgu, parca bilgisi, kaldigi yeri hatirlama.
// 3D motoru (three.js) sahne ekrana yaklasinca ve ziyaretci ilk kez dokununca, kaydirinca
// ya da fareyi oynatinca indirilir. O ana kadar ayni acidan cekilmis gorsel durur.
import { az, ilgi, oku, yakin, yaz } from './ortak.js';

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
    poster.querySelectorAll('[data-gorsel]').forEach((p, n) => { p.toggleAttribute('data-acik', n === i); if (n === i) p.hidden = false; });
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
  kok.querySelector('[data-yakin]').addEventListener('click', () => yakinlas(1.3));
  kok.querySelector('[data-uzak]').addEventListener('click', () => yakinlas(1 / 1.3));
  addEventListener('mine:adim', (e) => sec(e.detail));

  // motor inerken yapilan hareket kaybolmasin: biriktir, hazir olunca uygula
  const biriken = { x: 0, y: 0, zum: 1 }; let onceki = null;
  const yakinlas = (k) => (motor ? motor.yakinlas(k) : (biriken.zum *= k));
  const biriktir = (e) => {
    if (e.type === 'pointerdown') { onceki = [e.clientX, e.clientY]; return; }
    if (!onceki || !e.buttons) { onceki = null; return; }
    biriken.x += e.clientX - onceki[0]; biriken.y += e.clientY - onceki[1]; onceki = [e.clientX, e.clientY];
  };
  kap.addEventListener('pointerdown', biriktir); kap.addEventListener('pointermove', biriktir);

  sec(adim, { kaydet: false });

  // ---------- ana sayfada implant, sayfa kaydikca kurulur ----------
  // Vida doner, ara parca oturur, kron takilir; geri kaydirinca sokulur. Ziyaretci bir dugmeye,
  // surguye ya da modele dokundugu anda denetim ona gecer ve bir daha geri alinmaz.
  let kuran = null;
  if (kok.dataset.sahne === 'ana' && !az() && istenen < 0) kaydirmaylaKur();
  function kaydirmaylaKur() {
    const canli = kok.querySelector('[aria-live]'), aralik = [[0.1, 0.38], [0.42, 0.66], [0.7, 0.96]];
    let onceki = -9, atladi = false, hedef = 0, kare = 0, son = 0, dur;
    const yol = () => { // 0: bolum ekrana giriyor, 1: bolum yerine oturdu
      const pay = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
      return 1 - (kok.getBoundingClientRect().top - pay - 8) / Math.min(innerHeight * 0.55, 480);
    };
    const isle = (t) => {
      const once = kuran.t; kuran.t = t; surguYaz(t); motor?.ilerle(t, true);
      const i = Math.round(t); if (i !== adim) { adim = i; isaretle(i); parcaYaz(i); }
      for (const n of [1, 2, 3]) if (once < n - 0.04 && t >= n - 0.04) motor?.parlat(n); // oturan parca bir an parlar
    };
    const ciz = (simdi) => {
      kare = 0; if (!kuran) return;
      const fark = hedef - kuran.t; if (Math.abs(fark) < 0.004) return isle(hedef);
      isle(kuran.t + fark * (1 - Math.exp(-6 * Math.min(0.05, Math.max(0, simdi - son) / 1000)))); son = simdi; kare = requestAnimationFrame(ciz);
    };
    const git = (t) => { hedef = t; if (!kare) { son = performance.now(); kare = requestAnimationFrame(ciz); } };
    const kaydi = () => {
      const q = yol(), sicrama = q - onceki > 0.8 && onceki > -9; onceki = q;
      if (q < 0) atladi = false; else if (sicrama && !kuran) atladi = true; // dogrudan buraya gelindiyse oldugu gibi kalir
      if (!kuran) { if (atladi || q < -0.35 || q > 0.6) return; kuran = { t: 0 }; canli.setAttribute('aria-live', 'off'); isle(0); isaretle(0); }
      git(aralik.reduce((t, [a, b]) => t + Math.min(1, Math.max(0, (q - a) / (b - a))), 0));
      clearTimeout(dur); dur = setTimeout(() => kuran && git(Math.round(hedef)), 200); // durunca parca havada kalmaz
    };
    const devral = () => {
      removeEventListener('scroll', kaydi); clearTimeout(dur); cancelAnimationFrame(kare); canli.setAttribute('aria-live', 'polite');
      if (!kuran) return; const i = Math.round(hedef); kuran = null; sec(i, { kaydet: false });
    };
    addEventListener('scroll', kaydi, { passive: true }); onceki = yol();
    kok.addEventListener('pointerdown', (e) => { if (e.pointerType !== 'touch' && e.target.closest('button, input, [data-kap]')) devral(); }, true); // parmak sayfayi kaydiriyor da olabilir
    surgu.addEventListener('input', () => devral(), true);
    kap.addEventListener('pointerup', () => devral()); // parmakla cevirme; sayfa kaydirmada bu olay gelmez
    kok.addEventListener('click', (e) => { if (e.target.closest('button')) devral(); }, true);
    kok.addEventListener('focusin', () => devral()); addEventListener('mine:adim', devral, true);
  }

  async function baslat() {
    try {
      const { motorKur } = await import('./sahne3d.js');
      motor = await motorKur(kap, poster, { adim, sade: az(), parcaSecildi: (i) => { parcaYaz(i); motor.parlat(i); } });
      kap.removeEventListener('pointerdown', biriktir); kap.removeEventListener('pointermove', biriktir);
      kuran ? motor.ilerle(kuran.t, true) : motor.ilerle(adim); motor.ayir(ayrik); motor.cevir(biriken.x, biriken.y); if (biriken.zum !== 1) motor.yakinlas(biriken.zum); kok.motor = motor;
      kok.dispatchEvent(new CustomEvent('motor-hazir'));
    } catch (e) { kap.classList.add('duz'); console.warn('3D acilamadi, gorseller kullaniliyor.', e); }
  }
  Promise.all([yakin(kap, '300px'), ilgi()]).then(() => { poster.querySelectorAll('[hidden]').forEach((g) => (g.hidden = false)); baslat(); });
}
