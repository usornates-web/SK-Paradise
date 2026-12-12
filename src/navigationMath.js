import { EXTERIOR_Y, FLOOR_Y, WORLD_BOUNDS, WIDTH, DEPTH } from './scene/layout.js';

export function collidesAt(point, colliders, radius = 0.28) {
  return colliders.some((c) =>
    point.x > c.minX - radius && point.x < c.maxX + radius &&
    point.z > c.minZ - radius && point.z < c.maxZ + radius,
  );
}

export function clampToWorld(point) {
  return {
    x: Math.min(WORLD_BOUNDS.maxX, Math.max(WORLD_BOUNDS.minX, point.x)),
    z: Math.min(WORLD_BOUNDS.maxZ, Math.max(WORLD_BOUNDS.minZ, point.z)),
  };
}

export function moveWithCollisions(start, delta, colliders, radius = 0.28) {
  const distance = Math.hypot(delta.x, delta.z);
  const steps = Math.max(1, Math.ceil(distance / (radius * 0.45)));
  const step = { x: delta.x / steps, z: delta.z / steps };
  let point = clampToWorld({ x: start.x, z: start.z });

  for (let i = 0; i < steps; i += 1) {
    const withX = clampToWorld({ x: point.x + step.x, z: point.z });
    if (!collidesAt(withX, colliders, radius)) point = withX;
    const withZ = clampToWorld({ x: point.x, z: point.z + step.z });
    if (!collidesAt(withZ, colliders, radius)) point = withZ;
  }
  return point;
}

export function floorHeightAt(point) {
  const inside = Math.abs(point.x) < WIDTH / 2 + .25 && point.z > -DEPTH / 2 - .25 && point.z < DEPTH / 2 + .25;
  return inside ? FLOOR_Y : EXTERIOR_Y;
}

export function segmentIsClear(a, b, colliders, radius = 0.28, spacing = 0.12) {
  const length = Math.hypot(b.x - a.x, b.z - a.z);
  const steps = Math.max(1, Math.ceil(length / spacing));
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    if (collidesAt({ x: a.x + (b.x - a.x) * t, z: a.z + (b.z - a.z) * t }, colliders, radius)) return false;
  }
  return true;
}
