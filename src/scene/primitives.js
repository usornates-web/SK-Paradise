import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export function box(parent, width, height, depth, material, x = 0, y = 0, z = 0, radius = 0) {
  const geometry = radius > 0
    ? new RoundedBoxGeometry(width, height, depth, 2, Math.min(radius, width / 2, height / 2, depth / 2))
    : new THREE.BoxGeometry(width, height, depth);
  const mesh = new THREE.Mesh(geometry, material);
  mesh.position.set(x, y, z);
  mesh.castShadow = !material.transparent;
  mesh.receiveShadow = !material.transparent;
  parent.add(mesh);
  return mesh;
}

export function cylinder(parent, top, bottom, height, material, x = 0, y = 0, z = 0, segments = 16) {
  const mesh = new THREE.Mesh(new THREE.CylinderGeometry(top, bottom, height, segments), material);
  mesh.position.set(x, y, z);
  mesh.castShadow = !material.transparent;
  mesh.receiveShadow = !material.transparent;
  parent.add(mesh);
  return mesh;
}

export function sphere(parent, radius, material, x = 0, y = 0, z = 0, scale = null, segments = 16) {
  const mesh = new THREE.Mesh(new THREE.SphereGeometry(radius, segments, Math.max(8, segments / 2)), material);
  mesh.position.set(x, y, z);
  if (scale) mesh.scale.set(...scale);
  mesh.castShadow = !material.transparent;
  mesh.receiveShadow = !material.transparent;
  parent.add(mesh);
  return mesh;
}

export function plane(parent, width, height, material, x = 0, y = 0, z = 0) {
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(width, height), material);
  mesh.position.set(x, y, z);
  mesh.receiveShadow = !material.transparent;
  parent.add(mesh);
  return mesh;
}

export function rod(parent, start, end, radius, material, segments = 10) {
  const a = new THREE.Vector3(...start), b = new THREE.Vector3(...end);
  const direction = b.clone().sub(a);
  const mesh = cylinder(parent, radius, radius, direction.length(), material, 0, 0, 0, segments);
  mesh.position.copy(a).add(b).multiplyScalar(.5);
  mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), direction.normalize());
  return mesh;
}

export function torus(parent, radius, tube, material, x = 0, y = 0, z = 0, arc = Math.PI * 2) {
  const mesh = new THREE.Mesh(new THREE.TorusGeometry(radius, tube, 10, 32, arc), material);
  mesh.position.set(x, y, z);
  mesh.castShadow = true;
  parent.add(mesh);
  return mesh;
}

export function group(parent, x = 0, y = 0, z = 0, rotationY = 0) {
  const result = new THREE.Group();
  result.position.set(x, y, z);
  result.rotation.y = rotationY;
  parent.add(result);
  return result;
}

function hasDynamicAncestor(object, root) {
  let current = object;
  while (current && current !== root) {
    if (current.userData.dynamic) return true;
    current = current.parent;
  }
  return false;
}

// Consolidate static opaque pieces by material. Collision and navigation never depend on these meshes.
export function mergeStatic(root) {
  root.updateMatrixWorld(true);
  const inverse = root.matrixWorld.clone().invert();
  const buckets = new Map();
  const originals = [];
  root.traverse((mesh) => {
    if (!mesh.isMesh || mesh.isInstancedMesh || Array.isArray(mesh.material) || mesh.material.transparent || hasDynamicAncestor(mesh, root)) return;
    const key = `${mesh.material.uuid}:${mesh.castShadow}:${mesh.receiveShadow}`;
    if (!buckets.has(key)) buckets.set(key, { material: mesh.material, geometries: [], cast: mesh.castShadow, receive: mesh.receiveShadow });
    let geometry = mesh.geometry.index ? mesh.geometry.toNonIndexed() : mesh.geometry.clone();
    geometry.applyMatrix4(new THREE.Matrix4().multiplyMatrices(inverse, mesh.matrixWorld));
    if (!geometry.attributes.normal) geometry.computeVertexNormals();
    if (!geometry.attributes.uv) geometry.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(geometry.attributes.position.count * 2), 2));
    for (const name of Object.keys(geometry.attributes)) {
      if (!['position', 'normal', 'uv'].includes(name)) geometry.deleteAttribute(name);
    }
    buckets.get(key).geometries.push(geometry);
    originals.push(mesh);
  });

  for (const bucket of buckets.values()) {
    if (bucket.geometries.length < 2) {
      bucket.geometries.forEach((g) => g.dispose());
      continue;
    }
    const mergedGeometry = mergeGeometries(bucket.geometries, false);
    bucket.geometries.forEach((g) => g.dispose());
    if (!mergedGeometry) continue;
    const merged = new THREE.Mesh(mergedGeometry, bucket.material);
    merged.castShadow = bucket.cast;
    merged.receiveShadow = bucket.receive;
    merged.name = `Merged_${bucket.material.name || bucket.material.uuid.slice(0, 8)}`;
    root.add(merged);
    bucket.merged = true;
  }

  for (const mesh of originals) {
    const key = `${mesh.material.uuid}:${mesh.castShadow}:${mesh.receiveShadow}`;
    if (buckets.get(key)?.merged) {
      mesh.removeFromParent();
      mesh.geometry.dispose();
    }
  }
}
