"use client";
import { useLayoutEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { Billboard } from "@react-three/drei";
import { useThree, type ThreeEvent } from "@react-three/fiber";
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { STORE_COLORS, type StoreColor } from "@/lib/store/products";
import { useStoreAssets } from "./assets";

type V3 = [number, number, number];
/** Light-strip gold: warmer than the brand yellow, which turns lime when it is this bright. */
const GOLD = "#ffc53d";
const NAVY = "#0b1b3f";

const unitBox = new THREE.BoxGeometry(1, 1, 1);
const foldGeo = new RoundedBoxGeometry(0.36, 0.055, 0.3, 2, 0.022);

export interface Placement { p: V3; s?: V3; r?: V3 }

/** Many copies of one shape in a single draw call. */
function Copies({ items, geometry, children }: { items: Placement[]; geometry: THREE.BufferGeometry; children: ReactNode }) {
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
    <instancedMesh ref={ref} args={[geometry, undefined, items.length]}>
      {children}
    </instancedMesh>
  );
}

export function Boxes({ items, color, roughness = 0.55, metalness = 0.2 }: { items: Placement[]; color: string; roughness?: number; metalness?: number }) {
  return (
    <Copies items={items} geometry={unitBox}>
      <meshStandardMaterial color={color} roughness={roughness} metalness={metalness} />
    </Copies>
  );
}

/** Light strips: unlit, so they always look switched on. */
export function Strips({ items, color = GOLD }: { items: Placement[]; color?: string }) {
  return (
    <Copies items={items} geometry={unitBox}>
      <meshBasicMaterial color={color} toneMapped={false} />
    </Copies>
  );
}

export function Glow({ position, rotation, size, opacity = 0.35 }: { position: V3; rotation?: V3; size: [number, number]; opacity?: number }) {
  const { glow } = useStoreAssets();
  return (
    <mesh position={position} rotation={rotation}>
      <planeGeometry args={size} />
      <meshBasicMaterial map={glow} transparent opacity={opacity} blending={THREE.AdditiveBlending} depthWrite={false} toneMapped={false} />
    </mesh>
  );
}

export function FloorShadow({ position, size, opacity = 0.75 }: { position: V3; size: [number, number]; opacity?: number }) {
  const { shadow } = useStoreAssets();
  return (
    <mesh position={position} rotation={[-Math.PI / 2, 0, 0]}>
      <planeGeometry args={size} />
      <meshBasicMaterial map={shadow} transparent opacity={opacity} depthWrite={false} />
    </mesh>
  );
}

export function Picture({ map, position, rotation, size, brightness = 1, transparent = false }: {
  map: THREE.Texture; position: V3; rotation?: V3; size: [number, number]; brightness?: number; transparent?: boolean;
}) {
  const c = useMemo(() => new THREE.Color(brightness, brightness, brightness), [brightness]);
  return (
    <mesh position={position} rotation={rotation}>
      <planeGeometry args={size} />
      <meshBasicMaterial map={map} color={c} transparent={transparent} toneMapped={false} />
    </mesh>
  );
}

/** A lit picture frame with a gold edge, facing +z. */
export function Lightbox({ map, position, rotation, size }: { map: THREE.Texture; position: V3; rotation?: V3; size: [number, number] }) {
  const [w, h] = size;
  const edge = useMemo<Placement[]>(() => [
    { p: [0, h / 2 + 0.05, 0.03], s: [w + 0.14, 0.035, 0.05] },
    { p: [0, -h / 2 - 0.05, 0.03], s: [w + 0.14, 0.035, 0.05] },
    { p: [w / 2 + 0.05, 0, 0.03], s: [0.035, h + 0.14, 0.05] },
    { p: [-w / 2 - 0.05, 0, 0.03], s: [0.035, h + 0.14, 0.05] },
  ], [w, h]);
  return (
    <group position={position} rotation={rotation}>
      <Glow position={[0, 0, 0.005]} size={[w * 1.9, h * 1.5]} opacity={0.3} />
      <Picture map={map} position={[0, 0, 0.04]} size={size} />
      <Strips items={edge} />
    </group>
  );
}

