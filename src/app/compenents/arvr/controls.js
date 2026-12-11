'use client';

/**
 * Touch / pointer gesture layer and the desktop+touch walkthrough camera rig
 * used by the non-WebXR fallbacks (camera-overlay AR and VR walkthrough).
 *
 * Gestures (on any element):
 *   - single-pointer drag      → onDrag(dx, dy, grab)  (rotate / look; when
 *                                onGrab returned a target it is passed as grab)
 *   - two-pointer pinch        → onPinch(scaleFactor)  (scale the stage)
 *   - two-pointer pan          → onPan(dx, dy)         (move the stage)
 *   - quick tap                → onTap(clientX, clientY)
 *   - pointerdown pick         → onGrab(clientX, clientY) → drag target or null
 */

export function attachGestures(el, { onDrag, onPinch, onPan, onTap, onGrab } = {}) {
  const pointers = new Map();
  let lastSingle = null;
  let lastPinchDist = null;
  let lastCentroid = null;
  let downAt = 0;
  let downPos = null;
  let moved = 0;
  let grabTarget = null;

  const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
  const centroid = (a, b) => ({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 });

  const onDown = (e) => {
    // NOTE: no setPointerCapture here — capturing on the container would
    // redirect click delivery away from overlay buttons (chips/links).
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pointers.size === 1) {
      downAt = performance.now();
      downPos = { x: e.clientX, y: e.clientY };
      moved = 0;
      lastSingle = { x: e.clientX, y: e.clientY };
      grabTarget = onGrab ? onGrab(e.clientX, e.clientY) : null;
    } else if (pointers.size === 2) {
      grabTarget = null;
      const [a, b] = [...pointers.values()];
      lastPinchDist = dist(a, b);
      lastCentroid = centroid(a, b);
    }
  };

  const onMove = (e) => {
    const prev = pointers.get(e.pointerId);
    if (!prev) return;
    const cur = { x: e.clientX, y: e.clientY };
    pointers.set(e.pointerId, cur);
    if (pointers.size === 1 && lastSingle) {
      moved += Math.hypot(cur.x - lastSingle.x, cur.y - lastSingle.y);
      onDrag?.(cur.x - lastSingle.x, cur.y - lastSingle.y, grabTarget);
      lastSingle = cur;
    } else if (pointers.size === 2) {
      const [a, b] = [...pointers.values()];
      const d = dist(a, b);
      const c = centroid(a, b);
      if (lastPinchDist) onPinch?.(d / lastPinchDist);
      if (lastCentroid) onPan?.(c.x - lastCentroid.x, c.y - lastCentroid.y);
      lastPinchDist = d;
      lastCentroid = c;
    }
  };

  const onUp = (e) => {
    pointers.delete(e.pointerId);
    if (pointers.size === 1) {
      lastSingle = [...pointers.values()][0];
    } else {
      lastSingle = null;
      lastPinchDist = null;
      lastCentroid = null;
    }
    if (pointers.size === 0) grabTarget = null;
    if (
      e.type === 'pointerup' &&
      performance.now() - downAt < 350 &&
      moved < 10 &&
      downPos &&
      Math.hypot(e.clientX - downPos.x, e.clientY - downPos.y) < 10
    ) {
      onTap?.(e.clientX, e.clientY);
    }
  };

  el.addEventListener('pointerdown', onDown);
  el.addEventListener('pointermove', onMove);
  el.addEventListener('pointerup', onUp);
  el.addEventListener('pointercancel', onUp);
  return () => {
    el.removeEventListener('pointerdown', onDown);
    el.removeEventListener('pointermove', onMove);
    el.removeEventListener('pointerup', onUp);
    el.removeEventListener('pointercancel', onUp);
  };
}

/**
 * Walkthrough camera rig: drag to look, WASD / arrows to walk,
 * programmatic moveTo() for station navigation. Works with touch too
 * (drag-look + station buttons).
 */
export class WalkRig {
  constructor(camera, dom) {
    this.camera = camera;
    this.dom = dom;
    this.yaw = 0;
    this.pitch = -0.06;
    this.speed = 1.9;
    this.keys = new Set();
    this.target = null; // { position: Vector3, yaw, pitch, t }
    this._onKey = (e) => {
      if (e.type === 'keydown') this.keys.add(e.code);
      else this.keys.delete(e.code);
    };
    window.addEventListener('keydown', this._onKey);
    window.addEventListener('keyup', this._onKey);
    camera.rotation.order = 'YXZ';
    this.apply();
  }

  drag(dx, dy) {
    this.target = null;
    this.yaw -= dx * 0.0042;
    this.pitch = Math.max(-1.15, Math.min(0.95, this.pitch - dy * 0.0035));
    this.apply();
  }

  moveTo(position, lookAt, duration = 1.0) {
    // three's camera forward is (-sin yaw, 0, -cos yaw) → yaw = atan2(pos-look)
    const q = lookAt
      ? Math.atan2(position.x - lookAt.x, position.z - lookAt.z)
      : this.yaw;
    this.target = {
      position: position.clone(),
      yaw: q,
      pitch: -0.06,
      t: 0,
      duration,
      from: this.camera.position.clone(),
    };
  }

  apply() {
    this.camera.rotation.set(this.pitch, this.yaw, 0);
  }

  update(dt) {
    if (this.target) {
      const tg = this.target;
      tg.t = Math.min(1, tg.t + dt / tg.duration);
      const k = tg.t < 0.5 ? 2 * tg.t * tg.t : 1 - Math.pow(-2 * tg.t + 2, 2) / 2;
      this.camera.position.lerpVectors(tg.from, tg.position, k);
      this.yaw += (tg.yaw - this.yaw) * 0.14;
      this.pitch += (tg.pitch - this.pitch) * 0.14;
      this.apply();
      if (tg.t >= 1) this.target = null;
      return;
    }
    const fwd = (this.keys.has('KeyW') || this.keys.has('ArrowUp') ? 1 : 0) -
      (this.keys.has('KeyS') || this.keys.has('ArrowDown') ? 1 : 0);
    const side = (this.keys.has('KeyD') || this.keys.has('ArrowRight') ? 1 : 0) -
      (this.keys.has('KeyA') || this.keys.has('ArrowLeft') ? 1 : 0);
    if (fwd || side) {
      const s = this.speed * dt;
      this.camera.position.x += (-Math.sin(this.yaw) * fwd + Math.cos(this.yaw) * side) * s;
      this.camera.position.z += (-Math.cos(this.yaw) * fwd - Math.sin(this.yaw) * side) * s;
    }
    this.apply();
  }

  dispose() {
    window.removeEventListener('keydown', this._onKey);
    window.removeEventListener('keyup', this._onKey);
  }
}
