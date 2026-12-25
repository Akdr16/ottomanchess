// =====================================================================
//  ÇEVRİMİÇİ MOD — Firebase Auth + Firestore (ücretsiz Spark planı)
//  Arkadaşla oyun, hızlı eşleşme ve puan (Elo) sistemi
// =====================================================================
const OnlineSatranc = (() => {
  const AYAR = {
    apiKey: "AIzaSyCntH34fTPqMNzjgXw8ObpxRtIO7zqICyo",
    authDomain: "ottomanchess.firebaseapp.com",
    projectId: "ottomanchess",
    storageBucket: "ottomanchess.firebasestorage.app",
    messagingSenderId: "353796451738",
    appId: "1:353796451738:web:79ebdd9ca22a2cc7995e23"
  };


  const ILK_PUAN = 800;              // Firestore kurallarındaki 800 ile aynı olmalı
  const ILK_HAMLE_SN = 60;           // bu sürede ilk hamle yapılmazsa oyun iptal
  const BEKLEME_ESKI_MS = 75000;     // sıradaki birinin kaydı bu kadar eskiyse yok sayılır
  const KAT_AD = { bullet: 'Bullet', blitz: 'Blitz', rapid: 'Rapid' };
  const KATLAR = ['bullet', 'blitz', 'rapid'];
  const ilkPuanlar = () => ({ bullet: ILK_PUAN, blitz: ILK_PUAN, rapid: ILK_PUAN });
  const ilkSayilar = () => ({ bullet: 0, blitz: 0, rapid: 0 });
  function kategori(s) {
    const k = s.t + 40 * s.a;
    return k < 180 ? 'bullet' : (k < 600 ? 'blitz' : 'rapid');
  }

  const T = {
    baslik: 'Çevrimiçi',
    menu: '🌐 Çevrimiçi Oyna',
    kurulmamis: 'Çevrimiçi mod için Firebase ayarı eksik (online.js).',
    giris: 'Giriş', kayit: 'Kayıt',
    adYer: 'Kullanıcı adı (3-16 harf, rakam, _)',
    epostaYer: 'E-posta', sifreYer: 'Şifre (en az 6 karakter)',
    girisYap: 'Giriş Yap', kayitOl: 'Hesap Oluştur', unuttum: 'Şifremi unuttum',
    cikis: 'Çıkış', geri: '← Geri',
    puanBaslik: 'Puanların',
    hizliBaslik: '⚡ Hızlı Eşleşme',
    rakipBul: '⚡ Rakip Bul',
    araniyor: (k, s) => `🔍 Rakip aranıyor… ${k} · ${s}`,
    devamVar: 'Devam eden bir oyunun var; önce onu bitir.',
    oyunlarBaslik: 'Oyunlar', isteklerBaslik: 'Arkadaşlık İstekleri', arkBaslik: 'Arkadaşlar',
    oyunYok: 'Bekleyen ya da süren oyun yok.',
    istekYok: 'Bekleyen istek yok.',
    arkYok: 'Henüz arkadaşın yok. Kullanıcı adıyla ekleyebilirsin.',
    arkEkleYer: 'Arkadaşının kullanıcı adı', ekle: 'Ekle',
    kabul: 'Kabul', red: 'Reddet', iptal: 'İptal', devam: 'Devam',
    meydanOku: 'Meydan Oku',
    adGecersiz: 'Kullanıcı adı 3-16 karakter olmalı; sadece harf, rakam ve _ kullanılabilir.',
    adAlinmis: 'Bu kullanıcı adı alınmış.',
    yanlisGiris: 'E-posta veya şifre hatalı.',
    epostaKullanimda: 'Bu e-posta ile zaten bir hesap var.',
    zayifSifre: 'Şifre en az 6 karakter olmalı.',
    gecersizEposta: 'E-posta adresi geçersiz.',
    epostaGir: 'Önce e-posta adresini yaz.',
    sifirlaGitti: 'Şifre sıfırlama bağlantısı e-postana gönderildi.',
    kullaniciYok: 'Böyle bir kullanıcı yok.',
    kendin: 'Kendini ekleyemezsin.',
    zatenArkadas: 'Zaten arkadaşsınız.',
    istekVar: 'Bu kişiyle aranızda bekleyen bir istek var.',
    istekGitti: 'Arkadaşlık isteği gönderildi.',
    izin: 'İzin reddedildi. Firestore kurallarını kontrol et.',
    baglantiHata: 'Bağlantı hatası: hamle gönderilemedi.',
    teslimDugme: '🏳 Teslim Ol',
    teslimOnay: 'Teslim olmak istiyor musun?',
    teslimOldun: 'Teslim oldun. Oyun bitti.',
    iptalMesaj: 'İlk hamle zamanında yapılmadı, oyun iptal edildi (puan değişmedi).',
    oyunVar: (ad, s, p) => `${ad} ile oyun sürüyor · ${s}${p ? ' ⚡' : ''}`,
    yanitBekleniyor: ad => `${ad} yanıt vermeyi bekliyor…`,
    davet: (ad, s) => `${ad} seni oyuna çağırıyor · ${s}`,
    davetToast: ad => `${ad} seni oyuna çağırıyor!`,
    istekDurum: ad => `${ad} (istek gönderildi)`,
    renkToast: (renk, ad) => `${ad} ile oynuyorsun — sen ${renk} tarafısın`,
    rakipBildi: ad => `${ad} soruyu bildi`,
    rakipBilemedi: ad => `${ad} soruyu bilemedi`,
    rakipTeslim: ad => `${ad} teslim oldu. Kazandın!`,
    puanDegisim: (k, e, y) => `${k} puanın: ${e} → ${y} (${y - e >= 0 ? '+' : ''}${y - e})`
  };

  let auth = null, db = null, ben = null, kayitSuruyor = false, mod = 'giris';
  let arkadasliklar = [], oyunlar = [], lobiSil = [], oyunIlkYukleme = true;
  let bekledigimOyun = null;
  // hızlı eşleşme
  let aranan = null, sirada = null, eslesmeSil = [], kalp = null, deneniyor = false;
  const puanIsleniyor = new Set();
  // oyun içi
  let id = null, rakipAd = '', bitti = false, puanli = false, sayac = 0, ilk = true;
  let kuyruk = Promise.resolve(), oyunSil = [], bekci = null;

  const $ = x => document.getElementById(x);
  const sunucuZamani = () => firebase.firestore.FieldValue.serverTimestamp();
  function el(tag, sinif, metin) {
    const x = document.createElement(tag);
    if (sinif) x.className = sinif;
    if (metin !== undefined) x.textContent = metin;
    return x;
  }
  function dugme(metin, tikla, sinif) {
    const b = el('button', sinif || 'cv-dugme', metin);
    b.addEventListener('click', tikla);
    return b;
  }

  function hataMetni(err) {
    const k = (err && err.code) || '';
    if (['auth/invalid-credential', 'auth/wrong-password', 'auth/user-not-found'].includes(k)) return T.yanlisGiris;
    if (k === 'auth/email-already-in-use') return T.epostaKullanimda;
    if (k === 'auth/weak-password') return T.zayifSifre;
    if (k === 'auth/invalid-email') return T.gecersizEposta;
    if (k === 'permission-denied') return T.izin;
    return (err && err.message) || String(err);
  }

  // Biten oyunun sonucunu yazan alanlar. Puanlı oyunda 'aktif' listesi, puan uygulanana kadar kalır
  function sonucYaz(sonuc, neden) {
    const v = { durum: 'bitti', sonuc, neden };
    if (!puanli || sonuc === 'i') v.aktif = [];
    return v;
  }

  // ---------- FIREBASE ----------
  function hazir() {
    if (auth) return true;
    if (typeof firebase === 'undefined' || AYAR.apiKey === 'BURAYA') return false;
    firebase.initializeApp(AYAR);
    auth = firebase.auth();
    db = firebase.firestore();
    auth.onAuthStateChanged(girisDegisti);
    return true;
  }

  // ---------- EKRAN ----------
  const ekran = el('div', 'ana-menu ekran-gizli');
  ekran.id = 'cevrimiciEkrani';
  ekran.innerHTML = `
    <div class="menu-kutu cevrimici-kutu">
      <h1 class="menu-baslik">🌐 ${T.baslik}</h1>
      <div id="cvGiris">
        <div class="cv-sekmeler">
          <button id="cvSekmeGiris" class="cv-sekme aktif">${T.giris}</button>
          <button id="cvSekmeKayit" class="cv-sekme">${T.kayit}</button>
        </div>
        <input id="cvAd" class="cv-input ekran-gizli" placeholder="${T.adYer}" maxlength="16" autocomplete="username">
        <input id="cvEposta" class="cv-input" type="email" placeholder="${T.epostaYer}" autocomplete="email">
        <input id="cvSifre" class="cv-input" type="password" placeholder="${T.sifreYer}" autocomplete="current-password">
        <div id="cvHata" class="cv-hata"></div>
        <div class="menu-secenekler"><button id="cvGonder" class="menu-dugme">${T.girisYap}</button></div>
        <button id="cvSifirla" class="cv-link">${T.unuttum}</button>
      </div>
      <div id="cvLobi" class="ekran-gizli">
        <div class="cv-ust"><b id="cvKullanici"></b><button id="cvCikis">${T.cikis}</button></div>
        <div id="cvPuanlar" class="cv-puanlar"></div>
        <h3>${T.hizliBaslik}</h3><div id="cvEslesme"></div>
        <h3>${T.oyunlarBaslik}</h3><div id="cvOyunlar"></div>
        <h3>${T.isteklerBaslik}</h3><div id="cvIstekler"></div>
        <h3>${T.arkBaslik}</h3><div id="cvArkadaslar"></div>
        <div class="cv-ekle">
          <input id="cvArkadasAd" class="cv-input" placeholder="${T.arkEkleYer}" maxlength="16">
          <button id="cvArkadasEkle">${T.ekle}</button>
        </div>
        <div id="cvMesaj" class="cv-hata"></div>
      </div>
      <div class="menu-secenekler"><button id="cvGeri" class="menu-dugme">${T.geri}</button></div>
    </div>`;
  document.body.appendChild(ekran);

  const menuDugme = el('button', 'menu-dugme', T.menu);
  menuDugme.id = 'menuCevrimici';
  document.querySelector('#anaMenu .menu-secenekler')
    .insertBefore(menuDugme, $('menuAyarlar'));

  function hata(metin, basari) {
    $('cvHata').textContent = metin;
    $('cvHata').classList.toggle('basari', !!basari);
  }
  function mesaj(metin) { $('cvMesaj').textContent = metin; }

  function sekme(yeni) {
    mod = yeni;
    $('cvSekmeGiris').classList.toggle('aktif', mod === 'giris');
    $('cvSekmeKayit').classList.toggle('aktif', mod === 'kayit');
    $('cvAd').classList.toggle('ekran-gizli', mod === 'giris');
    $('cvGonder').textContent = mod === 'giris' ? T.girisYap : T.kayitOl;
    $('cvSifre').autocomplete = mod === 'giris' ? 'current-password' : 'new-password';
    hata('');
  }

  function ekranYenile() {
    $('cvGiris').classList.toggle('ekran-gizli', !!ben);
    $('cvLobi').classList.toggle('ekran-gizli', !ben);
    if (ben) $('cvKullanici').textContent = '👤 ' + ben.ad;
    lobiCiz();
  }

  // ---------- HESAP ----------
  async function girisDegisti(user) {
    if (kayitSuruyor) return;
    lobiKapat();
    eslesmeIptal(false);
    ben = null;
    if (user) {
      try {
        const ref = db.collection('kullanicilar').doc(user.uid);
        const s = await ref.get();
        if (s.exists) {
          const v = s.data();
          if (!v.puan) {   // puan sisteminden önce açılmış hesap
            await ref.update({ puan: ilkPuanlar(), sayi: ilkSayilar() });
            v.puan = ilkPuanlar();
            v.sayi = ilkSayilar();
          }
          ben = { uid: user.uid, ad: v.ad, puan: v.puan, sayi: v.sayi || ilkSayilar() };
          lobiAc();
        } else {
          await auth.signOut();
        }
      } catch (err) { console.error(err); }
    }
    ekranYenile();
  }

  async function girisKayit() {
    hata('');
    const eposta = $('cvEposta').value.trim();
    const sifre = $('cvSifre').value;
    try {
      if (mod === 'giris') {
        await auth.signInWithEmailAndPassword(eposta, sifre);
        return;
      }
      const ad = $('cvAd').value.trim();
      if (!/^[A-Za-z0-9_]{3,16}$/.test(ad)) return hata(T.adGecersiz);
      const kucuk = ad.toLowerCase();
      if ((await db.collection('kullaniciAdlari').doc(kucuk).get()).exists) return hata(T.adAlinmis);

      kayitSuruyor = true;
      let kul = null;
      try {
        kul = (await auth.createUserWithEmailAndPassword(eposta, sifre)).user;
        const b = db.batch();
        b.set(db.collection('kullaniciAdlari').doc(kucuk), { uid: kul.uid });
        b.set(db.collection('kullanicilar').doc(kul.uid), {
          ad, adKucuk: kucuk, puan: ilkPuanlar(), sayi: ilkSayilar()
        });
        await b.commit();
      } catch (err) {
        if (kul) await kul.delete().catch(() => {});
        throw err;
      } finally {
        kayitSuruyor = false;
      }
      await girisDegisti(auth.currentUser);
    } catch (err) {
      hata(hataMetni(err));
    }
  }

  async function sifirla() {
    const eposta = $('cvEposta').value.trim();
    if (!eposta) return hata(T.epostaGir);
    try {
      await auth.sendPasswordResetEmail(eposta);
      hata(T.sifirlaGitti, true);
    } catch (err) { hata(hataMetni(err)); }
  }

  // ---------- LOBİ ----------
  function lobiAc() {
    oyunIlkYukleme = true;
    lobiSil.push(
      db.collection('arkadaslik').where('users', 'array-contains', ben.uid).onSnapshot(s => {
        arkadasliklar = s.docs.map(d => ({ id: d.id, ...d.data() }));
        lobiCiz();
      }, err => mesaj(hataMetni(err)))
    );
    lobiSil.push(
      db.collection('oyunlar').where('aktif', 'array-contains', ben.uid).onSnapshot(s => {
        if (!oyunIlkYukleme) {
          s.docChanges().forEach(c => {
            const d = c.doc.data();
            if (c.type === 'added' && d.durum === 'bekliyor' && d.kurucu !== ben.uid) {
              toast(T.davetToast(rakipAdiOyun(d)));
            }
          });
        }
        oyunIlkYukleme = false;
        oyunlar = s.docs.map(d => ({ id: d.id, ...d.data() }));
        lobiCiz();

        // Meydan okuyup beklediğim oyun kabul edildiyse başlat
        const o = oyunlar.find(x => x.id === bekledigimOyun && x.durum === 'oynaniyor');
        if (o && !id) { bekledigimOyun = null; baslat(o.id, o); }

        // Bitmiş puanlı oyunların puanı henüz uygulanmadıysa uygula (çevrimdışıyken biten oyunlar dahil)
        oyunlar
          .filter(x => x.durum === 'bitti' && x.puanli && ['w', 'b', 'd'].includes(x.sonuc)
            && !(x.puanUygulandi || []).includes(ben.uid))
          .forEach(x => puanUygula(x.id));
      }, err => mesaj(hataMetni(err)))
    );
  }

  function lobiKapat() {
    lobiSil.forEach(f => f());
    lobiSil = [];
    arkadasliklar = [];
    oyunlar = [];
  }

  function rakipAdiOyun(o) {
    const rakip = o.oyuncular.find(u => u !== ben.uid);
    return (o.adlar || {})[rakip] || '?';
  }

  function lobiCiz() {
    if (!ben) return;
    const puanEl = $('cvPuanlar'), esEl = $('cvEslesme');
    const oyEl = $('cvOyunlar'), istEl = $('cvIstekler'), arkEl = $('cvArkadaslar');
    [puanEl, esEl, oyEl, istEl, arkEl].forEach(x => { x.textContent = ''; });

    KATLAR.forEach(k => {
      const kutu = el('div', 'cv-puan');
      kutu.append(el('b', '', String(ben.puan[k])), el('span', '', KAT_AD[k]));
      puanEl.appendChild(kutu);
    });

    if (aranan) {
      const satir = el('div', 'cv-satir');
      satir.append(
        el('span', 'cv-bekle', T.araniyor(KAT_AD[aranan.kat], sureEtiket(aranan.sure))),
        dugme(T.iptal, () => eslesmeIptal())
      );
      esEl.appendChild(satir);
    } else {
      esEl.appendChild(dugme(T.rakipBul, hizliEslesme, 'cv-buyuk'));
    }

    const gorunen = oyunlar.filter(o => o.durum !== 'bitti');
    gorunen.forEach(o => {
      const ad = rakipAdiOyun(o);
      const sure = sureEtiket(o.sure || { t: 0, a: 0 });
      const satir = el('div', 'cv-satir');
      if (o.durum === 'oynaniyor') {
        satir.append(el('span', '', T.oyunVar(ad, sure, o.puanli)), dugme(T.devam, () => baslat(o.id, o)));
      } else if (o.kurucu === ben.uid) {
        satir.append(el('span', '', T.yanitBekleniyor(ad)), dugme(T.iptal, () => oyunSilDoc(o.id)));
      } else {
        satir.append(el('span', '', T.davet(ad, sure)),
          dugme(T.kabul, () => davetKabul(o)), dugme(T.red, () => oyunSilDoc(o.id)));
      }
      oyEl.appendChild(satir);
    });
    if (!gorunen.length) oyEl.appendChild(el('div', 'cv-bos', T.oyunYok));

    let istekSay = 0, arkSay = 0;
    arkadasliklar.forEach(a => {
      const diger = a.users.find(u => u !== ben.uid);
      const ad = (a.adlar || {})[diger] || '?';
      const satir = el('div', 'cv-satir');
      if (a.durum === 'kabul') {
        satir.append(el('span', '', ad),
          dugme('⚔ ' + T.meydanOku, () => meydanOku(diger, ad)),
          dugme('✖', () => arkSil(a.id)));
        arkEl.appendChild(satir); arkSay++;
      } else if (a.baslatan === ben.uid) {
        satir.append(el('span', '', T.istekDurum(ad)), dugme(T.iptal, () => arkSil(a.id)));
        istEl.appendChild(satir); istekSay++;
      } else {
        satir.append(el('span', '', ad),
          dugme(T.kabul, () => arkKabul(a.id)), dugme(T.red, () => arkSil(a.id)));
        istEl.appendChild(satir); istekSay++;
      }
    });
    if (!istekSay) istEl.appendChild(el('div', 'cv-bos', T.istekYok));
    if (!arkSay) arkEl.appendChild(el('div', 'cv-bos', T.arkYok));
  }

  async function arkadasEkle() {
    const ad = $('cvArkadasAd').value.trim();
    if (!ad) return;
    mesaj('');
    try {
      const s = await db.collection('kullaniciAdlari').doc(ad.toLowerCase()).get();
      if (!s.exists) return mesaj(T.kullaniciYok);
      const uid = s.data().uid;
      if (uid === ben.uid) return mesaj(T.kendin);
      const ref = db.collection('arkadaslik').doc([ben.uid, uid].sort().join('_'));
      const mevcut = await ref.get();
      if (mevcut.exists) return mesaj(mevcut.data().durum === 'kabul' ? T.zatenArkadas : T.istekVar);
      const hedef = await db.collection('kullanicilar').doc(uid).get();
      await ref.set({
        users: [ben.uid, uid],
        adlar: { [ben.uid]: ben.ad, [uid]: hedef.data().ad },
        baslatan: ben.uid,
        durum: 'bekliyor'
      });
      $('cvArkadasAd').value = '';
      mesaj(T.istekGitti);
    } catch (err) { mesaj(hataMetni(err)); }
  }

  const arkKabul = aid => db.collection('arkadaslik').doc(aid).update({ durum: 'kabul' }).catch(err => mesaj(hataMetni(err)));
  const arkSil = aid => db.collection('arkadaslik').doc(aid).delete().catch(err => mesaj(hataMetni(err)));
  const oyunSilDoc = oid => db.collection('oyunlar').doc(oid).delete().catch(err => mesaj(hataMetni(err)));

  // Arkadaşa meydan okuma (puansız)
  async function meydanOku(uid, ad) {
    const s = await sureSec();
    if (!s) return;
    try {
      const benBeyaz = Math.random() < 0.5;
      const ref = db.collection('oyunlar').doc();
      await ref.set({
        oyuncular: [ben.uid, uid],
        aktif: [ben.uid, uid],
        kurucu: ben.uid,
        beyaz: benBeyaz ? ben.uid : uid,
        siyah: benBeyaz ? uid : ben.uid,
        adlar: { [ben.uid]: ben.ad, [uid]: ad },
        sure: { t: s.t, a: s.a },
        puanli: false,
        durum: 'bekliyor',
        sonuc: null,
        neden: null
      });
      bekledigimOyun = ref.id;
    } catch (err) { mesaj(hataMetni(err)); }
  }

  async function davetKabul(o) {
    try {
      await db.collection('oyunlar').doc(o.id).update({ durum: 'oynaniyor' });
      baslat(o.id, { ...o, durum: 'oynaniyor' });
    } catch (err) { mesaj(hataMetni(err)); }
  }

  // ---------- HIZLI EŞLEŞME ----------
  async function hizliEslesme() {
    mesaj('');
    if (oyunlar.some(o => o.durum === 'oynaniyor')) return mesaj(T.devamVar);
    const s = await sureSec({ sinirsizYok: true });
    if (s) eslesmeBaslat(s);
  }

  function eslesmeIptal(yenile = true) {
    eslesmeSil.forEach(f => f());
    eslesmeSil = [];
    clearInterval(kalp);
    kalp = null;
    if (sirada) { sirada.delete().catch(() => {}); sirada = null; }
    aranan = null;
    deneniyor = false;
    if (yenile) lobiCiz();
  }

  async function eslesmeBaslat(sure) {
    if (aranan) return;
    const kat = kategori(sure);
    const anahtar = sure.t + '_' + sure.a;
    aranan = { kat, sure };
    lobiCiz();
    try {
      // güncel puanım
      const taze = (await db.collection('kullanicilar').doc(ben.uid).get()).data();
      ben.puan = taze.puan;
      ben.sayi = taze.sayi || ilkSayilar();
      const benPuan = ben.puan[kat];
      lobiCiz();

      // eski kalıntı kaydım varsa sil
      await db.collection('bekleyen').doc(ben.uid).delete().catch(() => {});

      // 1) sırada bekleyen biri var mı? En yakın puanlıyı dene
      const sorgu = db.collection('bekleyen')
        .where('anahtar', '==', anahtar).where('eslesti', '==', null);
      const adaylar = (await sorgu.get()).docs.map(d => d.data())
        .filter(x => x.uid !== ben.uid && Date.now() - x.ts < BEKLEME_ESKI_MS)
        .sort((a, b) => Math.abs(a.puan - benPuan) - Math.abs(b.puan - benPuan));
      for (const a of adaylar) {
        if (!aranan) return;   // bu arada iptal edildi
        if (await eslesDene(a, sure, kat, benPuan)) return;
      }
      if (!aranan) return;

      // 2) yoksa sıraya gir
      const ref = db.collection('bekleyen').doc(ben.uid);
      await ref.set({
        uid: ben.uid, ad: ben.ad, puan: benPuan, anahtar, kat,
        sure: { t: sure.t, a: sure.a }, ts: Date.now(), eslesti: null
      });
      sirada = ref;
      kalp = setInterval(() => ref.update({ ts: Date.now() }).catch(() => {}), 25000);

      // Biri beni seçtiyse oyuna gir
      eslesmeSil.push(ref.onSnapshot(async s => {
        const d = s.data();
        if (!d || !d.eslesti || id) return;
        const oid = d.eslesti;
        eslesmeIptal(false);
        try {
          const g = await db.collection('oyunlar').doc(oid).get();
          if (g.exists) baslat(oid, g.data());
        } catch (err) { mesaj(hataMetni(err)); }
        lobiCiz();
      }));

      // Aynı anda sıraya giren biri olursa (yarış durumu) uid'si küçük olan eşleştirir
      eslesmeSil.push(sorgu.onSnapshot(async s => {
        if (deneniyor || !aranan || id) return;
        const diger = s.docs.map(d => d.data())
          .filter(x => x.uid > ben.uid && Date.now() - x.ts < BEKLEME_ESKI_MS)
          .sort((a, b) => Math.abs(a.puan - benPuan) - Math.abs(b.puan - benPuan))[0];
        if (!diger) return;
        deneniyor = true;
        try { await eslesDene(diger, sure, kat, benPuan); } catch (err) { console.error(err); }
        deneniyor = false;
      }));
    } catch (err) {
      eslesmeIptal();
      mesaj(hataMetni(err));
    }
  }

  // Bekleyen rakibi tek işlemde "kapar" ve oyunu kurar. Başarılıysa true döner
  async function eslesDene(a, sure, kat, benPuan) {
    if (id) return false;
    const gref = db.collection('oyunlar').doc();
    const bref = db.collection('bekleyen').doc(a.uid);
    const uref = db.collection('kullanicilar').doc(a.uid);
    let veri = null;
    try {
      await db.runTransaction(async tx => {
        const b = await tx.get(bref);
        if (!b.exists || b.data().eslesti) throw new Error('dolu');
        const u = await tx.get(uref);
        const rakipPuan = u.data().puan[kat];
        const benBeyaz = Math.random() < 0.5;
        veri = {
          oyuncular: [ben.uid, a.uid],
          aktif: [ben.uid, a.uid],
          kurucu: ben.uid,
          beyaz: benBeyaz ? ben.uid : a.uid,
          siyah: benBeyaz ? a.uid : ben.uid,
          adlar: { [ben.uid]: ben.ad, [a.uid]: a.ad },
          sure: { t: sure.t, a: sure.a },
          puanli: true,
          kat,
          puanlar: { [ben.uid]: benPuan, [a.uid]: rakipPuan },
          durum: 'oynaniyor',
          sonuc: null,
          neden: null,
          puanUygulandi: [],
          zaman: sunucuZamani()
        };
        tx.update(bref, { eslesti: gref.id });
        tx.set(gref, veri);
      });
    } catch (err) {
      if (err.message === 'dolu') return false;
      throw err;
    }
    eslesmeIptal(false);
    baslat(gref.id, veri);
    return true;
  }

  // ---------- PUAN (ELO) ----------
  async function puanUygula(oid) {
    if (!ben || puanIsleniyor.has(oid)) return;
    puanIsleniyor.add(oid);
    const gref = db.collection('oyunlar').doc(oid);
    const uref = db.collection('kullanicilar').doc(ben.uid);
    try {
      const r = await db.runTransaction(async tx => {
        const g = await tx.get(gref);
        const u = await tx.get(uref);
        const d = g.data(), v = u.data();
        if (!d || d.durum !== 'bitti' || !d.puanli || !['w', 'b', 'd'].includes(d.sonuc)) return null;
        if ((d.puanUygulandi || []).includes(ben.uid)) return null;
        const kat = d.kat;
        const benBeyaz = d.beyaz === ben.uid;
        const rakip = benBeyaz ? d.siyah : d.beyaz;
        const Rs = v.puan[kat];
        const Ro = d.puanlar[rakip];
        const S = d.sonuc === 'd' ? 0.5 : ((d.sonuc === 'w') === benBeyaz ? 1 : 0);
        const sayi = (v.sayi && v.sayi[kat]) || 0;
        const K = sayi < 30 ? 40 : 20;
        const E = 1 / (1 + Math.pow(10, (Ro - Rs) / 400));
        const yeni = Math.max(100, Math.round(Rs + K * (S - E)));
        tx.update(uref, { ['puan.' + kat]: yeni, ['sayi.' + kat]: sayi + 1, sonOyun: oid });
        tx.update(gref, {
          puanUygulandi: firebase.firestore.FieldValue.arrayUnion(ben.uid),
          aktif: firebase.firestore.FieldValue.arrayRemove(ben.uid)
        });
        return { kat, eski: Rs, yeni };
      });
      if (r) {
        ben.puan[r.kat] = r.yeni;
        ben.sayi[r.kat] = (ben.sayi[r.kat] || 0) + 1;
        toast(T.puanDegisim(KAT_AD[r.kat], r.eski, r.yeni), 6000);
        lobiCiz();
      }
    } catch (err) {
      console.error(err);
      setTimeout(() => puanIsleniyor.delete(oid), 30000);   // geçici hata olduysa tekrar denesin
    }
  }

  // ---------- OYUN ----------
  function baslat(oid, d) {
    eslesmeIptal(false);
    ayril(false);
    id = oid; bitti = false; sayac = 0; ilk = true; kuyruk = Promise.resolve();
    puanli = !!d.puanli;
    oyunModu = 'online';
    oyuncuRenk = d.beyaz === ben.uid ? 'w' : 'b';
    const rakip = d.oyuncular.find(u => u !== ben.uid);
    rakipAd = (d.adlar || {})[rakip] || '?';
    if (puanli && d.puanlar) rakipAd += ` (${d.puanlar[rakip]})`;
    saatSecim = d.sure ? { t: d.sure.t, a: d.sure.a } : { t: 0, a: 0 };
    yeniOyunKur();
    ekranGoster(oyunEkraniEl);

    const yo = $('yeniOyun');
    yo.removeAttribute('data-i18n');
    yo.textContent = T.teslimDugme;
    toast(T.renkToast(TARAF[oyuncuRenk], rakipAd), 3500);

    const ref = db.collection('oyunlar').doc(oid);

    oyunSil.push(ref.collection('olaylar').orderBy('n').onSnapshot(snap => {
      const sessiz = ilk;   // ilk yükleme = oyuna geri dönüş: animasyonsuz hızlı oynat
      ilk = false;
      const yeni = snap.docChanges()
        .filter(c => c.type === 'added')
        .map(c => c.doc.data())
        .sort((a, b) => a.n - b.n);
      yeni.forEach(ev => {
        kuyruk = kuyruk.then(() => olayUygula(oid, ev, sessiz)).catch(console.error);
      });
      if (sessiz && yeni.length) {
        const sonOlay = yeni[yeni.length - 1];
        kuyruk = kuyruk.then(() => {
          if (oid === id && sonOlay.ts && sonOlay.ts.toMillis) {
            saatGecenEkle(Date.now() - sonOlay.ts.toMillis());
          }
        });
      }
    }, err => console.error(err)));

    oyunSil.push(ref.onSnapshot(s => {
      const d2 = s.data();
      if (!d2 || d2.durum !== 'bitti') return;
      const onceki = bitti;
      bitti = true;
      if (!onceki) {
        kuyruk = kuyruk.then(() => {
          if (oid !== id) return;
          if (d2.neden === 'teslim') {
            ozelBilgi = { kaybeden: d2.sonuc === 'w' ? 'b' : 'w', tur: 'teslim' };
            ozelBitis = d2.sonuc === oyuncuRenk ? T.rakipTeslim(rakipAd) : T.teslimOldun;
            ciz();
          } else if (d2.neden === 'sure') {
            const kaybeden = d2.sonuc === 'w' ? 'b' : 'w';
            ozelBilgi = { kaybeden, tur: 'sure' };
            ozelBitis = gs().sureDoldu(adi(kaybeden));
            ciz();
          } else if (d2.neden === 'berabere' && !oyun.game_over()) {
            ozelBilgi = null;
            ozelBitis = 'Oyun anlaşmayla berabere bitti';
            ciz();
          } else if (d2.neden === 'iptal') {
            ozelBilgi = null;
            ozelBitis = T.iptalMesaj;
            ciz();
          }
        });
      }
      if (d2.puanli && ['w', 'b', 'd'].includes(d2.sonuc)) puanUygula(oid);
    }, err => console.error(err)));

    bekciKur(oid);
  }

  async function olayUygula(oid, ev, sessiz) {
    if (oid !== id) return;
    sayac = Math.max(sayac, ev.n);
    if (ev.by === ben.uid && !sessiz) return;   // kendi hamlem zaten uygulandı

    if (ev.tur === 'teklif') {
      if (!sessiz && !bitti) {
        onayKutusu(`${rakipAd} beraberlik teklif ediyor. Kabul ediyor musun?`).then(async evet => {
          if (!evet || oid !== id || bitti) return;
          try {
            await db.collection('oyunlar').doc(oid).update(sonucYaz('d', 'berabere'));
          } catch (err) { console.error(err); }
        });
      }
      return;
    }
    // Hamle yapan oyuncu bir soruyla uğraşıyor: saat durur
    if (ev.tur === 'soru') {
      saatAyarla(ev.saat);
      saatDurdur();
      const n = ev.n;
      setTimeout(() => {
        // soru süresi + pay geçtiği halde yeni olay gelmediyse (bağlantısı kopmuş olabilir) saati çalıştır
        if (oid === id && sayac === n && !bitti && !ozelBitis) saatBaslat(ev.renk);
      }, (SORU_LIMIT + 15) * 1000);
      return;
    }

    const hamle = oyun.moves({ verbose: true }).find(h =>
      h.from === ev.from && h.to === ev.to && (!ev.promotion || h.promotion === ev.promotion));
    if (!hamle) { console.error('Olay uygulanamadı', ev); return; }
    await hamleYapIc(hamle, false, {
      ok: ev.ok,
      terfi: ev.promotion || undefined,
      sessiz,
      mesaj: ev.ok ? T.rakipBildi(rakipAd) : T.rakipBilemedi(rakipAd)
    });
    if (ev.saat) saatAyarla(ev.saat);
    bekciKur(oid);
  }

  function gonder(ev) {
    if (!id) return;
    const n = ++sayac;
    db.collection('oyunlar').doc(id).collection('olaylar').doc(String(n).padStart(4, '0'))
      .set({ n, by: ben.uid, ts: sunucuZamani(), ...ev })
      .catch(err => { console.error(err); toast(T.baglantiHata, 4000); });
    bekciKur(id);
  }

  // Soru açıldı: rakibin ekranında da saat dursun
  function soruBasladi() {
    gonder({ tur: 'soru', renk: oyun.turn(), saat: saatAnlik() });
  }

  // İlk hamle 60 sn içinde yapılmazsa oyun puansız iptal edilir
  function bekciKur(oid) {
    clearTimeout(bekci);
    bekci = setTimeout(() => {
      if (oid !== id || bitti || ozelBitis || oyun.game_over()) return;
      if (hamleVar(oyun.turn())) return;   // sırası gelen daha önce hamle yapmış: saat zaten işliyor
      iptalYaz();
    }, ILK_HAMLE_SN * 1000);
  }

  async function iptalYaz() {
    if (!id || bitti) return;
    bitti = true;
    ozelBilgi = null;
    ozelBitis = T.iptalMesaj;
    ciz();
    const ref = db.collection('oyunlar').doc(id);
    try {
      await db.runTransaction(async tx => {
        const s = await tx.get(ref);
        if (s.data().durum === 'bitti') return;
        tx.update(ref, sonucYaz('i', 'iptal'));
      });
    } catch (err) { console.error(err); }
  }

  // Hamle sonrası oyun bittiyse sonucu yazar (sadece hamleyi yapan taraf çağırır)
  function bitisKontrol() {
    if (!id || bitti) return;
    let sonuc = null, neden = '';
    if (ozelBitis) { sonuc = oyun.turn() === 'w' ? 'b' : 'w'; neden = 'soru'; }
    else if (oyun.in_checkmate()) { sonuc = oyun.turn() === 'w' ? 'b' : 'w'; neden = 'mat'; }
    else if (oyun.game_over()) { sonuc = 'd'; neden = 'berabere'; }
    if (!sonuc) return;
    bitti = true;
    db.collection('oyunlar').doc(id).update(sonucYaz(sonuc, neden)).catch(console.error);
  }

  async function teslim() {
    if (!id || bitti || ozelBitis || oyun.game_over()) return;
    if (!(await onayKutusu(T.teslimOnay))) return;
    if (!id || bitti || ozelBitis || oyun.game_over()) return;
    bitti = true;
    db.collection('oyunlar').doc(id)
      .update(sonucYaz(oyuncuRenk === 'w' ? 'b' : 'w', 'teslim'))
      .catch(console.error);
    ozelBitis = T.teslimOldun;
    ozelBilgi = { kaybeden: oyuncuRenk, tur: 'teslim' };
    ciz();
  }

  async function sureBitti(kaybeden) {
    if (!id || bitti) return;
    bitti = true;
    const ref = db.collection('oyunlar').doc(id);
    try {
      await db.runTransaction(async tx => {
        const s = await tx.get(ref);
        if (s.data().durum === 'bitti') return;   // başka bir sonuç zaten yazıldıysa ezme
        tx.update(ref, sonucYaz(kaybeden === 'w' ? 'b' : 'w', 'sure'));
      });
    } catch (err) { console.error(err); }
  }

  function ayril(modDon = true) {
    oyunSil.forEach(f => f());
    oyunSil = [];
    clearTimeout(bekci);
    id = null;
    const yo = $('yeniOyun');
    yo.setAttribute('data-i18n', 'yeniOyun');
    yo.textContent = cevir('yeniOyun');
    if (modDon) oyunModu = 'yuzyuze';
  }

  // ---------- DÜĞMELER ----------
  menuDugme.addEventListener('click', () => {
    if (!hazir()) { toast(T.kurulmamis, 4000); return; }
    ekranGoster(ekran);
    ekranYenile();
  });
  $('cvGeri').addEventListener('click', () => { eslesmeIptal(false); ekranGoster(anaMenuEl); });
  $('cvSekmeGiris').addEventListener('click', () => sekme('giris'));
  $('cvSekmeKayit').addEventListener('click', () => sekme('kayit'));
  $('cvGonder').addEventListener('click', girisKayit);
  $('cvSifre').addEventListener('keydown', e => { if (e.key === 'Enter') girisKayit(); });
  $('cvSifirla').addEventListener('click', sifirla);
  $('cvCikis').addEventListener('click', () => { eslesmeIptal(false); auth.signOut(); });
  $('cvArkadasEkle').addEventListener('click', arkadasEkle);
  $('cvArkadasAd').addEventListener('keydown', e => { if (e.key === 'Enter') arkadasEkle(); });
  window.addEventListener('beforeunload', () => { if (sirada) sirada.delete(); });

  hazir();   // sayfa açılınca oturumu geri yükle, davetler için dinlemeye başla

  return {
    gonder, soruBasladi, teslim, ayril, bitisKontrol, sureBitti,
    get rakipAd() { return rakipAd; },
    get puanli() { return puanli; }
  };
})();