/** Makes its contents tappable. A drag to look around does not count as a tap. */
export function Tappable({ onTap, marker, children }: { onTap: () => void; marker?: V3; children: ReactNode }) {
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
        if (e.delta < 8) onTap();
      }}
    >
      {children}
      {marker && (
        <Billboard position={marker}>
          <mesh scale={hover ? 1.35 : 1}>
            <planeGeometry args={[0.13, 0.13]} />
            <meshBasicMaterial map={plus} transparent toneMapped={false} depthWrite={false} />
          </mesh>
        </Billboard>
      )}
    </group>
  );
}

/** Cloth-like sheet the garment artwork is mapped onto: bowed forward with a few ripples. */
function clothGeometry(w: number, h: number, bow: number) {
  const g = new THREE.PlaneGeometry(w, h, 20, 14);
  const pos = g.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i) / (w / 2);
    const y = pos.getY(i) / (h / 2);
    const body = Math.max(0, 1 - x * x * 1.5);
    pos.setZ(i, bow * body + Math.sin(x * 11 + y * 1.5) * 0.008 * (1 - y) - Math.abs(x) * 0.03);
  }
  g.computeVertexNormals();
  return g;
}
const clothGeo = clothGeometry(0.82, 0.9, 0.09);

export function HangingGarment({ kind, color, position, rotation, scale = 1 }: { kind: "tee" | "hoodie"; color: StoreColor; position: V3; rotation?: V3; scale?: number }) {
  const { garments } = useStoreAssets();
  return (
    <group position={position} rotation={rotation} scale={scale}>
      <mesh geometry={clothGeo}>
        <meshStandardMaterial map={garments[kind][color]} alphaTest={0.5} side={THREE.DoubleSide} roughness={0.92} />
      </mesh>
      <mesh position={[0, 0.5, 0.02]}>
        <torusGeometry args={[0.035, 0.006, 6, 14, Math.PI * 1.4]} />
        <meshStandardMaterial color="#c9c9cf" metalness={0.9} roughness={0.3} />
      </mesh>
    </group>
  );
}

/** Garments hung side-on along x, the way a full rail looks. */
export function RailOf({ kind, colors, width, y, spacing = 0.085, scale = 0.86 }: { kind: "tee" | "hoodie"; colors: StoreColor[]; width: number; y: number; spacing?: number; scale?: number }) {
  const { garments } = useStoreAssets();
  const groups = useMemo(() => {
    const n = Math.floor(width / spacing);
    const per = Math.ceil(n / colors.length);
    return colors.map((color, c) => ({
      color,
      items: Array.from({ length: Math.min(per, n - c * per) }, (_, i): Placement => {
        const k = c * per + i;
        return {
          p: [-width / 2 + spacing * (k + 0.5), y, ((k * 7) % 5) * 0.006],
          r: [0, Math.PI / 2 - 0.32 + ((k * 13) % 7) * 0.025, 0],
          s: [scale, scale, scale],
        };
      }),
    }));
  }, [colors, width, y, spacing, scale]);
  return (
    <>
      {groups.map((g) => (
        <Copies key={g.color} items={g.items} geometry={clothGeo}>
          <meshStandardMaterial map={garments[kind][g.color]} alphaTest={0.5} side={THREE.DoubleSide} roughness={0.92} />
        </Copies>
      ))}
    </>
  );
}

/** Free-standing double rail. */
export function FloorRack({ kind, colors, position, rotation }: { kind: "tee" | "hoodie"; colors: StoreColor[]; position: V3; rotation?: V3 }) {
  const frame = useMemo<Placement[]>(() => [
    { p: [-0.8, 0.78, 0], s: [0.035, 1.56, 0.035] },
    { p: [0.8, 0.78, 0], s: [0.035, 1.56, 0.035] },
    { p: [0, 1.55, 0], s: [1.63, 0.035, 0.035] },
    { p: [-0.8, 0.02, 0], s: [0.05, 0.04, 0.6] },
    { p: [0.8, 0.02, 0], s: [0.05, 0.04, 0.6] },
    { p: [0, 0.14, 0], s: [1.6, 0.03, 0.42] },
  ], []);
  return (
    <group position={position} rotation={rotation}>
      <FloorShadow position={[0, 0.012, 0]} size={[2.3, 1.3]} />
      <Boxes items={frame} color="#17181c" metalness={0.7} roughness={0.35} />
      <RailOf kind={kind} colors={colors} width={1.5} y={1.07} />
    </group>
  );
}

