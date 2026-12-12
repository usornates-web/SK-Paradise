import * as THREE from 'three';
import { box, cylinder, sphere, plane, rod, group, mergeStatic } from './primitives.js';
import {
  createPlant, createDiningSet, createBottle, createDisplayCase, createPendant,
  createFan, createFoodFrame, createOrnamentalFrame, createCoffeeMachine, createChair, createBuffet, createPerson, createCornerSofa,
} from './furniture.js';
import { DINING_TABLES, WIDTH, DEPTH, FRONT_Z, BACK_Z, KITCHEN_X, LABOUR_Z } from './layout.js';

function addPoint(parent, color, intensity, distance, x, y, z) {
  const light = new THREE.PointLight(color, intensity * .42, distance, 2);
  light.position.set(x, y, z);
  parent.add(light);
  return light;
}

function buildShell(root, m) {
  box(root, WIDTH + .53, .22, DEPTH + .26, m.floor, 0, -.11, 0);
  box(root, WIDTH + .93, .18, 1.4, m.floor, 0, -.09, FRONT_Z + .45);
  box(root, WIDTH + .98, .16, .22, m.stone, 0, -.1, FRONT_Z + 1.18);
  box(root, WIDTH + .38, 3.75, .38, m.plaster, 0, 1.82, BACK_Z);
  box(root, .38, 3.75, DEPTH + .26, m.plaster, -WIDTH / 2, 1.82, 0);
  box(root, .38, 3.75, DEPTH + .26, m.plaster, WIDTH / 2, 1.82, 0);
  box(root, WIDTH + .35, .16, DEPTH + .25, m.cream, 0, 3.63, 0);
  box(root, WIDTH + .63, .18, DEPTH + .55, m.woodDark, 0, 3.79, 0);
  // Interior slat ceiling over the front strip and entrance walkway, with
  // rows of recessed downlights and glowing edge strips, as in the photo.
  const slatPanel = { x0: -4.8, x1: 3.6, z0: 5.9, z1: FRONT_Z };
  for (let x = slatPanel.x0; x <= slatPanel.x1; x += .16) {
    box(root, .07, .035, slatPanel.z1 - slatPanel.z0, Math.round(x * 10) % 4 === 0 ? m.wood : m.woodSlat, x, 3.53, (slatPanel.z0 + slatPanel.z1) / 2);
  }
  box(root, slatPanel.x1 - slatPanel.x0 + .16, .07, .1, m.woodDark, (slatPanel.x0 + slatPanel.x1) / 2, 3.5, slatPanel.z0);
  box(root, slatPanel.x1 - slatPanel.x0 + .16, .07, .1, m.woodDark, (slatPanel.x0 + slatPanel.x1) / 2, 3.5, slatPanel.z1);
  box(root, .1, .07, slatPanel.z1 - slatPanel.z0, m.woodDark, slatPanel.x0, 3.5, (slatPanel.z0 + slatPanel.z1) / 2);
  box(root, .1, .07, slatPanel.z1 - slatPanel.z0, m.woodDark, slatPanel.x1, 3.5, (slatPanel.z0 + slatPanel.z1) / 2);
  box(root, .03, .02, slatPanel.z1 - slatPanel.z0, m.led, slatPanel.x0 + .02, 3.51, (slatPanel.z0 + slatPanel.z1) / 2);
  box(root, .03, .02, slatPanel.z1 - slatPanel.z0, m.led, slatPanel.x1 - .02, 3.51, (slatPanel.z0 + slatPanel.z1) / 2);
  for (const x of [slatPanel.x0 + .3, -0.6, slatPanel.x1 - .3]) {
    for (let z = slatPanel.z0 + .35; z < slatPanel.z1; z += .55) {
      cylinder(root, .05, .05, .02, m.bulb, x, 3.505, z, 12);
    }
  }
  // Parapet returns and a real roof edge remain visible from exterior orbit views.
  box(root, WIDTH + .63, .38, .18, m.woodDark, 0, 3.98, BACK_Z - .1);
  box(root, .18, .38, DEPTH + .5, m.woodDark, -WIDTH / 2 - .24, 3.98, 0);
  box(root, .18, .38, DEPTH + .5, m.woodDark, WIDTH / 2 + .24, 3.98, 0);
  for (const x of [-6.0, 7.25]) {}
  // Front canopy roofing: a wide flat slab on wood-slat soffit with rows of
  // warm downlights, carrying the sign band along its front edge.
  box(root, WIDTH + 1.0, .16, 3.3, m.woodDark, 0, 3.66, FRONT_Z + 1.45);
  for (let i = 0; i < 77; i += 1) {
    const x = -WIDTH / 2 - .14 + i * .184;
    box(root, .055, .035, 3.1, i % 4 === 0 ? m.wood : m.woodSlat, x, 3.56, FRONT_Z + 1.45);
  }
  for (const x of [-6, -3, 0, 3, 6]) {
    for (const z of [FRONT_Z + .7, FRONT_Z + 2.2]) {
      cylinder(root, .05, .05, .02, m.bulb, x, 3.545, z, 12);
    }
  }
  box(root, WIDTH + .55, 1.72, .38, m.wood, 0, 4.52, FRONT_Z + 2.91);
  for (let i = 0; i < 77; i += 1) {
    const x = -WIDTH / 2 - .14 + i * .184;
    box(root, .052, 1.64, .075, i % 5 === 0 ? m.wood : m.woodSlat, x, 4.52, FRONT_Z + 3.145);
  }
  plane(root, WIDTH - .34, 1.67, m.sign, 0, 4.53, FRONT_Z + 3.2);
  box(root, WIDTH + .45, .045, .06, m.led, 0, 5.35, FRONT_Z + 3.21);
  box(root, WIDTH + .45, .045, .06, m.led, 0, 3.69, FRONT_Z + 3.21);
  box(root, .045, 1.68, .06, m.led, -WIDTH / 2 - .2, 4.52, FRONT_Z + 3.21);
  box(root, .045, 1.68, .06, m.led, WIDTH / 2 + .2, 4.52, FRONT_Z + 3.21);
  box(root, WIDTH + .6, .15, 1.25, m.woodDark, 0, 3.58, FRONT_Z + .16);
  // Floodlights along the top of the sign band.
  for (const x of [-4.5, 0, 4.5]) {
    box(root, .05, .16, .05, m.black, x, 5.44, FRONT_Z + 2.95);
    box(root, .36, .2, .16, m.black, x, 5.58, FRONT_Z + 2.97);
    const face = box(root, .3, .14, .02, m.bulb, x, 5.56, FRONT_Z + 3.06);
    face.rotation.x = -.5;
  }
}

