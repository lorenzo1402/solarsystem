/* =========================================================
   SISTEMA SOLARE 3D · Dati dei pianeti e costruzione della scena
   ---------------------------------------------------------
   I valori fisici sono reali (NASA Planetary Fact Sheet).
   Le dimensioni e le distanze della "scala comoda" sono invece
   artistiche, così da rendere tutto visibile e navigabile.
   ========================================================= */

import * as THREE from 'three';
import { CSS2DObject } from 'three/addons/renderers/CSS2DRenderer.js';
import gsap from 'gsap';

/** 1 unità astronomica in km */
export const AU_KM = 149_597_870.7;
/** Nella scala reale 1 UA = 1200 unità scena */
export const AU_UNITS = 1200;
/** Fattore km → unità nella scala reale */
export const KM_TO_UNIT = AU_UNITS / AU_KM;

/** Riferimenti terrestri per le barre di confronto */
export const EARTH_RADIUS_KM = 6371;
export const EARTH_GRAVITY = 9.81;

/** Costante di velocità orbitale: rapporti reali compressi per essere godibili */
const ORBIT_OMEGA = 0.17;

/* =========================================================
   DATI
   ========================================================= */

export const SUN = {
  id: 'sun',
  name: 'Sole',
  typeLabel: 'Stella · Nana gialla G2V',
  kind: 'star',
  accent: '#ffb347',
  accentHex: 0xffb347,
  texture: '/textures/2k_sun.jpg',
  radiusKm: 696340,
  radiusComfort: 4.0,
  orbitComfort: 0,
  orbitAU: 0,
  tilt: 7.25,
  inclination: 0,
  node: 0,
  startAngle: 0,
  spin: 0.02,
  roughness: 1,
  diameterKm: 1392700,
  massKg: 1.989e30,
  distanceKm: 0,
  periodDays: 0,
  dayLabel: '25,4 giorni',
  yearLabel: '230 mln di anni (galassia)',
  tempC: 5505,
  gravity: 274,
  moons: 8,
  atmosphere: [
    ['Idrogeno', 73.5],
    ['Elio', 24.9],
    ['Ossigeno', 0.8],
    ['Carbonio', 0.3],
  ],
  tagline: 'Il motore del Sistema Solare',
  description:
    "Una sfera di plasma da 1,4 milioni di chilometri: nel suo nucleo la fusione dell'idrogeno produce ogni secondo l'energia che tiene in orbita tutti i pianeti. La sua luce impiega 8 minuti e 20 secondi per raggiungerci.",
  fact: 'Il Sole contiene il 99,86% della massa di tutto il Sistema Solare: tutti gli altri corpi insieme sono poco più di un dettaglio.',
};

