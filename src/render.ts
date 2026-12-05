import { quantizeImageData } from "./ds/color";
import {
  BOTTOM_BAR_Y,
  BUBBLE,
  MOVING_BOX,
  MOVING_SLOTS,
  PHOTO,
  SCREEN_H,
  SCREEN_W,
  TOP_STRIP,
  inRect,
  type Rect,
} from "./ds/layout";
import type { ThemeConfig, WordmarkFont } from "./theme";

export type Assets = {
  wallpaper: CanvasImageSource | null;
  wordmark: CanvasImageSource | null;
};

export type ScreenId = "top" | "bottom" | "bottom_bubble" | "bottom_moving";

export const SCREENS: ScreenId[] = [
  "top",
  "bottom",
  "bottom_bubble",
  "bottom_moving",
];

/**
 * Fontes do logotipo em texto (carregadas no index.html).
 * `grid`: fontes pixeladas, cujo tamanho é arredondado para ficar nítido.
 */
export const WORDMARK_FONTS: Record<
  WordmarkFont,
  { label: string; css: string; weight: number; base: number; grid?: number }
> = {
  archivo: { label: "Archivo Black", css: '"Archivo Black", "Arial Black", sans-serif', weight: 400, base: 26 },
  inter: { label: "Inter (negrito)", css: '"Inter", system-ui, sans-serif', weight: 800, base: 28 },
  bebas: { label: "Bebas Neue", css: '"Bebas Neue", Impact, sans-serif', weight: 400, base: 36 },
  pixelify: { label: "Pixelify Sans (pixel)", css: '"Pixelify Sans", monospace', weight: 700, base: 28 },
  press: { label: "Press Start 2P (8-bit)", css: '"Press Start 2P", monospace', weight: 400, base: 16, grid: 8 },
};

/** Espera todas as fontes do logo carregarem (o canvas não espera sozinho). */
export function loadWordmarkFonts(): Promise<unknown> {
  return Promise.allSettled(
    Object.values(WORDMARK_FONTS).map((f) => document.fonts.load(`${f.weight} 16px ${f.css}`, "Aa")),
  );
}

type Ctx = CanvasRenderingContext2D;

export function makeCanvas(w = SCREEN_W, h = SCREEN_H): HTMLCanvasElement {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  return c;
}

function ctx2d(c: HTMLCanvasElement): Ctx {
  const ctx = c.getContext("2d", { willReadFrequently: true });
  if (!ctx) throw new Error("Canvas 2D indisponível");
  return ctx;
}

function fillRect(ctx: Ctx, r: Rect, color: string) {
  ctx.fillStyle = color;
  ctx.fillRect(r.x0, r.y0, r.x1 - r.x0 + 1, r.y1 - r.y0 + 1);
}

function inset(r: Rect, n: number): Rect {
  return { x0: r.x0 + n, y0: r.y0 + n, x1: r.x1 - n, y1: r.y1 - n };
}

function shift(r: Rect, dx: number, dy: number): Rect {
  return { x0: r.x0 + dx, y0: r.y0 + dy, x1: r.x1 + dx, y1: r.y1 + dy };
}

function roundRect(ctx: Ctx, r: Rect, radius: number, color: string) {
  if (radius <= 0) return fillRect(ctx, r, color);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.roundRect(r.x0, r.y0, r.x1 - r.x0 + 1, r.y1 - r.y0 + 1, radius);
  ctx.fill();
}

/** Caixa neo-brutalista: sombra dura, borda e preenchimento. */
function brutalBox(ctx: Ctx, r: Rect, fill: string, t: ThemeConfig) {
  const { borderWidth: bw, shadowOffset: so, radius } = t;
  if (so > 0) roundRect(ctx, shift(r, so, so), radius, t.colors.shadow);
  if (bw > 0) roundRect(ctx, r, radius, t.colors.border);
  roundRect(ctx, inset(r, bw), Math.max(0, radius - bw), fill);
}

function drawBackground(ctx: Ctx, t: ThemeConfig) {
  ctx.fillStyle = t.colors.bg;
  ctx.fillRect(0, 0, SCREEN_W, SCREEN_H);
  ctx.fillStyle = t.colors.pattern;
  switch (t.pattern) {
    case "grid":
      for (let x = 7; x < SCREEN_W; x += 16) ctx.fillRect(x, 0, 1, SCREEN_H);
      for (let y = 7; y < SCREEN_H; y += 16) ctx.fillRect(0, y, SCREEN_W, 1);
      break;
    case "stripes":
      for (let y = 0; y < SCREEN_H; y += 4) ctx.fillRect(0, y, SCREEN_W, 2);
      break;
    case "dots":
      for (let y = 4; y < SCREEN_H; y += 8)
        for (let x = (y / 8) % 2 ? 0 : 4; x < SCREEN_W; x += 8)
          ctx.fillRect(x, y, 2, 2);
      break;
    case "checker":
      for (let y = 0; y < SCREEN_H; y += 16)
        for (let x = (y / 16) % 2 ? 16 : 0; x < SCREEN_W; x += 32)
          ctx.fillRect(x, y, 16, 16);
      break;
    case "none":
      break;
  }
}