function buildCash(root, m, movables) {
  // Cash counter on the left wall, facing right (east) into the hall, inside
  // a three-sided plain-glass enclosure: fixed glass panels on both ends
  // (no door), and a glass transom over the front.
  // The slatted SK logo wall closes the back behind the staff.
  box(root, .16, 3.55, 3.35, m.wood, -6.55, 1.775, 4.45);
  for (let i = 0; i < 17; i += 1) {
    box(root, .055, 3.47, .045, m.woodSlat, -6.44, 1.735, 2.95 + i * .185);
    box(root, .055, 3.47, .045, m.woodSlat, -6.66, 1.735, 2.95 + i * .185);
  }
  plane(root, 2.7, 1.35, m.cashSign, -6.4, 2.35, 4.45).rotation.y = Math.PI / 2;
  box(root, .9, .86, 3.1, m.creamLight, -5.35, .46, 4.45, .035);
  box(root, 1.0, .09, 3.2, m.stone, -5.35, .94, 4.45, .025);
  box(root, .035, .045, 2.95, m.led, -4.885, .14, 4.45);
  box(root, .02, .03, 2.95, m.led, -4.87, .9, 4.45);
  box(root, .022, .4, 1.24, m.brass, -4.885, .6, 4.45, .01);
  plane(root, 1.14, .3, m.orderSign, -4.86, .6, 4.45).rotation.y = Math.PI / 2;
  box(root, .08, .32, .52, m.black, -5.58, 1.17, 4.3, .025).rotation.z = -.18;
  box(root, .2, .15, .2, m.black, -5.58, .99, 4.3);
  createPlant(root, m, -5.35, .99, 3.3, .24, true, 101);
  for (const z of [3.45, 4.45, 5.45]) createPendant(root, m, -5.35, z, 3.52, true);

  // Black-framed glass return along X at the given z, from x0 to x1.
  const glassReturn = (z, x0, x1) => {
    const w = x1 - x0, cx = (x0 + x1) / 2;
    box(root, w, 3.4, .035, m.glass, cx, 1.75, z);
    box(root, w, .09, .07, m.black, cx, 3.48, z);
    box(root, w, .09, .07, m.black, cx, .05, z);
    for (const x of [x0 + .04, x1 - .04]) box(root, .08, 3.5, .08, m.black, x, 1.75, z);
    const mullions = Math.max(1, Math.round(w / .85));
    for (let i = 1; i < mullions; i += 1) box(root, .06, 3.4, .06, m.black, x0 + (w * i) / mullions, 1.75, z);
  };
  // South end: plain fixed glass across the whole front (no door), with a
  // header rail over it.
  glassReturn(6.03, -6.47, -5.95);
  glassReturn(6.03, -5.95, -4.9);
  box(root, 1.05, .09, .07, m.black, -5.425, 3.48, 6.03);
  box(root, .08, 3.5, .08, m.black, -4.93, 1.75, 6.03);
  // North end: fixed glass panel toward the dining room.
  glassReturn(2.87, -6.47, -4.9);
  // Front transom: glass band over the counter front, under the header rail.
  box(root, .035, .55, 3.1, m.glass, -4.9, 3.17, 4.45);
  box(root, .08, .08, 3.16, m.black, -4.9, 3.47, 4.45);
  box(root, .08, .08, 3.16, m.black, -4.9, 2.88, 4.45);
  for (const z of [2.95, 4.45, 5.95]) box(root, .07, .62, .07, m.black, -4.9, 3.17, z);
  // Cashier behind the counter, facing the customer side.
  const cashier = createPerson(movables, m, -6.02, 4.3, { rotationY: -Math.PI / 2, shirt: 7 });
  cashier.name = 'Cashier';
}

