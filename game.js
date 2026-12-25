const oyun = new Chess();

// ---------- ELEMANLAR ----------
const tahtaEl = document.getElementById('tahta');
const durumEl = document.getElementById('durum');
const gecmisEl = document.getElementById('gecmis');
const esirOsmanliEl = document.getElementById('esirOsmanli');
const esirRakipEl = document.getElementById('esirRakip');
const harfUstEl = document.getElementById('harfUst');
const harfAltEl = document.getElementById('harfAlt');
const rakamSolEl = document.getElementById('rakamSol');
const rakamSagEl = document.getElementById('rakamSag');
const rehberEl = document.getElementById('rehber');
const soruKaplamaEl = document.getElementById('soruKaplama');
const soruBaslikEl = document.getElementById('soruBaslik');
const soruZorlukEl = document.getElementById('soruZorluk');
const soruMetinEl = document.getElementById('soruMetin');
const soruSiklarEl = document.getElementById('soruSiklar');
const soruNotEl = document.getElementById('soruNot');

// ---------- AYARLAR (ses + dil) ----------
const AYAR_ANAHTAR = 'osmanliSatranc.ayar';
const DILLER = ['tr', 'en', 'de'];

function ayarYukle() {
  const varsayilan = { ses: 0.7, dil: 'tr' };
  try {
    const k = JSON.parse(localStorage.getItem(AYAR_ANAHTAR));
    if (k && typeof k === 'object') {
      return {
        ses: typeof k.ses === 'number' ? Math.min(1, Math.max(0, k.ses)) : varsayilan.ses,
        dil: DILLER.includes(k.dil) ? k.dil : varsayilan.dil
      };
    }
  } catch (e) { /* kayıtlı ayar yoksa varsayılan kullanılır */ }
  return varsayilan;
}

function ayarKaydet() {
  try {
    localStorage.setItem(AYAR_ANAHTAR, JSON.stringify(ayar));
  } catch (e) { /* kaydedilemezse sorun değil */ }
}

const ayar = ayarYukle();

// ---------- DİL METİNLERİ ----------
const METIN = {
  tr: {
    ad: 'Osmanlı Satrancı',
    oyunBaslik: '☪ Osmanlı Satrancı ☪',
    menuAlt: 'Bilgi ve strateji meydanı',
    menuYuzYuze: '⚔ Yüz Yüze Oyna',
    menuAyarlar: '⚙ Ayarlar',
    ayarBaslik: 'Ayarlar',
    ayarSes: 'Ses Düzeyi',
    ayarDil: 'Dil',
    ayarGeri: '← Geri',
    panelTaslar: 'Taşlar',
    panelEsirler: 'Esirler',
    panelDefter: 'Divan Defteri',
    esirOsm: "Beyaz'ın esirleri:",
    esirRak: "Siyah'ın esirleri:",
    yeniOyun: 'Yeni Oyun',
    anaMenu: 'Ana Menü',
    menuOnay: 'Ana menüye dönmek istiyor musun? Devam eden oyun kaybolacak.',
    isim: {
      k: 'Şah (Padişah)', q: 'Vezir (Sadrazam)', r: 'Kale (Kule)',
      b: 'Fil (Müneccim)', n: 'At (Sipahi)', p: 'Piyon (Yeniçeri)'
    },
    taraf: { w: 'Beyaz', b: 'Siyah' },
    tarafKisa: { w: 'Beyaz', b: 'Siyah' },
    sira: 'Sıra: {0}',
    sahCekildi: ' (Şah çekildi!)',
    sahMat: 'Şah mat! {0} zafer kazandı.',
    pat: 'Pat! Oyun berabere.',
    berabere: 'Oyun berabere.',
    soruMat: 'Şah mat! {0}, şahı çekiliyken çıkış sorusunu bilemedi. {1} zafer kazandı.',
    ikinciSans: 'Kalkan! Şahın bir şansı daha var: aynı taşı tekrar yemeyi deneyebilirsin. (Kalan hak: {0})',
    kilitlendi: 'Kalkan yüzünden {0} bu sıra kilitlendi. Şahın hâlâ çekili, başka bir çıkış bul!',
    soruBaslik: '{0}: {1} → {2} yemek istiyor',
    zorluk: 'Zorluk: ',
    notSahCekili: 'Şahın çekili: {0} yanlış hakkın var. İlk yanlışta aynı taşı tekrar yemeyi deneyebilirsin. (Bu sıradaki yanlışın: {1})',
    notCekili: 'Şahın çekili! Yanlış bilirsen bu yeme hamlesi bu sıra kilitlenir ve şahın çekili kalır.',
    notNormal: 'Yanlış bilirsen hamlen geri savrulur ve sıra rakibe geçer.',
    kalkanYazi: 'KALKAN!',
    tokatYazi: 'TOKAT!',
    terfi: 'Piyon terfi ediyor!\n v = Sadrazam, k = Kule, m = Müneccim, s = Sipahi',
    terfiHarf: { v: 'q', k: 'r', m: 'b', s: 'n' },
    terfiVarsayilan: 'v',
    menuBot: '🤖 Botla Oyna',
    botBaslik: 'Botla Oyna',
    botTaraf: 'Tarafını Seç',
    tarafBeyaz: 'Beyaz',
    tarafSiyah: 'Siyah',
    tarafRastgele: 'Rastgele',
    botZorluk: 'Bot Zorluğu',
    botBaslat: '▶ Oyunu Başlat',
    botBilgi: 'Bu seviyedeki bot, taş yeme sorularının ortalama %{0} kadarını bilir.',
    sevBaslangic: 'Başlangıç',
    sevOrta: 'Orta',
    sevIleri: 'İleri',
    sevUsta: 'Usta',
    sevBuyukusta: 'Büyükusta',
    botAd: 'Bot ({0})',
    sen: 'Sen',
    botDusunuyor: 'Bot düşünüyor…',
    botBildi: '🤖 Bot soruyu bildi!',
    botBilemedi: '🤖 Bot soruyu bilemedi!',
    sahMatSen: 'Şah mat! Sen zafer kazandın! 🎉',
    soruMatSen: 'Şah mat! Şahın çekiliyken çıkış sorusunu bilemedin. {0} zafer kazandı.',
    soruMatBot: 'Şah mat! {0}, şahı çekiliyken çıkış sorusunu bilemedi. Sen zafer kazandın! 🎉',
    rastgeleTaraf: 'Rastgele taraf: {0}',
    sfYok: 'Güçlü motor (Stockfish) yüklenemedi, yerleşik bot kullanılıyor. Yüksek seviyeler daha zayıf oynayabilir.',
    terfiBaslik: 'Piyon terfi ediyor! Bir taş seç:',
    okModu: '✏ Ok Çiz',
    okTemizle: '🗑 Temizle'
  },

  en: {
    ad: 'Ottoman Chess',
    oyunBaslik: '☪ Ottoman Chess ☪',
    menuAlt: 'An arena of knowledge and strategy',
    menuYuzYuze: '⚔ Play Face to Face',
    menuAyarlar: '⚙ Settings',
    ayarBaslik: 'Settings',
    ayarSes: 'Volume',
    ayarDil: 'Language',
    ayarGeri: '← Back',
    panelTaslar: 'Pieces',
    panelEsirler: 'Captives',
    panelDefter: 'Divan Ledger',
    esirOsm: "White's captives:",
    esirRak: "Black's captives:",
    yeniOyun: 'New Game',
    anaMenu: 'Main Menu',
    menuOnay: 'Return to the main menu? The current game will be lost.',
    isim: {
      k: 'King (Sultan)', q: 'Queen (Grand Vizier)', r: 'Rook (Tower)',
      b: 'Bishop (Astronomer)', n: 'Knight (Sipahi)', p: 'Pawn (Janissary)'
    },
    taraf: { w: 'White', b: 'Black' },
    tarafKisa: { w: 'White', b: 'Black' },
    sira: 'Turn: {0}',
    sahCekildi: ' (Check!)',
    sahMat: 'Checkmate! {0} wins.',
    pat: 'Stalemate! The game is a draw.',
    berabere: 'The game is a draw.',
    soruMat: 'Checkmate! {0} could not answer the question while in check. {1} wins.',
    ikinciSans: 'Shield! Your king gets one more chance: you may try to capture the same piece again. (Attempts left: {0})',
    kilitlendi: 'The shield blocked {0} for this turn. Your king is still in check, find another way out!',
    soruBaslik: '{0}: {1} wants to capture {2}',
    zorluk: 'Difficulty: ',
    notSahCekili: 'Your king is in check: you are allowed {0} wrong answers. After the first one you may retry the same capture. (Wrong answers this turn: {1})',
    notCekili: 'Your king is in check! If you answer wrong, this capture is locked for the turn and your king stays in check.',
    notNormal: 'If you answer wrong, your move is thrown back and the turn passes to your opponent.',
    kalkanYazi: 'SHIELD!',
    tokatYazi: 'SLAP!',
    terfi: 'Pawn promotion!\n q = Grand Vizier, r = Tower, b = Astronomer, n = Sipahi',
    terfiHarf: { q: 'q', r: 'r', b: 'b', n: 'n' },
    terfiVarsayilan: 'q',
    menuBot: '🤖 Play vs Bot',
    botBaslik: 'Play vs Bot',
    botTaraf: 'Choose Your Side',
    tarafBeyaz: 'White',
    tarafSiyah: 'Black',
    tarafRastgele: 'Random',
    botZorluk: 'Bot Difficulty',
    botBaslat: '▶ Start Game',
    botBilgi: 'A bot at this level answers about {0}% of the capture questions correctly on average.',
    sevBaslangic: 'Beginner',
    sevOrta: 'Intermediate',
    sevIleri: 'Advanced',
    sevUsta: 'Master',
    sevBuyukusta: 'Grandmaster',
    botAd: 'Bot ({0})',
    sen: 'You',
    botDusunuyor: 'Bot is thinking…',
    botBildi: '🤖 The bot answered correctly!',
    botBilemedi: '🤖 The bot got it wrong!',
    sahMatSen: 'Checkmate! You win! 🎉',
    soruMatSen: 'Checkmate! You could not answer the question while in check. {0} wins.',
    soruMatBot: 'Checkmate! {0} could not answer the question while in check. You win! 🎉',
    rastgeleTaraf: 'Random side: {0}',
    sfYok: 'The strong engine (Stockfish) could not be loaded, so the built-in bot is used. High levels may play weaker.',
    terfiBaslik: 'Pawn promotion! Choose a piece:',
    okModu: '✏ Draw Arrows',
    okTemizle: '🗑 Clear'
  },

  de: {
    ad: 'Osmanisches Schach',
    oyunBaslik: '☪ Osmanisches Schach ☪',
    menuAlt: 'Eine Arena des Wissens und der Strategie',
    menuYuzYuze: '⚔ Gegeneinander spielen',
    menuAyarlar: '⚙ Einstellungen',
    ayarBaslik: 'Einstellungen',
    ayarSes: 'Lautstärke',
    ayarDil: 'Sprache',
    ayarGeri: '← Zurück',
    panelTaslar: 'Figuren',
    panelEsirler: 'Gefangene',
    panelDefter: 'Diwan-Register',
    esirOsm: 'Gefangene von Weiß:',
    esirRak: 'Gefangene von Schwarz:',
    yeniOyun: 'Neues Spiel',
    anaMenu: 'Hauptmenü',
    menuOnay: 'Zum Hauptmenü zurückkehren? Das laufende Spiel geht verloren.',
    isim: {
      k: 'König (Sultan)', q: 'Dame (Großwesir)', r: 'Turm (Bastion)',
      b: 'Läufer (Astronom)', n: 'Springer (Sipahi)', p: 'Bauer (Janitschar)'
    },
    taraf: { w: 'Weiß', b: 'Schwarz' },
    tarafKisa: { w: 'Weiß', b: 'Schwarz' },
    sira: 'Am Zug: {0}',
    sahCekildi: ' (Schach!)',
    sahMat: 'Schachmatt! {0} gewinnt.',
    pat: 'Patt! Das Spiel endet unentschieden.',
    berabere: 'Das Spiel endet unentschieden.',
    soruMat: 'Schachmatt! {0} konnte die Frage im Schach nicht beantworten. {1} gewinnt.',
    ikinciSans: 'Schild! Dein König hat noch eine Chance: Du darfst versuchen, dieselbe Figur erneut zu schlagen. (Verbleibende Versuche: {0})',
    kilitlendi: 'Durch den Schild ist {0} in diesem Zug gesperrt. Dein König steht noch im Schach, such einen anderen Ausweg!',
    soruBaslik: '{0}: {1} will {2} schlagen',
    zorluk: 'Schwierigkeit: ',
    notSahCekili: 'Dein König steht im Schach: Du hast {0} falsche Antworten frei. Nach der ersten darfst du dasselbe Schlagen erneut versuchen. (Falsche Antworten in diesem Zug: {1})',
    notCekili: 'Dein König steht im Schach! Bei einer falschen Antwort ist dieses Schlagen für den Zug gesperrt und der König bleibt im Schach.',
    notNormal: 'Bei einer falschen Antwort wird dein Zug zurückgeschleudert und der Gegner ist am Zug.',
    kalkanYazi: 'SCHILD!',
    tokatYazi: 'OHRFEIGE!',
    terfi: 'Bauernumwandlung!\n d = Dame (Großwesir), t = Turm, l = Läufer (Astronom), s = Springer (Sipahi)',
    terfiHarf: { d: 'q', t: 'r', l: 'b', s: 'n' },
    terfiVarsayilan: 'd',
    menuBot: '🤖 Gegen Bot spielen',
    botBaslik: 'Gegen den Bot',
    botTaraf: 'Seite wählen',
    tarafBeyaz: 'Weiß',
    tarafSiyah: 'Schwarz',
    tarafRastgele: 'Zufällig',
    botZorluk: 'Bot-Schwierigkeit',
    botBaslat: '▶ Spiel starten',
    botBilgi: 'Ein Bot dieser Stufe beantwortet im Schnitt etwa {0} % der Schlagfragen richtig.',
    sevBaslangic: 'Anfänger',
    sevOrta: 'Mittelstufe',
    sevIleri: 'Fortgeschritten',
    sevUsta: 'Meister',
    sevBuyukusta: 'Großmeister',
    botAd: 'Bot ({0})',
    sen: 'Du',
    botDusunuyor: 'Bot denkt nach…',
    botBildi: '🤖 Der Bot hat richtig geantwortet!',
    botBilemedi: '🤖 Der Bot lag falsch!',
    sahMatSen: 'Schachmatt! Du gewinnst! 🎉',
    soruMatSen: 'Schachmatt! Du konntest die Frage im Schach nicht beantworten. {0} gewinnt.',
    soruMatBot: 'Schachmatt! {0} konnte die Frage im Schach nicht beantworten. Du gewinnst! 🎉',
    rastgeleTaraf: 'Zufällige Seite: {0}',
    sfYok: 'Die starke Engine (Stockfish) konnte nicht geladen werden, daher wird der eingebaute Bot verwendet. Hohe Stufen spielen eventuell schwächer.',
    terfiBaslik: 'Bauernumwandlung! Wähle eine Figur:',
    okModu: '✏ Pfeile zeichnen',
    okTemizle: '🗑 Löschen'
  }
};