export const PLANETS = [
  {
    id: 'mercury',
    name: 'Mercurio',
    typeLabel: 'Pianeta roccioso',
    kind: 'rocky',
    accent: '#c9b9a6',
    accentHex: 0xc9b9a6,
    texture: '/textures/2k_mercury.jpg',
    radiusKm: 4879,
    radiusComfort: 0.6,
    orbitComfort: 7.4,
    orbitAU: 0.387,
    tilt: 0.03,
    inclination: 7.0,
    node: 12,
    startAngle: 0.7,
    spin: 0.1,
    roughness: 0.98,
    diameterKm: 4879,
    massKg: 3.301e23,
    distanceKm: 57.9e6,
    periodDays: 87.97,
    dayLabel: '58,6 giorni',
    yearLabel: '88 giorni',
    tempC: 167,
    gravity: 3.7,
    moons: 0,
    atmosphere: [
      ['Ossigeno', 42],
      ['Sodio', 29],
      ['Idrogeno', 22],
      ['Elio', 6],
      ['Potassio', 1],
    ],
    tagline: 'Il più piccolo e il più veloce',
    description:
      "Il pianeta più vicino al Sole è un mondo di roccia nuda, crivellato di crateri e segnato da enormi scarpate. Senza una vera atmosfera, la temperatura oscilla tra -180 °C all'ombra e +430 °C al sole.",
    fact: 'Su Mercurio un giorno solare completo dura 176 giorni terrestri: più di due anni mercuriani.',
    moonsList: [],
  },
  {
    id: 'venus',
    name: 'Venere',
    typeLabel: 'Pianeta roccioso',
    kind: 'rocky',
    accent: '#f0d3a0',
    accentHex: 0xf0d3a0,
    texture: '/textures/2k_venus_surface.jpg',
    radiusKm: 12104,
    radiusComfort: 0.95,
    orbitComfort: 10.2,
    orbitAU: 0.723,
    tilt: 177.4,
    inclination: 3.4,
    node: 74,
    startAngle: 2.1,
    spin: -0.05,
    roughness: 0.9,
    diameterKm: 12104,
    massKg: 4.867e24,
    distanceKm: 108.2e6,
    periodDays: 224.7,
    dayLabel: '243 giorni (retrogrado)',
    yearLabel: '224,7 giorni',
    tempC: 464,
    gravity: 8.87,
    moons: 0,
    atmosphere: [
      ['Anidride carbonica', 96.5],
      ['Azoto', 3.5],
    ],
    tagline: 'Il pianeta serra',
    description:
      "Il gemello infernale della Terra: sotto una spessa coltre di anidride carbonica la pressione è 92 volte quella terrestre e la temperatura resta costante a 464 °C. Le nuvole sono goccioline di acido solforico.",
    fact: 'Venere ruota al contrario: da lì il Sole sorge a ovest e tramonta a est, e un giorno dura più di un anno.',
    atmosphereGlow: { color: 0xffd6a0, intensity: 0.5, power: 2.2 },
    moonsList: [],
  },
  {
    id: 'earth',
    name: 'Terra',
    typeLabel: 'Pianeta roccioso',
    kind: 'rocky',
    accent: '#5aa7ff',
    accentHex: 0x5aa7ff,
    texture: '/textures/2k_earth_daymap.jpg',
    radiusKm: 6371,
    radiusComfort: 1.0,
    orbitComfort: 13.2,
    orbitAU: 1,
    tilt: 23.44,
    inclination: 0,
    node: 0,
    startAngle: 4.4,
    spin: 0.5,
    roughness: 0.82,
    nightTexture: '/textures/2k_earth_nightmap.jpg',
    cloudTexture: '/textures/2k_earth_clouds.jpg',
    diameterKm: 12742,
    massKg: 5.972e24,
    distanceKm: 149.6e6,
    periodDays: 365.25,
    dayLabel: '23h 56m',
    yearLabel: '365,25 giorni',
    tempC: 15,
    gravity: 9.81,
    moons: 1,
    atmosphere: [
      ['Azoto', 78.08],
      ['Ossigeno', 20.95],
      ['Argon', 0.93],
      ['Anidride carbonica', 0.04],
    ],
    tagline: 'Un mondo d’acqua e vita',
    description:
      "L'unico mondo conosciuto che ospita la vita. Oceani liquidi, una tettonica attiva, un campo magnetico protettivo e un'atmosfera ricca di ossigeno lo rendono un caso raro e prezioso.",
    fact: 'La Terra non è una sfera perfetta: il diametro equatoriale è 43 km più grande di quello polare.',
    atmosphereGlow: { color: 0x4b8dff, intensity: 1.05, power: 2.6 },
    moonsList: [
      {
        name: 'Luna',
        radiusRatio: 0.2727,
        orbitComfort: 3.1,
        orbitReal: 60.27,
        period: 27.32,
        sizeBoost: 1.1,
        color: 0xd7dbe6,
        texture: '/textures/2k_moon.jpg',
        inclination: 5.1,
      },
    ],
  },
  {
    id: 'mars',
    name: 'Marte',
    typeLabel: 'Pianeta roccioso',
    kind: 'rocky',
    accent: '#ff8a5c',
    accentHex: 0xff8a5c,
    texture: '/textures/2k_mars.jpg',
    radiusKm: 6779,
    radiusComfort: 0.78,
    orbitComfort: 16.2,
    orbitAU: 1.524,
    tilt: 25.19,
    inclination: 1.85,
    node: 49,
    startAngle: 5.3,
    spin: 0.48,
    roughness: 0.95,
    diameterKm: 6779,
    massKg: 6.417e23,
    distanceKm: 227.9e6,
    periodDays: 687,
    dayLabel: '24h 37m',
    yearLabel: '687 giorni',
    tempC: -65,
    gravity: 3.71,
    moons: 2,
    atmosphere: [
      ['Anidride carbonica', 95.3],
      ['Azoto', 2.7],
      ['Argon', 1.6],
      ['Ossigeno', 0.13],
    ],
    tagline: 'Il pianeta rosso',
    description:
      "Deserti di ossido di ferro, il canyon Valles Marineris lungo 4.000 km e l'Olympus Mons, il vulcano più alto del Sistema Solare. Sotto la superficie, tracce di antichi fiumi e ghiaccio d'acqua.",
    fact: "L'Olympus Mons è alto circa 22 km: quasi tre volte l'Everest e largo quanto l'Italia.",
    atmosphereGlow: { color: 0xff7a5c, intensity: 0.22, power: 2.6 },
    moonsList: [],
  },
  {
    id: 'jupiter',
    name: 'Giove',
    typeLabel: 'Gigante gassoso',
    kind: 'gas',
    accent: '#e8b37a',
    accentHex: 0xe8b37a,
    texture: '/textures/2k_jupiter.jpg',
    radiusKm: 69911,
    radiusComfort: 2.7,
    orbitComfort: 23.5,
    orbitAU: 5.204,
    tilt: 3.13,
    inclination: 1.3,
    node: 100,
    startAngle: 1.3,
    spin: 0.9,
    roughness: 0.86,
    diameterKm: 139820,
    massKg: 1.898e27,
    distanceKm: 778.5e6,
    periodDays: 4331,
    dayLabel: '9h 56m',
    yearLabel: '11,86 anni',
    tempC: -110,
    gravity: 24.79,
    moons: 95,
    atmosphere: [
      ['Idrogeno', 89.8],
      ['Elio', 10.2],
      ['Metano', 0.3],
    ],
    tagline: 'Il signore dei giganti',
    description:
      "Più massiccio di tutti gli altri pianeti insieme. Le bande colorate sono correnti a getto di idrogeno ed elio, e la Grande Macchia Rossa è una tempesta più grande della Terra che infuria da secoli.",
    fact: 'Giove impiega meno di 10 ore a compiere un giro su sé stesso: è il pianeta più veloce a ruotare.',
    moonsList: [
      { name: 'Io', radiusRatio: 0.026, orbitComfort: 2.1, orbitReal: 5.9, period: 1.77, sizeBoost: 2.6, color: 0xf3d47a, texture: '/textures/2k_moon.jpg' },
      { name: 'Europa', radiusRatio: 0.022, orbitComfort: 2.7, orbitReal: 9.4, period: 3.55, sizeBoost: 2.6, color: 0xe0d8c8, texture: '/textures/2k_moon.jpg' },
      { name: 'Ganimede', radiusRatio: 0.038, orbitComfort: 3.4, orbitReal: 15.0, period: 7.15, sizeBoost: 2.4, color: 0xb0a28d, texture: '/textures/2k_moon.jpg' },
      { name: 'Callisto', radiusRatio: 0.034, orbitComfort: 4.3, orbitReal: 26.3, period: 16.69, sizeBoost: 2.4, color: 0x8a7c6d, texture: '/textures/2k_moon.jpg' },
    ],
  },
  {
    id: 'saturn',
    name: 'Saturno',
    typeLabel: 'Gigante gassoso',
    kind: 'gas',
    accent: '#e6d2a2',
    accentHex: 0xe6d2a2,
    texture: '/textures/2k_saturn.jpg',
    radiusKm: 58232,
    radiusComfort: 2.35,
    orbitComfort: 30.5,
    orbitAU: 9.583,
    tilt: 26.73,
    inclination: 2.49,
    node: 138,
    startAngle: 3.6,
    spin: 0.85,
    roughness: 0.88,
    rings: { inner: 1.24, outer: 2.32, texture: '/textures/2k_saturn_ring_alpha.png' },
    diameterKm: 116460,
    massKg: 5.683e26,
    distanceKm: 1434e6,
    periodDays: 10747,
    dayLabel: '10h 42m',
    yearLabel: '29,45 anni',
    tempC: -140,
    gravity: 10.44,
    moons: 146,
    atmosphere: [
      ['Idrogeno', 96.3],
      ['Elio', 3.25],
      ['Metano', 0.45],
    ],
    tagline: 'Il signore degli anelli',
    description:
      "Un gigante gassoso dalle sfumature dorate, circondato dal sistema di anelli più spettacolare del Sistema Solare: miliardi di frammenti di ghiaccio d'acqua e roccia spessi solo poche decine di metri.",
    fact: 'La densità di Saturno è 0,687 g/cm³: in un oceano abbastanza grande galleggerebbe.',
    moonsList: [],
  },
  {
    id: 'uranus',
    name: 'Urano',
    typeLabel: 'Gigante di ghiaccio',
    kind: 'ice',
    accent: '#8be8ff',
    accentHex: 0x8be8ff,
    texture: '/textures/2k_uranus.jpg',
    radiusKm: 25362,
    radiusComfort: 1.55,
    orbitComfort: 37.5,
    orbitAU: 19.19,
    tilt: 97.77,
    inclination: 0.77,
    node: 172,
    startAngle: 5.9,
    spin: -0.42,
    roughness: 0.8,
    thinRings: true,
    diameterKm: 50724,
    massKg: 8.681e25,
    distanceKm: 2871e6,
    periodDays: 30589,
    dayLabel: '17h 14m (retrogrado)',
    yearLabel: '83,7 anni',
    tempC: -195,
    gravity: 8.69,
    moons: 28,
    atmosphere: [
      ['Idrogeno', 82.5],
      ['Elio', 15.2],
      ['Metano', 2.3],
    ],
    tagline: 'Il gigante coricato',
    description:
      "Un mondo di ghiaccio e gas che ruota praticamente su un fianco, con un'inclinazione assiale di 98°. Il metano nell'atmosfera assorbe la luce rossa e regala al pianeta la sua inconfondibile tinta ciano.",
    fact: 'Ogni stagione su Urano dura circa 21 anni terrestri: per metà della sua orbita un polo resta al buio.',
    atmosphereGlow: { color: 0x8be8ff, intensity: 0.55, power: 2.4 },
    moonsList: [],
  },
  {
    id: 'neptune',
    name: 'Nettuno',
    typeLabel: 'Gigante di ghiaccio',
    kind: 'ice',
    accent: '#5b8cff',
    accentHex: 0x5b8cff,
    texture: '/textures/2k_neptune.jpg',
    radiusKm: 24622,
    radiusComfort: 1.45,
    orbitComfort: 44.5,
    orbitAU: 30.07,
    tilt: 28.32,
    inclination: 1.77,
    node: 210,
    startAngle: 0.2,
    spin: 0.55,
    roughness: 0.8,
    diameterKm: 49244,
    massKg: 1.024e26,
    distanceKm: 4495e6,
    periodDays: 59800,
    dayLabel: '16h 6m',
    yearLabel: '164,8 anni',
    tempC: -200,
    gravity: 11.15,
    moons: 16,
    atmosphere: [
      ['Idrogeno', 80],
      ['Elio', 19],
      ['Metano', 1.5],
    ],
    tagline: 'L’ultimo avamposto',
    description:
      "Il pianeta più lontano dal Sole, scoperto nel 1846 grazie ai calcoli matematici prima ancora che con un telescopio. Un mondo blu profondo percorso dai venti più violenti del Sistema Solare.",
    fact: 'Su Nettuno i venti raggiungono i 2.100 km/h: più veloci di qualsiasi uragano terrestre.',
    atmosphereGlow: { color: 0x4f7bff, intensity: 0.6, power: 2.4 },
    moonsList: [],
  },
];

