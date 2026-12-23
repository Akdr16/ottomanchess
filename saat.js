// =====================================================================
//  SÜRE SİSTEMİ
// =====================================================================
const SORU_LIMIT = 30;   // çevrimiçi oyunda soruyu cevaplama süresi (saniye)
const SURELER = [
  { grup: 'Bullet', liste: [{ t: 60, a: 0 }, { t: 60, a: 1 }, { t: 120, a: 1 }] },
  { grup: 'Blitz',  liste: [{ t: 180, a: 0 }, { t: 180, a: 2 }, { t: 300, a: 0 }] },
  { grup: 'Rapid',  liste: [{ t: 600, a: 0 }, { t: 900, a: 10 }, { t: 1800, a: 0 }] }
];

const GS = {
  tr: { baslik: 'Süre Seç', sinirsiz: 'Sınırsız', dk: 'dk', sureDoldu: ad => `Süre doldu: ${ad}` },
  en: { baslik: 'Choose Time', sinirsiz: 'Unlimited', dk: 'min', sureDoldu: ad => `Time's up: ${ad}` },
  de: { baslik: 'Zeit wählen', sinirsiz: 'Unbegrenzt', dk: 'Min', sureDoldu: ad => `Zeit abgelaufen: ${ad}` }
};
function gs() { return GS[ayar.dil] || GS.tr; }

let saatSecim = { t: 600, a: 0 };   // seçili süre (saniye) ve artış (saniye); t=0 sınırsız
const saat = { aktif: false, kalan: { w: 0, b: 0 }, calisan: null, son: 0, art: 0 };

// Soru ve terfi pencereleri açıkken süre dolarsa takılı kalmasınlar diye
let soruBekleyen = null;
let terfiBekleyen = null;

function sureEtiket(s) {
  if (!s.t) return gs().sinirsiz;
  const dk = s.t / 60;
  return s.a ? `${dk} | ${s.a}` : `${dk} ${gs().dk}`;
}

// ---------- SÜRE SEÇİM PENCERESİ ----------
function sureSec(secenek = {}) {
  return new Promise(coz => {
    let son = null;
    try { son = JSON.parse(localStorage.getItem('osmanliSatranc.sure')); } catch (e) { /* önemli değil */ }

    const k = document.createElement('div');
    k.className = 'kaplama onay-kaplama';
    const kutu = document.createElement('div');
    kutu.className = 'soru-kutu sure-kutu';
    const ikon = document.createElement('div');
    ikon.className = 'onay-ikon';
    ikon.textContent = '⏱';
    const baslik = document.createElement('div');
    baslik.className = 'sure-baslik';
    baslik.textContent = gs().baslik;
    kutu.append(ikon, baslik);

    const tus = e => { if (e.key === 'Escape') bitir(null); };
    const bitir = v => {
      document.removeEventListener('keydown', tus);
      k.remove();
      if (v) { try { localStorage.setItem('osmanliSatranc.sure', JSON.stringify(v)); } catch (e) { /* önemli değil */ } }
      coz(v);
    };

    const dugmeYap = s => {
      const d = document.createElement('button');
      d.className = 'sure-dugme' + (son && son.t === s.t && son.a === s.a ? ' aktif' : '');
      d.textContent = sureEtiket(s);
      d.addEventListener('click', () => bitir(s));
      return d;
    };

    SURELER.forEach(g => {
      const h = document.createElement('div');
      h.className = 'sure-grup';
      h.textContent = g.grup;
      const izgara = document.createElement('div');
      izgara.className = 'sure-izgara';
      g.liste.forEach(s => izgara.appendChild(dugmeYap(s)));
      kutu.append(h, izgara);
    });
    if (!secenek.sinirsizYok) {
      const sonsuz = document.createElement('div');
      sonsuz.className = 'sure-izgara sure-tek';
      sonsuz.appendChild(dugmeYap({ t: 0, a: 0 }));
      kutu.appendChild(sonsuz);
    }

    k.appendChild(kutu);
    k.addEventListener('click', e => { if (e.target === k) bitir(null); });
    document.addEventListener('keydown', tus);
    document.body.appendChild(k);
  });
}

// ---------- SAAT MANTIĞI ----------
function hamleVar(renk) {
  return kayit.some(h => !h.pas && h.color === renk);
}

// Çalışan tarafın süresinden, son ölçümden beri geçeni düşer
function saatSimdi() {
  const simdi = performance.now();
  if (saat.calisan && hamleVar(saat.calisan)) {
    saat.kalan[saat.calisan] -= simdi - saat.son;
  }
  saat.son = simdi;
}

function saatKur() {
  saat.aktif = saatSecim.t > 0;
  saat.kalan.w = saat.kalan.b = saatSecim.t * 1000;
  saat.art = saatSecim.a * 1000;
  saat.calisan = null;
  saat.son = performance.now();
  saatCiz();
}

function saatDurdur() {
  if (!saat.aktif) return;
  saatSimdi();
  saat.calisan = null;
}

function saatBaslat(renk) {
  if (!saat.aktif) return;
  saatSimdi();
  saat.calisan = renk;
}

