"use client";
import { useMemo } from "react";
import * as THREE from "three";
import { useStoreAssets } from "./assets";
import { Boxes, FLAT, Football, Lightbox, OakBoxes, Picture, Sheet, Strips, Tappable, type Placement, type V3 } from "./fixtures";

type Show = (id: string) => void;
const GOLD_METAL = { color: "#ffcb52", metalness: 0.9, roughness: 0.22, emissive: "#8a5a08", emissiveIntensity: 0.6 };

function Trophy() {
  const cup = useMemo(() => new THREE.LatheGeometry(
    [[0, 0.1], [0.07, 0.1], [0.075, 0.115], [0.03, 0.135], [0.018, 0.17], [0.022, 0.2], [0.05, 0.225], [0.088, 0.28], [0.104, 0.35], [0.108, 0.42], [0.114, 0.425], [0.108, 0.43], [0.1, 0.42], [0.094, 0.35], [0.075, 0.29], [0, 0.25]]
      .map(([x, y]) => new THREE.Vector2(x, y)), 40), []);
  const handle = useMemo(() => new THREE.TorusGeometry(0.062, 0.008, 10, 28, Math.PI * 1.25), []);
  const base = useMemo<Placement[]>(() => [{ p: [0, 0.03, 0], s: [0.2, 0.06, 0.2] }, { p: [0, 0.08, 0], s: [0.15, 0.04, 0.15] }], []);
  return (
    <>
      <Boxes items={base} color="#15161b" roughness={0.3} metalness={0.3} />
      <mesh geometry={cup}><meshStandardMaterial {...GOLD_METAL} side={THREE.DoubleSide} /></mesh>
      <mesh geometry={handle} position={[0.122, 0.34, 0]} rotation={[0, 0, -Math.PI * 0.62]}><meshStandardMaterial {...GOLD_METAL} /></mesh>
      <mesh geometry={handle} position={[-0.122, 0.34, 0]} rotation={[0, Math.PI, -Math.PI * 0.62]}><meshStandardMaterial {...GOLD_METAL} /></mesh>
    </>
  );
}

/** A flag belt on a dressmaker's hip form, with a yellow flag hanging at each side. */
function FlagBelt() {
  const belt = useMemo(() => new THREE.CylinderGeometry(0.122, 0.127, 0.036, 48, 1, true).scale(1, 1, 0.72), []);
  const form = useMemo(() => new THREE.LatheGeometry(
    [[0, 0.08], [0.1, 0.08], [0.135, 0.1], [0.152, 0.17], [0.146, 0.25], [0.122, 0.34], [0.116, 0.38], [0.128, 0.45], [0.12, 0.465], [0, 0.468]]
      .map(([x, y]) => new THREE.Vector2(x, y)), 48).scale(1, 1, 0.72), []);
  const flag = useMemo(() => {
    const g = new THREE.PlaneGeometry(0.055, 0.3, 4, 24);
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const down = 0.5 - p.getY(i) / 0.3;
      p.setZ(i, Math.sin(down * 7) * 0.014 * down + p.getX(i) * down * 0.5);
    }
    g.computeVertexNormals();
    return g;
  }, []);
  const stand = useMemo<Placement[]>(() => [{ p: [0, 0.01, 0], s: [0.2, 0.02, 0.16] }, { p: [0, 0.13, 0], s: [0.02, 0.24, 0.02] }], []);
  const clips = useMemo<Placement[]>(() => [{ p: [-0.1, 0.35, 0.066], s: [0.036, 0.046, 0.02] }, { p: [0.1, 0.35, 0.066], s: [0.036, 0.046, 0.02] }, { p: [0, 0.35, 0.094], s: [0.05, 0.042, 0.012] }], []);
  return (
    <>
      <Boxes items={stand} color="#15161b" metalness={0.7} roughness={0.3} />
      <mesh geometry={form}><meshStandardMaterial color="#22366e" roughness={0.95} /></mesh>
      <mesh geometry={belt} position={[0, 0.35, 0]}><meshStandardMaterial color="#16171c" roughness={0.8} side={THREE.DoubleSide} /></mesh>
      <Boxes items={clips} color="#2a2c33" roughness={0.45} />
      {[-0.1, 0.1].map((x) => (
        <mesh key={x} geometry={flag} position={[x * 1.2, 0.2, 0.105]} rotation={[-0.1, x * 4, x * 0.5]}><meshStandardMaterial color="#ffd21f" emissive="#5a4300" roughness={0.6} side={THREE.DoubleSide} /></mesh>
      ))}
    </>
  );
}

const CASE_TOP = 0.86;
const GLASS = 0.56;