/* =========================================================
   RISORSE CONDIVISE
   ========================================================= */

/** Geometria sferica condivisa: tutti i pianeti la scalano. */
const SPHERE_GEO = new THREE.SphereGeometry(1, 64, 48);
/** Geometria a bassa risoluzione per le lune. */
const MOON_GEO = new THREE.SphereGeometry(1, 32, 24);

/** Cerchio unitario usato per orbite e anelli delle lune. */
const UNIT_CIRCLE = (() => {
  const points = [];
  const segments = 256;
  for (let i = 0; i < segments; i += 1) {
    const a = (i / segments) * Math.PI * 2;
    points.push(new THREE.Vector3(Math.cos(a), 0, Math.sin(a)));
  }
  return new THREE.BufferGeometry().setFromPoints(points);
})();

/** Texture radiale generata su canvas: alone del Sole e bagliori. */
function makeRadialTexture(stops) {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const gradient = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  stops.forEach(([offset, color]) => gradient.addColorStop(offset, color));
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, size, size);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;
  return texture;
}

/** Anello con UV radiali: la striscia della texture viene mappata dal bordo interno a quello esterno. */
function createRingGeometry(inner, outer, segments = 180) {
  const geometry = new THREE.RingGeometry(inner, outer, segments, 4);
  const position = geometry.attributes.position;
  const uv = geometry.attributes.uv;
  const vertex = new THREE.Vector3();
  for (let i = 0; i < position.count; i += 1) {
    vertex.fromBufferAttribute(position, i);
    const radius = vertex.length();
    uv.setXY(i, (radius - inner) / (outer - inner), 0.5);
  }
  uv.needsUpdate = true;
  return geometry;
}

