import { SCREEN_H, SCREEN_W } from "../ds/layout";
import type { Assets } from "../render";
import type { Store } from "../store";
import { WORDMARK_FONTS } from "../render";
import type { WallpaperTarget, WordmarkFont, WordmarkKind } from "../theme";
import { checkField, h, panel, rangeField, selectField, textField } from "./dom";
import { colorRow } from "./palette";
import type { Preview } from "./preview";

export function loadImage(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("Não foi possível abrir essa imagem"));
    };
    img.src = url;
  });
}

function fileButton(label: string, onFile: (f: File) => void, onClear: () => void) {
  const input = h("input", { type: "file", accept: "image/*", class: "visually-hidden" });
  const name = h("span", { class: "file-name" }, "nenhuma imagem");
  const pick = h("button", { type: "button", class: "btn" }, label);
  const clear = h("button", { type: "button", class: "btn btn-ghost", disabled: true }, "Remover");
  pick.addEventListener("click", () => input.click());
  input.addEventListener("change", () => {
    const f = input.files?.[0];
    if (!f) return;
    name.textContent = f.name;
    clear.disabled = false;
    onFile(f);
    input.value = "";
  });
  clear.addEventListener("click", () => {
    name.textContent = "nenhuma imagem";
    clear.disabled = true;
    onClear();
  });
  return h("div", { class: "file-row" }, pick, clear, name, input);
}

/** Converte um arraste em pixels de tela (256x192) para o canvas exibido. */
function onDrag(
  canvas: HTMLCanvasElement,
  enabled: () => boolean,
  move: (dx: number, dy: number) => void,
) {
  let last: { x: number; y: number } | null = null;
  canvas.addEventListener("pointerdown", (e) => {
    if (!enabled()) return;
    last = { x: e.clientX, y: e.clientY };
    canvas.setPointerCapture(e.pointerId);
    canvas.classList.add("dragging");
  });
  canvas.addEventListener("pointermove", (e) => {
    if (!last) return;
    const r = canvas.getBoundingClientRect();
    const dx = ((e.clientX - last.x) * SCREEN_W) / r.width;
    const dy = ((e.clientY - last.y) * SCREEN_H) / r.height;
    last = { x: e.clientX, y: e.clientY };
    move(dx, dy);
  });
  const end = () => {
    last = null;
    canvas.classList.remove("dragging");
  };
  canvas.addEventListener("pointerup", end);
  canvas.addEventListener("pointercancel", end);
}

const TARGETS: [WallpaperTarget, string][] = [
  ["top", "Tela de cima"],
  ["bottom", "Tela de baixo"],
  ["both", "As duas telas"],
];

export function mountWallpaper(store: Store, assets: Assets, preview: Preview): HTMLElement {
  const upload = fileButton(
    "Enviar papel de parede",
    async (f) => {
      try {
        assets.wallpaper = await loadImage(f);
        store.update((d) => {
          d.wallpaper.offsetX = 0;
          d.wallpaper.offsetY = 0;
          d.wallpaper.zoom = 1;
        });
      } catch (e) {
        alert((e as Error).message);
      }
    },
    () => {
      assets.wallpaper = null;
      preview.refresh();
    },
  );

  const r = (v: number) => Math.round(v);
  onDrag(
    preview.topCanvas,
    () => !!assets.wallpaper && store.get().wallpaper.target !== "bottom",
    (dx, dy) => store.update((d) => {
      d.wallpaper.offsetX = r(d.wallpaper.offsetX + dx);
      d.wallpaper.offsetY = r(d.wallpaper.offsetY + dy);
    }),
  );

  return panel(
    "Papel de parede",
    upload,
    h(
      "div",
      { class: "field-grid" },
      selectField(store, "Onde aparece", TARGETS, (t) => t.wallpaper.target, (t, v) => (t.wallpaper.target = v)),
      rangeField(store, "Zoom", { min: 1, max: 4, step: 0.05, unit: "×" }, (t) => t.wallpaper.zoom, (t, v) => (t.wallpaper.zoom = v)),
      rangeField(store, "Opacidade", { min: 0.1, max: 1, step: 0.05 }, (t) => t.wallpaper.opacity, (t, v) => (t.wallpaper.opacity = v)),
      rangeField(store, "Horizontal", { min: -256, max: 256, unit: "px" }, (t) => t.wallpaper.offsetX, (t, v) => (t.wallpaper.offsetX = v)),
      rangeField(store, "Vertical", { min: -192, max: 192, unit: "px" }, (t) => t.wallpaper.offsetY, (t, v) => (t.wallpaper.offsetY = v)),
    ),
    h("p", { class: "hint" }, "A área da foto (tela de cima) e a faixa de status ficam por cima do papel de parede."),
  );
}

