import * as THREE from 'three';
import { WORLD_BOUNDS } from './scene/layout.js';
import { floorHeightAt } from './navigationMath.js';

// Click-to-select / drag-to-move editor for furniture groups. Movable roots
// are direct children of the movables group (userData.movable). Dragging
// moves the selected root on the floor plane, clamped to the world bounds,
// and sitting it on the correct floor height (interior vs forecourt).
export class ObjectEditor {
  constructor(camera, domElement, scene, movables, callbacks = {}) {
    this.camera = camera;
    this.dom = domElement;
    this.scene = scene;
    this.root = movables;
    this.callbacks = callbacks;
    this.raycaster = new THREE.Raycaster();
    this.pointer = new THREE.Vector2();
    this.floorPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
    this.enabled = false;
    this.selected = null;
    this.dragging = false;
    this.helper = null;
    this.grabOffset = new THREE.Vector3();

    window.addEventListener('pointerdown', (event) => this.onDown(event), true);
    window.addEventListener('pointermove', (event) => this.onMove(event), true);
    window.addEventListener('pointerup', () => this.onUp(), true);
    window.addEventListener('keydown', (event) => {
      if (event.code === 'Escape' && this.selected) this.select(null);
    });
  }

  setEnabled(on) {
    this.enabled = on;
    if (!on) {
      this.dragging = false;
      this.select(null);
    }
    document.body.classList.toggle('editing', on);
  }

  setPointer(event) {
    const rect = this.dom.getBoundingClientRect();
    this.pointer.set(
      ((event.clientX - rect.left) / rect.width) * 2 - 1,
      -((event.clientY - rect.top) / rect.height) * 2 + 1,
    );
  }

  pick(event) {
    this.setPointer(event);
    this.raycaster.setFromCamera(this.pointer, this.camera);
    const hits = this.raycaster.intersectObject(this.root, true);
    if (!hits.length) return null;
    let node = hits[0].object;
    while (node && !node.userData.movable) node = node.parent;
    return node;
  }

  floorPoint(event) {
    this.setPointer(event);
    this.raycaster.setFromCamera(this.pointer, this.camera);
    const point = new THREE.Vector3();
    return this.raycaster.ray.intersectPlane(this.floorPlane, point) ? point : null;
  }

  onDown(event) {
    if (!this.enabled || event.target !== this.dom) return;
    if (event.pointerType === 'mouse' && event.button !== 0) return;
    const hit = this.pick(event);
    if (!hit) {
      this.select(null);
      return;
    }
    event.stopPropagation();
    event.preventDefault();
    this.select(hit);
    this.dragging = true;
    document.body.classList.add('dragging');
    const point = this.floorPoint(event);
    if (point) this.grabOffset.copy(hit.position).sub(point);
  }

  onMove(event) {
    if (!this.enabled || !this.dragging || !this.selected) return;
    const point = this.floorPoint(event);
    if (!point) return;
    this.moveSelectedTo(point.x + this.grabOffset.x, point.z + this.grabOffset.z);
  }

  onUp() {
    if (!this.dragging) return;
    this.dragging = false;
    document.body.classList.remove('dragging');
  }

  moveSelectedTo(x, z) {
    if (!this.selected) return false;
    const cx = THREE.MathUtils.clamp(x, WORLD_BOUNDS.minX + .4, WORLD_BOUNDS.maxX - .4);
    const cz = THREE.MathUtils.clamp(z, WORLD_BOUNDS.minZ + .4, WORLD_BOUNDS.maxZ - .4);
    const y = this.selected.userData.keepY ?? floorHeightAt({ x: cx, z: cz });
    this.selected.position.set(cx, y, cz);
    this.helper?.update();
    this.callbacks.onMove?.(this.selected);
    return true;
  }

  select(object) {
    this.selected = object;
    if (this.helper) {
      this.scene.remove(this.helper);
      this.helper.geometry.dispose();
      this.helper = null;
    }
    if (object) {
      this.helper = new THREE.BoxHelper(object, 0xffd68d);
      this.scene.add(this.helper);
    }
    this.callbacks.onSelect?.(object);
  }
}
