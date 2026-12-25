(function () {
  const ekran = document.getElementById('cevrimiciEkrani');
  if (!ekran) return;
  let perde = null, sayac = null;

  function kontrol() {
    const bekle = !ekran.classList.contains('ekran-gizli') && ekran.querySelector('#cvEslesme .cv-bekle');
    if (!bekle) {
      clearInterval(sayac);
      if (perde) perde.remove();
      perde = null;
      return;
    }
    if (!perde) {
      perde = document.createElement('div');
      perde.className = 'arama-perde';
      perde.innerHTML = '<div class="arama-halka">☪</div><p></p><div class="arama-sure">0:00</div><button></button>';
      const bas = Date.now();
      sayac = setInterval(() => {
        const s = Math.floor((Date.now() - bas) / 1000);
        perde.querySelector('.arama-sure').textContent = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
      }, 500);
      // İptal: lobideki asıl İptal düğmesine basar
      perde.querySelector('button').onclick = () => ekran.querySelector('#cvEslesme button').click();
      document.body.appendChild(perde);
    }
    perde.querySelector('p').textContent = bekle.textContent;
    perde.querySelector('button').textContent = ekran.querySelector('#cvEslesme button').textContent;
  }

  new MutationObserver(kontrol).observe(ekran, { subtree: true, childList: true, attributes: true, attributeFilter: ['class'] });
})();