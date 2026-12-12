import './styles.css';
import * as THREE from 'three';
import { Sky } from 'three/addons/objects/Sky.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { createMaterials } from './scene/materials.js';
import { createRestaurant } from './scene/restaurant.js';
import { ObjectEditor } from './editor.js';
import { createLandscape } from './scene/landscape.js';
import { createSkyDome } from './scene/sky.js';
import { COLLIDERS, STOPS } from './scene/layout.js';
import { Navigation } from './navigation.js';
import { exportRestaurantGLB, exportRestaurantUSDZ } from './exporter.js';

const container = document.querySelector('#scene');
const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = .96;
renderer.outputColorSpace = THREE.SRGBColorSpace;
container.append(renderer.domElement);
renderer.domElement.tabIndex = 0;
renderer.domElement.setAttribute('aria-label', '3D restaurant view. Use destination buttons or Walk inside to navigate.');

const scene = new THREE.Scene();
scene.fog = new THREE.Fog('#d6c3aa', 48, 118);
const camera = new THREE.PerspectiveCamera(48, window.innerWidth / window.innerHeight, .06, 600);
camera.rotation.order = 'YXZ';

const renderTarget = new THREE.WebGLRenderTarget(window.innerWidth, window.innerHeight, {
  type: THREE.HalfFloatType,
  samples: renderer.capabilities.isWebGL2 ? 4 : 0,
});
const composer = new EffectComposer(renderer, renderTarget);
composer.addPass(new RenderPass(scene, camera));
const bloom = new UnrealBloomPass(new THREE.Vector2(window.innerWidth, window.innerHeight), .15, .38, 1.15);
composer.addPass(bloom);
composer.addPass(new OutputPass());

const { mesh: skyDome, uniforms: skyUniforms } = createSkyDome();
scene.add(skyDome);
const environmentScene = new THREE.Scene();
const environmentSky = new Sky();
environmentSky.scale.setScalar(1000);
environmentScene.add(environmentSky);
const pmrem = new THREE.PMREMGenerator(renderer);
let environmentTarget = null;

const sun = new THREE.DirectionalLight('#ffe0b0', 2.7);
sun.castShadow = true;
sun.shadow.mapSize.set(3072, 3072);
sun.shadow.camera.left = -25;
sun.shadow.camera.right = 25;
sun.shadow.camera.top = 24;
sun.shadow.camera.bottom = -22;
sun.shadow.camera.near = .5;
sun.shadow.camera.far = 100;
sun.shadow.bias = -.00018;
sun.shadow.normalBias = .035;
sun.target.position.set(0, 0, 1);
scene.add(sun, sun.target);
const hemisphere = new THREE.HemisphereLight('#d4e4ff', '#745034', 1.0);
scene.add(hemisphere);

const materials = createMaterials();
const maxAnisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
for (const material of Object.values(materials).flat()) {
  if (!material?.isMaterial) continue;
  for (const key of ['map', 'emissiveMap', 'normalMap', 'roughnessMap']) {
    if (material[key]) material[key].anisotropy = maxAnisotropy;
  }
}

const modelRoot = new THREE.Group();
modelRoot.name = 'SK_Paradise_Model';
const { root: restaurant, fans, movables } = createRestaurant(materials);
const landscape = createLandscape(materials);
modelRoot.add(restaurant, landscape, movables);
scene.add(modelRoot);

const lightingPresets = [
  { id: 'golden', label: 'Golden hour', elevation: 16, azimuth: 135, intensity: 2.5, hemisphere: .65, exposure: .98, bloom: .14, threshold: 1.15, fog: '#d6c3aa', sun: '#ffe0b0', environment: .45, zenith: '#6fa5d6', horizon: '#dfc6aa' },
  { id: 'day', label: 'Daylight', elevation: 50, azimuth: 128, intensity: 2.5, hemisphere: .65, exposure: .96, bloom: .08, threshold: 1.2, fog: '#c3d8e3', sun: '#fff1da', environment: .5, zenith: '#4f8fc7', horizon: '#d8e5e7' },
  { id: 'evening', label: 'Evening glow', elevation: 2.5, azimuth: 140, intensity: .35, hemisphere: .18, exposure: .68, bloom: .3, threshold: 1.0, fog: '#655d68', sun: '#ffae73', environment: .15, zenith: '#20263f', horizon: '#a96861' },
];
let lightingIndex = 0;
const sunDirection = new THREE.Vector3();

