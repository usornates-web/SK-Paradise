import * as THREE from 'three';
import { box, cylinder, sphere, plane, rod, torus, group } from './primitives.js';
import { seededRandom } from './materials.js';

export function createPlant(parent, materials, x, y, z, scale = 1, planter = true, seed = 4) {
  const random = seededRandom(seed);
  const root = group(parent, x, y, z);
  root.scale.setScalar(scale);
  if (planter) {
    box(root, .52, .58, .52, materials.creamLight, 0, .29, 0, .035);
    box(root, .45, .035, .45, materials.coffee, 0, .58, 0);
  }
  const leafShape = new THREE.Shape();
  leafShape.moveTo(0, 0);
  leafShape.bezierCurveTo(-.17, .16, -.14, .52, 0, .78);
  leafShape.bezierCurveTo(.14, .52, .17, .16, 0, 0);
  const geometry = new THREE.ShapeGeometry(leafShape, 5);
  for (let i = 0; i < 18; i += 1) {
    const leaf = new THREE.Mesh(geometry, [materials.leaf, materials.leafLight, materials.leafDark][i % 3]);
    leaf.position.y = planter ? .57 : 0;
    leaf.rotation.order = 'YXZ';
    leaf.rotation.y = i / 18 * Math.PI * 2 + random() * .35;
    leaf.rotation.x = -.35 - random() * .95;
    leaf.rotation.z = (random() - .5) * .4;
    leaf.scale.set(.65 + random() * .7, .65 + random() * .65, 1);
    leaf.castShadow = true;
    root.add(leaf);
  }
  return root;
}

export function createChair(parent, materials, x, z, rotation = 0) {
  const root = group(parent, x, 0, z, rotation);
  const legPositions = [[-.19, -.17], [.19, -.17], [-.19, .18], [.19, .18]];
  for (const [lx, lz] of legPositions) {
    const leg = cylinder(root, .026, .037, .43, materials.woodDark, lx, .24, lz, 10);
    leg.rotation.z = lx * .13;
    cylinder(root, .028, .032, .075, materials.gold, lx, .055, lz, 10);
  }
  box(root, .5, .12, .48, materials.cream, 0, .48, 0, .065);
  const back = box(root, .52, .6, .12, materials.cream, 0, .82, .22, .06);
  back.rotation.x = -.08;
  for (let i = -3; i <= 3; i += 1) {
    const seam = box(root, .009, .44, .008, materials.creamLight, i * .07, .85, .158, .003);
    seam.rotation.x = -.08;
  }
  box(root, .44, .05, .09, materials.creamLight, 0, 1.12, .24, .025);
  return root;
}

export function createDiningSet(parent, materials, x, z, index = 0) {
  // Compact set: smaller table (1.15 × 0.66 m) and scaled-down chairs, so
  // ten sets fit the hall with walkable aisles between them.
  const root = group(parent, x, 0, z);
  box(root, 1.15, .09, .66, materials.wood, 0, .72, 0, .025);
  box(root, 1.02, .05, .56, materials.woodDark, 0, .64, 0);
  for (const lx of [-.46, .46]) {
    for (const lz of [-.22, .22]) {
      box(root, .05, .64, .05, materials.black, lx, .32, lz);
      box(root, .052, .05, .052, materials.gold, lx, .04, lz);
    }
  }
  for (const [cx, cz, rot] of [[-.3, .58, 0], [.3, .58, 0], [-.3, -.58, Math.PI], [.3, -.58, Math.PI]]) {
    createChair(root, materials, cx, cz, rot).scale.setScalar(.88);
  }
  createPlant(root, materials, -.29, .76, 0, .16, true, 20 + index);
  box(root, .2, .14, .12, materials.honey, .26, .82, .02, .015);
  box(root, .12, .08, .02, materials.white, .26, .91, .02).rotation.x = -.22;
  cylinder(root, .016, .016, .11, materials.metal, .39, .82, .03, 8);
  return root;
}