function buildHandWash(root, m) {
  // Hand-wash alcove on the left wall, just north of the cash counter:
  // mirror on the north wall, twin oval basins on the counter below it,
  // open floor, and a framed glass door in the east partition (closed).
  box(root, 1.47, 2.4, .08, m.woodDark, -5.93, 1.2, 0.9);
  // South wall back to the cash counter, sealing the alcove on all sides.
  box(root, 1.47, 2.4, .08, m.woodDark, -5.93, 1.2, 2.87);
  box(root, 1.45, .9, .03, m.brass, -5.93, 1.62, 0.93);
  plane(root, 1.35, .8, m.mirror, -5.93, 1.62, 0.95);
  // Light border framing the mirror.
  box(root, 1.52, .03, .02, m.led, -5.93, 2.09, 0.96);
  box(root, 1.52, .03, .02, m.led, -5.93, 1.15, 0.96);
  box(root, .03, .97, .02, m.led, -6.64, 1.62, 0.96);
  box(root, .03, .97, .02, m.led, -5.22, 1.62, 0.96);
  box(root, 1.47, .85, .62, m.stone, -5.93, .43, 1.21, .02);
  box(root, 1.54, .06, .68, m.metal, -5.93, .88, 1.21, .015);
  for (const x of [-6.3, -5.56]) {
    const basin = cylinder(root, .19, .15, .12, m.metal, x, .94, 1.22, 24);
    basin.scale.x = 1.45;
    const inner = cylinder(root, .15, .15, .02, m.black, x, .9, 1.22, 20);
    inner.scale.x = 1.45;
    cylinder(root, .02, .02, .22, m.metal, x, 1.02, 0.98, 10);
    rod(root, [x, 1.12, 0.98], [x, 1.12, 1.18], .014, m.metal, 8);
  }
  cylinder(root, .045, .045, .16, m.leafLight, -5.93, .99, 1.0, 12);
  cylinder(root, .04, .04, .13, m.yellow, -6.02, .97, 1.05, 12);
  // East partition either side of the doorway.
  box(root, .08, 2.4, 1.0, m.woodDark, -5.2, 1.2, 1.4);
  box(root, .08, 2.4, .45, m.woodDark, -5.2, 1.2, 2.675);
  // Alcove side walls in green with a gold border and LED light line, to
  // match the dining hall treatment (west wall already carries it).
  for (const [len, cz] of [[1.0, 1.4], [.45, 2.675]]) {
    box(root, .025, 1.3, len, m.green, -5.235, .68, cz);
    box(root, .02, .06, len, m.gold, -5.215, 1.36, cz);
    box(root, .015, .025, len, m.led, -5.21, 1.42, cz);
  }
  box(root, 1.43, 1.3, .025, m.green, -5.93, .68, 2.82);
  box(root, 1.43, .06, .02, m.gold, -5.93, 1.36, 2.805);
  box(root, 1.43, .025, .015, m.led, -5.93, 1.42, 2.8);
  const washDoor = group(root, -5.2, 0, 2.45);
  box(washDoor, .045, 2.1, .55, m.wood, 0, 1.05, -0.275, .01);
  box(washDoor, .05, 2.2, .05, m.wood, 0, 1.1, -0.03);
  box(washDoor, .05, 2.2, .05, m.wood, 0, 1.1, -0.52);
  box(washDoor, .05, .07, .55, m.wood, 0, 2.12, -0.275);
  box(washDoor, .05, .07, .55, m.wood, 0, .06, -0.275);
  cylinder(washDoor, .018, .018, .42, m.black, -0.06, 1.05, -0.46, 10);
  plane(washDoor, .5, .28, m.handWashBoard, 0.03, 1.65, -0.275).rotation.y = Math.PI / 2;
  addPoint(root, '#ffe2b8', 9, 4, -5.9, 2.2, 1.8);
}

function buildBakery(root, m, movables) {
  // Bakery counter in the front strip, built at three-quarter of its
  // original 6.9 m width and shifted east against the tea-stall wall so the
  // entrance space beside it is bigger: bottle shelves behind (north) and
  // glazed pastry cases facing front.
  const g = group(root, 1.07, 0, 0);
  box(g, 5.18, 3.55, .18, m.woodDark, 0, 1.775, 6.55);
  // Hall side is a finished slatted back, never a bare dark panel.
  for (let i = 0; i < 26; i += 1) box(g, .05, 3.45, .05, m.woodSlat, -2.5 + i * .2, 1.72, 6.44);
  box(g, 5.18, .05, .07, m.led, 0, 2.79, 6.42);
  for (const y of [.72, 1.35, 1.98, 2.61, 3.24]) {
    box(g, 5.1, .065, .54, m.honey, 0, y, 6.76);
    box(g, 5.0, .025, .025, m.led, 0, y + .04, 7.05);
  }
  for (const x of [-2.51, -1.28, 0, 1.28, 2.51]) box(g, .07, 3.5, .55, m.woodDark, x, 1.75, 6.76);
  let bottleIndex = 0;
  for (const y of [.77, 1.4, 2.03, 2.66, 3.29]) {
    for (let i = 0; i < 24; i += 1) {
      const x = -2.36 + i * .201;
      if (x > -.8 && x < .8) continue;
      createBottle(g, m, x, y, 7.0, bottleIndex++, .72 + (i % 3) * .07);
    }
  }
  // Blue-lit refrigerator in the centre of the bottle wall.
  box(g, 1.42, 2.18, .63, m.black, 0, 1.35, 6.72, .035);
  const fridgeGlow = new THREE.MeshStandardMaterial({ color: '#1d4a5e', emissive: '#0f6a8f', emissiveIntensity: .55, roughness: .5 });
  box(g, 1.24, 1.94, .035, fridgeGlow, 0, 1.37, 7.06);
  for (const x of [-.42, .42]) box(g, .025, 1.94, .025, m.metal, x, 1.37, 7.14);
  for (const y of [.65, 1.1, 1.55, 2.0]) {
    box(g, 1.18, .035, .4, m.metal, 0, y, 7.09);
    for (let i = 0; i < 6; i += 1) createBottle(g, m, -.48 + i * .19, y + .03, 7.12, i + Math.round(y * 4), .52);
  }
  box(g, 1.24, .035, .06, m.led, 0, 2.28, 7.19);
  box(g, 1.24, 1.96, .025, m.glass, 0, 1.37, 7.31);
  box(g, .035, 1.15, .04, m.metal, .53, 1.4, 7.34);
  box(g, 1.5, 1.11, .5, m.woodDark, 0, 2.995, 6.72);
  for (let i = 0; i < 3; i += 1) {
    const displayCase = createDisplayCase(movables, m, -0.51 + i * 1.58, 7.9, 1.82, i);
    displayCase.name = 'Bakery case';
  }
  for (const x of [-1.58, 0, 1.58]) createPendant(g, m, x, 8.6, 2.52, true);
  // Bakery staff behind the cases, a customer and kid in front.
  const bakeryStaff = createPerson(movables, m, -0.43, 7.18, { rotationY: Math.PI, shirt: 7 });
  bakeryStaff.name = 'Bakery staff';
  const bakeryCustomer = createPerson(movables, m, 2.27, 9.0, { shirt: 2 });
  bakeryCustomer.name = 'Customer';
  const bakeryKid = createPerson(movables, m, 2.92, 9.05, { scale: .62, shirt: 4 });
  bakeryKid.name = 'Kid';
}

