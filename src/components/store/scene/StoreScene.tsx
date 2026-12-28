"use client";
import { Suspense, useCallback, useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Environment, Lightformer } from "@react-three/drei";
import * as THREE from "three";
import { STORE_STOPS } from "@/lib/store/products";
import { StoreAssetsProvider, useStoreAssets } from "./assets";
import { CameraRig } from "./CameraRig";
import { FloatingProduct } from "./FloatingProduct";
import { SlidingRack } from "./SlidingRack";
import { Boxes, Copies, FLAT, FoldedStack, Lightbox, OakBoxes, Picture, PlainOakBoxes, Product, Sheet, Strips, Table, Tappable, type Placement, type V3 } from "./fixtures";

const W = 10;
const H = 3.6;
const BACK = -5.3;
const FRONT = 5.8;
const DEPTH = FRONT - BACK;
const MID = (FRONT + BACK) / 2;
const RACK_Z = -4.65;
const BEANIES_Z = -1.1;

const FACE_RIGHT: V3 = [0, Math.PI / 2, 0];
const FACE_LEFT: V3 = [0, -Math.PI / 2, 0];

type Pick = (id: string, from: THREE.Vector3) => void;

function Wall({ position, rotation, width, color }: { position: V3; rotation?: V3; width: number; color: string }) {
  const { plaster } = useStoreAssets();
  return (
    <group position={position} rotation={rotation}>
      <mesh receiveShadow>
        <planeGeometry args={[width, H]} />
        <meshStandardMaterial map={plaster} color={color} roughness={0.94} />
      </mesh>
      <Sheet kind="corner" position={[0, 0, 0.004]} size={[width, H]} opacity={0.75} />
    </group>
  );
}

function Room() {
  const { floor, rug } = useStoreAssets();
  const trim = useMemo<Placement[]>(() => [
    { p: [-W / 2 + 0.012, 0.06, MID], s: [0.024, 0.12, DEPTH] },
    { p: [W / 2 - 0.012, 0.06, MID], s: [0.024, 0.12, DEPTH] },
    { p: [0, 0.06, BACK + 0.012], s: [W, 0.12, 0.024] },
  ], []);
  const ceiling = useMemo<Placement[]>(() => [
    { p: [0, H + 0.05, MID], s: [W, 0.1, DEPTH] },
    // Light tracks.
    { p: [-3.3, H - 0.12, MID - 0.4], s: [0.04, 0.035, DEPTH - 1.6] },
    { p: [3.3, H - 0.12, MID - 0.4], s: [0.04, 0.035, DEPTH - 1.6] },
    { p: [0, H - 0.12, -3.2], s: [5.6, 0.035, 0.04] },
  ], []);
  const heads = useMemo<Placement[]>(() => [
    ...[-4, -2.2, -0.4, 1.4, 3.2].flatMap((z): Placement[] => [
      { p: [-3.42, H - 0.24, z], r: [0, 0, -0.6] },
      { p: [3.42, H - 0.24, z], r: [0, 0, 0.6] },
    ]),
    ...[-2.2, -1.1, 0, 1.1, 2.2].map((x): Placement => ({ p: [x, H - 0.24, -3.3], r: [0.6, 0, 0] })),
  ], []);
  const lenses = useMemo<Placement[]>(() => heads.map(({ p, r }) => ({
    p: new THREE.Vector3(0, -0.096, 0).applyEuler(new THREE.Euler(...r!)).add(new THREE.Vector3(...p)).toArray() as V3, r,
  })), [heads]);
  const headGeo = useMemo(() => new THREE.CylinderGeometry(0.045, 0.055, 0.19, 18), []);
  const lensGeo = useMemo(() => new THREE.CylinderGeometry(0.044, 0.044, 0.004, 18), []);
  const cove = useMemo<Placement[]>(() => [
    { p: [-W / 2 + 0.03, H - 0.03, MID], s: [0.02, 0.02, DEPTH] },
    { p: [W / 2 - 0.03, H - 0.03, MID], s: [0.02, 0.02, DEPTH] },
  ], []);
  return (
    <>
      <Wall position={[0, H / 2, BACK]} width={W} color="#e9e1d3" />
      <Wall position={[-W / 2, H / 2, MID]} rotation={FACE_RIGHT} width={DEPTH} color="#e4dbcc" />
      <Wall position={[W / 2, H / 2, MID]} rotation={FACE_LEFT} width={DEPTH} color="#1a3063" />
      <Wall position={[0, H / 2, FRONT]} rotation={[0, Math.PI, 0]} width={W} color="#1a3063" />
      <Boxes items={trim} color="#101116" roughness={0.6} />
      <Boxes items={ceiling} color="#0e0f13" roughness={0.95} metalness={0} />
      <Copies items={heads} geometry={headGeo}><meshStandardMaterial color="#17181d" roughness={0.4} metalness={0.6} /></Copies>
      <Copies items={lenses} geometry={lensGeo}><meshBasicMaterial color="#fff3d8" toneMapped={false} /></Copies>
      <Strips items={cove} />
      <mesh rotation={FLAT} position={[0, 0, MID]} receiveShadow>
        <planeGeometry args={[W, DEPTH]} />
        <meshStandardMaterial map={floor} color="#d2cbc1" roughness={0.62} />
      </mesh>
      <mesh rotation={FLAT} position={[0, 0.012, -1.1]} receiveShadow>
        <planeGeometry args={[2.5, 3.5]} />
        <meshStandardMaterial map={rug} roughness={1} />
      </mesh>
      {[-2.2, -1.1, 0, 1.1, 2.2].map((x) => <Sheet key={x} kind="wash" position={[x, 2, BACK + 0.012]} size={[1.9, 3.1]} opacity={0.4} />)}
      {[-2.4, -1.1, 0.2, 3].map((z) => <Sheet key={z} kind="wash" position={[-W / 2 + 0.012, 2, z]} rotation={FACE_RIGHT} size={[1.9, 3.1]} opacity={0.24} />)}
      {[-3, -0.9, 1.2, 3.4].map((z) => <Sheet key={z} kind="wash" position={[W / 2 - 0.012, 2, z]} rotation={FACE_LEFT} size={[2.2, 3.1]} opacity={0.4} />)}
    </>
  );
}

