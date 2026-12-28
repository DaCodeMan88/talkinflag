"use client";
import { useEffect, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { STORE_STOPS, fovForAspect } from "@/lib/store/products";

const GLIDE_SECONDS = 1.7;
const MAX_YAW = 1.1;
const MAX_PITCH = 0.3;
const UP = new THREE.Vector3(0, 1, 0);
const RIGHT = new THREE.Vector3(1, 0, 0);

function placeFor(index: number) {
  const stop = STORE_STOPS[index];
  const pos = new THREE.Vector3(...stop.position);
  const m = new THREE.Matrix4().lookAt(pos, new THREE.Vector3(...stop.target), UP);
  return { pos, quat: new THREE.Quaternion().setFromRotationMatrix(m) };
}

/** Walks the shopper between stops. Dragging looks around, unless `canLook` is off because the drag is moving something else. */
export function CameraRig({ stop, instant, canLook }: { stop: number; instant: boolean; canLook: boolean }) {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  const gl = useThree((s) => s.gl);
  const invalidate = useThree((s) => s.invalidate);
  const aspect = useThree((s) => s.size.width / s.size.height);
  const glide = useRef<{ from: THREE.Vector3; to: THREE.Vector3; fromQuat: THREE.Quaternion; toQuat: THREE.Quaternion; t: number } | null>(null);
  const look = useRef({ yaw: 0, pitch: 0, toYaw: 0, toPitch: 0 });
  const heading = useRef(new THREE.Quaternion());
  const placed = useRef(-1);

  useEffect(() => {
    const { pos, quat } = placeFor(stop);
    look.current.toYaw = 0;
    look.current.toPitch = 0;
    if (instant || placed.current === -1) {
      glide.current = null;
      camera.position.copy(pos);
      heading.current.copy(quat);
    } else if (placed.current !== stop) {
      glide.current = { from: camera.position.clone(), to: pos, fromQuat: heading.current.clone(), toQuat: quat, t: 0 };
    }
    placed.current = stop;
    invalidate();
  }, [stop, instant, camera, invalidate]);

  useEffect(() => { invalidate(); }, [aspect, invalidate]);

  useEffect(() => {
    if (!canLook) return;
    const el = gl.domElement;
    let last: { x: number; y: number; id: number } | null = null;
    const down = (e: PointerEvent) => { last = { x: e.clientX, y: e.clientY, id: e.pointerId }; };
    const move = (e: PointerEvent) => {
      if (!last || last.id !== e.pointerId) return;
      const k = 2.4 / el.clientHeight;
      const l = look.current;
      l.toYaw = THREE.MathUtils.clamp(l.toYaw + (e.clientX - last.x) * k, -MAX_YAW, MAX_YAW);
      // Up and down scrolls the page on touch screens, so only a mouse tilts the view.
      if (e.pointerType === "mouse") l.toPitch = THREE.MathUtils.clamp(l.toPitch + (e.clientY - last.y) * k, -MAX_PITCH, MAX_PITCH);
      last = { x: e.clientX, y: e.clientY, id: e.pointerId };
      invalidate();
    };
    const up = () => { last = null; };
    el.addEventListener("pointerdown", down);
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", up);
    return () => {
      el.removeEventListener("pointerdown", down);
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", up);
    };
  }, [canLook, gl, invalidate]);

  useFrame(({ camera: cam }, delta) => {
    // Frames are drawn on demand, so the first one after a pause can report a huge delta.
    const dt = Math.min(delta, 0.05);
    const c = cam as THREE.PerspectiveCamera;
    const fov = fovForAspect(aspect);
    if (Math.abs(c.fov - fov) > 0.01) {
      c.fov = fov;
      c.updateProjectionMatrix();
    }
    let moving = false;
    const g = glide.current;
    if (g) {
      g.t = Math.min(1, g.t + dt / GLIDE_SECONDS);
      const e = g.t * g.t * (3 - 2 * g.t);
      c.position.lerpVectors(g.from, g.to, e);
      heading.current.slerpQuaternions(g.fromQuat, g.toQuat, e);
      if (g.t >= 1) glide.current = null;
      moving = true;
    }
    const l = look.current;
    l.yaw = THREE.MathUtils.damp(l.yaw, l.toYaw, 9, dt);
    l.pitch = THREE.MathUtils.damp(l.pitch, l.toPitch, 9, dt);
    if (Math.abs(l.yaw - l.toYaw) + Math.abs(l.pitch - l.toPitch) > 0.0005) moving = true;
    c.quaternion
      .setFromAxisAngle(UP, l.yaw)
      .multiply(heading.current)
      .multiply(new THREE.Quaternion().setFromAxisAngle(RIGHT, l.pitch));
    if (moving) invalidate();
  });
  return null;
}