/**
 * Ombra degli anelli sul pianeta.
 * Nel vertex shader salviamo la posizione locale del frammento; nel fragment
 * proiettiamo il punto lungo la direzione del Sole fino al piano degli anelli
 * (y = 0 nello spazio locale del pianeta) e scuriamo i punti coperti.
 */
function patchRingShadow(material, inner, outer) {
  material.onBeforeCompile = (shader) => {
    shader.uniforms.uSunDirLocal = { value: new THREE.Vector3(1, 0, 0) };
    shader.uniforms.uRingInner = { value: inner };
    shader.uniforms.uRingOuter = { value: outer };

    shader.vertexShader = `varying vec3 vRingObjPos;\n${shader.vertexShader.replace(
      '#include <begin_vertex>',
      '#include <begin_vertex>\n  vRingObjPos = position;',
    )}`;

    const shadowCode = /* glsl */ `
      #include <color_fragment>
      {
        vec3 sunDir = normalize(uSunDirLocal);
        if (abs(sunDir.y) > 0.0005) {
          float t = -vRingObjPos.y / sunDir.y;
          if (t > 0.0) {
            vec3 hit = vRingObjPos + sunDir * t;
            float r = length(hit.xz);
            float band = smoothstep(uRingInner - 0.05, uRingInner + 0.02, r)
                       * (1.0 - smoothstep(uRingOuter - 0.02, uRingOuter + 0.05, r));
            diffuseColor.rgb *= 1.0 - 0.55 * band;
          }
        }
      }
    `;

    shader.fragmentShader = `
      varying vec3 vRingObjPos;
      uniform vec3 uSunDirLocal;
      uniform float uRingInner;
      uniform float uRingOuter;
      ${shader.fragmentShader.replace('#include <color_fragment>', shadowCode)}
    `;

    material.userData.shader = shader;
  };
  material.customProgramCacheKey = () => `ring-shadow-${inner}-${outer}`;
}

