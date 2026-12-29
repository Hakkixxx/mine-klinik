// Sayfanin kucuk hareketleri: canli implant, dis eti kenari, kayan secim. Az hareket isteyende calismaz.
import { az, ilgi, yakin } from './ortak.js';

// ---------- secili adimin zemini yeni secime kayar ----------
document.querySelectorAll('.adimlar, .serit-nav ul').forEach((liste) => {
  const olc = () => {
    const e = liste.querySelector('[aria-current]'); if (!e?.offsetWidth) return;
    for (const [ad, v] of [['x', e.offsetLeft], ['y', e.offsetTop], ['w', e.offsetWidth], ['h', e.offsetHeight]]) liste.style.setProperty(`--k${ad}`, `${v}px`);
  };
  olc(); liste.classList.add('kayar'); requestAnimationFrame(() => requestAnimationFrame(() => liste.classList.add('kaydi')));
  new MutationObserver(olc).observe(liste, { subtree: true, attributeFilter: ['aria-current'] }); new ResizeObserver(olc).observe(liste);
});

if (!az()) {
  // ---------- acilistaki implant canlanir (once ziyaretcinin istedigi is: menu, dugme) ----------
  const implant = document.querySelector('[data-implant]');
  if (implant && !navigator.connection?.saveData) Promise.all([yakin(implant, '0px'), ilgi()]).then(() => new Promise((t) => setTimeout(() => (window.requestIdleCallback ? requestIdleCallback(t, { timeout: 800 }) : t()), 150))).then(() => import('./acilis3d.js')).then((m) => m.acilisKur(implant)).catch((e) => console.warn('Acilis 3D yuklenemedi, gorsel kullaniliyor.', e));

  // ---------- dis eti kenari kaydirma hiziyla esner ----------
  const kenarlar = [...document.querySelectorAll('[data-dalga]')].map((p) => ({ p, n: +p.dataset.dalga, ilk: p.getAttribute('d') }));
  let esneme = 0, hiz = 0, y = scrollY, son = 0, kare = 0; const iz = []; // iz: son karelerin esnemesi, dalga ortadan kenara yayilir
  const ciz = (simdi) => {
    const dt = Math.min(0.032, Math.max(0, simdi - son) / 1000); son = simdi;
    hiz += (-210 * esneme - 11 * hiz) * dt; esneme = Math.max(-1.6, Math.min(1.2, esneme + hiz * dt)); iz.unshift(esneme); iz.length = Math.min(iz.length, 24);
    const bitti = Math.abs(esneme) < 0.004 && Math.abs(hiz) < 0.03 && iz.every((v) => Math.abs(v) < 0.01);
    for (const { p, n, ilk } of kenarlar) {
      if (!p.parentNode.checkVisibility()) continue; if (bitti) { p.setAttribute('d', ilk); continue; }
      const u = 1440 / n, al = (i) => iz[Math.min(iz.length - 1, Math.round(Math.abs(i - (n - 1) / 2) * 4))] ?? 0, tepe = (i) => 10.8 - al(i) * (al(i) > 0 ? 7 : -5);
      let d = `M0 54V${tepe(0)}`;
      for (let i = 0; i < n; i++) { const alt = 55 + al(i) * (al(i) > 0 ? 9 : 15); d += `C${i * u + u * 0.2} ${alt} ${i * u + u * 0.8} ${alt} ${(i + 1) * u} ${tepe(i + 1)}`; }
      p.setAttribute('d', d + 'V54Z');
    }
    kare = bitti ? 0 : requestAnimationFrame(ciz); if (bitti) iz.length = 0;
  };
  if (kenarlar.length) addEventListener('scroll', () => {
    const fark = Math.max(-90, Math.min(90, scrollY - y)); y = scrollY; if (scrollY > innerHeight * 1.6) return;
    hiz += fark * 0.17; if (!kare) { son = performance.now(); kare = requestAnimationFrame(ciz); }
  }, { passive: true });
}