// {0}, {1}... yer tutucularını doldurarak seçili dildeki metni verir
function cevir(anahtar, ...args) {
  let s = (METIN[ayar.dil] || METIN.tr)[anahtar];
  if (s === undefined) s = METIN.tr[anahtar];
  if (s === undefined) return anahtar;
  return s.replace(/\{(\d+)\}/g, (_, i) => (args[i] !== undefined ? args[i] : ''));
}

function tarafKisa(renk) {
  return (METIN[ayar.dil] || METIN.tr).tarafKisa[renk];
}

// Dili ekrana uygular: sabit yazılar, taş isimleri, rehber ve tahta
function dilUygula() {
  const m = METIN[ayar.dil] || METIN.tr;
  document.documentElement.lang = ayar.dil;
  document.title = m.ad;
  document.querySelectorAll('[data-i18n]').forEach(el => {
    if (m[el.dataset.i18n] !== undefined) el.textContent = m[el.dataset.i18n];
  });
  Object.assign(ISIM, m.isim);
  Object.assign(TARAF, m.taraf);
  document.querySelectorAll('.dil-dugme').forEach(b => {
    b.classList.toggle('aktif', b.dataset.dil === ayar.dil);
  });
  rehberYaz();
  botEkranYaz();
  ciz();
}

// ---------- SABİTLER VE AYARLAR ----------
const SEMBOL = {
  p: '♟\uFE0E', n: '♞\uFE0E', b: '♝\uFE0E',
  r: '♜\uFE0E', q: '♛\uFE0E', k: '♚\uFE0E'
};

const ISIM = {
  k: 'Şah (Padişah)',
  q: 'Vezir (Sadrazam)',
  r: 'Kale (Kule)',
  b: 'Fil (Müneccim)',
  n: 'At (Sipahi)',
  p: 'Piyon (Yeniçeri)'
};

const TARAF = { w: 'Beyaz', b: 'Siyah' }

const ZORLUK = { p: 1, n: 2, b: 3, r: 4, q: 5 };  // ekrandaki yıldız sayısı
const SAH_HAKKI = 2;            // şahı çekiliyken yeme denemesinde şahın yanlış hakkı (her sıra için)
const SIKLARI_KARISTIR = true;  // true: doğru şık her seferinde rastgele yerde olur

// ---------- OYUN DURUMU ----------
let secili = null;      // seçili karenin adı (örn. "e2")
let hamleler = [];      // seçili taşın yapabileceği hamleler
let kilit = false;      // animasyon/soru sırasında tıklamaları kilitler
let kayit = [];         // oynanan hamlelerin ve başarısız denemelerin kaydı
let sahHata = 0;        // şahın bu sıradaki yanlış sayısı
let yasak = new Set();  // bu sıra kilitlenen yeme hamleleri (şah çekiliyken)
let bildirim = '';      // paneldeki bilgi mesajı
let ozelBitis = null;   // soru yüzünden biten oyunun mesajı
let tahtaTers = false;  // tahta şu an siyah taraf altta mı
let oyunModu = 'yuzyuze';   // 'yuzyuze' veya 'bot'
let oyuncuRenk = 'w';       // bot modunda oyuncunun tarafı
let botSeviye = 1200;       // bot modunda botun seviyesi (100-3200)
let botDusunuyor = false;   // bot hamle seçerken true
let oyunNo = 0;             // yeni oyunda artar (eski bot hesaplarını iptal etmek için)
const kullanilan = { p: [], n: [], b: [], r: [], q: [] };  // sorulmuş sorular

// ---------- SVG TAŞLAR ----------
const ALTIN = 'url(#gAltin)';
const TEN = 'url(#gTen)';

const TABAN = `
  <rect x="8.5" y="34" width="28" height="5" rx="2"/>
  <path d="M10 36.5h25" fill="none" stroke="#e0b030" stroke-width="1"/>`;

const SVG = {
  // Yeniçeri: börklü asker
  p: `<path d="M13.5 34c0-6 3-10.5 9-10.5s9 4.5 9 10.5z"/>
      <path d="M14 30.5q8.5 2.5 17 0" fill="none" stroke="#e0b030" stroke-width="1.6"/>
      <circle cx="22.5" cy="19" r="4.6" fill="${TEN}"/>
      <circle cx="21" cy="19.3" r=".6" fill="#2a1608" stroke="none"/>
      <circle cx="24" cy="19.3" r=".6" fill="#2a1608" stroke="none"/>
      <path d="M19.8 21.7c1.5 1.2 3.9 1.2 5.4 0" fill="none" stroke="#3a2210" stroke-width="1.3"/>
      <path d="M26 8c4 1 6 5 6 12l-2.6.5c.1-5-1.4-8.5-3.4-10z"/>
      <path d="M17.8 17c-.5-6 1.5-11 4.7-11s5.2 5 4.7 11c-3-1.5-6.4-1.5-9.4 0z"/>
      <circle cx="22.5" cy="12.5" r="1.5" fill="${ALTIN}" stroke="none"/>
      <path d="M16 31c.5-4 2.5-6 5-6.5" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="1.5"/>
      ${TABAN}`,

  // Kule: sancaklı hilalli burç
  r: `<path d="M13 34V16h19v18z"/>
      <path d="M11.5 16V10h4v2.5h3V10h8v2.5h3V10h4v6z"/>
      <path d="M13 22h19M13 28h19" fill="none" stroke-opacity=".35" stroke-width=".8"/>
      <path d="M19.5 34v-6a3 3 0 0 1 6 0v6z" fill="#1a1008" fill-opacity=".8" stroke="none"/>
      <path d="M22.5 10V3.5" fill="none" stroke="#e0b030" stroke-width="1.4"/>
      <path d="M24.5 2A3.2 3.2 0 1 0 24.5 8A3.4 3.4 0 0 1 24.5 2z" fill="${ALTIN}" stroke-width="1"/>
      <path d="M15 18v14" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="2"/>
      ${TABAN}`,

  // Sipahi: sorguçlu, altın nazarlıklı at
  n: `<path d="M10 28l10-11 1-8 4 4c8 2 12 10 11 26H14c0-7 5-9 7-15-4 3-6 5-8 7z"/>
      <path d="M25 13c8 2 12 10 11 26h-4c1-11-2-19-8-23z" fill="#2a1608"/>
      <path d="M13 25.5l8-7" fill="none" stroke="#e0b030" stroke-width="2"/>
      <path d="M21 9c-1.5-3-.5-6 2-7.5.5 3.5.5 6-.5 8z" fill="${ALTIN}"/>
      <circle cx="23" cy="19.5" r="1.1" fill="#1a0d05" stroke="none"/>
      <path d="M17 36c0-5 2-8 4-11" fill="none" stroke="#fff" stroke-opacity=".4" stroke-width="1.5"/>
      ${TABAN}`,

  // Müneccim: sivri külahlı, beyaz sakallı bilge
  b: `<path d="M14 34c0-5 2-8 4.5-9.5h8c2.5 1.5 4.5 4.5 4.5 9.5z"/>
      <path d="M15.5 30h14" fill="none" stroke="#e0b030" stroke-width="1.6"/>
      <circle cx="22.5" cy="23" r="3.2" fill="${TEN}"/>
      <path d="M19.5 24c0 4.5 6 4.5 6 0-1.5 1.2-4.5 1.2-6 0z" fill="#efe8d8"/>
      <path d="M17.5 21c-1-6 2-10 5-16 3 6 6 10 5 16-3-1.5-7-1.5-10 0z"/>
      <path d="M18 16.5c3-2 6.5-2.5 9.5-3" fill="none" stroke="#e0b030" stroke-width="1.8"/>
      <circle cx="22.5" cy="4" r="1.6" fill="${ALTIN}"/>
      <path d="M17 32c.5-3 1.5-5 3-6.5" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="1.5"/>
      ${TABAN}`,

  // Sadrazam: inci uçlu altın taçlı
  q: `<path d="M12.5 34c1-8 3.5-12 6-14h8c2.5 2 5 6 6 14z"/>
      <path d="M16.5 28c4 3 8 3 12 0" fill="none" stroke="#e0b030" stroke-width="1.6"/>
      <circle cx="22.5" cy="18" r="3.4" fill="${TEN}"/>
      <path d="M20.3 19.8c1.2.8 2.7.8 3.9 0" fill="none" stroke="#3a2210" stroke-width="1.1"/>
      <path d="M16 16L13.5 6.5l5 4 4-6 4 6 5-4L29 16z" fill="${ALTIN}"/>
      <circle cx="13.5" cy="6" r="1.5" fill="${ALTIN}"/>
      <circle cx="22.5" cy="3.8" r="1.6" fill="${ALTIN}"/>
      <circle cx="31.5" cy="6" r="1.5" fill="${ALTIN}"/>
      <circle cx="22.5" cy="13.5" r="1.2" fill="#c1272d" stroke="none"/>
      <path d="M17 32c.5-4 2-7 4-9" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="1.5"/>
      ${TABAN}`,

  // Padişah: tepesinde büyük hilal olan, geniş omuzlu hükümdar
  k: `<path d="M10.5 34c0-5 2.5-7.5 6-8h12c3.5.5 6 3 6 8z"/>
      <path d="M16.5 28.5l6 4 6-4" fill="none" stroke="#e0b030" stroke-width="1.6"/>
      <circle cx="22.5" cy="23" r="3" fill="${TEN}"/>
      <path d="M19.5 24c0 4.5 6 4.5 6 0-1.5 1.2-4.5 1.2-6 0z" fill="#2a1608"/>
      <path d="M15.5 21c-1.5-7 1.5-13 7-13s8.5 6 7 13c-4-1.5-10-1.5-14 0z"/>
      <path d="M16 17.5c4-1.5 9-1.5 13 0" fill="none" stroke="#e0b030" stroke-width="2"/>
      <circle cx="22.5" cy="16.5" r="1.8" fill="${ALTIN}"/>
      <circle cx="22.5" cy="16.5" r=".8" fill="#c1272d" stroke="none"/>
      <path d="M17.5 3A5 5 0 0 0 27.5 3A6.5 6.5 0 0 1 17.5 3z" fill="${ALTIN}" stroke-width="1"/>
      <circle cx="22.5" cy="3" r="1.4" fill="${ALTIN}"/>
      <path d="M13 32c.5-3 2-5 3.5-6" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="1.5"/>
      ${TABAN}`
};

function tasSvg(tip) {
  return `<svg viewBox="0 0 45 45" xmlns="http://www.w3.org/2000/svg">
    <ellipse cx="22.5" cy="39.5" rx="15" ry="2.2" fill="#000" fill-opacity=".35" stroke="none"/>
    ${SVG[tip]}
  </svg>`;
}

// ---------- SES ----------
let audioCtx = null;
let anaSes = null;   // tüm seslerin geçtiği ana ses düğmesi

function sesHazirla() {
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    anaSes = audioCtx.createGain();
    anaSes.gain.value = ayar.ses;
    anaSes.connect(audioCtx.destination);
  }
  if (audioCtx.state === 'suspended') audioCtx.resume();
}

function nota(frekans, baslangic, sure, hacim, tur) {
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  osc.type = tur;
  osc.frequency.setValueAtTime(frekans, baslangic);
  osc.frequency.exponentialRampToValueAtTime(frekans * 0.5, baslangic + sure);
  gain.gain.setValueAtTime(hacim, baslangic);
  gain.gain.exponentialRampToValueAtTime(0.001, baslangic + sure);
  osc.connect(gain);
  gain.connect(anaSes);
  osc.start(baslangic);
  osc.stop(baslangic + sure);
}

