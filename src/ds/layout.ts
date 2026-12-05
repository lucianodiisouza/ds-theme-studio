/**
 * Geometria do menu DSi do TWiLight Menu++ (tirada do tema "dark" de fábrica).
 * Coordenadas em pixels de tela (256x192), retângulos inclusivos.
 */

export const SCREEN_W = 256;
export const SCREEN_H = 192;

export type Rect = { x0: number; y0: number; x1: number; y1: number };

/** Faixa de status da tela de cima: volume (4,5), bateria (235,5), data/hora. */
export const TOP_STRIP: Rect = { x0: 0, y0: 0, x1: 255, y1: 18 };

/** Área da foto do usuário no top.png: precisa ficar magenta. */
export const PHOTO: Rect = { x0: 24, y0: 24, x1: 231, y1: 179 };

/** Caixa do balão de título no bottom_bubble.png. */
export const BUBBLE: Rect = { x0: 7, y0: 7, x1: 248, y1: 76 };
/** Ponta do balão (x≈122–133, desce até y≈83). */
export const BUBBLE_TIP = { x0: 122, x1: 133, yBase: 76, yTip: 83 };

/** Caixa grande do bottom_moving.png (ícone sendo movido). */
export const MOVING_BOX: Rect = { x0: 107, y0: 24, x1: 149, y1: 66 };
/** Centros dos quadradinhos de posição no bottom_moving.png. */
export const MOVING_SLOTS = [
  { x: 52, y: 114 },
  { x: 128, y: 114 },
  { x: 204, y: 114 },
];

/** Botões L/R são desenhados em y=172: daqui pra baixo é a barra inferior. */
export const BOTTOM_BAR_Y = 170;

export function inRect(r: Rect, x: number, y: number): boolean {
  return x >= r.x0 && x <= r.x1 && y >= r.y0 && y <= r.y1;
}

export const rectW = (r: Rect) => r.x1 - r.x0 + 1;
export const rectH = (r: Rect) => r.y1 - r.y0 + 1;
