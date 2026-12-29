import * as THREE from "three";

function canvas(w: number, h: number) {
  const el = document.createElement("canvas");
  el.width = w;
  el.height = h;
  return { el, ctx: el.getContext("2d")! };
}

function toTexture(el: HTMLCanvasElement, repeat?: [number, number]) {
  const t = new THREE.CanvasTexture(el);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  if (repeat) {
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(...repeat);
  }
  return t;
}

/** Repeatable "random" numbers, so the shop looks the same on every visit. */
function seeded(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return s / 2147483647;
  };
}

/** Family name of the site's heading font; next/font generates it, so read it from the page. */
function displayFont() {
  return getComputedStyle(document.documentElement).getPropertyValue("--font-anton").trim() || "Impact, sans-serif";
}

export function textTexture(lines: { text: string; color: string }[], w: number, h: number, size: number, background?: string) {
  const { el, ctx } = canvas(w, h);
  if (background) {
    ctx.fillStyle = background;
    ctx.fillRect(0, 0, w, h);
  }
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

/** A white panel with a dashed outline that marks where a sponsor's logo goes. */
export function sponsorTexture(w: number, h: number, lines: string[], size: number, dark: boolean) {
  const { el, ctx } = canvas(w, h);
  ctx.fillStyle = dark ? "#0b1b3f" : "#f7f5f0";
  ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = dark ? "#FDDD58" : "#0b1b3f";
  ctx.lineWidth = 6;
  ctx.setLineDash([26, 16]);
  ctx.strokeRect(28, 28, w - 56, h - 56);
  ctx.font = `${size}px ${displayFont()}`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  lines.forEach((text, i) => {
    ctx.fillStyle = dark ? (i === lines.length - 1 ? "#FDDD58" : "#ffffff") : "#0b1b3f";
    ctx.fillText(text, w / 2, h / 2 + (i - (lines.length - 1) / 2) * size * 1.22);
  });
  return toTexture(el);
}

/** A framed shirt: the real tee picture with a player number under the logo. */
export function jerseyTexture(tee: Drawable, name: string, number: string) {
  const { el, ctx } = canvas(640, 760);
  const g = ctx.createLinearGradient(0, 0, 0, 760);
  g.addColorStop(0, "#efe9dd");
  g.addColorStop(1, "#d5ccbc");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 640, 760);
  const w = 540;
  const h = (w * tee.height) / tee.width;
  ctx.shadowColor = "rgba(0,0,0,0.45)";
  ctx.shadowBlur = 24;
  ctx.shadowOffsetY = 12;
  ctx.drawImage(tee, 50, 30, w, h);
  ctx.shadowColor = "transparent";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.font = `190px ${displayFont()}`;
  ctx.lineWidth = 12;
  ctx.lineJoin = "round";
  ctx.strokeStyle = "#FDDD58";
  ctx.strokeText(number, 320, 420);
  ctx.fillStyle = "#ffffff";
  ctx.fillText(number, 320, 420);
  ctx.fillStyle = "#0b1b3f";
  ctx.font = `56px ${displayFont()}`;
  ctx.fillText(name, 320, 702);
  return toTexture(el);
}

function grain(ctx: CanvasRenderingContext2D, rand: () => number, x: number, y: number, w: number, h: number, lines: number) {
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();
  for (let i = 0; i < lines; i++) {
    const gy = y + rand() * h;
    const bend = (rand() - 0.5) * h * 0.35;
    ctx.strokeStyle = rand() > 0.35 ? `rgba(70,38,14,${0.05 + rand() * 0.16})` : `rgba(255,226,180,${0.04 + rand() * 0.1})`;
    ctx.lineWidth = 0.6 + rand() * 1.8;
    ctx.beginPath();
    ctx.moveTo(x, gy);
    ctx.bezierCurveTo(x + w * 0.3, gy + bend, x + w * 0.65, gy - bend, x + w, gy + (rand() - 0.5) * 6);
    ctx.stroke();
  }
  ctx.restore();
}

/** Oak: long planks for the floor, or one unbroken board for shelves and tables. */
export function oakTexture(kind: "floor" | "board") {
  const { el, ctx } = canvas(1024, 1024);
  const rand = seeded(kind === "floor" ? 41 : 97);
  if (kind === "board") {
    ctx.fillStyle = "#b8946c";
    ctx.fillRect(0, 0, 1024, 1024);
    grain(ctx, rand, 0, 0, 1024, 1024, 420);
    return toTexture(el, [1, 1]);
  }
  const rows = 8;
  const rh = 1024 / rows;
  for (let r = 0; r < rows; r++) {
    const shift = Math.floor(rand() * 512);
    for (const x of [shift - 1024, shift - 512, shift, shift + 512]) {
      // Seed per plank by position so the two halves of a wrapped plank match.
      const own = seeded(1 + r * 53 + ((((x + 1024) % 1024) / 7) | 0));
      const light = 41 + own() * 11;
      ctx.fillStyle = `hsl(${31 + own() * 4} ${17 + own() * 6}% ${light + 8}%)`;
      ctx.fillRect(x, r * rh, 512, rh);
      grain(ctx, own, x, r * rh, 512, rh, 46);
      ctx.fillStyle = "rgba(30,16,6,0.55)";
      ctx.fillRect(x, r * rh, 2, rh);
    }
    ctx.fillStyle = "rgba(30,16,6,0.55)";
    ctx.fillRect(0, r * rh, 1024, 2);
  }
  return toTexture(el, [5, 5]);
}

