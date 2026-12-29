"use client";
import { useMemo } from "react";
import * as THREE from "three";
import { getStoreProduct } from "@/lib/store/products";
import { useStoreAssets } from "./assets";
import { Boxes, Copies, FLAT, Product, ProductCopies, Sheet, Tappable, type Placement, type V3 } from "./fixtures";

type Pick = (id: string, from: THREE.Vector3) => void;

const cupGeo = new THREE.CylinderGeometry(0.042, 0.038, 0.1, 28, 1, true);
const bandGeo = new THREE.CylinderGeometry(0.0425, 0.0415, 0.014, 28, 1, true);

/** Pencil holders full of mini flags. */
export function FlagCups({ cups, pick }: { cups: V3[]; pick: Pick }) {
  const { height } = useStoreAssets().products["mini-flag"];
  const width = getStoreProduct("mini-flag")!.width;
  const flags = useMemo<Placement[]>(() => cups.flatMap(([x, y, z], c) => [0.15, 1.35, 2.7, -0.95, -2.2].map((turn, i): Placement => {
    const lean = new THREE.Euler(Math.sin(i * 2.1 + c) * 0.1, turn, -0.1 - (i % 3) * 0.05);
    // The stick is 43% of the picture's width left of its middle; that is the part that stands in the cup.
    const middle = new THREE.Vector3(width * 0.43, height / 2, 0).applyEuler(lean);
    return { p: [x + middle.x + Math.cos(i * 1.3) * 0.012, y + 0.006 + middle.y, z + middle.z + Math.sin(i * 1.3) * 0.012], r: [lean.x, lean.y, lean.z] };
  })), [cups, height, width]);
  const holders = useMemo<Placement[]>(() => cups.map(([x, y, z]) => ({ p: [x, y + 0.05, z] })), [cups]);
  const bands = useMemo<Placement[]>(() => cups.map(([x, y, z]) => ({ p: [x, y + 0.082, z] })), [cups]);
  return (
    <Tappable onTap={(p) => pick("mini-flag", p)}>
      {cups.map((p) => <Sheet key={p.join()} kind="shadow" position={[p[0], p[1] + 0.003, p[2]]} rotation={FLAT} size={[0.17, 0.17]} opacity={0.7} />)}
      <Copies items={holders} geometry={cupGeo}><meshStandardMaterial color="#14285c" roughness={0.45} side={THREE.DoubleSide} /></Copies>
      <Copies items={bands} geometry={bandGeo}><meshStandardMaterial color="#FDDD58" roughness={0.5} /></Copies>
      <ProductCopies id="mini-flag" items={flags} />
    </Tappable>
  );
}

const LEAN = -0.26;

/** Printed notebooks standing in for the digital products: one on a stand, with a few more lying in front. */
export function Notebooks({ id, position, pick }: { id: string; position: V3; pick: Pick }) {
  const { height } = useStoreAssets().products[id];
  const width = getStoreProduct(id)!.width;
  const stand = useMemo<Placement[]>(() => [
    { p: [0, 0.008, 0.02], s: [width * 0.8, 0.016, 0.12] },
    { p: [0, 0.02, 0.07], s: [width * 0.8, 0.02, 0.01] },
    { p: [0, height * 0.32, -0.052], s: [0.02, height * 0.62, 0.008], r: [LEAN, 0, 0] },
  ], [width, height]);
  const pages = useMemo<Placement[]>(() => [{ p: [width * 0.03, 0, -0.009], s: [width * 0.9, height * 0.97, 0.014] }], [width, height]);
  const pile = useMemo<Placement[]>(() => [0, 1, 2].map((i) => ({ p: [0.004 * i, 0.009 + i * 0.018, 0.25], s: [width * 0.9, 0.013, height * 0.97], r: [0, 0.05 * (i - 1), 0] })), [width, height]);
  return (
    <group position={position}>
      <Tappable onTap={(p) => pick(id, p)}>
        <Boxes items={stand} color="#101116" roughness={0.4} metalness={0.5} />
        <group position={[0, 0.02 + (height / 2) * Math.cos(LEAN), 0.028]} rotation={[LEAN, 0, 0]}>
          <Boxes items={pages} color="#f1eee6" roughness={0.9} metalness={0} />
          <Product id={id} />
        </group>
        <Sheet kind="shadow" position={[0, 0.004, 0.25]} rotation={FLAT} size={[0.32, 0.42]} opacity={0.6} />
        <Boxes items={pile} color="#f1eee6" roughness={0.9} metalness={0} />
        <group position={[0.008, 0.054, 0.25]} rotation={[-Math.PI / 2, 0, 0.05]}><Product id={id} /></group>
      </Tappable>
    </group>
  );
}