/** Atmosfera: guscio sottile con alone fresnel additivo. */
function createAtmosphere(color, intensity, power) {
  const material = new THREE.ShaderMaterial({
    uniforms: {
      uColor: { value: new THREE.Color(color) },
      uIntensity: { value: intensity },
      uPower: { value: power },
    },
    vertexShader: /* glsl */ `
      varying vec3 vNormalV;
      varying vec3 vViewDir;
      void main() {
        vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
        vNormalV = normalize(normalMatrix * normal);
        vViewDir = normalize(-mvPosition.xyz);
        gl_Position = projectionMatrix * mvPosition;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 uColor;
      uniform float uIntensity;
      uniform float uPower;
      varying vec3 vNormalV;
      varying vec3 vViewDir;
      void main() {
        float rim = pow(1.0 - clamp(dot(normalize(vNormalV), normalize(vViewDir)), 0.0, 1.0), uPower);
        gl_FragColor = vec4(uColor, rim * uIntensity);
      }
    `,
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.FrontSide,
  });

  const mesh = new THREE.Mesh(SPHERE_GEO, material);
  mesh.scale.setScalar(1.035);
  return mesh;
}

/* =========================================================
   COSTRUZIONE DELLA SCENA
   ========================================================= */

/**
 * Crea Sole, pianeti, orbite, anelli, lune ed etichette.
 * @param {THREE.Scene} scene
 * @param {THREE.LoadingManager} manager
 * @param {number} maxAnisotropy
 */