function buildTeaStall(root, m, movables) {
  // Tea stall in the right bay of the front strip: full cream back wall to
  // the roof, equipment bench in front of it, serving counter facing south.
  // Full cream back wall to the roof, with a staff door at its east end
  // opening into the kitchen behind (closed leaf).
  box(root, 1.8, 3.55, .12, m.creamLight, 4.55, 1.775, 6.3);
  box(root, 1.0, 1.35, .12, m.creamLight, 5.95, 2.875, 6.3);
  box(root, .1, 3.55, .12, m.creamLight, 6.5, 1.775, 6.3);
  const teaBackDoor = group(root, 6.45, 0, 6.3);
  box(teaBackDoor, 1.0, 2.2, .045, m.wood, -0.5, 1.1, 0, .01);
  box(teaBackDoor, .9, .06, .055, m.brass, -0.5, 2.0, 0);
  cylinder(teaBackDoor, .018, .018, .42, m.black, -0.88, 1.05, .06, 10);

  // Equipment bench under the shelf, east of the bakery partition.
  box(root, 2.62, .92, .64, m.stone, 5.1, .46, 6.68, .025);
  box(root, 2.7, .08, .7, m.honey, 5.1, .94, 6.68, .025);
  box(root, 2.55, .045, .035, m.led, 5.1, .14, 7.02);
  createCoffeeMachine(root, m, 4.7, .98, 6.68);
  for (let i = 0; i < 4; i += 1) {
    cylinder(root, .09, .065, .15, m.white, 5.75 + (i % 2) * .22, 1.08 + Math.floor(i / 2) * .15, 6.72, 16);
  }
  box(root, 1.82, .06, .4, m.honey, 4.69, 1.98, 6.42);
  for (const x of [4.1, 4.5, 4.9, 5.3]) createBottle(root, m, x, 2.03, 6.46, 2 + Math.round(x * 3), .72);

  // Serving counter with a textured stone front panel, LED-lit top and base.
  box(root, 2.7, .9, .8, m.stone, 5.1, .47, 7.65, .025);
  box(root, 2.66, .8, .03, m.stone, 5.1, .46, 8.07);
  box(root, 2.78, .09, .88, m.honey, 5.1, .96, 7.65, .025);
  box(root, 2.55, .045, .035, m.led, 5.1, .14, 8.08);
  box(root, 2.66, .03, .02, m.led, 5.1, .9, 8.08);
  box(root, 1.1, .06, .5, m.woodDark, 5.1, 1.03, 7.65, .02);
  for (let i = 0; i < 6; i += 1) sphere(root, .085, m.pastries[i % 5], 4.2 + i * .22, 1.08, 7.57, [1, .7, 1]);
  // Tea cups on saucers: a row on the serving counter and two on the bench.
  const teaCup = (x, y, z) => {
    cylinder(root, .07, .05, .015, m.white, x, y + .008, z, 20);
    cylinder(root, .05, .034, .065, m.creamLight, x, y + .045, z, 20);
    cylinder(root, .043, .043, .008, m.coffee, x, y + .075, z, 20);
    const handle = new THREE.Mesh(new THREE.TorusGeometry(.027, .007, 8, 18, Math.PI), m.white);
    handle.position.set(x + .05, y + .045, z);
    handle.rotation.z = -Math.PI / 2;
    handle.castShadow = true;
    root.add(handle);
  };
  for (const x of [4.55, 4.95, 5.35]) teaCup(x, 1.06, 7.92);
  teaCup(5.35, .98, 6.85);
  teaCup(5.62, .98, 6.85);
  createPendant(root, m, 5.95, 7.6, 3.4, false);
  // Backlit sign board over the front opening, as in the reference photo:
  // tea glass, TEA & COFFEE words, and a coffee cup on a saucer.
  box(root, 3.3, 1.0, .08, m.black, 5.15, 2.88, 8.32, .01);
  plane(root, 3.2, .9, m.teaBoard, 5.15, 2.88, 8.37);

  // Cream wall pier between bakery and tea stall, with a round brass disc
  // and a black-framed glass door into the kitchen behind, as in the photo.
  box(root, .22, 3.55, .14, m.creamLight, 2.81, 1.775, 6.09);
  box(root, .18, 3.55, .14, m.creamLight, 3.81, 1.775, 6.09);
  box(root, .8, 1.35, .14, m.creamLight, 3.32, 2.875, 6.09);
  cylinder(root, .13, .13, .03, m.brass, 2.81, 1.85, 6.18, 24).rotation.x = Math.PI / 2;
  // Tea stall doorway in the strip wall is open (door leaf removed).
  // Tea stall staff behind the counter and a customer in front.
  const teaStaff = createPerson(movables, m, 5.35, 7.12, { rotationY: Math.PI, shirt: 7 });
  teaStaff.name = 'Tea stall staff';
  const teaCustomer = createPerson(movables, m, 4.6, 8.75, { shirt: 3 });
  teaCustomer.name = 'Customer';
  // Cream wall pier between the bakery cases and the tea counter at the front.
  box(root, .4, 3.55, .3, m.creamLight, 3.55, 1.775, 8.15);
  cylinder(root, .13, .13, .03, m.brass, 3.55, 1.85, 8.32, 24).rotation.x = Math.PI / 2;
  // Partition wall between bakery and tea stall, from the strip-line door
  // south to the front pier, with a closed door between the staff areas.
  box(root, .12, 3.55, 1.21, m.creamLight, 3.72, 1.775, 6.695);
  box(root, .12, 1.35, .7, m.creamLight, 3.72, 2.875, 7.65);
  const bakeryTeaDoor = group(root, 3.72, 0, 7.3);
  box(bakeryTeaDoor, .045, 2.2, .7, m.wood, 0, 1.1, 0.35, .01);
  box(bakeryTeaDoor, .055, .06, .62, m.brass, 0, 2.0, 0.35);
  cylinder(bakeryTeaDoor, .018, .018, .42, m.black, -0.06, 1.05, 0.58, 10);
}