/** The wall logo fades while the shopper is close to the rack, where it would sit behind the site menu. */
function WallLogo({ hidden, instant }: { hidden: boolean; instant: boolean }) {
  const { logoWide } = useStoreAssets();
  const material = useRef<THREE.MeshBasicMaterial>(null);
  const invalidate = useThree((s) => s.invalidate);
  useEffect(() => { invalidate(); }, [hidden, invalidate]);
  useFrame((_, delta) => {
    const m = material.current;
    if (!m) return;
    const goal = hidden ? 0 : 1;
    m.opacity = instant ? goal : THREE.MathUtils.damp(m.opacity, goal, 4, Math.min(delta, 0.05));
    if (Math.abs(m.opacity - goal) > 0.004) invalidate();
  });
  return (
    <mesh position={[0, 3.02, BACK + 0.03]}>
      <planeGeometry args={[3.3, (3.3 * 193) / 1024]} />
      <meshBasicMaterial ref={material} map={logoWide} transparent depthWrite={false} toneMapped={false} />
    </mesh>
  );
}

/** Back wall: the sliding rack, a bench of folded shirts under it and a host on each side. */
function BackWall({ offset, onSlide, near, sliding, instant, pick }: { near: boolean; offset: number; onSlide: (n: number) => void; sliding: boolean; instant: boolean; pick: Pick }) {
  const a = useStoreAssets();
  const posts = useMemo<Placement[]>(() => [
    { p: [-2.72, 1.19, 0], s: [0.035, 2.38, 0.035] },
    { p: [2.72, 1.19, 0], s: [0.035, 2.38, 0.035] },
    { p: [-2.72, 0.015, 0], s: [0.3, 0.03, 0.42] },
    { p: [2.72, 0.015, 0], s: [0.3, 0.03, 0.42] },
  ], []);
  const bench = useMemo<Placement[]>(() => [
    { p: [0, 0.4, -0.3], s: [4.7, 0.06, 0.5] },
    { p: [-2.1, 0.185, -0.3], s: [0.08, 0.37, 0.46] },
    { p: [2.1, 0.185, -0.3], s: [0.08, 0.37, 0.46] },
    { p: [0, 0.185, -0.3], s: [0.08, 0.37, 0.46] },
  ], []);
  const under = useMemo<Placement[]>(() => [{ p: [0, 0.362, -0.07], s: [4.6, 0.012, 0.012] }], []);
  return (
    <>
      <group position={[0, 0, RACK_Z]}>
        <Boxes items={posts} color="#0d0e12" metalness={0.8} roughness={0.3} shadows />
        <SlidingRack offset={offset} onSlide={onSlide} active={sliding} instant={instant} onPick={pick} />
        <OakBoxes items={bench} />
        <Strips items={under} />
        <Sheet kind="shadow" position={[0, 0.01, -0.15]} rotation={FLAT} size={[6.6, 1.5]} opacity={0.6} />
        <Tappable onTap={(p) => pick("logo-tee", p)}>
          {[-1.85, -1.1, 1.1, 1.85].map((x, i) => <FoldedStack key={x} position={[x, 0.43, -0.3]} count={4 + (i % 2)} />)}
        </Tappable>
      </group>
      <WallLogo hidden={near} instant={instant} />
      <Lightbox map={a.ambraRun} plate={a.ambraPlate} position={[-3.95, 1.95, BACK]} size={[1.42, 1.775]} />
      <Lightbox map={a.tikaField} plate={a.tikaPlate} position={[3.95, 1.95, BACK]} size={[1.42, 1.775 * 0.822]} />
    </>
  );
}

