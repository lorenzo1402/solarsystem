/* =========================================================
   SISTEMA SOLARE 3D · Effetti
   ---------------------------------------------------------
   Stelle, Via Lattea, bloom, cintura di asteroidi e cometa.
   ========================================================= */

import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';

/* =========================================================
   SFONDO
   ========================================================= */

/** Texture puntiforme generata su canvas per stelle e coda della cometa. */
function makeDotTexture(size = 64) {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  g.addColorStop(0, 'rgba(255,255,255,1)');
  g.addColorStop(0.25, 'rgba(255,255,255,0.8)');
  g.addColorStop(0.55, 'rgba(255,255,255,0.18)');
  g.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

/** Applica la skybox della Via Lattea allo sfondo della scena. */
export function createBackground(scene, texture) {
  texture.mapping = THREE.EquirectangularReflectionMapping;
  texture.colorSpace = THREE.SRGBColorSpace;
  scene.background = texture;
  scene.backgroundIntensity = 0.5;
}

/**
 * Campo stellare: migliaia di punti distribuiti su un guscio sferico.
 * sizeAttenuation disattivato: le stelle restano leggibili anche nella scala reale.
 */
export function createStarfield(count = 16000) {
  const geometry = new THREE.BufferGeometry();
  const positions = new Float32Array(count * 3);
  const colors = new Float32Array(count * 3);
  const color = new THREE.Color();

  for (let i = 0; i < count; i += 1) {
    // Distribuzione uniforme su una sfera
    const u = Math.random() * 2 - 1;
    const theta = Math.random() * Math.PI * 2;
    const r = Math.sqrt(1 - u * u);
    const radius = 220000 + Math.random() * 60000;

    positions[i * 3] = Math.cos(theta) * r * radius;
    positions[i * 3 + 1] = u * radius;
    positions[i * 3 + 2] = Math.sin(theta) * r * radius;

    // Leggera variazione cromatica tra azzurro, bianco e ambra
    const tint = Math.random();
    if (tint < 0.12) color.setHSL(0.08, 0.65, 0.78);
    else if (tint < 0.42) color.setHSL(0.58, 0.35, 0.82);
    else color.setHSL(0.6, 0.08, 0.9);

    const brightness = 0.45 + Math.random() * 0.55;
    colors[i * 3] = color.r * brightness;
    colors[i * 3 + 1] = color.g * brightness;
    colors[i * 3 + 2] = color.b * brightness;
  }

  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));

  const material = new THREE.PointsMaterial({
    size: 2.3,
    sizeAttenuation: false,
    map: makeDotTexture(),
    vertexColors: true,
    transparent: true,
    opacity: 1,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    alphaTest: 0.01,
  });

  const points = new THREE.Points(geometry, material);
  points.frustumCulled = false;

  let t = 0;
  function update(dt) {
    t += dt;
    points.rotation.y = t * 0.0016;
    points.rotation.x = Math.sin(t * 0.03) * 0.02;
  }

  return { points, update };
}

/* =========================================================
   POST-PROCESSING
   ========================================================= */

export function createComposer(renderer, scene, camera) {
  const size = renderer.getDrawingBufferSize(new THREE.Vector2());
  const composer = new EffectComposer(renderer);
  composer.addPass(new RenderPass(scene, camera));

  const bloom = new UnrealBloomPass(size, 0.75, 0.55, 0.82);
  composer.addPass(bloom);
  composer.addPass(new OutputPass());

  return { composer, bloom };
}

/* =========================================================
   CINTURA DI ASTEROIDI
   ========================================================= */

/**
 * Almeno 1500 asteroidi in un unico InstancedMesh.
 * Le posizioni vengono ricostruite quando si passa alla scala reale.
 */
export function createAsteroidBelt({ count = 1800, mobile = false } = {}) {
  const geometry = new THREE.DodecahedronGeometry(1, 0);
  const material = new THREE.MeshStandardMaterial({
    color: 0x8f8374,
    roughness: 1,
    metalness: 0,
    flatShading: true,
  });

  const total = mobile ? Math.max(1500, Math.round(count * 0.84)) : count;
  const mesh = new THREE.InstancedMesh(geometry, material, total);
  mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  mesh.frustumCulled = false;

  const rocks = [];
  for (let i = 0; i < total; i += 1) {
    const au = 2.1 + Math.random() * 1.2;
    const size = 0.028 + Math.pow(Math.random(), 2.6) * 0.1;
    rocks.push({
      au,
      angle: Math.random() * Math.PI * 2,
      vertical: (Math.random() - 0.5) * 2,
      tiltX: Math.random() * Math.PI,
      tiltY: Math.random() * Math.PI,
      tiltZ: Math.random() * Math.PI,
      size,
    });
  }

  const dummy = new THREE.Object3D();
  const AU_TO_COMFORT = 13.45; // riporta 2,1–3,3 UA tra Marte e Giove
  const AU_TO_REAL = 1200;

  function build(mode) {
    const isReal = mode === 'real';
    const distanceScale = isReal ? AU_TO_REAL : AU_TO_COMFORT;
    const sizeScale = isReal ? 11 : 1;

    rocks.forEach((rock, index) => {
      const radius = rock.au * distanceScale;
      dummy.position.set(Math.cos(rock.angle) * radius, rock.vertical * (isReal ? 260 : 1.1), Math.sin(rock.angle) * radius);
      dummy.rotation.set(rock.tiltX, rock.tiltY, rock.tiltZ);
      dummy.scale.setScalar(rock.size * sizeScale);
      dummy.updateMatrix();
      mesh.setMatrixAt(index, dummy.matrix);
    });
    mesh.instanceMatrix.needsUpdate = true;
  }

  build('comfort');

  let spin = 0;
  function update(dt, timeScale) {
    spin += dt * Math.min(timeScale, 60) * 0.00035;
    mesh.rotation.y = spin;
  }

  return { mesh, update, setScaleMode: build, setVisible: (v) => (mesh.visible = v) };
}