/** A neat pile of folded clothes, logo side up. */
export function FoldedStack({ color, position, count = 5 }: { color: StoreColor; position: V3; count?: number }) {
  const { logoStacked } = useStoreAssets();
  const items = useMemo(
    () => Array.from({ length: count }, (_, i): Placement => ({ p: [((i * 5) % 3) * 0.004 - 0.004, 0.028 + i * 0.054, ((i * 7) % 3) * 0.005], r: [0, (((i * 11) % 5) - 2) * 0.012, 0] })),
    [count],
  );
  return (
    <group position={position}>
      <Copies items={items} geometry={foldGeo}>
        <meshStandardMaterial color={STORE_COLORS[color].hex} roughness={0.95} />
      </Copies>
      <mesh position={[0, 0.0285 + count * 0.054, 0.01]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[0.22, 0.134]} />
        <meshStandardMaterial map={logoStacked} transparent roughness={0.9} polygonOffset polygonOffsetFactor={-2} />
      </mesh>
    </group>
  );
}

function capGeometry() {
  const crown = new THREE.SphereGeometry(0.095, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2);
  crown.scale(1, 1.05, 1.12);
  const button = new THREE.SphereGeometry(0.01, 8, 6);
  button.translate(0, 0.1, 0);
  const shape = new THREE.Shape();
  shape.moveTo(-0.092, 0);
  shape.bezierCurveTo(-0.1, 0.13, 0.1, 0.13, 0.092, 0);
  shape.quadraticCurveTo(0, 0.075, -0.092, 0);
  const brim = new THREE.ExtrudeGeometry(shape, { depth: 0.006, bevelEnabled: false, curveSegments: 14 });
  brim.rotateX(Math.PI / 2);
  brim.translate(0, 0.012, 0.045);
  const pos = brim.attributes.position;
  for (let i = 0; i < pos.count; i++) pos.setY(i, pos.getY(i) - pos.getX(i) ** 2 * 3.2 - Math.max(0, pos.getZ(i) - 0.09) * 0.2);
  brim.computeVertexNormals();
  const flat = [crown, button, brim].map((g) => (g.index ? g.toNonIndexed() : g));
  return mergeGeometries(flat)!;
}
const capGeo = capGeometry();
/** Curved patch that sits on the front of the crown. */
const capPatch = new THREE.SphereGeometry(0.0975, 10, 6, Math.PI * 0.32, Math.PI * 0.36, Math.PI * 0.2, Math.PI * 0.2);
capPatch.scale(1, 1.05, 1.12);

export function Caps({ color, items }: { color: StoreColor; items: Placement[] }) {
  const { logoStacked } = useStoreAssets();
  return (
    <>
      <Copies items={items} geometry={capGeo}>
        <meshStandardMaterial color={STORE_COLORS[color].hex} roughness={0.85} side={THREE.DoubleSide} />
      </Copies>
      <Copies items={items} geometry={capPatch}>
        <meshStandardMaterial map={logoStacked} transparent roughness={0.8} side={THREE.DoubleSide} />
      </Copies>
    </>
  );
}

