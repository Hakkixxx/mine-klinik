// Randevu formu: yazarken bicimlendirir, gonderirken denetler. Bilgi hicbir yere gonderilmez.
const form = document.getElementById('randevu-formu'), tamam = document.getElementById('tamam');
const ozet = form.querySelector('[role=alert]');
const { ad, tel, onay } = form.elements;

const rakam = () => tel.value.replace(/\D/g, '').replace(/^90(?=5)/, '0').replace(/^5/, '05').slice(0, 11);
tel.addEventListener('input', () => { // 05321234567 -> 0532 123 45 67
  const sonda = tel.selectionStart === tel.value.length; if (!sonda) return;
  tel.value = [[0, 4], [4, 7], [7, 9], [9, 11]].map(([a, b]) => rakam().slice(a, b)).filter(Boolean).join(' ');
});

const kural = new Map([
  [ad, () => ad.value.trim().split(/\s+/).filter((s) => s.length > 1).length >= 2],
  [tel, () => /^0\d{10}$/.test(rakam())],
  [onay, () => onay.checked],
]);
function denetle(alan) {
  const iyi = kural.get(alan)(), hata = document.getElementById(`${alan.id}-hata`);
  hata.textContent = iyi ? '' : hata.dataset.hata; iyi ? alan.removeAttribute('aria-invalid') : alan.setAttribute('aria-invalid', 'true');
  return iyi;
}
for (const alan of kural.keys()) {
  alan.addEventListener('blur', () => { if (alan.type !== 'checkbox' && alan.value) denetle(alan); });
  alan.addEventListener(alan.type === 'checkbox' ? 'change' : 'input', () => { if (alan.hasAttribute('aria-invalid') && kural.get(alan)()) { denetle(alan); if (!form.querySelector('[aria-invalid]')) ozet.textContent = ''; } });
}

form.addEventListener('submit', (e) => {
  e.preventDefault();
  const hatali = [...kural.keys()].filter((a) => !denetle(a));
  ozet.textContent = hatali.length ? ozet.dataset.ozet : '';
  if (hatali.length) return hatali[0].focus();
  const v = new FormData(form);
  tamam.querySelector('[data-tamam-metni]').textContent = tamam.dataset.metin.replace('{ad}', v.get('ad').trim()).replace('{gun}', v.get('gun')).replace('{saat}', v.get('saat'));
  form.hidden = true; tamam.hidden = false; tamam.focus({ preventScroll: true }); tamam.scrollIntoView({ block: 'center' });
});
form.addEventListener('reset', () => { form.querySelectorAll('.hata').forEach((h) => (h.textContent = '')); form.querySelectorAll('[aria-invalid]').forEach((a) => a.removeAttribute('aria-invalid')); });
tamam.querySelector('.yeni').addEventListener('click', () => { form.reset(); tamam.hidden = true; form.hidden = false; ad.focus(); });

// aramadan "igne beni tedirgin ediyor" ile gelindiyse secenek isaretli gelir
const cekinceSec = (i) => { const c = form.querySelectorAll('[name=cekince]')[i]; if (c) c.checked = true; };
const q = new URLSearchParams(location.search).get('cekince'); if (q) cekinceSec(+q);
addEventListener('mine:cekince', (e) => cekinceSec(e.detail));

// telefonda secili gun ve saat ortada baslar
document.querySelectorAll('[data-serit-secim]').forEach((s) => { const o = s.children[1]; s.scrollLeft = o.offsetLeft - s.children[0].offsetLeft; });
