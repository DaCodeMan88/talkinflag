"use client";
import { useEffect, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { STORE_STOPS, fovForAspect } from "@/lib/store/products";

const GLIDE_SECONDS = 1.9;
const MAX_YAW = 1.15;
const MAX_PITCH = 0.32;

function placeFor(index: number, aspect: number) {
  const stop = STORE_STOPS[index];
  const pos = new THREE.Vector3(...stop.position);
  // Step back outside on tall screens so both host posters stay in view.
  if (index === 0 && aspect < 0.8) pos.z *= 1.58;
  const m = new THREE.Matrix4().lookAt(pos, new THREE.Vector3(...stop.target), new THREE.Vector3(0, 1, 0));
  return { pos, quat: new THREE.Quaternion().setFromRotationMatrix(m) };
}

/** The display tables stand on the centre line, so long walks go round them. */
function routeBetween(a: THREE.Vector3, b: THREE.Vector3) {
  const pts = [a.clone()];
  const crossesTables = Math.max(a.z, b.z) > -3 && Math.min(a.z, b.z) < -4;
  if (crossesTables) {
    const side = Math.sign(a.x + b.x) || 1;
    if (Math.max(a.z, b.z) > 2) pts.push(new THREE.Vector3(side * 0.6, 1.75, 0.8));
    pts.push(new THREE.Vector3(side * 1.75, 1.7, -3.6));
    if (Math.min(a.z, b.z) < -7) pts.push(new THREE.Vector3(side * 1.75, 1.7, -7.2));
    if (a.z < b.z) pts.splice(1, pts.length - 1, ...pts.slice(1).reverse());
  }
  pts.push(b.clone());
  return new THREE.CatmullRomCurve3(pts, false, "centripetal");
}

export function CameraRig({ stop, instant }: { stop: number; instant: boolean }) {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  const gl = useThree((s) => s.gl);
  const invalidate = useThree((s) => s.invalidate);
  const aspect = useThree((s) => s.size.width / s.size.height);
  const glide = useRef<{ curve: THREE.CatmullRomCurve3; from: THREE.Quaternion; t: number } | null>(null);
  const look = useRef({ yaw: 0, pitch: 0, toYaw: 0, toPitch: 0 });
  const heading = useRef(new THREE.Quaternion());
  const placed = useRef(-1);

  useEffect(() => {
    const { pos, quat } = placeFor(stop, aspect);
    look.current.toYaw = 0;
    look.current.toPitch = 0;
    if (instant || placed.current === -1 || placed.current === stop) {
      glide.current = null;
      camera.position.copy(pos);
      heading.current.copy(quat);
    } else {
      glide.current = { curve: routeBetween(camera.position, pos), from: heading.current.clone(), t: 0 };
    }
    placed.current = stop;
    invalidate();
  }, [stop, aspect, instant, camera, invalidate]);

  useEffect(() => {
    const el = gl.domElement;
    let last: { x: number; y: number; id: number } | null = null;
    const down = (e: PointerEvent) => { last = { x: e.clientX, y: e.clientY, id: e.pointerId }; };
    const move = (e: PointerEvent) => {
      if (!last || last.id !== e.pointerId) return;
      const k = 2.4 / el.clientHeight;
      const l = look.current;
      l.toYaw = THREE.MathUtils.clamp(l.toYaw + (e.clientX - last.x) * k, -MAX_YAW, MAX_YAW);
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
  }, [gl, invalidate]);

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
      c.position.copy(g.curve.getPointAt(e));
      heading.current.slerpQuaternions(g.from, placeFor(stop, aspect).quat, e);
      if (g.t >= 1) glide.current = null;
      moving = true;
    }
    const l = look.current;
    l.yaw = THREE.MathUtils.damp(l.yaw, l.toYaw, 9, dt);
    l.pitch = THREE.MathUtils.damp(l.pitch, l.toPitch, 9, dt);
    if (Math.abs(l.yaw - l.toYaw) + Math.abs(l.pitch - l.toPitch) > 0.0005) moving = true;
    c.quaternion
      .setFromAxisAngle(new THREE.Vector3(0, 1, 0), l.yaw)
      .multiply(heading.current)
      .multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), l.pitch));
    if (moving) invalidate();
  });
  return null;
}
