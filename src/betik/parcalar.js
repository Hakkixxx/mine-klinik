// Implantin parcalari. Olculer milimetre: vida 11,5 mm, dis araligi 1,02 mm.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';

export const yumusat = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

export const malzemeler = () => ({
  titanyum: new THREE.MeshStandardMaterial({ color: '#b7b1a6', metalness: 1, roughness: 0.34, side: THREE.DoubleSide }),
  altin: new THREE.MeshStandardMaterial({ color: '#c99a62', metalness: 1, roughness: 0.26, side: THREE.DoubleSide }),
  porselen: new THREE.MeshPhysicalMaterial({ color: '#f1e9da', roughness: 0.3, clearcoat: 0.55, clearcoatRoughness: 0.18 }),
});

// Vida: sarmal disli, uca dogru daralan govde. y=0 ust yuzey, asagi dogru uzar.
export function vidaYap(mat, satir = 420, dilim = 72) {
  const L = 11.5, tur = Math.PI * 2, pos = [], idx = [];
  for (let i = 0; i <= satir; i++) {
    const t = i / satir, y = t * L;
    const uc = yumusat(0.93, 1, t);
    const govde = (2.0 - 0.62 * yumusat(0.12, 1, t)) * Math.sqrt(Math.max(0, 1 - uc * uc));
    const mikro = yumusat(0.05, 0.07, t) * (1 - yumusat(0.19, 0.21, t));
    const ana = yumusat(0.22, 0.27, t) * (1 - yumusat(0.9, 0.97, t));
    const oluk = yumusat(0.7, 0.86, t);
    for (let j = 0; j <= dilim; j++) {
      const a = (j / dilim) * tur;
      const pm = ((y / 0.34 - a / tur) % 1 + 1) % 1;
      const p = ((y / 1.02 - a / tur) % 1 + 1) % 1;
      let r = govde + mikro * 0.09 * (1 - Math.abs(pm - 0.5) * 2);
      r += ana * 0.52 * yumusat(0.18, 0.44, p) * (1 - yumusat(0.56, 0.82, p));
      r -= oluk * 0.34 * yumusat(0.72, 0.98, Math.cos(a * 3 + y * 0.35)) * (govde / 1.4);
      r = Math.max(r, 0.001);
      pos.push(Math.cos(a) * r, -y, Math.sin(a) * r);
      if (i < satir && j < dilim) { const q = i * (dilim + 1) + j; idx.push(q, q + 1, q + dilim + 1, q + 1, q + dilim + 2, q + dilim + 1); }
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx); g.computeVertexNormals();
  const halka = new THREE.Shape(); halka.absarc(0, 0, 2.0, 0, tur);
  const delik = new THREE.Path();
  for (let i = 0; i <= 6; i++) { const a = (i / 6) * tur; delik[i ? 'lineTo' : 'moveTo'](Math.cos(a) * 1.28, Math.sin(a) * 1.28); }
  halka.holes.push(delik);
  const ust = new THREE.Mesh(new THREE.ShapeGeometry(halka, 48), mat.titanyum); ust.rotation.x = -Math.PI / 2;
  const ic = new THREE.Mesh(new THREE.CylinderGeometry(1.28, 1.05, 2.6, 6, 1, true), new THREE.MeshStandardMaterial({ color: '#6f6a62', metalness: 1, roughness: 0.5, side: THREE.BackSide }));
  ic.position.y = -1.3; ic.rotation.y = Math.PI / 6;
  const grup = new THREE.Group(); grup.name = 'vida';
  grup.add(new THREE.Mesh(g, mat.titanyum), ust, ic);
  return grup;
}

// Ara parca: altigen baglanti, bilezik, konik govde. y=0 vidaya oturan duzlem.
export function araParcaYap(mat) {
  const p = [[0.95, 0], [1.5, 0.02], [1.98, 0.22], [2.32, 0.75], [2.5, 1.3], [2.48, 1.5], [2.3, 1.62], [1.98, 1.72], [1.9, 1.95], [1.62, 4.7], [1.54, 5.0], [1.38, 5.14], [0.72, 5.18], [0.7, 4.3], [0, 4.3]].map((v) => new THREE.Vector2(...v));
  const g = new THREE.LatheGeometry([p[0], ...new THREE.SplineCurve(p.slice(1, 8)).getPoints(28), ...p.slice(8)], 80);
  const a = g.attributes.position;
  for (let i = 0; i < a.count; i++) if (a.getY(i) > 1.9 && a.getY(i) < 5.1 && a.getZ(i) > 1.28) a.setZ(i, 1.28); // donmeyi engelleyen duz yuzey
  g.computeVertexNormals();
  const alt = new THREE.Mesh(new THREE.CylinderGeometry(1.18, 0.98, 2.3, 6), mat.altin); alt.position.y = -1.1; alt.rotation.y = Math.PI / 6;
  const grup = new THREE.Group(); grup.name = 'ara';
  grup.add(new THREE.Mesh(g, mat.altin), alt);
  return grup;
}

// Kron: Tripo3D ile uretilen model. y=0 taban, genislik 10,4 mm.
export async function kronYukle(url) {
  const yukleyici = new GLTFLoader(); yukleyici.setMeshoptDecoder(MeshoptDecoder);
  const s = (await yukleyici.loadAsync(url)).scene;
  const b = new THREE.Box3().setFromObject(s), boy = b.getSize(new THREE.Vector3()), orta = b.getCenter(new THREE.Vector3());
  s.position.set(-orta.x, -b.min.y, -orta.z);
  const ic = new THREE.Group(); ic.add(s); ic.scale.setScalar(10.4 / Math.max(boy.x, boy.z));
  return (malzeme) => { // ayni modelden ortadaki ve komsu disler
    const k = ic.clone(); k.traverse((o) => { if (o.isMesh) o.material = malzeme; });
    const grup = new THREE.Group(); grup.name = 'kron'; grup.add(k); return grup;
  };
}

function kemikDokusu() {
  const n = 768, c = document.createElement('canvas'); c.width = c.height = n; const x = c.getContext('2d');
  let t = 7; const rnd = () => (t = (t * 16807) % 2147483647) / 2147483647;
  x.fillStyle = '#ecdcc0'; x.fillRect(0, 0, n, n); x.scale(0.75, 0.75);
  for (let i = 0; i < 2600; i++) {
    const r = 3 + rnd() * rnd() * 15, px = rnd() * 1024, py = rnd() * 1024;
    x.save(); x.translate(px, py); x.rotate(rnd() * 3.1); x.scale(1, 0.55 + rnd() * 0.45);
    x.beginPath(); x.arc(0, 0, r, 0, 7); x.fillStyle = `rgba(${172 + rnd() * 24 | 0},${132 + rnd() * 20 | 0},${98 + rnd() * 18 | 0},${0.28 + rnd() * 0.4})`; x.fill();
    x.lineWidth = 1.6; x.strokeStyle = 'rgba(255,246,226,.55)'; x.stroke(); x.restore();
  }
  const d = new THREE.CanvasTexture(c); d.colorSpace = THREE.SRGBColorSpace; d.wrapS = d.wrapT = THREE.RepeatWrapping; d.repeat.set(1 / 17, 1 / 17); d.anisotropy = 8; return d;
}

// Cene kesiti: kemik ve dis eti. Kesit duzlemi z=0, implant ekseni x=0.
// Kesitin onunde kalan yari ayri bir gruptur (userData.on): onden bakinca gizlidir, yana donunce belirir.
export function ceneYap() {
  const X = 17.5, D = 9.5, N = 96, grup = new THREE.Group(); grup.name = 'cene';
  const etUst = (x) => { const u = Math.abs(x); return 1.75 + 1.55 * Math.exp(-(((u - 5.9) / 1.35) ** 2)) - 0.15 * yumusat(12, 17, u); };
  const kemikUst = (x) => -0.55 + 0.75 * Math.exp(-(((Math.abs(x) - 5.9) / 1.7) ** 2));
  const xs = Array.from({ length: N + 1 }, (_, i) => -X + (2 * X * i) / N), geri = [...xs].reverse();
  const ayar = { depth: D, bevelEnabled: true, bevelSize: 0.35, bevelThickness: 0.35, bevelSegments: 4, curveSegments: 10 };
  const katman = (ust, alt) => { const s = new THREE.Shape(); s.moveTo(-X, kemikUst(-X)); xs.forEach((x) => s.lineTo(x, ust(x))); geri.forEach((x) => s.lineTo(x, alt(x))); return s; };
  const kemik = new THREE.Shape(); kemik.moveTo(-X, kemikUst(-X)); xs.forEach((x) => kemik.lineTo(x, kemikUst(x)));
  kemik.lineTo(X, -14.4); kemik.quadraticCurveTo(X, -16, X - 1.8, -16); kemik.lineTo(-X + 1.8, -16); kemik.quadraticCurveTo(-X, -16, -X, -14.4);
  const on = new THREE.Group(), F = 7; on.visible = false; grup.userData.on = on;
  const parca = (sekil, malzeme, ek = {}, saydam = 0.5) => {
    const m = new THREE.Mesh(new THREE.ExtrudeGeometry(sekil, { ...ayar, ...ek }), malzeme); m.position.z = -D - 0.35; grup.add(m);
    // ic duvar dolu, dis yuzey saydam: blok hacimli durur, icindeki vida yine secilir
    const g = new THREE.ExtrudeGeometry(sekil, { ...ayar, ...ek, depth: F });
    for (const [yuz, guc, sira] of [[THREE.BackSide, 0.94, 0], [THREE.FrontSide, saydam, 10]]) {
      const c = (malzeme[1] ?? malzeme).clone(); c.transparent = true; c.side = yuz; c.depthWrite = yuz === THREE.FrontSide; c.userData.saydam = guc;
      const o = new THREE.Mesh(g, c); o.position.z = -0.35; o.renderOrder = sira + on.children.length; o.raycast = () => {}; on.add(o); // tiklama icindeki parcaya gecer
    }
  };
  parca(kemik, [new THREE.MeshStandardMaterial({ map: kemikDokusu(), roughness: 0.85 }), new THREE.MeshStandardMaterial({ color: '#ead9bb', roughness: 0.7 })]);
  parca(katman(etUst, kemikUst), new THREE.MeshPhysicalMaterial({ color: '#d58878', roughness: 0.42, clearcoat: 0.35, clearcoatRoughness: 0.35 }), { bevelSize: 0.42, bevelThickness: 0.7, bevelSegments: 6 }, 0.72);
  parca(katman(kemikUst, (x) => kemikUst(x) - 1), new THREE.MeshStandardMaterial({ color: '#f3e7cf', roughness: 0.6 }), { bevelSize: 0.36, bevelThickness: 0.42 });
  grup.add(on); return grup;
}

// Yumusak kutu isiklardan kurulan studyo ortami
export function studyo(cizici) {
  const s = new THREE.Scene(); s.background = new THREE.Color('#6d675e');
  const kutu = (w, h, x, y, z, guc, renk = '#fff6ea') => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(renk).multiplyScalar(guc), side: THREE.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m); };
  kutu(7, 14, -11, 4, 5, 7); kutu(3, 14, 11, 2, 2, 5, '#ffe9d6'); kutu(12, 6, 0, 12, 0, 4.5);
  kutu(3, 12, 6, 0, -10, 3.2); kutu(6, 14, 4, 0, 13, 0.12, '#1F3D36'); kutu(20, 20, 0, -12, 0, 0.5, '#e9d9c4');
  const p = new THREE.PMREMGenerator(cizici), doku = p.fromScene(s, 0.025).texture; p.dispose(); return doku;
}
