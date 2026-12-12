import * as THREE from 'three';
import { box, cylinder, sphere, rod, torus, group, mergeStatic } from './primitives.js';
import { createPlant } from './furniture.js';
import { canvasTexture, seededRandom } from './materials.js';

function createFrondGeometry(length = 3.2) {
  const positions = [], uvs = [];
  const center = (t) => [0, Math.sin(t * Math.PI) * .52 - t * t * 1.35, t * length];
  for (let i = 1; i < 19; i += 1) {
    const t = i / 20;
    const c = center(t), next = center(Math.min(1, t + .055));
    const width = Math.sin(t * Math.PI) * .82 + .05;
    for (const side of [-1, 1]) {
      const tip = [side * width, c[1] - .13 - t * .12, c[2] - .28];
      positions.push(...c, ...tip, ...next);
      uvs.push(.5, t, side < 0 ? 0 : 1, t, .5, Math.min(1, t + .055));
    }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geometry.computeVertexNormals();
  return geometry;
}

function createPalm(parent, m, x, z, height = 8, seed = 1) {
  const random = seededRandom(seed);
  const root = group(parent, x, -.18, z);
  const segments = 13;
  let previous = [0, 0, 0];
  for (let i = 1; i <= segments; i += 1) {
    const t = i / segments;
    const next = [t * t * .52, t * height, Math.sin(t * 1.4) * .16];
    rod(root, previous, next, .19 - t * .065, m.trunk, 12);
    const ring = torus(root, .195 - t * .065, .016, m.woodDark, next[0], next[1] - .08, next[2]);
    ring.rotation.x = Math.PI / 2;
    previous = next;
  }
  const crown = group(root, previous[0], previous[1], previous[2]);
  const frondGeometry = createFrondGeometry(3.1 + random() * .5);
  for (let i = 0; i < 13; i += 1) {
    const frond = new THREE.Mesh(frondGeometry, [m.leaf, m.leafLight, m.leafDark][i % 3]);
    frond.rotation.y = i / 13 * Math.PI * 2 + random() * .18;
    frond.rotation.x = (random() - .5) * .24;
    frond.scale.setScalar(.85 + random() * .25);
    frond.castShadow = true;
    crown.add(frond);
  }
  for (let i = 0; i < 5; i += 1) sphere(crown, .13, m.woodDark, (random() - .5) * .35, -.12 - random() * .18, (random() - .5) * .35, [1, 1.2, 1]);
  return root;
}

function createScooter(parent, m, x, z) {
  const root = group(parent, x, -.18, z, -.48);
  for (const wz of [-.66, .67]) {
    const tyre = torus(root, .28, .07, m.rubber, 0, .35, wz);
    tyre.rotation.y = Math.PI / 2;
    const rim = torus(root, .19, .025, m.metal, 0, .35, wz);
    rim.rotation.y = Math.PI / 2;
    rod(root, [-.08, .35, wz], [.08, .35, wz], .04, m.metal);
  }
  box(root, .42, .32, .95, m.white, 0, .53, -.05, .12);
  box(root, .4, .14, .65, m.black, 0, .85, -.25, .07);
  const shield = box(root, .45, .68, .16, m.white, 0, .83, .48, .09);
  shield.rotation.x = -.17;
  rod(root, [0, .4, .65], [0, 1.18, .42], .045, m.metal);
  rod(root, [-.34, 1.19, .4], [.34, 1.19, .4], .035, m.black);
  sphere(root, .12, m.bulb, 0, 1.03, .58, [1.15, .8, .45]);
  for (const side of [-1, 1]) {
    rod(root, [side * .25, 1.2, .42], [side * .34, 1.43, .43], .012, m.metal);
    sphere(root, .075, m.metal, side * .35, 1.45, .43, [1.3, .65, .25]);
  }
  box(root, .28, .15, .08, m.red, 0, .67, -.61, .03);
  return root;
}

export function createLandscape(materials) {
  const root = new THREE.Group();
  root.name = 'Forecourt_and_Landscape';
  box(root, 72, .25, 62, materials.sand, 0, -.32, 5);
  // Low roadside kerb and a subtle concrete apron anchor the shop to its site.
  box(root, 24, .12, .22, materials.stone, 0, -.15, 15.8);
  createPalm(root, materials, 12.2, 1.4, 8.8, 8);
  createPalm(root, materials, 15.3, -3.5, 7.1, 13);
  createPalm(root, materials, -14.2, -4.0, 7.5, 23);
  for (let i = 0; i < 8; i += 1) createPlant(root, materials, -11.0 - (i % 2) * .65, -.18, -3 + i * 1.15, .8 + (i % 3) * .18, false, 300 + i);
  createScooter(root, materials, -7.6, 11.8);
  createScooter(root, materials, -9.4, 12.8);
  createPalm(root, materials, -10.5, 9.5, 7.6, 31);
  // Neighbouring edge is intentionally quiet so the restaurant remains the subject.
  box(root, 4.5, 5.5, 8, materials.woodDark, -12.0, 2.48, -1.0);
  const hotelTexture = canvasTexture(512, 512, (ctx, w, h) => {
    ctx.fillStyle = '#e5dcc7'; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#8e2d35'; ctx.font = 'italic 700 150px Georgia'; ctx.textAlign = 'center'; ctx.fillText('RK', w / 2, 185);
    ctx.fillStyle = '#27221e'; ctx.font = '700 105px Arial'; ctx.fillText('HOTEL', w / 2, 315);
    ctx.font = '500 32px Arial'; ctx.fillText('FAMILY RESTAURANT', w / 2, 390);
  });
  const hotelMaterial = new THREE.MeshStandardMaterial({ map: hotelTexture, roughness: .7 });
  const sign = new THREE.Mesh(new THREE.PlaneGeometry(3.5, 3.5), hotelMaterial);
  sign.position.set(-9.74, 3.55, 1.2);
  sign.rotation.y = Math.PI / 2;
  root.add(sign);
  const random = seededRandom(99);
  for (let i = 0; i < 45; i += 1) {
    const leaf = box(root, .045 + random() * .05, .008, .025 + random() * .04, i % 3 ? materials.honey : materials.leafLight, (random() - .5) * 29, -.185, 7.8 + random() * 11);
    leaf.rotation.y = random() * Math.PI;
  }
  mergeStatic(root);
  return root;
}
