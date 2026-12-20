// =====================================================================
//  ÇEVRİMİÇİ MOD — Firebase Auth + Firestore (ücretsiz Spark planı)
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

  const T = {
    menu: '🌐 Çevrimiçi Oyna',
    baslik: 'Çevrimiçi',
    kurulmamis: 'Çevrimiçi mod için Firebase ayarı eksik (online.js).',
    giris: 'Giriş', kayit: 'Kayıt',
    adYer: 'Kullanıcı adı (3-16 harf, rakam, _)',
    epostaYer: 'E-posta', sifreYer: 'Şifre (en az 6 karakter)',
    girisYap: 'Giriş Yap', kayitOl: 'Hesap Oluştur', unuttum: 'Şifremi unuttum',
    cikis: 'Çıkış', geri: '← Geri',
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
    cikOnay: 'Ana menüye dönmek istiyor musun? Oyun devam eder; Çevrimiçi menüsünden geri dönebilirsin.',
    teslimOldun: 'Teslim oldun. Oyun bitti.',
    oyunVar: ad => `${ad} ile oyun sürüyor`,
    yanitBekleniyor: ad => `${ad} yanıt vermeyi bekliyor…`,
    davet: ad => `${ad} seni oyuna çağırıyor`,
    davetToast: ad => `${ad} seni oyuna çağırıyor!`,
    istekDurum: ad => `${ad} (istek gönderildi)`,
    renkToast: (renk, ad) => `${ad} ile oynuyorsun — sen ${renk} tarafısın`,
    rakipBildi: ad => `${ad} soruyu bildi`,
    rakipBilemedi: ad => `${ad} soruyu bilemedi`,
    rakipTeslim: ad => `${ad} teslim oldu. Kazandın!`
  };

  let auth = null, db = null, ben = null, kayitSuruyor = false, mod = 'giris';
  let arkadasliklar = [], oyunlar = [], lobiSil = [], oyunIlkYukleme = true;
  let bekledigimOyun = null;
  // oyun içi durum
  let id = null, rakipAd = '', bitti = false, sayac = 0, ilk = true;
  let kuyruk = Promise.resolve(), oyunSil = [];

  const $ = x => document.getElementById(x);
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
    ben = null;
    if (user) {
      try {
        const s = await db.collection('kullanicilar').doc(user.uid).get();
        if (s.exists) {
          ben = { uid: user.uid, ad: s.data().ad };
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
        b.set(db.collection('kullanicilar').doc(kul.uid), { ad, adKucuk: kucuk });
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
        const o = oyunlar.find(x => x.id === bekledigimOyun && x.durum === 'oynaniyor');
        if (o && !id) { bekledigimOyun = null; baslat(o.id, o); }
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
    const oyEl = $('cvOyunlar'), istEl = $('cvIstekler'), arkEl = $('cvArkadaslar');
    [oyEl, istEl, arkEl].forEach(x => { x.textContent = ''; });

    oyunlar.forEach(o => {
      const ad = rakipAdiOyun(o);
      const satir = el('div', 'cv-satir');
      if (o.durum === 'oynaniyor') {
        satir.append(el('span', '', T.oyunVar(ad)), dugme(T.devam, () => baslat(o.id, o)));
      } else if (o.kurucu === ben.uid) {
        satir.append(el('span', '', T.yanitBekleniyor(ad)), dugme(T.iptal, () => oyunSilDoc(o.id)));
      } else {
        satir.append(el('span', '', T.davet(ad) + ' · ' + sureEtiket(o.sure || { t: 0, a: 0 })),
          dugme(T.kabul, () => davetKabul(o)), dugme(T.red, () => oyunSilDoc(o.id)));
      }
      oyEl.appendChild(satir);
    });
    if (!oyunlar.length) oyEl.appendChild(el('div', 'cv-bos', T.oyunYok));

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

  // ---------- OYUN ----------
  function baslat(oid, d) {
    ayril(false);
    id = oid; bitti = false; sayac = 0; ilk = true; kuyruk = Promise.resolve();
    oyunModu = 'online';
    oyuncuRenk = d.beyaz === ben.uid ? 'w' : 'b';
    rakipAd = rakipAdiOyun(d);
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
      if (d2.neden === 'teslim' && !onceki) {
        kuyruk = kuyruk.then(() => {
          if (oid !== id) return;
          ozelBilgi = { kaybeden: d2.sonuc === 'w' ? 'b' : 'w', tur: 'teslim' };
          ozelBitis = d2.sonuc === oyuncuRenk ? T.rakipTeslim(rakipAd) : T.teslimOldun;
          if (oid !== id) return;
          ozelBitis = d2.sonuc === oyuncuRenk ? T.rakipTeslim(rakipAd) : T.teslimOldun;
          ciz();
        });
      }
      if (d2.neden === 'sure' && !onceki) {
        kuyruk = kuyruk.then(() => {
          if (oid !== id) return;
          const kaybeden = d2.sonuc === 'w' ? 'b' : 'w';
          ozelBilgi = { kaybeden, tur: 'sure' };
          ozelBitis = gs().sureDoldu(adi(kaybeden));
          ciz();
        });
      }
    }, err => console.error(err)));
  }

  async function olayUygula(oid, ev, sessiz) {
    if (oid !== id) return;
    sayac = Math.max(sayac, ev.n);
    if (ev.by === ben.uid && !sessiz) return;   // kendi hamlem zaten uygulandı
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
  }

  function gonder(ev) {
    if (!id) return;
    const n = ++sayac;
    db.collection('oyunlar').doc(id).collection('olaylar').doc(String(n).padStart(4, '0'))
      .set({ n, by: ben.uid, ts: firebase.firestore.FieldValue.serverTimestamp(), ...ev })
      .catch(err => { console.error(err); toast(T.baglantiHata, 4000); });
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
    db.collection('oyunlar').doc(id)
      .update({ durum: 'bitti', sonuc, neden, aktif: [] })
      .catch(console.error);
  }

  async function teslim() {
    if (!id || bitti || ozelBitis || oyun.game_over()) return;
    if (!(await onayKutusu(T.teslimOnay))) return;
    if (!id || bitti || ozelBitis || oyun.game_over()) return;
    bitti = true;
    db.collection('oyunlar').doc(id)
      .update({ durum: 'bitti', sonuc: oyuncuRenk === 'w' ? 'b' : 'w', neden: 'teslim', aktif: [] })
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
        tx.update(ref, { durum: 'bitti', sonuc: kaybeden === 'w' ? 'b' : 'w', neden: 'sure', aktif: [] });
      });
    } catch (err) { console.error(err); }
  }

  function ayril(modDon = true) {
    oyunSil.forEach(f => f());
    oyunSil = [];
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
  $('cvGeri').addEventListener('click', () => ekranGoster(anaMenuEl));
  $('cvSekmeGiris').addEventListener('click', () => sekme('giris'));
  $('cvSekmeKayit').addEventListener('click', () => sekme('kayit'));
  $('cvGonder').addEventListener('click', girisKayit);
  $('cvSifre').addEventListener('keydown', e => { if (e.key === 'Enter') girisKayit(); });
  $('cvSifirla').addEventListener('click', sifirla);
  $('cvCikis').addEventListener('click', () => auth.signOut());
  $('cvArkadasEkle').addEventListener('click', arkadasEkle);
  $('cvArkadasAd').addEventListener('keydown', e => { if (e.key === 'Enter') arkadasEkle(); });

  hazir();   // sayfa açılınca oturumu geri yükle, davetler için dinlemeye başla

  return { gonder, teslim, ayril, bitisKontrol, sureBitti, get rakipAd() { return rakipAd; } };
})();