#!/usr/bin/env node
// Valida um .zip exportado pelo DS Theme Studio.
// Uso: node scripts/check-zip.mjs tema.zip [outro.zip ...]
import { readFileSync } from "node:fs";
import { inflateSync } from "node:zlib";
import { unzipSync, strFromU8 } from "fflate";

const PHOTO = { x0: 24, y0: 24, x1: 231, y1: 179 };
const SCREENS = ["top", "bottom", "bottom_bubble", "bottom_moving"];
const INI_KEYS = [
  "FontPalette1", "FontPalette2", "FontPalette3", "FontPalette4",
  "FontPaletteDateTime1", "FontPaletteDateTime2", "FontPaletteDateTime3", "FontPaletteDateTime4",
  "BubbleTipRenderX", "BubbleTipRenderY", "RenderPhoto",
];

/** Decodifica PNG 8 bits RGB/RGBA não entrelaçado. */
function decodePng(buf) {
  const sig = buf.subarray(0, 8).toString("hex");
  if (sig !== "89504e470d0a1a0a") throw new Error("não é PNG");
  let i = 8, w, h, depth, type, interlace;
  const idat = [];
  while (i < buf.length) {
    const len = buf.readUInt32BE(i);
    const t = buf.toString("ascii", i + 4, i + 8);
    const c = buf.subarray(i + 8, i + 8 + len);
    if (t === "IHDR") {
      w = c.readUInt32BE(0); h = c.readUInt32BE(4);
      depth = c[8]; type = c[9]; interlace = c[12];
    } else if (t === "IDAT") idat.push(c);
    i += 12 + len;
  }
  if (depth !== 8 || interlace !== 0 || (type !== 2 && type !== 6))
    throw new Error(`formato PNG inesperado (depth ${depth}, type ${type})`);
  const bpp = type === 6 ? 4 : 3;
  const raw = inflateSync(Buffer.concat(idat));
  const stride = w * bpp;
  const out = Buffer.alloc(w * h * 4);
  let prev = Buffer.alloc(stride);
  for (let y = 0; y < h; y++) {
    const f = raw[y * (stride + 1)];
    const line = Buffer.from(raw.subarray(y * (stride + 1) + 1, (y + 1) * (stride + 1)));
    for (let x = 0; x < stride; x++) {
      const a = x >= bpp ? line[x - bpp] : 0, b = prev[x], c = x >= bpp ? prev[x - bpp] : 0;
      let p = 0;
      if (f === 1) p = a;
      else if (f === 2) p = b;
      else if (f === 3) p = (a + b) >> 1;
      else if (f === 4) {
        const pp = a + b - c, pa = Math.abs(pp - a), pb = Math.abs(pp - b), pc = Math.abs(pp - c);
        p = pa <= pb && pa <= pc ? a : pb <= pc ? b : c;
      }
      line[x] = (line[x] + p) & 0xff;
    }
    for (let x = 0; x < w; x++) {
      out[(y * w + x) * 4] = line[x * bpp];
      out[(y * w + x) * 4 + 1] = line[x * bpp + 1];
      out[(y * w + x) * 4 + 2] = line[x * bpp + 2];
      out[(y * w + x) * 4 + 3] = bpp === 4 ? line[x * bpp + 3] : 255;
    }
    prev = line;
  }
  return { w, h, data: out };
}

const to5 = (v) => v >> 3;
const isMagenta = (r, g, b) => to5(r) === 31 && to5(g) === 0 && to5(b) === 31;
const inPhoto = (x, y) => x >= PHOTO.x0 && x <= PHOTO.x1 && y >= PHOTO.y0 && y <= PHOTO.y1;

function checkZip(path) {
  const errors = [];
  const files = unzipSync(readFileSync(path));
  const names = Object.keys(files);
  const ini = names.find((n) => /^_nds\/TWiLightMenu\/dsimenu\/themes\/[^/]+\/theme\.ini$/.test(n));
  if (!ini) return [`theme.ini não encontrado em _nds/TWiLightMenu/dsimenu/themes/<Nome>/`];
  const dir = ini.slice(0, -"theme.ini".length);

  const iniText = strFromU8(files[ini]);
  if (!/^\[THEME\]/m.test(iniText)) errors.push("theme.ini sem seção [THEME]");
  for (const k of INI_KEYS) {
    const m = iniText.match(new RegExp(`^${k}\\s*=\\s*(\\S+)`, "m"));
    if (!m) errors.push(`theme.ini sem ${k}`);
    else if (k.startsWith("FontPalette") && !/^0x[0-9A-F]{4}$/.test(m[1]))
      errors.push(`${k} inválido: ${m[1]}`);
  }

  for (const s of SCREENS) {
    const f = files[`${dir}background/${s}.png`];
    if (!f) { errors.push(`faltando background/${s}.png`); continue; }
    const { w, h, data } = decodePng(Buffer.from(f));
    if (w !== 256 || h !== 192) errors.push(`${s}.png tem ${w}x${h}, esperado 256x192`);
    let notOpaque = 0, notDs = 0, photoBad = 0, strayMagenta = 0;
    for (let y = 0; y < h; y++)
      for (let x = 0; x < w; x++) {
        const i = (y * w + x) * 4;
        const [r, g, b, a] = data.subarray(i, i + 4);
        if (a !== 255) notOpaque++;
        for (const v of [r, g, b]) if (((v >> 3) << 3 | v >> 5) !== v) notDs++;
        const mag = isMagenta(r, g, b);
        if (s === "top" && inPhoto(x, y)) { if (!mag) photoBad++; }
        else if (mag) strayMagenta++;
      }
    if (notOpaque) errors.push(`${s}.png: ${notOpaque} pixels não opacos`);
    if (notDs) errors.push(`${s}.png: ${notDs} canais fora da precisão de 5 bits`);
    if (photoBad) errors.push(`${s}.png: ${photoBad} pixels não magenta na área da foto`);
    if (strayMagenta) errors.push(`${s}.png: ${strayMagenta} pixels magenta fora da área da foto`);
  }

  const bmp = files[`${dir}grf/bubble.bmp`];
  if (!bmp) errors.push("faltando grf/bubble.bmp");
  else {
    const v = new DataView(bmp.buffer, bmp.byteOffset, bmp.byteLength);
    const ok = bmp[0] === 0x42 && bmp[1] === 0x4d && v.getInt32(18, true) === 16 &&
      v.getInt32(22, true) === 8 && v.getUint16(28, true) === 4 && v.getUint32(34, true) === 64;
    if (!ok) errors.push("grf/bubble.bmp não é um BMP 16x8 de 4 bits");
  }
  return errors;
}

let failed = 0;
for (const p of process.argv.slice(2)) {
  const errs = checkZip(p);
  if (errs.length) {
    failed++;
    console.log(`✗ ${p}`);
    for (const e of errs) console.log(`  - ${e}`);
  } else console.log(`✓ ${p}`);
}
if (!process.argv[2]) console.log("uso: node scripts/check-zip.mjs tema.zip");
process.exit(failed ? 1 : 0);
