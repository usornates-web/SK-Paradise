import test from 'node:test';
import assert from 'node:assert/strict';
import { COLLIDERS, PLAYER_RADIUS, STOPS, TOUR_KEYS, EXTERIOR_Y, FLOOR_Y } from '../src/scene/layout.js';
import { collidesAt, floorHeightAt, moveWithCollisions, segmentIsClear } from '../src/navigationMath.js';

const point = ([x, , z]) => ({ x, z });

test('front entrance is open and service counters are solid', () => {
  assert.equal(collidesAt({ x: -5.1, z: 9.6 }, COLLIDERS, PLAYER_RADIUS), false);
  assert.equal(collidesAt({ x: 0, z: 7.9 }, COLLIDERS, PLAYER_RADIUS), true, 'bakery cases block');
  assert.equal(collidesAt({ x: 0, z: 9.4 }, COLLIDERS, PLAYER_RADIUS), false, 'customer aisle in front of the cases');
  assert.equal(collidesAt({ x: 5.1, z: 7.6 }, COLLIDERS, PLAYER_RADIUS), true, 'tea counter blocks');
  assert.equal(collidesAt({ x: -5.35, z: 4.45 }, COLLIDERS, PLAYER_RADIUS), true, 'cash counter blocks');
  assert.equal(collidesAt({ x: -6.13, z: 4.45 }, COLLIDERS, PLAYER_RADIUS), false, 'staff corridor behind the cash counter');
  assert.equal(collidesAt({ x: -6.2, z: 6.03 }, COLLIDERS, PLAYER_RADIUS), true, 'cash glass south panel blocks');
  assert.equal(collidesAt({ x: -5.5, z: 6.03 }, COLLIDERS, PLAYER_RADIUS), true, 'plain cash glass blocks');
  assert.equal(collidesAt({ x: -5.5, z: 6.4 }, COLLIDERS, PLAYER_RADIUS), false, 'approach south of the cash doorway is open');
  assert.equal(collidesAt({ x: -5.7, z: 2.87 }, COLLIDERS, PLAYER_RADIUS), true, 'cash glass north panel blocks');
  assert.equal(collidesAt({ x: 4.6, z: -2 }, COLLIDERS, PLAYER_RADIUS), true, 'kitchen prep table blocks');
  assert.equal(collidesAt({ x: 3.65, z: 4.8 }, COLLIDERS, PLAYER_RADIUS), true, 'closed kitchen door blocks');
  assert.equal(collidesAt({ x: 3.72, z: 7.2 }, COLLIDERS, PLAYER_RADIUS), true, 'bakery tea partition blocks');
  assert.equal(collidesAt({ x: 3.72, z: 7.65 }, COLLIDERS, PLAYER_RADIUS), true, 'bakery tea door blocks');
  assert.equal(collidesAt({ x: 3.58, z: 4.9 }, COLLIDERS, PLAYER_RADIUS), true, 'store east wall blocks');
  assert.equal(collidesAt({ x: -1.0, z: 3.3 }, COLLIDERS, PLAYER_RADIUS), false, 'waiting walls removed, passage open');
  assert.equal(collidesAt({ x: -1.2, z: -6.3 }, COLLIDERS, PLAYER_RADIUS), true, 'buffet blocks');
  assert.equal(collidesAt({ x: 2.81, z: 6.09 }, COLLIDERS, PLAYER_RADIUS), true, 'tea wall pier blocks');
  assert.equal(collidesAt({ x: 3.15, z: 5.5 }, COLLIDERS, PLAYER_RADIUS), false, 'tea stall doorway approach open, door removed');
  assert.equal(collidesAt({ x: 5.95, z: 6.3 }, COLLIDERS, PLAYER_RADIUS), true, 'closed tea kitchen door blocks');
  assert.equal(collidesAt({ x: -4, z: -8.55 }, COLLIDERS, PLAYER_RADIUS), true, 'labour beds block');
  assert.equal(collidesAt({ x: 3.65, z: 0.8 }, COLLIDERS, PLAYER_RADIUS), true, 'wooden kitchen door blocks');
  assert.equal(collidesAt({ x: -5.15, z: 7.3 }, COLLIDERS, PLAYER_RADIUS), true, 'cafe table blocks');
  assert.equal(collidesAt({ x: 2.17, z: 6.09 }, COLLIDERS, PLAYER_RADIUS), true, 'strip wall blocks');
  assert.equal(collidesAt({ x: 1.67, z: 4.7 }, COLLIDERS, PLAYER_RADIUS), true, 'store shelves block');
  assert.equal(collidesAt({ x: 1.45, z: 3.45 }, COLLIDERS, PLAYER_RADIUS), true, 'store west wall blocks');
  assert.equal(collidesAt({ x: -4.3, z: 6.09 }, COLLIDERS, PLAYER_RADIUS), false, 'entrance wall removed, passage open');
  assert.equal(collidesAt({ x: 3.55, z: 8.15 }, COLLIDERS, PLAYER_RADIUS), true, 'bakery tea wall blocks');
  assert.equal(collidesAt({ x: -4.05, z: 6.09 }, COLLIDERS, PLAYER_RADIUS), false, 'entrance doorway slot is passable');
  assert.equal(collidesAt({ x: -3.0, z: -5.48 }, COLLIDERS, PLAYER_RADIUS), true, 'closed labour door blocks');
  assert.equal(collidesAt({ x: 3.65, z: -1.45 }, COLLIDERS, PLAYER_RADIUS), true, 'closed mid kitchen door blocks');
  assert.equal(collidesAt({ x: -5.9, z: 1.2 }, COLLIDERS, PLAYER_RADIUS), true, 'hand wash basins block');
  assert.equal(collidesAt({ x: -5.2, z: 2.17 }, COLLIDERS, PLAYER_RADIUS), true, 'closed hand wash door blocks');
  assert.equal(collidesAt({ x: -5.93, z: 2.87 }, COLLIDERS, PLAYER_RADIUS), true, 'hand wash south wall blocks');
});