function sesCal(tip) {
  sesHazirla();
  const t = audioCtx.currentTime;

  if (tip === 'hamle') {
    nota(220, t, 0.12, 0.5, 'triangle');
  } else if (tip === 'sah') {
    nota(440, t, 0.15, 0.4, 'sine');
    nota(554, t + 0.15, 0.25, 0.4, 'sine');
  } else if (tip === 'mat') {
    nota(440, t, 0.2, 0.4, 'sine');
    nota(330, t + 0.2, 0.2, 0.4, 'sine');
    nota(220, t + 0.4, 0.5, 0.5, 'sine');
  } else if (tip === 'kilic') {
    nota(900, t, 0.15, 0.35, 'sawtooth');
    nota(1400, t + 0.12, 0.1, 0.3, 'square');
  } else if (tip === 'carpma') {
    nota(90, t, 0.35, 0.9, 'square');
    nota(60, t, 0.5, 0.9, 'sine');
  } else if (tip === 'ezme') {
    nota(120, t, 0.25, 0.8, 'triangle');
    nota(70, t + 0.05, 0.3, 0.7, 'sine');
  } else if (tip === 'buyu') {
    nota(300, t, 0.4, 0.3, 'sine');
    nota(900, t + 0.1, 0.4, 0.25, 'triangle');
  } else if (tip === 'top') {
    nota(100, t, 0.6, 0.9, 'sawtooth');
    nota(60, t, 0.7, 0.9, 'sine');
  } else if (tip === 'ferman') {
    nota(392, t, 0.25, 0.4, 'triangle');
    nota(523, t + 0.2, 0.25, 0.4, 'triangle');
    nota(659, t + 0.4, 0.4, 0.4, 'triangle');
  } else if (tip === 'tokat') {
    nota(1500, t, 0.06, 0.9, 'square');
    nota(200, t, 0.2, 0.8, 'triangle');
    nota(120, t + 0.05, 0.4, 0.7, 'sine');
  } else if (tip === 'kalkan') {
    nota(1200, t, 0.3, 0.7, 'square');
    nota(1800, t, 0.25, 0.4, 'sawtooth');
    nota(300, t, 0.3, 0.5, 'triangle');
  } else if (tip === 'dogru') {
    nota(660, t, 0.15, 0.4, 'sine');
    nota(880, t + 0.12, 0.25, 0.4, 'sine');
  } else if (tip === 'yanlis') {
    nota(200, t, 0.3, 0.5, 'sawtooth');
    nota(150, t + 0.15, 0.35, 0.5, 'sawtooth');
  } else if (tip === 'cirit') {
    nota(900, t, 0.18, 0.3, 'sawtooth');
    nota(160, t + 0.2, 0.25, 0.9, 'triangle');
    nota(90, t + 0.2, 0.3, 0.7, 'sine');
  } else if (tip === 'hilal') {
    nota(880, t, 0.5, 0.35, 'sine');
    nota(1320, t + 0.06, 0.5, 0.3, 'sine');
    nota(1760, t + 0.12, 0.6, 0.25, 'sine');
    nota(110, t, 0.4, 0.7, 'triangle');
  } else if (tip === 'zulfikar') {
    nota(600, t, 0.15, 0.35, 'sawtooth');
    nota(1800, t + 0.1, 0.5, 0.25, 'sine');
    nota(2400, t + 0.12, 0.4, 0.15, 'sine');
  }
}

// ---------- KOORDİNATLAR VE REHBER ----------
function etiketleriYaz(ters) {
  const harfler = (ters ? 'hgfedcba' : 'abcdefgh').split('');
  const rakamlar = (ters ? '12345678' : '87654321').split('');
  const harfHtml = harfler.map(h => `<span>${h}</span>`).join('');
  const rakamHtml = rakamlar.map(n => `<span>${n}</span>`).join('');
  harfUstEl.innerHTML = harfHtml;
  harfAltEl.innerHTML = harfHtml;
  rakamSolEl.innerHTML = rakamHtml;
  rakamSagEl.innerHTML = rakamHtml;
}

function rehberYaz() {
  rehberEl.innerHTML = ['k', 'q', 'r', 'b', 'n', 'p'].map(t =>
    `<div class="rehber-oge"><span class="tas w">${tasSvg(t)}</span><span>${ISIM[t]}</span></div>`
  ).join('');
}

// ---------- TAHTA ----------
function ciz() {
  tahtaEl.innerHTML = '';

  const tahta = oyun.board();
  const gecmis = kayit;
  const son = [...gecmis].reverse().find(h => !h.pas);

  // Sıra kimdeyse tahta o oyuncuya dönük olur
  const ters = oyunModu !== 'yuzyuze' ? oyuncuRenk === 'b'
    : (oyun.turn() === 'b' && localStorage.getItem('osmanliSatranc.don') !== 'kapali');
  etiketleriYaz(ters);
  tahtaTers = ters;

  // Şah çekilmişse şahın karesini bul
  let sahKare = null;
  if (oyun.in_check()) {
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        const t = tahta[r][c];
        if (t && t.type === 'k' && t.color === oyun.turn()) {
          sahKare = 'abcdefgh'[c] + (8 - r);
        }
      }
    }
  }

  for (let i = 0; i < 8; i++) {
    for (let j = 0; j < 8; j++) {
      const r = ters ? 7 - i : i;
      const c = ters ? 7 - j : j;
      const ad = 'abcdefgh'[c] + (8 - r);
      const t = tahta[r][c];

      const kare = document.createElement('div');
      kare.className = 'kare ' + ((r + c) % 2 === 0 ? 'acik' : 'koyu');
      kare.dataset.kare = ad;

      if (t) {
        const tas = document.createElement('span');
        tas.className = 'tas ' + t.color;
        tas.innerHTML = tasSvg(t.type);
        kare.title = `${TARAF[t.color]} ${ISIM[t.type]}`;
        kare.appendChild(tas);
      }

      if (son && (ad === son.from || ad === son.to)) kare.classList.add('son');
      if (ad === secili) kare.classList.add('secili');
      if (hamleler.some(h => h.to === ad)) {
        kare.classList.add('hedef');
        if (t) kare.classList.add('yem');
      }
      if (ad === sahKare) kare.classList.add('sah');

      kare.addEventListener('click', () => tikla(ad));
      tahtaEl.appendChild(kare);
    }
  }

  okCiz();
  panelGuncelle(gecmis);
  if (typeof bitisPerdesiKontrol === 'function') bitisPerdesiKontrol();
  if (typeof saatCiz === 'function') saatCiz();
}

function tikla(ad) {
  if (okModu) return;   // ok çizme modunda taş oynatılmaz
  oklariTemizle();
  if (kilit || ozelBitis || oyun.game_over()) return;
  if (oyunModu !== 'yuzyuze' && (botDusunuyor || oyun.turn() !== oyuncuRenk)) return;

  // Seçili taş varsa ve tıklanan kare geçerli hedefse hamleyi yap
  const hamle = hamleler.find(h => h.to === ad);
  if (secili && hamle) {
    hamleYap(hamle);
    return;
  }

  // Aksi halde sırası gelen tarafın taşını seç
  const t = oyun.get(ad);
  if (t && t.color === oyun.turn()) {
    secili = ad;
    hamleler = oyun.moves({ square: ad, verbose: true })
      .filter(h => h.captured !== 'k' && !yasak.has(h.from + h.to));
  } else {
    secili = null;
    hamleler = [];
  }
  ciz();
}

function panelGuncelle(gecmis) {
  // Durum yazısı
  let mesaj;
  if (ozelBitis) {
    mesaj = ozelBitis;
  } else if (oyun.in_checkmate()) {
    const kazanan = oyun.turn() === 'w' ? 'b' : 'w';
    mesaj = (oyunModu !== 'yuzyuze' && kazanan === oyuncuRenk)
      ? cevir('sahMatSen')
      : cevir('sahMat', adi(kazanan));
  } else if (oyun.in_stalemate()) {
    mesaj = cevir('pat');
  } else if (oyun.in_draw()) {
    mesaj = cevir('berabere');
  } else {
    mesaj = cevir('sira', adi(oyun.turn()));
    if (oyun.in_check()) mesaj += cevir('sahCekildi');
    if (botDusunuyor) mesaj += ' — ' + cevir('botDusunuyor');
  }
  durumEl.textContent = mesaj;
  if (bildirim && !ozelBitis) {
    const b = document.createElement('div');
    b.className = 'bildirim';
    b.textContent = bildirim;
    durumEl.appendChild(b);
  }

  // Esirler (yenilen taşlar)
  let osmanliEsir = '';
  let rakipEsir = '';
  gecmis.forEach(h => {
    if (h.captured) {
      if (h.color === 'w') osmanliEsir += SEMBOL[h.captured];
      else rakipEsir += SEMBOL[h.captured];
    }
  });
  esirOsmanliEl.textContent = osmanliEsir;
  esirRakipEl.textContent = rakipEsir;

  // Hamle geçmişi (başarısız denemeler ✖ ile gösterilir)
  gecmisEl.innerHTML = '';
  gecmis.forEach(h => {
    const li = document.createElement('li');
    li.textContent = tarafKisa(h.color) + ' ' + (h.pas ? '✖ ' + h.san : h.san);
    gecmisEl.appendChild(li);
  });
  gecmisEl.scrollTop = gecmisEl.scrollHeight;
}

// ---------- ANİMASYON YARDIMCILARI ----------
const bekle = ms => new Promise(r => setTimeout(r, ms));

function kareEl(ad) {
  return tahtaEl.querySelector(`[data-kare="${ad}"]`);
}

// Karenin merkezi (tahtaya göre piksel)
function merkez(el) {
  const b = el.getBoundingClientRect();
  const t = tahtaEl.getBoundingClientRect();
  return {
    x: b.left - t.left - tahtaEl.clientLeft + b.width / 2,
    y: b.top - t.top - tahtaEl.clientTop + b.height / 2,
    w: b.width
  };
}

// Tahtanın üstüne geçici efekt kutusu koyar
function efekt(x, y, w, h, css) {
  const e = document.createElement('div');
  e.className = 'efekt';
  e.style.cssText = `left:${x - w / 2}px;top:${y - h / 2}px;width:${w}px;height:${h}px;${css}`;
  tahtaEl.appendChild(e);
  return e;
}

const TOZ_KUM = 'radial-gradient(circle,#f3e6c4,#a98450)';
const TOZ_DUMAN = 'radial-gradient(circle,#666,#222)';
const TOZ_ALTIN = 'radial-gradient(circle,#fff6c0,#e0b030)';

// Etrafa saçılan toz / kıvılcım parçacıkları
function toz(x, y, adet, renk) {
  for (let i = 0; i < adet; i++) {
    const aci = (Math.PI * 2 * i) / adet + Math.random() * 0.4;
    const e = efekt(x, y, 14, 14, `border-radius:50%;background:${renk};`);
    e.animate([
      { transform: 'translate(0,0) scale(.6)', opacity: 0.9 },
      { transform: `translate(${Math.cos(aci) * 40}px,${Math.sin(aci) * 40}px) scale(1.8)`, opacity: 0 }
    ], { duration: 650, easing: 'ease-out' }).finished.then(() => e.remove());
  }
}

// Atın arkasında kalkan toz
function atTozu(x, y) {
  const e = efekt(x, y, 20, 20, `border-radius:50%;background:${TOZ_KUM};`);
  e.animate([
    { transform: 'scale(.4)', opacity: 0.8 },
    { transform: 'scale(1.8)', opacity: 0 }
  ], { duration: 500, easing: 'ease-out' }).finished.then(() => e.remove());
}

// Etrafa saçılan altın yıldızlar
function yildizTozu(x, y, adet) {
  for (let i = 0; i < adet; i++) {
    const aci = (Math.PI * 2 * i) / adet + Math.random() * 0.5;
    const mesafe = 30 + Math.random() * 35;
    const e = efekt(x, y, 20, 20,
      'display:flex;align-items:center;justify-content:center;font-size:18px;color:#ffe28a;text-shadow:0 0 6px #e0b030;');
    e.textContent = '✦';
    e.animate([
      { transform: 'translate(0,0) scale(.5) rotate(0deg)', opacity: 1 },
      { transform: `translate(${Math.cos(aci) * mesafe}px,${Math.sin(aci) * mesafe - 25}px) scale(1.3) rotate(180deg)`, opacity: 0 }
    ], { duration: 900, easing: 'ease-out' }).finished.then(() => e.remove());
  }
}

// Tahtayı sarsar
function titret(siddet, sure) {
  return tahtaEl.animate([
    { transform: 'translate(0,0)' },
    { transform: `translate(${siddet}px,${-siddet}px)` },
    { transform: `translate(${-siddet}px,${siddet}px)` },
    { transform: `translate(${siddet / 2}px,0)` },
    { transform: 'translate(0,0)' }
  ], { duration: sure }).finished;
}

// Büyük yazı efekti (TOKAT!, KALKAN! vb.)
function yaziEfekti(x, y, metin) {
  const e = efekt(x, y, 180, 40,
    'display:flex;align-items:center;justify-content:center;font-weight:bold;font-size:1.6rem;letter-spacing:2px;color:#fff;' +
    'text-shadow:0 0 6px #e04010,2px 0 0 #7a1530,-2px 0 0 #7a1530,0 2px 0 #7a1530;');
  e.textContent = metin;
  e.animate([
    { transform: 'scale(.2) rotate(-10deg)', opacity: 0 },
    { transform: 'scale(1.3) rotate(-10deg)', opacity: 1, offset: 0.3 },
    { transform: 'scale(1) rotate(-10deg)', opacity: 1, offset: 0.7 },
    { transform: 'scale(1) rotate(-10deg) translateY(-20px)', opacity: 0 }
  ], { duration: 900 }).finished.then(() => e.remove());
}

// Yenen taşı, verilen yöne dik bir çizgiden ikiye böler (kılıç darbesi)
function ikiyeBol(kurban, kurbanKare, ux, uy) {
  const tx = -uy;
  const ty = ux;
  const p1 = [50 + tx * 100, 50 + ty * 100];
  const p2 = [50 - tx * 100, 50 - ty * 100];

  const yarim = isaret => {
    const y = kurban.cloneNode(true);
    y.style.position = 'absolute';
    y.style.inset = '0';
    const n = [ux * 100 * isaret, uy * 100 * isaret];
    y.style.clipPath =
      `polygon(${p1[0]}% ${p1[1]}%,${p2[0]}% ${p2[1]}%,` +
      `${p2[0] + n[0]}% ${p2[1] + n[1]}%,${p1[0] + n[0]}% ${p1[1] + n[1]}%)`;
    kurbanKare.appendChild(y);
    return y;
  };

  const on = yarim(1);
  const arka = yarim(-1);
  kurban.style.visibility = 'hidden';

  return Promise.all([
    on.animate([
      { transform: 'translate(0,0) rotate(0deg)', opacity: 1 },
      { transform: `translate(${ux * 16}px,${uy * 16}px) rotate(14deg)`, opacity: 0 }
    ], { duration: 520, easing: 'ease-in', fill: 'forwards' }).finished,
    arka.animate([
      { transform: 'translate(0,0) rotate(0deg)', opacity: 1 },
      { transform: `translate(${-ux * 16}px,${-uy * 16}px) rotate(-14deg)`, opacity: 0 }
    ], { duration: 520, easing: 'ease-in', fill: 'forwards' }).finished
  ]);
}

