/* =========================================================
   SISTEMA SOLARE 3D · Interfaccia
   ---------------------------------------------------------
   Pannello statistiche, barra dei pianeti, controlli,
   schermata di caricamento e musica ambient procedurale.
   ========================================================= */

import gsap from 'gsap';
import { SUN, PLANETS, EARTH_GRAVITY, EARTH_RADIUS_KM } from './planets.js';

const CONFIGS = [SUN, ...PLANETS];
const byId = new Map(CONFIGS.map((cfg) => [cfg.id, cfg]));

const IT = new Intl.NumberFormat('it-IT');
const dec1 = (v) =>
  v.toLocaleString('it-IT', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
const dec2 = (v) =>
  v.toLocaleString('it-IT', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

const formatters = {
  int: (v) => IT.format(Math.round(v)),
  dec1,
  dec2,
  signed: (v) => Math.round(v).toLocaleString('it-IT'),
  distance: (v) => {
    const rounded = v >= 1000 ? Math.round(v) : Math.round(v * 10) / 10;
    return rounded.toLocaleString('it-IT', {
      minimumFractionDigits: rounded >= 1000 ? 0 : 1,
      maximumFractionDigits: rounded >= 1000 ? 0 : 1,
    });
  },
};

/** Scala logaritmica: la Terra sta sempre al 50%. */
function barPercent(ratio) {
  const value = ((Math.log10(Math.max(ratio, 0.01)) + 1.65) / 3.3) * 100;
  return Math.min(100, Math.max(6, value));
}

function ratioLabel(ratio) {
  if (ratio < 1) return dec2(ratio);
  return dec1(ratio);
}

function massParts(kg) {
  const exponent = Math.floor(Math.log10(kg));
  const mantissa = kg / 10 ** exponent;
  return { mantissa, exponent };
}

/* =========================================================
   TEMPLATE DEL PANNELLO
   ========================================================= */

function statMarkup(label, value, note = '') {
  return `
    <div class="stat">
      <span class="stat-label">${label}</span>
      <span class="stat-value">${value}</span>
      ${note ? `<span class="stat-note">${note}</span>` : ''}
    </div>`;
}

function panelMarkup(cfg) {
  const isSun = cfg.kind === 'star';
  const mass = massParts(cfg.massKg);
  const distanceRatio = cfg.radiusKm / EARTH_RADIUS_KM;
  const gravityRatio = cfg.gravity / EARTH_GRAVITY;
  const atmoMax = Math.max(...cfg.atmosphere.map(([, pct]) => pct), 1);

  const distanceValue = isSun
    ? '—'
    : `<span data-count="${cfg.distanceKm / 1e6}" data-format="distance">0,0</span> mln km`;

  const distanceNote = isSun
    ? 'al centro del sistema'
    : `${cfg.orbitAU.toLocaleString('it-IT', { maximumFractionDigits: 3 })} UA dal Sole`;

  const moonsNote = isSun
    ? 'nel Sistema Solare'
    : cfg.moons === 1
      ? 'un solo satellite'
      : 'satelliti confermati';

  return `
    <div class="panel-hero">
      <div class="planet-orb" style="background-image:url('${cfg.texture}')"></div>
      <div class="hero-text">
        <span class="type-badge">${cfg.typeLabel}</span>
        <h2>${cfg.name}</h2>
        <p class="hero-sub">${cfg.tagline}</p>
      </div>
    </div>

    <p class="panel-desc">${cfg.description}</p>

    <div class="stat-grid">
      ${statMarkup('Diametro', `<span data-count="${cfg.diameterKm}" data-format="int">0</span> km`)}
      ${statMarkup(
        'Massa',
        `<span data-count="${mass.mantissa}" data-format="dec2">0</span> × 10<sup>${mass.exponent}</sup> kg`,
      )}
      ${statMarkup('Distanza dal Sole', distanceValue, distanceNote)}
      ${statMarkup('Giorno', cfg.dayLabel)}
      ${statMarkup('Anno', cfg.yearLabel)}
      ${statMarkup('Temperatura media', `<span data-count="${cfg.tempC}" data-format="signed">0</span> °C`)}
      ${statMarkup(
        'Gravità',
        `<span data-count="${cfg.gravity}" data-format="dec2">0</span> m/s²`,
        cfg.id === 'earth' ? 'unità di riferimento' : `${dec2(gravityRatio)} g · Terra 1,00 g`,
      )}
      ${statMarkup(
        isSun ? 'Pianeti' : 'Lune',
        `<span data-count="${cfg.moons}" data-format="int">0</span>`,
        moonsNote,
      )}
    </div>

    <div class="compare-card">
      <div class="compare-title">Confronto con la Terra <span>scala logaritmica</span></div>
      <div class="compare-row">
        <div class="compare-head"><span>Diametro</span><b>${ratioLabel(distanceRatio)}× la Terra</b></div>
        <div class="bar"><i data-bar="${barPercent(distanceRatio)}"></i><span class="bar-earth"></span></div>
      </div>
      <div class="compare-row">
        <div class="compare-head"><span>Gravità superficiale</span><b>${ratioLabel(gravityRatio)}× la Terra</b></div>
        <div class="bar"><i data-bar="${barPercent(gravityRatio)}"></i><span class="bar-earth"></span></div>
      </div>
    </div>

    <div class="section-title">Composizione dell'atmosfera</div>
    <div class="atmo-list">
      ${cfg.atmosphere
        .map(
          ([name, pct]) => `
        <div class="atmo-item">
          <span>${name}</span>
          <b>${pct.toLocaleString('it-IT')}%</b>
          <i data-bar="${Math.min(100, (pct / atmoMax) * 100)}"></i>
        </div>`,
        )
        .join('')}
    </div>

    <div class="fact">
      <span>✦</span>
      <div>
        <strong>Lo sapevi?</strong>
        <p>${cfg.fact}</p>
      </div>
    </div>

    <div class="panel-foot">Dati reali · NASA Planetary Fact Sheet</div>
  `;
}

/* =========================================================
   AUDIO AMBIENT (sintetizzato, nessun file esterno)
   ========================================================= */

function createAmbientAudio() {
  let ctx = null;
  let master = null;
  let playing = false;

  function ensure() {
    if (ctx) return;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;

    ctx = new AudioCtx();
    master = ctx.createGain();
    master.gain.value = 0;
    master.connect(ctx.destination);

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 1000;
    filter.Q.value = 0.7;
    filter.connect(master);

    // Pad armonico: quinta e ottava su un LA grave
    const voices = [
      [55, 0.2, 'sine'],
      [82.41, 0.13, 'sine'],
      [110, 0.08, 'triangle'],
      [164.81, 0.045, 'sine'],
    ];

    voices.forEach(([frequency, volume, type], index) => {
      const osc = ctx.createOscillator();
      osc.type = type;
      osc.frequency.value = frequency;

      const gain = ctx.createGain();
      gain.gain.value = volume;
      osc.connect(gain);
      gain.connect(filter);
      osc.start();

      // Lento vibrato per un movimento organico
      const lfo = ctx.createOscillator();
      lfo.frequency.value = 0.026 + index * 0.013;
      const lfoGain = ctx.createGain();
      lfoGain.gain.value = 2 + index;
      lfo.connect(lfoGain);
      lfoGain.connect(osc.detune);
      lfo.start();
    });

    // Vento spaziale: rumore filtrato
    const seconds = 4;
    const buffer = ctx.createBuffer(1, ctx.sampleRate * seconds, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i += 1) {
      data[i] = (Math.random() * 2 - 1) * 0.45;
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buffer;
    noise.loop = true;

    const bandpass = ctx.createBiquadFilter();
    bandpass.type = 'bandpass';
    bandpass.frequency.value = 680;
    bandpass.Q.value = 0.6;

    const noiseGain = ctx.createGain();
    noiseGain.gain.value = 0.026;

    noise.connect(bandpass);
    bandpass.connect(noiseGain);
    noiseGain.connect(master);
    noise.start();

    // Il filtro "respira"
    const breath = ctx.createOscillator();
    breath.frequency.value = 0.045;
    const breathGain = ctx.createGain();
    breathGain.gain.value = 220;
    breath.connect(breathGain);
    breathGain.connect(filter.frequency);
    breath.start();
  }

  return {
    toggle() {
      ensure();
      if (!ctx) return false;
      if (ctx.state === 'suspended') ctx.resume();
      playing = !playing;
      gsap.to(master.gain, {
        value: playing ? 0.2 : 0,
        duration: playing ? 2.4 : 1.2,
        ease: 'power2.out',
      });
      return playing;
    },
  };
}

/* =========================================================
   INIZIALIZZAZIONE
   ========================================================= */

export function initUI(handlers = {}) {
  const loader = document.getElementById('loader');
  const loaderFill = document.getElementById('loader-fill');
  const loaderPct = document.getElementById('loader-pct');
  const loaderStatus = document.getElementById('loader-status');
  const loaderProgress = document.getElementById('loader-progress');
  const nav = document.getElementById('planet-nav');
  const panel = document.getElementById('info-panel');
  const panelContent = document.getElementById('panel-content');
  const panelClose = document.getElementById('panel-close');
  const controls = document.getElementById('controls');
  const btnControls = document.getElementById('btn-controls');
  const controlsClose = document.getElementById('controls-close');
  const btnBack = document.getElementById('btn-back');
  const hint = document.getElementById('hint');
  const timeRange = document.getElementById('time-range');
  const speedOutput = document.getElementById('speed-output');
  const audioBtn = document.getElementById('audio-btn');
  const scaleButtons = Array.from(document.querySelectorAll('.scale-btn'));

  const countTweens = [];
  let activeId = null;
  let audio = null;

  /* ---------- Barra di navigazione ---------- */
  CONFIGS.forEach((cfg) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = `planet-btn${cfg.kind === 'star' ? ' is-sun' : ''}`;
    button.dataset.id = cfg.id;
    button.setAttribute('aria-label', `Vai a ${cfg.name}`);
    button.innerHTML = `
      <span class="planet-thumb" style="background-image:url('${cfg.texture}')"></span>
      <span class="planet-name">${cfg.name}</span>
    `;
    button.addEventListener('click', () => handlers.onSelect?.(cfg.id));
    nav.appendChild(button);
  });

  const navButtons = new Map(
    Array.from(nav.querySelectorAll('.planet-btn')).map((btn) => [btn.dataset.id, btn]),
  );

  /* ---------- Pannello statistiche ---------- */
  function animatePanel() {
    countTweens.forEach((tween) => tween.kill());
    countTweens.length = 0;

    panelContent.querySelectorAll('[data-count]').forEach((element, index) => {
      const end = Number(element.dataset.count);
      const format = formatters[element.dataset.format] || formatters.int;
      const proxy = { value: 0 };
      element.textContent = format(0);
      const tween = gsap.to(proxy, {
        value: end,
        duration: 1.45,
        delay: 0.1 + index * 0.045,
        ease: 'power2.out',
        onUpdate: () => {
          element.textContent = format(proxy.value);
        },
      });
      countTweens.push(tween);
    });

    panelContent.querySelectorAll('[data-bar]').forEach((element, index) => {
      const target = Math.min(100, Number(element.dataset.bar) || 0);
      element.style.width = '0%';
      const tween = gsap.to(element, {
        width: `${target}%`,
        duration: 1.15,
        delay: 0.25 + index * 0.035,
        ease: 'power2.out',
      });
      countTweens.push(tween);
    });
  }

  function openPanel(cfg) {
    if (!cfg) return;
    activeId = cfg.id;
    panel.style.setProperty('--accent', cfg.accent);
    panelContent.innerHTML = panelMarkup(cfg);
    panel.setAttribute('aria-hidden', 'false');
    panelContent.scrollTop = 0;

    gsap.killTweensOf(panel);
    gsap.fromTo(
      panel,
      { autoAlpha: 0, x: 46 },
      { autoAlpha: 1, x: 0, duration: 0.65, ease: 'power3.out' },
    );
    animatePanel();
  }

  function closePanel() {
    activeId = null;
    gsap.killTweensOf(panel);
    gsap.to(panel, {
      autoAlpha: 0,
      x: 46,
      duration: 0.4,
      ease: 'power2.in',
      onComplete: () => panel.setAttribute('aria-hidden', 'true'),
    });
  }

  function setActive(id) {
    navButtons.forEach((button, buttonId) => {
      button.classList.toggle('active', buttonId === id);
    });
  }

  panelClose.addEventListener('click', () => handlers.onHome?.());
  btnBack.addEventListener('click', () => handlers.onHome?.());

  /* ---------- Caricamento ---------- */
  function setProgress(percent) {
    const clamped = Math.max(0, Math.min(100, percent));
    if (loaderFill) loaderFill.style.width = `${clamped}%`;
    if (loaderPct) loaderPct.textContent = `${Math.round(clamped)}%`;
    if (loaderProgress) loaderProgress.setAttribute('aria-valuenow', String(Math.round(clamped)));
  }

  function setStatus(text) {
    if (loaderStatus) loaderStatus.textContent = text;
  }

  function bindManager(manager, onReady) {
    manager.onStart = () => setStatus('Apertura del cielo');
    manager.onProgress = (_url, loaded, total) => {
      const ratio = total ? loaded / total : 0;
      setProgress(3 + ratio * 96);
      if (ratio < 0.35) setStatus('Caricamento texture');
      else if (ratio < 0.85) setStatus('Calibrazione orbite');
      else setStatus('Ultimi ritocchi');
    };
    manager.onError = (url) => console.warn('[Solar System] Texture non caricata:', url);
    manager.onLoad = () => {
      setProgress(100);
      setStatus('Pronto');
      window.setTimeout(onReady, 450);
    };
  }

  function hideLoader() {
    gsap.set(['#hud', '#planet-nav', '#hint'], { autoAlpha: 0, y: 16 });
    if (!controls.classList.contains('hidden')) {
      gsap.set('#controls', { autoAlpha: 0, y: 16 });
    }

    const timeline = gsap.timeline();
    timeline
      .to('#loader .loader-inner', { autoAlpha: 0, y: -18, duration: 0.65, ease: 'power2.in' })
      .to('#loader', { autoAlpha: 0, duration: 1.05, ease: 'power2.inOut' }, '-=0.2')
      .set('#loader', { display: 'none' })
      .to(
        '#hud',
        { autoAlpha: 1, y: 0, duration: 1.0, ease: 'power3.out' },
        '-=0.85',
      )
      .to('#planet-nav', { autoAlpha: 1, y: 0, duration: 1.0, ease: 'power3.out' }, '-=0.9')
      .to('#hint', { autoAlpha: 1, y: 0, duration: 1.0, ease: 'power3.out' }, '-=0.95');

    if (!controls.classList.contains('hidden')) {
      timeline.to('#controls', { autoAlpha: 1, y: 0, duration: 1.0, ease: 'power3.out' }, '-=0.95');
    }
    return timeline;
  }

  /* ---------- Controlli ---------- */
  if (window.matchMedia('(max-width: 900px)').matches) {
    controls.classList.add('hidden');
    btnControls.setAttribute('aria-expanded', 'false');
  }

  function toggleControls(force) {
    const shouldShow = typeof force === 'boolean' ? force : controls.classList.contains('hidden');
    controls.classList.toggle('hidden', !shouldShow);
    btnControls.setAttribute('aria-expanded', String(shouldShow));
    if (shouldShow) {
      gsap.set(controls, { autoAlpha: 1, y: 0 });
    }
  }

  btnControls.addEventListener('click', () => toggleControls());
  controlsClose.addEventListener('click', () => toggleControls(false));

  function updateTimeSlider(value) {
    const percent = (value / Number(timeRange.max)) * 100;
    timeRange.style.setProperty('--fill', `${percent}%`);
    speedOutput.textContent = `${value} g/s`;
  }

  timeRange.addEventListener('input', () => {
    const value = Number(timeRange.value);
    updateTimeSlider(value);
    handlers.onTimeScale?.(value);
  });
  updateTimeSlider(Number(timeRange.value));

  document.getElementById('toggle-orbits').addEventListener('change', (event) => {
    handlers.onToggle?.('orbits', event.target.checked);
  });
  document.getElementById('toggle-labels').addEventListener('change', (event) => {
    handlers.onToggle?.('labels', event.target.checked);
  });
  document.getElementById('toggle-asteroids').addEventListener('change', (event) => {
    handlers.onToggle?.('asteroids', event.target.checked);
  });

  function setScaleMode(mode) {
    scaleButtons.forEach((button) => {
      button.classList.toggle('active', button.dataset.scale === mode);
    });
    if (hint) {
      hint.innerHTML =
        mode === 'real'
          ? '<kbd>Scala reale</kbd> i pianeti sono puntini: usa la barra in basso'
          : '<kbd>Trascina</kbd> per orbitare <span>·</span> <kbd>Scroll</kbd> per zoom <span>·</span> clicca un pianeta';
    }
  }

  scaleButtons.forEach((button) => {
    button.addEventListener('click', () => {
      handlers.onScale?.(button.dataset.scale);
    });
  });

  /* ---------- Audio ---------- */
  audioBtn.addEventListener('click', () => {
    if (!audio) audio = createAmbientAudio();
    const on = audio.toggle();
    audioBtn.classList.toggle('is-on', on);
    audioBtn.setAttribute('aria-pressed', String(on));
    audioBtn.querySelector('.audio-state').textContent = on ? 'ON' : 'OFF';
  });

  /* ---------- Tastiera ---------- */
  window.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && activeId) {
      handlers.onHome?.();
    }
  });

  return {
    bindManager,
    hideLoader,
    openPanel,
    closePanel,
    setActive,
    setScaleMode,
    setProgress,
    setStatus,
    getActive: () => activeId,
    getConfig: (id) => byId.get(id),
  };
}