/** Desenha o papel de parede com "cover" + zoom + deslocamento. */
function drawWallpaper(ctx: Ctx, t: ThemeConfig, img: CanvasImageSource) {
  const { zoom, offsetX, offsetY, opacity } = t.wallpaper;
  const iw = (img as HTMLImageElement).naturalWidth || (img as HTMLCanvasElement).width;
  const ih = (img as HTMLImageElement).naturalHeight || (img as HTMLCanvasElement).height;
  if (!iw || !ih) return;
  const s = Math.max(SCREEN_W / iw, SCREEN_H / ih) * zoom;
  const w = iw * s;
  const h = ih * s;
  ctx.save();
  ctx.globalAlpha = opacity;
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(img, (SCREEN_W - w) / 2 + offsetX, (SCREEN_H - h) / 2 + offsetY, w, h);
  ctx.restore();
}

function drawBottomBar(ctx: Ctx, t: ThemeConfig) {
  const bw = Math.max(1, t.borderWidth);
  fillRect(ctx, { x0: 0, y0: BOTTOM_BAR_Y, x1: 255, y1: 191 }, t.colors.border);
  fillRect(ctx, { x0: 0, y0: BOTTOM_BAR_Y + bw, x1: 255, y1: 191 }, t.colors.bar);
}

/** Plaquinha neo-brutalista atrás do logo, com folga ao redor do conteúdo. */
function drawPlate(ctx: Ctx, t: ThemeConfig, x0: number, y0: number, x1: number, y1: number) {
  const pad = 6;
  const r: Rect = {
    x0: Math.floor(x0 - pad),
    y0: Math.floor(y0 - pad),
    x1: Math.ceil(x1 + pad),
    y1: Math.ceil(y1 + pad),
  };
  brutalBox(ctx, r, t.colors.wordmarkPlate, t);
}

function drawWordmark(ctx: Ctx, t: ThemeConfig, assets: Assets) {
  const wm = t.wordmark;
  ctx.save();
  if (wm.kind === "image" && assets.wordmark) {
    const img = assets.wordmark;
    const iw = (img as HTMLImageElement).naturalWidth || (img as HTMLCanvasElement).width;
    const ih = (img as HTMLImageElement).naturalHeight || (img as HTMLCanvasElement).height;
    if (iw && ih) {
      const s = Math.min(200 / iw, 56 / ih) * wm.scale;
      const x = wm.x - (iw * s) / 2;
      const y = wm.y - (ih * s) / 2;
      if (wm.plate) drawPlate(ctx, t, x, y, x + iw * s, y + ih * s);
      ctx.imageSmoothingQuality = "high";
      ctx.drawImage(img, x, y, iw * s, ih * s);
    }
  } else if (wm.text.trim()) {
    const font = WORDMARK_FONTS[wm.font] ?? WORDMARK_FONTS.archivo;
    let size = font.base * wm.scale;
    // Fontes pixeladas só ficam nítidas em múltiplos do grid delas.
    size = font.grid ? Math.max(font.grid, Math.round(size / font.grid) * font.grid) : Math.round(size);
    ctx.font = `${font.weight} ${size}px ${font.css}`;
    ctx.textAlign = "center";
    ctx.textBaseline = "alphabetic";
    const m = ctx.measureText(wm.text);
    const asc = m.actualBoundingBoxAscent;
    const desc = m.actualBoundingBoxDescent;
    // Centraliza pela caixa real do texto, em pixel inteiro.
    const x = Math.round(wm.x);
    const y = Math.round(wm.y + (asc - desc) / 2);
    if (wm.plate)
      drawPlate(
        ctx,
        t,
        x - m.actualBoundingBoxLeft - wm.outline,
        y - asc - wm.outline,
        x + m.actualBoundingBoxRight + wm.outline + wm.shadow,
        y + desc + wm.outline + wm.shadow,
      );
    const paint = (dx: number, dy: number, fill: string, stroke: string | null) => {
      if (stroke && wm.outline > 0) {
        ctx.strokeStyle = stroke;
        ctx.lineWidth = wm.outline * 2;
        ctx.lineJoin = font.grid ? "miter" : "round";
        ctx.miterLimit = 2;
        ctx.strokeText(wm.text, x + dx, y + dy);
      }
      ctx.fillStyle = fill;
      ctx.fillText(wm.text, x + dx, y + dy);
    };
    if (wm.shadow > 0) paint(wm.shadow, wm.shadow, t.colors.shadow, t.colors.shadow);
    paint(0, 0, t.colors.wordmark, t.colors.wordmarkOutline);
  }
  ctx.restore();
}

/**
 * Ponta do balão, desenhada em linhas de pixel (sem antialias) para que o
 * sprite grf/bubble.bmp seja idêntico ao fundo por baixo dele.
 * Linha k (y = 77 + k) vai de x = 122 + ⌊k/2⌋ até 132 − ⌊k/2⌋, k = 0..10.
 */