// Yenen taşı 8 dilime ayırıp her yöne fırlatır (sur yıkıntısı)
function parcala(kurban, kurbanKare) {
  const nokta = [[0, 0], [50, 0], [100, 0], [100, 50], [100, 100], [50, 100], [0, 100], [0, 50]];
  const isler = nokta.map((p, i) => {
    const q = nokta[(i + 1) % nokta.length];
    const y = kurban.cloneNode(true);
    y.style.position = 'absolute';
    y.style.inset = '0';
    y.style.clipPath = `polygon(50% 50%,${p[0]}% ${p[1]}%,${q[0]}% ${q[1]}%)`;
    kurbanKare.appendChild(y);

    const mx = (p[0] + q[0]) / 2 - 50;
    const my = (p[1] + q[1]) / 2 - 50;
    const boy = Math.hypot(mx, my) || 1;
    const mesafe = 45 + Math.random() * 35;
    return y.animate([
      { transform: 'translate(0,0) rotate(0deg)', opacity: 1 },
      { transform: `translate(${mx / boy * mesafe}px,${my / boy * mesafe}px) rotate(${(Math.random() - 0.5) * 360}deg)`, opacity: 0 }
    ], { duration: 700, easing: 'ease-out', fill: 'forwards' }).finished;
  });
  kurban.style.visibility = 'hidden';
  return Promise.all(isler);
}

// ---------- YEME ANİMASYONLARI ----------

// Zülfikar: kavisli, ucu çatallı pala (ucu yukarı bakacak şekilde çizilmiştir)
const ZULFIKAR_SVG = `
  <svg viewBox="0 0 40 100" xmlns="http://www.w3.org/2000/svg" style="width:100%;height:100%;overflow:visible;filter:drop-shadow(0 0 4px rgba(255,255,255,.6))">
    <defs>
      <linearGradient id="gCelik" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stop-color="#e9f1f6"/>
        <stop offset=".5" stop-color="#9fb2c0"/>
        <stop offset="1" stop-color="#e9f1f6"/>
      </linearGradient>
    </defs>
    <g transform="translate(40 0) scale(-1 1)">
      <path d="M17 78C16 56 20 32 28 12L29 1L32 10L37 4C29 32 24 56 23 78Z"
            fill="url(#gCelik)" stroke="#2a3540" stroke-width="1.2" stroke-linejoin="round"/>
      <path d="M20 76C20 56 24 34 31 9" fill="none" stroke="#fff" stroke-opacity=".75" stroke-width="1"/>
      <rect x="11" y="78" width="18" height="4" rx="2" fill="url(#gAltin)" stroke="#5a3b05" stroke-width="1"/>
      <rect x="18" y="82" width="4" height="12" fill="#5a2a0e" stroke="#2a1205" stroke-width="1"/>
      <circle cx="20" cy="96" r="3.2" fill="url(#gAltin)" stroke="#5a3b05" stroke-width="1"/>
    </g>
  </svg>`;

// Yeniçeri: zülfikarı başının üstüne kaldırıp savurur
async function animYeniceri(c) {
  const { saldiran, kurban, kurbanKare, dx, dy, a, k } = c;
  const uzun = Math.hypot(k.x - a.x, k.y - a.y) || 1;
  const ux = (k.x - a.x) / uzun;
  const uy = (k.y - a.y) / uzun;
  const t0 = Math.atan2(ux, -uy) * 180 / Math.PI;   // kılıcın hedefe baktığı açı
  const oran = 0.5;

  // 1) Hücuma kalkar
  await saldiran.animate([
    { transform: 'translate(0,0) rotate(0deg)' },
    { transform: `translate(${dx * oran}px,${dy * oran - 6}px) rotate(-8deg)`, offset: 0.6 },
    { transform: `translate(${dx * oran}px,${dy * oran}px) rotate(0deg)` }
  ], { duration: 380, easing: 'ease-in', fill: 'forwards' }).finished;

  // 2) Zülfikarı çekip başının üstüne kaldırır
  const L = k.w * 1.5;
  const px = a.x + dx * oran + ux * k.w * 0.15;
  const py = a.y + dy * oran + uy * k.w * 0.15;
  const kilic = efekt(px, py - L * 0.38, L * 0.4, L, 'opacity:0;transform-origin:50% 88%;');
  kilic.innerHTML = ZULFIKAR_SVG;

  await kilic.animate([
    { transform: `rotate(${t0 - 100}deg) scale(.6)`, opacity: 0 },
    { transform: `rotate(${t0 - 130}deg) scale(1)`, opacity: 1 }
  ], { duration: 220, easing: 'ease-out', fill: 'forwards' }).finished;
  await bekle(120);

  // 3) Savurur: kılıcın ardında parlak bir iz kalır
  sesCal('zulfikar');
  const R = L * 0.8;
  const S = R * 2 + 40;
  const yayNokta = d => {
    const r = d * Math.PI / 180;
    return [S / 2 + R * Math.sin(r), S / 2 - R * Math.cos(r)];
  };
  const [x1, y1] = yayNokta(t0 - 70);
  const [x2, y2] = yayNokta(t0 + 70);

  const iz = efekt(px, py, S, S, '');
  iz.innerHTML =
    `<svg width="${S}" height="${S}" viewBox="0 0 ${S} ${S}" style="overflow:visible">` +
    `<path d="M${x1} ${y1}A${R} ${R} 0 0 1 ${x2} ${y2}" pathLength="1" fill="none" stroke="#fff4c2" stroke-width="6" ` +
    `stroke-linecap="round" style="filter:drop-shadow(0 0 6px #ffd35a);stroke-dasharray:1;stroke-dashoffset:1"/></svg>`;
  iz.querySelector('path').animate(
    [{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }],
    { duration: 170, delay: 50, easing: 'ease-out', fill: 'forwards' }
  );
  iz.animate([{ opacity: 1 }, { opacity: 1, offset: 0.6 }, { opacity: 0 }], { duration: 500, fill: 'forwards' })
    .finished.then(() => iz.remove());

  // Kılıç yediği taşın hizasına gelince taş ikiye bölünür
  let kesim = Promise.resolve();
  setTimeout(() => {
    titret(4, 200);
    toz(k.x, k.y, 6, TOZ_ALTIN);
    kesim = ikiyeBol(kurban, kurbanKare, ux, uy);
  }, 110);

  await kilic.animate([
    { transform: `rotate(${t0 - 130}deg) scale(1)` },
    { transform: `rotate(${t0 + 70}deg) scale(1)` }
  ], { duration: 220, easing: 'cubic-bezier(.6,0,.9,.5)', fill: 'forwards' }).finished;
  await kesim;

  // 4) Zafer: zülfikarı eğik tutarak yerine geçer
  await Promise.all([
    kilic.animate([
      { transform: `translate(0,0) rotate(${t0 + 70}deg) scale(1)` },
      { transform: `translate(${dx * (1 - oran)}px,${dy * (1 - oran)}px) rotate(25deg) scale(1.2)` }
    ], { duration: 300, easing: 'ease-out', fill: 'forwards' }).finished,
    saldiran.animate([
      { transform: `translate(${dx * oran}px,${dy * oran}px) rotate(0deg)` },
      { transform: `translate(${dx}px,${dy}px) rotate(0deg)` }
    ], { duration: 300, easing: 'ease-in', fill: 'forwards' }).finished
  ]);

  await bekle(250);
  await kilic.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 180, fill: 'forwards' }).finished;
  kilic.remove();
}

// Kule: Şahi topu ile ateş eder, yediği taşı sur yıkıntısı gibi parçalar
async function animKale(c) {
  const { saldiran, kurban, kurbanKare, dx, dy, a, k } = c;
  const uzun = Math.hypot(k.x - a.x, k.y - a.y) || 1;
  const ux = (k.x - a.x) / uzun;
  const uy = (k.y - a.y) / uzun;

  // 1) Top hazırlanır: kule hafifçe geri çekilir
  await saldiran.animate([
    { transform: 'translate(0,0) scale(1)' },
    { transform: `translate(${-ux * 6}px,${-uy * 6}px) scale(1.06)` }
  ], { duration: 300, fill: 'forwards' }).finished;

  // 2) Ateş! Alev, duman ve geri tepme
  sesCal('top');
  titret(6, 300);
  const agiz = { x: a.x + ux * k.w * 0.45, y: a.y + uy * k.w * 0.45 };

  const alev = efekt(agiz.x, agiz.y, k.w * 0.9, k.w * 0.9,
    'border-radius:50%;background:radial-gradient(circle,#fff6c0,#ffb030 40%,rgba(224,64,16,0) 70%);');
  alev.animate([
    { transform: 'scale(.3)', opacity: 1 },
    { transform: 'scale(1.4)', opacity: 0 }
  ], { duration: 300, easing: 'ease-out' }).finished.then(() => alev.remove());

  for (let i = 0; i < 5; i++) {
    const duman = efekt(agiz.x, agiz.y, 22, 22, `border-radius:50%;background:${TOZ_DUMAN};`);
    duman.animate([
      { transform: 'translate(0,0) scale(.5)', opacity: 0.8 },
      { transform: `translate(${ux * (20 + i * 12) + (Math.random() - 0.5) * 24}px,${uy * (20 + i * 12) + (Math.random() - 0.5) * 24 - 10}px) scale(2.2)`, opacity: 0 }
    ], { duration: 800, easing: 'ease-out' }).finished.then(() => duman.remove());
  }

  saldiran.animate([
    { transform: `translate(${-ux * 6}px,${-uy * 6}px) scale(1.06)` },
    { transform: `translate(${-ux * 16}px,${-uy * 16}px) scale(1)`, offset: 0.3 },
    { transform: 'translate(0,0) scale(1)' }
  ], { duration: 450, easing: 'ease-out', fill: 'forwards' });

  // 3) Gülle düz bir hatta uçar
  const gulle = efekt(agiz.x, agiz.y, 20, 20,
    'border-radius:50%;background:radial-gradient(circle at 35% 35%,#888,#111);box-shadow:0 0 12px 5px rgba(255,140,30,.8);');
  await gulle.animate([
    { transform: 'translate(0,0) scale(1)' },
    { transform: `translate(${k.x - agiz.x}px,${k.y - agiz.y}px) scale(.8)` }
  ], { duration: 200, easing: 'ease-in', fill: 'forwards' }).finished;
  gulle.remove();

  // 4) Çarpma: taş sur yıkıntısı gibi parçalanır
  sesCal('carpma');
  titret(10, 350);
  const flas = efekt(k.x, k.y, k.w * 1.4, k.w * 1.4,
    'border-radius:50%;background:radial-gradient(circle,#fff6c0,#ffb030 45%,rgba(200,60,0,0) 70%);');
  flas.animate([
    { transform: 'scale(.3)', opacity: 1 },
    { transform: 'scale(1.7)', opacity: 0 }
  ], { duration: 450, easing: 'ease-out' }).finished.then(() => flas.remove());
  toz(k.x, k.y, 10, TOZ_KUM);
  await parcala(kurban, kurbanKare);

  // 5) Kule yerine ilerler
  await saldiran.animate([
    { transform: 'translate(0,0) rotate(0deg)' },
    { transform: `translate(${dx * 0.5}px,${dy * 0.5}px) rotate(-3deg)`, offset: 0.5 },
    { transform: `translate(${dx}px,${dy}px) rotate(0deg)` }
  ], { duration: 380, easing: 'ease-in-out', fill: 'forwards' }).finished;
  atTozu(k.x, k.y + k.w * 0.25);
}

// Sipahi: dörtnala hücum eder, cirit (mızrak) fırlatır, atıyla şahlanır
async function animAt(c) {
  const { saldiran, kurban, dx, dy, a, k } = c;
  const uzun = Math.hypot(k.x - a.x, k.y - a.y) || 1;
  const ux = (k.x - a.x) / uzun;
  const uy = (k.y - a.y) / uzun;
  const aci = Math.atan2(k.y - a.y, k.x - a.x);
  const yan = ux >= 0 ? 1 : -1;
  const oran = 0.6;   // cirit atılacak mesafe

  // 1) Dörtnala: zıplayarak yaklaşır, arkasında toz bırakır
  const adim = 8;
  const hareket = [];
  for (let i = 0; i <= adim; i++) {
    const t = i / adim;
    hareket.push({
      transform: `translate(${dx * oran * t}px,${dy * oran * t - (i % 2 ? 9 : 0)}px) rotate(${i % 2 ? yan * -6 : 0}deg)`
    });
  }
  for (let i = 1; i <= 6; i++) {
    setTimeout(() => {
      atTozu(a.x + dx * oran * (i / 6), a.y + dy * oran * (i / 6) + k.w * 0.25);
    }, i * 90);
  }
  await saldiran.animate(hareket, { duration: 600, easing: 'linear', fill: 'forwards' }).finished;

  // 2) Cirit fırlatır
  const sx = a.x + dx * oran;
  const sy = a.y + dy * oran;
  const boy = k.w * 1.3;
  const mizrak = efekt(sx, sy, boy, 5,
    'border-radius:3px;background:linear-gradient(90deg,#6b4a1e 0%,#8a6428 80%,#fff2a8 82%,#e0b030 100%);box-shadow:0 0 6px rgba(255,226,138,.7);');
  const ex = (k.x - ux * boy / 2) - sx;
  const ey = (k.y - uy * boy / 2) - sy;

  sesCal('cirit');
  await mizrak.animate([
    { transform: `translate(0,0) rotate(${aci}rad)`, opacity: 1 },
    { transform: `translate(${ex}px,${ey}px) rotate(${aci}rad)`, opacity: 1 }
  ], { duration: 220, easing: 'ease-in', fill: 'forwards' }).finished;

  // 3) Saplanma: yenen taş devrilir
  titret(5, 220);
  toz(k.x, k.y, 6, TOZ_ALTIN);
  mizrak.animate([
    { opacity: 1 },
    { opacity: 1, offset: 0.6 },
    { opacity: 0 }
  ], { duration: 800, fill: 'forwards' }).finished.then(() => mizrak.remove());

  kurban.style.transformOrigin = '50% 90%';
  await kurban.animate([
    { transform: 'translate(0,0) rotate(0deg)', opacity: 1 },
    { transform: `translate(${ux * k.w * 0.35}px,${uy * k.w * 0.35}px) rotate(${yan * 25}deg)`, opacity: 1, offset: 0.25 },
    { transform: `translate(${ux * k.w * 0.6}px,${uy * k.w * 0.6 + 10}px) rotate(${yan * 90}deg)`, opacity: 1, offset: 0.7 },
    { transform: `translate(${ux * k.w * 0.6}px,${uy * k.w * 0.6 + 10}px) rotate(${yan * 90}deg)`, opacity: 0 }
  ], { duration: 800, easing: 'ease-in', fill: 'forwards' }).finished;

  // 4) Yerine atılır ve şahlanır
  atTozu(k.x, k.y + k.w * 0.25);
  await saldiran.animate([
    { transform: `translate(${dx * oran}px,${dy * oran}px) rotate(0deg)` },
    { transform: `translate(${dx}px,${dy}px) rotate(0deg)` }
  ], { duration: 260, easing: 'ease-in', fill: 'forwards' }).finished;

  await saldiran.animate([
    { transform: `translate(${dx}px,${dy}px) rotate(0deg) scale(1)` },
    { transform: `translate(${dx}px,${dy - 8}px) rotate(${yan * -22}deg) scale(1.15)`, offset: 0.5 },
    { transform: `translate(${dx}px,${dy}px) rotate(0deg) scale(1)` }
  ], { duration: 380, fill: 'forwards' }).finished;
}

