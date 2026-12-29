"use client";
import { useEffect, useRef, useState } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { getStoreProduct } from "@/lib/store/products";
import { useStoreAssets } from "./assets";
import { Product } from "./fixtures";

/** Close enough to be in front of everything on the counter. */
const DISTANCE = 1.1;
/** Must match the details panel in Store3D: 420px on the right, or the bottom 54% on small screens. */
const PANEL_WIDE = 420;
const PANEL_TALL = 0.54;
const NAV = 72;

/** The picked product, brought from where it hangs to right in front of the shopper. Drag to turn it. */
export function FloatingProduct({ id, from, instant }: { id: string | null; from: React.RefObject<THREE.Vector3 | null>; instant: boolean }) {
  const { products } = useStoreAssets();
  const gl = useThree((s) => s.gl);
  const size = useThree((s) => s.size);
  const invalidate = useThree((s) => s.invalidate);
  const [shown, setShown] = useState(id);
  if (id && id !== shown) setShown(id);
  const holder = useRef<THREE.Group>(null);
  const rig = useRef<THREE.Group>(null);
  const contents = useRef<THREE.Group>(null);
  const dim = useRef<THREE.MeshBasicMaterial>(null);
  const lamp = useRef<THREE.PointLight>(null);
  const start = useRef(new THREE.Vector3());
  const move = useRef({ t: 0, turn: 0, toTurn: 0 });

  useEffect(() => {
    if (id) {
      start.current.copy(from.current ?? new THREE.Vector3(0, 0, -99));
      move.current = { t: instant ? 1 : 0, turn: instant ? 0 : -0.7, toTurn: 0 };
    } else if (instant) {
      move.current.t = 0;
    }
    invalidate();
  }, [id, from, instant, invalidate]);

  useEffect(() => {
    if (!id) return;
    const el = gl.domElement;
    let last: { x: number; id: number } | null = null;
    const down = (e: PointerEvent) => { last = { x: e.clientX, id: e.pointerId }; };
    const drag = (e: PointerEvent) => {
      if (!last || last.id !== e.pointerId) return;
      const m = move.current;
      m.toTurn = THREE.MathUtils.clamp(m.toTurn + (e.clientX - last.x) * 0.008, -0.85, 0.85);
      last.x = e.clientX;
      invalidate();
    };
    const up = () => { last = null; };
    el.addEventListener("pointerdown", down);
    window.addEventListener("pointermove", drag);
    window.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", up);
    return () => {
      el.removeEventListener("pointerdown", down);
      window.removeEventListener("pointermove", drag);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", up);
    };
  }, [id, gl, invalidate]);

  // Runs after the camera has moved this frame.
  useFrame(({ camera }, delta) => {
    const g = holder.current;
    const r = rig.current;
    const c = contents.current;
    if (!g || !r || !c) return;
    const dt = Math.min(delta, 0.05);
    const m = move.current;
    const goal = id ? 1 : 0;
    m.t = instant ? goal : THREE.MathUtils.damp(m.t, goal, 5.5, dt);
    if (Math.abs(m.t - goal) < 0.002) m.t = goal;
    m.turn = THREE.MathUtils.damp(m.turn, m.toTurn, 6, dt);
    c.visible = m.t > 0;
    if (dim.current) dim.current.opacity = 0.62 * m.t;
    if (lamp.current) lamp.current.intensity = 0.2 * m.t;
    if (!c.visible || !shown) return;

    const cam = camera as THREE.PerspectiveCamera;
    r.position.copy(cam.position);
    r.quaternion.copy(cam.quaternion);
    r.updateMatrixWorld();
    const metresPerPixel = (2 * DISTANCE * Math.tan((cam.fov * Math.PI) / 360)) / size.height;
    const wide = size.width >= 768;
    const freeW = wide ? size.width - PANEL_WIDE : size.width;
    const freeH = (wide ? size.height : size.height * (1 - PANEL_TALL)) - NAV;
    const item = products[shown];
    const width = getStoreProduct(shown)!.width;
    const fit = Math.min((freeW * 0.74) / width, (freeH * 0.84) / item.height) * metresPerPixel;
    const goalPos = new THREE.Vector3(
      (freeW / 2 - size.width / 2) * metresPerPixel,
      (size.height / 2 - (NAV + freeH / 2)) * metresPerPixel,
      -DISTANCE,
    );
    const here = start.current.z === -99 ? new THREE.Vector3(0, -0.2, -2.6) : r.worldToLocal(start.current.clone());
    const e = m.t * m.t * (3 - 2 * m.t);
    g.position.lerpVectors(here, goalPos, e);
    g.scale.setScalar(THREE.MathUtils.lerp(1, fit, e));
    g.rotation.y = m.turn;
    if (m.t !== goal || Math.abs(m.turn - m.toTurn) > 0.001) invalidate();
  });

  return (
    <group ref={rig}>
      {/* The lamp is only dimmed, never hidden: changing the number of lights rebuilds every material and stalls phones. */}
      <pointLight ref={lamp} position={[-0.53, 0.53, -0.27]} intensity={0} distance={4} color="#fff2dc" />
      <group ref={contents} visible={false}>
        <mesh position={[0, 0, -DISTANCE - 0.4]}>
          <planeGeometry args={[14, 10]} />
          <meshBasicMaterial ref={dim} color="#05070f" transparent opacity={0} depthWrite={false} />
        </mesh>
        <group ref={holder}>{shown && <Product id={shown} />}</group>
      </group>
    </group>
  );
}
