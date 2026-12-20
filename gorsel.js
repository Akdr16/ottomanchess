// =====================================================================
//  GÖRSEL EFEKTLER: onay kutusu, oyun sonu perdesi, terfi animasyonu
// =====================================================================
const GT = {
  tr: { evet: 'Evet', hayir: 'Hayır', mat: 'ŞAH MAT', pat: 'PAT', berabere: 'BERABERE',
        sure: 'SÜRE DOLDU',
        teslim: 'TESLİM', bitti: 'OYUN BİTTİ', kazandin: 'Kazandın!', kaybettin: 'Kaybettin',
        incele: 'Tahtayı İncele', terfi: 'TERFİ!' },
  en: { evet: 'Yes', hayir: 'No', mat: 'CHECKMATE', pat: 'STALEMATE', berabere: 'DRAW',
        sure: 'TIME OUT',
        teslim: 'RESIGNED', bitti: 'GAME OVER', kazandin: 'You won!', kaybettin: 'You lost',
        incele: 'Review Board', terfi: 'PROMOTED!' },
  de: { evet: 'Ja', hayir: 'Nein', mat: 'SCHACHMATT', pat: 'PATT', berabere: 'REMIS',
        sure: 'ZEIT ABGELAUFEN',
        teslim: 'AUFGEGEBEN', bitti: 'SPIEL VORBEI', kazandin: 'Du hast gewonnen!', kaybettin: 'Du hast verloren',
        incele: 'Brett ansehen', terfi: 'BEFÖRDERT!' }
};
function gt() { return GT[ayar.dil] || GT.tr; }

let ozelBilgi = null;        // soru/teslim yüzünden biten oyun: { kaybeden: 'w'|'b', tur: 'mat'|'teslim' }
let bitisGosterildi = false;
let bitisZamanlayici = null;
let perdeEl = null;

// ---------- ONAY KUTUSU (confirm yerine) ----------
function onayKutusu(metin) {
  return new Promise(coz => {
    const g = gt();
    const k = document.createElement('div');
    k.className = 'kaplama onay-kaplama';
    k.innerHTML =
      '<div class="soru-kutu onay-kutu">' +
      '<div class="onay-ikon">☪</div><p class="onay-metin"></p>' +
      '<div class="onay-butonlar"><button class="onay-hayir"></button><button class="onay-evet"></button></div>' +
      '</div>';
    k.querySelector('.onay-metin').textContent = metin;
    const hayir = k.querySelector('.onay-hayir');
    const evet = k.querySelector('.onay-evet');
    hayir.textContent = g.hayir;
    evet.textContent = g.evet;

    const tus = e => { if (e.key === 'Escape') bitir(false); };
    const bitir = v => {
      document.removeEventListener('keydown', tus);
      k.remove();
      coz(v);
    };
    hayir.addEventListener('click', () => bitir(false));
    evet.addEventListener('click', () => bitir(true));
    k.addEventListener('click', e => { if (e.target === k) bitir(false); });
    document.addEventListener('keydown', tus);
    document.body.appendChild(k);
    hayir.focus();
  });
}

// ---------- OYUN SONU PERDESİ ----------
function perdeKapat(hemen) {
  if (!perdeEl) return;
  const p = perdeEl;
  perdeEl = null;
  if (hemen) { p.remove(); return; }
  p.classList.add('cikis');
  setTimeout(() => p.remove(), 250);
}

function gorselSifirla() {
  clearTimeout(bitisZamanlayici);
  bitisGosterildi = false;
  ozelBilgi = null;
  perdeKapat(true);
}

// ciz() her çalıştığında çağrılır; oyun bittiyse perdeyi bir kere gösterir
function bitisPerdesiKontrol() {
  if (bitisGosterildi || !(ozelBitis || oyun.game_over())) return;
  bitisGosterildi = true;
  bitisZamanlayici = setTimeout(() => {
    if (!(ozelBitis || oyun.game_over())) return;
    if (oyun.in_checkmate() || ozelBilgi) titret(6, 400);
    perdeGoster();
  }, 900);
}

function konfeti(kap) {
  for (let i = 0; i < 40; i++) {
    const s = document.createElement('span');
    s.className = 'konfeti';
    s.textContent = i % 3 ? '✦' : '☪';
    s.style.left = Math.random() * 100 + '%';
    s.style.fontSize = (12 + Math.random() * 16) + 'px';
    kap.appendChild(s);
    s.animate([
      { transform: 'translateY(0) rotate(0deg)', opacity: 1 },
      { transform: `translateY(${window.innerHeight + 60}px) rotate(${360 + Math.random() * 360}deg)`, opacity: 0.9 }
    ], { duration: 2800 + Math.random() * 2200, delay: Math.random() * 1500, easing: 'ease-in', fill: 'backwards' })
      .finished.then(() => s.remove());
  }
}

