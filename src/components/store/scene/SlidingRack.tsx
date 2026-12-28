"use client";
import { useEffect, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { RACK_PRODUCTS, RACK_SLOTS, RACK_SPACING, rackSlotX } from "@/lib/store/products";
import { Boxes, Hanging, Tappable, type Placement } from "./fixtures";

export const RAIL_Y = 2.36;
const HIDE_BEYOND = 3.1;

/** An endless, evenly spaced row of clothes. Drag it, or change `offset`, and it slides to the next item. */
export function SlidingRack({ offset, onSlide, active, instant, onPick }: {
  offset: number; onSlide: (offset: number) => void; active: boolean; instant: boolean; onPick: (id: string, from: THREE.Vector3) => void;
}) {
  const gl = useThree((s) => s.gl);
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  const invalidate = useThree((s) => s.invalidate);
  const slots = useRef<(THREE.Group | null)[]>([]);
  const row = useRef({ now: offset, to: offset, swing: 0 });
  const rail = useMemo<Placement[]>(() => [{ p: [0, RAIL_Y, 0], s: [5.4, 0.026, 0.026] }], []);

  useEffect(() => {
    row.current.to = offset;
    if (instant) row.current.now = offset;
    invalidate();
  }, [offset, instant, invalidate]);

  useEffect(() => {
    if (!active) return;
    const el = gl.domElement;
    let drag: { x: number; from: number; id: number } | null = null;
    const down = (e: PointerEvent) => { drag = { x: e.clientX, from: row.current.to, id: e.pointerId }; };
    const move = (e: PointerEvent) => {
      if (!drag || drag.id !== e.pointerId) return;
      const metresPerPixel = (2 * 3.1 * Math.tan((camera.fov * Math.PI) / 360)) / el.clientHeight;
      row.current.to = drag.from - ((e.clientX - drag.x) * metresPerPixel) / RACK_SPACING;
      invalidate();
    };
    const up = (e: PointerEvent) => {
      if (!drag || drag.id !== e.pointerId) return;
      const moved = row.current.to - drag.from;
      // A short flick still moves on by one.
      const steps = Math.abs(moved) > 0.12 ? Math.sign(moved) * Math.max(1, Math.round(Math.abs(moved))) : 0;
      row.current.to = drag.from + steps;
      if (steps) onSlide(drag.from + steps);
      drag = null;
      invalidate();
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
  }, [active, gl, camera, invalidate, onSlide]);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    const r = row.current;
    const before = r.now;
    r.now = instant ? r.to : THREE.MathUtils.damp(r.now, r.to, 7, dt);
    const speed = dt > 0 ? (r.now - before) / dt : 0;
    r.swing = instant ? 0 : THREE.MathUtils.damp(r.swing, THREE.MathUtils.clamp(speed * 0.05, -0.16, 0.16), 6, dt);
    slots.current.forEach((g, i) => {
      if (!g) return;
      const x = rackSlotX(i, r.now);
      g.visible = Math.abs(x) < HIDE_BEYOND;
      g.position.x = x;
      g.rotation.z = -r.swing;
    });
    if (Math.abs(r.now - r.to) + Math.abs(r.swing) > 0.0008) invalidate();
  });

  return (
    <>
      <Boxes items={rail} color="#0d0e12" metalness={0.8} roughness={0.3} shadows />
      {Array.from({ length: RACK_SLOTS }, (_, i) => {
        const p = RACK_PRODUCTS[i % RACK_PRODUCTS.length];
        return (
          <group key={i} ref={(g) => { slots.current[i] = g; }} position={[rackSlotX(i, 0), RAIL_Y, 0]}>
            <Tappable onTap={(point) => onPick(p.id, point)}><Hanging id={p.id} /></Tappable>
          </group>
        );
      })}
    </>
  );
}
