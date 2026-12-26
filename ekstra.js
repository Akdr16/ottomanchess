(function () {
  // ---------- Dokunur dokunmaz tepki ----------
  let tahtadan = false;   // ardından gelen gerçek "click" yutulacak mı
  window.addEventListener('pointerdown', e => {
    tahtadan = false;
    const kare = e.target.closest && e.target.closest('#tahta .kare');
    if (!kare || okModu || e.button !== 0) return;
    tahtadan = true;
    kare.click();
  }, true);
  window.addEventListener('click', e => {
    if (!e.isTrusted || !tahtadan) return;
    tahtadan = false;
    e.stopPropagation();
  }, true);

  // ---------- Hamle planlama ----------
  let plan = null, no = -1;   // plan = { from, to }

  const rakipSirasi = () => oyunModu !== 'yuzyuze' && !ozelBitis &&
    !oyun.game_over() && oyun.turn() !== oyuncuRenk;

  // Taşın hareket şekline göre gidebileceği kareler (arada taş olsa da)
  function gidebilir(from, to) {
    const t = oyun.get(from);
    if (!t || from === to) return false;
    const dx = to.charCodeAt(0) - from.charCodeAt(0), dy = to[1] - from[1];
    const x = Math.abs(dx), y = Math.abs(dy);
    const ileri = t.color === 'w' ? 1 : -1;
    const ilk = from[1] === (t.color === 'w' ? '2' : '7');
    const ev = from === (t.color === 'w' ? 'e1' : 'e8');
    return {
      p: (x <= 1 && dy === ileri) || (ilk && x === 0 && dy === 2 * ileri),
      n: x * y === 2,
      b: x === y,
      r: x === 0 || y === 0,
      q: x === y || x === 0 || y === 0,
      k: (x <= 1 && y <= 1) || (ev && x === 2 && y === 0)
    }[t.type];
  }

  function boya() {
    tahtaEl.querySelectorAll('.kare').forEach(e => {
      const ad = e.dataset.kare;
      e.classList.toggle('plan', !!plan && (ad === plan.from || ad === plan.to));
      e.classList.toggle('plan-hedef', !!plan && !plan.to && gidebilir(plan.from, ad));
    });
  }

  tahtaEl.addEventListener('click', e => {
    const kare = e.target.closest('.kare');
    if (!kare || okModu || !rakipSirasi()) return;
    e.stopPropagation();
    const ad = kare.dataset.kare;
    const t = oyun.get(ad);
    if (plan && plan.to) plan = null;                       // dokununca iptal
    else if (plan && gidebilir(plan.from, ad)) plan.to = ad;
    else if (t && t.color === oyuncuRenk) plan = { from: ad };
    else plan = null;
    no = oyunNo;
    boya();
  }, true);

  setInterval(() => {
    if (!plan) return;
    if (no !== oyunNo || ozelBitis || oyun.game_over()) { plan = null; boya(); return; }
    if (kilit || rakipSirasi()) return;
    const { from, to } = plan;
    plan = null;
    boya();
    if (!to) return;
    const hamle = oyun.moves({ square: from, verbose: true })
      .find(h => h.to === to && h.captured !== 'k' && !yasak.has(h.from + h.to));
    if (hamle) hamleYap(hamle);
  }, 100);

  // ---------- Bot düşünme süresi ----------
  const eskiSec = botHamleSec;
  botHamleSec = async function () {
    const bas = performance.now();
    const secim = await eskiSec();
    // Süreye göre: 1 dk ≈ 1,1 sn, 10 dk ≈ 3,5 sn, 30 dk ≈ 6 sn
    let sn = saatSecim.t ? Math.sqrt(saatSecim.t) / 7 : 3;
    sn *= 0.8 + 0.4 * (botSeviye - 100) / 3100;   // güçlü bot biraz daha uzun düşünür
    sn *= 0.8 + 0.4 * Math.random();
    sn = Math.min(7, Math.max(1, sn));
    if (saat.aktif) sn = Math.min(sn, Math.max(0.6, saat.kalan[oyun.turn()] / 25000));
    const gecen = performance.now() - bas + 750;   // 750: oyunun kendi beklemesi
    await bekle(Math.max(0, sn * 1000 - gecen));
    return secim;
  };

  // ---------- Günlük seri ----------
  const ANAHTAR = 'osmanliSatranc.seri';
  const gun = (fark = 0) => {
    const d = new Date();
    d.setDate(d.getDate() + fark);
    return d.toLocaleDateString('sv');
  };
  const oku = () => {
    try { return JSON.parse(localStorage.getItem(ANAHTAR)) || {}; } catch (e) { return {}; }
  };

  const yazi = document.createElement('div');
  yazi.className = 'seri';
  document.querySelector('#anaMenu .menu-secenekler').before(yazi);

  function seriYaz() {
    const s = oku();
    const suruyor = s.son === gun() || s.son === gun(-1);
    yazi.textContent = `🔥 Günlük seri: ${suruyor ? s.sayi : 0} gün · En iyi: ${s.enIyi || 0}` +
      (s.son === gun() ? ' ✓' : '');
  }

  function seriIsle() {
    const s = oku();
    if (s.son === gun()) return;
    const sayi = s.son === gun(-1) ? s.sayi + 1 : 1;
    localStorage.setItem(ANAHTAR, JSON.stringify({ son: gun(), sayi, enIyi: Math.max(sayi, s.enIyi || 0) }));
    seriYaz();
  }

  const eskiPanel = panelGuncelle;
  panelGuncelle = function (g) {
    eskiPanel(g);
    boya();
    if (kayit.length) seriIsle();
  };

  new MutationObserver(seriYaz).observe(document.getElementById('anaMenu'), { attributeFilter: ['class'] });
  seriYaz();
})();