function perdeGoster() {
  perdeKapat(true);
  const g = gt();
  const mat = oyun.in_checkmate();
  const kaybeden = mat ? oyun.turn() : (ozelBilgi ? ozelBilgi.kaybeden : null);

  let baslik;
  if (mat || (ozelBilgi && ozelBilgi.tur === 'mat')) baslik = g.mat;
  else if (ozelBilgi && ozelBilgi.tur === 'teslim') baslik = g.teslim;
  else if (ozelBilgi && ozelBilgi.tur === 'sure') baslik = g.sure;
  else if (ozelBitis) baslik = g.bitti;
  else if (oyun.in_stalemate()) baslik = g.pat;
  else baslik = g.berabere;

  let tur = 'beraber', sonuc = '';
  if (kaybeden) {
    if (oyunModu === 'yuzyuze') tur = 'zafer';
    else if (kaybeden === oyuncuRenk) { tur = 'kayip'; sonuc = g.kaybettin; }
    else { tur = 'zafer'; sonuc = g.kazandin; }
  }

  const p = document.createElement('div');
  p.className = 'bitis-perde ' + tur;
  p.innerHTML =
    '<div class="bitis-kart"><div class="bitis-hilal">☪</div>' +
    '<div class="bitis-baslik"></div><div class="bitis-sonuc"></div><div class="bitis-mesaj"></div>' +
    '<div class="bitis-butonlar"></div></div>';
  p.querySelector('.bitis-baslik').textContent = baslik;
  p.querySelector('.bitis-sonuc').textContent = sonuc;
  const ilk = durumEl.childNodes[0];
  p.querySelector('.bitis-mesaj').textContent = ilk ? ilk.textContent : '';

  const butonlar = [[g.incele, () => perdeKapat()]];
  if (oyunModu !== 'online') {
    butonlar.push([cevir('yeniOyun'), () => { perdeKapat(true); document.getElementById('yeniOyun').click(); }]);
  }
  butonlar.push([cevir('anaMenu'), () => document.getElementById('anaMenuDugme').click()]);
  const kap = p.querySelector('.bitis-butonlar');
  butonlar.forEach(([metin, islem]) => {
    const b = document.createElement('button');
    b.textContent = metin;
    b.addEventListener('click', islem);
    kap.appendChild(b);
  });

  document.body.appendChild(p);
  perdeEl = p;
  if (tur === 'zafer') { konfeti(p); sesCal('buyu'); }
}

// ---------- TERFİ ANİMASYONU ----------
async function terfiAnimasyonu(sonuc) {
  const kare = kareEl(sonuc.to);
  if (!kare) return;
  const c = merkez(kare);
  const tas = kare.querySelector('.tas');
  sesCal('buyu');

  // Yükselen ışık sütunu
  const sutun = efekt(c.x, c.y - c.w * 0.8, c.w * 0.9, c.w * 2.6,
    'border-radius:50% 50% 0 0;transform-origin:50% 100%;' +
    'background:linear-gradient(to top,rgba(255,226,138,.95),rgba(255,226,138,0));');
  sutun.animate([
    { opacity: 0, transform: 'scaleY(.2)' },
    { opacity: 1, transform: 'scaleY(1)', offset: 0.35 },
    { opacity: 0, transform: 'scaleY(1.1)' }
  ], { duration: 900, easing: 'ease-out' }).finished.then(() => sutun.remove());

  // Genişleyen altın halkalar
  [0, 150].forEach(gec => {
    const h = efekt(c.x, c.y, c.w, c.w,
      'border-radius:50%;border:3px solid #ffe28a;box-shadow:0 0 12px #e0b030;');
    h.animate([
      { transform: 'scale(.3)', opacity: 1 },
      { transform: 'scale(2.4)', opacity: 0 }
    ], { duration: 800, delay: gec, easing: 'ease-out', fill: 'both' }).finished.then(() => h.remove());
  });

  // Yeni taş dönerek belirir
  if (tas) {
    tas.animate([
      { transform: 'scale(.1) rotate(-200deg)', filter: 'brightness(3)', opacity: 0 },
      { transform: 'scale(1.35) rotate(15deg)', filter: 'brightness(1.8) drop-shadow(0 0 10px #ffe28a)', opacity: 1, offset: 0.55 },
      { transform: 'scale(1) rotate(0deg)', filter: 'brightness(1)', opacity: 1 }
    ], { duration: 800, easing: 'ease-out' });
  }

  yildizTozu(c.x, c.y, 10);
  toz(c.x, c.y, 14, TOZ_ALTIN);
  yaziEfekti(c.x, c.y - c.w * 0.9, gt().terfi);
  await bekle(1000);
}