function setLighting(idOrIndex) {
  lightingIndex = typeof idOrIndex === 'string'
    ? Math.max(0, lightingPresets.findIndex((preset) => preset.id === idOrIndex))
    : ((idOrIndex % lightingPresets.length) + lightingPresets.length) % lightingPresets.length;
  const preset = lightingPresets[lightingIndex];
  sunDirection.setFromSphericalCoords(1, THREE.MathUtils.degToRad(90 - preset.elevation), THREE.MathUtils.degToRad(preset.azimuth));
  environmentSky.material.uniforms.sunPosition.value.copy(sunDirection);
  environmentSky.material.uniforms.rayleigh.value = preset.id === 'evening' ? .45 : preset.id === 'day' ? 1.15 : 1.5;
  environmentSky.material.uniforms.turbidity.value = preset.id === 'evening' ? 8 : 6;
  environmentSky.material.uniforms.mieCoefficient.value = .004;
  environmentSky.material.uniforms.mieDirectionalG.value = .82;
  skyUniforms.uSunDirection.value.copy(sunDirection);
  skyUniforms.uZenith.value.set(preset.zenith);
  skyUniforms.uHorizon.value.set(preset.horizon);
  skyUniforms.uSunColor.value.set(preset.sun);
  sun.position.copy(sunDirection).multiplyScalar(48);
  sun.intensity = preset.intensity;
  sun.color.set(preset.sun);
  hemisphere.intensity = preset.hemisphere;
  renderer.toneMappingExposure = preset.exposure;
  bloom.strength = preset.bloom;
  bloom.threshold = preset.threshold;
  scene.fog.color.set(preset.fog);
  scene.environmentIntensity = preset.environment;
  materials.led.emissiveIntensity = preset.id === 'evening' ? 3.5 : preset.id === 'day' ? 1.4 : 2;
  materials.bulb.emissiveIntensity = preset.id === 'evening' ? 3.5 : 2;
  document.querySelector('#lighting span').textContent = preset.label;
  environmentTarget?.dispose();
  environmentTarget = pmrem.fromScene(environmentScene, .04, .1, 1200);
  scene.environment = environmentTarget.texture;
}

const minimap = document.querySelector('#minimap');
const mapX = (x) => (x + 9) / 18 * 220;
const mapY = (z) => (z + 11) / 23 * 160;
function buildMinimap() {
  const walls = COLLIDERS.map((c) => {
    const table = c.label.startsWith('dining');
    const wall = c.label.includes('wall') || c.label.includes('column');
    return `<rect x="${mapX(c.minX).toFixed(1)}" y="${mapY(c.minZ).toFixed(1)}" width="${(mapX(c.maxX) - mapX(c.minX)).toFixed(1)}" height="${(mapY(c.maxZ) - mapY(c.minZ)).toFixed(1)}" rx="${table ? 2 : .5}" fill="${table ? 'rgba(234,217,188,.18)' : wall ? 'rgba(255,255,255,.5)' : 'rgba(241,189,106,.32)'}"/>`;
  }).join('');
  const destinations = STOPS.filter((s) => !s.orbit).map((s) => `<g class="map-stop" data-stop="${s.id}" style="cursor:pointer"><circle cx="${mapX(s.map[0])}" cy="${mapY(s.map[1])}" r="5" fill="rgba(25,20,15,.8)" stroke="rgba(241,189,106,.65)"/><text x="${mapX(s.map[0])}" y="${mapY(s.map[1]) + 2}" text-anchor="middle" fill="#f5cf90" font-size="5.5" font-family="Arial">${s.number}</text></g>`).join('');
  minimap.innerHTML = `
    <defs><pattern id="plan-grid" width="10" height="10" patternUnits="userSpaceOnUse"><path d="M10 0H0V10" fill="none" stroke="rgba(255,255,255,.035)" stroke-width=".5"/></pattern></defs>
    <rect width="220" height="160" fill="url(#plan-grid)"/>
    <rect x="${mapX(-6.86)}" y="${mapY(-9.14)}" width="${mapX(6.86) - mapX(-6.86)}" height="${mapY(9.14) - mapY(-9.14)}" fill="rgba(255,255,255,.025)" stroke="rgba(255,255,255,.16)"/>
    ${walls}
    <path d="M${mapX(-5.1)} ${mapY(10.8)}v${(mapY(6.09) - mapY(10.8)).toFixed(1)}" stroke="rgba(241,189,106,.55)" stroke-dasharray="2 2"/>
    ${destinations}
    <path id="map-sight" d="" stroke="rgba(255,211,139,.55)" stroke-width="1.2"/>
    <circle id="map-camera" r="4" fill="#ffd381" stroke="#33200e" stroke-width="1.5"/>
  `;
  minimap.querySelectorAll('.map-stop').forEach((element) => element.addEventListener('click', () => navigation.goToStop(element.dataset.stop)));
}