const FONTS = Object.entries(WORDMARK_FONTS).map(([id, f]) => [id, f.label]) as [WordmarkFont, string][];

const KINDS: [WordmarkKind, string][] = [
  ["text", "Texto"],
  ["image", "Imagem (PNG)"],
];

export function mountWordmark(store: Store, assets: Assets, preview: Preview): HTMLElement {
  const upload = fileButton(
    "Enviar logo",
    async (f) => {
      try {
        assets.wordmark = await loadImage(f);
        store.update((d) => (d.wordmark.kind = "image"));
      } catch (e) {
        alert((e as Error).message);
      }
    },
    () => {
      assets.wordmark = null;
      store.update((d) => (d.wordmark.kind = "text"));
    },
  );

  onDrag(
    preview.bottomCanvas,
    () => preview.bottomView() === "bottom",
    (dx, dy) => store.update((d) => {
      d.wordmark.x = Math.round(Math.min(SCREEN_W, Math.max(0, d.wordmark.x + dx)));
      d.wordmark.y = Math.round(Math.min(169, Math.max(0, d.wordmark.y + dy)));
    }),
  );

  return panel(
    "Logo (tela de baixo)",
    h(
      "div",
      { class: "field-grid" },
      selectField(store, "Tipo", KINDS, (t) => t.wordmark.kind, (t, v) => (t.wordmark.kind = v)),
      rangeField(store, "Tamanho", { min: 0.3, max: 2.5, step: 0.05, unit: "×" }, (t) => t.wordmark.scale, (t, v) => (t.wordmark.scale = v)),
      rangeField(store, "Posição X", { min: 0, max: 256, unit: "px" }, (t) => t.wordmark.x, (t, v) => (t.wordmark.x = v)),
      rangeField(store, "Posição Y", { min: 0, max: 169, unit: "px" }, (t) => t.wordmark.y, (t, v) => (t.wordmark.y = v)),
    ),
    textField(store, "Texto do logo", (t) => t.wordmark.text, (t, v) => (t.wordmark.text = v), { maxlength: 24 }),
    h(
      "div",
      { class: "field-grid" },
      selectField(store, "Fonte", FONTS, (t) => t.wordmark.font, (t, v) => (t.wordmark.font = v)),
      rangeField(store, "Contorno", { min: 0, max: 4, unit: "px" }, (t) => t.wordmark.outline, (t, v) => (t.wordmark.outline = v)),
      rangeField(store, "Sombra do texto", { min: 0, max: 6, unit: "px" }, (t) => t.wordmark.shadow, (t, v) => (t.wordmark.shadow = v)),
    ),
    checkField(store, "Plaquinha atrás do logo (melhor leitura sobre papel de parede)", (t) => t.wordmark.plate, (t, v) => (t.wordmark.plate = v)),
    h(
      "div",
      { class: "color-grid color-grid-tight" },
      colorRow(store, "wordmark", "Cor do texto"),
      colorRow(store, "wordmarkOutline", "Contorno"),
      colorRow(store, "wordmarkPlate", "Plaquinha"),
    ),
    upload,
    h("p", { class: "hint" }, "Sobre papel de parede, use contorno ou plaquinha. Fontes pixeladas (Press Start 2P, Pixelify) ficam mais nítidas na tela de 256×192. PNG com fundo transparente funciona melhor como logo. O logo só aparece na tela de baixo do menu."),
  );
}