const SHELVES = [0.95, 1.45, 1.95];

/** Left wall: beanies on lit oak shelves. */
function BeanieWall({ pick }: { pick: Pick }) {
  const a = useStoreAssets();
  const w = 3;
  const wood = useMemo<Placement[]>(() => [
    ...[0.42, ...SHELVES].map((y): Placement => ({ p: [0, y - 0.02, 0.2], s: [w, 0.04, 0.4] })),
    { p: [0, 2.44, 0.2], s: [w + 0.04, 0.04, 0.4] },
  ], []);
  const plain = useMemo<Placement[]>(() => [
    { p: [-w / 2, 1.22, 0.2], s: [0.04, 2.44, 0.4] },
    { p: [w / 2, 1.22, 0.2], s: [0.04, 2.44, 0.4] },
    { p: [0, 0.2, 0.2], s: [w - 0.04, 0.4, 0.38] },
  ], []);
  const lights = useMemo<Placement[]>(() => [...SHELVES, 2.44].map((y) => ({ p: [0, y - 0.045, 0.36], s: [w - 0.08, 0.01, 0.014] })), []);
  const beanie = a.products["cuffed-beanie"].height / 2;
  return (
    <group position={[-W / 2, 0, BEANIES_Z]} rotation={FACE_RIGHT}>
      <Sheet kind="shadow" position={[0, 0.01, 0.25]} rotation={FLAT} size={[4, 1.3]} opacity={0.6} />
      <OakBoxes items={wood} />
      <PlainOakBoxes items={plain} />
      <Strips items={lights} color="#ffe3a8" />
      <Tappable onTap={(p) => pick("cuffed-beanie", p)} marker={[0, SHELVES[1] + 0.37, 0.42]}>
        {SHELVES.flatMap((y) => [-1.15, -0.69, -0.23, 0.23, 0.69, 1.15].map((x) => (
          <group key={`${y}${x}`} position={[x, y + beanie, 0.18]}><Product id="cuffed-beanie" /></group>
        )))}
      </Tappable>
      <Tappable onTap={(p) => pick("logo-tee", p)}>
        {[-1.08, -0.36, 0.36, 1.08].map((x, i) => <FoldedStack key={x} position={[x, 0.42, 0.21]} count={5 + (i % 2)} />)}
      </Tappable>
    </group>
  );
}