export function createBottle(parent, materials, x, y, z, colorIndex = 0, scale = 1) {
  const root = group(parent, x, y, z);
  root.scale.setScalar(scale);
  const bottleMaterial = materials.bottles[colorIndex % materials.bottles.length];
  cylinder(root, .055, .06, .28, bottleMaterial, 0, .14, 0, 12);
  cylinder(root, .025, .043, .12, bottleMaterial, 0, .34, 0, 12);
  cylinder(root, .027, .027, .035, materials.gold, 0, .415, 0, 12);
  cylinder(root, .061, .061, .1, materials.creamLight, 0, .16, 0, 12);
  return root;
}

export function createDisplayCase(parent, materials, x, z, width = 2.35, seed = 0) {
  const root = group(parent, x, 0, z);
  box(root, width, .74, 1.08, materials.wood, 0, .42, 0);
  box(root, width - .12, .045, .035, materials.led, 0, .13, .56);
  box(root, width + .05, .07, 1.13, materials.brass, 0, .81, 0);
  box(root, width - .08, .04, 1.0, materials.creamLight, 0, .87, 0);
  // Separate glass surfaces retain transparency and crisp metal edges.
  box(root, width - .08, .65, .025, materials.glass, 0, 1.21, .49);
  box(root, width - .08, .65, .025, materials.glass, 0, 1.21, -.49);
  box(root, width - .08, .025, .98, materials.glass, 0, 1.54, 0);
  for (const sx of [-width / 2 + .04, width / 2 - .04]) {
    box(root, .035, .72, .035, materials.brass, sx, 1.19, .5);
    box(root, .035, .72, .035, materials.brass, sx, 1.19, -.5);
    box(root, .025, .67, .98, materials.glass, sx, 1.2, 0);
  }
  box(root, width - .1, .025, .91, materials.glass, 0, 1.17, 0);
  const random = seededRandom(60 + seed);
  for (let shelf = 0; shelf < 2; shelf += 1) {
    for (let i = 0; i < 9; i += 1) {
      const px = -width / 2 + .2 + i * (width - .4) / 8;
      const py = shelf ? 1.22 : .94;
      const pz = (random() - .5) * .45;
      const pastry = sphere(root, .075 + random() * .025, materials.pastries[(i + shelf + seed) % materials.pastries.length], px, py, pz, [1.2, .55, 1]);
      pastry.rotation.y = random() * Math.PI;
      if ((i + seed) % 4 === 0) box(root, .13, .06, .12, materials.pastries[(i + 2) % 5], px, py, pz, .015);
    }
  }
  // Packed chips packets standing in a row along the back of the lower shelf.
  const packetCount = Math.max(3, Math.round(width / .24));
  for (let i = 0; i < packetCount; i += 1) {
    const px = -width / 2 + .28 + (i * (width - .56)) / Math.max(1, packetCount - 1);
    const ry = (random() - .5) * .3;
    const packet = box(root, .17, .26, .045, materials.bottles[(i + seed) % materials.bottles.length], px, 1.02, -.34, .01);
    packet.rotation.set(-.12, ry, 0);
    const seal = box(root, .17, .04, .05, materials.creamLight, px, 1.16, -.355, .005);
    seal.rotation.x = -.12;
    const label = box(root, .1, .13, .01, materials.white, px, 1.0, -.312, .003);
    label.rotation.y = ry;
  }
  return root;
}