// Müneccim: usturlap halkaları, gökten hilal ve yıldız, yıldız tozuna dönüşüm
const USTURLAP_DIS = `
  <svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" style="width:100%;height:100%">
    <circle cx="50" cy="50" r="47" fill="none" stroke="#e0b030" stroke-width="3"/>
    <circle cx="50" cy="50" r="41" fill="none" stroke="#fff2a8" stroke-width="3" stroke-dasharray="1.5 5.2"/>
    <circle cx="50" cy="50" r="35" fill="none" stroke="#e0b030" stroke-width="1"/>
  </svg>`;

const USTURLAP_IC = `
  <svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" style="width:100%;height:100%">
    <circle cx="50" cy="50" r="28" fill="rgba(255,226,138,.15)" stroke="#fff2a8" stroke-width="1.5"/>
    <path d="M50 20v60M20 50h60" stroke="#e0b030" stroke-width="1.5"/>
    <path d="M29 29l42 42M71 29L29 71" stroke="#e0b030" stroke-width="1" opacity=".7"/>
    <circle cx="50" cy="50" r="4" fill="#fff2a8"/>
  </svg>`;

const HILAL_YILDIZ = `
  <svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" style="width:100%;height:100%;filter:drop-shadow(0 0 8px rgba(255,220,120,.9))">
    <path d="M60 15A35 35 0 0 0 60 85A37 37 0 0 1 60 15z" fill="url(#gAltin)" stroke="#5a3b05" stroke-width="2"/>
    <polygon points="53,39 55.6,46.4 63.5,46.6 57.2,51.4 59.5,58.9 53,54.4 46.5,58.9 48.8,51.4 42.5,46.6 50.4,46.4"
             fill="url(#gAltin)" stroke="#5a3b05" stroke-width="1.5"/>
  </svg>`;

async function animFil(c) {
  const { saldiran, kurban, dx, dy, k } = c;
  const halka = k.w * 1.7;

  // 1) Müneccim yükselir ve parlar
  await saldiran.animate([
    { filter: 'brightness(1)', transform: 'translate(0,0) scale(1)' },
    { filter: 'brightness(1.8) drop-shadow(0 0 8px #ffe28a)', transform: 'translate(0,-8px) scale(1.2)' }
  ], { duration: 350, fill: 'forwards' }).finished;

  // 2) Usturlap halkaları yenecek taşın etrafında belirip döner
  sesCal('buyu');
  const dis = efekt(k.x, k.y, halka, halka, 'opacity:0;');
  const ic = efekt(k.x, k.y, halka * 0.75, halka * 0.75, 'opacity:0;');
  dis.innerHTML = USTURLAP_DIS;
  ic.innerHTML = USTURLAP_IC;
  const dondur = (el, derece) => el.animate([
    { transform: 'scale(.2) rotate(0deg)', opacity: 0 },
    { transform: `scale(1) rotate(${derece * 0.4}deg)`, opacity: 1, offset: 0.35 },
    { transform: `scale(1) rotate(${derece}deg)`, opacity: 1 }
  ], { duration: 900, easing: 'ease-out', fill: 'forwards' });
  dondur(dis, 270);
  dondur(ic, -360);
  await bekle(450);

  // 3) Gökten altın hilal ve yıldız iner
  const hilal = efekt(k.x, k.y, k.w * 1.3, k.w * 1.3, 'opacity:0;');
  hilal.innerHTML = HILAL_YILDIZ;
  await hilal.animate([
    { transform: 'translateY(-320px) scale(2.2) rotate(-40deg)', opacity: 0 },
    { transform: 'translateY(-160px) scale(1.7) rotate(-20deg)', opacity: 1, offset: 0.4 },
    { transform: 'translateY(0) scale(1) rotate(0deg)', opacity: 1 }
  ], { duration: 450, easing: 'cubic-bezier(.5,0,1,.6)', fill: 'forwards' }).finished;

  // 4) Çarpma: taş yıldız tozuna dönüşür
  sesCal('hilal');
  titret(5, 250);
  yildizTozu(k.x, k.y, 14);

  const flas = efekt(k.x, k.y, k.w * 1.4, k.w * 1.4,
    'border-radius:50%;background:radial-gradient(circle,#fff,rgba(255,226,138,0) 70%);');
  flas.animate([
    { transform: 'scale(.3)', opacity: 1 },
    { transform: 'scale(1.6)', opacity: 0 }
  ], { duration: 450, easing: 'ease-out' }).finished.then(() => flas.remove());

  hilal.animate([
    { transform: 'scale(1)', opacity: 1 },
    { transform: 'scale(1.5)', opacity: 0 }
  ], { duration: 500, fill: 'forwards' }).finished.then(() => hilal.remove());

  await kurban.animate([
    { filter: 'brightness(1)', transform: 'scale(1) rotate(0deg)', opacity: 1 },
    { filter: 'brightness(3) sepia(1) saturate(3)', transform: 'scale(1.1) rotate(90deg)', opacity: 1, offset: 0.3 },
    { filter: 'brightness(3) sepia(1) saturate(3)', transform: 'scale(.15) rotate(540deg)', opacity: 0 }
  ], { duration: 800, fill: 'forwards' }).finished;

  [dis, ic].forEach(el => el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 300, fill: 'forwards' }));

  // 5) Müneccim yerine süzülür
  await saldiran.animate([
    { transform: 'translate(0,-8px) scale(1.2)' },
    { transform: `translate(${dx}px,${dy}px) scale(1)` }
  ], { duration: 350, fill: 'forwards' }).finished;
}

// Sadrazam: emir verir, gökten top güllesi düşer
async function animVezir(c) {
  const { saldiran, kurban, dx, dy, k } = c;

  await saldiran.animate([
    { transform: 'scale(1)' },
    { transform: 'scale(1.3)' },
    { transform: 'scale(1)' },
    { transform: 'scale(1.3)' },
    { transform: 'scale(1)' }
  ], { duration: 450 }).finished;

  const gulle = efekt(k.x, k.y, 22, 22,
    'border-radius:50%;background:radial-gradient(circle at 35% 35%,#777,#111);box-shadow:0 0 10px 4px rgba(255,120,0,.8);');
  await gulle.animate([
    { transform: 'translateY(-320px) scale(2.2)', opacity: 1 },
    { transform: 'translateY(0) scale(1)', opacity: 1 }
  ], { duration: 420, easing: 'cubic-bezier(.5,0,1,.6)' }).finished;
  gulle.remove();

  sesCal('top');
  titret(8, 350);

  const patla = efekt(k.x, k.y, k.w * 1.2, k.w * 1.2,
    'border-radius:50%;background:radial-gradient(circle,#fff6c0,#ffb030 40%,#e04010 70%,rgba(200,40,0,0) 72%);');
  patla.animate([
    { transform: 'scale(.2)', opacity: 1 },
    { transform: 'scale(1.8)', opacity: 0 }
  ], { duration: 550, easing: 'ease-out' }).finished.then(() => patla.remove());

  const halka = efekt(k.x, k.y, k.w, k.w,
    'border-radius:50%;border:4px solid rgba(255,220,150,.9);');
  halka.animate([
    { transform: 'scale(.3)', opacity: 1 },
    { transform: 'scale(2.6)', opacity: 0 }
  ], { duration: 600, easing: 'ease-out' }).finished.then(() => halka.remove());

  toz(k.x, k.y, 10, TOZ_DUMAN);

  kurban.animate([
    { transform: 'translateY(0) scale(1) rotate(0deg)', opacity: 1 },
    { transform: 'translateY(-50px) scale(1.4) rotate(200deg)', opacity: 0 }
  ], { duration: 600, easing: 'ease-out', fill: 'forwards' });
  await bekle(500);

  await saldiran.animate([
    { transform: 'translate(0,0)' },
    { transform: `translate(${dx}px,${dy}px)` }
  ], { duration: 300, fill: 'forwards' }).finished;
}

// Padişah: Osmanlı tokadı!
async function animSah(c) {
  const { saldiran, kurban, dx, dy, a, k } = c;

  // Tokadın yönü: saldıranın yediği taşa doğru
  const uzun = Math.hypot(k.x - a.x, k.y - a.y) || 1;
  const ux = (k.x - a.x) / uzun;
  const uy = (k.y - a.y) / uzun;
  const px = -uy;   // yana doğru (savuruş yönü)
  const py = ux;

  // 1) Ağır ağır yaklaşır
  await saldiran.animate([
    { transform: 'translate(0,0) scale(1)' },
    { transform: `translate(${dx * 0.6}px,${dy * 0.6}px) scale(1.15)` }
  ], { duration: 500, easing: 'ease-in-out', fill: 'forwards' }).finished;

  // 2) Elini arkaya çeker
  const el = efekt(k.x, k.y, k.w, k.w,
    `display:flex;align-items:center;justify-content:center;font-size:${k.w * 0.85}px;line-height:1;opacity:0;`);
  el.textContent = '✋';

  const bas = `translate(${px * k.w * 1.1}px,${py * k.w * 1.1}px) rotate(-70deg)`;
  const son = `translate(${-px * k.w * 0.9}px,${-py * k.w * 0.9}px) rotate(55deg)`;

  await el.animate([
    { transform: bas + ' scale(.6)', opacity: 0 },
    { transform: bas + ' scale(1)', opacity: 1 }
  ], { duration: 250, fill: 'forwards' }).finished;

  await bekle(120);

  // 3) Savurur
  await el.animate([
    { transform: bas, opacity: 1 },
    { transform: son, opacity: 1 }
  ], { duration: 160, easing: 'cubic-bezier(.7,0,1,1)', fill: 'forwards' }).finished;

  // 4) Çat! Tokat patlar
  sesCal('tokat');
  titret(9, 300);

  el.animate([{ opacity: 1 }, { opacity: 0 }],
    { duration: 300, delay: 100, fill: 'forwards' }).finished.then(() => el.remove());

  const halka = efekt(k.x, k.y, k.w, k.w,
    'border-radius:50%;border:4px solid rgba(255,255,255,.9);');
  halka.animate([
    { transform: 'scale(.3)', opacity: 1 },
    { transform: 'scale(2.2)', opacity: 0 }
  ], { duration: 450, easing: 'ease-out' }).finished.then(() => halka.remove());

  yaziEfekti(k.x, k.y - k.w * 0.9, cevir('tokatYazi'));
  toz(k.x, k.y, 10, TOZ_ALTIN);

  // 5) Yenen taş havada dönerek tahtanın dışına uçar
  const m = k.w;
  await kurban.animate([
    { transform: 'translate(0,0) rotate(0deg) scale(1)', opacity: 1 },
    { transform: `translate(${ux * m * 3}px,${uy * m * 3 - 60}px) rotate(900deg) scale(.8)`, opacity: 1, offset: 0.5 },
    { transform: `translate(${ux * m * 6}px,${uy * m * 6}px) rotate(1800deg) scale(.3)`, opacity: 0 }
  ], { duration: 1000, easing: 'ease-out', fill: 'forwards' }).finished;

  // 6) Padişah yerine kurulur
  await saldiran.animate([
    { transform: `translate(${dx * 0.6}px,${dy * 0.6}px) scale(1.15)` },
    { transform: `translate(${dx}px,${dy}px) scale(1)` }
  ], { duration: 350, fill: 'forwards' }).finished;
}

const ANIM = {
  p: animYeniceri,
  r: animKale,
  n: animAt,
  b: animFil,
  q: animVezir,
  k: animSah
};

async function yemeAnimasyonu(h) {
  const saldiranKare = kareEl(h.from);
  const hedefKare = kareEl(h.to);
  // En passant'ta yenen piyon, varış karesinde değil yan karededir
  const kurbanKare = kareEl(h.flags.includes('e') ? h.to[0] + h.from[1] : h.to);
  if (!saldiranKare || !hedefKare || !kurbanKare) return;

  const saldiran = saldiranKare.querySelector('.tas');
  const kurban = kurbanKare.querySelector('.tas');
  if (!saldiran || !kurban) return;

  // Seçim ve hedef vurgularını kaldır
  tahtaEl.querySelectorAll('.hedef, .secili').forEach(e => e.classList.remove('hedef', 'yem', 'secili'));

  // Hareket eden taşlar diğer karelerin üstünde görünsün
  saldiranKare.style.zIndex = 50;
  kurbanKare.style.zIndex = 40;

  const a = merkez(saldiranKare);
  const k = merkez(kurbanKare);
  const t = merkez(hedefKare);

  await ANIM[h.piece]({
    saldiran, kurban, kurbanKare, a, k,
    dx: t.x - a.x,
    dy: t.y - a.y
  });
}

// ---------- SORU SİSTEMİ ----------
function karistir(dizi) {
  const d = dizi.slice();
  for (let i = d.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [d[i], d[j]] = [d[j], d[i]];
  }
  return d;
}