// Hamle yapıldı: süre durur, (ilk hamle değilse) artış eklenir. kayit.push'tan ÖNCE çağrılmalı
function saatHamle(renk) {
  saatDurdur();
  if (saat.aktif && hamleVar(renk)) saat.kalan[renk] += saat.art;
}

// Yanlış cevap: süre durur, sıra geçecekse (şah çekili değilse) artış eklenir
function saatPas(renk) {
  saatDurdur();
  if (saat.aktif && !oyun.in_check() && hamleVar(renk)) saat.kalan[renk] += saat.art;
}

// Animasyonlar bitti: sırası gelenin saati çalışmaya başlar
function saatDevam() {
  if (!saat.aktif) return;
  if (ozelBitis || oyun.game_over()) { saat.calisan = null; return; }
  saatBaslat(oyun.turn());
}

function saatAnlik() {
  saatSimdi();
  return { w: Math.round(saat.kalan.w), b: Math.round(saat.kalan.b) };
}

function saatAyarla(s) {
  if (!saat.aktif || !s) return;
  saatSimdi();
  saat.kalan.w = s.w;
  saat.kalan.b = s.b;
}

// Oyuna geri dönüşte, rakibin son hamlesinden beri geçen süreyi düşer
function saatGecenEkle(ms) {
  if (!saat.aktif || !saat.calisan || !hamleVar(saat.calisan)) return;
  saat.kalan[saat.calisan] -= ms;
}

function saatBayrak(renk) {
  saatDurdur();
  saat.kalan[renk] = 0;
  botIptal();
  soruKaplamaEl.classList.add('gizli');
  terfiKaplamaEl.classList.add('gizli');
  if (soruBekleyen) { const c = soruBekleyen; soruBekleyen = null; c(false); }
  if (terfiBekleyen) { const c = terfiBekleyen; terfiBekleyen = null; c('q'); }
  ozelBitis = gs().sureDoldu(adi(renk));
  ozelBilgi = { kaybeden: renk, tur: 'sure' };
  secili = null;
  hamleler = [];
  sesCal('mat');
  if (oyunModu === 'online') OnlineSatranc.sureBitti(renk);
  ciz();
}

// ---------- GÖRÜNÜM ----------
function saatYaz(ms) {
  ms = Math.max(0, ms);
  if (ms < 10000) return '0:' + (Math.floor(ms / 100) / 10).toFixed(1).padStart(4, '0');
  const s = Math.ceil(ms / 1000);
  const sa = Math.floor(s / 3600);
  const dk = Math.floor((s % 3600) / 60);
  const sn = s % 60;
  const iki = n => String(n).padStart(2, '0');
  return sa ? `${sa}:${iki(dk)}:${iki(sn)}` : `${dk}:${iki(sn)}`;
}

(function saatKutulariKur() {
  const cerceve = document.querySelector('.cerceve');
  const sutun = document.createElement('div');
  sutun.className = 'tahta-sutun';
  cerceve.parentNode.insertBefore(sutun, cerceve);
  const yap = id => {
    const d = document.createElement('div');
    d.id = id;
    d.className = 'saat-kutu ekran-gizli';
    d.innerHTML = '<span class="saat-ad"></span><span class="saat-zaman"></span>';
    return d;
  };
  sutun.append(yap('saatUst'), cerceve, yap('saatAlt'));
})();

function saatCiz() {
  const ustEl = document.getElementById('saatUst');
  const altEl = document.getElementById('saatAlt');
  if (!ustEl || !altEl) return;
  ustEl.classList.toggle('ekran-gizli', !saat.aktif);
  altEl.classList.toggle('ekran-gizli', !saat.aktif);
  if (!saat.aktif) return;

  const ust = tahtaTers ? 'w' : 'b';
  const alt = ust === 'w' ? 'b' : 'w';
  [[ustEl, ust], [altEl, alt]].forEach(([e, renk]) => {
    e.querySelector('.saat-ad').textContent = adi(renk);
    e.querySelector('.saat-zaman').textContent = saatYaz(saat.kalan[renk]);
    e.classList.toggle('aktif', saat.calisan === renk && hamleVar(renk));
    e.classList.toggle('az', saat.kalan[renk] < 10000);
  });
}

// Her 0,1 saniyede: süreyi düşür, dolan olursa oyunu bitir
setInterval(() => {
  if (!saat.aktif) return;
  if (oyunEkraniEl.classList.contains('ekran-gizli')) return;
  if (ozelBitis || oyun.game_over()) {
    if (saat.calisan) saatDurdur();
    saatCiz();
    return;
  }
  saatSimdi();
  const r = saat.calisan;
  if (r && hamleVar(r)) {
    // Çevrimiçide rakibin süresi bitince 2 sn tolerans (hamlesi yoldaysa yenilmesin)
    const esik = (oyunModu === 'online' && r !== oyuncuRenk) ? -2000 : 0;
    if (saat.kalan[r] <= esik) { saatBayrak(r); return; }
  }
  saatCiz();
}, 100);