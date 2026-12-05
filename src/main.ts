import "./style.css";
import { PRESETS } from "./presets";
import { loadWordmarkFonts, type Assets } from "./render";
import { createStore } from "./store";
import type { ThemeConfig } from "./theme";
import { h } from "./ui/dom";
import { mountExport } from "./ui/export";
import { mountWallpaper, mountWordmark } from "./ui/images";
import { mountPalette } from "./ui/palette";
import { mountPresets } from "./ui/presets";
import { mountPreview } from "./ui/preview";
import { mountStyle } from "./ui/style";

const STORAGE_KEY = "ds-theme-studio:v1";

function loadSaved(): ThemeConfig | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const saved = JSON.parse(raw) as ThemeConfig;
    const base = PRESETS[0].theme;
    // Junta com a predefinição para tolerar campos novos.
    return {
      ...base,
      ...saved,
      colors: { ...base.colors, ...saved.colors },
      wordmark: { ...base.wordmark, ...saved.wordmark, kind: "text" },
      wallpaper: { ...base.wallpaper, ...saved.wallpaper },
    };
  } catch {
    return null;
  }
}

const store = createStore(loadSaved() ?? PRESETS[0].theme);
const assets: Assets = { wallpaper: null, wordmark: null };

let saveTimer = 0;
store.subscribe((t) => {
  clearTimeout(saveTimer);
  saveTimer = window.setTimeout(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(t));
    } catch {
      /* armazenamento indisponível: tudo bem */
    }
  }, 300);
});

const preview = mountPreview(store, assets);

const header = h(
  "header",
  { class: "site-header" },
  h(
    "div",
    { class: "brand" },
    h("span", { class: "brand-mark" }, "DS"),
    h("div", {}, h("h1", {}, "Theme Studio"), h("p", {}, "Temas de menu DSi para o TWiLight Menu++")),
  ),
  h(
    "a",
    { class: "btn btn-ghost", href: "https://github.com/lucianodiisouza/ds-theme-studio", target: "_blank", rel: "noopener" },
    "Código no GitHub",
  ),
);

const footer = h(
  "footer",
  { class: "site-footer" },
  h(
    "p",
    {},
    "Feito por ",
    h("a", { href: "https://oprimo.dev", target: "_blank", rel: "noopener" }, "oprimo.dev"),
    ". Tudo roda no seu navegador: nenhuma imagem sai do seu computador. ",
    "Não é afiliado à Nintendo nem ao projeto TWiLight Menu++.",
  ),
);

document.querySelector("#app")!.replaceChildren(
  header,
  h(
    "main",
    { class: "layout" },
    h("div", { class: "preview-col" }, preview.element),
    h(
      "div",
      { class: "controls" },
      mountPresets(store),
      mountStyle(store),
      mountPalette(store),
      mountWallpaper(store, assets, preview),
      mountWordmark(store, assets, preview),
      mountExport(store, assets),
    ),
  ),
  footer,
);

// O logo em texto é desenhado no canvas: redesenha quando a fonte chegar.
loadWordmarkFonts().then(() => preview.refresh());
document.fonts.addEventListener("loadingdone", () => preview.refresh());