function buildWaitingStore(root, m, movables) {
  // Open waiting seating west of the store room (walls removed), with the
  // store room itself still enclosed on its south and east sides. The store
  // room sits 2 m east of its original position, against the kitchen
  // partition, giving the dining hall more width.
  const s = group(root, 2.0, 0, 0);
  // Store room walls run full height to the roof (3.55 m).
  box(s, 2.2, 3.55, .08, m.woodDark, 0.55, 1.775, 6.05);
  box(s, .08, 3.55, 2.0, m.woodDark, 1.56, 1.775, 4.3);
  // West and north walls enclose the store room (north wall beside its door).
  box(s, .08, 3.55, 2.79, m.woodDark, -0.55, 1.775, 4.695);
  box(s, .75, 3.55, .08, m.woodDark, -0.175, 1.775, 3.3);
  box(s, .08, 3.55, .19, m.woodDark, 1.56, 1.775, 5.995);
  box(s, 1.32, 1.35, .08, m.woodDark, 0.86, 2.875, 3.3);
  box(s, 2.2, .07, .09, m.brass, 0.55, 3.5, 6.05);
  // L-shaped corner sofa with its back against the store room west wall:
  // one run faces west toward the cash counter, the other north toward
  // the dining area.
  const sofa = createCornerSofa(movables, m, 0.86, 5.89, Math.PI / 2);
  sofa.scale.set(1.3, 1.18, 1.3);
  sofa.name = 'Corner sofa';
  // Store shelves with sacks and crates.
  for (const y of [0.55, 1.05, 1.55]) box(s, 1.9, .05, .35, m.honey, 0.55, y, 5.82);
  for (let i = 0; i < 4; i += 1) box(s, .28, .4, .3, m.pastries[i % 5], -0.2 + i * .32, 1.28, 5.82, .03);
  for (let i = 0; i < 3; i += 1) box(s, .3, .34, .3, m.wood, -0.1 + i * .36, 0.78, 5.82, .02);
  box(s, .42, .5, .4, m.woodDark, 1.15, .28, 4.6, .02);
  box(s, .36, .42, .36, m.pastries[2], 1.15, .76, 4.6, .02);
  // Shelf unit along the divider inside the store room.
  box(s, .04, 1.9, 1.8, m.woodDark, -0.47, .95, 4.7);
  for (const y of [.55, 1.05, 1.55]) box(s, .34, .05, 1.7, m.honey, -0.32, y, 4.7);
  for (const z of [3.85, 5.55]) box(s, .3, 1.9, .05, m.woodDark, -0.32, .95, z);
  for (let i = 0; i < 3; i += 1) box(s, .24, .34, .24, m.pastries[i % 5], -0.32, 1.25, 4.15 + i * .55, .02);
  for (let i = 0; i < 3; i += 1) box(s, .26, .3, .26, m.wood, -0.32, .72, 4.2 + i * .5, .02);
  // Store room door, ajar into the hall.
  const storeDoor = group(s, 1.52, 0, 3.3);
  box(storeDoor, 1.3, 2.1, .045, m.wood, -0.65, 1.05, 0, .01);
  box(storeDoor, 1.3, .07, .055, m.wood, -0.65, 2.12, 0);
  box(storeDoor, 1.3, .07, .055, m.wood, -0.65, .06, 0);
  box(storeDoor, .06, 2.2, .055, m.wood, -1.27, 1.1, 0);
  box(storeDoor, .06, 2.2, .055, m.wood, -0.03, 1.1, 0);
  cylinder(storeDoor, .018, .018, .4, m.black, -1.18, 1.05, -.06, 10);
  plane(storeDoor, .85, .3, m.storeBoard, -0.65, 1.65, -0.035).rotation.y = Math.PI;
  addPoint(s, '#ffe2b8', 12, 6, 0.25, 2.5, 5.0);
}