/** Faint cloudy variation that keeps painted walls from looking like flat plastic. */
export function plasterTexture() {
  const { el, ctx } = canvas(512, 512);
  const rand = seeded(7);
  ctx.fillStyle = "#f4f4f4";
  ctx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 90; i++) {
    const x = rand() * 512, y = rand() * 512, r = 40 + rand() * 110;
    const v = rand() > 0.5 ? 255 : 205;
    for (const [dx, dy] of [[0, 0], [512, 0], [-512, 0], [0, 512], [0, -512]]) {
      const g = ctx.createRadialGradient(x + dx, y + dy, 0, x + dx, y + dy, r);
      g.addColorStop(0, `rgba(${v},${v},${v},0.16)`);
      g.addColorStop(1, `rgba(${v},${v},${v},0)`);
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, 512, 512);
    }
  }
  return toTexture(el, [3, 1.4]);
}

/** Navy shop rug, marked out like a flag football field, with the logo in the middle. */
export function rugTexture(logo: Drawable) {
  const { el, ctx } = canvas(1024, 1024);
  const rand = seeded(23);
  ctx.fillStyle = "#14285c";
  ctx.fillRect(0, 0, 1024, 1024);
  ctx.fillStyle = "rgba(255,255,255,0.5)";
  for (let y = 152; y < 1000; y += 144) ctx.fillRect(60, y, 904, 7);
  for (let y = 80; y < 960; y += 29) for (const x of [96, 904]) ctx.fillRect(x, y, 24, 5);
  ctx.strokeStyle = "#FDDD58";
  ctx.lineWidth = 18;
  ctx.strokeRect(34, 34, 956, 956);
  const w = 800;
  const h = (w * logo.height) / logo.width;
  ctx.fillStyle = "#14285c";
  ctx.fillRect(512 - w / 2 - 20, 512 - h / 2 - 34, w + 40, h + 68);
  ctx.drawImage(logo, 512 - w / 2, 512 - h / 2, w, h);
  // Woven pile.
  for (let i = 0; i < 26000; i++) {
    ctx.fillStyle = rand() > 0.5 ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.12)";
    ctx.fillRect(rand() * 1024, rand() * 1024, 2, 5);
  }
  return toTexture(el);
}

/** Soft round blob: dark for contact shadows, light for glow. */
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

/** Pool of light a ceiling spotlight leaves on a wall: bright at the top, fading down and out. */
export function washTexture() {
  const { el, ctx } = canvas(256, 256);
  const img = ctx.createImageData(256, 256);
  for (let y = 0; y < 256; y++) {
    for (let x = 0; x < 256; x++) {
      const v = y / 255;
      const spread = 0.16 + v * 0.75;
      const u = Math.abs(x / 127.5 - 1) / spread;
      const beam = Math.max(0, 1 - u * u);
      const fade = Math.min(1, v * 9) * Math.pow(1 - v, 1.5);
      const i = (y * 256 + x) * 4;
      img.data[i] = 255;
      img.data[i + 1] = 232;
      img.data[i + 2] = 200;
      img.data[i + 3] = 255 * beam * beam * fade;
    }
  }
  ctx.putImageData(img, 0, 0);
  return toTexture(el);
}

/** Darkening where walls meet the floor and ceiling. Laid over a wall as a transparent sheet. */
export function cornerTexture() {
  const { el, ctx } = canvas(256, 256);
  const edge = (x0: number, y0: number, x1: number, y1: number, a: number) => {
    const g = ctx.createLinearGradient(x0, y0, x1, y1);
    g.addColorStop(0, `rgba(0,0,0,${a})`);
    g.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 256, 256);
  };
  edge(0, 0, 0, 60, 0.55);
  edge(0, 256, 0, 190, 0.5);
  edge(0, 0, 26, 0, 0.45);
  edge(256, 0, 230, 0, 0.45);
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

type Drawable = CanvasImageSource & { width: number; height: number };

/**
 * The shop photos show navy cloth as nearly black, which loses its shape in a dim room. This
 * lifts only the dark cloth to a natural navy, folds included, and leaves the logo colours alone.
 * Using one hue for the cloth also hides the blotchy colour noise of compressed photos.
 */
