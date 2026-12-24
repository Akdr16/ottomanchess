(function () {
  const sutun = document.querySelector('.tahta-sutun');
  const cerceve = sutun.querySelector('.cerceve');
  const yap = (etiket, sinif, html = '') => {
    const e = document.createElement(etiket);
    e.className = sinif;
    e.innerHTML = html;
    return e;
  };

  const seritUst = yap('div', 'serit'), seritAlt = yap('div', 'serit');
  const cubukUst = yap('div', 'oyuncu', '<div><b></b><small></small></div>');
  const cubukAlt = yap('div', 'oyuncu', '<div><b></b><small></small></div>');
  cubukUst.appendChild(document.getElementById('saatUst'));
  cubukAlt.appendChild(document.getElementById('saatAlt'));
  sutun.insertBefore(seritUst, cerceve);
  sutun.insertBefore(cubukUst, cerceve);

  const altCubuk = yap('div', 'alt-cubuk');
  const secDugme = yap('button', '');
  const okBitir = yap('button', 'ekran-gizli');
  altCubuk.append(secDugme, okBitir);
  sutun.append(cubukAlt, seritAlt, durumEl, altCubuk);

  // Seçenekler kutusu: eski düğmeler buraya taşınır, işlevleri aynen kalır
  const perde = yap('div', 'secenek-perde ekran-gizli');
  const kutu = yap('div', 'secenek-kutu');
  const kapat = yap('button', '');
  const yeni = document.getElementById('yeniOyun');
  const menu = document.getElementById('anaMenuDugme');
  kutu.append(document.querySelector('.ok-arac'), yeni, menu, kapat);
  perde.appendChild(kutu);
  oyunEkraniEl.appendChild(perde);

  const gizle = () => perde.classList.add('ekran-gizli');
  secDugme.addEventListener('click', () => perde.classList.remove('ekran-gizli'));
  [kapat, yeni, menu].forEach(b => b.addEventListener('click', gizle));
  perde.addEventListener('click', e => { if (e.target === perde) gizle(); });
  okBitir.addEventListener('click', () => okModuDegistir(false));

  const YAZI = {
    tr: ['☰ Seçenekler', 'Kapat', '✓ Ok çizmeyi bitir'],
    en: ['☰ Options', 'Close', '✓ Done drawing'],
    de: ['☰ Optionen', 'Schließen', '✓ Zeichnen beenden']
  };

  function cubukYaz(cubuk, serit, renk) {
    cubuk.querySelector('b').textContent = adi(renk);
    cubuk.querySelector('small').textContent = kayit
      .filter(h => h.color === renk && h.captured)
      .map(h => SEMBOL[h.captured]).join('');
    serit.textContent = '';
    kayit.filter(h => h.color === renk).forEach((h, i) => {
      const s = document.createElement('span');
      s.textContent = `${i + 1}. ${h.pas ? '✖ ' : ''}${h.san}`;
      serit.appendChild(s);
    });
    serit.scrollLeft = serit.scrollWidth;
  }

  function koordinatYaz() {
    [...tahtaEl.querySelectorAll('.kare')].forEach((k, i) => {
      const ad = k.dataset.kare;
      if (i % 8 === 0) k.appendChild(yap('i', 'koord sayi', ad[1]));
      if (i >= 56) k.appendChild(yap('i', 'koord yazi', ad[0]));
    });
  }

  const eskiPanel = panelGuncelle;
  panelGuncelle = function (gecmis) {
    eskiPanel(gecmis);
    const alt = tahtaTers ? 'b' : 'w';
    cubukYaz(cubukAlt, seritAlt, alt);
    cubukYaz(cubukUst, seritUst, alt === 'w' ? 'b' : 'w');
    koordinatYaz();
    const y = YAZI[ayar.dil] || YAZI.tr;
    secDugme.textContent = y[0];
    kapat.textContent = y[1];
    okBitir.textContent = y[2];
    okBitir.classList.toggle('ekran-gizli', !okModu);
  };
    // Sağ sütun (dik ekranda görünmez bir sarmalayıcı)
  const yan = yap('div', 'yan');
  sutun.insertBefore(yan, seritAlt);
  yan.append(durumEl, altCubuk);

  function boyutla() {
    if (oyunEkraniEl.classList.contains('ekran-gizli')) return;
    const w = window.innerWidth, h = window.innerHeight;
    const yatay = w > h * 1.15;
    oyunEkraniEl.classList.toggle('yatay', yatay);
    // Yatayda sıra: üst hamleler, durum ve düğmeler, alt hamleler
    if (yatay) { yan.prepend(seritUst); yan.append(seritAlt); }
    else { sutun.prepend(seritUst); sutun.append(seritAlt); }
    const k = yatay ? Math.min(h - 110, w - 300) : Math.min(w, h - 260);
    oyunEkraniEl.style.setProperty('--k', Math.max(220, Math.floor(k)) + 'px');
  }
  window.addEventListener('resize', boyutla);
  new ResizeObserver(boyutla).observe(oyunEkraniEl);
})();