function buildKitchen(root, m) {
  // Kitchen on the right, behind a full-height partition with a door near
  // the front end. Range along the east wall, prep table in the middle,
  // sink counter at the front-east corner, pass shelf by the door.
  box(root, .14, 3.55, 3.58, m.plaster, KITCHEN_X, 1.775, -3.69);
  box(root, .14, 1.35, .9, m.plaster, KITCHEN_X, 2.875, -1.45);
  box(root, .14, 3.55, 1.0, m.plaster, KITCHEN_X, 1.775, -0.5);
  // Mid-partition door between kitchen and dining hall (closed leaf).
  const midDoor = group(root, KITCHEN_X, 0, -1.0);
  box(midDoor, .045, 2.2, .9, m.wood, 0, 1.1, -0.45, .01);
  box(midDoor, .055, .06, .8, m.brass, 0, 2.0, -0.45);
  cylinder(midDoor, .018, .018, .42, m.black, -.06, 1.05, -0.82, 10);
  box(root, .14, 3.55, 2.7, m.plaster, KITCHEN_X, 1.775, 2.95);
  box(root, .14, 3.55, .19, m.plaster, KITCHEN_X, 1.775, 5.995);
  box(root, .14, 1.35, .65, m.plaster, KITCHEN_X, 2.875, 5.6);
  // Wooden kitchen door in the partition mid-hall gap (closed leaf under
  // the header), with the STAFF ONLY board on its dining-hall face.
  box(root, .14, 1.35, 1.6, m.plaster, KITCHEN_X, 2.875, 0.8);
  const midWindowDoor = group(root, KITCHEN_X, 0, 1.6);
  box(midWindowDoor, .045, 2.2, 1.55, m.wood, 0, 1.1, -0.775, .01);
  box(midWindowDoor, .055, 2.2, .06, m.wood, 0, 1.1, -0.05);
  box(midWindowDoor, .055, 2.2, .06, m.wood, 0, 1.1, -1.5);
  box(midWindowDoor, .055, .07, 1.55, m.wood, 0, 2.16, -0.775);
  box(midWindowDoor, .055, .07, 1.55, m.wood, 0, .06, -0.775);
  cylinder(midWindowDoor, .018, .018, .42, m.black, -.06, 1.05, -1.4, 10);
  plane(midWindowDoor, .85, .3, m.staffOnlyBoard, -0.04, 1.65, -0.775).rotation.y = -Math.PI / 2;
  plane(root, .9, .3, m.kitchenBoard, KITCHEN_X - .09, 2.9, 0.8).rotation.y = -Math.PI / 2;
  // Kitchen door at the south end of the partition (closed leaf).
  const southDoor = group(root, KITCHEN_X, 0, 5.3);
  box(southDoor, .045, 2.2, .95, m.wood, 0, 1.1, -0.475, .01);
  box(southDoor, .055, .06, .85, m.brass, 0, 2.0, -0.475);
  cylinder(southDoor, .018, .018, .42, m.black, -.06, 1.05, -0.85, 10);
  // Doorway between the store room and kitchen in the partition is open
  // (door leaf removed).

  // Cooking range and extraction hood on the east wall.
  box(root, .72, .88, 6.4, m.metal, 6.22, .44, -1.0, .02);
  box(root, .78, .06, 6.5, m.black, 6.22, .91, -1.0);
  for (const z of [-3.6, -2.2, -0.8, 0.6, 1.8]) {
    cylinder(root, .17, .17, .03, m.black, 6.22, .955, z, 20);
  }
  for (const z of [-3.6, -2.2, -0.8, 0.6, 1.8]) {
    cylinder(root, .23, .2, .2, m.metal, 6.22, 1.07, z, 20);
    sphere(root, .2, m.metal, 6.22, 1.19, z, [1, .35, 1]);
  }
  // Tiled backsplash, spice shelf with jars, and gas cylinders by the range.
  box(root, .03, 1.2, 6.4, m.stone, 6.635, 1.54, -1.0);
  box(root, .25, .04, 3.0, m.metal, 6.48, 1.45, -1.0);
  for (let i = 0; i < 8; i += 1) cylinder(root, .05, .05, .13, m.pastries[i % 5], 6.48, 1.54, -2.2 + i * .34, 12);
  for (const [gz, gm] of [[2.55, m.red], [2.95, m.coffee]]) {
    cylinder(root, .18, .18, .55, gm, 6.35, .28, gz, 16);
    cylinder(root, .05, .05, .1, m.metal, 6.35, .6, gz, 10);
  }
  box(root, .9, .5, 6.5, m.metal, 6.15, 2.25, -1.0, .02);
  box(root, .5, 1.15, .6, m.metal, 6.3, 3.05, -1.0);

  // Central prep table with boards and ingredient bowls (shifted east with
  // the narrower kitchen so it clears the moved partition).
  box(root, 1.5, .88, 1.4, m.metal, 4.6, .45, -2.0, .02);
  box(root, 1.58, .06, 1.48, m.stone, 4.6, .92, -2.0);
  box(root, .6, .03, .4, m.honey, 4.35, .97, -2.3, .01);
  box(root, .5, .03, .35, m.honey, 4.9, .97, -1.7, .01);
  for (let i = 0; i < 4; i += 1) {
    sphere(root, .11, m.pastries[i % 5], 4.15 + (i % 2) * .5, 1.03, -2.35 + Math.floor(i / 2) * .55, [1, .6, 1]);
  }
  box(root, .18, .3, .12, m.woodDark, 5.15, 1.1, -2.45, .015);
  // Hanging utensil rail over the prep table.
  rod(root, [4.6, 2.05, -2.6], [4.6, 2.05, -1.4], .015, m.metal, 8);
  for (const z of [-2.3, -2.0, -1.7]) {
    rod(root, [4.6, 2.05, z], [4.6, 1.72, z], .012, m.metal, 8);
    sphere(root, .04, m.metal, 4.6, 1.68, z, [1, .6, 1]);
  }

  // Sink counter, front-east corner.
  box(root, 1.0, .88, 2.5, m.stone, 6.1, .44, 4.65, .02);
  box(root, 1.06, .06, 2.56, m.metal, 6.1, .91, 4.65);
  for (const z of [4.15, 5.15]) {
    box(root, .55, .1, .7, m.black, 6.05, .93, z);
    cylinder(root, .022, .022, .3, m.metal, 6.45, 1.08, z, 10);
    rod(root, [6.45, 1.22, z], [6.18, 1.22, z], .016, m.metal, 8);
  }

  // Fridge units against the east wall at the back of the kitchen.
  box(root, .8, 1.9, .7, m.metal, 6.2, .95, -6.05, .03);
  box(root, .8, 1.9, .7, m.white, 5.3, .95, -6.05, .03);
  box(root, .03, .5, .05, m.black, 5.82, 1.15, -6.05);

}