export function clothTexture(picture: Drawable) {
  const { el, ctx } = canvas(picture.width, picture.height);
  ctx.drawImage(picture, 0, 0);
  const img = ctx.getImageData(0, 0, el.width, el.height);
  const d = img.data;
  const peakAt = (i: number) => Math.max(d[i], d[i + 1], d[i + 2]);
  const sum = [0, 0, 0];
  for (let i = 0; i < d.length; i += 4) {
    if (d[i + 3] > 250 && peakAt(i) < 75) for (let c = 0; c < 3; c++) sum[c] += d[i + c];
  }
  const strongest = Math.max(...sum, 1);
  const hue = sum.map((v) => v / strongest);
  let total = 0, n = 0;
  for (let i = 0; i < d.length; i += 4) if (d[i + 3] > 250 && peakAt(i) < 75) { total += peakAt(i); n++; }
  const gain = Math.min(1.9, Math.max(1, 60 / (total / Math.max(1, n))));
  for (let i = 0; i < d.length; i += 4) {
    const peak = peakAt(i);
    const cloth = 1 - Math.min(1, Math.max(0, (peak - 75) / 60));
    // Outlines round the logo are neutral black, not cloth, so keep them black.
    const blue = d[i + 2] - d[i] > 6 ? cloth : 0;
    for (let c = 0; c < 3; c++) d[i + c] = d[i + c] * (1 - blue) + peak * gain * hue[c] * blue;
  }
  ctx.putImageData(img, 0, 0);
  return toTexture(el);
}

/** The back of a product: the same outline in one flat color. */
export function plainTexture(picture: Drawable, color: string) {
  const { el, ctx } = canvas(Math.round(picture.width / 2), Math.round(picture.height / 2));
  ctx.drawImage(picture, 0, 0, el.width, el.height);
  ctx.globalCompositeOperation = "source-in";
  ctx.fillStyle = color;
  ctx.fillRect(0, 0, el.width, el.height);
  return toTexture(el);
}

/** Top of a folded shirt: the printed chest, cut from the real product picture. */
export function foldTexture(tee: Drawable) {
  const { el, ctx } = canvas(512, 420);
  ctx.drawImage(tee, tee.width * 0.24, tee.height * 0.15, tee.width * 0.52, tee.width * 0.52 * (420 / 512), 0, 0, 512, 420);
  // Feather the edges so the print melts into the folded cloth.
  ctx.globalCompositeOperation = "destination-in";
  for (const [x, y] of [[512, 0], [0, 420]]) {
    const g = ctx.createLinearGradient(0, 0, x, y);
    g.addColorStop(0, "rgba(0,0,0,0)");
    g.addColorStop(0.12, "rgba(0,0,0,1)");
    g.addColorStop(0.88, "rgba(0,0,0,1)");
    g.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 512, 420);
  }
  return toTexture(el);
}

/**
 * Turns a flat cut-out picture into a rounded shape: a blurred copy of the outline becomes the
 * thickness, so it swells towards the middle and closes to nothing at the edge. Garments also get
 * soft hanging folds. A smaller `gw` makes a lighter shape for items seen from further away. Returns the front and back shells.
 */
export function puffedGeometry(picture: Drawable, width: number, depth: number, folds: boolean, gw = 64) {
  const gh = Math.max(12, Math.round((gw * picture.height) / picture.width));
  const cols = gw + 1;
  const rows = gh + 1;
  const { ctx } = canvas(cols, rows);
  ctx.drawImage(picture, 0, 0, cols, rows);
  const px = ctx.getImageData(0, 0, cols, rows).data;
  let field = Array.from({ length: cols * rows }, (_, i) => px[i * 4 + 3] / 255);
  // Three box blurs in a row are close to a smooth one, and work in every browser.
  const blur = (src: number[], r: number) => src.map((_, i) => {
    const x = i % cols, y = Math.floor(i / cols);
    let sum = 0;
    for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
      const nx = x + dx, ny = y + dy;
      if (nx >= 0 && ny >= 0 && nx < cols && ny < rows) sum += src[ny * cols + nx];
    }
    return sum / (2 * r + 1) ** 2;
  });
  for (let i = 0; i < 3; i++) field = blur(field, Math.max(1, Math.round(gw / 21)));
  const h = (width * picture.height) / picture.width;
  const shell = (sign: 1 | -1) => {
    const g = new THREE.PlaneGeometry(width, h, gw, gh);
    const pos = g.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const t = Math.min(1, Math.max(0, (field[i] - 0.45) / 0.5));
      const round = Math.sin((t * Math.PI) / 2);
      const u = pos.getX(i) / width;
      const v = pos.getY(i) / h;
      const drape = folds ? (Math.sin(u * 34 + v * 5) * 0.6 + Math.sin(u * 19 - v * 9 + 1) * 0.4) * 0.011 * round * (0.55 - v) : 0;
      pos.setZ(i, sign > 0 ? 0.004 + depth * round + drape : -depth * 0.3 * round);
    }
    g.computeVertexNormals();
    return g;
  };
  return { front: shell(1), back: shell(-1), height: h };
}