export function createSolarSystem(scene, manager, maxAnisotropy = 4) {
  /* ---------- Texture ---------- */
  const textureLoader = new THREE.TextureLoader(manager);
  const cache = new Map();

  function loadTexture(url, { srgb = true, wrap = false } = {}) {
    const key = `${url}|${srgb}|${wrap}`;
    if (cache.has(key)) return cache.get(key);
    const texture = textureLoader.load(url);
    texture.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
    texture.anisotropy = maxAnisotropy;
    if (wrap) texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
    cache.set(key, texture);
    return texture;
  }

  const milkyWayTexture = loadTexture('/textures/2k_stars_milky_way.jpg');
  const sunTexture = loadTexture('/textures/2k_sun.jpg', { wrap: true });

  const glowTexture = makeRadialTexture([
    [0, 'rgba(255, 255, 255, 1)'],
    [0.16, 'rgba(255, 240, 205, 0.9)'],
    [0.38, 'rgba(255, 190, 100, 0.35)'],
    [0.7, 'rgba(255, 140, 60, 0.08)'],
    [1, 'rgba(255, 120, 40, 0)'],
  ]);

  const planetGlowTexture = makeRadialTexture([
    [0, 'rgba(255, 255, 255, 0.85)'],
    [0.3, 'rgba(255, 255, 255, 0.28)'],
    [0.65, 'rgba(255, 255, 255, 0.06)'],
    [1, 'rgba(255, 255, 255, 0)'],
  ]);

  /* ---------- Sole ---------- */
  const sunGroup = new THREE.Group();
  sunGroup.name = 'Sole';
  scene.add(sunGroup);

  const sunMaterial = new THREE.MeshBasicMaterial({
    map: sunTexture,
    color: new THREE.Color(2.0, 1.65, 1.18),
    toneMapped: false,
  });
  const sunMesh = new THREE.Mesh(SPHERE_GEO, sunMaterial);
  sunGroup.add(sunMesh);

  // Corona: due sprite additivi che si sommano al bloom
  const coronaInner = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: glowTexture,
      color: 0xffc27a,
      transparent: true,
      opacity: 0.55,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      toneMapped: false,
    }),
  );
  coronaInner.scale.setScalar(2.3);
  sunGroup.add(coronaInner);

  const coronaOuter = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: glowTexture,
      color: 0xff9a4a,
      transparent: true,
      opacity: 0.28,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      toneMapped: false,
    }),
  );
  coronaOuter.scale.setScalar(4.4);
  sunGroup.add(coronaOuter);

  // Luce principale: decay 0 così anche Nettuno è illuminato
  const sunLight = new THREE.PointLight(0xfff1dc, 2.7, 0, 0);
  sunGroup.add(sunLight);

  scene.add(new THREE.AmbientLight(0x2b3357, 0.28));

  // Bersaglio invisibile per rendere il Sole facile da cliccare
  const hitMaterial = new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false });
  const sunHit = new THREE.Mesh(SPHERE_GEO, hitMaterial);
  sunHit.scale.setScalar(1.08);
  sunHit.userData.entryId = 'sun';
  sunGroup.add(sunHit);

  const sunLabelElement = document.createElement('div');
  sunLabelElement.className = 'planet-label';
  sunLabelElement.style.setProperty('--accent', SUN.accent);
  sunLabelElement.textContent = SUN.name;
  const sunLabel = new CSS2DObject(sunLabelElement);
  sunLabel.position.set(0, 1.32, 0);
  sunGroup.add(sunLabel);

  const sunState = { radius: SUN.radiusComfort, orbit: 0, moonT: 0 };
  sunGroup.scale.setScalar(sunState.radius);

  /** @type {Array<any>} */
  const entries = [];

  const sunEntry = {
    id: SUN.id,
    cfg: SUN,
    group: sunGroup,
    mesh: sunMesh,
    state: sunState,
    label: sunLabel,
    labelElement: sunLabelElement,
    hover: 0,
    hoverTarget: false,
    selected: false,
    isSun: true,
  };
  entries.push(sunEntry);

  /* ---------- Pianeti ---------- */
  const planets = PLANETS.map((cfg) => {
    const orbitGroup = new THREE.Group();
    orbitGroup.rotation.x = THREE.MathUtils.degToRad(cfg.inclination);
    orbitGroup.rotation.y = THREE.MathUtils.degToRad(cfg.node);
    scene.add(orbitGroup);

    // Pivot che ruota: il pianeta gli è agganciato a distanza fissa
    const anglePivot = new THREE.Group();
    anglePivot.rotation.y = -cfg.startAngle;
    orbitGroup.add(anglePivot);

    const holder = new THREE.Group();
    holder.position.x = cfg.orbitComfort;
    anglePivot.add(holder);

    const tiltGroup = new THREE.Group();
    tiltGroup.rotation.z = THREE.MathUtils.degToRad(cfg.tilt);
    holder.add(tiltGroup);

    const state = { radius: cfg.radiusComfort, orbit: cfg.orbitComfort, moonT: 0 };
    holder.scale.setScalar(state.radius);

    // --- Materiale e superficie ---
    const material = new THREE.MeshStandardMaterial({
      map: loadTexture(cfg.texture),
      roughness: cfg.roughness ?? 0.9,
      metalness: 0,
    });

    if (cfg.nightTexture) {
      material.emissiveMap = loadTexture(cfg.nightTexture);
      material.emissive = new THREE.Color(0xffd7a0);
      material.emissiveIntensity = 0.95;

      // Le luci delle città brillano solo sul lato notturno
      material.onBeforeCompile = (shader) => {
        shader.uniforms.uSunWorld = { value: new THREE.Vector3(1, 0, 0) };
        shader.vertexShader = `varying vec3 vWorldNormal;\n${shader.vertexShader.replace(
          '#include <beginnormal_vertex>',
          '#include <beginnormal_vertex>\n  vWorldNormal = normalize(mat3(modelMatrix) * objectNormal);',
        )}`;
        shader.fragmentShader = `varying vec3 vWorldNormal;\nuniform vec3 uSunWorld;\n${shader.fragmentShader.replace(
          '#include <emissivemap_fragment>',
          `#include <emissivemap_fragment>
           totalEmissiveRadiance *= smoothstep(0.14, -0.2, dot(normalize(vWorldNormal), normalize(uSunWorld)));`,
        )}`;
        material.userData.shader = shader;
      };
      material.customProgramCacheKey = () => 'earth-night-lights';
    }

    if (cfg.rings) patchRingShadow(material, cfg.rings.inner, cfg.rings.outer);

    const mesh = new THREE.Mesh(SPHERE_GEO, material);
    tiltGroup.add(mesh);

    // --- Nuvole della Terra ---
    let clouds = null;
    if (cfg.cloudTexture) {
      const cloudMaterial = new THREE.MeshStandardMaterial({
        color: 0xffffff,
        alphaMap: loadTexture(cfg.cloudTexture, { srgb: false }),
        transparent: true,
        opacity: 0.9,
        roughness: 1,
        depthWrite: false,
      });
      clouds = new THREE.Mesh(SPHERE_GEO, cloudMaterial);
      clouds.scale.setScalar(1.014);
      tiltGroup.add(clouds);
    }

    // --- Atmosfera ---
    if (cfg.atmosphereGlow) {
      const atmosphere = createAtmosphere(
        cfg.atmosphereGlow.color,
        cfg.atmosphereGlow.intensity * 0.82,
        cfg.atmosphereGlow.power + 0.3,
      );
      tiltGroup.add(atmosphere);
    }

    // --- Anelli ---
    if (cfg.rings) {
      const ringMaterial = new THREE.MeshBasicMaterial({
        map: loadTexture(cfg.rings.texture),
        transparent: true,
        side: THREE.DoubleSide,
        depthWrite: false,
        opacity: 0.96,
        alphaTest: 0.01,
      });
      const rings = new THREE.Mesh(createRingGeometry(cfg.rings.inner, cfg.rings.outer), ringMaterial);
      rings.rotation.x = -Math.PI / 2;
      tiltGroup.add(rings);
    }

    // Anelli sottili di Urano
    if (cfg.thinRings) {
      [
        [1.55, 1.59, 0.3],
        [1.72, 1.76, 0.22],
        [1.9, 1.94, 0.18],
      ].forEach(([inner, outer, opacity]) => {
        const ring = new THREE.Mesh(
          createRingGeometry(inner, outer, 96),
          new THREE.MeshBasicMaterial({
            color: 0x9ad9e6,
            transparent: true,
            opacity,
            side: THREE.DoubleSide,
            depthWrite: false,
          }),
        );
        ring.rotation.x = -Math.PI / 2;
        tiltGroup.add(ring);
      });
    }

    // --- Orbita luminosa ---
    const orbitMaterial = new THREE.LineBasicMaterial({
      color: cfg.accentHex,
      transparent: true,
      opacity: 0.26,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const orbitLine = new THREE.LineLoop(UNIT_CIRCLE, orbitMaterial);
    orbitLine.scale.setScalar(cfg.orbitComfort);
    orbitGroup.add(orbitLine);

    // --- Lune ---
    const moonRoot = new THREE.Group();
    holder.add(moonRoot);

    const moons = (cfg.moonsList || []).map((moon, index) => {
      const pivot = new THREE.Group();
      pivot.rotation.y = (index / Math.max(1, cfg.moonsList.length)) * Math.PI * 2;
      if (moon.inclination) {
        pivot.rotation.x = THREE.MathUtils.degToRad(moon.inclination);
      }
      moonRoot.add(pivot);

      const moonMaterial = new THREE.MeshStandardMaterial({
        map: loadTexture(moon.texture || '/textures/2k_moon.jpg'),
        color: moon.color ?? 0xffffff,
        roughness: 1,
        metalness: 0,
      });
      const moonMesh = new THREE.Mesh(MOON_GEO, moonMaterial);
      moonMesh.scale.setScalar(moon.radiusRatio * (moon.sizeBoost ?? 1));
      moonMesh.position.x = moon.orbitComfort;
      pivot.add(moonMesh);

      const moonOrbit = new THREE.LineLoop(
        UNIT_CIRCLE,
        new THREE.LineBasicMaterial({
          color: cfg.accentHex,
          transparent: true,
          opacity: 0.16,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        }),
      );
      moonOrbit.scale.setScalar(moon.orbitComfort);
      moonRoot.add(moonOrbit);

      return {
        ...moon,
        pivot,
        mesh: moonMesh,
        orbitLine: moonOrbit,
        startAngle: pivot.rotation.y,
        speed: 0.15 / Math.sqrt(moon.period),
      };
    });

    // --- Bersaglio per il raycaster ---
    const hitMesh = new THREE.Mesh(SPHERE_GEO, hitMaterial);
    hitMesh.scale.setScalar(1.65);
    hitMesh.userData.entryId = cfg.id;
    holder.add(hitMesh);

    // --- Bagliore all'hover ---
    const glow = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: planetGlowTexture,
        color: cfg.accentHex,
        transparent: true,
        opacity: 0,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        toneMapped: false,
      }),
    );
    glow.scale.setScalar(5.4);
    holder.add(glow);

    // --- Etichetta CSS2D ---
    const labelElement = document.createElement('div');
    labelElement.className = 'planet-label';
    labelElement.style.setProperty('--accent', cfg.accent);
    labelElement.textContent = cfg.name;
    const label = new CSS2DObject(labelElement);
    label.position.set(0, 1.42, 0);
    holder.add(label);

    const entry = {
      id: cfg.id,
      cfg,
      group: holder,
      anglePivot,
      orbitGroup,
      holder,
      mesh,
      material,
      clouds,
      moons,
      state,
      orbitLine,
      glow,
      label,
      labelElement,
      hitMesh,
      startAngle: cfg.startAngle,
      hover: 0,
      hoverTarget: false,
      selected: false,
      isSun: false,
    };

    hitMesh.userData.entry = entry;
    entries.push(entry);
    return entry;
  });

  const pickables = [sunHit, ...planets.map((planet) => planet.hitMesh)];
  sunHit.userData.entry = sunEntry;

  /* ---------- API ---------- */
  let scaleMode = 'comfort';

  function setScaleMode(mode) {
    scaleMode = mode;
    const duration = 1.8;
    const ease = 'power2.inOut';

    const sunRadius = mode === 'real' ? SUN.radiusKm * KM_TO_UNIT : SUN.radiusComfort;
    gsap.to(sunState, { radius: sunRadius, duration, ease });

    planets.forEach((p) => {
      const cfg = p.cfg;
      const radius = mode === 'real' ? cfg.radiusKm * KM_TO_UNIT : cfg.radiusComfort;
      const orbit = mode === 'real' ? cfg.orbitAU * AU_UNITS : cfg.orbitComfort;
      gsap.to(p.state, {
        radius,
        orbit,
        moonT: mode === 'real' ? 1 : 0,
        duration,
        ease,
      });
    });
  }

  function setOrbitsVisible(visible) {
    planets.forEach((p) => {
      p.orbitLine.visible = visible;
      p.moons.forEach((m) => {
        m.orbitLine.visible = visible;
      });
    });
  }

  function setLabelsVisible(visible) {
    entries.forEach((entry) => entry.labelElement.classList.toggle('is-hidden', !visible));
  }

  function setHover(entry) {
    entries.forEach((e) => {
      e.hoverTarget = e === entry;
    });
  }

  function setSelected(entry) {
    entries.forEach((e) => {
      e.selected = e === entry;
      e.labelElement.classList.toggle('is-selected', e === entry);
    });
  }

  const tmpWorld = new THREE.Vector3();
  const tmpQuat = new THREE.Quaternion();
  const tmpDir = new THREE.Vector3();
  const tmpColor = new THREE.Color();

  function update(dt, simDays, timeScale, elapsed) {
    const spinFactor = Math.min(Math.max(timeScale, 0) / 8, 9);

    /* --- Sole --- */
    const sunPulse = 1 + Math.sin(elapsed * 1.25) * 0.008;
    sunGroup.scale.setScalar(sunState.radius * sunPulse);
    sunMesh.rotation.y += dt * spinFactor * 0.02;
    sunTexture.offset.x = (sunTexture.offset.x + dt * spinFactor * 0.0022) % 1;
    coronaInner.material.opacity = 0.46 + Math.sin(elapsed * 0.9) * 0.05;
    coronaOuter.material.opacity = 0.16 + Math.sin(elapsed * 0.6 + 1.5) * 0.03;
    sunEntry.hover = THREE.MathUtils.damp(sunEntry.hover, sunEntry.hoverTarget ? 1 : 0, 8, dt);
    sunLabelElement.classList.toggle('is-active', sunEntry.hover > 0.4 || sunEntry.selected);

    /* --- Pianeti --- */
    planets.forEach((p) => {
      const cfg = p.cfg;

      // Rivoluzione: periodo reale compresso (esponente 0.45) per restare leggibile
      const omega = ORBIT_OMEGA * Math.pow(cfg.periodDays, -0.45);
      p.anglePivot.rotation.y = -(p.startAngle + simDays * omega);

      // Distanze e dimensioni (animate quando si cambia scala)
      p.holder.position.x = p.state.orbit;
      p.holder.scale.setScalar(p.state.radius);
      p.orbitLine.scale.setScalar(p.state.orbit);

      // Rotazione assiale: il fattore tempo la accelera o la ferma
      p.mesh.rotation.y += dt * cfg.spin * spinFactor;

      // Nuvole terrestri indipendenti
      if (p.clouds) {
        p.clouds.rotation.y += dt * (0.055 + spinFactor * 0.012);
      }

      // Lune
      p.moons.forEach((m) => {
        const orbit = THREE.MathUtils.lerp(m.orbitComfort, m.orbitReal, p.state.moonT);
        m.pivot.rotation.y = m.startAngle + simDays * m.speed;
        m.mesh.position.x = orbit;
        m.orbitLine.scale.setScalar(orbit);
        m.mesh.rotation.y = -m.pivot.rotation.y;
      });

      // Hover / selezione
      p.hover = THREE.MathUtils.damp(p.hover, p.hoverTarget ? 1 : 0, 8, dt);
      const glowTarget = p.hover * 0.42 + (p.selected ? 0.16 : 0);
      p.glow.material.opacity = glowTarget;
      p.orbitLine.material.opacity = p.selected ? 0.7 : 0.16 + p.hover * 0.35;
      p.labelElement.classList.toggle('is-active', p.hover > 0.35 || p.selected);

      // Illuminazione leggera all'hover (non per la Terra, che ha già le luci notturne)
      if (!cfg.nightTexture) {
        p.material.emissive.copy(tmpColor.set(cfg.accentHex));
        p.material.emissive.multiplyScalar(p.hover * 0.22 + (p.selected ? 0.05 : 0));
      }

      // Uniform degli shader: ombra degli anelli e luci notturne
      const customShader = p.material.userData.shader;
      if (customShader) {
        p.mesh.getWorldPosition(tmpWorld);
        if (customShader.uniforms.uSunDirLocal) {
          p.mesh.getWorldQuaternion(tmpQuat).invert();
          tmpDir.copy(tmpWorld).negate().normalize().applyQuaternion(tmpQuat);
          customShader.uniforms.uSunDirLocal.value.copy(tmpDir);
        }
        if (customShader.uniforms.uSunWorld) {
          customShader.uniforms.uSunWorld.value.copy(tmpWorld).negate().normalize();
        }
      }
    });
  }

  function dispose() {
    scene.traverse((object) => {
      if (object.geometry) object.geometry.dispose();
      if (object.material) {
        const materials = Array.isArray(object.material) ? object.material : [object.material];
        materials.forEach((material) => {
          Object.values(material).forEach((value) => {
            if (value && value.isTexture) value.dispose();
          });
          material.dispose();
        });
      }
    });
    cache.clear();
  }

  return {
    sun: sunEntry,
    planets,
    entries,
    pickables,
    get scaleMode() {
      return scaleMode;
    },
    textures: { milkyWay: milkyWayTexture },
    setScaleMode,
    setOrbitsVisible,
    setLabelsVisible,
    setHover,
    setSelected,
    update,
    dispose,
  };
}