// Aynı soru tükenmeden tekrar çıkmaz
function soruSec(tip) {
  const havuz = (typeof SORULAR !== 'undefined' && SORULAR[tip]) || [];
  if (havuz.length === 0) return null;
  if (kullanilan[tip].length >= havuz.length) kullanilan[tip] = [];
  let i;
  do {
    i = Math.floor(Math.random() * havuz.length);
  } while (kullanilan[tip].includes(i));
  kullanilan[tip].push(i);
  return havuz[i];
}

// Soruyu gösterir, doğru bilinirse true, bilinemezse false döner
function soruSor(hamle) {
  return new Promise(coz => {
    const soru = soruSec(hamle.captured);
    if (!soru) { coz(true); return; }   // soru yoksa taş serbestçe yenir
    soruBekleyen = coz;

    const zor = ZORLUK[hamle.captured];
    soruBaslikEl.textContent =
      cevir('soruBaslik', adi(oyun.turn()), ISIM[hamle.piece], ISIM[hamle.captured]);
    soruZorlukEl.textContent = cevir('zorluk') + '★'.repeat(zor) + '☆'.repeat(5 - zor);

    // Seçili dilde çeviri varsa onu kullan, yoksa Türkçesini göster
    let ceviri = soru;
    const aday = ayar.dil !== 'tr' ? soru[ayar.dil] : null;
    if (aday && aday.soru && aday.siklar && aday.siklar.length === soru.siklar.length) {
      ceviri = aday;
    }
    soruMetinEl.textContent = ceviri.soru;

    if (oyun.in_check() && hamle.piece === 'k') {
      soruNotEl.textContent = cevir('notSahCekili', SAH_HAKKI, sahHata);
    } else if (oyun.in_check()) {
      soruNotEl.textContent = cevir('notCekili');
    } else {
      soruNotEl.textContent = cevir('notNormal');
    }

    let secenekler = ceviri.siklar.map((m, i) => ({ m, dogru: i === soru.dogru }));
    if (SIKLARI_KARISTIR) secenekler = karistir(secenekler);

    soruSiklarEl.innerHTML = '';
    const butonlar = secenekler.map((s, i) => {
      const b = document.createElement('button');
      b.className = 'sik';
      b.textContent = `${'ABCD'[i]}) ${s.m}`;
      soruSiklarEl.appendChild(b);
      return b;
    });

    let zamanlayici = null;
    // i = -1: süre doldu (yanlış sayılır)
    const cevapla = i => {
      if (soruBekleyen !== coz) return;   // zaten cevaplandı ya da oyun bitti
      soruBekleyen = null;
      clearInterval(zamanlayici);
      butonlar.forEach(x => { x.disabled = true; });
      secenekler.forEach((s, j) => { if (s.dogru) butonlar[j].classList.add('dogru'); });
      const dogru = i >= 0 && secenekler[i].dogru;
      if (i >= 0 && !dogru) butonlar[i].classList.add('yanlis');
      sesCal(dogru ? 'dogru' : 'yanlis');
      setTimeout(() => {
        soruKaplamaEl.classList.add('gizli');
        coz(dogru);
      }, 1300);
    };
    butonlar.forEach((b, i) => b.addEventListener('click', () => cevapla(i)));

    // Çevrimiçi oyunda soru süresi sınırlı (saat durduğu için bekletme kötüye kullanılmasın)
    if (oyunModu === 'online') {
      let kalan = SORU_LIMIT;
      const notMetni = soruNotEl.textContent;
      const yaz = () => { soruNotEl.textContent = `⏳ ${kalan} sn — ${notMetni}`; };
      yaz();
      zamanlayici = setInterval(() => {
        if (soruBekleyen !== coz) { clearInterval(zamanlayici); return; }
        kalan--;
        if (kalan <= 0) { cevapla(-1); return; }
        yaz();
      }, 1000);
    }

    soruKaplamaEl.classList.remove('gizli');
  });
}

// Sorularda eksik/hatalı yer varsa konsola uyarı yazar
function sorulariDenetle() {
  if (typeof SORULAR === 'undefined') {
    console.warn('sorular.js yüklenmemiş, taşlar sorusuz yenecek.');
    return;
  }
  ['p', 'n', 'b', 'r', 'q'].forEach(t => {
    const liste = SORULAR[t] || [];
    if (liste.length !== 10) console.warn(`${ISIM[t]}: ${liste.length} soru var (10 olmalı)`);
    liste.forEach((s, i) => {
      if (!s.siklar || s.siklar.length !== 4 || !(s.dogru >= 0 && s.dogru < 4)) {
        console.warn(`${ISIM[t]} soru ${i + 1}: 4 şık ve 0-3 arası doğru cevap olmalı`);
      }
    });
  });
}

// ---------- KALKAN (yanlış cevap) ----------
const KALKAN_SVG = `
  <svg viewBox="0 0 45 45" xmlns="http://www.w3.org/2000/svg" style="width:100%;height:100%;filter:drop-shadow(0 3px 3px rgba(0,0,0,.6))">
    <circle cx="22.5" cy="22.5" r="19" fill="url(#gAltin)" stroke="#5a3b05" stroke-width="1.5"/>
    <circle cx="22.5" cy="22.5" r="14.5" fill="url(#gb)" stroke="#e0b030" stroke-width="1.2"/>
    <path d="M22.5 8v29M8 22.5h29M12.2 12.2l20.6 20.6M32.8 12.2L12.2 32.8" stroke="#e0b030" stroke-width="1" opacity=".7"/>
    <circle cx="22.5" cy="22.5" r="4" fill="url(#gAltin)" stroke="#5a3b05" stroke-width=".8"/>
  </svg>`;

// Yenilmek istenen taş kalkan alır, saldıran taş geri savrulur
async function kalkanAnimasyonu(h) {
  const saldiranKare = kareEl(h.from);
  const hedefKare = kareEl(h.to);
  const kurbanKare = kareEl(h.flags.includes('e') ? h.to[0] + h.from[1] : h.to);
  if (!saldiranKare || !hedefKare || !kurbanKare) return;

  const saldiran = saldiranKare.querySelector('.tas');
  const kurban = kurbanKare.querySelector('.tas');
  if (!saldiran || !kurban) return;

  saldiranKare.style.zIndex = 50;
  kurbanKare.style.zIndex = 40;

  const a = merkez(saldiranKare);
  const k = merkez(kurbanKare);
  const t = merkez(hedefKare);
  const dx = t.x - a.x;
  const dy = t.y - a.y;
  const uzun = Math.hypot(k.x - a.x, k.y - a.y) || 1;
  const ux = (k.x - a.x) / uzun;
  const uy = (k.y - a.y) / uzun;

  // Kalkan, saldırana bakan tarafta belirir
  const kalkan = efekt(k.x - ux * k.w * 0.3, k.y - uy * k.w * 0.3, k.w * 1.05, k.w * 1.05, '');
  kalkan.innerHTML = KALKAN_SVG;
  kalkan.animate([
    { transform: 'scale(0) rotate(-40deg)', opacity: 0 },
    { transform: 'scale(1.25) rotate(8deg)', opacity: 1, offset: 0.6 },
    { transform: 'scale(1) rotate(0deg)', opacity: 1 }
  ], { duration: 260, fill: 'forwards' });

  // Saldıran taş atılır
  await saldiran.animate([
    { transform: 'translate(0,0)' },
    { transform: `translate(${dx * 0.8}px,${dy * 0.8}px)` }
  ], { duration: 280, easing: 'ease-in', fill: 'forwards' }).finished;

  // Çarpma
  sesCal('kalkan');
  titret(8, 300);
  toz(k.x, k.y, 8, TOZ_ALTIN);
  yaziEfekti(k.x, k.y - k.w * 0.9, cevir('kalkanYazi'));
  kurban.animate([
    { transform: 'translate(0,0)' },
    { transform: `translate(${ux * 6}px,${uy * 6}px)` },
    { transform: 'translate(0,0)' }
  ], { duration: 220 });

  // Saldıran taş dönerek eski karesine savrulur
  await saldiran.animate([
    { transform: `translate(${dx * 0.8}px,${dy * 0.8}px) rotate(0deg)` },
    { transform: `translate(${-ux * k.w * 0.3}px,${-uy * k.w * 0.3}px) rotate(-300deg)`, offset: 0.75 },
    { transform: 'translate(0,0) rotate(-360deg)' }
  ], { duration: 650, easing: 'ease-out', fill: 'forwards' }).finished;

  await kalkan.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 250, fill: 'forwards' }).finished;
}

// ---------- SIRA DEĞİŞTİRME ----------
// chess.js'te "pas geçme" olmadığı için konumdaki sırayı elle çeviriyoruz
function siraDegistir() {
  const p = oyun.fen().split(' ');
  p[1] = p[1] === 'w' ? 'b' : 'w';
  p[3] = '-';   // en passant hakkı biter
  if (!oyun.load(p.join(' '))) console.error('Sıra değiştirilemedi:', p.join(' '));
}

// ---------- HAMLE ----------
async function hamleYap(hamle, bot) {
  await hamleYapIc(hamle, bot);
  botKontrol();   // sıra bota geçtiyse bot oynar
}

async function hamleYapIc(hamle, bot, uzak) {
  if (ozelBitis) return;   // süre dolmuş ya da oyun bitmiş
  const sessiz = !!(uzak && uzak.sessiz);
  kilit = true;
  try {
    // Taş yenecekse önce soru (botta ve rakibin hamlesinde soru penceresi yok)
    if (hamle.captured) {
      saatDurdur();   // soru süresince saat durur, kaldığı yerden devam eder
      let dogru;
      if (uzak) {
        dogru = uzak.ok;
        if (!sessiz) {
          toast(uzak.mesaj);
          await bekle(900);
        }
      } else if (bot) {
        dogru = botDogruBilir(hamle.captured);
        toast(cevir(dogru ? 'botBildi' : 'botBilemedi'));
        await bekle(900);
      } else {
        if (oyunModu === 'online') OnlineSatranc.soruBasladi();
        dogru = await soruSor(hamle);
      }
      if (ozelBitis) return;   // soru sırasında oyun bittiyse
      if (!dogru) {
        await yanlisCevap(hamle, bot, uzak);
        return;
      }
    }
    await hamleyiUygula(hamle, bot, uzak);
  } catch (e) {
    console.error(e);
    ciz();
  } finally {
    kilit = false;
    saatDevam();   // animasyonlar bitti, sırası gelenin saati işlesin
    if (oyunModu === 'online' && !uzak) OnlineSatranc.bitisKontrol();
  }
}

async function hamleyiUygula(hamle, bot, uzak) {
  const sessiz = !!(uzak && uzak.sessiz);
  let terfi;
  if (hamle.flags.includes('p')) {
    terfi = uzak ? uzak.terfi : (bot ? (hamle.promotion || 'q') : await terfiSec(hamle.color));
  }
  if (ozelBitis) return;   // terfi seçilirken süre dolmuş olabilir

  const sonuc = oyun.move({ from: hamle.from, to: hamle.to, promotion: terfi });
  saatHamle(sonuc.color);   // süre durur, artış eklenir
  if (oyunModu === 'online' && !uzak) {
    OnlineSatranc.gonder({
      from: sonuc.from, to: sonuc.to, promotion: sonuc.promotion || '', ok: true, saat: saatAnlik()
    });
  }
  kayit.push({
    from: sonuc.from, to: sonuc.to, san: sonuc.san,
    color: sonuc.color, captured: sonuc.captured
  });
  sahHata = 0;
  yasak.clear();
  bildirim = '';
  secili = null;
  hamleler = [];

  // Taş yenildiyse o taşa özgü animasyon
  if (sonuc.captured && !sessiz) {
    try {
      await yemeAnimasyonu(sonuc);
    } catch (e) {
      console.error(e);
    }
  }

  if (!sessiz) {
    if (oyun.in_checkmate()) sesCal('mat');
    else if (oyun.in_check()) sesCal('sah');
    else if (!sonuc.captured) sesCal('hamle');
  }

  ciz();
  if (sonuc.promotion && !sessiz) {
    try { await terfiAnimasyonu(sonuc); } catch (e) { console.error(e); }
  }
}

async function yanlisCevap(hamle, bot, uzak) {
  const sessiz = !!(uzak && uzak.sessiz);
  saatPas(oyun.turn());   // süre durur, sıra geçecekse artış eklenir
  if (oyunModu === 'online' && !uzak) {
    OnlineSatranc.gonder({ from: hamle.from, to: hamle.to, promotion: '', ok: false, saat: saatAnlik() });
  }
  tahtaEl.querySelectorAll('.hedef, .secili').forEach(e => e.classList.remove('hedef', 'yem', 'secili'));
  if (!sessiz) await kalkanAnimasyonu(hamle);

  const renk = oyun.turn();
  secili = null;
  hamleler = [];
  kayit.push({ color: renk, san: hamle.san, pas: true, captured: null });

  // ŞAH ÇEKİLİYKEN: sıra geçmez
  if (oyun.in_check()) {
    // Şah kendisi yiyorsa ilk yanlışta ikinci şans: hamle kilitlenmez
    if (hamle.piece === 'k') {
      sahHata++;
      if (sahHata < SAH_HAKKI) {
        bildirim = bot ? '' : cevir('ikinciSans', SAH_HAKKI - sahHata);
        ciz();
        return;
      }
    }

    // Hak bittiyse ya da şah dışı bir taşsa o hamle bu sıra kilitlenir
    yasak.add(hamle.from + hamle.to);
    const kalan = oyun.moves({ verbose: true })
      .filter(h => h.captured !== 'k' && !yasak.has(h.from + h.to));

    if (kalan.length === 0) {
      // Şahı kurtaracak hiçbir hamle kalmadı
      const kazanan = renk === 'w' ? 'b' : 'w';
      ozelBitis = soruMatMesaji(renk, kazanan);
      ozelBilgi = { kaybeden: renk, tur: 'mat' };
      sesCal('mat');
    } else {
      bildirim = bot ? '' : cevir('kilitlendi', hamle.san);
    }
    ciz();
    return;
  }

  // ŞAH ÇEKİLİ DEĞİLKEN: şah dahil herkes için sıra rakibe geçer
  bildirim = '';
  sahHata = 0;
  siraDegistir();
  ciz();
}