let toastTimer;
function toast(message, duration = 2800) {
  const element = document.querySelector('#toast');
  element.textContent = message;
  element.classList.add('visible');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => element.classList.remove('visible'), duration);
}

const navigation = new Navigation(camera, renderer.domElement, document.querySelector('#fade'), {
  onStop(stop, index) {
    document.querySelector('#view-index').textContent = `${stop.number} / ${String(STOPS.length).padStart(2, '0')}`;
    document.querySelector('#view-title').textContent = stop.title;
    document.querySelector('#view-subtitle').textContent = stop.subtitle;
    document.querySelectorAll('.stop').forEach((button) => button.classList.toggle('active', button.dataset.stop === stop.id));
    if (index >= 0) document.querySelectorAll('.stop')[index].scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: 'smooth' });
  },
  onMode(mode) {
    const walking = mode === 'walk';
    const touring = mode === 'tour';
    document.body.classList.toggle('walking', walking);
    document.querySelector('#walk-mode').classList.toggle('active', walking);
    document.querySelector('#walk-mode span').textContent = walking ? 'Exit walk' : 'Walk inside';
    document.querySelector('#guided-tour').classList.toggle('active', touring);
    document.querySelector('#guided-tour span').textContent = touring ? 'End tour' : 'Guided tour';
    document.querySelector('#guided-tour use').setAttribute('href', touring ? '#i-pause' : '#i-play');
    const touch = matchMedia('(pointer: coarse)').matches || window.innerWidth < 640;
    document.querySelector('#walk-hint').hidden = !walking || touch;
    document.querySelector('#joystick').hidden = !walking || !touch;
    document.querySelector('#touch-look').hidden = !walking || !touch;
  },
  onTour() {},
});
navigation.setupJoystick(document.querySelector('#joystick'), document.querySelector('#joystick-knob'));
buildMinimap();
setLighting(0);