/** Three glass boxes on an oak counter, with two framed shirts above. */
export function TrophyCase({ position, rotation, onShow }: { position: V3; rotation: V3; onShow: Show }) {
  const a = useStoreAssets();
  const body = useMemo<Placement[]>(() => [{ p: [0, 0.4, 0.26], s: [2.4, 0.8, 0.46] }], []);
  const top = useMemo<Placement[]>(() => [{ p: [0, CASE_TOP - 0.03, 0.27], s: [2.5, 0.06, 0.54] }], []);
  const light = useMemo<Placement[]>(() => [{ p: [0, CASE_TOP - 0.068, 0.5], s: [2.4, 0.014, 0.014] }], []);
  const xs = [-0.78, 0, 0.78];
  const edges = useMemo<Placement[]>(() => [-0.78, 0, 0.78].flatMap((x): Placement[] => [
    { p: [x, CASE_TOP + 0.015, 0.27], s: [0.6, 0.03, 0.44] },
    ...[-1, 1].flatMap((i): Placement[] => [
      { p: [x + i * 0.295, CASE_TOP + GLASS / 2, 0.485], s: [0.008, GLASS, 0.008] },
      { p: [x + i * 0.295, CASE_TOP + GLASS / 2, 0.055], s: [0.008, GLASS, 0.008] },
      { p: [x + i * 0.295, CASE_TOP + GLASS, 0.27], s: [0.008, 0.008, 0.43] },
      { p: [x, CASE_TOP + GLASS, 0.27 + i * 0.215], s: [0.59, 0.008, 0.008] },
    ]),
  ]), []);
  const ids = ["trophy", "game-ball", "flag-belt"];
  return (
    <group position={position} rotation={rotation}>
      <Sheet kind="shadow" position={[0, 0.012, 0.3]} rotation={FLAT} size={[3.4, 1.4]} opacity={0.7} />
      <Boxes items={body} color="#0c1c42" roughness={0.6} metalness={0.05} />
      <OakBoxes items={top} />
      <Strips items={light} />
      <Boxes items={edges} color="#17181d" metalness={0.7} roughness={0.3} />
      {xs.map((x, i) => (
        <Tappable key={x} onTap={() => onShow(ids[i])} marker={[x + 0.21, CASE_TOP + 0.09, 0.5]}>
          <group position={[x, CASE_TOP + 0.03, 0.27]}>
            <Sheet kind="glow" position={[0, 0.24, -0.2]} size={[0.75, 0.75]} opacity={0.3} />
            {i === 0 && <Trophy />}
            {i === 1 && <group position={[0, 0.17, 0]} scale={1.45}><Football position={[0, 0, 0]} turn={0.45} /></group>}
            {i === 2 && <FlagBelt />}
          </group>
          <mesh position={[x, CASE_TOP + GLASS / 2, 0.27]}>
            <boxGeometry args={[0.59, GLASS, 0.43]} />
            <meshStandardMaterial color="#cfe0ff" transparent opacity={0.07} roughness={0.05} metalness={0.2} depthWrite={false} />
          </mesh>
        </Tappable>
      ))}
      <Tappable onTap={() => onShow("jersey-12")}><Lightbox map={a.jersey12} position={[-0.62, 2.06, 0]} size={[0.84, 1]} /></Tappable>
      <Tappable onTap={() => onShow("jersey-16")}><Lightbox map={a.jersey16} position={[0.62, 2.06, 0]} size={[0.84, 1]} /></Tappable>
      <Picture map={a.trophySign} position={[0, 2.8, 0.02]} size={[1.7, (1.7 * 150) / 1024]} transparent />
    </group>
  );
}

const PANEL_W = 1.06;
const PANEL_H = (PANEL_W * 330) / 560;

export function SponsorWall({ position, rotation, onShow }: { position: V3; rotation: V3; onShow: Show }) {
  const a = useStoreAssets();
  const spots = useMemo(() => [2.22, 1.5, 0.78].flatMap((y) => [-0.59, 0.59].map((x): V3 => [x, y, 0])), []);
  const backs = useMemo<Placement[]>(() => spots.map(([x, y]) => ({ p: [x, y, 0.02], s: [PANEL_W + 0.03, PANEL_H + 0.03, 0.04] })), [spots]);
  const line = useMemo<Placement[]>(() => [{ p: [0, 2.64, 0.012], s: [2.24, 0.016, 0.014] }], []);
  return (
    <group position={position} rotation={rotation}>
      <Picture map={a.sponsorSign} position={[0, 2.83, 0.015]} size={[1.95, (1.95 * 150) / 1024]} transparent />
      <Strips items={line} />
      <Boxes items={backs} color="#14161c" roughness={0.4} metalness={0.4} />
      <Tappable onTap={() => onShow("sponsor-wall")}>
        {spots.map(([x, y]) => <Picture key={`${x}${y}`} map={a.sponsorPanel} position={[x, y, 0.043]} size={[PANEL_W, PANEL_H]} brightness={0.9} />)}
      </Tappable>
    </group>
  );
}

export function SponsorBanner({ position, rotation, onShow }: { position: V3; rotation: V3; onShow: Show }) {
  const a = useStoreAssets();
  return (
    <Tappable onTap={() => onShow("sponsor-banner")}>
      <Lightbox map={a.sponsorBanner} position={position} rotation={rotation} size={[1.06, 1.946]} />
    </Tappable>
  );
}
