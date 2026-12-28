import * as THREE from "three";
import type { StoreCategory } from "@/lib/store/products";

function canvas(w: number, h: number) {
  const el = document.createElement("canvas");
  el.width = w;
  el.height = h;
  return { el, ctx: el.getContext("2d")! };
}

function toTexture(el: HTMLCanvasElement) {
  const t = new THREE.CanvasTexture(el);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

/** Family name of the site's heading font; next/font generates it, so read it from the page. */
export function displayFont() {
  return getComputedStyle(document.documentElement).getPropertyValue("--font-anton").trim() || "Impact, sans-serif";
}

export function textTexture(lines: { text: string; color: string }[], w: number, h: number, size: number, background: string) {
  const { el, ctx } = canvas(w, h);
  ctx.fillStyle = background;
  ctx.fillRect(0, 0, w, h);
  ctx.font = `${size}px ${displayFont()}`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  const step = size * 1.18;
  const top = h / 2 - ((lines.length - 1) * step) / 2;
  lines.forEach((l, i) => {
    ctx.fillStyle = l.color;
    ctx.fillText(l.text, w / 2, top + i * step);
  });
  return toTexture(el);
}

/** Navy screen with a soft blue centre and the logo, used on the big wall display. */
export function screenTexture(logo: CanvasImageSource & { width: number; height: number }) {
  const { el, ctx } = canvas(1024, 512);
  const g = ctx.createRadialGradient(512, 256, 40, 512, 256, 620);
  g.addColorStop(0, "#2350b4");
  g.addColorStop(1, "#081334");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 1024, 512);
  ctx.strokeStyle = "rgba(253,221,88,0.16)";
  ctx.lineWidth = 26;
  for (let x = -300; x < 1200; x += 170) {
    ctx.beginPath();
    ctx.moveTo(x, 540);
    ctx.lineTo(x + 330, -30);
    ctx.stroke();
  }
  const w = 520;
  const h = (logo.height / logo.width) * w;
  ctx.drawImage(logo, 512 - w / 2, 256 - h / 2, w, h);
  return toTexture(el);
}

function speckle(ctx: CanvasRenderingContext2D, w: number, h: number, count: number, alpha: number) {
  for (let i = 0; i < count; i++) {
    const v = Math.random() > 0.5 ? 255 : 0;
    ctx.fillStyle = `rgba(${v},${v},${v},${Math.random() * alpha})`;
    ctx.fillRect(Math.random() * w, Math.random() * h, 1 + Math.random() * 2, 1 + Math.random() * 2);
  }
}

export function floorTexture(kind: "concrete" | "carpet") {
  const { el, ctx } = canvas(512, 512);
  if (kind === "concrete") {
    ctx.fillStyle = "#77787c";
    ctx.fillRect(0, 0, 512, 512);
    speckle(ctx, 512, 512, 9000, 0.07);
    ctx.strokeStyle = "rgba(0,0,0,0.4)";
    ctx.lineWidth = 2;
    ctx.strokeRect(0, 0, 512, 512);
  } else {
    ctx.fillStyle = "#20232d";
    ctx.fillRect(0, 0, 512, 512);
    for (let y = 0; y < 512; y += 4) {
      ctx.fillStyle = `rgba(${Math.random() > 0.55 ? "150,160,190" : "0,0,0"},${Math.random() * 0.22})`;
      ctx.fillRect(Math.random() * 300, y, 120 + Math.random() * 390, 3);
    }
  }
  const t = toTexture(el);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
}

/** Soft round blob: dark for fake contact shadows, light for glow. */
export function blobTexture(rgb: string) {
  const { el, ctx } = canvas(128, 128);
  const g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
  g.addColorStop(0, `rgba(${rgb},1)`);
  g.addColorStop(0.45, `rgba(${rgb},0.45)`);
  g.addColorStop(1, `rgba(${rgb},0)`);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  return toTexture(el);
}

export function plusTexture() {
  const { el, ctx } = canvas(96, 96);
  ctx.beginPath();
  ctx.arc(48, 48, 40, 0, Math.PI * 2);
  ctx.fillStyle = "#FDDD58";
  ctx.fill();
  ctx.lineWidth = 6;
  ctx.strokeStyle = "#000";
  ctx.stroke();
  ctx.fillStyle = "#000";
  ctx.fillRect(43, 26, 10, 44);
  ctx.fillRect(26, 43, 44, 10);
  return toTexture(el);
}

