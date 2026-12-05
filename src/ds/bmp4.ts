import type { RGB } from "./color";

/**
 * Codifica um BMP de 4 bits (16 cores), o formato de sprite paletado que o
 * Texture::loadBitmap do TWiLight Menu++ aceita. O índice 0 é transparente.
 * A largura precisa ser múltipla de 8 (linhas sem padding).
 */
export function encodeBmp4(
  width: number,
  height: number,
  indices: Uint8Array,
  palette: RGB[],
): Uint8Array {
  if (width % 8 !== 0) throw new Error("largura precisa ser múltipla de 8");
  const rowBytes = width / 2;
  const imageSize = rowBytes * height;
  const paletteSize = 16 * 4;
  const offset = 14 + 40 + paletteSize;
  const buf = new Uint8Array(offset + imageSize);
  const v = new DataView(buf.buffer);

  // BITMAPFILEHEADER
  buf[0] = 0x42; // B
  buf[1] = 0x4d; // M
  v.setUint32(2, buf.length, true);
  v.setUint32(10, offset, true);
  // BITMAPINFOHEADER
  v.setUint32(14, 40, true);
  v.setInt32(18, width, true);
  v.setInt32(22, height, true);
  v.setUint16(26, 1, true); // planes
  v.setUint16(28, 4, true); // bpp
  v.setUint32(30, 0, true); // BI_RGB
  v.setUint32(34, imageSize, true);
  v.setInt32(38, 2835, true);
  v.setInt32(42, 2835, true);
  v.setUint32(46, 16, true); // cores usadas
  v.setUint32(50, 0, true);
  // Paleta (BGRA)
  for (let i = 0; i < 16; i++) {
    const c = palette[i] ?? { r: 0, g: 0, b: 0 };
    const o = 54 + i * 4;
    buf[o] = c.b;
    buf[o + 1] = c.g;
    buf[o + 2] = c.r;
    buf[o + 3] = 0;
  }
  // Pixels, de baixo para cima; nibble alto = pixel da esquerda.
  for (let y = 0; y < height; y++) {
    const src = (height - 1 - y) * width;
    const dst = offset + y * rowBytes;
    for (let x = 0; x < width; x += 2) {
      buf[dst + x / 2] = ((indices[src + x] & 0xf) << 4) | (indices[src + x + 1] & 0xf);
    }
  }
  return buf;
}