function buildLabour(root, m) {
  // Labour rest area across the back strip: beds along the back wall (west),
  // lockers and a bench to the east, door in the partition near the kitchen.
  box(root, 3.46, 3.55, .14, m.plaster, -5.13, 1.775, LABOUR_Z);
  box(root, 9.46, 3.55, .14, m.plaster, 2.13, 1.775, LABOUR_Z);
  const labourDoor = group(root, -3.4, 0, LABOUR_Z);
  box(labourDoor, .8, 2.2, .045, m.wood, 0.4, 1.1, 0, .01);
  box(labourDoor, .7, .06, .055, m.brass, 0.4, 2.0, 0);
  cylinder(labourDoor, .018, .018, .42, m.black, 0.68, 1.05, .06, 10);
  for (const x of [-5.5, -3.9, -2.3]) {
    box(root, 1.9, .35, .95, m.woodDark, x, .2, -8.55, .015);
    box(root, 1.85, .18, .9, m.creamLight, x, .47, -8.55, .03);
    box(root, .45, .12, .6, m.white, x - .65, .6, -8.55, .03);
    box(root, .95, .06, .92, m.green, x + .42, .58, -8.55, .015);
  }
  for (let i = 0; i < 4; i += 1) {
    box(root, .5, 1.9, .45, m.metal, 3.2 + i * .65, .95, -8.85, .015);
    box(root, .04, .18, .03, m.black, 3.2 + i * .65, 1.25, -8.61);
  }
  box(root, 2.2, .45, .4, m.honey, 4.15, .23, -8.15, .02);
  box(root, .9, .06, .5, m.woodDark, 0.5, .75, -8.6, .015);
  box(root, .06, .72, .44, m.woodDark, 0.15, .38, -8.6);
  box(root, .06, .72, .44, m.woodDark, 0.85, .38, -8.6);
  addPoint(root, '#ffe2b8', 16, 8, -1, 2.9, -8.1);
  addPoint(root, '#ffe2b8', 14, 8, 4.5, 2.9, -8.1);
}

function buildDining(root, m, movables) {
  // Left wall: olive wainscot, patterned upper wall, a continuous brass light line.
  box(root, .045, 1.3, 15.7, m.green, -6.62, .68, 1.15);
  box(root, .05, .065, 15.7, m.gold, -6.59, 1.36, 1.15);
  box(root, .045, .025, 15.66, m.led, -6.56, 1.42, 1.15);
  plane(root, 15.7, 2.05, m.wallpaper, -6.63, 2.42, 1.15).rotation.y = Math.PI / 2;
  box(root, .08, .12, 15.7, m.creamLight, -6.58, 3.47, 1.15);
  const features = [
    ['frame', -5.4, 0], ['ornament', -3.9], ['frame', -2.4, 1], ['ornament', -0.9], ['frame', 0.6, 2],
  ];
  for (const [type, z, kind = 0] of features) {
    const feature = type === 'frame' ? createFoodFrame(movables, m, kind, 1.05, .8) : createOrnamentalFrame(movables, m, .5, 1.05);
    feature.position.set(-6.51, 2.32, z);
    feature.rotation.y = Math.PI / 2;
    feature.name = type === 'frame' ? 'Photo frame' : 'Ornamental panel';
    feature.userData.keepY = 2.32;
  }
  // North wall (labour partition, hall side) and east wall (kitchen
  // partition, hall side) get the same wallpaper-over-green treatment.
  box(root, 8.25, 1.3, .045, m.green, -2.545, .68, -5.3875);
  box(root, 8.25, .065, .05, m.gold, -2.545, 1.36, -5.385);
  box(root, 8.25, .025, .045, m.led, -2.545, 1.42, -5.385);
  plane(root, 8.25, 2.05, m.wallpaper, -2.545, 2.42, -5.4);
  // South segment runs to the kitchen doorway; the north segment stops at
  // the store room's south wall so the treatment never runs inside the store.
  for (const [len, cz] of [[5.43, -2.765], [1.65, 2.475]]) {
    box(root, .045, 1.3, len, m.green, 3.5575, .68, cz);
    box(root, .05, .065, len, m.gold, 3.555, 1.36, cz);
    box(root, .045, .025, len, m.led, 3.555, 1.42, cz);
    plane(root, len, 2.05, m.wallpaper, 3.55, 2.42, cz).rotation.y = -Math.PI / 2;
  }
  const northFrame = (kind, x) => {
    const f = createFoodFrame(movables, m, kind, 1.05, .8);
    f.position.set(x, 2.32, -5.33);
    f.name = 'Photo frame';
    f.userData.keepY = 2.32;
  };
  northFrame(2, -3.6); northFrame(3, -0.2);
  const northOrn = createOrnamentalFrame(movables, m, .5, 1.05);
  northOrn.position.set(-1.9, 2.32, -5.35);
  northOrn.name = 'Ornamental panel';
  northOrn.userData.keepY = 2.32;
  const eastFrame = (kind, z) => {
    const f = createFoodFrame(movables, m, kind, 1.05, .8);
    f.position.set(3.5, 2.32, z); f.rotation.y = -Math.PI / 2;
    f.name = 'Photo frame';
    f.userData.keepY = 2.32;
  };
  eastFrame(1, -3.2);
  const eastOrn = createOrnamentalFrame(movables, m, .5, 1.05);
  eastOrn.position.set(3.52, 2.32, -1.9); eastOrn.rotation.y = -Math.PI / 2;
  eastOrn.name = 'Ornamental panel';
  eastOrn.userData.keepY = 2.32;
  const eastOrn2 = createOrnamentalFrame(movables, m, .5, 1.05);
  eastOrn2.position.set(3.46, 2.32, 4.7); eastOrn2.rotation.y = -Math.PI / 2;
  eastOrn2.name = 'Ornamental panel';
  eastOrn2.userData.keepY = 2.32;
  // Back wall uses the darker timber language of the exterior (labour strip).
  box(root, WIDTH - .3, 3.35, .06, m.wood, 0, 1.7, BACK_Z + .22);
  for (let i = 0; i < 62; i += 1) box(root, .045, 3.25, .05, m.woodSlat, -6.55 + i * .214, 1.7, BACK_Z + .28);
  // Hanging plants on the hall side of the labour partition, over the buffet.
  for (const x of [-2.4, -1.2, 0]) {
    createPlant(root, m, x, 2.62, LABOUR_Z + .19, .45, false, Math.round(x * 10));
    rod(root, [x, 3.5, LABOUR_Z + .17], [x, 3.12, LABOUR_Z + .17], .01, m.brass);
  }
  // Far-end buffet with chafing dishes against the labour partition.
  createBuffet(root, m, -1.2, -5.95);
  const diningSets = DINING_TABLES.map(({ x, z }, index) => {
    const set = createDiningSet(movables, m, x, z, index);
    set.name = 'Dining set';
    return set;
  });
  for (const { x, z } of DINING_TABLES) createPendant(root, m, x, z, 3.52, false);
  // Seated diners (including two kids) ride along with their dining set.
  const seatedPeople = [
    [0, 'S', 1, 0], [0, 'N', 1, 1], [1, 'S', 1, 2], [2, 'N', 1, 3],
    [3, 'S', 1, 1], [4, 'S', .62, 4], [4, 'N', .62, 5], [5, 'S', 1, 2],
  ];
  for (const [ti, side, sc, ci] of seatedPeople) {
    const chairX = ti % 2 ? .3 : -.3;
    const chairZ = side === 'S' ? .58 : -.58;
    const diner = createPerson(diningSets[ti], m, chairX, chairZ, { seated: true, scale: sc, rotationY: side === 'S' ? 0 : Math.PI, shirt: ci });
    diner.name = sc < 1 ? 'Kid' : 'Diner';
  }
  const server1 = createPerson(movables, m, -3.1, 2.35, { rotationY: -Math.PI / 2, tray: true, shirt: 6 });
  server1.name = 'Server';
  const server2 = createPerson(movables, m, 0.85, 0.8, { rotationY: -Math.PI / 2, tray: true, shirt: 6 });
  server2.name = 'Server';
  createFan(root, m, -4.4, -3.2);
  createFan(root, m, -1.2, -0.8);
  createFan(root, m, 0.6, -4.6);
  createFan(root, m, 4.2, -2.0);
  for (const x of [-5.8, -3.4, 0, 3.4, 5.8]) {
    for (const z of [-8, -4, 0, 4, 8]) {
      cylinder(root, .105, .105, .018, m.bulb, x, 3.52, z, 20);
      cylinder(root, .13, .13, .025, m.brass, x, 3.545, z, 20);
    }
  }
  addPoint(root, '#ffd59a', 26, 9, -3.5, 2.62, -2.5);
  addPoint(root, '#ffd59a', 25, 9, 0, 2.58, -1.5);
}

