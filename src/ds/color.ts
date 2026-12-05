/**
 * Cores no formato do Nintendo DS.
 *
 * O TWiLight Menu++ decodifica PNGs com lodepng e converte cada canal com
 * `channel >> 3` (truncando para 5 bits). Pixels com alpha != 0xFF são
 * descartados. Para a prévia bater com o console, aplicamos a mesma conversão.
 */

export type RGB = { r: number; g: number; b: number };

/** Magenta puro: cor transparente dos fundos (RGB555 0x7C1F). */
export const MAGENTA: RGB = { r: 255, g: 0, b: 255 };

export function hexToRgb(hex: string): RGB {
  const h = hex.replace("#", "").trim();
  const full =
    h.length === 3
      ? h
          .split("")
          .map((c) => c + c)
          .join("")
      : h.padEnd(6, "0").slice(0, 6);
  const n = parseInt(full, 16);
  return { r: (n >> 16) & 0xff, g: (n >> 8) & 0xff, b: n & 0xff };
}

export function rgbToHex({ r, g, b }: RGB): string {
  return (
    "#" +
    [r, g, b].map((v) => Math.round(v).toString(16).padStart(2, "0")).join("")
  );
}

/** 8 bits -> 5 bits, igual ao `>> 3` do Texture::loadPNG. */
export const to5 = (v: number): number => (v & 0xff) >> 3;

/** 5 bits -> 8 bits, como a tela do DS exibe (replica os bits altos). */
export const from5 = (v: number): number => (v << 3) | (v >> 2);

/** Arredonda uma cor para a precisão de 5 bits por canal do DS. */
export function quantize(c: RGB): RGB {
  return { r: from5(to5(c.r)), g: from5(to5(c.g)), b: from5(to5(c.b)) };
}

export function isMagenta555(r: number, g: number, b: number): boolean {
  return to5(r) === 31 && to5(g) === 0 && to5(b) === 31;
}

/**
 * Cor de fonte do theme.ini: BGR555 com o bit 15 ligado (ex.: preto = 0x8000).
 */
export function toFontColor(c: RGB): string {
  const v = 0x8000 | (to5(c.b) << 10) | (to5(c.g) << 5) | to5(c.r);
  return "0x" + v.toString(16).toUpperCase().padStart(4, "0");
}

export function mix(a: RGB, b: RGB, t: number): RGB {
  return {
    r: a.r + (b.r - a.r) * t,
    g: a.g + (b.g - a.g) * t,
    b: a.b + (b.b - a.b) * t,
  };
}

/**
 * Quantiza um canvas inteiro para RGB555 e força alpha 0xFF.
 * Pixels fora da área de foto que caírem em magenta são empurrados um
 * degrau no verde para não virarem transparentes por acidente.
 */
export function quantizeImageData(
  img: ImageData,
  keepMagenta: (x: number, y: number) => boolean = () => false,
): ImageData {
  const d = img.data;
  const w = img.width;
  for (let i = 0; i < d.length; i += 4) {
    let r = d[i];
    let g = d[i + 1];
    let b = d[i + 2];
    const p = i / 4;
    const x = p % w;
    const y = (p - x) / w;
    if (keepMagenta(x, y)) {
      r = 255;
      g = 0;
      b = 255;
    } else if (isMagenta555(r, g, b)) {
      g = 8;
    }
    d[i] = from5(to5(r));
    d[i + 1] = from5(to5(g));
    d[i + 2] = from5(to5(b));
    d[i + 3] = 255;
  }
  return img;
}