// ---------- SAĞ TIKLA OK ÇİZME (chess.com gibi) ----------
const OK_RENK = { yesil: '#3f9b3a', kirmizi: '#d63b3b', mavi: '#3a7bd5', sari: '#e6a817' };

let oklar = [];      // { from, to, renk }
let daireler = [];   // { kare, renk }
let okBas = null;    // sağ tuşa basılan kare
let okSimdi = null;  // sürüklerken üzerinde durulan kare
let okRenk = 'yesil';

// Kare adından, tahtadaki (8x8 birimlik) merkez noktası. Tahta dönükse ona göre
function kareMerkezi(ad) {
  const f = 'abcdefgh'.indexOf(ad[0]);
  const n = parseInt(ad[1], 10);
  const j = tahtaTers ? 7 - f : f;
  const i = tahtaTers ? n - 1 : 8 - n;
  return [j + 0.5, i + 0.5];
}

function okSekli(x1, y1, x2, y2, renk, saydamlik) {
  const adx = Math.abs(x2 - x1);
  const ady = Math.abs(y2 - y1);
  const basUzun = 0.34;
  const basGenis = 0.4;
  const kalin = 0.15;

  // At hamlesi şeklindeyse L biçimli ok
  let noktalar;
  if ((adx === 1 && ady === 2) || (adx === 2 && ady === 1)) {
    const koseX = ady === 2 ? x1 : x2;
    const koseY = ady === 2 ? y2 : y1;
    noktalar = [[x1, y1], [koseX, koseY], [x2, y2]];
  } else {
    noktalar = [[x1, y1], [x2, y2]];
  }

  const son = noktalar[noktalar.length - 1];
  const onceki = noktalar[noktalar.length - 2];
  const bx = son[0] - onceki[0];
  const by = son[1] - onceki[1];
  const boy = Math.hypot(bx, by) || 1;
  const ux = bx / boy;
  const uy = by / boy;

  // Gövde, ok başının tabanında biter
  const taban = [son[0] - ux * basUzun, son[1] - uy * basUzun];
  const govde = noktalar.slice(0, -1).concat([taban]);
  const yol = govde.map((p, i) => (i === 0 ? 'M' : 'L') + p[0] + ' ' + p[1]).join(' ');

  // Ok başı (üçgen)
  const px = -uy;
  const py = ux;
  const bas = [
    [son[0], son[1]],
    [taban[0] + px * basGenis / 2, taban[1] + py * basGenis / 2],
    [taban[0] - px * basGenis / 2, taban[1] - py * basGenis / 2]
  ].map(p => p[0] + ',' + p[1]).join(' ');

  return `<g opacity="${saydamlik}">` +
    `<path d="${yol}" stroke="${renk}" stroke-width="${kalin}" fill="none" stroke-linejoin="round"/>` +
    `<polygon points="${bas}" fill="${renk}"/></g>`;
}

function daireSekli(ad, renk, saydamlik) {
  const [x, y] = kareMerkezi(ad);
  return `<circle cx="${x}" cy="${y}" r="0.45" fill="none" stroke="${renk}" stroke-width="0.07" opacity="${saydamlik}"/>`;
}

// Okları tahtanın üstündeki şeffaf katmana çizer
function okCiz() {
  let svg = tahtaEl.querySelector('.ok-katman');
  if (!svg) {
    svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('class', 'ok-katman');
    svg.setAttribute('viewBox', '0 0 8 8');
    svg.setAttribute('preserveAspectRatio', 'none');
    tahtaEl.appendChild(svg);
  }

  let ic = '';
  daireler.forEach(d => { ic += daireSekli(d.kare, OK_RENK[d.renk], 0.8); });
  oklar.forEach(o => {
    const [x1, y1] = kareMerkezi(o.from);
    const [x2, y2] = kareMerkezi(o.to);
    ic += okSekli(x1, y1, x2, y2, OK_RENK[o.renk], 0.8);
  });

  // Sürüklerken önizleme
  if (okBas && okSimdi) {
    if (okBas === okSimdi) {
      ic += daireSekli(okBas, OK_RENK[okRenk], 0.5);
    } else {
      const [x1, y1] = kareMerkezi(okBas);
      const [x2, y2] = kareMerkezi(okSimdi);
      ic += okSekli(x1, y1, x2, y2, OK_RENK[okRenk], 0.55);
    }
  }
  svg.innerHTML = ic;
}

function oklariTemizle() {
  if (oklar.length === 0 && daireler.length === 0) return;
  oklar = [];
  daireler = [];
  okCiz();
}

// Aynı ok/halka tekrar çizilirse siler, rengi farklıysa rengini değiştirir
function okToggle(from, to, renk) {
  const i = oklar.findIndex(o => o.from === from && o.to === to);
  if (i >= 0) {
    const eski = oklar.splice(i, 1)[0];
    if (eski.renk === renk) return;
  }
  oklar.push({ from, to, renk });
}

function daireToggle(kare, renk) {
  const i = daireler.findIndex(d => d.kare === kare);
  if (i >= 0) {
    const eski = daireler.splice(i, 1)[0];
    if (eski.renk === renk) return;
  }
  daireler.push({ kare, renk });
}

// ---------- OK ÇİZME: sağ tık (fare) ya da "Ok Çiz" modu (dokunmatik) ----------
const okModuDugme = document.getElementById('okModuDugme');
const okRenklerEl = document.getElementById('okRenkler');
let okModu = false;
let okRenkSecim = 'yesil';

// Ekran koordinatından hangi karenin üstünde olduğumuzu bulur (fare ve parmak için ortak)
function altKareNokta(x, y) {
  const el = document.elementFromPoint(x, y);
  const k = el && el.closest ? el.closest('.kare') : null;
  return k ? k.dataset.kare : null;
}

function okModuDegistir(ac) {
  okModu = ac;
  tahtaEl.classList.toggle('ok-modu', ac);
  okModuDugme.classList.toggle('aktif', ac);
  okRenklerEl.classList.toggle('ekran-gizli', !ac);
  if (ac) {
    secili = null;
    hamleler = [];
    ciz();
  }
}

okModuDugme.addEventListener('click', () => okModuDegistir(!okModu));

document.querySelectorAll('.ok-renk').forEach(b => {
  b.addEventListener('click', () => {
    okRenkSecim = b.dataset.renk;
    document.querySelectorAll('.ok-renk').forEach(x => x.classList.toggle('aktif', x === b));
  });
});

document.getElementById('okTemizle').addEventListener('click', () => {
  oklar = [];
  daireler = [];
  okCiz();
});

tahtaEl.addEventListener('pointerdown', e => {
  const fare = e.pointerType === 'mouse';
  const sagTik = fare && e.button === 2;
  const cizim = sagTik || (okModu && (!fare || e.button === 0));
  if (!cizim) return;

  const ad = altKareNokta(e.clientX, e.clientY);
  if (!ad) return;
  e.preventDefault();
  try { tahtaEl.setPointerCapture(e.pointerId); } catch (err) { /* yok say */ }

  okBas = ad;
  okSimdi = ad;
  okRenk = e.shiftKey ? 'kirmizi' : e.altKey ? 'mavi' : e.ctrlKey ? 'sari' : okRenkSecim;
  okCiz();
});

tahtaEl.addEventListener('pointermove', e => {
  if (!okBas) return;
  const ad = altKareNokta(e.clientX, e.clientY);
  if (ad && ad !== okSimdi) {
    okSimdi = ad;
    okCiz();
  }
});

function okBitir() {
  if (!okBas) return;
  const bitis = okSimdi || okBas;
  if (bitis === okBas) daireToggle(okBas, okRenk);
  else okToggle(okBas, bitis, okRenk);
  okBas = null;
  okSimdi = null;
  okCiz();
}

window.addEventListener('pointerup', okBitir);
window.addEventListener('pointercancel', () => {
  okBas = null;
  okSimdi = null;
  okCiz();
});

// Tahtanın üstünde sağ tık / uzun basış menüsü açılmasın
document.addEventListener('contextmenu', e => {
  if (okBas || (e.target.closest && e.target.closest('#tahta'))) e.preventDefault();
});

// ---------- PİYON TERFİ PENCERESİ (her cihazda aynı) ----------
const terfiKaplamaEl = document.getElementById('terfiKaplama');
const terfiBaslikEl = document.getElementById('terfiBaslik');
const terfiSecenekEl = document.getElementById('terfiSecenekler');

function terfiSec(renk) {
  return new Promise(coz => {
    terfiBekleyen = coz;
    terfiBaslikEl.textContent = cevir('terfiBaslik')
    terfiSecenekEl.innerHTML = '';
    ['q', 'r', 'b', 'n'].forEach(tip => {
      const b = document.createElement('button');
      b.className = 'terfi-dugme';
      b.innerHTML = `<span class="tas ${renk}">${tasSvg(tip)}</span><span>${ISIM[tip].split(' ')[0]}</span>`;
      b.addEventListener('click', () => {
        terfiBekleyen = null;
        terfiKaplamaEl.classList.add('gizli');
        coz(tip);
      });
      terfiSecenekEl.appendChild(b);
    });
    terfiKaplamaEl.classList.remove('gizli');
  });
}

// ---------- BOT: YARDIMCILAR ----------
const SF_ESIK = 1100;   // bu seviyenin altında yerleşik (zayıf) bot, üstünde Stockfish oynar
const SF_URL = 'https://cdnjs.cloudflare.com/ajax/libs/stockfish.js/10.0.2/stockfish.js';

// Bot modunda "Sen" / "Bot (1200)", yüz yüze modda "Osmanlı" / "Rakip"
function adi(renk) {
  if (oyunModu === 'bot') {
    return renk === oyuncuRenk ? cevir('sen') : cevir('botAd', botSeviye);
  }
  if (oyunModu === 'online') {
    return renk === oyuncuRenk ? cevir('sen') : OnlineSatranc.rakipAd;
  }
  return TARAF[renk];
}

function soruMatMesaji(renk, kazanan) {
  if (oyunModu === 'bot') {
    return renk === oyuncuRenk
      ? cevir('soruMatSen', adi(kazanan))
      : cevir('soruMatBot', adi(renk));
  }
  return cevir('soruMat', TARAF[renk], TARAF[kazanan]);
}

// Ekranın üstünde kısa bildirim
function toast(metin, sure) {
  const ms = sure || 2200;
  const e = document.createElement('div');
  e.className = 'toast';
  e.textContent = metin;
  document.body.appendChild(e);
  e.animate([
    { opacity: 0 },
    { opacity: 1, offset: 0.1 },
    { opacity: 1, offset: 0.85 },
    { opacity: 0 }
  ], { duration: ms }).finished.then(() => e.remove());
}

// Botun bir taş yeme sorusunu bilme ihtimali:
// seviye 100'de 0, seviye 3200'de 1. Kolay sorular (piyon) daha çok bilinir.
function botDogruBilir(yenilenTas) {
  const oran = (botSeviye - 100) / 3100;
  const zor = ZORLUK[yenilenTas];
  const olasilik = Math.pow(oran, 0.5 + zor * 0.15);
  return Math.random() < olasilik;
}

function botIptal() {
  oyunNo++;
  botDusunuyor = false;
  sfDurdur();
}

// Sıra bottaysa botu oynatır
function botKontrol() {
  if (oyunModu !== 'bot' || kilit || botDusunuyor || ozelBitis || oyun.game_over()) return;
  if (oyun.turn() === oyuncuRenk) return;
  botHamleYap();
}

async function botHamleYap() {
  if (botDusunuyor) return;
  const no = oyunNo;
  botDusunuyor = true;
  ciz();   // "Bot düşünüyor…" yazısı için paneli yeniler

  await bekle(500 + Math.random() * 500);
  if (no !== oyunNo) return;

  let secim = null;
  try {
    secim = await botHamleSec();
  } catch (e) {
    console.error(e);
  }
  if (no !== oyunNo) return;

  botDusunuyor = false;
  if (!secim) {
    ciz();
    return;
  }
  await hamleYap(secim, true);
}

// Botun oynayabileceği hamleler arasından seviyesine göre birini seçer
async function botHamleSec() {
  const hepsi = oyun.moves({ verbose: true });
  const izinli = hepsi.filter(h => h.captured !== 'k' && !yasak.has(h.from + h.to));
  if (izinli.length === 0) return null;
  if (izinli.length === 1) return izinli[0];

  const fen = oyun.fen();
  const uciBul = uci => {
    if (!uci) return null;
    const f = uci.slice(0, 2);
    const t = uci.slice(2, 4);
    const p = uci.slice(4, 5);
    return izinli.find(h => h.from === f && h.to === t && (h.promotion || '') === p) || null;
  };

  let secim = null;
  if (botSeviye >= SF_ESIK) {
    const isci = await stockfishHazirla();
    if (!isci && !sfUyarildi) {
      sfUyarildi = true;
      toast(cevir('sfYok'), 6000);
    }
    if (isci) secim = uciBul(await stockfishHamle(fen, botSeviye, izinli, hepsi.length));
  }
  if (!secim) secim = uciBul(yerelHamle(fen, botSeviye, izinli)) || izinli[0];
  return secim;
}

// ---------- BOT: STOCKFISH (1100 ve üzeri seviyeler) ----------
let sfSoz = null;
let sfIsci = null;
let sfUyarildi = false;

// Stockfish'i arka plan işçisi (worker) olarak yükler; yüklenemezse null döner
function stockfishHazirla() {
  if (sfSoz) return sfSoz;
  sfSoz = new Promise(coz => {
    let bitti = false;
    let isci = null;
    let zaman = null;

    const bitir = deger => {
      if (bitti) return;
      bitti = true;
      clearTimeout(zaman);
      if (deger) {
        sfIsci = deger;
      } else if (isci) {
        try { isci.terminate(); } catch (e) { /* yok say */ }
      }
      coz(deger);
    };

    zaman = setTimeout(() => bitir(null), 20000);
    try {
      const blob = new Blob([`importScripts('${SF_URL}');`], { type: 'application/javascript' });
      isci = new Worker(URL.createObjectURL(blob));
      isci.onerror = () => bitir(null);
      isci.onmessage = e => {
        const s = typeof e.data === 'string' ? e.data : '';
        if (s.indexOf('uciok') === 0) {
          isci.postMessage('isready');
        } else if (s.indexOf('readyok') === 0) {
          isci.onmessage = null;
          bitir(isci);
        }
      };
      isci.postMessage('uci');
    } catch (e) {
      bitir(null);
    }
  });
  return sfSoz;
}

