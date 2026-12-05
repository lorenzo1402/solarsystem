/* =========================================================
   SISTEMA SOLARE 3D · Camera cinematografica
   ---------------------------------------------------------
   Gestisce voli GSAP verso i pianeti, inseguimento mentre
   orbitano e ritorno alla vista generale.
   ========================================================= */

import * as THREE from 'three';
import gsap from 'gsap';

// Vista generale nella "scala reale": serve una camera lontanissima
const HOME_REAL_DESKTOP = new THREE.Vector3(0, 19000, 52000);

/** La vista iniziale si adatta all'aspect ratio (telefono in verticale = più lontana). */
function computeHome(mode) {
  const aspect = window.innerWidth / Math.max(1, window.innerHeight);
  const narrow = aspect < 0.85;

  if (mode === 'real') {
    return narrow ? new THREE.Vector3(0, 30000, 88000) : HOME_REAL_DESKTOP.clone();
  }

  const distance = narrow ? 102 : 64;
  const y = distance * 0.48;
  return new THREE.Vector3(0, y, Math.sqrt(distance * distance - y * y));
}

export function createCameraRig(camera, controls) {
  const homePosition = computeHome('comfort');
  let scaleMode = 'comfort';
  let homeTween = null;

  const focus = {
    entry: null,
    dir: new THREE.Vector3(0, 0.35, 1).normalize(),
    shift: new THREE.Vector3(),
    distance: 6,
    following: false,
    lastPlanet: new THREE.Vector3(),
  };

  const flight = { progress: 1, active: false };
  const homeFlight = { progress: 1 };

  const tmpWorld = new THREE.Vector3();
  const tmpDir = new THREE.Vector3();
  const tmpRight = new THREE.Vector3();
  const tmpUp = new THREE.Vector3(0, 1, 0);

  function worldPosition(entry) {
    return entry.group.getWorldPosition(tmpWorld);
  }

  /**
   * Vola verso un pianeta, inquadrandolo di tre quarti sul lato illuminato.
   * Il pannello laterale occupa la destra: il pianeta viene spostato a sinistra.
   */
  function flyTo(entry) {
    if (homeTween) homeTween.kill();
    gsap.killTweensOf(flight);

    const planetPos = worldPosition(entry).clone();
    const radius = entry.state.radius;
    const isReal = scaleMode === 'real';
    // Inquadratura più ampia per anelli e sistemi di lune
    const factor = entry.cfg.rings ? 7.2 : entry.cfg.kind === 'gas' ? 5.8 : 4.9;
    const distance = Math.max(radius * factor, isReal ? 0.16 : 0.9);

    // Direzione: dal pianeta verso il Sole (per vedere l'emisfero illuminato) + un po' di alto
    const dir = planetPos.clone().negate();
    if (dir.lengthSq() < 1e-6) dir.set(0, 0.2, 1);
    dir.normalize();
    dir.y += 0.32;
    dir.normalize();

    // Spostamento laterale: il pianeta resta a sinistra, il pannello a destra
    const viewDir = dir.clone().negate();
    tmpRight.crossVectors(viewDir, tmpUp).normalize();
    const shift = tmpRight.clone().multiplyScalar(distance * 0.11);

    focus.entry = entry;
    focus.dir.copy(dir);
    focus.distance = distance;
    focus.shift.copy(shift);
    focus.following = false;
    focus.lastPlanet.copy(planetPos);
    flight.fromPosition = camera.position.clone();
    flight.fromTarget = controls.target.clone();
    flight.progress = 0;

    controls.enabled = false;

    homeTween = gsap.to(flight, {
      progress: 1,
      duration: 2.1,
      ease: 'power3.inOut',
      onComplete: () => {
        if (focus.entry !== entry) return;
        controls.enabled = true;
        focus.following = true;
        worldPosition(entry);
        focus.lastPlanet.copy(tmpWorld);
      },
    });
  }

  /** Ritorna alla vista generale con una curva morbida. */
  function goHome(options = {}) {
    const { duration = 1.9, ease = 'power2.inOut', from = null } = options;

    gsap.killTweensOf(flight);
    if (homeTween) homeTween.kill();

    focus.entry = null;
    focus.following = false;
    flight.progress = 1;

    const startPosition = (from || camera.position).clone();
    const startTarget = controls.target.clone();
    const endTarget = new THREE.Vector3(0, 0, 0);

    controls.enabled = false;
    homeFlight.progress = 0;

    homeTween = gsap.to(homeFlight, {
      progress: 1,
      duration,
      ease,
      onUpdate: () => {
        const t = homeFlight.progress;
        camera.position.lerpVectors(startPosition, homePosition, t);
        controls.target.lerpVectors(startTarget, endTarget, t);
      },
      onComplete: () => {
        controls.enabled = true;
        controls.target.copy(endTarget);
      },
    });
  }

  /** Intro cinematografica: la camera scende da lontano fino alla vista generale. */
  function intro() {
    const start = new THREE.Vector3(0, 240, 560);
    camera.position.copy(start);
    controls.target.set(0, 0, 0);
    goHome({ from: start, duration: 4.6, ease: 'power3.inOut' });
  }

  function setScaleMode(mode) {
    scaleMode = mode;
    homePosition.copy(computeHome(mode));
    controls.minDistance = mode === 'real' ? 0.08 : 2.4;
    controls.maxDistance = mode === 'real' ? 260000 : 380;
    goHome({ duration: 2.2, ease: 'power3.inOut' });
  }

  /** Aggiornamento per frame: durante il volo insegue il pianeta in movimento. */
  function update() {
    if (!focus.entry) return;

    const planetPos = focus.entry.group.getWorldPosition(tmpWorld);

    if (flight.progress < 1) {
      const desiredCamera = planetPos
        .clone()
        .addScaledVector(focus.dir, focus.distance)
        .add(focus.shift);
      const desiredTarget = planetPos.clone().add(focus.shift);

      camera.position.lerpVectors(flight.fromPosition, desiredCamera, flight.progress);
      controls.target.lerpVectors(flight.fromTarget, desiredTarget, flight.progress);
      focus.lastPlanet.copy(planetPos);
      return;
    }

    if (focus.following) {
      // Il pianeta continua a orbitare: trasliamo camera e target della stessa quantità,
      // così l'utente può comunque orbitare liberamente attorno a lui.
      tmpDir.copy(planetPos).sub(focus.lastPlanet);
      camera.position.add(tmpDir);
      controls.target.add(tmpDir);
      focus.lastPlanet.copy(planetPos);
    }
  }

  return { flyTo, goHome, intro, update, setScaleMode, homePosition };
}
