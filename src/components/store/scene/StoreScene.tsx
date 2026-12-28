"use client";
import { Suspense, useMemo } from "react";
import { Canvas } from "@react-three/fiber";
import { Environment, Lightformer, MeshReflectorMaterial } from "@react-three/drei";
import * as THREE from "three";
import { STORE_STOPS, type StoreColor } from "@/lib/store/products";
import { StoreAssetsProvider, useStoreAssets } from "./assets";
import { CameraRig } from "./CameraRig";
import {
  Boxes, Caps, FloorRack, FoldedStack, Glow, HangingGarment, Lightbox, Mannequin, Picture, RailOf, Strips, Table, Tappable, WallBay,
  type Placement,
} from "./fixtures";

const COLORS: StoreColor[] = ["black", "navy", "yellow", "white"];
const BACK = -15;

type Pick = (id: string) => void;

function Shell({ fancy }: { fancy: boolean }) {
  const a = useStoreAssets();
  const walls = useMemo<Placement[]>(() => [
    { p: [-7.1, 2.1, BACK / 2], s: [0.2, 4.2, -BACK] },
    { p: [7.1, 2.1, BACK / 2], s: [0.2, 4.2, -BACK] },
    { p: [0, 2.1, BACK - 0.1], s: [14.4, 4.2, 0.2] },
  ], []);
  const black = useMemo<Placement[]>(() => [
    // Shop front: header, side panels, dark returns either side.
    { p: [0, 4.35, 0], s: [22, 1.9, 0.5] },
    { p: [-7.2, 1.7, 0], s: [8, 3.4, 0.5] },
    { p: [7.2, 1.7, 0], s: [8, 3.4, 0.5] },
    { p: [0, 7.4, 0.1], s: [22, 4.2, 0.4] },
    // Ceiling and beams.
    { p: [0, 4.3, BACK / 2], s: [14.4, 0.1, -BACK] },
    ...Array.from({ length: 7 }, (_, i): Placement => ({ p: [0, 4.05, -1.6 - i * 2.1], s: [14, 0.12, 0.08] })),
    { p: [-4.6, 3.95, BACK / 2], s: [0.07, 0.07, -BACK] },
    { p: [4.6, 3.95, BACK / 2], s: [0.07, 0.07, -BACK] },
  ], []);
  const gold = useMemo<Placement[]>(() => [
    { p: [0, 3.43, 0.27], s: [10.9, 0.04, 0.04] },
    { p: [-3.22, 1.7, 0.27], s: [0.04, 3.4, 0.04] },
    { p: [3.22, 1.7, 0.27], s: [0.04, 3.4, 0.04] },
    { p: [-6.98, 3.85, BACK / 2], s: [0.03, 0.04, -BACK - 0.6] },
    { p: [6.98, 3.85, BACK / 2], s: [0.03, 0.04, -BACK - 0.6] },
    { p: [0, 3.85, BACK + 0.03], s: [13.8, 0.04, 0.03] },
  ], []);
  const white = useMemo<Placement[]>(() => {
    const ring = (z: number, w: number, d: number): Placement[] => [
      { p: [0, 3.88, z - d / 2], s: [w, 0.04, 0.07] },
      { p: [0, 3.88, z + d / 2], s: [w, 0.04, 0.07] },
      { p: [-w / 2, 3.88, z], s: [0.07, 0.04, d] },
      { p: [w / 2, 3.88, z], s: [0.07, 0.04, d] },
    ];
    return [...ring(-3.6, 5.2, 2.6), ...ring(-3.6, 3.4, 1.3), ...ring(-8.2, 5.2, 2.6), ...ring(-12, 5.2, 1.6)];
  }, []);
  return (
    <>
      <Boxes items={walls} color="#0f2455" roughness={0.8} metalness={0} />
      <Boxes items={black} color="#0b0c10" roughness={1} metalness={0} />
      <Strips items={gold} />
      <Strips items={white} color="#fff6e2" />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]}>
        <planeGeometry args={[40, 40]} />
        {fancy ? (
          <MeshReflectorMaterial map={a.concrete} color="#8b8c92" resolution={512} blur={[260, 90]} mixBlur={1} mixStrength={5} mirror={0.45} roughness={0.75} metalness={0.35} depthScale={0} />
        ) : (
          <meshStandardMaterial map={a.concrete} color="#777a82" roughness={0.85} metalness={0.1} />
        )}
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.008, -5.6]}>
        <planeGeometry args={[4.2, 10]} />
        <meshStandardMaterial map={a.carpet} roughness={1} />
      </mesh>
    </>
  );
}

