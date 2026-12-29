"use client";
import { useEffect, useRef, type RefObject } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { STORE_STOPS, fovForAspect, shortestTurn } from "@/lib/store/products";

const GLIDE_SECONDS = 1.7;
/** Looking almost straight up or down is fine; all the way would flip the view. */
const MAX_PITCH = 1.15;
const TURN = Math.PI / 4;

/** Where the shopper is: one of the named stops, or a spot on the floor they tapped. A new object means "go there now". */
export type Visit = { stop: number; spot?: undefined } | { stop: null; spot: [number, number] };

function placeFor(index: number) {
  const { position, target } = STORE_STOPS[index];
  const d = new THREE.Vector3(...target).sub(new THREE.Vector3(...position)).normalize();
  return { pos: new THREE.Vector3(...position), yaw: Math.atan2(-d.x, -d.z), pitch: Math.asin(d.y) };
}

/** Walks the shopper around. Dragging looks all the way round, unless `ownsDrag` says the drag is moving something else. */
export function CameraRig({ visit, instant, canLook, ownsDrag, turnRef }: {
  visit: Visit; instant: boolean; canLook: boolean;
  ownsDrag: (e: PointerEvent) => boolean;
  /** Lets the page's buttons turn the view: -1 for left, 1 for right. */
  turnRef: RefObject<((way: -1 | 1) => void) | null>;
}) {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  const gl = useThree((s) => s.gl);
  const invalidate = useThree((s) => s.invalidate);
  const aspect = useThree((s) => s.size.width / s.size.height);
  const glide = useRef<{ from: THREE.Vector3; to: THREE.Vector3; t: number } | null>(null);
  const view = useRef({ yaw: 0, pitch: 0, toYaw: 0, toPitch: 0, ease: 9 });
  const arrived = useRef(false);

  useEffect(() => {
    const v = view.current;
    const place = visit.stop === null
      ? { pos: new THREE.Vector3(visit.spot[0], 1.6, visit.spot[1]), yaw: v.toYaw, pitch: 0 }
      : placeFor(visit.stop);
    v.toYaw = shortestTurn(v.yaw, place.yaw);
    v.toPitch = place.pitch;
    v.ease = 2.6;
    if (instant || !arrived.current) {
      glide.current = null;
      camera.position.copy(place.pos);
      v.yaw = v.toYaw;
      v.pitch = v.toPitch;
    } else {
      glide.current = { from: camera.position.clone(), to: place.pos, t: 0 };
    }
    arrived.current = true;
    invalidate();
  }, [visit, instant, camera, invalidate]);

  useEffect(() => { invalidate(); }, [aspect, invalidate]);

  useEffect(() => {
    turnRef.current = (way) => {
      const v = view.current;
      v.toYaw -= way * TURN;
      v.ease = 5;
      if (instant) v.yaw = v.toYaw;
      invalidate();
    };
    return () => { turnRef.current = null; };
  }, [turnRef, instant, invalidate]);

  useEffect(() => {
    if (!canLook) return;
    const el = gl.domElement;
    let last: { x: number; y: number; id: number; at: number; speed: number } | null = null;
    const down = (e: PointerEvent) => {
      if (!last && !ownsDrag(e)) last = { x: e.clientX, y: e.clientY, id: e.pointerId, at: e.timeStamp, speed: 0 };
    };
    const move = (e: PointerEvent) => {
      if (!last || last.id !== e.pointerId) return;
      const k = 2.4 / el.clientHeight;
      const v = view.current;
      const dx = (e.clientX - last.x) * k;
      v.toYaw += dx;
      v.toPitch = THREE.MathUtils.clamp(v.toPitch + (e.clientY - last.y) * k, -MAX_PITCH, MAX_PITCH);
      v.ease = 11;
      const speed = dx / Math.max(1, e.timeStamp - last.at);
      last = { x: e.clientX, y: e.clientY, id: e.pointerId, at: e.timeStamp, speed: last.speed * 0.6 + speed * 0.4 };
      invalidate();
    };
    const up = (e: PointerEvent) => {
      if (!last || last.id !== e.pointerId) return;
      // A flick keeps turning a little, so going all the way round takes fewer swipes.
      if (!instant && e.timeStamp - last.at < 80 && Math.abs(last.speed) > 0.0008) {
        const v = view.current;
        v.toYaw += THREE.MathUtils.clamp(last.speed * 320, -1.3, 1.3);
        v.ease = 4;
        invalidate();
      }
      last = null;
    };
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
  }, [canLook, ownsDrag, instant, gl, invalidate]);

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
      c.position.lerpVectors(g.from, g.to, g.t * g.t * (3 - 2 * g.t));
      if (g.t >= 1) glide.current = null;
      moving = true;
    }
    const v = view.current;
    v.yaw = THREE.MathUtils.damp(v.yaw, v.toYaw, v.ease, dt);
    v.pitch = THREE.MathUtils.damp(v.pitch, v.toPitch, v.ease, dt);
    if (Math.abs(v.yaw - v.toYaw) + Math.abs(v.pitch - v.toPitch) > 0.0005) moving = true;
    c.rotation.set(v.pitch, v.yaw, 0, "YXZ");
    if (moving) invalidate();
  });
  return null;
}