function outline(ctx: CanvasRenderingContext2D, kind: Exclude<StoreCategory, "cap">) {
  // Drawn in a 512 x 560 box, right half then mirrored left.
  const right: [number, number][] =
    kind === "tee"
      ? [[312, 34], [400, 66], [500, 176], [430, 236], [384, 196], [388, 536]]
      : [[318, 62], [398, 88], [456, 250], [488, 496], [424, 506], [386, 270], [390, 524]];
  const pts = [...right, ...right.map(([x, y]) => [512 - x, y] as [number, number]).reverse()];
  ctx.beginPath();
  ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) {
    const [px, py] = pts[i - 1];
    const [x, y] = pts[i];
    // A gentle sag between points reads as cloth rather than cut card.
    ctx.quadraticCurveTo((px + x) / 2 + (py - y) * 0.03, (py + y) / 2 + (x - px) * 0.03, x, y);
  }
  ctx.quadraticCurveTo(256, kind === "tee" ? 92 : 128, pts[0][0], pts[0][1]);
  ctx.closePath();
}

/** Paints a hanging garment, with soft folds and the logo, on a transparent background. */
export function garmentTexture(kind: Exclude<StoreCategory, "cap">, hex: string, logo: CanvasImageSource & { width: number; height: number }) {
  const { el, ctx } = canvas(512, 560);
  const dark = new THREE.Color(hex).getHSL({ h: 0, s: 0, l: 0 }).l < 0.3;

  if (kind === "hoodie") {
    ctx.fillStyle = hex;
    ctx.beginPath();
    ctx.ellipse(256, 74, 82, 62, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "rgba(0,0,0,0.5)";
    ctx.beginPath();
    ctx.ellipse(256, 82, 54, 42, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  outline(ctx, kind);
  ctx.fillStyle = hex;
  ctx.fill();
  ctx.save();
  ctx.clip();

  const side = ctx.createLinearGradient(110, 0, 402, 0);
  side.addColorStop(0, "rgba(0,0,0,0.42)");
  side.addColorStop(0.22, "rgba(0,0,0,0)");
  side.addColorStop(0.42, `rgba(255,255,255,${dark ? 0.09 : 0.16})`);
  side.addColorStop(0.78, "rgba(0,0,0,0)");
  side.addColorStop(1, "rgba(0,0,0,0.42)");
  ctx.fillStyle = side;
  ctx.fillRect(0, 0, 512, 560);

  // Folds: strokes drawn off-canvas so only their blurred shadows land on the cloth.
  const fold = (x1: number, y1: number, x2: number, y2: number, light: boolean, width: number) => {
    ctx.save();
    ctx.shadowColor = light ? `rgba(255,255,255,${dark ? 0.16 : 0.35})` : `rgba(0,0,0,${dark ? 0.5 : 0.2})`;
    ctx.shadowBlur = 16;
    ctx.shadowOffsetX = 2000;
    ctx.lineWidth = width;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(x1 - 2000, y1);
    ctx.quadraticCurveTo((x1 + x2) / 2 - 2000 + 14, (y1 + y2) / 2, x2 - 2000, y2);
    ctx.stroke();
    ctx.restore();
  };
  fold(150, 210, 186, 520, false, 12);
  fold(170, 230, 204, 530, true, 8);
  fold(362, 210, 330, 520, false, 12);
  fold(344, 240, 312, 530, true, 8);
  fold(250, 370, 262, 540, false, 9);
  fold(130, 90, 176, 200, false, 10);
  fold(382, 90, 336, 200, false, 10);

  if (kind === "hoodie") {
    ctx.strokeStyle = dark ? "rgba(255,255,255,0.2)" : "rgba(0,0,0,0.28)";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(188, 380);
    ctx.lineTo(324, 380);
    ctx.lineTo(356, 446);
    ctx.lineTo(356, 498);
    ctx.lineTo(156, 498);
    ctx.lineTo(156, 446);
    ctx.closePath();
    ctx.stroke();
    ctx.lineWidth = 5;
    ctx.strokeStyle = dark ? "#e9e7df" : "#1a1a1c";
    for (const x of [232, 280]) {
      ctx.beginPath();
      ctx.moveTo(x, 116);
      ctx.lineTo(x + (x < 256 ? -5 : 5), 186);
      ctx.stroke();
    }
  }
  ctx.restore();

  if (kind === "tee") {
    ctx.strokeStyle = "rgba(0,0,0,0.35)";
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(200, 36);
    ctx.quadraticCurveTo(256, 96, 312, 36);
    ctx.stroke();
  }

  const w = kind === "tee" ? 176 : 156;
  const h = (logo.height / logo.width) * w;
  ctx.drawImage(logo, 256 - w / 2, kind === "tee" ? 150 : 208, w, h);
  return toTexture(el);
}
