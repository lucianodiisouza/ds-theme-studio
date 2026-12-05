import { MAGENTA, quantize, type RGB } from "./ds/color";
import { encodeBmp4 } from "./ds/bmp4";
import { drawBubbleTip, makeCanvas } from "./render";
import type { ThemeConfig } from "./theme";

/** O jogo desenha o sprite da ponta do balão em (122, 80), 11x8 dentro de 16x8. */
export const TIP_SPRITE = { x: 122, y: 80, w: 16, h: 8 };

/**
 * Gera grf/bubble.bmp com as mesmas cores da ponta desenhada no
 * bottom_bubble.png. Sem ele, o tema branco de fábrica desenha uma ponta
 * cinza por cima do nosso balão.
 */
export function renderBubbleSprite(t: ThemeConfig): Uint8Array {
  const c = makeCanvas(TIP_SPRITE.w, TIP_SPRITE.h);
  const ctx = c.getContext("2d", { willReadFrequently: true })!;
  ctx.translate(-TIP_SPRITE.x, -TIP_SPRITE.y);
  // Só as colunas 0..10 pertencem ao sprite (BubbleTipSpriteW = 11).
  ctx.beginPath();
  ctx.rect(TIP_SPRITE.x, TIP_SPRITE.y, 11, TIP_SPRITE.h);
  ctx.clip();
  drawBubbleTip(ctx, t);
  const data = ctx.getImageData(0, 0, TIP_SPRITE.w, TIP_SPRITE.h).data;

  const palette: RGB[] = [MAGENTA];
  const key = (c: RGB) => (c.r << 16) | (c.g << 8) | c.b;
  const lookup = new Map<number, number>();
  const indices = new Uint8Array(TIP_SPRITE.w * TIP_SPRITE.h);
  for (let i = 0; i < indices.length; i++) {
    if (data[i * 4 + 3] < 255) continue; // transparente
    const q = quantize({ r: data[i * 4], g: data[i * 4 + 1], b: data[i * 4 + 2] });
    let idx = lookup.get(key(q));
    if (idx === undefined) {
      idx = palette.length < 16 ? palette.push(q) - 1 : 1;
      lookup.set(key(q), idx);
    }
    indices[i] = idx;
  }
  return encodeBmp4(TIP_SPRITE.w, TIP_SPRITE.h, indices, palette);
}