export function createPendant(parent, materials, x, z, y = 3.5, exterior = false) {
  const root = group(parent, x, 0, z);
  cylinder(root, .012, .012, y - 2.45, materials.black, 0, (y + 2.45) / 2, 0, 8);
  cylinder(root, .09, .09, .035, materials.brass, 0, y - .02, 0, 16);
  if (exterior) {
    const dome = new THREE.Mesh(new THREE.SphereGeometry(.28, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), materials.yellow);
    dome.position.y = 2.45;
    dome.castShadow = true;
    root.add(dome);
    torus(root, .275, .018, materials.brass, 0, 2.45, 0).rotation.x = Math.PI / 2;
    sphere(root, .11, materials.bulb, 0, 2.43, 0, [1, .7, 1]);
  } else {
    const points = [new THREE.Vector2(.055, .36), new THREE.Vector2(.1, .26), new THREE.Vector2(.2, .03), new THREE.Vector2(.25, -.22), new THREE.Vector2(.24, -.25)];
    const shadeMaterial = materials.woodDark.clone();
    shadeMaterial.side = THREE.DoubleSide;
    const shade = new THREE.Mesh(new THREE.LatheGeometry(points, 24), shadeMaterial);
    shade.position.y = 2.55;
    shade.castShadow = true;
    root.add(shade);
    torus(root, .24, .012, materials.brass, 0, 2.3, 0).rotation.x = Math.PI / 2;
    sphere(root, .075, materials.bulb, 0, 2.35, 0);
    for (let i = 0; i < 12; i += 1) {
      const a = i / 12 * Math.PI * 2;
      sphere(root, .012, materials.gold, Math.cos(a) * .2, 2.52, Math.sin(a) * .2, null, 8);
    }
  }
  return root;
}

export function createFan(parent, materials, x, z, y = 3.48) {
  const root = group(parent, x, 0, z);
  root.userData.dynamic = true;
  cylinder(root, .035, .035, .42, materials.woodDark, 0, y - .2, 0, 12);
  cylinder(root, .13, .17, .17, materials.woodDark, 0, y - .46, 0, 16);
  const blades = group(root, 0, y - .51, 0);
  blades.userData.fanBlades = true;
  for (let i = 0; i < 3; i += 1) {
    const arm = group(blades, 0, 0, 0, i / 3 * Math.PI * 2);
    const blade = box(arm, .18, .025, .86, materials.woodDark, .11, 0, -.52, .035);
    blade.rotation.y = -.12;
    box(arm, .035, .035, .25, materials.brass, 0, .015, -.14);
  }
  sphere(blades, .11, materials.woodDark, 0, -.02, 0, [1, .5, 1]);
  return blades;
}

export function createFoodFrame(parent, materials, kind = 0, width = 1.4, height = 1.08) {
  const root = group(parent);
  box(root, width + .12, height + .12, .075, materials.woodDark, 0, 0, 0);
  box(root, width + .055, height + .055, .035, materials.gold, 0, 0, .048);
  box(root, width - .035, height - .035, .03, materials.woodDark, 0, 0, .072);
  plane(root, width - .09, height - .09, materials.foods[kind % 4], 0, 0, .09);
  rod(root, [-.28, height / 2 + .23, .09], [.28, height / 2 + .23, .09], .025, materials.brass);
  rod(root, [0, height / 2 + .05, 0], [0, height / 2 + .22, .09], .018, materials.brass);
  box(root, .5, .025, .08, materials.led, 0, height / 2 + .19, .12);
  return root;
}

export function createOrnamentalFrame(parent, materials, width = .8, height = 1.4) {
  const root = group(parent);
  box(root, width, height, .04, materials.creamLight, 0, 0, 0, .01);
  plane(root, width - .04, height - .04, materials.ornament, 0, 0, .025);
  const points = [
    [-width / 2 + .08, -height / 2], [-width / 2, -height / 2 + .1], [-width / 2, height / 2 - .1],
    [-width / 2 + .08, height / 2], [width / 2 - .08, height / 2], [width / 2, height / 2 - .1],
    [width / 2, -height / 2 + .1], [width / 2 - .08, -height / 2],
  ];
  for (let i = 0; i < points.length; i += 1) {
    const a = points[i], b = points[(i + 1) % points.length];
    rod(root, [a[0], a[1], .02], [b[0], b[1], .02], .018, materials.gold, 8);
  }
  for (let i = 0; i < 5; i += 1) {
    const ornament = torus(root, .09 + i * .018, .011, materials.gold, 0, (i - 2) * .18, .03);
    ornament.scale.y = 1.5;
  }
  return root;
}

