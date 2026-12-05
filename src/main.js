/* =========================================================
   SISTEMA SOLARE 3D · Entry point
   ---------------------------------------------------------
   Setup di renderer, camera, controlli, composer e loop.
   ========================================================= */

import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { CSS2DRenderer } from 'three/addons/renderers/CSS2DRenderer.js';
import gsap from 'gsap';
// Il foglio di stile è caricato da index.html come CSS bloccante (niente FOUC).

import { createSolarSystem, PLANETS, SUN } from './planets.js';
import {
  createBackground,
  createStarfield,
  createComposer,
  createAsteroidBelt,
  createComet,
} from './effects.js';
import { createCameraRig } from './camera.js';
import { initUI } from './ui.js';

const isMobile = window.matchMedia('(max-width: 820px)').matches;

/* ---------- Renderer ---------- */
const app = document.getElementById('app');
const renderer = new THREE.WebGLRenderer({
  antialias: true,
  powerPreference: 'high-performance',
  logarithmicDepthBuffer: true,
});
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.08;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.domElement.style.cursor = 'grab';
app.appendChild(renderer.domElement);

/* ---------- Scena e camera ---------- */
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(
  48,
  window.innerWidth / window.innerHeight,
  0.05,
  1_200_000,
);
camera.position.set(0, 260, 620);

/* ---------- Etichette CSS2D ---------- */
const labelRenderer = new CSS2DRenderer();
labelRenderer.setSize(window.innerWidth, window.innerHeight);
labelRenderer.domElement.style.position = 'absolute';
labelRenderer.domElement.style.inset = '0';
labelRenderer.domElement.style.pointerEvents = 'none';
app.appendChild(labelRenderer.domElement);

/* ---------- Controlli orbitali ---------- */
const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.055;
controls.rotateSpeed = 0.42;
controls.zoomSpeed = 0.85;
controls.panSpeed = 0.55;
controls.screenSpacePanning = true;
controls.zoomToCursor = true;
controls.minDistance = 2.4;
controls.maxDistance = 380;
controls.minPolarAngle = 0.08;
controls.maxPolarAngle = Math.PI * 0.94;
controls.target.set(0, 0, 0);
controls.enabled = false;

/* ---------- Stato condiviso ---------- */
let timeScale = 8;
let simDays = 0;
let elapsed = 0;
let solar = null;
let belt = null;
let comet = null;
let stars = null;
let rig = null;
let composer = null;
let bloom = null;
let hovered = null;
let pointerInside = false;
let started = false;

const pointer = new THREE.Vector2();
const raycaster = new THREE.Raycaster();

/* ---------- Interfaccia ---------- */
const ui = initUI({
  onSelect: (id) => selectById(id),
  onHome: () => goHome(),
  onTimeScale: (value) => {
    timeScale = value;
  },
  onToggle: (key, value) => {
    if (!solar) return;
    if (key === 'orbits') solar.setOrbitsVisible(value);
    if (key === 'labels') solar.setLabelsVisible(value);
    if (key === 'asteroids' && belt) belt.setVisible(value);
  },
  onScale: (mode) => setScale(mode),
});

/* ---------- Caricamento texture ---------- */
const manager = new THREE.LoadingManager();
ui.bindManager(manager, startExperience);

/* ---------- Costruzione della scena ---------- */
solar = createSolarSystem(scene, manager, renderer.capabilities.getMaxAnisotropy());
createBackground(scene, solar.textures.milkyWay);

stars = createStarfield(isMobile ? 11000 : 17000);
scene.add(stars.points);

belt = createAsteroidBelt({ mobile: isMobile });
scene.add(belt.mesh);

comet = createComet();
scene.add(comet.group);

rig = createCameraRig(camera, controls);

const post = createComposer(renderer, scene, camera);
composer = post.composer;
bloom = post.bloom;
composer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
const baseBloom = bloom.strength;

/* =========================================================
   AZIONI
   ========================================================= */

function selectById(id) {
  if (!solar) return;
  const entry = solar.entries.find((item) => item.id === id);
  if (!entry) return;

  solar.setSelected(entry);
  ui.openPanel(entry.cfg);
  ui.setActive(id);
  document.body.classList.add('is-focused');
  rig.flyTo(entry);

  // Il Sole è luminosissimo: riduciamo il bloom per non bruciare l'immagine
  gsap.to(bloom, {
    strength: id === 'sun' ? baseBloom * 0.55 : baseBloom,
    duration: 1.2,
    ease: 'power2.out',
  });
}

