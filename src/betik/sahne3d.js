// 3D sahnenin motoru: cizim, cevirme, tasima, yakinlastirma, adimlar ve parcalara ayirma.
import * as THREE from 'three';
import { malzemeler, vidaYap, araParcaYap, kronYukle, ceneYap, studyo, yumusat } from './parcalar.js';

const sinir = (x, a, b) => Math.min(b, Math.max(a, x));
const UZAKLIK = 112.7;      // kamera uzakligi (mm); posterlerle ayni bakis
const POSTER_EN = 36.33;    // posterin genisligi kac milimetreye denk
const KAY_X = -0.0305, KAY_Y = 0.24; // posterin kirpilmis kenari icin kaydirma
const ORTA = new THREE.Vector3(0, 1.5, -2);
const ILK = { yaw: 0.32, egim: 0.2, zum: 1, x: 0, y: 0 };
const PARCA = ['cene', 'vida', 'ara', 'kron'];

// uzun isi parcalara bol: arada tarayici dokunmaya ve kaydirmaya yanit verebilsin
const nefes = () => (globalThis.scheduler?.yield ? scheduler.yield() : new Promise((r) => setTimeout(r)));

export async function motorKur(kap, poster, { adim, sade, parcaSecildi }) {
  const cizici = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
  cizici.setPixelRatio(Math.min(devicePixelRatio, 2));
  cizici.setClearColor(0, 0);
  cizici.toneMapping = THREE.ACESFilmicToneMapping;
  await nefes();
  const sahne = new THREE.Scene(); sahne.environment = studyo(cizici); await nefes();
  const isik = new THREE.DirectionalLight('#fff1de', 1.5); isik.position.set(-8, 12, 9); sahne.add(isik);
  const kamera = new THREE.PerspectiveCamera(22, 1, 10, 400);

  const mat = malzemeler(), mil = new THREE.Group(), icerik = new THREE.Group();
  icerik.position.copy(ORTA).negate(); mil.add(icerik); mil.position.copy(ORTA); sahne.add(mil);
  const kronAl = await kronYukle(kap.dataset.model);
  const komsu = mat.porselen.clone();
  const cene = ceneYap(); await nefes();
  for (const yon of [-1, 1]) { const k = kronAl(komsu); k.position.set(yon * 11.6, 1.2, 0); k.rotation.y = yon < 0 ? 2.6 : 0.4; k.scale.setScalar(0.98); cene.add(k); }
  const vida = vidaYap(mat); await nefes();
  const ara = araParcaYap(mat), kron = kronAl(mat.porselen);
  icerik.add(cene, vida, ara, kron); await nefes();
  const malzeme = { vida: mat.titanyum, ara: mat.altin, kron: mat.porselen };
  for (const m of Object.values(malzeme)) m.emissive = new THREE.Color(getComputedStyle(document.documentElement).getPropertyValue('--bronz').trim()), (m.emissiveIntensity = 0);

  // simdiki durum ve hedef; her karede hedefe yumusakca yaklasir
  const d = { t: adim, ayrik: 0, ...ILK }, h = { ...d };
  let parla = null, parlaGuc = 0, igneli = null, gorunur = true, kare = 0, son = 0;

  function yerlestir() {
    const p = [0, 1, 2].map((i) => yumusat(0, 1, Math.max(sinir(d.t - i, 0, 1), d.ayrik)));
    vida.position.y = (1 - p[0]) * 13 + d.ayrik * 2.4; vida.rotation.y = -(1 - p[0]) * Math.PI * 6;
    ara.position.y = (1 - p[1]) * 8 + d.ayrik * 4.6; ara.rotation.y = (1 - p[1]) * -1.6;
    kron.position.y = 1.35 + (1 - p[2]) * 8 + d.ayrik * 9.6;
    [vida, ara, kron].forEach((o, i) => { o.visible = p[i] > 0.015; o.scale.setScalar(0.7 + 0.3 * yumusat(0, 0.25, p[i])); });
    on.visible = onGuc > 0.01;
    for (const o of on.children) o.material.opacity = onGuc * o.material.userData.saydam * (o.material.side === THREE.BackSide ? 1 : 1 - 0.45 * yakin());
    const { olcek, x, y } = sigdir();
    mil.rotation.y = d.yaw;
    kamera.position.set(ORTA.x, ORTA.y + Math.sin(d.egim) * UZAKLIK, ORTA.z + Math.cos(d.egim) * UZAKLIK);
    kamera.up.set(0, 1, 0); kamera.lookAt(ORTA); kamera.zoom = d.zum * olcek;
    kamera.setViewOffset(en, boy, kayX - d.x - x - tasX, kayY - d.y - y - tasY, tuvalEn, tuvalBoy);
  }

  // ---------- sigdirma: cevrilen model sahneden tasmasin ----------
  // Modelin dis noktalari bir kez secilir; her karede ekrandaki sinirlari bulunup gerekirse biraz kucultulur.
  // Acilis durusunda hicbir sey degismez, model tasarimdaki yerinde kalir.
  mil.updateMatrixWorld(true);
  const on = cene.userData.on; const kronY = kron.position.y; let onGuc = 0, onAcik = false;
  const yakin = () => yumusat(1.15, 1.9, d.zum); // yakindan bakan vidayi gormek ister: on yari daha gec belirir ve daha saydam olur
  const uclar = [[cene, on], [kron], [on]].map(([grup, haric]) => {
    const yon = Array.from({ length: 60 }, (_, i) => { const y = 1 - (2 * i + 1) / 60, r = Math.sqrt(1 - y * y), a = i * 2.39996; return { x: Math.cos(a) * r, y, z: Math.sin(a) * r, uzak: -1e9, n: null }; });
    const v = new THREE.Vector3(), ters = icerik.matrixWorld.clone().invert(), m = new THREE.Matrix4();
    grup.traverse((o) => {
      if (!o.isMesh || o.parent === haric || o.material.side === THREE.BackSide) return; const p = o.geometry.attributes.position; m.multiplyMatrices(ters, o.matrixWorld);
      for (let i = 0; i < p.count; i += 2) { v.fromBufferAttribute(p, i).applyMatrix4(m); for (const y of yon) { const u = v.x * y.x + v.y * y.y + v.z * y.z; if (u > y.uzak) { y.uzak = u; y.n = v.clone(); } } }
    });
    return yon.map((y) => y.n.sub(ORTA));
  });
  await nefes();
  function sinirlar(yaw, egim, zum, kayma, onu = 0) {
    const cy = Math.cos(yaw), sy = Math.sin(yaw), ce = Math.cos(egim), se = Math.sin(egim), b = [1e9, -1e9, 1e9, -1e9];
    const isle = (n, ek) => {
      const X = n.x * cy + n.z * sy, Z = n.z * cy - n.x * sy, Y = n.y + ek, k = (odak * zum) / (UZAKLIK - Y * se - Z * ce), px = X * k, py = -(Y * ce - Z * se) * k;
      if (px < b[0]) b[0] = px; if (px > b[1]) b[1] = px; if (py < b[2]) b[2] = py; if (py > b[3]) b[3] = py;
    };
    uclar[0].forEach((n) => isle(n, 0));
    if (onu > 0.01) { const c = [...b]; uclar[2].forEach((n) => isle(n, 0)); for (let i = 0; i < 4; i++) b[i] = c[i] + (b[i] - c[i]) * onu; }
    if (d.ayrik > 0.01) uclar[1].forEach((n) => isle(n, 1.35 - kronY + 9.6 * d.ayrik));
    b[0] += en / 2 - kayX; b[1] += en / 2 - kayX; b[2] += boy / 2 - kayY + kayma; b[3] += boy / 2 - kayY + kayma; return b;
  }
  function sigdir() {
    const zum = 1 + (ayrikDurus.zum - 1) * d.ayrik, kayma = ayrikDurus.y * d.ayrik, ilk = sinirlar(ILK.yaw, ILK.egim, zum, kayma), b = sinirlar(d.yaw, d.egim, zum, kayma, onGuc);
    const A = [Math.min(8, ilk[0]), Math.max(en - 8, ilk[1]), Math.min(ustPay, ilk[2]), Math.max(boy - altPay, ilk[3])]; // izin verilen alan
    const olcek = Math.min(1, (A[1] - A[0]) / (b[1] - b[0]), (A[3] - A[2]) / (b[3] - b[2])), mx = en / 2 - kayX, my = boy / 2 - kayY + kayma;
    const c = [mx + (b[0] - mx) * olcek, mx + (b[1] - mx) * olcek, my + (b[2] - my) * olcek, my + (b[3] - my) * olcek];
    const guc = 1 - yumusat(1, 1.7, d.zum / zum); // yakinlastirinca serbest birak
    return { olcek, x: guc * (Math.max(0, A[0] - c[0]) - Math.max(0, c[1] - A[1])), y: guc * (Math.max(0, A[2] - c[2]) - Math.max(0, c[3] - A[3])) };
  }

  let en = 1, boy = 1, kayX = 0, kayY = 0, posterEn = 1, odak = 1, ustPay = 8, altPay = 8, tasX = 0, tasY = 0, tuvalEn = 1, tuvalBoy = 1, ayrikDurus = { zum: 1, x: 0, y: 0 };
  function olcule() {
    const k = kap.getBoundingClientRect(), r = poster.querySelector('img').getBoundingClientRect();
    if (!k.width || !r.width) return;
    en = k.width; boy = k.height; posterEn = r.width;
    const t = cizici.domElement; tasX = -t.offsetLeft; tasY = -t.offsetTop; tuvalEn = t.offsetWidth; tuvalBoy = t.offsetHeight; cizici.setSize(tuvalEn, tuvalBoy, false);
    const st = getComputedStyle(kap), oku = (a) => parseFloat(st.getPropertyValue(a)) || 0; ustPay = Math.max(8, oku('--ust')); altPay = Math.max(8, oku('--alt'));
    const mmPiksel = POSTER_EN / r.width;
    odak = UZAKLIK / mmPiksel; kamera.aspect = en / boy; kamera.fov = THREE.MathUtils.radToDeg(2 * Math.atan((boy * mmPiksel) / 2 / UZAKLIK));
    // posterin ortasi ile sahnenin ortasi cakissin
    kayX = k.left + en / 2 - (r.left + r.width / 2); kayY = k.top + boy / 2 - (r.top + r.height / 2) + r.height * KAY_Y; kayX += r.width * KAY_X;
    ayrikDurus = ayrikBakis(); if (h.ayrik) Object.assign(h, ayrikDurus);
    iste();
  }
  // parcalar ayrilinca hepsi, ustteki dugmelerle alttaki surgunun arasina sigsin
  function ayrikBakis() {
    const ust = ustPay > 8 ? ustPay : 0, alt = altPay > 8 ? altPay : 0;
    const zum = Math.min(0.92, (boy - ust - alt - 16) / (posterEn * 0.985));
    return { zum, x: 0, y: kayY + (ust - alt) / 2 - posterEn * zum * 0.0424 };
  }

  const igne = kap.querySelector('[data-igne]'), nokta = new THREE.Vector3();
  function igneYerlestir() {
    const o = { vida, ara, kron, cene }[igneli];
    igne.hidden = !o || !o.visible || !kap.classList.contains('hazir'); if (igne.hidden) return;
    nokta.set(igneli === 'cene' ? 0 : 1.9, { vida: -3, ara: 2.6, kron: 4.5, cene: 1.6 }[igneli], igneli === 'cene' ? 0 : 1);
    nokta.applyMatrix4(igneli === 'cene' ? cene.matrixWorld : new THREE.Matrix4().makeTranslation(0, o.position.y, 0).premultiply(icerik.matrixWorld)).project(kamera);
    igne.style.translate = `${sinir((nokta.x + 1) / 2 * tuvalEn - tasX + 26, 34, en - igne.offsetWidth - 8)}px ${sinir((1 - nokta.y) / 2 * tuvalBoy - tasY - 16, 8, boy - 40)}px`;
  }

  function ciz(simdi) {
    kare = 0;
    const dt = Math.min(0.05, Math.max(0, simdi - son) / 1000); son = simdi;
    let suruyor = false;
    for (const a of Object.keys(h)) {
      const hiz = a === 't' || a === 'ayrik' ? 4.2 : 11, fark = h[a] - d[a];
      if (sade || Math.abs(fark) < 0.0008) d[a] = h[a];
      else { d[a] += fark * (1 - Math.exp(-hiz * dt)); suruyor = true; }
    }
    // yandan ya da ustten bakilinca cenenin on yarisi belirir; iki esik ayri oldugu icin sinirda titremez
    const gec = 0.34 * yakin(); onAcik = Math.cos(d.yaw) < (onAcik ? 0.72 : 0.66) - gec || Math.cos(d.egim) < (onAcik ? 0.8 : 0.72) - gec;
    const onFark = onAcik - onGuc; if (sade || Math.abs(onFark) < 0.004) onGuc = +onAcik; else { onGuc += onFark * (1 - Math.exp(-8 * dt)); suruyor = true; }
    if (parlaGuc > 0) { parlaGuc = Math.max(0, parlaGuc - dt * 1.3); malzeme[parla].emissiveIntensity = Math.sin(parlaGuc * Math.PI) * 0.55; suruyor = true; }
    yerlestir(); cizici.render(sahne, kamera); igneYerlestir();
    if (suruyor) iste();
  }
  const iste = () => { if (!kare && gorunur) { if (performance.now() - son > 100) son = performance.now(); kare = requestAnimationFrame(ciz); } };

  // ---------- el ve fare ----------
  const parmak = new Map(); let bas = null, yol = 0, aralik = 0;
  const sinirla = () => { h.egim = sinir(h.egim, -0.25, 1.25); h.zum = sinir(h.zum, 0.65, 4.5); const s = Math.max(0, h.zum - 0.75) * 0.42; h.x = sinir(h.x, -en * s, en * s); h.y = sinir(h.y, -boy * s, boy * s); };
  const uygula = () => { sinirla(); iste(); };
  kap.addEventListener('pointerdown', (e) => {
    if (e.target.closest('button')) return;
    parmak.set(e.pointerId, [e.clientX, e.clientY]);
    if (parmak.size === 1) { bas = [e.clientX, e.clientY]; yol = 0; } else yol = 99;
    kap.setPointerCapture(e.pointerId); aralik = 0;
  });
  kap.addEventListener('pointermove', (e) => {
    const once = parmak.get(e.pointerId); if (!once) return;
    const dx = e.clientX - once[0], dy = e.clientY - once[1]; parmak.set(e.pointerId, [e.clientX, e.clientY]); yol += Math.hypot(dx, dy);
    if (parmak.size === 2) { // iki parmak: yakinlastir ve tasi
      const [a, b] = [...parmak.values()], u = Math.hypot(a[0] - b[0], a[1] - b[1]);
      if (aralik) h.zum *= u / aralik; aralik = u; h.x += dx / 2; h.y += dy / 2; d.x = h.x; d.y = h.y;
    } else if (e.buttons === 2 || e.shiftKey) { h.x += dx; h.y += dy; } // sag tus: tasi
    else { h.yaw += dx * 0.0075; h.egim += dy * 0.006; }
    uygula();
  });
  const birak = (e) => {
    if (!parmak.delete(e.pointerId)) return; aralik = 0;
    if (e.type === 'pointerup' && yol < 7 && bas) { const p = parcaBul(e.clientX, e.clientY); if (p) parcaSecildi(PARCA.indexOf(p)); }
  };
  kap.addEventListener('pointerup', birak); kap.addEventListener('pointercancel', birak);
  kap.addEventListener('contextmenu', (e) => e.preventDefault());
  kap.addEventListener('touchmove', (e) => { if (e.touches.length > 1) e.preventDefault(); }, { passive: false });
  // teker yalnizca sahneye tiklandiktan sonra (veya Ctrl ile) yakinlastirir; sayfa kaydirma bozulmaz
  kap.addEventListener('wheel', (e) => {
    if (!e.ctrlKey && document.activeElement !== kap) return;
    const yeni = sinir(h.zum * Math.exp(-e.deltaY * 0.0014), 0.65, 4.5);
    if (!e.ctrlKey && yeni === h.zum) return;
    e.preventDefault(); h.zum = yeni; uygula();
  }, { passive: false });
  kap.addEventListener('dblclick', () => { Object.assign(h, ILK); iste(); });
  kap.addEventListener('keydown', (e) => {
    const is = { ArrowLeft: () => (h.yaw -= 0.22), ArrowRight: () => (h.yaw += 0.22), ArrowUp: () => (h.egim -= 0.14), ArrowDown: () => (h.egim += 0.14), '+': () => (h.zum *= 1.25), '=': () => (h.zum *= 1.25), '-': () => (h.zum /= 1.25), 0: () => Object.assign(h, ILK) }[e.key];
    if (is && e.target === kap) { e.preventDefault(); is(); uygula(); }
  });

  const isin = new THREE.Raycaster(), f = new THREE.Vector2();
  function parcaBul(x, y) {
    const k = kap.getBoundingClientRect(); f.set(((x - k.left + tasX) / tuvalEn) * 2 - 1, 1 - ((y - k.top + tasY) / tuvalBoy) * 2);
    isin.setFromCamera(f, kamera);
    let o = isin.intersectObjects([cene, vida, ara, kron].filter((n) => n.visible), true)[0]?.object;
    while (o && !PARCA.includes(o.name)) o = o.parent;
    return o === kron ? 'kron' : o && (o.name === 'kron' ? 'cene' : o.name);
  }

  new IntersectionObserver(([e]) => { gorunur = e.isIntersecting; iste(); }).observe(kap);
  kap.prepend(cizici.domElement); cizici.domElement.setAttribute('aria-hidden', 'true');
  new ResizeObserver(olcule).observe(kap); olcule();
  yerlestir(); await cizici.compileAsync(sahne, kamera);
  cizici.render(sahne, kamera); kap.classList.add('hazir'); iste();

  return {
    ilerle(t, hemen) { h.t = t; if (hemen) d.t = t; iste(); },
    ayir(v) { h.ayrik = v ? 1 : 0; Object.assign(h, v ? ayrikDurus : { zum: 1, x: 0, y: 0 }); iste(); },
    cevir(x, y) { if (x || y) { h.yaw += x * 0.0075; h.egim += y * 0.006; uygula(); } },
    yakinlas(k) { h.zum *= k; uygula(); },
    parlat(i) { const ad = PARCA[i]; if (!malzeme[ad] || sade) return; for (const m of Object.values(malzeme)) m.emissiveIntensity = 0; parla = ad; parlaGuc = 1; iste(); },
    igne(i) { igneli = i === null ? null : PARCA[i]; iste(); },
    _ciz: () => { cizici.render(sahne, kamera); return cizici.domElement; }, durum: d,
  };
}