export function createCoffeeMachine(parent, materials, x, y, z) {
  const root = group(parent, x, y, z);
  box(root, 1.05, .65, .55, materials.metal, 0, .34, 0, .04);
  box(root, .94, .34, .035, materials.black, 0, .39, .29);
  box(root, 1.1, .07, .63, materials.metal, 0, .7, 0);
  box(root, 1.0, .055, .58, materials.black, 0, .05, .04);
  for (const sx of [-.25, .25]) {
    cylinder(root, .06, .06, .12, materials.brass, sx, .28, .34, 12).rotation.x = Math.PI / 2;
    rod(root, [sx, .27, .36], [sx, .15, .36], .018, materials.metal);
    cylinder(root, .07, .055, .09, materials.white, sx, .11, .36, 16);
    torus(root, .045, .01, materials.white, sx + .07, .13, .36).rotation.y = Math.PI / 2;
  }
  for (let i = 0; i < 4; i += 1) cylinder(root, .065, .05, .08, materials.white, -.36 + i * .24, .78, 0, 16);
  return root;
}

const personMatCache = {};
function clothMat(hex) {
  return personMatCache[hex] ??= new THREE.MeshStandardMaterial({ color: hex, roughness: .85 });
}
const SKIN_TONES = ['#8d5a3b', '#a06a42', '#6f4429', '#c08a5e'];
const SHIRT_COLORS = ['#b94024', '#2e6f8e', '#3e7a3a', '#c98a2d', '#7a4a8e', '#94502e', '#e8e2d4', '#37424a'];
const PANT_COLORS = ['#3a3f4a', '#5a4632', '#2e3a2e', '#4a3a5a'];
const HAIR_COLORS = ['#1d130b', '#2e1c10', '#111111'];

// Low-poly seated or standing person, facing local -Z. Seated figures sit on
// a dining chair (seat top y~0.55); standing figures are ~1.7 m tall.
export function createPerson(parent, materials, x, z, { seated = false, scale = 1, rotationY = 0, shirt = 0, tray = false } = {}) {
  const root = group(parent, x, 0, z, rotationY);
  root.scale.setScalar(scale);
  const skin = clothMat(SKIN_TONES[shirt % SKIN_TONES.length]);
  const shirtM = clothMat(SHIRT_COLORS[shirt % SHIRT_COLORS.length]);
  const pantsM = clothMat(PANT_COLORS[(shirt + 1) % PANT_COLORS.length]);
  const hairM = clothMat(HAIR_COLORS[(shirt + 2) % HAIR_COLORS.length]);
  if (seated) {
    box(root, .32, .5, .19, shirtM, 0, .8, 0, .05);
    sphere(root, .11, skin, 0, 1.2, 0, [1, 1, 1]);
    sphere(root, .115, hairM, 0, 1.24, .015, [1, .8, 1]);
    for (const sx of [-1, 1]) {
      rod(root, [sx * .09, .55, -.05], [sx * .09, .48, -.34], .055, pantsM, 10);
      rod(root, [sx * .09, .48, -.34], [sx * .09, .06, -.36], .045, pantsM, 10);
      box(root, .09, .05, .2, materials.black, sx * .09, .03, -.42, .015);
      rod(root, [sx * .2, 1.0, -.02], [sx * .17, .76, -.3], .04, shirtM, 10);
      sphere(root, .045, skin, sx * .17, .74, -.32, [1, 1, 1]);
    }
  } else {
    box(root, .34, .56, .2, shirtM, 0, 1.12, 0, .05);
    sphere(root, .11, skin, 0, 1.58, 0, [1, 1, 1]);
    sphere(root, .115, hairM, 0, 1.62, .015, [1, .8, 1]);
    for (const sx of [-1, 1]) {
      rod(root, [sx * .1, .85, 0], [sx * .1, .06, 0], .055, pantsM, 10);
      box(root, .09, .05, .22, materials.black, sx * .1, .03, -.04, .015);
    }
    if (tray) {
      rod(root, [.2, 1.32, -.02], [.3, 1.32, -.28], .04, shirtM, 10);
      rod(root, [.3, 1.32, -.28], [.3, 1.52, -.3], .035, shirtM, 10);
      cylinder(root, .19, .16, .025, materials.metal, .3, 1.56, -.3, 20);
      cylinder(root, .045, .04, .09, materials.white, .24, 1.62, -.34, 12);
      cylinder(root, .045, .04, .09, materials.white, .37, 1.62, -.26, 12);
      rod(root, [-.2, 1.32, -.02], [-.26, .88, 0], .04, shirtM, 10);
      sphere(root, .045, skin, -.26, .86, 0, [1, 1, 1]);
    } else {
      for (const sx of [-1, 1]) {
        rod(root, [sx * .2, 1.32, -.02], [sx * .25, .9, -.04], .04, shirtM, 10);
        sphere(root, .045, skin, sx * .25, .88, -.04, [1, 1, 1]);
      }
    }
  }
  return root;
}