function goHome() {
  if (!solar || !rig) return;
  solar.setSelected(null);
  ui.closePanel();
  ui.setActive(null);
  document.body.classList.remove('is-focused');
  rig.goHome();
  gsap.to(bloom, { strength: baseBloom, duration: 1.2, ease: 'power2.out' });
}

function setScale(mode) {
  if (!solar || mode === solar.scaleMode) return;
  goHome();
  solar.setScaleMode(mode);
  rig.setScaleMode(mode);
  comet.setScaleMode(mode);
  belt.setScaleMode(mode);
  ui.setScaleMode(mode);
}

/* =========================================================
   PICKING
   ========================================================= */

function updatePointer(event) {
  pointer.x = (event.clientX / window.innerWidth) * 2 - 1;
  pointer.y = -(event.clientY / window.innerHeight) * 2 + 1;
  pointerInside = true;
}

function pickEntry(clientX, clientY) {
  raycaster.setFromCamera(
    new THREE.Vector2((clientX / window.innerWidth) * 2 - 1, -(clientY / window.innerHeight) * 2 + 1),
    camera,
  );
  const hits = raycaster.intersectObjects(solar.pickables, false);
  return hits.length ? hits[0].object.userData.entry : null;
}

function updateHover() {
  if (!pointerInside || !solar) return;
  raycaster.setFromCamera(pointer, camera);
  const hits = raycaster.intersectObjects(solar.pickables, false);
  const entry = hits.length ? hits[0].object.userData.entry : null;

  if (entry !== hovered) {
    hovered = entry;
    solar.setHover(entry);
    renderer.domElement.style.cursor = entry ? 'pointer' : 'grab';
  }
}

let downX = 0;
let downY = 0;

renderer.domElement.addEventListener('pointermove', updatePointer);
renderer.domElement.addEventListener('pointerdown', (event) => {
  downX = event.clientX;
  downY = event.clientY;
  renderer.domElement.style.cursor = 'grabbing';
});
renderer.domElement.addEventListener('pointerleave', () => {
  pointerInside = false;
  hovered = null;
  solar?.setHover(null);
  renderer.domElement.style.cursor = 'grab';
});
renderer.domElement.addEventListener('pointerup', (event) => {
  renderer.domElement.style.cursor = hovered ? 'pointer' : 'grab';
  const moved = Math.hypot(event.clientX - downX, event.clientY - downY);
  if (moved > 6) return;

  updatePointer(event);
  const entry = pickEntry(event.clientX, event.clientY);
  if (entry) {
    selectById(entry.id);
  } else if (document.body.classList.contains('is-focused')) {
    goHome();
  }
});

/* =========================================================
   RESIZE
   ========================================================= */

function onResize() {
  const width = window.innerWidth;
  const height = window.innerHeight;
  const dpr = Math.min(window.devicePixelRatio, 2);

  camera.aspect = width / height;
  camera.updateProjectionMatrix();

  renderer.setPixelRatio(dpr);
  renderer.setSize(width, height);
  composer.setPixelRatio(dpr);
  composer.setSize(width, height);
  labelRenderer.setSize(width, height);
}

window.addEventListener('resize', onResize);

/* =========================================================
   INTRO
   ========================================================= */

function startExperience() {
  if (started) return;
  started = true;

  ui.hideLoader();
  if (rig) rig.intro();
}

/* =========================================================
   LOOP
   ========================================================= */

let lastFrame = performance.now();

function animate(now) {
  requestAnimationFrame(animate);

  const dt = Math.min((now - lastFrame) / 1000, 0.05);
  lastFrame = now;
  elapsed += dt;
  simDays += dt * timeScale;

  if (solar) solar.update(dt, simDays, timeScale, elapsed);
  if (belt) belt.update(dt, timeScale);
  if (comet) comet.update(dt, timeScale);
  if (stars) stars.update(dt);

  if (rig) rig.update();
  controls.update();

  if (solar && pointerInside) updateHover();

  composer.render();
  labelRenderer.render(scene, camera);
}

lastFrame = performance.now();
requestAnimationFrame(animate);

/* =========================================================
   PULIZIA
   ========================================================= */

window.addEventListener('beforeunload', () => {
  gsap.globalTimeline.clear();
  solar?.dispose();
  renderer.dispose();
});

if (import.meta.hot) {
  import.meta.hot.dispose(() => {
    solar?.dispose();
    renderer.dispose();
  });
}

// Riferimenti utili in console per personalizzare la scena
window.__SOLAR__ = { scene, camera, controls, solar, bloom, PLANETS, SUN };
