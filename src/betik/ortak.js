// Kucuk yardimcilar
export const az = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
export const oku = (a) => { try { return localStorage.getItem(a); } catch { return null; } };
export const yaz = (a, v) => { try { v === null ? localStorage.removeItem(a) : localStorage.setItem(a, v); } catch { /* gizli pencere */ } };
