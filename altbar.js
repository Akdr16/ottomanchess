(function () {
  const cubuk = document.querySelector('.alt-cubuk');
  const secDugme = cubuk.querySelector('button');
  const perde = document.querySelector('.secenek-perde');
  const kutu = perde.querySelector('.secenek-kutu');
  const yap = (etiket, sinif, metin = '') => {
    const e = document.createElement(etiket);
    e.className = sinif;
    e.textContent = metin;
    return e;
  };

  const satir = yap('div', 'hamle-satir');
  const sol = yap('button', 'kaydir', '‹'), sag = yap('button', 'kaydir', '›');
  const liste = yap('div', 'hamle-liste');
  satir.append(sol, liste, sag);
  const geri = yap('button', ''), ileri = yap('button', '');
  cubuk.prepend(satir);
  cubuk.append(geri, ileri);

  const teklif = yap('button', '', '🤝 Beraberlik Teklif Et');
  const don = yap('button', '');
  const yeni = document.getElementById('yeniOyun');
  kutu.insertBefore(teklif, yeni);
  kutu.insertBefore(don, yeni);

  // ---------- Dönen tahta (yalnızca yüz yüze) ----------
  const ANAHTAR = 'osmanliSatranc.don';
  const donuyor = () => localStorage.getItem(ANAHTAR) !== 'kapali';
  don.onclick = () => {
    localStorage.setItem(ANAHTAR, donuyor() ? 'kapali' : 'acik');
    perde.classList.add('ekran-gizli');
    ciz();
  };

  // ---------- Önceki hamlelere bakma ----------
  let konumlar = [], no = -1, bak = null;   // bak = null: güncel konum

  function kaydet() {
    if (no !== oyunNo) { konumlar = []; no = oyunNo; bak = null; }
    const k = {};
    tahtaEl.querySelectorAll('.kare').forEach(e => {
      const tas = e.querySelector('.tas');
      k[e.dataset.kare] = { tas: tas ? tas.outerHTML : '', son: e.classList.contains('son') };
    });
    konumlar[kayit.length] = k;
  }

  function eskiKonumuGoster() {
    tahtaEl.querySelectorAll('.kare').forEach(e => {
      const d = konumlar[bak][e.dataset.kare];
      e.querySelectorAll('.tas').forEach(t => t.remove());
      e.classList.remove('son', 'secili', 'hedef', 'yem', 'sah');
      e.insertAdjacentHTML('afterbegin', d.tas);
      e.classList.toggle('son', d.son);
    });
  }

  function git(yon) {
    if (kilit) return;
    let n = (bak === null ? kayit.length : bak) + yon;
    while (n >= 0 && n < kayit.length && !konumlar[n]) n += yon;
    if (n < 0) return;
    bak = n >= kayit.length ? null : n;
    ciz();
  }
  geri.onclick = sol.onclick = () => git(-1);
  ileri.onclick = sag.onclick = () => git(1);

  // Eski konuma bakarken tahtaya dokunulursa güncel konuma dön
  tahtaEl.addEventListener('click', e => {
    if (bak === null) return;
    e.stopPropagation();
    bak = null;
    ciz();
  }, true);

  // Bakarken yeni hamle gelirse önce güncel konuma dön
  const eskiHamle = hamleYapIc;
  hamleYapIc = function (...a) {
    if (bak !== null) { bak = null; ciz(); }
    return eskiHamle(...a);
  };

  // ---------- Beraberlik teklifi ----------
  function berabereBitir(mesaj) {
    botIptal();
    no = oyunNo;
    ozelBilgi = null;
    ozelBitis = mesaj;
    ciz();
  }

  teklif.onclick = async () => {
    perde.classList.add('ekran-gizli');
    if (kilit || ozelBitis || oyun.game_over()) return;
    if (oyunModu === 'online') {
      if (oyun.turn() !== oyuncuRenk) return toast('Teklifi kendi sıranda yapabilirsin');
      OnlineSatranc.gonder({ tur: 'teklif' });
      return toast('Beraberlik teklifi gönderildi');
    }
    if (oyunModu === 'bot') {
      const DEGER = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 0 };
      let fark = 0;   // artıysa bot önde
      oyun.board().flat().forEach(t => {
        if (t) fark += (t.color === oyuncuRenk ? -1 : 1) * DEGER[t.type];
      });
      if (kayit.length >= 20 && fark <= 0) berabereBitir('Bot beraberliği kabul etti');
      else toast('Bot beraberliği reddetti');
    } else if (await onayKutusu('Rakip, beraberliği kabul ediyor musun?')) {
      berabereBitir('Oyun anlaşmayla berabere bitti');
    }
  };

  // ---------- Görünüm ----------
  const eski = panelGuncelle;
  panelGuncelle = function (g) {
    eski(g);
    kaydet();
    if (bak !== null) eskiKonumuGoster();

    [[secDugme, '☰', 'Seçenekler'], [geri, '‹', 'Geri'], [ileri, '›', 'İleri']].forEach(([b, ikon, ad]) => {
      b.innerHTML = `<b>${ikon}</b>${ad}`;
    });
    geri.disabled = sol.disabled = !kayit.length || bak === 0;
    ileri.disabled = sag.disabled = bak === null;
    don.classList.toggle('ekran-gizli', oyunModu !== 'yuzyuze');
    don.textContent = `🔄 Dönen Tahta: ${donuyor() ? 'Açık' : 'Kapalı'}`;

    liste.textContent = '';
    let sayi = 0;
    const secilen = (bak === null ? kayit.length : bak) - 1;
    kayit.forEach((h, i) => {
      if (h.color === 'w' || !sayi) liste.appendChild(yap('i', '', `${++sayi}.`));
      liste.appendChild(yap('span', i === secilen ? 'son-hamle' : '', (h.pas ? '✖ ' : '') + h.san));
    });
    const isaretli = liste.querySelector('.son-hamle');
    if (isaretli) liste.scrollLeft = isaretli.offsetLeft - liste.offsetLeft - liste.clientWidth / 2;
  };
})();