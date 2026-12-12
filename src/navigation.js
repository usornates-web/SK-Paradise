import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { COLLIDERS, EYE_HEIGHT, PLAYER_RADIUS, STOPS, TOUR_KEYS } from './scene/layout.js';
import { floorHeightAt, moveWithCollisions } from './navigationMath.js';

const clamp = THREE.MathUtils.clamp;
const ease = (t) => t * t * (3 - 2 * t);

export class Navigation {
  constructor(camera, domElement, fadeElement, callbacks = {}) {
    this.camera = camera;
    this.dom = domElement;
    this.fade = fadeElement;
    this.callbacks = callbacks;
    this.mode = 'orbit';
    this.activeStop = STOPS[0];
    this.keys = new Set();
    this.yaw = 0;
    this.pitch = 0;
    this.baseFov = STOPS[0].fov;
    this.aspect = window.innerWidth && window.innerHeight ? window.innerWidth / window.innerHeight : 1;
    this.dragging = false;
    this.touchInput = { x: 0, y: 0 };
    this.reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
    this.transition = null;
    this.tourRunning = false;
    this.tourIndex = 0;
    this.tourPhase = 'dwell';
    this.tourElapsed = 0;
    this.tourStartPosition = new THREE.Vector3();
    this.tourStartTarget = new THREE.Vector3();
    this.tourStartFov = 48;
    this.tourSpinStartYaw = 0;
    this.tourSpinPitch = 0;
    this.lookTarget = new THREE.Vector3(...STOPS[0].target);
    this.scratchTarget = new THREE.Vector3();

    this.controls = new OrbitControls(camera, domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = .065;
    this.controls.minDistance = 8;
    this.controls.maxDistance = 38;
    this.controls.maxPolarAngle = Math.PI / 2 - .035;
    this.controls.minPolarAngle = .18;
    this.controls.enablePan = true;
    this.controls.panSpeed = .55;
    this.controls.target.copy(this.lookTarget);
    this.applyStop(STOPS[0]);
    this.bindInputs();
  }

  bindInputs() {
    window.addEventListener('keydown', (event) => {
      if (/INPUT|TEXTAREA|SELECT/.test(event.target.tagName)) return;
      if (['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ShiftLeft', 'ShiftRight'].includes(event.code)) {
        if (this.mode === 'walk') event.preventDefault();
        this.keys.add(event.code);
      }
      if (event.code === 'Escape') {
        if (document.pointerLockElement) document.exitPointerLock();
        if (this.tourRunning) this.stopTour();
        else if (this.mode === 'walk') this.setMode('view');
      }
      if (/Digit[0-9]/.test(event.code) && !event.ctrlKey && !event.metaKey) {
        const digit = Number(event.code.slice(-1));
        const stop = STOPS[digit === 0 ? 9 : digit - 1];
        if (stop) this.goToStop(stop.id);
      }
    });
    window.addEventListener('keyup', (event) => this.keys.delete(event.code));
    window.addEventListener('blur', () => { this.keys.clear(); this.dragging = false; this.touchInput = { x: 0, y: 0 }; });
    document.addEventListener('visibilitychange', () => { this.keys.clear(); this.dragging = false; });

    this.dom.addEventListener('pointerdown', (event) => {
      if (!['view', 'walk'].includes(this.mode) || event.button !== 0) return;
      this.dragging = true;
      this.lastPointer = { x: event.clientX, y: event.clientY };
      this.dom.setPointerCapture?.(event.pointerId);
      if (this.mode === 'walk' && event.pointerType === 'mouse' && !document.pointerLockElement) {
        this.dom.requestPointerLock?.();
      }
    });
    this.dom.addEventListener('pointermove', (event) => {
      if (!['view', 'walk'].includes(this.mode)) return;
      if (document.pointerLockElement === this.dom) this.rotateLook(event.movementX, event.movementY);
      else if (this.dragging) {
        this.rotateLook(event.clientX - this.lastPointer.x, event.clientY - this.lastPointer.y);
        this.lastPointer = { x: event.clientX, y: event.clientY };
      }
    });
    const release = (event) => {
      this.dragging = false;
      if (event?.pointerId != null && this.dom.hasPointerCapture?.(event.pointerId)) this.dom.releasePointerCapture(event.pointerId);
    };
    this.dom.addEventListener('pointerup', release);
    this.dom.addEventListener('pointercancel', release);
    this.dom.addEventListener('lostpointercapture', () => { this.dragging = false; });
    this.dom.addEventListener('wheel', (event) => {
      if (this.mode !== 'view') return;
      event.preventDefault();
      this.baseFov = clamp(this.baseFov + Math.sign(event.deltaY) * 2, 44, 76);
      this.resize(this.aspect);
    }, { passive: false });
  }

  setupJoystick(element, knob) {
    const reset = () => {
      this.touchInput = { x: 0, y: 0 };
      knob.style.transform = 'translate(0px, 0px)';
    };
    const move = (event) => {
      const rect = element.getBoundingClientRect();
      let x = event.clientX - (rect.left + rect.width / 2);
      let y = event.clientY - (rect.top + 42);
      const length = Math.hypot(x, y);
      if (length > 34) { x *= 34 / length; y *= 34 / length; }
      this.touchInput = { x: x / 34, y: -y / 34 };
      knob.style.transform = `translate(${x}px, ${y}px)`;
    };
    element.addEventListener('pointerdown', (event) => {
      event.preventDefault(); event.stopPropagation();
      element.setPointerCapture(event.pointerId);
      move(event);
    });
    element.addEventListener('pointermove', (event) => {
      if (element.hasPointerCapture(event.pointerId)) { event.preventDefault(); move(event); }
    });
    element.addEventListener('pointerup', reset);
    element.addEventListener('pointercancel', reset);
    element.addEventListener('lostpointercapture', reset);
  }

  rotateLook(dx, dy) {
    this.yaw -= dx * .00225;
    this.pitch = clamp(this.pitch - dy * .00205, -1.18, 1.18);
    this.camera.rotation.set(this.pitch, this.yaw, 0, 'YXZ');
  }

  applyStop(stop) {
    this.activeStop = stop;
    this.baseFov = stop.fov;
    this.camera.position.set(...stop.position);
    this.lookTarget.set(...stop.target);
    this.camera.lookAt(this.lookTarget);
    this.camera.rotation.order = 'YXZ';
    this.yaw = this.camera.rotation.y;
    this.pitch = this.camera.rotation.x;
    this.controls.target.copy(this.lookTarget);
    const orbitLike = Boolean(stop.orbit || stop.orbit360);
    this.controls.minDistance = stop.orbit360 ? 1.2 : 8;
    this.controls.maxDistance = stop.orbit360 ? 14 : 38;
    this.controls.enabled = orbitLike;
    this.mode = orbitLike ? 'orbit' : 'view';
    this.resize(this.aspect);
    // OrbitControls clamps distance even while disabled; only let it write orbit poses.
    if (orbitLike) {
      // Portrait screens cannot fit the wide facade at the authored distance, so step back.
      if (stop.orbit && this.aspect < .85) {
        const offset = this.camera.position.clone().sub(this.lookTarget);
        const pulled = Math.min(offset.length() * 1.7, this.controls.maxDistance);
        this.camera.position.copy(this.lookTarget).add(offset.setLength(pulled));
      }
      this.controls.update();
    }
    this.callbacks.onStop?.(stop, STOPS.indexOf(stop));
    this.callbacks.onMode?.(this.mode);
  }

  goToStop(id, { instant = false, fromTour = false } = {}) {
    const stop = STOPS.find((item) => item.id === id);
    if (!stop) return;
    if (!fromTour) this.stopTour(false);
    this.transition = null;
    if (instant || this.reducedMotion) {
      this.fade.classList.remove('active');
      this.applyStop(stop);
      return;
    }
    this.mode = 'transition';
    this.controls.enabled = false;
    this.transition = { stop, elapsed: 0, applied: false };
    this.fade.classList.add('active');
    this.callbacks.onMode?.('transition');
  }

  setMode(mode) {
    if (mode === 'walk') {
      this.stopTour(false);
      if (this.activeStop.orbit || this.camera.position.z > 9) this.applyStop(STOPS.find((s) => s.id === 'entrance'));
      this.mode = 'walk';
      this.controls.enabled = false;
      this.camera.position.y = floorHeightAt(this.camera.position) + EYE_HEIGHT;
      this.callbacks.onMode?.('walk');
      return;
    }
    if (mode === 'orbit') {
      this.goToStop('exterior');
      return;
    }
    this.stopTour(false);
    this.mode = 'view';
    this.controls.enabled = false;
    this.camera.rotation.set(this.pitch, this.yaw, 0, 'YXZ');
    this.callbacks.onMode?.('view');
  }

  startTour() {
    this.transition = null;
    this.fade.classList.remove('active');
    this.applyStop(STOPS[0]);
    this.tourRunning = true;
    this.tourIndex = 0;
    this.tourPhase = 'dwell';
    this.tourElapsed = 0;
    this.tourSpinStartYaw = this.yaw;
    this.tourSpinPitch = this.pitch;
    this.mode = 'tour';
    this.controls.enabled = false;
    this.callbacks.onMode?.('tour');
    this.callbacks.onTour?.(true);
  }

  stopTour(updateMode = true) {
    if (!this.tourRunning) return;
    this.tourRunning = false;
    this.callbacks.onTour?.(false);
    if (updateMode) {
      const orbitLike = Boolean(this.activeStop.orbit || this.activeStop.orbit360);
      this.controls.minDistance = this.activeStop.orbit360 ? 1.2 : 8;
      this.controls.maxDistance = this.activeStop.orbit360 ? 14 : 38;
      this.mode = orbitLike ? 'orbit' : 'view';
      this.controls.enabled = orbitLike;
      this.camera.rotation.set(this.pitch, this.yaw, 0, 'YXZ');
      this.callbacks.onMode?.(this.mode);
    }
  }

  toggleTour() {
    if (this.tourRunning) this.stopTour();
    else this.startTour();
  }

  beginTourTravel() {
    const next = TOUR_KEYS[this.tourIndex + 1];
    if (!next) {
      this.stopTour();
      return;
    }
    this.tourPhase = 'travel';
    this.tourElapsed = 0;
    this.tourStartPosition.copy(this.camera.position);
    this.tourStartTarget.copy(this.lookTarget);
    this.tourStartFov = this.baseFov;
  }

  updateTour(dt) {
    const current = TOUR_KEYS[this.tourIndex];
    this.tourElapsed += dt;
    if (this.tourPhase === 'dwell') {
      if (current.spin360 && !this.reducedMotion) {
        const spinT = clamp(this.tourElapsed / current.dwell, 0, 1);
        const yaw = this.tourSpinStartYaw + spinT * Math.PI * 2;
        const cp = Math.cos(this.tourSpinPitch);
        this.lookTarget.set(
          this.camera.position.x - Math.sin(yaw) * cp * 10,
          this.camera.position.y + Math.sin(this.tourSpinPitch) * 10,
          this.camera.position.z - Math.cos(yaw) * cp * 10,
        );
        this.camera.lookAt(this.lookTarget);
        this.camera.rotation.order = 'YXZ';
        this.yaw = this.camera.rotation.y;
        this.pitch = this.camera.rotation.x;
      }
      if (this.tourElapsed >= current.dwell) this.beginTourTravel();
      return;
    }
    const next = TOUR_KEYS[this.tourIndex + 1];
    if (!next) return;
    const duration = this.reducedMotion ? .01 : next.travel;
    const t = clamp(this.tourElapsed / duration, 0, 1);
    const k = ease(t);
    this.camera.position.lerpVectors(this.tourStartPosition, this.scratchTarget.set(...next.position), k);
    this.lookTarget.lerpVectors(this.tourStartTarget, this.scratchTarget.set(...next.target), k);
    // Position and target use separate scratch evaluations to avoid crossing the view direction.
    this.camera.lookAt(this.lookTarget);
    this.camera.rotation.order = 'YXZ';
    this.yaw = this.camera.rotation.y;
    this.pitch = this.camera.rotation.x;
    this.baseFov = THREE.MathUtils.lerp(this.tourStartFov, next.fov, k);
    this.resize(this.aspect);
    if (t >= 1) {
      this.tourIndex += 1;
      this.tourPhase = 'dwell';
      this.tourElapsed = 0;
      this.tourSpinStartYaw = this.yaw;
      this.tourSpinPitch = this.pitch;
      const stop = STOPS.find((item) => item.id === next.id);
      if (stop) {
        this.activeStop = stop;
        this.callbacks.onStop?.(stop, STOPS.indexOf(stop));
      }
    }
  }

  updateWalk(dt) {
    const forwardInput = (this.keys.has('KeyW') || this.keys.has('ArrowUp') ? 1 : 0)
      - (this.keys.has('KeyS') || this.keys.has('ArrowDown') ? 1 : 0) + this.touchInput.y;
    const sideInput = (this.keys.has('KeyD') || this.keys.has('ArrowRight') ? 1 : 0)
      - (this.keys.has('KeyA') || this.keys.has('ArrowLeft') ? 1 : 0) + this.touchInput.x;
    const length = Math.hypot(forwardInput, sideInput);
    if (length > .02) {
      const forward = forwardInput / Math.max(1, length);
      const side = sideInput / Math.max(1, length);
      const speed = (this.keys.has('ShiftLeft') || this.keys.has('ShiftRight') ? 3.65 : 2.2) * dt;
      const dx = (-Math.sin(this.yaw) * forward + Math.cos(this.yaw) * side) * speed;
      const dz = (-Math.cos(this.yaw) * forward - Math.sin(this.yaw) * side) * speed;
      const result = moveWithCollisions(this.camera.position, { x: dx, z: dz }, COLLIDERS, PLAYER_RADIUS);
      this.camera.position.x = result.x;
      this.camera.position.z = result.z;
    }
    const targetY = floorHeightAt(this.camera.position) + EYE_HEIGHT;
    this.camera.position.y = THREE.MathUtils.damp(this.camera.position.y, targetY, 12, dt);
  }

  resize(aspect) {
    this.aspect = aspect || 1;
    const portraitBoost = this.aspect < .85 ? (this.activeStop?.orbit ? 17 : 7) : 0;
    this.camera.fov = Math.min(78, this.baseFov + portraitBoost);
    this.camera.updateProjectionMatrix();
  }

  update(dt) {
    if (document.hidden) return;
    if (this.transition) {
      const transition = this.transition;
      transition.elapsed += dt;
      if (!transition.applied && transition.elapsed >= .28) {
        transition.applied = true;
        this.applyStop(transition.stop);
        this.mode = 'transition';
        this.controls.enabled = false;
      }
      if (transition.elapsed >= .58) {
        this.fade.classList.remove('active');
        this.transition = null;
        this.mode = (transition.stop.orbit || transition.stop.orbit360) ? 'orbit' : 'view';
        this.controls.enabled = Boolean(transition.stop.orbit || transition.stop.orbit360);
        this.callbacks.onMode?.(this.mode);
      }
      return;
    }
    if (this.tourRunning) this.updateTour(dt);
    else if (this.mode === 'walk') this.updateWalk(dt);
    else if (this.mode === 'orbit') this.controls.update();
  }
}
