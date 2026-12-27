// Acilistaki implantin canli hali: fareye doner, elle cevrilir, sayfa kaydikca parcalari birlesir.
// Ilk karesi sayfadaki gorselle ayni acidadir; bu yuzden gorselin yerini fark edilmeden alir.
import * as THREE from 'three';
import { malzemeler, vidaYap, araParcaYap, kronYukle, studyo, yumusat } from './parcalar.js';

const YAT = -0.24, DON = 0.45, EGIM = 0.24, ACIK = 0.5; // gorselin cekildigi durus
const nefes = () => (globalThis.scheduler?.yield ? scheduler.yield() : new Promise((r) => setTimeout(r)));

export async function acilisKur(kap) {
  const gorsel = kap.querySelector('img'), giris = kap.parentElement;
  await nefes(); const cizici = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
  cizici.setClearColor(0, 0); cizici.toneMapping = THREE.ACESFilmicToneMapping; cizici.toneMappingExposure = 0.98;
  let netlik = Math.min(devicePixelRatio, 1.75); cizici.setPixelRatio(netlik); await nefes();
  const sahne = new THREE.Scene(); sahne.environment = studyo(cizici); await nefes();
  const isik = new THREE.DirectionalLight('#fff1de', 1.5); isik.position.set(-8, 12, 9); sahne.add(isik);

  const mat = malzemeler(), don = new THREE.Group(), yat = new THREE.Group(); yat.add(don); sahne.add(yat);
  const kron = (await kronYukle(kap.dataset.model))(mat.porselen), vida = vidaYap(mat); await nefes();
  const ara = araParcaYap(mat); don.add(vida, ara, kron);
  const ac = (a) => { vida.position.y = -a * 1.2; ara.position.y = a * 3.6; kron.position.y = 1.35 + a * 8.2; };
  ac(ACIK); don.rotation.y = DON; yat.rotation.z = YAT; yat.updateMatrixWorld(true);

  // gorselle ayni kamera (1500 x 1800 cekim, 22 derece)
  const kutu = new THREE.Box3().setFromObject(yat), m = kutu.getCenter(new THREE.Vector3()), o = kutu.getSize(new THREE.Vector3());
  const f = Math.tan(THREE.MathUtils.degToRad(11)), uzak = Math.max((o.y * 1.1) / (2 * f), (Math.hypot(o.x, o.z) * 1.1) / (2 * f * (1500 / 1800))) + o.z / 2;
  const kamera = new THREE.PerspectiveCamera(22, 1, 1, 400);
  const bak = (e) => { kamera.position.set(m.x, m.y + Math.sin(e) * uzak, m.z + Math.cos(e) * uzak); kamera.lookAt(m); };
  bak(EGIM); kamera.updateMatrixWorld(true);

  // gorselin dort kenari = bu durustaki noktalarin en dis sinirlari
  const s = [9, -9, 9, -9], n = new THREE.Vector3(), M = new THREE.Matrix4();
  yat.traverse((g) => {
    if (!g.isMesh) return;
    M.multiplyMatrices(kamera.matrixWorldInverse, g.matrixWorld);
    const p = g.geometry.attributes.position;
    for (let i = 0; i < p.count; i += 1) { n.fromBufferAttribute(p, i).applyMatrix4(M); const x = n.x / -n.z, y = n.y / -n.z; if (x < s[0]) s[0] = x; if (x > s[1]) s[1] = x; if (y < s[2]) s[2] = y; if (y > s[3]) s[3] = y; }
  });
  await nefes();

  const tuval = cizici.domElement; tuval.setAttribute('aria-hidden', 'true'); kap.append(tuval);
  function olcule() {
    const en = tuval.clientWidth, boy = tuval.clientHeight; if (!en || !gorsel.offsetWidth) return;
    cizici.setSize(en, boy, false);
    const olcek = gorsel.offsetWidth / (s[1] - s[0]); // bir birim kac piksel
    kamera.aspect = en / boy; kamera.fov = THREE.MathUtils.radToDeg(2 * Math.atan(boy / 2 / olcek));
    const mx = -tuval.offsetLeft - s[0] * olcek, my = -tuval.offsetTop + s[3] * olcek; // bakis ekseninin tuvaldeki yeri
    kamera.setViewOffset(en, boy, en / 2 - mx, boy / 2 - my, en, boy);
  }
  new ResizeObserver(olcule).observe(kap); olcule();

  // ---------- hareket ----------
  const fare = { x: 0, y: 0 }, d = { x: 0, y: 0, p: 0, don: 0, egim: 0 }, el = { don: 0, egim: 0, hiz: 0 };
  let tutan = null, birakildi = 0, bas = 0, son = 0, kare = 0, gorunur = true, yavas = 0, yazilan = 0;
  addEventListener('pointermove', (e) => {
    const k = kap.getBoundingClientRect();
    if (e.pointerType === 'mouse') fare.x = Math.max(-1, Math.min(1, (e.clientX - k.x - k.width / 2) / (innerWidth * 0.55))), fare.y = Math.max(-1, Math.min(1, (e.clientY - k.y - k.height / 2) / innerHeight));
    if (tutan && tutan.id === e.pointerId) { const dx = e.clientX - tutan.x; el.don += dx * 0.009; el.hiz = dx * 0.009; el.egim = Math.max(-0.5, Math.min(0.6, el.egim + (e.clientY - tutan.y) * 0.005)); tutan.x = e.clientX; tutan.y = e.clientY; }
  }, { passive: true });
  kap.addEventListener('pointerdown', (e) => { if (e.button) return; e.preventDefault(); tutan = { id: e.pointerId, x: e.clientX, y: e.clientY }; el.hiz = 0; kap.setPointerCapture(e.pointerId); kap.classList.add('tutuldu'); });
  const birak = () => { if (!tutan) return; tutan = null; birakildi = performance.now(); kap.classList.remove('tutuldu'); };
  kap.addEventListener('pointerup', birak); kap.addEventListener('pointercancel', birak);

  function ciz(simdi) {
    kare = 0; bas ||= simdi; const ham = simdi - (son || simdi), dt = Math.min(0.05, ham / 1000); son = simdi;
    // zorlanan bilgisayarda netligi dusur, akiciligi koru
    if (ham > 30 && ham < 400) { if (++yavas > 40 && netlik > 1) { netlik = 1; cizici.setPixelRatio(1); olcule(); } } else if (yavas > 0) yavas -= 0.5;
    const z = (simdi - bas) / 1000, uyan = yumusat(0.2, 1.8, z), y = (h) => 1 - Math.exp(-h * dt);
    d.x += (fare.x - d.x) * y(4); d.y += (fare.y - d.y) * y(4);
    d.p += (Math.min(1, Math.max(0, scrollY / Math.min(420, innerHeight * 0.44))) - d.p) * y(7);
    if (!tutan) { // birakinca biraz doner, sonra eski durusuna yumusakca gelir
      el.don += el.hiz; el.hiz *= Math.exp(-3.2 * dt);
      if (simdi - birakildi > 900) { const tur = Math.round(el.don / (Math.PI * 2)) * Math.PI * 2; el.don += (tur - el.don) * y(1.6); el.egim += -el.egim * y(1.6); }
    }
    d.don += (el.don - d.don) * y(14); d.egim += (el.egim - d.egim) * y(14);
    const p = yumusat(0, 1, d.p), a = (ACIK + Math.sin(z * 0.9) * 0.03 * uyan) * (1 - p);
    ac(a); vida.rotation.y = -p * Math.PI * 1.5;
    don.rotation.y = DON + uyan * (d.x * 0.6 + Math.sin(z * 0.55) * 0.07) + p * 1.1 + d.don;
    yat.rotation.z = YAT * (1 - p * 0.75) + uyan * Math.sin(z * 0.7) * 0.012;
    if (Math.abs(p - yazilan) > 0.003) { yazilan = p; giris.style.setProperty('--birles', p.toFixed(3)); } // yazilarin cizgileri parcalarla birlikte cekilir
    bak(EGIM + uyan * d.y * 0.2 + d.egim);
    cizici.render(sahne, kamera); iste();
  }
  const iste = () => { if (!kare && gorunur && !document.hidden) kare = requestAnimationFrame(ciz); };
  new IntersectionObserver(([e]) => { gorunur = e.isIntersecting; son = 0; iste(); }).observe(kap);
  document.addEventListener('visibilitychange', () => { son = 0; iste(); });

  await cizici.compileAsync(sahne, kamera); cizici.render(sahne, kamera);
  kap.classList.add('canli'); iste();
  return { d, el };
}
