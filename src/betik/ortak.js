// Kucuk yardimcilar
// 3D dosyalari ancak ziyaretci dokununca, kaydirinca ya da fareyi oynatinca ve bolum yakinken iner
export const ilgi = () => new Promise((tamam) => ['pointermove', 'pointerdown', 'touchstart', 'keydown', 'scroll'].forEach((o) => addEventListener(o, tamam, { once: true, passive: true })));
export const yakin = (e, pay) => new Promise((tamam) => { const izle = new IntersectionObserver(([k]) => { if (k.isIntersecting) { izle.disconnect(); tamam(); } }, { rootMargin: pay }); izle.observe(e); });
export const az = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
export const oku = (a) => { try { return localStorage.getItem(a); } catch { return null; } };
export const yaz = (a, v) => { try { v === null ? localStorage.removeItem(a) : localStorage.setItem(a, v); } catch { /* gizli pencere */ } };