function ShopFront({ pick }: { pick: Pick }) {
  const a = useStoreAssets();
  return (
    <>
      <Glow position={[0, 4.35, 0.27]} size={[9.5, 3]} opacity={0.22} />
      <Picture map={a.logoWide} position={[0, 4.35, 0.3]} size={[6.6, (6.6 * 193) / 1024]} brightness={1.08} transparent />
      <Lightbox map={a.hostLeft} position={[-4.32, 1.72, 0.26]} size={[1.52, 3.04]} />
      <Lightbox map={a.hostRight} position={[4.32, 1.72, 0.26]} size={[1.52, 3.04]} />
      <Tappable onTap={() => pick("hoodie-navy")} marker={[-2.12, 1.95, 1.05]}>
        <Mannequin kind="hoodie" color="navy" position={[-2.35, 0, 0.5]} rotation={[0, 0.22, 0]} />
      </Tappable>
      <Tappable onTap={() => pick("tee-yellow")} marker={[2.12, 1.95, 1.05]}>
        <Mannequin kind="tee" color="yellow" position={[2.35, 0, 0.5]} rotation={[0, -0.22, 0]} />
      </Tappable>
    </>
  );
}

function ShopFloor({ pick }: { pick: Pick }) {
  return (
    <>
      <Table position={[0, 0, -3.6]}>
        {(["navy", "yellow", "black"] as const).map((c, i) => (
          <Tappable key={c} onTap={() => pick(`tee-${c}`)}>
            <FoldedStack color={c} position={[-0.54 + i * 0.54, 0, 0.2]} />
          </Tappable>
        ))}
        {(["white", "navy", "yellow"] as const).map((c, i) => (
          <Tappable key={c} onTap={() => pick(`hoodie-${c}`)}>
            <FoldedStack color={c} position={[-0.54 + i * 0.54, 0, -0.22]} count={7} />
          </Tappable>
        ))}
      </Table>
      <Table position={[0, 0, -7.2]}>
        {(["black", "yellow", "navy"] as const).map((c, i) => (
          <Tappable key={c} onTap={() => pick(`hoodie-${c}`)}>
            <FoldedStack color={c} position={[-0.54 + i * 0.54, 0, 0]} count={6} />
          </Tappable>
        ))}
      </Table>
      <FloorRack kind="hoodie" colors={["navy", "black"]} position={[-3, 0, -2.2]} rotation={[0, 0.5, 0]} />
      <FloorRack kind="tee" colors={["yellow", "white", "navy"]} position={[3, 0, -2.2]} rotation={[0, -0.5, 0]} />
      <FloorRack kind="tee" colors={["black", "yellow"]} position={[-3.3, 0, -9.6]} rotation={[0, 0.35, 0]} />
    </>
  );
}

const PAIRS: StoreColor[][] = [["black", "navy"], ["yellow", "white"]];
const BAY = 2.4;

