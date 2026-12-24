// ===== Daha kaliteli sesler =====
let cikis = null, gurultuVeri = null;

function cikisAl() {
  sesHazirla();
  if (!cikis) {
    cikis = audioCtx.createDynamicsCompressor();   // sesler patlamasın
    cikis.connect(anaSes);
    gurultuVeri = audioCtx.createBuffer(1, audioCtx.sampleRate * 2, audioCtx.sampleRate);
    const d = gurultuVeri.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  return audioCtx.currentTime;
}

function zarf(kaynak, t, sure, hacim) {
  const g = audioCtx.createGain();
  g.gain.setValueAtTime(0.001, t);
  g.gain.exponentialRampToValueAtTime(hacim, t + 0.008);
  g.gain.exponentialRampToValueAtTime(0.001, t + sure);
  kaynak.connect(g);
  g.connect(cikis);
  kaynak.start(t);
  kaynak.stop(t + sure + 0.05);
}

function ton(f, t, sure, hacim, tur = 'sine', son = f) {
  const o = audioCtx.createOscillator();
  o.type = tur;
  o.frequency.setValueAtTime(f, t);
  o.frequency.exponentialRampToValueAtTime(son, t + sure);
  zarf(o, t, sure, hacim);
}

function hisirti(t, sure, hacim, tip, f, son = f) {
  const k = audioCtx.createBufferSource();
  const s = audioCtx.createBiquadFilter();
  k.buffer = gurultuVeri;
  s.type = tip;
  s.frequency.setValueAtTime(f, t);
  s.frequency.exponentialRampToValueAtTime(son, t + sure);
  k.connect(s);
  const g = audioCtx.createGain();
  g.gain.setValueAtTime(hacim, t);
  g.gain.exponentialRampToValueAtTime(0.001, t + sure);
  s.connect(g);
  g.connect(cikis);
  k.start(t);
  k.stop(t + sure);
}

const davul = (t, h = 0.9) => { ton(130, t, 0.4, h, 'sine', 45); hisirti(t, 0.08, h * 0.5, 'lowpass', 900); };
const metal = (t, f, sure, h) => [1, 2.76, 5.4].forEach((k, i) => ton(f * k, t, sure / (i + 1), h / (i + 1)));
const ezgi = (t, notalar, ara, h = 0.25) => notalar.forEach((f, i) => {
  ton(f, t + i * ara, ara * 2, h, 'sawtooth');
  ton(f / 2, t + i * ara, ara * 2, h, 'triangle');
});

sesCal = function (tip) {
  const t = cikisAl();
  const SES = {
    hamle: () => { hisirti(t, 0.05, 0.5, 'bandpass', 1800); ton(190, t, 0.09, 0.5, 'triangle', 110); },
    sah: () => { davul(t, 0.6); ezgi(t + 0.05, [440, 554], 0.14); },
    mat: () => { [0, 0.25, 0.5, 0.62].forEach(g => davul(t + g)); ezgi(t + 0.1, [440, 466, 554, 440, 294], 0.22); },
    buyu: () => { ezgi(t, [294, 311, 370, 392, 440, 587], 0.09, 0.18); metal(t + 0.55, 880, 1.2, 0.2); },
    ferman: () => { davul(t); ezgi(t + 0.1, [392, 523, 659], 0.18); },
    dogru: () => { metal(t, 660, 0.4, 0.3); metal(t + 0.12, 990, 0.7, 0.3); },
    yanlis: () => { ton(180, t, 0.5, 0.35, 'sawtooth', 90); davul(t + 0.15, 0.6); },
    kilic: () => { hisirti(t, 0.18, 0.7, 'bandpass', 800, 6000); metal(t + 0.12, 1100, 0.5, 0.25); },
    zulfikar: () => { hisirti(t, 0.3, 0.7, 'bandpass', 500, 7000); metal(t + 0.15, 900, 1.3, 0.25); },
    hilal: () => { metal(t, 880, 1.2, 0.3); hisirti(t, 0.4, 0.3, 'highpass', 4000); davul(t + 0.1, 0.5); },
    kalkan: () => { metal(t, 420, 0.9, 0.5); hisirti(t, 0.1, 0.8, 'highpass', 2000); },
    cirit: () => { hisirti(t, 0.22, 0.6, 'bandpass', 3000, 600); davul(t + 0.22, 0.7); },
    top: () => { hisirti(t, 1.1, 1, 'lowpass', 2500, 80); ton(95, t, 0.8, 1, 'sine', 30); },
    carpma: () => { davul(t); hisirti(t, 0.5, 0.9, 'lowpass', 1800, 200); },
    ezme: () => { davul(t, 1); hisirti(t + 0.03, 0.3, 0.6, 'lowpass', 700); metal(t, 260, 0.6, 0.2); },
    tokat: () => { hisirti(t, 0.12, 1, 'bandpass', 1600); ton(160, t, 0.2, 0.7, 'sine', 60); }
  };
  if (SES[tip]) SES[tip]();
};

// ===== Daha kaliteli efektler =====
toz = function (x, y, adet, renk) {
  for (let i = 0; i < adet * 2; i++) {
    const aci = Math.random() * Math.PI * 2, yol = 20 + Math.random() * 50;
    const boy = 5 + Math.random() * 13;
    const e = efekt(x, y, boy, boy, `border-radius:50%;background:${renk};`);
    e.animate([
      { transform: 'translate(0,0) scale(1)', opacity: 1 },
      { transform: `translate(${Math.cos(aci) * yol}px,${Math.sin(aci) * yol - 12}px) scale(.9)`, opacity: .8, offset: .6 },
      { transform: `translate(${Math.cos(aci) * yol * 1.2}px,${Math.sin(aci) * yol + 8}px) scale(.2)`, opacity: 0 }
    ], { duration: 500 + Math.random() * 450, easing: 'cubic-bezier(.1,.7,.4,1)' }).finished.then(() => e.remove());
  }
};

titret = function (siddet, sure) {
  const kareler = [];
  for (let i = 0; i < 10; i++) {
    const g = siddet * (1 - i / 10);
    kareler.push({ transform: `translate(${(i % 2 ? g : -g)}px,${(Math.random() - .5) * g}px)` });
  }
  kareler.push({ transform: 'translate(0,0)' });
  return tahtaEl.animate(kareler, { duration: sure }).finished;
};

// ===== Vezir: karadan yürüyen gemiler =====
ANIM.q = async function ({ saldiran, kurban, a, k, dx, dy }) {
  const uzun = Math.hypot(k.x - a.x, k.y - a.y) || 1;
  const ux = (k.x - a.x) / uzun, uy = (k.y - a.y) / uzun;
  const yon = ux < 0 ? -1 : 1;
  const aci = Math.atan2(uy, Math.abs(ux)) * 180 / Math.PI;

  // Davul ve boru
  const t = cikisAl();
  [0, .22, .44, .66, .88, 1.1].forEach(g => davul(t + g, .6));
  ezgi(t, [220, 294, 330, 294], .25, .18);
  hisirti(t, 1.6, .35, 'bandpass', 250, 500);

  // Yağlı kızaklar yola dizilir
  const kizaklar = [];
  for (let m = 0; m <= uzun; m += k.w * .3) {
    const e = efekt(a.x + ux * m, a.y + uy * m + k.w * .2, k.w * .14, k.w * .7,
      'border-radius:5px;background:linear-gradient(90deg,#4a2a0c,#b07a3a,#4a2a0c);box-shadow:0 2px 3px #000;');
    e.style.transform = `rotate(${Math.atan2(uy, ux)}rad)`;
    e.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 250, delay: m, fill: 'backwards' });
    kizaklar.push(e);
  }

  const GEMI = `<svg viewBox="0 0 60 50" width="100%" height="100%" stroke="#1a0d05" stroke-width="1">
    <path d="M30 34V4" stroke="#5a3b05" stroke-width="2"/>
    <path d="M31 6Q52 16 46 30L31 29z" fill="#f3e6c4"/>
    <path d="M36 17a5 5 0 1 0 6 7a4 4 0 1 1-6-7z" fill="#c1272d" stroke="none"/>
    <path d="M30 4l-12 3 12 4z" fill="#c1272d"/>
    <path d="M3 30h49l8-6-6 16H13z" fill="#7a4a1c"/>
    <path d="M7 34h46" stroke="#e0b030" stroke-width="2"/>
    <path d="M16 39l-5 9M26 39l-5 9M36 39l-5 9M46 39l-5 9" stroke="#b07a3a" stroke-width="2"/></svg>`;

  const gemiler = [0, 1, 2].map(i => {
    const g = efekt(a.x, a.y, k.w * 1.2, k.w, `filter:drop-shadow(0 5px 4px #000);z-index:${120 - i};`);
    g.innerHTML = GEMI;
    const kareler = [];
    for (let n = 0; n <= 10; n++) {
      const x = ux * uzun * n / 10, y = uy * uzun * n / 10;
      kareler.push({
        transform: `translate(${x}px,${y}px) scaleX(${yon}) rotate(${aci + (n % 2 ? 6 : -6)}deg)`,
        opacity: n ? 1 : 0
      });
    }
    return {
      g,
      yol: g.animate(kareler, { duration: 1100, delay: i * 220, easing: 'ease-in', fill: 'both' })
    };
  });

  await gemiler[0].yol.finished;
  sesCal('carpma');
  titret(10, 500);
  toz(k.x, k.y, 12, TOZ_KUM);
  kurban.animate([
    { transform: 'scale(1) rotate(0deg)', opacity: 1 },
    { transform: `translate(${ux * 30}px,${uy * 30}px) scale(.2) rotate(90deg)`, opacity: 0 }
  ], { duration: 350, fill: 'forwards' });
  await Promise.all(gemiler.map(x => x.yol.finished));

  [...gemiler.map(x => x.g), ...kizaklar].forEach(e =>
    e.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 300, fill: 'forwards' })
      .finished.then(() => e.remove()));

  await saldiran.animate([{ transform: 'translate(0,0)' }, { transform: `translate(${dx}px,${dy}px)` }],
    { duration: 380, easing: 'ease-in-out', fill: 'forwards' }).finished;
};

