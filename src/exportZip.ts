import { zipSync, strToU8 } from "fflate";
import { renderBubbleSprite } from "./bubbleSprite";
import { buildThemeIni } from "./themeIni";
import { SCREENS, loadWordmarkFonts, renderScreen, type Assets } from "./render";
import { folderName, type ThemeConfig } from "./theme";

const THEMES_DIR = "_nds/TWiLightMenu/dsimenu/themes";

function canvasToPng(c: HTMLCanvasElement): Promise<Uint8Array> {
  return new Promise((resolve, reject) => {
    c.toBlob((blob) => {
      if (!blob) return reject(new Error("Falha ao gerar PNG"));
      blob.arrayBuffer().then((b) => resolve(new Uint8Array(b)), reject);
    }, "image/png");
  });
}

const README = (name: string, dir: string) =>
  [
    `Tema "${name}" para o TWiLight Menu++ (menu estilo DSi)`,
    `Gerado em https://ds.oprimo.dev`,
    ``,
    `Como instalar:`,
    `1. Copie a pasta _nds deste zip para a raiz do cartão SD`,
    `   (junte com a pasta _nds que já existe; nada é apagado).`,
    `2. O tema fica em ${dir}/`,
    `3. No console, com o TWiLight Menu++ no tema Nintendo DSi, abra as`,
    `   Configurações > Ajustes de interface > Tema Personalizado`,
    `   ("Seleção de tema: DSi Menu") e escolha "${name}" com A.`,
    ``,
  ].join("\r\n");

/** Monta o .zip com a estrutura pronta para o cartão SD. */
export async function buildThemeZip(t: ThemeConfig, assets: Assets): Promise<Blob> {
  await loadWordmarkFonts();
  const name = folderName(t.name);
  const dir = `${THEMES_DIR}/${name}`;
  const files: Record<string, Uint8Array> = {};
  for (const id of SCREENS) {
    files[`${dir}/background/${id}.png`] = await canvasToPng(renderScreen(id, t, assets));
  }
  files[`${dir}/grf/bubble.bmp`] = renderBubbleSprite(t);
  files[`${dir}/theme.ini`] = strToU8(buildThemeIni(t));
  files[`LEIA-ME.txt`] = strToU8(README(name, dir));
  const zipped = zipSync(files, { level: 6 });
  return new Blob([zipped as BlobPart], { type: "application/zip" });
}

export function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