function ClothingWall({ kind, pick }: { kind: "tee" | "hoodie"; pick: Pick }) {
  const a = useStoreAssets();
  const rail = useMemo<Placement[]>(() => [
    { p: [0, 2.93, 0.3], s: [BAY - 0.1, 0.03, 0.03] },
    { p: [0, 1.72, 0.3], s: [BAY - 0.1, 0.03, 0.03] },
    { p: [0, 1.8, 0.24], s: [BAY - 0.1, 0.035, 0.44] },
  ], []);
  return (
    <>
      {PAIRS.map((pair, b) => (
        <group key={b} position={[(b - 0.5) * BAY, 0, 0]}>
          <WallBay w={BAY} title={b === 0 ? (kind === "tee" ? a.teesTitle : a.hoodiesTitle) : undefined}>
            <Boxes items={rail} color="#1a1b20" metalness={0.7} roughness={0.35} />
            {pair.map((c, i) => (
              <Tappable key={c} onTap={() => pick(`${kind}-${c}`)} marker={[(i - 0.5) * 1.12 + 0.36, 2.02, 0.56]}>
                <HangingGarment kind={kind} color={c} position={[(i - 0.5) * 1.12, 2.37, 0.34]} scale={1.08} />
              </Tappable>
            ))}
            <group position={[0, 0, 0.3]}>
              <RailOf kind={kind} colors={b === 0 ? ["navy", "black"] : ["white", "yellow"]} width={BAY - 0.6} y={1.24} />
            </group>
            {(b === 0 ? (["navy", "black", "navy", "black"] as const) : (["white", "yellow", "white", "yellow"] as const)).map((c, i) => (
              <FoldedStack key={i} color={c} position={[(i - 1.5) * 0.53, 0.24, 0.3]} count={5} />
            ))}
          </WallBay>
          {b === 1 && <Picture map={a.logoWide} position={[0, 3.52, 0.3]} size={[1.9, (1.9 * 193) / 1024]} transparent />}
        </group>
      ))}
    </>
  );
}

const CAP_LEVELS = [0.55, 1.02, 1.49, 1.96, 2.43];

function CapWall({ pick }: { pick: Pick }) {
  const a = useStoreAssets();
  const w = 2.9;
  const boards = useMemo<Placement[]>(() => CAP_LEVELS.map((y) => ({ p: [0, y - 0.02, 0.24], s: [w - 0.1, 0.035, 0.44] })), []);
  const under = useMemo<Placement[]>(() => CAP_LEVELS.map((y) => ({ p: [0, y - 0.045, 0.45], s: [w - 0.14, 0.014, 0.014] })), []);
  return (
    <WallBay w={w} title={a.capsTitle}>
      <Boxes items={boards} color="#15161b" roughness={0.4} />
      <Strips items={under} />
      {COLORS.map((c, i) => {
        const x = (i - 1.5) * 0.68;
        const items = CAP_LEVELS.flatMap((y): Placement[] => [
          { p: [x - 0.165, y, 0.2], s: [1.55, 1.55, 1.55], r: [0, 0.1, 0] },
          { p: [x + 0.165, y, 0.2], s: [1.55, 1.55, 1.55], r: [0, -0.1, 0] },
        ]);
        return (
          <Tappable key={c} onTap={() => pick(`cap-${c}`)} marker={[x, 1.9, 0.56]}>
            <Caps color={c} items={items} />
          </Tappable>
        );
      })}
    </WallBay>
  );
}

function BackWall() {
  const a = useStoreAssets();
  const register = useMemo<Placement[]>(() => [
    { p: [0.55, 1.12, 0], s: [0.3, 0.03, 0.24] },
    { p: [0.55, 1.22, 0], s: [0.04, 0.2, 0.04] },
    { p: [0.55, 1.4, 0.02], s: [0.46, 0.3, 0.03], r: [-0.15, 0, 0] },
    { p: [-0.7, 1.16, 0], s: [0.36, 0.12, 0.28] },
  ], []);
  return (
    <>
      <group position={[0, 2.35, BACK + 0.02]}>
        <Lightbox map={a.screen} position={[0, 0, 0]} size={[4.5, 2.25]} />
        <Lightbox map={a.hostsTogether} position={[3.85, -0.05, 0]} size={[2.1, 2.1]} />
        <Lightbox map={a.fieldSmile} position={[-3.85, -0.05, 0]} size={[2.05, 2.1]} />
      </group>
      <Table position={[0, 0, -12.9]} w={3.2} h={1.1} d={0.8} />
      <group position={[0, 0, -12.9]}>
        <Boxes items={register} color="#0d0e12" roughness={0.3} metalness={0.4} />
      </group>
    </>
  );
}

function Benches() {
  const items = useMemo<Placement[]>(() => [
    { p: [-6.1, 0.24, -10.9], s: [0.7, 0.42, 2.2] },
    { p: [6.2, 0.24, -13.3], s: [0.7, 0.42, 1.4] },
  ], []);
  return <Boxes items={items} color="#101a36" roughness={0.6} />;
}