function sfDurdur() {
  if (sfIsci) {
    try { sfIsci.postMessage('stop'); } catch (e) { /* yok say */ }
  }
}

// 1100 -> Skill Level 1, 3200 -> Skill Level 20
function sfBeceri(seviye) {
  return Math.max(0, Math.min(20, Math.round((seviye - 1000) / 110)));
}

// Düşünme süresi: 1100'de 0,3 sn, 3200'de 2,5 sn
function sfSure(seviye) {
  return Math.round(300 + (seviye - 1100) / 2100 * 2200);
}

function stockfishHamle(fen, seviye, izinli, toplam) {
  return stockfishHazirla().then(isci => {
    if (!isci) return null;
    return new Promise(coz => {
      const sure = sfSure(seviye);
      let hazir = false;
      let bitti = false;
      let zaman = null;

      const bitir = deger => {
        if (bitti) return;
        bitti = true;
        clearTimeout(zaman);
        isci.onmessage = null;
        coz(deger);
      };

      zaman = setTimeout(() => {
        isci.postMessage('stop');
        bitir(null);
      }, sure + 10000);

      isci.onmessage = e => {
        const s = typeof e.data === 'string' ? e.data : '';
        if (!hazir) {
          // Önceki aramanın artık mesajları 'readyok'tan önce gelir, onları yok sayarız
          if (s.indexOf('readyok') === 0) {
            hazir = true;
            isci.postMessage('setoption name Skill Level value ' + sfBeceri(seviye));
            isci.postMessage('position fen ' + fen);
            let go = 'go movetime ' + sure;
            if (izinli.length < toplam) {
              go += ' searchmoves ' + izinli.map(h => h.from + h.to + (h.promotion || '')).join(' ');
            }
            isci.postMessage(go);
          }
          return;
        }
        if (s.indexOf('bestmove') === 0) {
          const m = s.split(' ')[1];
          bitir(m && m !== '(none)' ? m : null);
        }
      };

      isci.postMessage('stop');
      isci.postMessage('isready');
    });
  });
}

// ---------- BOT: YERLEŞİK MOTOR (düşük seviyeler ve yedek) ----------
const DEGER = { p: 100, n: 320, b: 330, r: 500, q: 900, k: 0 };

function konumPuani(tip, renk, r, c) {
  const uzak = Math.abs(3.5 - r) + Math.abs(3.5 - c);   // 1 (merkez) ... 7 (köşe)
  if (tip === 'n' || tip === 'b') return (7 - uzak) * 4;
  if (tip === 'q') return 7 - uzak;
  if (tip === 'p') {
    const ilerleme = renk === 'w' ? 6 - r : r - 1;
    return ilerleme * 6 + ((c === 3 || c === 4) ? 6 : 0);
  }
  return 0;
}

// Beyaz açısından değerlendirme (santipiyon)
function degerlendir(g) {
  const tahta = g.board();
  let s = 0;
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const t = tahta[r][c];
      if (!t) continue;
      const d = DEGER[t.type] + konumPuani(t.type, t.color, r, c);
      s += t.color === 'w' ? d : -d;
    }
  }
  return s;
}

// Sırası gelen tarafın açısından
function statik(g) {
  return (g.turn() === 'w' ? 1 : -1) * degerlendir(g);
}

function yemeSkoru(h) {
  return (h.captured ? 10 * DEGER[h.captured] - DEGER[h.piece] : 0) + (h.promotion ? 800 : 0);
}

// Sakin arama: sadece taş yemeleri takip eder (ufuk hatasını azaltır)
function sakin(g, alfa, beta, sinir, bitis) {
  if (Date.now() > bitis) throw new Error('zaman');
  const durus = statik(g);
  if (durus >= beta) return beta;
  if (durus > alfa) alfa = durus;
  if (sinir === 0) return alfa;

  const yemeler = g.moves({ verbose: true })
    .filter(h => h.captured)
    .sort((a, b) => yemeSkoru(b) - yemeSkoru(a));
  for (const h of yemeler) {
    g.move({ from: h.from, to: h.to, promotion: h.promotion });
    const p = -sakin(g, -beta, -alfa, sinir - 1, bitis);
    g.undo();
    if (p >= beta) return beta;
    if (p > alfa) alfa = p;
  }
  return alfa;
}

function ara(g, derinlik, alfa, beta, bitis) {
  if (Date.now() > bitis) throw new Error('zaman');
  if (derinlik <= 0) return sakin(g, alfa, beta, 4, bitis);

  const hamleler = g.moves({ verbose: true });
  if (hamleler.length === 0) return g.in_check() ? -100000 - derinlik : 0;
  hamleler.sort((a, b) => yemeSkoru(b) - yemeSkoru(a));

  for (const h of hamleler) {
    g.move({ from: h.from, to: h.to, promotion: h.promotion });
    const p = -ara(g, derinlik - 1, -beta, -alfa, bitis);
    g.undo();
    if (p >= beta) return beta;
    if (p > alfa) alfa = p;
  }
  return alfa;
}

// Yerleşik botun yerel arama süresi (yedek olarak yüksek seviyelerde)
function yerelSure(seviye) {
  return Math.round(400 + (seviye - 1100) / 2100 * 1800);
}

// Düşük seviyelerde hamle puanına rastgele "gürültü" eklenir:
// seviye 100'de gürültü çok büyük (neredeyse rastgele), 1000'de çok küçük
function yerelHamle(fen, seviye, izinli) {
  let g = new Chess(fen);
  const zayif = seviye < SF_ESIK;
  const sigma = zayif
    ? 1500 * Math.exp(-(seviye - 100) / 280)
    : Math.max(0, 30 * (3200 - seviye) / 2100);
  const gurultu = () => (Math.random() + Math.random() + Math.random() - 1.5) * 2 * sigma;

  const kok = izinli.slice().sort((a, b) => yemeSkoru(b) - yemeSkoru(a));
  let puanlar = kok.map(h => ({ h, p: 0 }));

  if (zayif) {
    // 600'ün altında sadece hamlenin hemen sonucuna bakar, üstünde 2 hamle ileriyi görür
    const derinlik = seviye < 600 ? 1 : 2;
    puanlar = kok.map(h => {
      g.move({ from: h.from, to: h.to, promotion: h.promotion });
      const p = derinlik === 1 ? -statik(g) : -ara(g, 1, -1e9, 1e9, Infinity);
      g.undo();
      return { h, p: p + gurultu() };
    });
  } else {
    // Süre dolana kadar giderek derinleşen arama
    const bitis = Date.now() + yerelSure(seviye);
    for (let d = 1; d <= 6; d++) {
      const yeni = [];
      let alfa = -1e9;
      try {
        for (const h of kok) {
          g.move({ from: h.from, to: h.to, promotion: h.promotion });
          const p = -ara(g, d - 1, -1e9, -alfa, bitis);
          g.undo();
          yeni.push({ h, p });
          if (p > alfa) alfa = p;
        }
        puanlar = yeni;
      } catch (e) {
        break;   // süre doldu, son tamamlanan derinliğin sonucu kullanılır
      }
    }
  }

  let en = -Infinity;
  puanlar.forEach(x => { if (x.p > en) en = x.p; });
  const adaylar = puanlar.filter(x => x.p >= en - sigma);
  const sec = adaylar[Math.floor(Math.random() * adaylar.length)];
  return sec.h.from + sec.h.to + (sec.h.promotion || '');
}

// ---------- YENİ OYUN VE BAŞLANGIÇ ----------
function yeniOyunKur() {
  oyun.reset();
  kayit = [];
  sahHata = 0;
  yasak.clear();
  bildirim = '';
  ozelBitis = null;
  gorselSifirla();
  saatKur();
  Object.keys(kullanilan).forEach(t => { kullanilan[t] = []; });
  secili = null;
  hamleler = [];
  oklar = [];
  daireler = [];
  botIptal();
  ciz();
}

// ---------- EKRANLAR: ANA MENÜ, AYARLAR, BOT, OYUN ----------
const anaMenuEl = document.getElementById('anaMenu');
const ayarEkraniEl = document.getElementById('ayarEkrani');
const botEkraniEl = document.getElementById('botEkrani');
const oyunEkraniEl = document.getElementById('oyunEkrani');
const sesKaydiriciEl = document.getElementById('sesKaydirici');
const sesDegerEl = document.getElementById('sesDeger');
const botSeviyeEl = document.getElementById('botSeviye');
const botSeviyeDegerEl = document.getElementById('botSeviyeDeger');
const botSeviyeAdEl = document.getElementById('botSeviyeAd');
const botBilgiEl = document.getElementById('botBilgi');

let botTarafSecim = 'w';   // 'w' beyaz, 'b' siyah, 'r' rastgele

function ekranGoster(hangisi) {
  [anaMenuEl, ayarEkraniEl, botEkraniEl, oyunEkraniEl, document.getElementById('cevrimiciEkrani')]
    .filter(Boolean)
    .forEach(e => e.classList.add('ekran-gizli'));
  hangisi.classList.remove('ekran-gizli');
}

function seviyeAdi(s) {
  if (s <= 800) return cevir('sevBaslangic');
  if (s <= 1500) return cevir('sevOrta');
  if (s <= 2200) return cevir('sevIleri');
  if (s <= 2800) return cevir('sevUsta');
  return cevir('sevBuyukusta');
}

// Bot ayar ekranındaki yazıları günceller
function botEkranYaz() {
  const s = Number(botSeviyeEl.value);
  botSeviyeDegerEl.textContent = s;
  botSeviyeAdEl.textContent = seviyeAdi(s);
  const oran = (s - 100) / 3100;
  botBilgiEl.textContent = cevir('botBilgi', Math.round(Math.pow(oran, 0.95) * 100));
  document.querySelectorAll('.taraf-dugme').forEach(b => {
    b.classList.toggle('aktif', b.dataset.taraf === botTarafSecim);
  });
}

function oyunuBaslat() {
  oyunModu = 'yuzyuze';
  yeniOyunKur();   // her girişte temiz bir oyun
  ekranGoster(oyunEkraniEl);
}

function botOyunuBaslat() {
  oyunModu = 'bot';
  botSeviye = Number(botSeviyeEl.value);
  oyuncuRenk = botTarafSecim === 'r' ? (Math.random() < 0.5 ? 'w' : 'b') : botTarafSecim;
  yeniOyunKur();
  ekranGoster(oyunEkraniEl);
  if (botTarafSecim === 'r') toast(cevir('rastgeleTaraf', TARAF[oyuncuRenk]));
  if (botSeviye >= SF_ESIK) stockfishHazirla();   // motor arka planda yüklensin
  botKontrol();   // oyuncu siyahsa bot ilk hamleyi yapar
}

document.getElementById('yeniOyun').addEventListener('click', () => {
  if (kilit) return;
  if (oyunModu === 'online') { OnlineSatranc.teslim(); return; }
  if (oyunModu === 'bot') botOyunuBaslat();
  else yeniOyunKur();
});

document.getElementById('menuYuzYuze').addEventListener('click', async () => {
  const s = await sureSec();
  if (s) { saatSecim = s; oyunuBaslat(); }
});

document.getElementById('menuBot').addEventListener('click', () => {
  botEkranYaz();
  ekranGoster(botEkraniEl);
});

document.getElementById('botGeri').addEventListener('click', () => ekranGoster(anaMenuEl));
document.getElementById('botBaslat').addEventListener('click', async () => {
  const s = await sureSec();
  if (s) { saatSecim = s; botOyunuBaslat(); }
});
botSeviyeEl.addEventListener('input', botEkranYaz);

document.querySelectorAll('.taraf-dugme').forEach(b => {
  b.addEventListener('click', () => {
    botTarafSecim = b.dataset.taraf;
    botEkranYaz();
  });
});

function sesGoster() {
  const yuzde = Math.round(ayar.ses * 100);
  sesKaydiriciEl.value = yuzde;
  sesDegerEl.textContent = yuzde + '%';
}

document.getElementById('menuAyarlar').addEventListener('click', () => {
  sesGoster();
  ekranGoster(ayarEkraniEl);
});

document.getElementById('ayarGeri').addEventListener('click', () => ekranGoster(anaMenuEl));

document.getElementById('anaMenuDugme').addEventListener('click', async () => {
  if (kilit) return;
  const online = oyunModu === 'online';
  const bitmis = !!ozelBitis || oyun.game_over();
  let soru = cevir('menuOnay');
  if (online) {
    soru = OnlineSatranc.puanli
      ? 'Puanlı oyun! Çıkarsan süren işlemeye devam eder ve süre dolunca yenilirsin. Çıkmak istiyor musun?'
      : 'Ana menüye dönmek istiyor musun? Oyun devam eder; Çevrimiçi menüsünden geri dönebilirsin.';
  }
  const onay = bitmis || await onayKutusu(soru);
  if (!onay) return;
  perdeKapat(true);
  botIptal();
  if (online) OnlineSatranc.ayril();
  ekranGoster(anaMenuEl);
});

// Ses kaydırıcısı: kaydırırken ayarlanır, bırakınca örnek ses çalar
sesKaydiriciEl.addEventListener('input', () => {
  ayar.ses = sesKaydiriciEl.value / 100;
  sesDegerEl.textContent = sesKaydiriciEl.value + '%';
  if (anaSes) anaSes.gain.value = ayar.ses;
  ayarKaydet();
});
sesKaydiriciEl.addEventListener('change', () => sesCal('hamle'));

// Dil düğmeleri
document.querySelectorAll('.dil-dugme').forEach(b => {
  b.addEventListener('click', () => {
    ayar.dil = b.dataset.dil;
    ayarKaydet();
    dilUygula();
  });
});

sorulariDenetle();
sesGoster();
dilUygula();