function HostsWall() {
  const a = useStoreAssets();
  return (
    <group position={[W / 2, 0, -0.9]} rotation={FACE_LEFT}>
      <Lightbox map={a.ambraPoster} plate={a.ambraPlate} position={[-1.85, 1.86, 0]} size={[1.15, 2.3]} />
      <Lightbox map={a.together} plate={a.togetherPlate} position={[0, 1.95, 0]} size={[1.75, 1.75]} />
      <Lightbox map={a.tikaPoster} plate={a.tikaPlate} position={[1.85, 1.86, 0]} size={[1.15, 2.3]} />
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

function Football({ position, turn }: { position: V3; turn: number }) {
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

function ShopFloor({ pick }: { pick: Pick }) {
  const a = useStoreAssets();
  return (
    <>
      {[-1, 1].map((side) => (
        <Table key={side} position={[side * 2.25, 0, 1.2]}>
          <Tappable onTap={(p) => pick("logo-tee", p)}>
            {[-0.5, 0, 0.5].flatMap((z, i) => [-0.36, 0.18].map((x, j) => (
              side === 1 && i === 2 && j === 1 ? null : <FoldedStack key={`${x}${z}`} position={[side * x, 0, z]} count={3 + ((i + j) % 3)} turn={side * 0.04 * (i - 1)} />
            )))}
          </Tappable>
          {side === 1 && <Football position={[-0.18, 0.09, 0.5]} turn={0.5} />}
        </Table>
      ))}
      <Picture map={a.slogan} position={[-W / 2 + 0.03, 1.85, 3]} rotation={FACE_RIGHT} size={[1.15, 1.93]} />
    </>
  );
}

export interface StoreSceneProps {
  stop: number;
  rackOffset: number;
  onSlide: (offset: number) => void;
  productId: string | null;
  onPick: (id: string) => void;
  instant: boolean;
  onReady: () => void;
}

export default function StoreScene({ stop, rackOffset, onSlide, productId, onPick, instant, onReady }: StoreSceneProps) {
  // The sharpest shadows and pixels cost a lot, so keep them for devices with a mouse.
  const fancy = useMemo(() => window.matchMedia("(pointer: fine)").matches, []);
  const from = useRef<THREE.Vector3 | null>(null);
  const pick = useCallback<Pick>((id, point) => {
    from.current = point;
    onPick(id);
  }, [onPick]);
  const atRack = STORE_STOPS[stop].id === "rack";

  return (
    <Canvas
      frameloop="demand"
      shadows="percentage"
      dpr={[1, fancy ? 2 : 1.75]}
      camera={{ position: STORE_STOPS[0].position, near: 0.1, far: 40, fov: 50 }}
      gl={{ antialias: true, powerPreference: "high-performance", toneMapping: THREE.NeutralToneMapping }}
      style={{ touchAction: "pan-y", cursor: "grab" }}
      aria-hidden="true"
    >
      <color attach="background" args={["#0e0f13"]} />
      <hemisphereLight args={["#fff4e4", "#7a6a58", 1.9]} />
      <spotLight
        position={[0.5, 3.45, -1.9]} target-position={[0, 1.2, -4.9]} angle={1.05} penumbra={0.8} intensity={85} distance={10} color="#fff0da"
        castShadow shadow-mapSize={fancy ? [2048, 2048] : [1024, 1024]} shadow-radius={6} shadow-bias={-0.0008} shadow-normalBias={0.02}
      />
      <pointLight position={[-3.1, 3, -1.1]} intensity={20} distance={8} color="#ffefd8" />
      <pointLight position={[3.1, 3, -0.9]} intensity={20} distance={8} color="#ffefd8" />
      <pointLight position={[0, 3.2, 2.2]} intensity={26} distance={10} color="#fff0da" />
      <CameraRig stop={stop} instant={instant} canLook={!productId && !atRack} />
      <Suspense fallback={null}>
        <StoreAssetsProvider onReady={onReady}>
          <Room />
          <BackWall offset={rackOffset} onSlide={onSlide} near={atRack} sliding={atRack && !productId} instant={instant} pick={pick} />
          <BeanieWall pick={pick} />
          <HostsWall />
          <ShopFloor pick={pick} />
          <FloatingProduct id={productId} from={from} instant={instant} />
        </StoreAssetsProvider>
      </Suspense>
      <Environment resolution={64} frames={1} environmentIntensity={0.5}>
        <color attach="background" args={["#4a4038"]} />
        <Lightformer intensity={3} position={[0, 4, 0]} rotation={[Math.PI / 2, 0, 0]} scale={[6, 4, 1]} color="#fff4de" />
        <Lightformer intensity={1.2} position={[-6, 1.5, 0]} rotation={[0, Math.PI / 2, 0]} scale={[8, 2, 1]} color="#ffe4bd" />
        <Lightformer intensity={0.8} position={[6, 1.5, 0]} rotation={[0, -Math.PI / 2, 0]} scale={[8, 2, 1]} color="#8fa6e6" />
      </Environment>
    </Canvas>
  );
}