function Shop({ pick, fancy }: { pick: Pick; fancy: boolean }) {
  const a = useStoreAssets();
  const left: [number, number, number] = [0, Math.PI / 2, 0];
  const right: [number, number, number] = [0, -Math.PI / 2, 0];
  return (
    <>
      <Shell fancy={fancy} />
      <ShopFront pick={pick} />
      <ShopFloor pick={pick} />
      <group position={[7, 0, -5]} rotation={right}><ClothingWall kind="tee" pick={pick} /></group>
      <group position={[-7, 0, -5]} rotation={left}><ClothingWall kind="hoodie" pick={pick} /></group>
      <group position={[7, 0, -10.6]} rotation={right}><CapWall pick={pick} /></group>
      <Lightbox map={a.actionRun} position={[6.98, 2, -8.28]} rotation={right} size={[1.3, 1.625]} />
      <Lightbox map={a.hostRight} position={[6.98, 1.75, -1.5]} rotation={right} size={[1.2, 2.4]} />
      <Lightbox map={a.hostLeft} position={[-6.98, 1.75, -1.5]} rotation={left} size={[1.2, 2.4]} />
      <Lightbox map={a.actionRun} position={[-6.98, 2.05, -9.3]} rotation={left} size={[1.9, 2.375]} />
      <Lightbox map={a.slogan} position={[-6.98, 2.05, -12.3]} rotation={left} size={[1.4, 2.35]} />
      <BackWall />
      <Benches />
    </>
  );
}

export default function StoreScene({ stop, instant, onPick, onReady }: { stop: number; instant: boolean; onPick: Pick; onReady: () => void }) {
  // Mirror-like floors draw the shop twice, so keep them for devices with a mouse.
  const fancy = useMemo(() => window.matchMedia("(pointer: fine)").matches, []);
  return (
    <Canvas
      frameloop="demand"
      dpr={[1, fancy ? 2 : 1.75]}
      camera={{ position: STORE_STOPS[0].position, near: 0.1, far: 60, fov: 50 }}
      gl={{ antialias: true, powerPreference: "high-performance", toneMapping: THREE.ACESFilmicToneMapping }}
      style={{ touchAction: "pan-y" }}
      aria-hidden="true"
    >
      <color attach="background" args={["#050609"]} />
      <ambientLight intensity={0.75} color="#cfd9ff" />
      <hemisphereLight args={["#fff3d6", "#1a2238", 0.9]} />
      <pointLight position={[0, 3, 5]} intensity={46} distance={12} color="#fff1d0" />
      <pointLight position={[0, 2.9, -2.4]} intensity={26} distance={11} color="#fff4e0" />
      <pointLight position={[3.8, 2.7, -5]} intensity={30} distance={7} color="#ffedc4" />
      <pointLight position={[-3.8, 2.7, -5]} intensity={30} distance={7} color="#ffedc4" />
      <pointLight position={[3.6, 2.7, -10.6]} intensity={28} distance={8} color="#ffedc4" />
      <pointLight position={[-1.2, 2.8, -10.4]} intensity={26} distance={9} color="#fff4e0" />
      <CameraRig stop={stop} instant={instant} />
      <Suspense fallback={null}>
        <StoreAssetsProvider onReady={onReady}>
          <Shop pick={onPick} fancy={fancy} />
        </StoreAssetsProvider>
      </Suspense>
      <Environment resolution={64} frames={1}>
        <color attach="background" args={["#0a1230"]} />
        <Lightformer intensity={3} position={[0, 4, 0]} rotation={[Math.PI / 2, 0, 0]} scale={[6, 3, 1]} color="#fff4de" />
        <Lightformer intensity={1.5} position={[-6, 1.5, 0]} rotation={[0, Math.PI / 2, 0]} scale={[8, 0.4, 1]} color="#FDDD58" />
        <Lightformer intensity={1.5} position={[6, 1.5, 0]} rotation={[0, -Math.PI / 2, 0]} scale={[8, 0.4, 1]} color="#FDDD58" />
      </Environment>
    </Canvas>
  );
}