for (const button of document.querySelectorAll('.stop')) button.addEventListener('click', () => navigation.goToStop(button.dataset.stop));
document.querySelector('#brand-home').addEventListener('click', (event) => { event.preventDefault(); navigation.goToStop('exterior'); });
document.querySelector('#reset-view').addEventListener('click', () => navigation.goToStop('exterior'));
document.querySelector('#guided-tour').addEventListener('click', () => navigation.toggleTour());
document.querySelector('#walk-mode').addEventListener('click', () => navigation.setMode(navigation.mode === 'walk' ? 'view' : 'walk'));
document.querySelector('#lighting').addEventListener('click', () => setLighting(lightingIndex + 1));
document.querySelector('#fullscreen').addEventListener('click', async () => {
  try {
    if (document.fullscreenElement) await document.exitFullscreen();
    else await document.documentElement.requestFullscreen();
  } catch { toast('Fullscreen is not available in this browser.'); }
});
document.querySelector('#help').addEventListener('click', () => document.querySelector('#help-dialog').showModal());
document.querySelector('#minimap-toggle').addEventListener('click', () => {
  const panel = document.querySelector('#minimap-wrap');
  panel.classList.toggle('collapsed');
  document.querySelector('#minimap-toggle').textContent = panel.classList.contains('collapsed') ? '+' : '−';
});
document.querySelector('#panel-toggle').addEventListener('click', (event) => {
  const panel = document.querySelector('.tour-panel');
  const collapsed = panel.classList.toggle('collapsed');
  event.currentTarget.setAttribute('aria-expanded', String(!collapsed));
  event.currentTarget.setAttribute('aria-label', collapsed ? 'Open destinations panel' : 'Collapse destinations panel');
});
const selectionChip = document.querySelector('#selection-chip');
const editor = new ObjectEditor(camera, renderer.domElement, scene, movables, {
  onSelect(object) {
    if (object) {
      selectionChip.textContent = object.userData.label || object.name || 'Object';
      selectionChip.hidden = false;
    } else {
      selectionChip.hidden = true;
    }
  },
});
document.querySelector('#move-objects').addEventListener('click', (event) => {
  const on = !editor.enabled;
  editor.setEnabled(on);
  event.currentTarget.classList.toggle('active', on);
  event.currentTarget.setAttribute('aria-pressed', String(on));
  if (on) toast('Move mode: click an object and drag it to a new position', 4000);
});
document.querySelector('#export-model').addEventListener('click', async () => {
  const button = document.querySelector('#export-model');
  button.disabled = true;
  toast('Preparing your 3D model…', 6000);
  try {
    const result = await exportRestaurantGLB(modelRoot);
    toast(`GLB ready · ${(result.byteLength / 1024 / 1024).toFixed(1)} MB`);
  } catch (error) {
    console.error(error);
    toast('The model could not be exported. Please try again.');
  } finally { button.disabled = false; }
});
document.querySelector('#export-usdz').addEventListener('click', async () => {
  const button = document.querySelector('#export-usdz');
  button.disabled = true;
  toast('Preparing the iPad model (.usdz)…', 6000);
  try {
    const blob = await exportRestaurantUSDZ(modelRoot);
    toast(`USDZ ready · ${(blob.size / 1024 / 1024).toFixed(1)} MB — AirDrop it to your iPad`);
  } catch (error) {
    console.error(error);
    toast('The USDZ could not be exported. Please try again.');
  } finally { button.disabled = false; }
});

function resize() {
  const width = window.innerWidth, height = window.innerHeight;
  camera.aspect = width / height;
  navigation.resize(camera.aspect);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));
  renderer.setSize(width, height);
  composer.setSize(width, height);
}
window.addEventListener('resize', resize);
resize();

const mapDirection = new THREE.Vector3();
function updateMinimap() {
  const dot = minimap.querySelector('#map-camera');
  const sight = minimap.querySelector('#map-sight');
  if (!dot || !sight) return;
  camera.getWorldDirection(mapDirection);
  const x = mapX(THREE.MathUtils.clamp(camera.position.x, -8.9, 8.9));
  const y = mapY(THREE.MathUtils.clamp(camera.position.z, -10.8, 11.8));
  dot.setAttribute('cx', x.toFixed(1));
  dot.setAttribute('cy', y.toFixed(1));
  sight.setAttribute('d', `M${x.toFixed(1)} ${y.toFixed(1)}l${(mapDirection.x * 18).toFixed(1)} ${(mapDirection.z * 18).toFixed(1)}`);
}

const clock = new THREE.Clock();
let firstFrame = true;
function animate() {
  const dt = Math.min(clock.getDelta(), .05);
  navigation.update(dt);
  for (const fan of fans) fan.rotation.y += dt * 1.7;
  updateMinimap();
  skyDome.position.copy(camera.position);
  composer.render();
  if (firstFrame) {
    firstFrame = false;
    window.__app.ready = true;
    window.__ready = true;
    document.querySelector('#loader').classList.add('finished');
  }
}

const params = new URLSearchParams(location.search);
if (params.has('light')) setLighting(params.get('light'));
if (params.has('view') && STOPS.some((stop) => stop.id === params.get('view'))) navigation.goToStop(params.get('view'), { instant: true });
if (params.get('mode') === 'walk') navigation.setMode('walk');

window.__app = {
  ready: false,
  renderer, scene, camera, navigation, editor, modelRoot, movables,
  goToStop: (id, instant = true) => navigation.goToStop(id, { instant }),
  setMode: (mode) => navigation.setMode(mode),
  setLighting,
  exportModel: (download = false) => exportRestaurantGLB(modelRoot, download),
  exportUSDZ: (download = false) => exportRestaurantUSDZ(modelRoot, download),
  getState: () => ({ mode: navigation.mode, stop: navigation.activeStop.id, position: camera.position.toArray(), lighting: lightingPresets[lightingIndex].id }),
};
renderer.setAnimationLoop(animate);