test('walls block inward motion and allow sliding along them', () => {
  const result = moveWithCollisions({ x: -6.2, z: 0 }, { x: -1, z: -0.5 }, COLLIDERS, PLAYER_RADIUS);
  assert.ok(result.x >= -6.42, `x escaped wall: ${result.x}`);
  assert.ok(result.z < 0, 'unblocked Z movement should continue');
  assert.equal(collidesAt(result, COLLIDERS, PLAYER_RADIUS), false);
});

test('large deltas cannot tunnel through a display counter', () => {
  const result = moveWithCollisions({ x: 0, z: 11 }, { x: 0, z: -4.5 }, COLLIDERS, PLAYER_RADIUS);
  assert.equal(collidesAt(result, COLLIDERS, PLAYER_RADIUS), false);
  assert.ok(result.z > 8.6, `tunnelled to ${result.z}`);
});

test('all named destination poses have clearance', () => {
  for (const stop of STOPS.filter((s) => !s.orbit)) {
    assert.equal(collidesAt(point(stop.position), COLLIDERS, PLAYER_RADIUS), false, stop.id);
  }
});

test('guided route stays clear through every consecutive segment', () => {
  for (let i = 1; i < TOUR_KEYS.length; i += 1) {
    const a = point(TOUR_KEYS[i - 1].position);
    const b = point(TOUR_KEYS[i].position);
    if (i === 1) continue; // exterior-to-approach is an elevated architectural reveal, not a walking segment.
    if (TOUR_KEYS[i].throughDoor || TOUR_KEYS[i - 1].throughDoor) continue; // doorway pass-throughs into hand wash / kitchen
    assert.ok(segmentIsClear(a, b, COLLIDERS, PLAYER_RADIUS), `${TOUR_KEYS[i - 1].id} -> ${TOUR_KEYS[i].id}`);
  }
});

test('interior plinth and exterior forecourt have separate floor heights', () => {
  assert.equal(floorHeightAt({ x: -5, z: 0 }), FLOOR_Y);
  assert.equal(floorHeightAt({ x: -5, z: 12 }), EXTERIOR_Y);
  assert.equal(floorHeightAt({ x: 10, z: 0 }), EXTERIOR_Y);
});
