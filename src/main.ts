import { PRESETS } from "./presets";
import type { Assets } from "./render";
import { createStore } from "./store";
import { h } from "./ui/dom";
import { mountExport } from "./ui/export";
import { mountWallpaper, mountWordmark } from "./ui/images";
import { mountPalette } from "./ui/palette";
import { mountPresets } from "./ui/presets";
import { mountPreview } from "./ui/preview";
import { mountStyle } from "./ui/style";

const store = createStore(PRESETS[0].theme);
const assets: Assets = { wallpaper: null, wordmark: null };

const preview = mountPreview(store, assets);
const controls = h(
  "div",
  { class: "controls" },
  mountPresets(store),
  mountStyle(store),
  mountPalette(store),
  mountWallpaper(store, assets, preview),
  mountWordmark(store, assets, preview),
  mountExport(store, assets),
);

document.querySelector("#app")!.replaceChildren(
  h("main", { class: "layout" }, preview.element, controls),
);
