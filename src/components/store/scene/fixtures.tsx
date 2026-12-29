"use client";
import { useLayoutEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { Billboard } from "@react-three/drei";
import { useThree, type ThreeEvent } from "@react-three/fiber";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { useStoreAssets } from "./assets";

export type V3 = [number, number, number];
/** Light-strip gold: warmer than the brand yellow, which turns lime when it is this bright. */
const GOLD = "#ffc53d";
const CLOTH = "#1a2147";

const unitBox = new THREE.BoxGeometry(1, 1, 1);
const foldGeo = new RoundedBoxGeometry(0.38, 0.05, 0.31, 3, 0.022);

export interface Placement { p: V3; s?: V3; r?: V3 }

/** Many copies of one shape in a single draw call. */
export function Copies({ items, geometry, shadows = false, children }: { items: Placement[]; geometry: THREE.BufferGeometry; shadows?: boolean; children: ReactNode }) {
  const ref = useRef<THREE.InstancedMesh>(null);
  const invalidate = useThree((s) => s.invalidate);
  useLayoutEffect(() => {
    const mesh = ref.current;
    if (!mesh) return;
    const o = new THREE.Object3D();
    items.forEach((it, i) => {
      o.position.set(...it.p);
      o.scale.set(...(it.s ?? [1, 1, 1]));
      o.rotation.set(...(it.r ?? [0, 0, 0]));
      o.updateMatrix();
      mesh.setMatrixAt(i, o.matrix);
    });
    mesh.instanceMatrix.needsUpdate = true;
    mesh.computeBoundingSphere();
    invalidate();
  }, [items, invalidate]);
  return (
    <instancedMesh ref={ref} args={[geometry, undefined, items.length]} castShadow={shadows} receiveShadow={shadows}>
      {children}
    </instancedMesh>
  );
}

export function Boxes({ items, color, roughness = 0.55, metalness = 0.2, shadows }: { items: Placement[]; color: string; roughness?: number; metalness?: number; shadows?: boolean }) {
  return (
    <Copies items={items} geometry={unitBox} shadows={shadows}>
      <meshStandardMaterial color={color} roughness={roughness} metalness={metalness} />
    </Copies>
  );
}

export function OakBoxes({ items, color = "#ffffff" }: { items: Placement[]; color?: string }) {
  const { oak } = useStoreAssets();
  return (
    <Copies items={items} geometry={unitBox} shadows>
      <meshStandardMaterial map={oak} color={color} roughness={0.62} />
    </Copies>
  );
}

export function PlainOakBoxes({ items }: { items: Placement[] }) {
  return <Boxes items={items} color="#a88258" roughness={0.65} metalness={0} shadows />;
}

/** Light strips: unlit, so they always look switched on. */
export function Strips({ items, color = GOLD }: { items: Placement[]; color?: string }) {
  return (
    <Copies items={items} geometry={unitBox}>
      <meshBasicMaterial color={color} toneMapped={false} />
    </Copies>
  );
}

/** A transparent sheet laid just in front of a surface: glow, wall light, corner shade or floor shadow. */
export function Sheet({ kind, position, rotation, size, opacity }: { kind: "glow" | "wash" | "corner" | "shadow"; position: V3; rotation?: V3; size: [number, number]; opacity: number }) {
  const map = useStoreAssets()[kind];
  const light = kind === "glow" || kind === "wash";
  return (
    <mesh position={position} rotation={rotation}>
      <planeGeometry args={size} />
      <meshBasicMaterial map={map} transparent opacity={opacity} blending={light ? THREE.AdditiveBlending : THREE.NormalBlending} depthWrite={false} toneMapped={false} />
    </mesh>
  );
}

export const FLAT: V3 = [-Math.PI / 2, 0, 0];

export function Picture({ map, position, rotation, size, brightness = 1, transparent = false }: {
  map: THREE.Texture; position: V3; rotation?: V3; size: [number, number]; brightness?: number; transparent?: boolean;
}) {
  const c = useMemo(() => new THREE.Color(brightness, brightness, brightness), [brightness]);
  return (
    <mesh position={position} rotation={rotation}>
      <planeGeometry args={size} />
      <meshBasicMaterial map={map} color={c} transparent={transparent} depthWrite={!transparent} toneMapped={false} />
    </mesh>
  );
}

/** A lit picture in a slim black frame with a gold edge and an optional name plate, facing +z. */
export function Lightbox({ map, plate, position, rotation, size }: { map: THREE.Texture; plate?: THREE.Texture; position: V3; rotation?: V3; size: [number, number] }) {
  const [w, h] = size;
  const frame = useMemo<Placement[]>(() => [{ p: [0, 0, 0.03], s: [w + 0.12, h + 0.12, 0.06] }], [w, h]);
  const edge = useMemo<Placement[]>(() => [
    { p: [0, h / 2 + 0.05, 0.062], s: [w + 0.12, 0.016, 0.012] },
    { p: [0, -h / 2 - 0.05, 0.062], s: [w + 0.12, 0.016, 0.012] },
    { p: [w / 2 + 0.05, 0, 0.062], s: [0.016, h + 0.12, 0.012] },
    { p: [-w / 2 - 0.05, 0, 0.062], s: [0.016, h + 0.12, 0.012] },
  ], [w, h]);
  const pw = Math.min(w, 1.05);
  return (
    <group position={position} rotation={rotation}>
      <Sheet kind="glow" position={[0, 0, 0.008]} size={[w * 1.9, h * 1.5]} opacity={0.32} />
      <Boxes items={frame} color="#0a0b10" roughness={0.4} metalness={0.4} />
      <Picture map={map} position={[0, 0, 0.066]} size={size} brightness={0.92} />
      <Strips items={edge} />
      {plate && <Picture map={plate} position={[0, -h / 2 - 0.19, 0.03]} size={[pw, (pw * 170) / 1024]} />}
    </group>
  );
}

/** Makes its contents tappable. A drag to look around does not count as a tap. */
export function Tappable({ onTap, marker, children }: { onTap: (point: THREE.Vector3) => void; marker?: V3; children: ReactNode }) {
  const [hover, setHover] = useState(false);
  const { plus } = useStoreAssets();
  const gl = useThree((s) => s.gl);
  const invalidate = useThree((s) => s.invalidate);
  const setHovered = (on: boolean) => (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    setHover(on);
    gl.domElement.style.cursor = on ? "pointer" : "";
    invalidate();
  };
  return (
    <group
      onPointerOver={setHovered(true)}
      onPointerOut={setHovered(false)}
      onClick={(e) => {
        e.stopPropagation();
        if (e.delta < 8) onTap(e.point.clone());
      }}
    >
      {children}
      {marker && (
        <Billboard position={marker}>
          <mesh scale={hover ? 1.35 : 1}>
            <planeGeometry args={[0.1, 0.1]} />
            <meshBasicMaterial map={plus} transparent toneMapped={false} depthWrite={false} />
          </mesh>
        </Billboard>
      )}
    </group>
  );
}

/** A real product: its picture wrapped over a rounded shape, centred on its own middle. */
export function Product({ id }: { id: string }) {
  const p = useStoreAssets().products[id];
  return (
    <>
      <mesh geometry={p.front} castShadow>
        {/* Sheen is the soft light cloth catches at its edges; without it navy turns into a black hole. */}
        <meshPhysicalMaterial map={p.map} emissiveMap={p.map} emissive="#ffffff" emissiveIntensity={0.42} sheen={0.35} sheenColor="#8fa0dc" sheenRoughness={0.6} alphaTest={0.5} alphaToCoverage roughness={0.9} side={THREE.DoubleSide} />
      </mesh>
      <mesh geometry={p.back}>
        <meshStandardMaterial map={p.map} color="#8d93a8" alphaTest={0.5} roughness={1} side={THREE.DoubleSide} />
      </mesh>
    </>
  );
}

const hookGeo = new THREE.TorusGeometry(0.03, 0.0045, 8, 18, Math.PI * 1.35);
const stemGeo = new THREE.CylinderGeometry(0.0045, 0.0045, 0.1, 8);

/** A garment on a hanger. The origin is the point where the hook sits on the rail. */
export function Hanging({ id }: { id: string }) {
  const { height } = useStoreAssets().products[id];
  return (
    <>
      <mesh geometry={hookGeo} position={[0, -0.012, 0]} rotation={[0, Math.PI / 2, 0]}><meshStandardMaterial color="#d9d9de" metalness={0.95} roughness={0.25} /></mesh>
      <mesh geometry={stemGeo} position={[0, -0.095, 0]}><meshStandardMaterial color="#d9d9de" metalness={0.95} roughness={0.25} /></mesh>
      <group position={[0, -0.115 - height / 2, 0]}><Product id={id} /></group>
    </>
  );
}

/** A neat pile of folded shirts, print side up. */
export function FoldedStack({ position, count = 5, turn = 0 }: { position: V3; count?: number; turn?: number }) {
  const { fold } = useStoreAssets();
  const items = useMemo(
    () => Array.from({ length: count }, (_, i): Placement => ({ p: [((i * 5) % 3) * 0.004 - 0.004, 0.026 + i * 0.047, ((i * 7) % 3) * 0.005], r: [0, (((i * 11) % 5) - 2) * 0.014, 0] })),
    [count],
  );
  return (
    <group position={position} rotation={[0, turn, 0]}>
      <Sheet kind="shadow" position={[0, 0.004, 0.01]} rotation={FLAT} size={[0.6, 0.5]} opacity={0.55} />
      <Copies items={items} geometry={foldGeo} shadows>
        <meshPhysicalMaterial color={CLOTH} roughness={0.9} sheen={0.35} sheenColor="#8fa0dc" sheenRoughness={0.6} />
      </Copies>
      <mesh position={[0, 0.0525 + (count - 1) * 0.047, 0.004]} rotation={FLAT}>
        <planeGeometry args={[0.33, 0.27]} />
        <meshStandardMaterial map={fold} emissiveMap={fold} emissive="#ffffff" emissiveIntensity={0.15} transparent roughness={0.96} />
      </mesh>
    </group>
  );
}

function footballGeometry() {
  const pts = Array.from({ length: 25 }, (_, i) => {
    const t = -1 + i / 12;
    return new THREE.Vector2(0.086 * Math.pow(Math.max(0, 1 - t * t), 0.72), t * 0.14);
  });
  return new THREE.LatheGeometry(pts, 32).rotateZ(Math.PI / 2);
}

export function Football({ position, turn }: { position: V3; turn: number }) {
  const geo = useMemo(() => footballGeometry(), []);
  const laces = useMemo<Placement[]>(() => [
    { p: [0, 0.086, 0], s: [0.1, 0.004, 0.006] },
    ...Array.from({ length: 6 }, (_, i): Placement => ({ p: [-0.04 + i * 0.016, 0.087, 0], s: [0.005, 0.005, 0.034] })),
  ], []);
  return (
    <group position={position} rotation={[0.35, turn, 0]}>
      <mesh geometry={geo} castShadow><meshStandardMaterial color="#6d3013" roughness={0.62} /></mesh>
      <Boxes items={laces} color="#f1ece2" roughness={0.8} metalness={0} />
    </group>
  );
}

export function Table({ position, w = 1.5, h = 0.86, d = 1.7, children }: { position: V3; w?: number; h?: number; d?: number; children?: ReactNode }) {
  const { logoWide } = useStoreAssets();
  const body = useMemo<Placement[]>(() => [{ p: [0, h / 2 - 0.02, 0], s: [w - 0.16, h - 0.1, d - 0.16] }], [w, h, d]);
  const top = useMemo<Placement[]>(() => [{ p: [0, h - 0.03, 0], s: [w, 0.06, d] }], [w, h, d]);
  const lights = useMemo<Placement[]>(() => [
    { p: [0, h - 0.068, d / 2 - 0.07], s: [w - 0.16, 0.014, 0.014] },
    { p: [w / 2 - 0.07, h - 0.068, 0], s: [0.014, 0.014, d - 0.16] },
    { p: [-w / 2 + 0.07, h - 0.068, 0], s: [0.014, 0.014, d - 0.16] },
  ], [w, h, d]);
  const lw = w * 0.62;
  return (
    <group position={position}>
      <Sheet kind="shadow" position={[0, 0.012, 0]} rotation={FLAT} size={[w * 1.75, d * 1.6]} opacity={0.85} />
      <Boxes items={body} color="#0c1c42" roughness={0.6} metalness={0.05} shadows />
      <OakBoxes items={top} />
      <Strips items={lights} />
      <Picture map={logoWide} position={[0, h * 0.46, d / 2 - 0.075]} size={[lw, (lw * 193) / 1024]} brightness={0.85} transparent />
      <group position={[0, h, 0]}>{children}</group>
    </group>
  );
}