/** Wall section facing +z, `w` metres wide, standing on the floor. */
export function WallBay({ w, title, children }: { w: number; title?: THREE.Texture; children?: ReactNode }) {
  const frame = useMemo<Placement[]>(() => [
    { p: [-w / 2, 1.6, 0.25], s: [0.09, 3.2, 0.5] },
    { p: [w / 2, 1.6, 0.25], s: [0.09, 3.2, 0.5] },
    { p: [0, 3.2, 0.25], s: [w + 0.09, 0.09, 0.5] },
    { p: [0, 0.12, 0.27], s: [w, 0.24, 0.54] },
  ], [w]);
  const lights = useMemo<Placement[]>(() => [
    { p: [-w / 2 + 0.065, 1.7, 0.06], s: [0.025, 2.9, 0.025] },
    { p: [w / 2 - 0.065, 1.7, 0.06], s: [0.025, 2.9, 0.025] },
    { p: [0, 3.13, 0.44], s: [w - 0.12, 0.025, 0.025] },
    { p: [0, 0.25, 0.54], s: [w - 0.12, 0.02, 0.02] },
  ], [w]);
  return (
    <group>
      <mesh position={[0, 1.65, 0.02]}>
        <planeGeometry args={[w, 3.1]} />
        <meshStandardMaterial color="#1b3473" roughness={0.75} />
      </mesh>
      <Glow position={[0, 1.9, 0.03]} size={[w * 1.2, 3.4]} opacity={0.22} />
      <Boxes items={frame} color="#101116" metalness={0.4} roughness={0.45} />
      <Strips items={lights} />
      {title && <Picture map={title} position={[0, 3.52, 0.3]} size={[w * 0.96, w * 0.96 * 0.2]} />}
      {children}
    </group>
  );
}

export function Table({ position, w = 1.7, h = 0.92, d = 1, children }: { position: V3; w?: number; h?: number; d?: number; children?: ReactNode }) {
  const { logoWide } = useStoreAssets();
  const lights = useMemo<Placement[]>(() => [
    { p: [0, h - 0.07, d / 2 + 0.005], s: [w, 0.022, 0.02] },
    { p: [0, h - 0.07, -d / 2 - 0.005], s: [w, 0.022, 0.02] },
    { p: [w / 2 + 0.005, h - 0.07, 0], s: [0.02, 0.022, d] },
    { p: [-w / 2 - 0.005, h - 0.07, 0], s: [0.02, 0.022, d] },
    { p: [0, 0.05, d / 2 + 0.005], s: [w, 0.022, 0.02] },
  ], [w, h, d]);
  const body = useMemo<Placement[]>(() => [{ p: [0, h / 2 - 0.03, 0], s: [w, h - 0.06, d] }], [w, h, d]);
  const top = useMemo<Placement[]>(() => [{ p: [0, h - 0.025, 0], s: [w + 0.08, 0.05, d + 0.08] }], [w, h, d]);
  const lw = Math.min(w * 0.7, 1.5);
  return (
    <group position={position}>
      <FloorShadow position={[0, 0.013, 0]} size={[w * 1.7, d * 2.1]} opacity={0.9} />
      <Boxes items={body} color={NAVY} roughness={0.5} />
      <Boxes items={top} color="#15161b" roughness={0.3} metalness={0.4} />
      <Strips items={lights} />
      <Picture map={logoWide} position={[0, h * 0.47, d / 2 + 0.012]} size={[lw, (lw * 193) / 1024]} transparent />
      <group position={[0, h, 0]}>{children}</group>
    </group>
  );
}

const lathe = (pts: [number, number][]) => {
  const g = new THREE.LatheGeometry(pts.map(([x, y]) => new THREE.Vector2(x, y)), 36);
  g.scale(1, 1, 0.68);
  g.computeVertexNormals();
  return g;
};
const bodyGeo = lathe([[0.001, 0.86], [0.17, 0.9], [0.165, 1.0], [0.14, 1.14], [0.175, 1.32], [0.19, 1.42], [0.15, 1.5], [0.06, 1.545], [0.052, 1.62], [0.001, 1.64]]);
const topGeo = lathe([[0.205, 0.9], [0.21, 0.95], [0.19, 1.12], [0.212, 1.3], [0.222, 1.4], [0.185, 1.49], [0.1, 1.54], [0.085, 1.552]]);
const chestGeo = new THREE.CylinderGeometry(0.226, 0.212, 0.2, 20, 1, true, -0.62, 1.24);
chestGeo.scale(1, 1, 0.71);

