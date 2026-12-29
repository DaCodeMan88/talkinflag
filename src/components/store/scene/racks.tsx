"use client";
import { useMemo } from "react";
import * as THREE from "three";
import { BEST_SELLER_IDS, getStoreProduct } from "@/lib/store/products";
import { useStoreAssets } from "./assets";
import { Boxes, Copies, FLAT, HangingRow, Picture, Sheet, type Placement, type V3 } from "./fixtures";

type Pick = (id: string, from: THREE.Vector3) => void;
const BLACK = { color: "#0d0e12", metalness: 0.7, roughness: 0.35 };

function Sign({ map, position, turn, size }: { map: THREE.Texture; position: V3; turn: number; size: [number, number] }) {
  const board = useMemo<Placement[]>(() => [{ p: [0, 0, 0], s: [size[0] + 0.03, size[1] + 0.03, 0.02] }], [size]);
  return (
    <group position={position} rotation={[0, turn, 0]}>
      <Boxes items={board} color="#FDDD58" roughness={0.5} metalness={0.1} />
      <Picture map={map} position={[0, 0, 0.0115]} size={size} />
      <Picture map={map} position={[0, 0, -0.0115]} rotation={[0, Math.PI, 0]} size={size} />
    </group>
  );
}

const BEST_SIGN: [number, number] = [0.74, 0.188];
const RAIL = 1.56;
const TOP = 1.72;

/** A square black frame with a shelf on top and a rail looping all the way round, clothes on both long sides. */
export function BestSellerRack({ position, turn, pick }: { position: V3; turn: number; pick: Pick }) {
  const a = useStoreAssets();
  const frame = useMemo<Placement[]>(() => [
    ...[-0.62, 0.62].flatMap((x) => [-0.17, 0.17].map((z): Placement => ({ p: [x, TOP / 2, z], s: [0.035, TOP, 0.035] }))),
    { p: [0, 0.02, 0], s: [1.36, 0.04, 0.6] },
    { p: [0, TOP, 0], s: [1.36, 0.03, 0.42] },
    { p: [0, RAIL, -0.27], s: [1.6, 0.026, 0.026] },
    { p: [0, RAIL, 0.27], s: [1.6, 0.026, 0.026] },
    { p: [-0.8, RAIL, 0], s: [0.026, 0.026, 0.566] },
    { p: [0.8, RAIL, 0], s: [0.026, 0.026, 0.566] },
    { p: [-0.62, RAIL, 0], s: [0.026, 0.026, 0.54] },
    { p: [0.62, RAIL, 0], s: [0.026, 0.026, 0.54] },
  ], []);
  // One row on each long side, turned part of the way out so the prints can be seen.
  const clothes = useMemo(() => {
    const [first, second, third, fourth] = BEST_SELLER_IDS;
    const row = (ids: string[], z: number, turn: number) => ids.map((id, i) => ({ id, p: [0.42 - i * 0.26, RAIL + 0.013, z] as V3, turn }));
    return [...row([first, second, third, fourth], 0.27, 0.95), ...row([fourth, third, second, first], -0.27, 0.95 + Math.PI)];
  }, []);
  return (
    <group position={position} rotation={[0, turn, 0]}>
      <Sheet kind="shadow" position={[0, 0.011, 0]} rotation={FLAT} size={[2.5, 1.7]} opacity={0.75} />
      <Boxes items={frame} {...BLACK} shadows />
      <HangingRow items={clothes} scale={0.88} onPick={pick} />
      <Sign map={a.bestSign} position={[0, TOP + 0.125, 0.19]} turn={0} size={BEST_SIGN} />
    </group>
  );
}

const RING = 0.457;
const RING_Y = 1.42;
const MYSTERY_SIGN: [number, number] = [0.6, 0.27];
/** Each 1 of 1 hangs here once only; the limited sets fill the rest. */
const ROUND_IDS = [
  "drop-sunset", "drop-color-block", "drop-splatter", "drop-sunset", "drop-tie-dye", "drop-checker",
  "drop-topo", "drop-color-block", "drop-checker", "drop-sunset", "drop-color-block", "drop-checker",
];
const tagGeo = new THREE.PlaneGeometry(0.085, 0.053);