/* =========================================================
   COMETA
   ========================================================= */

/**
 * Cometa su un'orbita ellittica inclinata, con coda di particelle
 * sempre rivolta dalla parte opposta al Sole.
 */
export function createComet() {
  const plane = new THREE.Group();
  plane.rotation.x = 0.32;
  plane.rotation.z = -0.22;
  const sceneGroup = new THREE.Group();
  sceneGroup.add(plane);

  const comet = new THREE.Group();
  plane.add(comet);

  const dotTexture = makeDotTexture(48);

  // Nucleo
  const core = new THREE.Mesh(
    new THREE.SphereGeometry(0.12, 12, 10),
    new THREE.MeshBasicMaterial({ color: 0xdff4ff, toneMapped: false }),
  );
  comet.add(core);

  const coma = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: dotTexture,
      color: 0x9fe8ff,
      transparent: true,
      opacity: 0.9,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      toneMapped: false,
    }),
  );
  coma.scale.setScalar(2.3);
  comet.add(coma);

  // Coda: particelle lungo +Z (lookAt fa puntare -Z verso il Sole)
  const tailCount = 420;
  const tailGeometry = new THREE.BufferGeometry();
  const positions = new Float32Array(tailCount * 3);
  const colors = new Float32Array(tailCount * 3);
  const color = new THREE.Color();

  for (let i = 0; i < tailCount; i += 1) {
    const d = Math.pow(Math.random(), 1.6);
    const spread = 0.08 + d * 1.25;
    positions[i * 3] = (Math.random() - 0.5) * spread;
    positions[i * 3 + 1] = (Math.random() - 0.5) * spread;
    positions[i * 3 + 2] = 0.4 + d * 13;

    color.setHSL(0.53 + Math.random() * 0.05, 0.7, 0.85 - d * 0.28);
    colors[i * 3] = color.r;
    colors[i * 3 + 1] = color.g;
    colors[i * 3 + 2] = color.b;
  }

  tailGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  tailGeometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));

  const tailMaterial = new THREE.PointsMaterial({
    size: 0.55,
    sizeAttenuation: true,
    map: dotTexture,
    vertexColors: true,
    transparent: true,
    opacity: 0.75,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    alphaTest: 0.01,
  });

  const tail = new THREE.Points(tailGeometry, tailMaterial);
  comet.add(tail);

  // Parametri orbitali (a = semiasse, e = eccentricità)
  const orbit = { a: 58, e: 0.72, theta: Math.PI * 0.15, speed: 0.075 };
  let scaleMode = 'comfort';

  const position = new THREE.Vector3();

  function update(dt, timeScale = 8) {
    orbit.theta += dt * orbit.speed * THREE.MathUtils.clamp(timeScale / 8, 0, 4);
    const a = orbit.a;
    const e = orbit.e;
    const r = (a * (1 - e * e)) / (1 + e * Math.cos(orbit.theta));

    position.set(Math.cos(orbit.theta) * r, 0, Math.sin(orbit.theta) * r);
    comet.position.copy(position);

    // La coda punta nella direzione opposta al Sole
    comet.lookAt(0, 0, 0);

    // Dissolvenza ai margini dell'orbita: la cometa "si accende" quando passa vicino
    const proximity = THREE.MathUtils.clamp(1.25 - r / (a * 1.6), 0, 1);
    coma.material.opacity = 0.35 + proximity * 0.6;
    tailMaterial.opacity = 0.25 + proximity * 0.55;

    // Leggera pulsazione della chioma
    const pulse = 1 + Math.sin(orbit.theta * 6) * 0.08;
    coma.scale.setScalar((scaleMode === 'real' ? 0.55 : 2.3) * pulse);
  }

  function setScaleMode(mode) {
    scaleMode = mode;
    const isReal = mode === 'real';
    // L'orbita viene espansa, mentre nucleo e coda restano visibili
    orbit.a = isReal ? 58 * 36 : 58;
    core.scale.setScalar(isReal ? 10 : 1);
    tailMaterial.size = isReal ? 7 : 0.55;
    coma.scale.setScalar(isReal ? 4 : 2.3);
  }

  return { group: sceneGroup, update, setScaleMode };
}