export function Mannequin({ kind, color, position, rotation }: { kind: "tee" | "hoodie"; color: StoreColor; position: V3; rotation?: V3 }) {
  const { logoStacked } = useStoreAssets();
  const cloth = STORE_COLORS[color].hex;
  const shorts = kind === "tee" ? STORE_COLORS.navy.hex : "#2c2f36";
  const skin = <meshStandardMaterial color="#1c1d21" roughness={0.38} metalness={0.25} />;
  const fabric = <meshStandardMaterial color={cloth} roughness={0.92} side={THREE.DoubleSide} />;
  const plinth = useMemo<Placement[]>(() => [{ p: [0, 0.1, 0], s: [0.95, 0.2, 0.8] }], []);
  const trim = useMemo<Placement[]>(() => [
    { p: [0, 0.2, 0.4], s: [0.95, 0.018, 0.018] },
    { p: [0.475, 0.2, 0], s: [0.018, 0.018, 0.8] },
    { p: [-0.475, 0.2, 0], s: [0.018, 0.018, 0.8] },
  ], []);
  return (
    <group position={position} rotation={rotation}>
      <FloorShadow position={[0, 0.014, 0]} size={[1.7, 1.5]} opacity={0.9} />
      <Boxes items={plinth} color="#14151a" roughness={0.35} metalness={0.5} />
      <Strips items={trim} />
      <group position={[0, 0.2, 0]} scale={1.08}>
        <mesh geometry={bodyGeo}>{skin}</mesh>
        <mesh position={[0, 1.74, 0.01]} scale={[0.82, 1.18, 0.96]}><sphereGeometry args={[0.105, 28, 20]} />{skin}</mesh>
        <mesh geometry={topGeo}>{fabric}</mesh>
        {[-1, 1].map((s) => (
          <group key={s}>
            <mesh position={[s * 0.095, 0.44, 0]} rotation={[0, 0, s * 0.02]}><capsuleGeometry args={[0.056, 0.78, 6, 16]} />{skin}</mesh>
            <mesh position={[s * 0.1, 0.03, 0.05]} scale={[1, 0.55, 2]}><sphereGeometry args={[0.055, 14, 10]} />{skin}</mesh>
            <mesh position={[s * 0.1, 0.74, 0]}><cylinderGeometry args={[0.105, 0.112, 0.4, 20, 1, true]} /><meshStandardMaterial color={shorts} roughness={0.9} side={THREE.DoubleSide} /></mesh>
            <group position={[s * 0.205, 1.43, 0]} rotation={[0, 0, s * 0.2]}>
              <mesh position={[0, -0.33, 0]}><capsuleGeometry args={[0.036, 0.58, 6, 14]} />{skin}</mesh>
              <mesh><sphereGeometry args={[0.076, 18, 14]} />{fabric}</mesh>
              <mesh position={[0, kind === "tee" ? -0.12 : -0.3, 0]}>
                <cylinderGeometry args={kind === "tee" ? [0.075, 0.088, 0.24, 18, 1, true] : [0.074, 0.05, 0.6, 18, 1, true]} />
                {fabric}
              </mesh>
            </group>
          </group>
        ))}
        {kind === "hoodie" && (
          <>
            <mesh position={[0, 1.555, -0.03]} rotation={[Math.PI / 2 - 0.25, 0, 0]} scale={[1, 0.95, 1.1]}><torusGeometry args={[0.088, 0.04, 12, 28]} />{fabric}</mesh>
            <mesh position={[0, 1.0, 0.135]} rotation={[-0.06, 0, 0]}><boxGeometry args={[0.22, 0.13, 0.02]} />{fabric}</mesh>
          </>
        )}
        <mesh geometry={chestGeo} position={[0, 1.3, 0.002]}>
          <meshStandardMaterial map={logoStacked} transparent roughness={0.9} />
        </mesh>
      </group>
    </group>
  );
}