export function drawBubbleTip(ctx: Ctx, t: ThemeConfig) {
  const bw = t.borderWidth;
  const so = t.shadowOffset;
  const row = (k: number, pad: number, dx: number, dy: number, color: string) => {
    const kk = Math.max(0, k);
    const x0 = 122 + Math.floor(kk / 2) + pad;
    const x1 = 132 - Math.floor(kk / 2) - pad;
    if (x1 < x0) return;
    ctx.fillStyle = color;
    ctx.fillRect(x0 + dx, 77 + k + dy, x1 - x0 + 1, 1);
  };
  if (so > 0) for (let k = 0; k <= 10; k++) row(k, 0, so, so, t.colors.shadow);
  for (let k = 0; k <= 10; k++) row(k, 0, 0, 0, bw > 0 ? t.colors.border : t.colors.bubble);
  // O miolo sobe pela borda inferior da caixa para "abrir" a junção.
  for (let k = -bw; k <= 10; k++) row(k, bw, 0, 0, t.colors.bubble);
}

function renderTop(ctx: Ctx, t: ThemeConfig, a: Assets) {
  drawBackground(ctx, t);
  if (a.wallpaper && t.wallpaper.target !== "bottom") drawWallpaper(ctx, t, a.wallpaper);
  // Faixa de status.
  fillRect(ctx, TOP_STRIP, t.colors.strip);
  const line = Math.min(2, t.borderWidth);
  if (line > 0)
    fillRect(ctx, { x0: 0, y0: TOP_STRIP.y1 + 1, x1: 255, y1: TOP_STRIP.y1 + line }, t.colors.border);
  // Moldura da foto: fica por fora da área magenta.
  const fw = Math.max(2, t.borderWidth);
  const frame: Rect = { x0: PHOTO.x0 - fw, y0: PHOTO.y0 - fw, x1: PHOTO.x1 + fw, y1: PHOTO.y1 + fw };
  if (t.shadowOffset > 0) fillRect(ctx, shift(frame, t.shadowOffset, t.shadowOffset), t.colors.shadow);
  fillRect(ctx, frame, t.colors.frame);
  fillRect(ctx, PHOTO, "#ff00ff");
}

function renderBottom(ctx: Ctx, t: ThemeConfig, a: Assets) {
  drawBackground(ctx, t);
  if (a.wallpaper && t.wallpaper.target !== "top") drawWallpaper(ctx, t, a.wallpaper);
  drawWordmark(ctx, t, a);
  drawBottomBar(ctx, t);
}

function renderBubble(ctx: Ctx, t: ThemeConfig, a: Assets) {
  drawBackground(ctx, t);
  if (a.wallpaper && t.wallpaper.target !== "top") drawWallpaper(ctx, t, a.wallpaper);
  // Sombra da ponta primeiro, depois a caixa e a ponta por cima.
  brutalBox(ctx, BUBBLE, t.colors.bubble, t);
  drawBubbleTip(ctx, t);
  drawBottomBar(ctx, t);
}

function renderMoving(ctx: Ctx, t: ThemeConfig, a: Assets) {
  drawBackground(ctx, t);
  if (a.wallpaper && t.wallpaper.target !== "top") drawWallpaper(ctx, t, a.wallpaper);
  brutalBox(ctx, MOVING_BOX, t.colors.accent, t);
  const cx = (MOVING_BOX.x0 + MOVING_BOX.x1) / 2;
  const cy = (MOVING_BOX.y0 + MOVING_BOX.y1) / 2;
  fillRect(ctx, { x0: cx - 3, y0: cy - 3, x1: cx + 3, y1: cy + 3 }, t.colors.border);
  for (const s of MOVING_SLOTS) {
    const r: Rect = { x0: s.x - 6, y0: s.y - 6, x1: s.x + 6, y1: s.y + 6 };
    brutalBox(ctx, r, t.colors.bubble, { ...t, borderWidth: Math.min(2, t.borderWidth), shadowOffset: Math.min(2, t.shadowOffset), radius: Math.min(2, t.radius) });
    fillRect(ctx, { x0: s.x - 1, y0: s.y - 1, x1: s.x + 1, y1: s.y + 1 }, t.colors.border);
  }
  drawBottomBar(ctx, t);
}

const RENDERERS: Record<ScreenId, (ctx: Ctx, t: ThemeConfig, a: Assets) => void> = {
  top: renderTop,
  bottom: renderBottom,
  bottom_bubble: renderBubble,
  bottom_moving: renderMoving,
};

/**
 * Renderiza uma tela já quantizada para RGB555 (o que o DS vai mostrar).
 */
export function renderScreen(
  id: ScreenId,
  t: ThemeConfig,
  a: Assets,
  target: HTMLCanvasElement = makeCanvas(),
): HTMLCanvasElement {
  const ctx = ctx2d(target);
  ctx.save();
  ctx.clearRect(0, 0, SCREEN_W, SCREEN_H);
  RENDERERS[id](ctx, t, a);
  ctx.restore();
  const keep = id === "top" ? (x: number, y: number) => inRect(PHOTO, x, y) : undefined;
  const img = quantizeImageData(ctx.getImageData(0, 0, SCREEN_W, SCREEN_H), keep);
  ctx.putImageData(img, 0, 0);
  return target;
}
