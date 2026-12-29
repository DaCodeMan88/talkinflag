"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { REEL } from "@/lib/store/exhibits";
import { useStoreAssets } from "./assets";
import { Boxes, Sheet, Strips, Tappable, type Placement, type V3 } from "./fixtures";

const WIDTH = 3.6;
const HEIGHT = (WIDTH * 9) / 16;
const FRAMES_PER_SECOND = 24;

/** The video wall. It only loads, plays and redraws the shop while the shopper can actually see it. */
export function BigScreen({ position, rotation, playing, onToggle }: { position: V3; rotation: V3; playing: boolean; onToggle: () => void }) {
  const { reelPoster } = useStoreAssets();
  const { camera, gl, invalidate } = useThree();
  const mesh = useRef<THREE.Mesh>(null);
  const [video, setVideo] = useState<THREE.VideoTexture | null>(null);

  useEffect(() => {
    if (!playing) return;
    const el = document.createElement("video");
    Object.assign(el, { muted: true, loop: true, playsInline: true, preload: "none", src: REEL.video });
    el.setAttribute("playsinline", "");
    const texture = new THREE.VideoTexture(el);
    texture.colorSpace = THREE.SRGBColorSpace;
    const frustum = new THREE.Frustum();
    const matrix = new THREE.Matrix4();
    let onPage = true;
    let refused = false;
    const watcher = new IntersectionObserver(([entry]) => { onPage = entry.isIntersecting; });
    watcher.observe(gl.domElement);
    // Phones in low-power mode refuse to autoplay until the visitor touches the page.
    const retry = () => { refused = false; };
    window.addEventListener("pointerup", retry);
    el.addEventListener("playing", () => setVideo(texture));
    const timer = window.setInterval(() => {
      if (!mesh.current) return;
      frustum.setFromProjectionMatrix(matrix.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse));
      const seen = onPage && !document.hidden && frustum.intersectsObject(mesh.current);
      if (!seen) {
        if (!el.paused) el.pause();
      } else if (el.paused) {
        if (!refused) el.play().catch(() => { refused = true; });
      } else if (el.readyState >= 2) {
        invalidate();
      }
    }, 1000 / FRAMES_PER_SECOND);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener("pointerup", retry);
      watcher.disconnect();
      setVideo(null);
      el.pause();
      el.removeAttribute("src");
      el.load();
      texture.dispose();
      invalidate();
    };
  }, [playing, camera, gl, invalidate]);

  const frame = useMemo<Placement[]>(() => [{ p: [0, 0, 0.04], s: [WIDTH + 0.12, HEIGHT + 0.12, 0.08] }], []);
  const underglow = useMemo<Placement[]>(() => [{ p: [0, -HEIGHT / 2 - 0.075, 0.05], s: [WIDTH, 0.014, 0.014] }], []);
  return (
    <group position={position} rotation={rotation}>
      <Sheet kind="glow" position={[0, 0, 0.02]} size={[WIDTH * 1.6, HEIGHT * 1.9]} opacity={0.3} />
      <Boxes items={frame} color="#050608" roughness={0.3} metalness={0.5} />
      <Strips items={underglow} />
      <Tappable onTap={onToggle}>
        <mesh ref={mesh} position={[0, 0, 0.084]}>
          <planeGeometry args={[WIDTH, HEIGHT]} />
          <meshBasicMaterial key={video ? "video" : "poster"} map={video ?? reelPoster} toneMapped={false} />
        </mesh>
      </Tappable>
    </group>
  );
}