// L-shaped corner sofa: south run facing local -Z, west run facing local +X,
// corner at the group origin.
export function createCornerSofa(parent, materials, x, z, rotationY = 0) {
  const root = group(parent, x, 0, z, rotationY);
  // South run (faces -Z).
  box(root, 1.9, .45, .75, materials.cream, 0.95, .35, 0, .04);
  box(root, 1.9, .55, .18, materials.cream, 0.95, .78, .33, .05);
  for (const cx of [.35, .95, 1.55]) {
    box(root, .58, .14, .62, materials.creamLight, cx, .62, -.02, .05);
    const bc = box(root, .58, .42, .13, materials.creamLight, cx, .85, .24, .05);
    bc.rotation.x = .12;
  }
  box(root, .18, .62, .75, materials.cream, 1.85, .6, 0, .04);
  // West run (faces +X), extending local -Z from the corner.
  box(root, .75, .45, 1.5, materials.cream, 0, .35, -0.75, .04);
  box(root, .18, .55, 1.5, materials.cream, -0.33, .78, -0.75, .05);
  for (const cz of [-0.45, -1.05]) {
    box(root, .62, .14, .58, materials.creamLight, 0.02, .62, cz, .05);
    const bc = box(root, .13, .42, .58, materials.creamLight, -0.24, .85, cz, .05);
    bc.rotation.z = -.12;
  }
  box(root, .75, .62, .18, materials.cream, 0, .6, -1.55, .04);
  // Corner back cushion and throw pillows.
  box(root, .5, .42, .14, materials.creamLight, 0.28, .85, -0.28, .06).rotation.y = Math.PI / 4;
  const pillow1 = box(root, .3, .3, .1, materials.pastries[1], 1.55, .78, .12, .06);
  pillow1.rotation.z = .3;
  const pillow2 = box(root, .3, .3, .1, materials.pastries[4], -0.18, .78, -1.35, .06);
  pillow2.rotation.x = .3;
  for (const [lx, lz] of [[1.75, -.25], [1.75, .25], [-0.25, -1.45], [0.25, -1.45]]) {
    cylinder(root, .035, .045, .14, materials.woodDark, lx, .07, lz, 10);
  }
  return root;
}

export function createBuffet(parent, materials, x = 5.75, z = -5.15) {
  const root = group(parent, x, 0, z);
  box(root, 5.4, .88, .85, materials.wood, 0, .46, 0);
  box(root, 5.55, .09, .95, materials.stone, 0, .94, 0);
  box(root, 5.25, .035, .035, materials.led, 0, .18, .44);
  for (let i = 0; i < 4; i += 1) {
    const x = -1.95 + i * 1.3;
    box(root, 1.0, .15, .58, materials.metal, x, 1.06, 0, .04);
    const lid = cylinder(root, .38, .48, .16, materials.metal, x, 1.2, 0, 24);
    lid.scale.z = .7;
    sphere(root, .05, materials.black, x, 1.32, 0);
    box(root, .75, .03, .38, materials.pastries[i % 5], x, 1.15, 0);
  }
  return root;
}