/** Little card tags at the shoulder that say how rare each piece is. */
function RarityTags({ items }: { items: { id: string; p: V3; turn: number }[] }) {
  const { tags } = useStoreAssets();
  const groups = useMemo(() => (["1 of 1", "Limited set"] as const).map((rarity) => ({
    rarity,
    places: items.filter(({ id }) => getStoreProduct(id)?.rarity === rarity).map(({ p, turn }): Placement => {
      const at = new THREE.Vector3(0.12, -0.17, 0.075).applyEuler(new THREE.Euler(0, turn, 0));
      return { p: [p[0] + at.x, p[1] + at.y, p[2] + at.z], r: [0, turn, 0] };
    }),
  })), [items]);
  return groups.map(({ rarity, places }) => (
    <Copies key={rarity} items={places} geometry={tagGeo}><meshBasicMaterial map={tags[rarity]} side={THREE.DoubleSide} toneMapped={false} /></Copies>
  ));
}

/** A 36 inch round chrome rack on four splayed legs. */
export function RoundRack({ position, pick }: { position: V3; pick: Pick }) {
  const a = useStoreAssets();
  const ring = useMemo(() => new THREE.TorusGeometry(RING, 0.0125, 12, 72).rotateX(Math.PI / 2), []);
  const rod = useMemo(() => new THREE.CylinderGeometry(0.0125, 0.0125, 1, 14), []);
  const rods = useMemo<Placement[]>(() => {
    const between = (from: V3, to: V3): Placement => {
      const f = new THREE.Vector3(...from), t = new THREE.Vector3(...to);
      const way = t.clone().sub(f);
      const r = new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), way.clone().normalize()));
      return { p: f.add(t).multiplyScalar(0.5).toArray() as V3, s: [1, way.length(), 1], r: [r.x, r.y, r.z] };
    };
    const at = (i: number, radius: number, y: number): V3 => [Math.cos((i + 0.5) * Math.PI / 2) * radius, y, Math.sin((i + 0.5) * Math.PI / 2) * radius];
    return [
      ...[0, 1, 2, 3].map((i) => between(at(i, 0.47, 0.01), at(i, 0.27, RING_Y - 0.02))),
      ...[0, 1].map((i) => between(at(i, RING, RING_Y - 0.01), at(i + 2, RING, RING_Y - 0.01))),
      ...[0, 1].map((i) => between(at(i, 0.4, 0.5), at(i + 2, 0.4, 0.5))),
      between([0, RING_Y, 0], [0, RING_Y + 0.24, 0]),
    ];
  }, []);
  const clothes = useMemo(() => ROUND_IDS.map((id, i) => {
    const angle = (i / ROUND_IDS.length) * Math.PI * 2;
    // Hung square to the ring, then turned out a little so the fronts can be seen.
    return { id, p: [Math.cos(angle) * RING, RING_Y + 0.0125, Math.sin(angle) * RING] as V3, turn: -angle + 0.42 };
  }), []);
  const chrome = <meshStandardMaterial color="#dfe2e8" metalness={0.95} roughness={0.18} emissive="#5c6068" emissiveIntensity={0.25} />;
  return (
    <group position={position}>
      <Sheet kind="shadow" position={[0, 0.011, 0]} rotation={FLAT} size={[2, 2]} opacity={0.75} />
      <mesh geometry={ring} position={[0, RING_Y, 0]}>{chrome}</mesh>
      <Copies items={rods} geometry={rod}>{chrome}</Copies>
      <HangingRow items={clothes} scale={0.72} onPick={pick} />
      <RarityTags items={clothes} />
      <Sign map={a.mysterySign} position={[0, RING_Y + 0.34, 0]} turn={-0.55} size={MYSTERY_SIGN} />
    </group>
  );
}