function buildEntranceWall(root, m) {
  // Cream wall closing the strip line between store room and tea stall;
  // the tea door beside it is the passage into the front strip. The west
  // entrance wall is removed: the foyer opens straight into the hall.
  box(root, 1.05, 3.55, .12, m.creamLight, 2.175, 1.775, 6.09);
}

function buildCafeTables(movables, m) {
  // Three standing-height round cafe tables in a triangle in the foyer.
  for (const [x, z] of [[-6.0, 7.3], [-5.15, 7.3], [-5.55, 8.35]]) {
    const table = group(movables, x, 0, z);
    table.name = 'Café table';
    cylinder(table, .45, .45, .05, m.wood, 0, 1.05, 0, 24);
    cylinder(table, .05, .05, 1.0, m.black, 0, .52, 0, 12);
    cylinder(table, .28, .3, .04, m.black, 0, .02, 0, 20);
    createPlant(table, m, 0, 1.08, 0, .16, true, 400 + Math.round(x * 10 + z));
  }
}

function buildFrontPlanters(movables, m) {
  for (const [x, z, s, seed] of [[-6.5, 8.95, .9, 201], [6.31, 8.81, .8, 203], [-1.65, 8.72, .65, 205], [3.79, 8.72, .65, 206]]) {
    createPlant(movables, m, x, 0, z, s, true, seed).name = 'Plant';
  }
}

export function createRestaurant(materials) {
  const root = new THREE.Group();
  root.name = 'SK_Paradise_Restaurant';
  const movables = new THREE.Group();
  movables.name = 'MovableObjects';
  buildShell(root, materials);
  buildCash(root, materials, movables);
  buildHandWash(root, materials);
  buildBakery(root, materials, movables);
  buildTeaStall(root, materials, movables);
  buildEntranceWall(root, materials);
  buildWaitingStore(root, materials, movables);
  buildKitchen(root, materials);
  buildLabour(root, materials);
  buildDining(root, materials, movables);
  addPoint(root, '#ffd0a0', 28, 8, 4.3, 2.9, -0.5);
  addPoint(root, '#ffbd69', 42, 9, 0, 2.92, 7.4);
  addPoint(root, '#ffbd69', 36, 7, -4.6, 2.98, 5.2);
  addPoint(root, '#ffc472', 40, 8, 5.1, 2.7, 8.8);
  addPoint(root, '#ffd9a0', 14, 5.5, -5.4, 2.7, 4.45);
  addPoint(root, '#ffe2b8', 18, 7.5, -5.0, 2.8, 8.6);
  buildFrontPlanters(movables, materials);
  buildCafeTables(movables, materials);
  for (const child of movables.children) child.userData.movable = true;
  mergeStatic(root);
  const fans = [];
  root.traverse((object) => { if (object.userData.fanBlades) fans.push(object); });
  return { root, fans, movables };
}
